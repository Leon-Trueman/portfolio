import localFont from "next/font/local";
import "./globals.css";
import TopBar from "@/components/nav/TopBar";
import Footer from "@/components/Footer";
import GridOverlay from "@/components/layout/GridOverlay";
import SmoothScroll from "@/components/motion/SmoothScroll";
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
    <html lang="en" className={`${archivo.variable} ${jetbrainsMono.variable}`}>
      <body>
        <LangProvider>
          <TopBar />
          <main id="main" tabIndex={-1} className="relative focus:outline-none">
            {children}
          </main>
          <Footer />
        </LangProvider>
        <SmoothScroll />
        <GridOverlay />
      </body>
    </html>
  );
}
