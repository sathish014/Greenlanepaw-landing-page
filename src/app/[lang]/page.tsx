import { notFound } from "next/navigation";
import HomePage from "@/components/HomePage";
import { getDictionary, hasLocale } from "@/lib/i18n";

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <HomePage t={await getDictionary(lang)} lang={lang} />;
}
