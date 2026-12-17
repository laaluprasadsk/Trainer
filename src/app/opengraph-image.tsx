import { ImageResponse } from "next/og";

export const alt = "Trainrr: book verified personal trainers in Bengaluru";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#1e2421",
          color: "#edefe8",
          padding: 72,
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ position: "absolute", right: -80, top: -90, width: 360, height: 360, borderRadius: 999, background: "#c9302a", display: "flex" }} />
        <div style={{ position: "absolute", right: 210, bottom: -120, width: 260, height: 260, borderRadius: 999, background: "#1f57d6", display: "flex" }} />
        <div style={{ position: "absolute", right: 90, bottom: 110, width: 110, height: 110, borderRadius: 999, background: "#f4c21b", display: "flex" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="76" height="76" viewBox="-2 -2 68 68">
            <rect width="64" height="64" rx="16" fill="#050807" stroke="#c6ff00" strokeWidth="3" />
            <path d="M12 14H52V22H38L42 26L26 52L30 32H24L28 22H12Z" fill="#c6ff00" />
          </svg>
          <span style={{ fontSize: 48, fontWeight: 800 }}>Trainrr</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
          <span style={{ fontSize: 88, fontWeight: 900, lineHeight: 0.95, textTransform: "uppercase", letterSpacing: -2 }}>
            Verified trainers, booked around your day.
          </span>
          <span style={{ marginTop: 28, fontSize: 32, color: "rgba(237,239,232,0.7)" }}>
            1-on-1 sessions at home, gym, park or online in Bengaluru
          </span>
        </div>
      </div>
    ),
    size,
  );
}
