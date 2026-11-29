import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICONS_DIR = path.resolve(__dirname, "../public/icons");

// Exact Midnight Velvet splash background from public/manifest.json
const SPLASH_BG = "#141726";

function buildEmblemSvg({ background = null, scale = 1 }) {
  const bgRect = background
    ? `<rect width="512" height="512" fill="${background}" />`
    : "";

  const transform =
    scale === 1
      ? ""
      : `transform="translate(256 256) scale(${scale}) translate(-256 -256)"`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" fill="none">
  <defs>
    <linearGradient id="diamondGold" x1="256" y1="112" x2="256" y2="196" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FCE2A6" />
      <stop offset="100%" stop-color="#E09F3E" />
    </linearGradient>
  </defs>
  ${bgRect}
  <g ${transform}>
    <!-- Intertwined Wedding Rings -->
    <circle cx="192" cy="292" r="96" stroke="#E09F3E" stroke-width="26" />
    <circle cx="320" cy="292" r="96" stroke="#7A94FF" stroke-width="26" />
    <!-- Crown Diamond -->
    <path
      d="M256 112L292 154L256 196L220 154L256 112Z"
      fill="url(#diamondGold)"
    />
  </g>
</svg>`;
}

async function generateIcons() {
  const transparentSvg = Buffer.from(
    buildEmblemSvg({ background: null, scale: 0.92 })
  );
  const maskableSvg = Buffer.from(
    buildEmblemSvg({ background: SPLASH_BG, scale: 0.76 })
  );
  const appleTouchSvg = Buffer.from(
    buildEmblemSvg({ background: SPLASH_BG, scale: 0.84 })
  );

  await Promise.all([
    sharp(transparentSvg)
      .resize(512, 512)
      .png({ compressionLevel: 9 })
      .toFile(path.join(ICONS_DIR, "icon-512.png")),
    sharp(transparentSvg)
      .resize(192, 192)
      .png({ compressionLevel: 9 })
      .toFile(path.join(ICONS_DIR, "icon-192.png")),
    sharp(maskableSvg)
      .resize(512, 512)
      .png({ compressionLevel: 9 })
      .toFile(path.join(ICONS_DIR, "icon-maskable-512.png")),
    sharp(appleTouchSvg)
      .resize(180, 180)
      .png({ compressionLevel: 9 })
      .toFile(path.join(ICONS_DIR, "apple-touch-icon.png")),
  ]);

  console.log("Generated seamless PWA icons in:", ICONS_DIR);
}

generateIcons().catch((err) => {
  console.error("Failed to generate PWA icons:", err);
  process.exit(1);
});
