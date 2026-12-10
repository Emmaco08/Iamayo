import { ImageResponse } from "next/og";

export const alt =
  "iamÅyo — Web3 Community Manager & Moderator on Solana";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background:
            "radial-gradient(circle at 78% 24%, #356EFF 0%, #1446F0 44%, #06102A 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row: Brand Badge + Handle */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 16,
                background: "rgba(255,255,255,0.14)",
                border: "1.5px solid rgba(255,255,255,0.34)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="40"
                height="40"
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="33.5"
                  cy="14.2"
                  r="3.9"
                  stroke="#FFFFFF"
                  strokeWidth="2.8"
                />
                <path
                  d="M 15.5 48.5 C 21.8 39.8, 29.5 24.4, 33.6 22.8 C 36.2 21.8, 39.6 34.4, 44.8 47.6"
                  stroke="#FFFFFF"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 21.8 39.2 C 30.8 36.2, 41.2 33.8, 50.8 31.6"
                  stroke="#BFD4FF"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span
              style={{
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              iamÅyo
            </span>
          </div>

          <div
            style={{
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.28)",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            @ayoonchain_
          </div>
        </div>

        {/* Center Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            maxWidth: 960,
          }}
        >
          <div
            style={{
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 0.96,
              letterSpacing: "-0.04em",
            }}
          >
            Web3 Community Manager &amp; Moderator
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "rgba(255,255,255,0.86)",
              maxWidth: 820,
            }}
          >
            Building safe, active, high-retention communities across Solana and
            onchain ecosystems since 2022.
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.22)",
            paddingTop: 26,
            fontSize: 22,
            color: "#BFD4FF",
            fontWeight: 600,
          }}
        >
          <span>50K+ Community Members</span>
          <span>24/7 Discord &amp; Telegram Coverage</span>
          <span style={{ color: "#FFFFFF" }}>ayoonchain.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
