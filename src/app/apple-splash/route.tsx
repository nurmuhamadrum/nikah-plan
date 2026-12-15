import { ImageResponse } from "next/og";
import { LOGO_ASPECT, buildLogoMarkSvg } from "@/lib/brand-logo.mjs";

export const runtime = "edge";

const LOGO_H = 230;
const LOGO_W = LOGO_H * LOGO_ASPECT;
const LOGO_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  buildLogoMarkSvg({ variant: "dark", id: "as" })
)}`;

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#323338",
          fontFamily: "sans-serif",
          color: "#FFFFFF",
          position: "relative",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={LOGO_DATA_URI}
          width={Math.round(LOGO_W)}
          height={Math.round(LOGO_H)}
          alt=""
          style={{ marginBottom: 44 }}
        />

        <div
          style={{
            display: "flex",
            fontSize: 78,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
          }}
        >
          Nikah
          <span style={{ color: "#6161FF" }}>Plan</span>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 22,
            gap: 14,
            alignItems: "center",
          }}
        >
          <div style={{ width: 16, height: 16, borderRadius: 999, background: "#FF7575" }} />
          <div style={{ width: 16, height: 16, borderRadius: 999, background: "#FDAB3D" }} />
          <div style={{ width: 16, height: 16, borderRadius: 999, background: "#FFCC00" }} />
          <div style={{ width: 16, height: 16, borderRadius: 999, background: "#2A5C4E" }} />
          <div style={{ width: 16, height: 16, borderRadius: 999, background: "#6161FF" }} />
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 140,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              width: 120,
              height: 4,
              borderRadius: 999,
              background: "#6161FF",
            }}
          />
          <div
            style={{
              fontSize: 24,
              color: "#DBDBFF",
              letterSpacing: "0.02em",
            }}
          >
            Wedding &amp; Honeymoon Work OS
          </div>
        </div>
      </div>
    ),
    {
      width: 1170,
      height: 2532,
    }
  );
}
