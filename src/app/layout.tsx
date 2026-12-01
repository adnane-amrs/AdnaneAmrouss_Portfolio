import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Bricolage_Grotesque, Geist_Mono, Instrument_Serif, Inter } from "next/font/google";
import { LanguageProvider } from "@/providers/LanguageProvider";
import { SmoothScroll } from "@/providers/SmoothScroll";
import { PageTransitionProvider } from "@/providers/PageTransition";
import { IntroProvider } from "@/components/layout/Intro";
import { Cursor } from "@/components/layout/Cursor";
import { Dock } from "@/components/layout/Dock";
import { en } from "@/content/en";
import { site } from "@/content/site";
import "./globals.css";

// Same pairing as the Sunroom reference: Bricolage Grotesque for headings, Inter for text.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.website),
  title: en.meta.title,
  description: en.meta.description,
  keywords: [
    "Data Scientist",
    "Data Engineer",
    "Machine Learning Engineer",
    "Computer Vision",
    "NLP",
    "Morocco",
    "Adnane Amrouss",
  ],
  authors: [{ name: site.name, url: site.website }],
  openGraph: {
    type: "website",
    url: site.website,
    title: en.meta.title,
    description: en.meta.description,
    siteName: site.name,
    locale: "en_US",
    alternateLocale: ["fr_FR"],
    images: [{ url: site.photo, width: 2048, height: 2048, alt: site.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: en.meta.title,
    description: en.meta.description,
  },
};

const THEME_SCRIPT = `(function(){
  try { if (localStorage.getItem("theme") === "light") document.documentElement.setAttribute("data-theme", "light"); } catch (e) {}
})();`;

const FONTS_READY_SCRIPT = `(function(){
  var d = document.documentElement, done = false;
  function ready(){
    if (done) return; done = true;
    window.__fontsReadyAt = performance.now();
    d.classList.add("fonts-ready");
    window.dispatchEvent(new Event("fonts-ready"));
  }
  setTimeout(ready, 2500);
  try { document.fonts.load('400 100px "Bricolage Grotesque"').then(ready, ready); } catch (e) { ready(); }
})();`;

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline script adds `fonts-ready` to <html> before React hydrates
    <html
      lang="en"
      className={`${bricolage.variable} ${inter.variable} ${geistMono.variable} ${instrument.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Marks <html> with `fonts-ready` once the headline font has loaded (2.5 s at most), so the
            intro loader never shows the name in a fallback font. Runs before React hydrates. */}
        {/* Saved light/dark choice, applied before the page paints */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: FONTS_READY_SCRIPT }} />
      </head>
      <body>
        {/* Without JavaScript the intro could never finish, so hide it */}
        <noscript>
          <style>{"[data-intro]{display:none!important}"}</style>
        </noscript>
        <LanguageProvider>
          <SmoothScroll>
            <PageTransitionProvider>
              <IntroProvider>
                {children}
                {/* The top bar lives here, not in each page, so it stays put while pages change
                    (and its current-page pill can glide from link to link) */}
                <Dock />
              </IntroProvider>
            </PageTransitionProvider>
          </SmoothScroll>
        </LanguageProvider>
        {/* Small dot following the mouse (mouse/trackpad only) */}
        <Cursor />
        {/* Vercel Web Analytics: page views and visitors, without cookies (only sends data on Vercel) */}
        <Analytics />
      </body>
    </html>
  );
}
