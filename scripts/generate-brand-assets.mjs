import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BRAND_NAVY, buildLogoMarkSvg } from "../src/lib/brand-logo.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "../public");
const ICONS_DIR = path.join(PUBLIC_DIR, "icons");
const BRAND_DIR = path.join(PUBLIC_DIR, "brand");
const APP_DIR = path.resolve(__dirname, "../src/app");

fs.mkdirSync(ICONS_DIR, { recursive: true });
fs.mkdirSync(BRAND_DIR, { recursive: true });

const png = (svg, size, file) =>
  sharp(Buffer.from(svg), { density: 384 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(file);

async function main() {
  // 1. Logo master transparan (svg + png) untuk background terang & gelap
  for (const variant of ["light", "dark"]) {
    const svg = buildLogoMarkSvg({ variant, id: `bm-${variant}` });
    fs.writeFileSync(path.join(BRAND_DIR, `logo-mark-${variant}.svg`), svg);
    const squarePng = buildLogoMarkSvg({ variant, size: 1024, padding: 120, id: `bp-${variant}` });
    await png(squarePng, 1024, path.join(BRAND_DIR, `logo-mark-${variant}.png`));
  }

  // 2. Ikon PWA
  //  - purpose "any": transparan, varian dark (native splash di atas #141726)
  //  - maskable & apple-touch: latar solid navy, logo di safe-zone
  const any = (size) => buildLogoMarkSvg({ variant: "dark", size, padding: Math.round(size * 0.14), id: "pa" });
  const solid = (size, pad) =>
    buildLogoMarkSvg({ variant: "dark", size, padding: Math.round(size * pad), background: BRAND_NAVY, id: "ps" });

  await Promise.all([
    png(any(512), 512, path.join(ICONS_DIR, "icon-512.png")),
    png(any(192), 192, path.join(ICONS_DIR, "icon-192.png")),
    png(solid(512, 0.2), 512, path.join(ICONS_DIR, "icon-maskable-512.png")),
    png(solid(180, 0.16), 180, path.join(ICONS_DIR, "apple-touch-icon.png")),
  ]);

  // 3. Favicon SVG (rounded square navy)
  const favInner = buildLogoMarkSvg({ variant: "dark", size: 64, padding: 10, id: "fv" })
    .replace(/^<svg[^>]*>/, "")
    .replace(/<\/svg>$/, "");
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="15" fill="${BRAND_NAVY}" />${favInner}</svg>\n`;
  fs.writeFileSync(path.join(ICONS_DIR, "icon.svg"), favicon);
  fs.writeFileSync(path.join(APP_DIR, "icon.svg"), favicon);

  console.log("Brand assets generated.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
