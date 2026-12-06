import type { Metadata } from "next";
import { Big_Shoulders, DM_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const bigShoulders = Big_Shoulders({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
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
      className={`${bigShoulders.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("iamayo-theme");if(t==="dark"||t==="light"){document.documentElement.setAttribute("data-theme",t);}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-dvh antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--surface-elevated)",
              color: "var(--ink)",
              border: "1px solid var(--border)",
            },
          }}
        />
      </body>
    </html>
  );
}
