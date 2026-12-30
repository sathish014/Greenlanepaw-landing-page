import type { Dict } from "./i18n";

/**
 * Sample reply for the Paw AI phone: the first topic with a matching keyword, else the general reply (the last one).
 * Keywords match the start of a word ("eat" matches "eating" but not "treat"); a trailing space means the whole word.
 */
export function pickReply(question: string, t: Pick<Dict["ai"], "keywords" | "replies">) {
  const text = ` ${(question.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(" ")} `;
  const topic = t.keywords.findIndex((words) => words.some((w) => text.includes(` ${w}`)));
  return t.replies[topic < 0 ? t.replies.length - 1 : topic];
}
