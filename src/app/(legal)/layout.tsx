import "../globals.css";
import CookieBanner from "@/components/CookieBanner";
import { inter } from "@/lib/font";
import en from "@/lib/i18n/en";

// The legal pages are English only for now, so they have their own root layout.
export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {children}
        <CookieBanner t={en.cookies} />
      </body>
    </html>
  );
}
