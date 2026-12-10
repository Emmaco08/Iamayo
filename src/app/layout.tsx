import type { Metadata, Viewport } from "next";
import { Archivo, Inter_Tight } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

// Display: Archivo (variable weight + width axis) for the giant wordmark and headings.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});

// Text: Inter Tight for UI, labels and body copy.
const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const SITE_URL = "https://ayoonchain.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "iamÅyo — Web3 Community Manager & Moderator",
    template: "%s · iamÅyo",
  },
  description:
    "Portfolio of Ayo (@ayoonchain_), Web3 Community Manager and Moderator building safe, active, high-retention Discord and Telegram communities across Solana and onchain ecosystems since 2022.",
  keywords: [
    "iamÅyo",
    "iamayo",
    "ayoonchain",
    "Web3 Community Manager",
    "Web3 Moderator",
    "Solana Community Manager",
    "Discord Architect",
    "Discord Security Moderator",
    "Telegram Community Manager",
    "Crypto Community Growth",
  ],
  authors: [{ name: "Ayo", url: "https://x.com/ayoonchain_" }],
  creator: "Ayo (@ayoonchain_)",
  publisher: "iamÅyo",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "iamÅyo",
    title: "iamÅyo — Web3 Community Manager & Moderator",
    description:
      "Strategic Web3 moderation that drives real retention. Building safe, active, high-trust communities across Solana and onchain ecosystems since 2022.",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@ayoonchain_",
    title: "iamÅyo — Web3 Community Manager & Moderator",
    description:
      "Web3 Community Manager & Moderator building safe, active, high-retention communities on Solana and across onchain ecosystems.",
  },
  category: "portfolio",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1446F0" },
    { media: "(prefers-color-scheme: dark)", color: "#06102A" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Ayo",
      alternateName: ["iamÅyo", "@ayoonchain_"],
      url: SITE_URL,
      image: `${SITE_URL}/images/ayo-portrait.jpg`,
      jobTitle: "Web3 Community Manager & Moderator",
      description:
        "Web3 Community Manager and Moderator specializing in Solana ecosystems, Discord architecture, anti-scam defense, and community retention.",
      sameAs: ["https://x.com/ayoonchain_", "https://t.me/ayoonchain"],
      knowsAbout: [
        "Web3 Community Management",
        "Solana Ecosystem",
        "Discord Server Architecture",
        "Auto-Mod & Security",
        "Telegram Moderation",
        "Community Retention",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "iamÅyo",
      description:
        "Portfolio of Ayo (@ayoonchain_), Web3 Community Manager & Moderator.",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var k="color-scheme";var s=localStorage.getItem(k);var m=document.querySelector('meta[name="color-scheme"]');if(s==="dark"||s==="light"){if(m)m.content=s;document.documentElement.dataset.theme=s;}else{if(m)m.content="light dark";var d=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=d?"dark":"light";}}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${interTight.variable}`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "#06102A",
              color: "#FFFFFF",
              border: "1px solid rgba(255,255,255,0.14)",
              borderRadius: "999px",
              fontFamily: "var(--font-body)",
            },
          }}
        />
      </body>
    </html>
  );
}
