import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import CookieBanner from "@/components/CookieBanner";
import { inter } from "@/lib/font";
import { LOCALES, getDictionary, hasLocale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return LOCALES.map((l) => ({ lang: l.code }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description } = (await getDictionary(lang)).meta;
  return {
    title,
    description,
    metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(LOCALES.map((l) => [l.code, `/${l.code}`])), "x-default": "/" },
    },
    keywords: [
      "AI-powered pet care platform",
      "Online pet care platform",
      "Pet health management",
      "AI pet care assistant",
      "Veterinary services online",
      "Pet profile management",
      "Pet grooming services",
      "Pet boarding services",
      "Pet care marketplace",
      "Pet health information",
    ],
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return (
    <html lang={lang} className={inter.variable}>
      <body>
        {children}
        <CookieBanner t={t.cookies} />
      </body>
    </html>
  );
}
