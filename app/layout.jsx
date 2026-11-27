import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import GridOverlay from "@/components/layout/GridOverlay";
import { profile, content } from "@/data/profile";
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
  title: { default: `${profile.name} | ${content.en.role}`, template: `%s | ${profile.shortName}` },
  description: `${content.en.headline} ${content.en.intro}`,
  openGraph: {
    title: `${profile.name} | ${content.en.role}`,
    description: content.en.headline,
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
          <Nav />
          <main>{children}</main>
          <Footer />
        </LangProvider>
        <GridOverlay />
      </body>
    </html>
  );
}
