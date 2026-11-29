import localFont from "next/font/local";
import "./globals.css";
import TopBar from "@/components/nav/TopBar";
import Footer from "@/components/Footer";
import GridOverlay from "@/components/layout/GridOverlay";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Preloader, { bootScript } from "@/components/motion/Preloader";
import Curtain from "@/components/nav/Curtain";
import { langScript } from "@/lib/lang-detect";
import { site, copy } from "@/data";
import { LangProvider } from "@/components/LangProvider";

// Self-hosted variable fonts (SIL OFL, licenses in app/fonts/). Latin subset only (EN/ID).
const archivo = localFont({
  src: "./fonts/archivo-latin-variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-archivo",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

// Greeting-only subsets of Noto Sans JP / KR / SC (SIL OFL, app/fonts/OFL-NotoSans-CJK.txt): just the glyphs of
// こんにちは, 안녕하세요 and 你好 for the preloader (≈ 13 KB together); system fonts are the fallback.
const notoJa = localFont({ src: "./fonts/noto-sans-jp-greeting.woff2", weight: "800", display: "swap", variable: "--font-greet-ja", fallback: ["system-ui"] });
const notoKo = localFont({ src: "./fonts/noto-sans-kr-greeting.woff2", weight: "800", display: "swap", variable: "--font-greet-ko", fallback: ["system-ui"] });
const notoZh = localFont({ src: "./fonts/noto-sans-sc-greeting.woff2", weight: "800", display: "swap", variable: "--font-greet-zh", fallback: ["system-ui"] });

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin-variable.woff2",
  weight: "100 800",
  style: "normal",
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const metadata = {
  title: { default: `${site.name} | ${copy.en.role}`, template: `%s | ${site.shortName}` },
  description: `${copy.en.headline} ${copy.en.intro}`,
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  // og:image / twitter:image come from app/opengraph-image.png (+ .alt.txt), built by scripts/build-og.mjs.
  openGraph: {
    title: `${site.name} | ${copy.en.role}`,
    description: copy.en.headline,
    url: site.url,
    siteName: site.name,
    type: "website",
    locale: "en_US",
    alternateLocale: ["id_ID"],
  },
  twitter: { card: "summary_large_image", title: `${site.name} | ${copy.en.role}`, description: copy.en.headline },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  // Same value as --color-navy in app/globals.css (metadata cannot read CSS variables).
  themeColor: "#0B2639",
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the inline scripts set html[lang], data-lang-pending and data-boot before hydration.
    <html lang="en" className={`${archivo.variable} ${jetbrainsMono.variable} ${notoJa.variable} ${notoKo.variable} ${notoZh.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: a saved Indonesian choice (otherwise English) and whether the preloader shows
            (first visit of the session, motion OK). */}
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <LangProvider>
          <TopBar />
          <main id="main" tabIndex={-1} className="relative focus:outline-none">
            {children}
          </main>
          <Footer />
          <Curtain />
          <SmoothScroll />
          <Preloader />
        </LangProvider>
        <GridOverlay />
      </body>
    </html>
  );
}
