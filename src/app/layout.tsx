import type { Metadata, Viewport } from "next";
import { Crimson_Text, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { CANONICAL_ORIGIN, CLINIC_NAME } from "@/lib/site";

// next/font self-hosts the files at build time (no runtime request to Google).
const crimson = Crimson_Text({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-crimson", display: "swap" });
const source = Source_Sans_3({ subsets: ["latin"], variable: "--font-source", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_ORIGIN),
  title: { default: `Infant Head Shape Care in India | ${CLINIC_NAME}`, template: `%s` },
  description: "Assessment and care for babies with head shape concerns: flat head syndrome, craniosynostosis, helmet therapy and surgery. Request a consultation.",
  applicationName: CLINIC_NAME,
  openGraph: { siteName: CLINIC_NAME, locale: "en_IN", type: "website", images: [{ url: "/brand/logo.jpg", width: 1080, height: 1080, alt: CLINIC_NAME }] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/brand/logo-512.jpg", apple: "/brand/logo-512.jpg" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#24211f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${crimson.variable} ${source.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
