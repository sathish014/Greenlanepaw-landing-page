import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import CookieBanner from "@/components/CookieBanner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Zuno PetCare | AI-Powered Pet Care & Veterinary Services",
  description: "Discover Zuno PetCare, an AI-powered connected pet-care platform. Organise your pet's information, explore veterinary services, get AI assistance and discover participating pet-care providers.",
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}
