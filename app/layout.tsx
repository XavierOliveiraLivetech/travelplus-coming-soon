import { HashlessAnchors } from "@/components/HashlessAnchors";
import { basePath } from "@/lib/basePath";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { preload } from "react-dom";
import "./globals.css";

/** Google Tag Manager container for travelplus.pt (same as the current page). */
const GTM_ID = "GTM-5FVKHX86";

const SITE_TITLE = "TravelPlus - Brevemente";
const SITE_DESCRIPTION =
  "Os operadores com que já trabalhas numa só pesquisa, orçamentos em minutos e o site da agência a reservar sozinho. Reserva o teu lugar.";

export const metadata: Metadata = {
  metadataBase: new URL("https://travelplus.pt"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "TravelPlus",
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
  // Light hero ground (--papel)
  themeColor: "#f7f5f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fontUrl = `${basePath}/Fonts/Geist-VariableFont_wght.woff2`;
  const fontFallbackUrl = `${basePath}/Fonts/Geist-VariableFont_wght.ttf`;
  preload(fontUrl, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  return (
    <html lang="pt-PT">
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
        <HashlessAnchors />

        <Script id="gtm-init" strategy="lazyOnload">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
        {/* After onload: GTM (~180 KB) no longer competes with the hero for
            bandwidth and main thread on phones */}
        <Script
          id="gtm"
          strategy="lazyOnload"
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        />
      </body>
    </html>
  );
}
