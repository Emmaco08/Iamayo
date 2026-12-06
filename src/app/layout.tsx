import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
    <html
      lang="en"
      className={`${bricolage.variable} ${jakarta.variable}`}
    >
      <body className="min-h-dvh bg-[var(--bg)] text-[var(--ink)] antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#081B4B",
              color: "#FFFFFF",
              border: "1px solid rgba(255,255,255,0.14)",
            },
          }}
        />
      </body>
    </html>
  );
}
