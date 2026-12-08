import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(145deg, #2B66FF 0%, #1446F0 55%, #071A6B 100%)",
          borderRadius: 40,
        }}
      >
        <svg
          width="136"
          height="136"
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
    ),
    { ...size }
  );
}
