import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Áurea Resort, na Serra da Mantiqueira, iluminado ao anoitecer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const photo = readFileSync(join(process.cwd(), "src/fotos/resort.jpg"), "base64");
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#14251d" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${photo}`} alt="" width={1200} height={630} style={{ position: "absolute", objectFit: "cover", opacity: 0.55 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 72, color: "#fff" }}>
          <div style={{ fontSize: 120, lineHeight: 1 }}>Áurea Resort</div>
          <div style={{ fontSize: 38, marginTop: 20, color: "#e4c78d" }}>Serra da Mantiqueira, Brasil</div>
        </div>
      </div>
    ),
    size,
  );
}
