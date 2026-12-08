import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "iamÅyo — Web3 Community Manager & Moderator",
    short_name: "iamÅyo",
    description:
      "Portfolio of Ayo (@ayoonchain_), Web3 Community Manager and Moderator scaling safe, active communities across Solana and onchain ecosystems.",
    start_url: "/",
    display: "standalone",
    background_color: "#06102A",
    theme_color: "#1446F0",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
