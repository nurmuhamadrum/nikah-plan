// Sumber tunggal geometri logo NikahPlan (2 cincin bertaut + berlian).
// Dipakai oleh komponen <LogoMark />, ImageResponse (OG / splash) dan skrip generator ikon PWA.
// File .mjs agar bisa diimpor langsung oleh Node (scripts/) maupun bundler Next.js.

/** Palet resmi logo (monday.com DESIGN.md: Ink #323338 + Electric Indigo #6161FF). */
export const LOGO_COLORS = {
  light: { left: "#323338", right: "#6161FF" },
  dark: { left: "#FFFFFF", right: "#6161FF" },
};

/** Warna latar solid Surface Ink (manifest, splash, ikon maskable). */
export const BRAND_NAVY = "#323338";

/** Bounding box logo (pad 10 unit di sekeliling ikon). */
export const LOGO_VIEWBOX = { x: 188, y: 228, width: 574, height: 432 };
export const LOGO_ASPECT = LOGO_VIEWBOX.width / LOGO_VIEWBOX.height;

const R = 152; // jari-jari garis tengah cincin
const STROKE = 36;
const GAP = 18; // celah di titik "bertaut"
const LEFT = { cx: 368, cy: 478 };
const RIGHT = { cx: 580, cy: 478 };
// Titik potong kedua cincin
const TOP_X = (LEFT.cx + RIGHT.cx) / 2;
const DY = Math.sqrt(R * R - ((RIGHT.cx - LEFT.cx) / 2) ** 2);
const TOP = { x: TOP_X, y: LEFT.cy - DY };
const BOTTOM = { x: TOP_X, y: LEFT.cy + DY };

/**
 * Mengembalikan isi <svg> (tanpa tag svg) untuk logo.
 * @param {{ left: string, right: string }} colors
 * @param {string} id prefix unik untuk mask / clipPath
 */
export function buildLogoMarkInner(colors, id = "npl") {
  const vb = LOGO_VIEWBOX;
  const maskBox = `maskUnits="userSpaceOnUse" x="${vb.x}" y="${vb.y}" width="${vb.width}" height="${vb.height}"`;
  const cutStroke = STROKE + GAP * 2;

  return `
<defs>
  <clipPath id="${id}-ct"><circle cx="${TOP.x}" cy="${TOP.y}" r="62" /></clipPath>
  <clipPath id="${id}-cb"><circle cx="${BOTTOM.x}" cy="${BOTTOM.y}" r="62" /></clipPath>
  <mask id="${id}-ml" ${maskBox}>
    <rect x="${vb.x}" y="${vb.y}" width="${vb.width}" height="${vb.height}" fill="#fff" />
    <g clip-path="url(#${id}-ct)">
      <circle cx="${RIGHT.cx}" cy="${RIGHT.cy}" r="${R}" fill="none" stroke="#000" stroke-width="${cutStroke}" />
    </g>
  </mask>
  <mask id="${id}-mr" ${maskBox}>
    <rect x="${vb.x}" y="${vb.y}" width="${vb.width}" height="${vb.height}" fill="#fff" />
    <g clip-path="url(#${id}-cb)">
      <circle cx="${LEFT.cx}" cy="${LEFT.cy}" r="${R}" fill="none" stroke="#000" stroke-width="${cutStroke}" />
    </g>
  </mask>
</defs>
<g mask="url(#${id}-ml)">
  <circle cx="${LEFT.cx}" cy="${LEFT.cy}" r="${R}" fill="none" stroke="${colors.left}" stroke-width="${STROKE}" />
  <path d="M338 247H398L430 281L368 318L306 281Z" fill="none" stroke="${colors.left}" stroke-width="17" stroke-linejoin="miter" />
</g>
<g mask="url(#${id}-mr)">
  <circle cx="${RIGHT.cx}" cy="${RIGHT.cy}" r="${R}" fill="none" stroke="${colors.right}" stroke-width="${STROKE}" />
</g>`.trim();
}

/**
 * SVG string lengkap (mandiri) untuk logo.
 * @param {{ variant?: "light" | "dark", background?: string | null, size?: number, padding?: number, id?: string }} [opts]
 *  - size & padding: bila diisi, SVG dibuat persegi (size x size) dengan logo diskalakan
 *    ke area (size - 2 * padding) dan ditaruh di tengah (dipakai untuk ikon PWA).
 */
export function buildLogoMarkSvg(opts = {}) {
  const { variant = "dark", background = null, size, padding = 0, id = "npl" } = opts;
  const inner = buildLogoMarkInner(LOGO_COLORS[variant], id);
  const vb = LOGO_VIEWBOX;

  if (!size) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.x} ${vb.y} ${vb.width} ${vb.height}" fill="none">${background ? `<rect x="${vb.x}" y="${vb.y}" width="${vb.width}" height="${vb.height}" fill="${background}" />` : ""}${inner}</svg>`;
  }

  const area = size - padding * 2;
  const scale = area / Math.max(vb.width, vb.height);
  const w = vb.width * scale;
  const h = vb.height * scale;
  const tx = (size - w) / 2 - vb.x * scale;
  const ty = (size - h) / 2 - vb.y * scale;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none">${background ? `<rect width="${size}" height="${size}" fill="${background}" />` : ""}<g transform="translate(${tx} ${ty}) scale(${scale})">${inner}</g></svg>`;
}
