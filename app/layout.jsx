import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import TopBar from "@/components/nav/TopBar";
import Footer from "@/components/Footer";
import GridOverlay from "@/components/layout/GridOverlay";
import { site, copy } from "@/data";
import { LangProvider } from "@/components/LangProvider";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-space-grotesk",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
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
  // Same value as --color-bg in app/globals.css (metadata cannot read CSS variables).
  themeColor: "#0B0D10",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body>
        <LangProvider>
          <TopBar />
          <main id="main" tabIndex={-1} className="focus:outline-none">
            {children}
          </main>
          <Footer />
        </LangProvider>
        <GridOverlay />
      </body>
    </html>
  );
}
