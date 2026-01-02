import { ImageResponse } from "next/og";
import { BRAND } from "@/config/brand";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: BRAND.colors.ink,
          color: BRAND.colors.paper,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 88,
          fontWeight: 800,
          letterSpacing: -3,
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", top: 48, left: 48, width: 64, height: 12, background: BRAND.colors.accent }} />
        <div>FREQ</div>
      </div>
    ),
    size
  );
}
