import "./globals.css";
import { Instrument_Serif, Manrope } from "next/font/google";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400", // the only weight this family ships
  style: ["normal", "italic"],
  variable: "--serif",
  display: "swap",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--body",
  display: "swap",
});

export const metadata = {
  // set NEXT_PUBLIC_SITE_URL (e.g. https://yourdomain.com) so share images get absolute URLs
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined,
  title: "Heritage Window Solutions",
  description: "Made-to-measure blinds",
};

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${body.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
