import { basePath } from "@/lib/basePath";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { preload } from "react-dom";
import "./globals.css";

/** Google Tag Manager container for travelplus.pt. */
const GTM_ID = "GTM-5FVKHX86";

const SITE_TITLE = "Travel Plus — Brevemente";
const SITE_DESCRIPTION =
  "A sua próxima aventura está prestes a começar. Registe o seu e-mail e acompanhe todas as novidades da Travel Plus.";

export const metadata: Metadata = {
  // Social previews need absolute URLs; the share image comes from app/opengraph-image.png.
  metadataBase: new URL("https://travelplus.pt"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Travel Plus",
    locale: "pt_PT",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // WOFF2 is the same font (identical tables and glyphs) at ~40% of the TTF size;
  // the TTF stays as a fallback.
  const fontUrl = `${basePath}/Fonts/Geist-VariableFont_wght.woff2`;
  const fontFallbackUrl = `${basePath}/Fonts/Geist-VariableFont_wght.ttf`;

  // Fetch the font alongside the CSS instead of after it is parsed.
  preload(fontUrl, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  return (
    <html lang="pt">
      <head>
        <style>{`
          @font-face {
            font-family: "Geist";
            src: url("${fontUrl}") format("woff2"),
              url("${fontFallbackUrl}") format("truetype");
            font-weight: 100 900;
            font-style: normal;
            font-display: swap;
          }
        `}</style>
      </head>
      <body>
        {children}

        {/* Google Tag Manager (snippet supplied for this container). */}
        <Script id="gtm-init">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
        <Script
          id="gtm"
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        />
      </body>
    </html>
  );
}
