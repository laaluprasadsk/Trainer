import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#050807" }}>
        <svg width="140" height="140" viewBox="0 0 64 64">
          <path d="M12 14H52V22H38L42 26L26 52L30 32H24L28 22H12Z" fill="#c6ff00" />
        </svg>
      </div>
    ),
    size,
  );
}
