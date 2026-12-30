import { Inter } from "next/font/google";

// latin-ext covers the Polish characters (ą, ę, ł, ś, ż …)
export const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
});
