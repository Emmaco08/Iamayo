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

export const metadata: Metadata = {
  title: "iamÅyo — Web3 Community Manager & Moderator",
  description:
    "Portfolio of Ayo (@ayoonchain_), Web3 Community Manager and Moderator building safe, active, high-retention communities on Solana and across onchain ecosystems.",
  openGraph: {
    title: "iamÅyo — Web3 Community Manager & Moderator",
    description:
      "Web3 Community Manager and Moderator building safe, active communities on Solana and across onchain ecosystems.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1446F0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${interTight.variable}`}>
      <body className="min-h-dvh antialiased">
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
