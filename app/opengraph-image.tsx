import { ImageResponse } from "next/og";
import { NOM_MARQUE } from "@/lib/marque";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = "Yannick — Des idées claires, des projets utiles.";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "flex-start",
          background: "#F3F0EA",
          color: "#24202E",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "center",
          padding: "96px",
          width: "100%",
        }}
      >
        <div
          style={{
            color: "#7444C8",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 112,
            lineHeight: 1,
          }}
        >
          {NOM_MARQUE}
        </div>
        <div
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 52,
            lineHeight: 1.25,
            marginTop: 36,
            maxWidth: 950,
          }}
        >
          Des idées claires, des projets utiles.
        </div>
        <div
          style={{
            background: "#7444C8",
            height: 5,
            marginTop: 42,
            width: 128,
          }}
        />
      </div>
    ),
    size,
  );
}
