import { ImageResponse } from "next/og";

export const alt = "Artfuli Jewelry, handcrafted 925 sterling silver and 18k gold vermeil from Bali";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Branded social share card rendered at build time.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #163033 0%, #0d1d1f 100%)",
          color: "#ffffff",
          padding: "72px 80px",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 22,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#81d8d0",
          }}
        >
          925 Sterling Silver &amp; 18k Gold Vermeil
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 112, fontWeight: 600, lineHeight: 1 }}>
            Artfuli Jewelry
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 34,
              color: "#d8e6e5",
              maxWidth: 900,
            }}
          >
            Handcrafted in Bali since 2004. Fine jewelry, beads and findings.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 24,
            color: "#b4ccca",
          }}
        >
          <div style={{ display: "flex" }}>Direct from our Bali workshop</div>
          <div style={{ display: "flex", color: "#81d8d0" }}>artfulijewelry.id</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
