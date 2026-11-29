import localFont from "next/font/local";
import "./globals.css";
import TopBar from "@/components/nav/TopBar";
import Footer from "@/components/Footer";
import GridOverlay from "@/components/layout/GridOverlay";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Preloader, { bootScript } from "@/components/motion/Preloader";
import Curtain from "@/components/nav/Curtain";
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
  openGraph: {
    title: `${site.name} | ${copy.en.role}`,
    description: copy.en.headline,
    type: "website",
    locale: "en_US",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  // Same value as --color-navy in app/globals.css (metadata cannot read CSS variables).
  themeColor: "#0B2639",
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the inline boot script may set html[data-boot] before hydration.
    <html lang="en" className={`${archivo.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: decide whether the preloader shows (first visit of the session, motion OK). */}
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
