import { ImageResponse } from "next/og";
import { LOGO_ASPECT, buildLogoMarkSvg } from "@/lib/brand-logo.mjs";

const LOGO_H = 60;
const LOGO_W = LOGO_H * LOGO_ASPECT;
const LOGO_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  buildLogoMarkSvg({ variant: "light", id: "og" })
)}`;

export const alt = "NikahPlan — Wedding & Honeymoon Budget Planner";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
          background: "#FFFFFF",
          color: "#323338",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Soft Pastel Mist Accent Panel */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "170px",
            background: "#F0F3FF",
            display: "flex",
          }}
        />

        {/* Top Brand Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 1,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={LOGO_DATA_URI}
              width={Math.round(LOGO_W)}
              height={LOGO_H}
              alt=""
            />
            <span
              style={{
                fontSize: "30px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: "#323338",
              }}
            >
              NikahPlan
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "40px",
              background: "#DBDBFF",
              padding: "10px 22px",
              fontSize: "16px",
              fontWeight: 600,
              color: "#323338",
            }}
          >
            1× Bayar untuk 2 Akun Pasangan
          </div>
        </div>

        {/* Center Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "980px",
            zIndex: 1,
          }}
        >
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: "-0.025em",
              display: "flex",
              flexDirection: "column",
              color: "#323338",
            }}
          >
            <span>Atur Budget Nikah &amp; Bulan Madu</span>
            <span style={{ color: "#6161FF" }}>
              Lebih Rapi Berdua Bersama Pasangan
            </span>
          </div>
          <div
            style={{
              fontSize: "22px",
              lineHeight: 1.45,
              color: "#535768",
              maxWidth: "860px",
            }}
          >
            Kelola vendor, jadwal DP, dana 2 keluarga, undangan digital 12 tema,
            angpao, hingga dompet honeymoon dalam satu ruang kerja modern.
          </div>
        </div>

        {/* Bottom Multi-Status Work OS Pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            zIndex: 1,
          }}
        >
          {[
            { label: "Budget & Termin", bg: "#2A5C4E", color: "#FFFFFF" },
            { label: "12 Tema Undangan", bg: "#9D50DD", color: "#FFFFFF" },
            { label: "Angpao & Honeymoon", bg: "#FDAB3D", color: "#323338" },
            { label: "Coba Demo Gratis →", bg: "#6161FF", color: "#FFFFFF" },
          ].map((pill) => (
            <div
              key={pill.label}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "12px 22px",
                borderRadius: "40px",
                background: pill.bg,
                fontSize: "16px",
                fontWeight: 600,
                color: pill.color,
              }}
            >
              {pill.label}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
