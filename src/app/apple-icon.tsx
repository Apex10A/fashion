import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the same hanger and pocket patch as icon.svg, without the rounded corners iOS adds itself. */
export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#1f1c19" }}>
      <svg viewBox="0 0 32 32" width="180" height="180">
        <path
          d="M13.6 7.4a2.4 2.4 0 1 1 2.4 2.4v2.1L6.2 19.6h19.6L16 11.9"
          fill="none"
          stroke="#f1ede5"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="17.6" y="22" width="5.4" height="5.2" rx="0.9" fill="#e0782c" />
      </svg>
    </div>,
    size,
  );
}
