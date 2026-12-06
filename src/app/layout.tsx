import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable}`}>
      <body className="min-h-dvh bg-[var(--bg)] text-[var(--ink)] antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#07122B",
              color: "#FFFFFF",
              border: "1px solid rgba(255,255,255,0.14)",
              borderRadius: "14px",
            },
          }}
        />
      </body>
    </html>
  );
}
