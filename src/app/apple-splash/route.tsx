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
          backgroundColor: "#141726",
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgba(79, 107, 246, 0.34), transparent 48%), radial-gradient(circle at 12% 88%, rgba(79, 107, 246, 0.22), transparent 50%), linear-gradient(155deg, #1B2038 0%, #141724 55%, #1D1B2C 100%)",
          fontFamily: "sans-serif",
          color: "#FFFFFF",
          position: "relative",
        }}
      >
        {/* Logo brand resmi — tanpa kotak */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={LOGO_DATA_URI}
          width={Math.round(LOGO_W)}
          height={Math.round(LOGO_H)}
          alt=""
          style={{ marginBottom: 44 }}
        />

        {/* Brand Wordmark */}
        <div
          style={{
            display: "flex",
            fontSize: 78,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: "#FFFFFF",
          }}
        >
          Nikah
          <span style={{ color: "#6F94FF" }}>Plan</span>
        </div>

        {/* Subtitle */}
        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: 30,
            color: "rgba(255, 255, 255, 0.72)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          From &ldquo;I Do&rdquo; to Honeymoon
        </div>

        {/* Bottom Fine Gold Line */}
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
              background:
                "linear-gradient(90deg, rgba(79,107,246,0.2) 0%, #6F94FF 50%, rgba(79,107,246,0.2) 100%)",
            }}
          />
          <div
            style={{
              fontSize: 22,
              color: "rgba(255, 255, 255, 0.45)",
              letterSpacing: "0.04em",
            }}
          >
            Wedding &amp; Honeymoon Budget Planner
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
