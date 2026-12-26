import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "Artfuli Jewelry, handcrafted 925 sterling silver and 18k gold vermeil from Bali";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadImageDataUri(relPath: string): Promise<string> {
  const candidates = [
    path.join(process.cwd(), "public", relPath),
    path.join(process.cwd(), "opt1", "public", relPath),
  ];
  for (const fullPath of candidates) {
    try {
      const buf = await readFile(fullPath);
      return `data:image/png;base64,${buf.toString("base64")}`;
    } catch {
      // try next candidate path
    }
  }
  throw new Error(`Missing OG asset: ${relPath}`);
}

// Branded social share card designed so all core marks sit cleanly inside
// the central 630x630 square safe zone (prevents clipping on WhatsApp previews).
export default async function OpengraphImage() {
  const [emblemSrc, wordmarkSrc] = await Promise.all([
    loadImageDataUri("images/artfuli-emblem.png"),
    loadImageDataUri("images/artfuli-wordmark-white.png"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 50% 42%, #1b3d40 0%, #102527 55%, #091517 100%)",
          color: "#ffffff",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Subtle full-card hairline frame (visible on wide previews) */}
        <div
          style={{
            position: "absolute",
            top: 32,
            right: 32,
            bottom: 32,
            left: 32,
            border: "1px solid rgba(129, 216, 208, 0.22)",
            display: "flex",
          }}
        />

        {/* Core lockup strictly centered inside the 630x630 square safe zone */}
        <div
          style={{
            width: 560,
            height: 520,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <img
            src={emblemSrc}
            alt=""
            width={136}
            height={136}
            style={{ width: 136, height: 136, objectFit: "contain" }}
          />

          <img
            src={wordmarkSrc}
            alt="Artfuli Jewelry"
            width={390}
            height={200}
            style={{
              width: 390,
              height: 200,
              marginTop: 8,
              objectFit: "contain",
            }}
          />

          <div
            style={{
              width: 68,
              height: 1,
              backgroundColor: "rgba(129, 216, 208, 0.65)",
              marginTop: 10,
              display: "flex",
            }}
          />

          <div
            style={{
              marginTop: 22,
              fontSize: 16,
              letterSpacing: 7,
              textTransform: "uppercase",
              color: "#81d8d0",
              display: "flex",
            }}
          >
            BALI · EST. 2004
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
