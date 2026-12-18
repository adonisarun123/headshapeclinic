import type { Metadata, Viewport } from "next";
import { Crimson_Text, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { CANONICAL_ORIGIN, CLINIC_NAME, GTM_ID } from "@/lib/site";
import { Analytics } from "@/components/Analytics";
import { TagManager, TagManagerNoScript } from "@/components/TagManager";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || undefined;
/** Google Search Console HTML-tag verification token (the content="..." value only). */
const GSC_TOKEN = process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined;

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
  // Icons come from the app/ file conventions: favicon.ico, icon.png, apple-icon.png (the logo's baby face).
  formatDetection: { telephone: false },
  ...(GSC_TOKEN ? { verification: { google: GSC_TOKEN } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#222222",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${crimson.variable} ${source.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <TagManagerNoScript id={GTM_ID} />
        {children}
        <Analytics id={GA_ID} />
        <TagManager id={GTM_ID} />
      </body>
    </html>
  );
}
