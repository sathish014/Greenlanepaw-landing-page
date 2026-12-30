import assert from "node:assert/strict";
import { test } from "node:test";
import { pickReply } from "@/lib/chat";
import { LOCALES, getDictionary } from "@/lib/i18n";

/** Every text of a dictionary with its path, e.g. ["svc.items.0.1", "Online & In-Clinic..."]. */
function texts(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  return Object.entries(value as object).flatMap(([k, v]) => texts(v, path ? `${path}.${k}` : k));
}
const withoutKeywords = (all: [string, string][]) => all.filter(([p]) => !p.startsWith("ai.keywords"));

const en = withoutKeywords(texts(await getDictionary("en")));

test("there are five languages", () => {
  assert.deepEqual(LOCALES.map((l) => l.code), ["en", "fr", "nl", "pl", "es"]);
});

for (const { code, label } of LOCALES) {
  const t = await getDictionary(code);
  const all = withoutKeywords(texts(t));

  test(`${label}: has exactly the same texts as English, none empty`, () => {
    assert.deepEqual(all.map(([p]) => p), en.map(([p]) => p));
    assert.deepEqual(all.filter(([, v]) => !v.trim()).map(([p]) => p), []);
  });

  test(`${label}: uses the {pet} placeholder where English does, and no other placeholder`, () => {
    const has = (list: [string, string][]) => list.filter(([, v]) => v.includes("{pet}")).map(([p]) => p);
    assert.deepEqual(has(all), has(en));
    assert.deepEqual(all.filter(([, v]) => /[{}]/.test(v.replaceAll("{pet}", ""))), []);
  });

  test(`${label}: no removed wording or broken characters`, () => {
    assert.deepEqual(all.filter(([, v]) => /Bruno|\uFFFD|Ã|undefined/.test(v)), []);
  });

  if (code !== "en") {
    test(`${label}: long texts are translated`, () => {
      assert.deepEqual(all.filter(([, v], i) => v.length > 40 && v === en[i][1]).map(([p]) => p), []);
    });
  }

  test(`${label}: lists have the length the page expects`, () => {
    assert.equal(t.nav.items.length, 6);
    assert.equal(t.svc.items.length, 12);
    assert.equal(t.ai.cards.length, 6);
    assert.equal(t.shop.cats.length, 6);
    assert.equal(t.shop.perks.length, 4);
    assert.equal(t.breeds.length, 5);
    assert.equal(t.contact.offices.length, 3);
    assert.equal(t.book.services.length, 6);
    assert.equal(t.ai.replies.length, t.ai.keywords.length + 1);
  });

  test(`${label}: each phone question gets the reply on its own topic`, () => {
    t.ai.chips.forEach(([, question], i) => assert.equal(pickReply(question.replaceAll("{pet}", "Zuno"), t.ai), t.ai.replies[i], question));
  });
}

test("chat: keywords match whole word starts only", async () => {
  const { ai } = await getDictionary("en");
  const general = ai.replies[3];
  assert.equal(pickReply("Is he eating enough?", ai), ai.replies[0]);
  for (const q of ["The weather is great", "How do I treat a wound?", "", "???"]) assert.equal(pickReply(q, ai), general, q);
  const es = (await getDictionary("es")).ai;
  assert.equal(pickReply("¿Cómo entreno a mi perro?", es), es.replies[3]);
  assert.equal(pickReply("¿Y como cuido su pelo?", es), es.replies[3]);
  const pl = (await getDictionary("pl")).ai;
  assert.equal(pickReply("Czy to jest normalne?", pl), pl.replies[3]);
});
