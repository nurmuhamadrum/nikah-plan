#!/usr/bin/env node
/**
 * Full-Screen Coachmark Spotlight Tour Video Producer for NikahPlan (v4)
 *
 * Highlights:
 *   - 100% Full-Screen edge-to-edge real application footage (ZERO outer frames, ZERO extra top/bottom wording)
 *   - Desktop: 1280x720 @ 1.5x = exact 1920x1080 (16:9) native retina pixels
 *   - Mobile:  360x640 @ 3.0x = exact 1080x1920 (9:16) native retina pixels
 *   - Interactive Coachmark Spotlight Engine (Option 1: Soft Dimming + Electric Indigo #6161ff Ring + Tooltip Bubble)
 *   - Complete 10-feature tour (~80.00s / 01:20) — zero intro/outro bumpers, smooth 30fps + 0.35s xfade
 *
 * Produces:
 *   Promo Masters (exports/videos/):
 *     - nikahplan-demo-desktop-1080p.mp4    (1920x1080, 16:9, 30fps, H.264 + AAC)
 *     - nikahplan-demo-mobile-1080x1920.mp4 (1080x1920, 9:16, 30fps, H.264 + AAC)
 *   Web-Optimized Landing Page Videos (public/videos/):
 *     - nikahplan-demo-desktop.mp4          (1280x720, +faststart, lightweight)
 *     - nikahplan-demo-mobile.mp4           (540x960, +faststart, lightweight)
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import net from "node:net";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { generateAllAudio } from "./generate-demo-audio.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG = fs.existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg";
const FFPROBE = fs.existsSync("/opt/homebrew/bin/ffprobe") ? "/opt/homebrew/bin/ffprobe" : "ffprobe";
const FPS = 30;
const FADE_DUR = 0.35;
const TOTAL_DURATION = 80.0;

function loadPuppeteer() {
  const candidates = [
    path.join(os.homedir(), ".gemini/config/skills/video-3d-nikahplandotid/node_modules/puppeteer-core"),
    path.join(ROOT, "node_modules/puppeteer-core"),
    path.join(ROOT, ".video-tools/node_modules/puppeteer-core"),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return require(c);
  }
  throw new Error("puppeteer-core tidak ditemukan.");
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

function parseArgs(argv) {
  const args = {
    url: null,
    port: null,
    vo: null,
    bgm: null,
    only: null,
    qaDir: path.join(ROOT, "exports/videos/qa"),
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--url") args.url = argv[++i];
    else if (a === "--port") args.port = Number(argv[++i]) || null;
    else if (a === "--vo") args.vo = argv[++i];
    else if (a === "--bgm") args.bgm = argv[++i];
    else if (a === "--only") args.only = argv[++i];
    else if (a === "--qa-dir") args.qaDir = argv[++i];
  }
  return args;
}

function runSync(bin, args, label) {
  const res = spawnSync(bin, args, { stdio: "pipe", encoding: "utf8" });
  if (res.status !== 0) {
    throw new Error(`${label} failed (code ${res.status}):\n${res.stderr || res.stdout}`);
  }
  return res.stdout.trim();
}

function getDuration(filePath) {
  const out = runSync(
    FFPROBE,
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", filePath],
    `ffprobe ${path.basename(filePath)}`
  );
  return parseFloat(out) || 0;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer(url, timeoutMs = 25000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${url}/demo`);
      if (res.ok) return true;
    } catch {
      // retry
    }
    await sleep(350);
  }
  throw new Error(`Next.js server at ${url} did not respond within ${timeoutMs}ms`);
}

function startLocalServer(port) {
  const nextBin = path.join(ROOT, "node_modules/.bin/next");
  const child = spawn(nextBin, ["start", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NODE_ENV: "production" },
  });
  child.stderr.on("data", (d) => process.stderr.write(`[next] ${d}`));
  return child;
}

// ============================================================================
// Complete 10-Feature Coachmark Storyboard (Exact 80.00s with 9 xfade @ 0.35s)
// Sum of clipDuration = 83.15s; 83.15 - (9 * 0.35) = 80.00s exact!
// ============================================================================
const CHAPTERS = [
  { id: "dashboard", index: "01", visibleStart: 0, clipDuration: 8.35 },
  { id: "vendors", index: "02", visibleStart: 8, clipDuration: 8.35 },
  { id: "undangan_themes", index: "03", visibleStart: 16, clipDuration: 9.35 },
  { id: "undangan_preview", index: "04", visibleStart: 25, clipDuration: 11.35 },
  { id: "tabungan", index: "05", visibleStart: 36, clipDuration: 8.35 },
  { id: "rundown", index: "06", visibleStart: 44, clipDuration: 7.35 },
  { id: "dokumen_kua", index: "07", visibleStart: 51, clipDuration: 7.35 },
  { id: "seserahan", index: "08", visibleStart: 58, clipDuration: 7.35 },
  { id: "checklist", index: "09", visibleStart: 65, clipDuration: 7.35 },
  { id: "angpao", index: "10", visibleStart: 72, clipDuration: 8.0 },
];

// ============================================================================
// Page Helpers: Pointer + Ripple + Coachmark Spotlight Engine (Option 1)
// ============================================================================
async function injectDemoHelpers(page, isMobile) {
  await page.evaluate((mobile) => {
    try {
      localStorage.setItem("nikahplan_pwa_dismissed", "1");
    } catch {}

    // Replace local 127.0.0.1 URLs with production domain
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.includes("127.0.0.1")) {
        node.nodeValue = node.nodeValue.replace(/https?:\/\/127\.0\.0\.1:\d+/g, "https://nikahplan.id");
      }
    }

    if (!document.getElementById("__np_demo_style")) {
      const style = document.createElement("style");
      style.id = "__np_demo_style";
      style.textContent = `
        html { scroll-behavior: auto !important; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(97,97,255,0.28); border-radius: 99px; }
        #__np_pointer {
          position: fixed;
          top: 0;
          left: 0;
          z-index: 2147483647;
          pointer-events: none;
          transform: translate3d(-120px, -120px, 0);
          opacity: 0;
          will-change: transform;
        }
        .__np_ripple {
          position: fixed;
          z-index: 2147483646;
          pointer-events: none;
          width: ${mobile ? 44 : 38}px;
          height: ${mobile ? 44 : 38}px;
          margin-left: ${mobile ? -22 : -19}px;
          margin-top: ${mobile ? -22 : -19}px;
          border-radius: 9999px;
          border: 3px solid #6161ff;
          background: rgba(97, 97, 255, 0.24);
          transform: scale(0.35);
          opacity: 1;
        }
        #__np_coachmark_root {
          position: fixed;
          inset: 0;
          z-index: 2147483640;
          pointer-events: none;
          opacity: 0;
          font-family: var(--font-poppins), 'Poppins', -apple-system, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
      `;
      document.head.appendChild(style);
    }

    if (!document.getElementById("__np_pointer")) {
      const ptr = document.createElement("div");
      ptr.id = "__np_pointer";
      if (mobile) {
        ptr.innerHTML = `<div style="width:24px;height:24px;margin-left:-12px;margin-top:-12px;border-radius:9999px;background:rgba(97,97,255,0.32);border:2.5px solid #ffffff;box-shadow:0 4px 14px rgba(50,51,56,0.34);"></div>`;
      } else {
        ptr.innerHTML = `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" style="filter:drop-shadow(0 3px 6px rgba(24,28,46,0.36))"><path d="M5 3L22 14.2L13.8 15.8L10.4 23.8L5 3Z" fill="#323338" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/></svg>`;
      }
      document.body.appendChild(ptr);
    }

    if (!document.getElementById("__np_coachmark_root")) {
      const cm = document.createElement("div");
      cm.id = "__np_coachmark_root";
      document.body.appendChild(cm);
    }

    window.__npPtrPos = window.__npPtrPos || { x: mobile ? 180 : 640, y: mobile ? 320 : 360 };
    window.__npSetPtr = (x, y, visible = true) => {
      const el = document.getElementById("__np_pointer");
      if (!el) return;
      el.style.opacity = visible ? "1" : "0";
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      window.__npPtrPos = { x, y };
    };

    window.__npSetRipple = (x, y, progress) => {
      let r = document.getElementById("__np_active_ripple");
      if (progress < 0 || progress >= 1) {
        if (r) r.remove();
        return;
      }
      if (!r) {
        r = document.createElement("div");
        r.id = "__np_active_ripple";
        r.className = "__np_ripple";
        document.body.appendChild(r);
      }
      const ease = 1 - Math.pow(1 - progress, 3);
      r.style.left = `${x.toFixed(1)}px`;
      r.style.top = `${y.toFixed(1)}px`;
      r.style.transform = `scale(${(0.35 + 1.05 * ease).toFixed(3)})`;
      r.style.opacity = String((1 - progress).toFixed(3));
    };

    // Coachmark Spotlight Renderer (Option 1: Soft Dimming + Glowing #6161ff Ring + Surface Ink #323338 Tooltip)
    window.__npRenderCoachmark = (cfg) => {
      const root = document.getElementById("__np_coachmark_root");
      if (!root) return;
      if (!cfg || cfg.alpha <= 0.002) {
        root.style.opacity = "0";
        root.innerHTML = "";
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pad = mobile ? 6 : 8;
      const rx = Math.max(4, cfg.rect.left - pad);
      const ry = Math.max(4, cfg.rect.top - pad);
      const rw = Math.min(vw - rx - 4, cfg.rect.width + pad * 2);
      const rh = Math.min(vh - ry - 4, cfg.rect.height + pad * 2);
      const radius = mobile ? 14 : 16;

      // Tooltip dimensions & smart placement (below or above spotlight, safely clamped inside viewport)
      const tipW = mobile ? Math.min(324, vw - 24) : 370;
      const tipMargin = mobile ? 12 : 24;
      const targetCenterX = rx + rw / 2;
      const tipLeft = Math.max(tipMargin, Math.min(vw - tipW - tipMargin, targetCenterX - tipW / 2));
      const arrowLeft = Math.max(22, Math.min(tipW - 22, targetCenterX - tipLeft));

      const spaceBelow = vh - (ry + rh);
      const spaceAbove = ry;
      const placeBelow = cfg.preferAbove ? spaceAbove < 142 && spaceBelow >= spaceAbove : spaceBelow >= 136 || spaceBelow >= spaceAbove;
      const gap = 14;
      const tipYStyle = placeBelow
        ? `top:${Math.min(vh - 132, ry + rh + gap).toFixed(1)}px;`
        : `bottom:${Math.min(vh - 132, vh - ry + gap).toFixed(1)}px;`;

      const shiftPx = (1 - cfg.pop) * (placeBelow ? 10 : -10);
      const tipScale = 0.93 + 0.07 * cfg.pop;
      const ringScale = 1 + 0.008 * Math.sin(cfg.pulsePhase || 0);
      const ringGlow = 5 + 3 * Math.sin(cfg.pulsePhase || 0);

      // 10-dot mini tour progress strip
      const dotsHtml = Array.from({ length: cfg.total }, (_, idx) => {
        const n = idx + 1;
        if (n === cfg.step) {
          return `<span style="width:16px;height:5px;border-radius:99px;background:${cfg.accent};display:inline-block;"></span>`;
        }
        if (n < cfg.step) {
          return `<span style="width:5px;height:5px;border-radius:99px;background:#4ade80;display:inline-block;"></span>`;
        }
        return `<span style="width:5px;height:5px;border-radius:99px;background:rgba(255,255,255,0.24);display:inline-block;"></span>`;
      }).join("");

      const arrowHtml = placeBelow
        ? `<div style="position:absolute;top:-7px;left:${(arrowLeft - 7).toFixed(1)}px;width:14px;height:14px;background:#323338;border-left:1.5px solid rgba(255,255,255,0.16);border-top:1.5px solid rgba(255,255,255,0.16);transform:rotate(45deg);border-radius:2px 0 0 0;"></div>`
        : `<div style="position:absolute;bottom:-7px;left:${(arrowLeft - 7).toFixed(1)}px;width:14px;height:14px;background:#323338;border-right:1.5px solid rgba(255,255,255,0.16);border-bottom:1.5px solid rgba(255,255,255,0.16);transform:rotate(45deg);border-radius:0 0 2px 0;"></div>`;

      root.style.opacity = String(cfg.alpha.toFixed(3));
      root.innerHTML = `
        <svg width="${vw}" height="${vh}" viewBox="0 0 ${vw} ${vh}" style="position:fixed;inset:0;width:100%;height:100%;">
          <defs>
            <mask id="__np_spot_mask">
              <rect x="0" y="0" width="${vw}" height="${vh}" fill="white" />
              <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="${radius}" fill="black" />
            </mask>
          </defs>
          <rect x="0" y="0" width="${vw}" height="${vh}" fill="rgba(24, 28, 46, 0.45)" mask="url(#__np_spot_mask)" />
        </svg>

        <div style="position:fixed;left:${rx.toFixed(1)}px;top:${ry.toFixed(1)}px;width:${rw.toFixed(1)}px;height:${rh.toFixed(1)}px;border-radius:${radius}px;border:3px solid #6161ff;box-shadow:0 0 0 ${ringGlow.toFixed(1)}px rgba(97,97,255,0.24), 0 12px 30px rgba(97,97,255,0.22);transform:scale(${ringScale.toFixed(4)});transform-origin:center;"></div>

        <div style="position:fixed;left:${tipLeft.toFixed(1)}px;${tipYStyle}width:${tipW}px;border-radius:16px;background:#323338;border:1.5px solid rgba(255,255,255,0.16);padding:${mobile ? "12px 14px" : "14px 16px"};color:#ffffff;box-shadow:0 20px 44px rgba(18,22,38,0.42);transform:translate3d(0,${shiftPx.toFixed(1)}px,0) scale(${tipScale.toFixed(3)});transform-origin:${arrowLeft.toFixed(1)}px ${placeBelow ? "top" : "bottom"};">
          ${arrowHtml}
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
            <span style="display:inline-flex;align-items:center;border-radius:999px;background:${cfg.accent};color:#ffffff;font-size:${mobile ? "10px" : "11px"};font-weight:600;padding:2px 9px;letter-spacing:-0.01em;white-space:nowrap;">
              ${cfg.step}/${cfg.total}
            </span>
            <span style="font-size:${mobile ? "13.5px" : "15px"};font-weight:600;letter-spacing:-0.02em;color:#ffffff;line-height:1.25;">
              ${cfg.title}
            </span>
          </div>
          <p style="font-size:${mobile ? "11.5px" : "12.5px"};font-weight:400;line-height:1.45;color:rgba(255,255,255,0.88);margin:0 0 8px 0;">
            ${cfg.desc}
          </p>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="display:flex;align-items:center;gap:4px;">${dotsHtml}</div>
            <span style="font-size:10px;font-weight:500;color:#dbdbff;letter-spacing:0.01em;">nikahplan.id</span>
          </div>
        </div>
      `;
    };
  }, isMobile);
}

async function navigateClean(page, url, isMobile) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.evaluate(() => document.fonts.ready);
  await sleep(420);
  await injectDemoHelpers(page, isMobile);
}

// ============================================================================
// Deterministic 30fps Recorder with Built-in Coachmark Spotlight Support
// ============================================================================
const easeInOutCubic = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);

class DeterministicRecorder {
  constructor(page, outMp4, isMobile) {
    this.page = page;
    this.outMp4 = outMp4;
    this.isMobile = isMobile;
    this.cdp = null;
    this.ff = null;
    this.ffErr = "";
  }

  async start() {
    this.cdp = await this.page.createCDPSession();
    this.ff = spawn(
      FFMPEG,
      [
        "-y",
        "-f", "image2pipe",
        "-vcodec", "mjpeg",
        "-framerate", String(FPS),
        "-i", "-",
        "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p",
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "16",
        "-pix_fmt", "yuv420p",
        "-color_range", "tv",
        "-r", String(FPS),
        this.outMp4,
      ],
      { stdio: ["pipe", "ignore", "pipe"] }
    );
    this.ff.stderr.on("data", (d) => (this.ffErr += d.toString()));
  }

  async captureFrame() {
    await this.page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
    const { data } = await this.cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 92,
    });
    const buf = Buffer.from(data, "base64");
    if (!this.ff.stdin.write(buf)) {
      await new Promise((r) => this.ff.stdin.once("drain", r));
    }
  }

  async hold(sec) {
    const n = Math.max(1, Math.round(sec * FPS));
    for (let i = 0; i < n; i++) await this.captureFrame();
  }

  async movePointer(toX, toY, sec = 0.4) {
    const from = await this.page.evaluate(() => window.__npPtrPos || { x: 200, y: 200 });
    const n = Math.max(2, Math.round(sec * FPS));
    for (let i = 1; i <= n; i++) {
      const e = easeOutCubic(i / n);
      await this.page.evaluate(
        (x, y) => window.__npSetPtr(x, y, true),
        from.x + (toX - from.x) * e,
        from.y + (toY - from.y) * e
      );
      await this.captureFrame();
    }
  }

  async scrollWindow(targetY, sec = 1.6) {
    const { startY, maxScroll } = await this.page.evaluate(() => ({
      startY: window.scrollY,
      maxScroll: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
    }));
    const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));
    const n = Math.max(2, Math.round(sec * FPS));
    for (let i = 1; i <= n; i++) {
      const y = startY + (clampedTarget - startY) * easeInOutCubic(i / n);
      await this.page.evaluate((yy) => window.scrollTo(0, yy), y);
      await this.captureFrame();
    }
  }

  async scrollContainer(finderFn, targetRatioOrPx, sec = 2.2, isRatio = true) {
    const info = await this.page.evaluate(finderFn);
    if (!info || !info.found || info.maxScroll <= 10) {
      await this.hold(sec);
      return;
    }
    const targetY = isRatio
      ? Math.round(info.maxScroll * targetRatioOrPx)
      : Math.max(0, Math.min(targetRatioOrPx, info.maxScroll));
    const startY = info.startY;
    const n = Math.max(2, Math.round(sec * FPS));
    for (let i = 1; i <= n; i++) {
      const y = startY + (targetY - startY) * easeInOutCubic(i / n);
      await this.page.evaluate(
        (fnStr, yy) => {
          const el = eval(`(${fnStr})`)();
          if (el) el.scrollTop = yy;
        },
        info.getElSource,
        y
      );
      await this.captureFrame();
    }
  }

  async clickMatch(selectors, textIncludes, { moveSec = 0.38, rippleSec = 0.28, settleSec = 0.5 } = {}) {
    const rect = await this.page.evaluate(
      (sels, txt) => {
        const list = Array.isArray(sels) ? sels : [sels];
        for (const sel of list) {
          const nodes = [...document.querySelectorAll(sel)];
          for (const el of nodes) {
            const st = window.getComputedStyle(el);
            if (st.display === "none" || st.visibility === "hidden" || st.opacity === "0") continue;
            const r = el.getBoundingClientRect();
            if (r.width < 4 || r.height < 4) continue;
            if (!txt || el.textContent?.toLowerCase().includes(txt.toLowerCase())) {
              if (r.top < 10 || r.bottom > window.innerHeight - 10) {
                el.scrollIntoView({ behavior: "instant", block: "center" });
              }
              const nr = el.getBoundingClientRect();
              return { x: nr.left + nr.width / 2, y: nr.top + nr.height / 2, found: true };
            }
          }
        }
        return { found: false };
      },
      selectors,
      textIncludes
    );
    if (!rect.found) return false;

    await this.movePointer(rect.x, rect.y, moveSec);
    await this.page.mouse.click(rect.x, rect.y);
    const rFrames = Math.max(4, Math.round(rippleSec * FPS));
    for (let i = 0; i <= rFrames; i++) {
      await this.page.evaluate((x, y, p) => window.__npSetRipple(x, y, p), rect.x, rect.y, i / rFrames);
      await this.captureFrame();
    }
    await this.page.evaluate(() => window.__npSetRipple(0, 0, -1));
    if (settleSec > 0) await this.hold(settleSec);
    return true;
  }

  /**
   * Finds a real DOM element matching text/selector, renders a smooth 30fps
   * Option 1 Coachmark Spotlight (soft dimming + #6161ff ring + #323338 tooltip bubble).
   */
  async showCoachmark({
    selectors = ["div", "section", "button"],
    textMatch,
    step,
    total = 10,
    title,
    desc,
    accent = "#6161ff",
    holdSec = 2.0,
    maxHeight,
    preferAbove = false,
    preferExactButton = false,
  }) {
    const mh = maxHeight || (this.isMobile ? 250 : 280);
    const found = await this.page.evaluate(
      (sels, txt, maxH, exactBtn, mobile) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const list = Array.isArray(sels) ? sels : [sels];

        const isGoodBox = (r) =>
          r.width >= (exactBtn ? 80 : 140) &&
          r.height >= (exactBtn ? 28 : 54) &&
          r.height <= maxH &&
          r.width <= vw - 8 &&
          r.top >= -10 &&
          r.bottom <= vh + 10;

        let best = null;
        for (const sel of list) {
          const nodes = [...document.querySelectorAll(sel)];
          for (const el of nodes) {
            const st = window.getComputedStyle(el);
            if (st.display === "none" || st.visibility === "hidden" || st.opacity === "0") continue;
            if (!el.textContent?.toLowerCase().includes(txt.toLowerCase())) continue;

            // Walk upward from matching node to find the tightest visible card/button
            let cur = el;
            for (let depth = 0; depth < 6 && cur && cur !== document.body; depth++) {
              const r = cur.getBoundingClientRect();
              const cls = typeof cur.className === "string" ? cur.className : "";
              const looksLikeCard =
                exactBtn
                  ? cur.tagName === "BUTTON" || cls.includes("rounded")
                  : cls.includes("rounded") && (cls.includes("border") || cls.includes("bg-") || cls.includes("shadow"));
              if (looksLikeCard && isGoodBox(r)) {
                const area = r.width * r.height;
                if (!best || (exactBtn ? area < best.area : area > best.area)) {
                  best = {
                    area,
                    rect: {
                      left: Math.max(8, r.left),
                      top: Math.max(8, r.top),
                      width: Math.min(vw - 16, r.width),
                      height: Math.min(vh - 16, r.height),
                    },
                  };
                }
                if (exactBtn) break;
              }
              cur = cur.parentElement;
            }
          }
        }
        // Fallback safe centered upper card rect if selector didn't match closely
        if (!best) {
          return {
            left: mobile ? 14 : 284,
            top: mobile ? 105 : 118,
            width: mobile ? vw - 28 : vw - 316,
            height: mobile ? 175 : 190,
          };
        }
        return best.rect;
      },
      selectors,
      textMatch,
      mh,
      preferExactButton,
      this.isMobile
    );

    // Hide pointer while coachmark is focused
    await this.page.evaluate(() => {
      const p = window.__npPtrPos || { x: -100, y: -100 };
      window.__npSetPtr(p.x, p.y, false);
    });

    const inFrames = Math.round(0.38 * FPS);
    const holdFrames = Math.round(holdSec * FPS);
    const outFrames = Math.round(0.28 * FPS);

    for (let i = 1; i <= inFrames; i++) {
      const u = i / inFrames;
      await this.page.evaluate(
        (c) => window.__npRenderCoachmark(c),
        { rect: found, step, total, title, desc, accent, preferAbove, alpha: easeOutCubic(u), pop: easeOutCubic(u), pulsePhase: 0 }
      );
      await this.captureFrame();
    }

    for (let i = 0; i < holdFrames; i++) {
      const phase = (i / FPS) * 4.4;
      await this.page.evaluate(
        (c) => window.__npRenderCoachmark(c),
        { rect: found, step, total, title, desc, accent, preferAbove, alpha: 1, pop: 1, pulsePhase: phase }
      );
      await this.captureFrame();
    }

    for (let i = 1; i <= outFrames; i++) {
      const u = 1 - i / outFrames;
      await this.page.evaluate(
        (c) => window.__npRenderCoachmark(c),
        { rect: found, step, total, title, desc, accent, preferAbove, alpha: easeOutCubic(u), pop: 0.96 + 0.04 * u, pulsePhase: 0 }
      );
      await this.captureFrame();
    }

    await this.page.evaluate(() => window.__npRenderCoachmark(null));
  }

  async stop() {
    this.ff.stdin.end();
    await new Promise((resolve, reject) => {
      this.ff.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`FFmpeg capture failed (${code}): ${this.ffErr}`));
      });
    });
    if (this.cdp) await this.cdp.detach().catch(() => {});
  }
}

const FIND_INVITATION_SCROLLER = () => {
  const candidates = [...document.querySelectorAll("div.overflow-y-auto")].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 180 && r.height > 220 && el.scrollHeight > el.clientHeight + 80;
  });
  const target =
    candidates.find((el) => el.querySelector("section, h1, h2") && el.clientWidth <= 440) ||
    candidates[candidates.length - 1];
  if (!target) return { found: false };
  target.setAttribute("data-np-inv-scroller", "1");
  return {
    found: true,
    startY: target.scrollTop,
    maxScroll: target.scrollHeight - target.clientHeight,
    getElSource: `() => document.querySelector('[data-np-inv-scroller="1"]')`,
  };
};

// ============================================================================
// Complete 10-Module Full-Screen Coachmark Choreographies (Desktop & Mobile)
// ============================================================================
async function recordAllRealScenes(browser, baseUrl, mode, tmpDir) {
  const isMobile = mode === "mobile";
  const page = await browser.newPage();

  if (isMobile) {
    // 360x640 @ 3x = EXACT 1080x1920 (9:16) Full-Screen Retina!
    await page.setViewport({
      width: 360,
      height: 640,
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
  } else {
    // 1280x720 @ 1.5x = EXACT 1920x1080 (16:9) Full-Screen Retina!
    await page.setViewport({
      width: 1280,
      height: 720,
      deviceScaleFactor: 1.5,
    });
  }

  await navigateClean(page, `${baseUrl}/demo`, isMobile);
  const cssCount = await page.evaluate(() => document.styleSheets.length);
  if (cssCount < 1) throw new Error(`No CSS stylesheets loaded at ${baseUrl}/demo`);

  const clips = {};

  // --- 01: Dashboard Anggaran (8.35s — Immediate motion + Coachmark 1/10) ---
  clips.dashboard = path.join(tmpDir, `raw-${mode}-dashboard.mp4`);
  await navigateClean(page, `${baseUrl}/demo`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.dashboard, isMobile);
    await rec.start();
    await rec.hold(0.2);
    await rec.scrollWindow(isMobile ? 95 : 40, 0.55);
    await rec.showCoachmark({
      textMatch: "Sisa Anggaran Tersedia",
      step: 1,
      title: "Pantau Sisa Budget & Split Dana",
      desc: "Lihat sisa dana tersedia, total deal vendor, serta pembagian biaya dua keluarga secara real-time.",
      accent: "#6161ff",
      holdSec: 2.15,
    });
    await rec.scrollWindow(isMobile ? 560 : 410, 2.2);
    await rec.hold(0.45);
    await rec.scrollWindow(isMobile ? 960 : 760, 1.85);
    await rec.hold(0.25);
    await rec.stop();
  }

  // --- 02: Vendor & Termin DP (8.35s — Coachmark 2/10) ---
  clips.vendors = path.join(tmpDir, `raw-${mode}-vendors.mp4`);
  await navigateClean(page, `${baseUrl}/demo/vendors`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.vendors, isMobile);
    await rec.start();
    await rec.hold(0.2);
    await rec.scrollWindow(isMobile ? 340 : 210, 1.0);
    await rec.showCoachmark({
      textMatch: "Jadwal Termin Pembayaran",
      step: 2,
      title: "Kelola Vendor & Termin DP",
      desc: "Pantau termin lunas dan jadwal pembayaran jatuh tempo lengkap dengan pengingat kalender.",
      accent: "#fdab3d",
      holdSec: 2.15,
    });
    await rec.scrollWindow(isMobile ? 880 : 620, 2.5);
    await rec.hold(0.5);
    await rec.scrollWindow(isMobile ? 1160 : 880, 1.3);
    await rec.stop();
  }

  // --- 03: 12 Tema Undangan Digital (9.35s — Coachmark 3/10 + Live Theme Switch) ---
  clips.undangan_themes = path.join(tmpDir, `raw-${mode}-undangan_themes.mp4`);
  await navigateClean(page, `${baseUrl}/demo/undangan?theme=NEWSPAPER_ZINE`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.undangan_themes, isMobile);
    await rec.start();
    await rec.scrollWindow(isMobile ? 230 : 120, 0.75);
    await rec.showCoachmark({
      selectors: ["div", "button[role='combobox']"],
      textMatch: "Pilih Tema Undangan",
      step: 3,
      title: "Pilih 12 Tema Undangan Digital",
      desc: "Ganti desain undangan Gen-Z, Editorial, atau Adat secara instan tanpa biaya tambahan.",
      accent: "#9d50dd",
      holdSec: 2.0,
      maxHeight: 165,
    });
    const open1 =
      (await rec.clickMatch(["button[role='combobox']"], "Wedding Times", { moveSec: 0.4, settleSec: 0.4 })) ||
      (await rec.clickMatch(["button[role='combobox']"], "Koran", { moveSec: 0.4, settleSec: 0.4 }));
    if (open1) {
      await rec.clickMatch(["[role='option']"], "Aura Glass", { moveSec: 0.35, settleSec: 1.25 });
      const open2 = await rec.clickMatch(["button[role='combobox']"], "Aura Glass", { moveSec: 0.35, settleSec: 0.35 });
      if (open2) {
        await rec.clickMatch(["[role='option']"], "Javanese", { moveSec: 0.35, settleSec: 1.25 });
      }
    } else {
      await rec.hold(3.5);
    }
    await rec.hold(0.4);
    await rec.stop();
  }

  // --- 04: Preview Live Undangan Digital (11.35s — Coachmark 4/10 + Buka Undangan + Smooth Scroll!) ---
  clips.undangan_preview = path.join(tmpDir, `raw-${mode}-undangan_preview.mp4`);
  await navigateClean(page, `${baseUrl}/demo/undangan?theme=AURA_GLASS`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.undangan_preview, isMobile);
    await rec.start();
    if (isMobile) {
      await rec.hold(0.15);
      const openedModal =
        (await rec.clickMatch(["button"], "Pratinjau Penuh", { moveSec: 0.35, settleSec: 0.55 })) ||
        (await rec.clickMatch(["button"], "Pratinjau", { moveSec: 0.35, settleSec: 0.55 }));
      if (openedModal) {
        await rec.showCoachmark({
          selectors: ["button"],
          textMatch: "Buka Undangan",
          step: 4,
          title: "Pratinjau Live Undangan Tamu",
          desc: "Dilengkapi nama tamu personal, musik ambient, jadwal akad, amplop digital, dan RSVP otomatis.",
          accent: "#6161ff",
          holdSec: 1.9,
          preferAbove: true,
          preferExactButton: true,
          maxHeight: 90,
        });
        const openedCover =
          (await rec.clickMatch(["button"], "Buka Undangan", { moveSec: 0.38, settleSec: 0.7 })) ||
          (await rec.clickMatch(["button"], "Isi Undangan", { moveSec: 0.38, settleSec: 0.6 }));
        if (openedCover) {
          await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.36, 2.0, true);
          await rec.hold(0.25);
          await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.72, 2.1, true);
          await rec.hold(0.25);
          await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.98, 1.8, true);
          await rec.hold(0.35);
        }
      }
    } else {
      await rec.scrollWindow(110, 0.5);
      await rec.showCoachmark({
        selectors: ["aside button", "button"],
        textMatch: "Buka Undangan",
        step: 4,
        title: "Pratinjau Live Undangan Tamu",
        desc: "Ketuk Buka Undangan untuk melihat profil mempelai, hitung mundur, jadwal acara, amplop digital, dan RSVP.",
        accent: "#6161ff",
        holdSec: 2.0,
        preferAbove: true,
        preferExactButton: true,
        maxHeight: 90,
      });
      const openedCover =
        (await rec.clickMatch(["aside button", "button"], "Buka Undangan", { moveSec: 0.42, settleSec: 0.75 })) ||
        (await rec.clickMatch(["aside button", "button"], "Isi Undangan", { moveSec: 0.4, settleSec: 0.65 }));
      if (openedCover) {
        await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.35, 2.1, true);
        await rec.hold(0.3);
        await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.7, 2.1, true);
        await rec.hold(0.3);
        await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.98, 1.9, true);
        await rec.hold(0.35);
      }
    }
    await rec.stop();
  }

  // --- 05: Tabungan Bersama (8.35s — Mobile Drawer + Coachmark 5/10) ---
  clips.tabungan = path.join(tmpDir, `raw-${mode}-tabungan.mp4`);
  if (isMobile) {
    await navigateClean(page, `${baseUrl}/demo`, isMobile);
    const rec = new DeterministicRecorder(page, clips.tabungan, isMobile);
    await rec.start();
    await rec.hold(0.2);
    const openedDrawer =
      (await rec.clickMatch(["nav button", "button"], "Menu", { moveSec: 0.32, settleSec: 0.7 })) ||
      (await rec.clickMatch(["nav button", "button"], "Lainnya", { moveSec: 0.32, settleSec: 0.7 }));
    if (openedDrawer) {
      await sleep(300);
      await rec.clickMatch(['a[href="/demo/tabungan"]'], "", { moveSec: 0.32, settleSec: 0.55 });
      if (!page.url().includes("/demo/tabungan")) {
        await navigateClean(page, `${baseUrl}/demo/tabungan`, isMobile);
      } else {
        await injectDemoHelpers(page, isMobile);
      }
    } else {
      await navigateClean(page, `${baseUrl}/demo/tabungan`, isMobile);
    }
    await rec.scrollWindow(95, 0.45);
    await rec.showCoachmark({
      textMatch: "Total Tabungan Terkumpul",
      step: 5,
      title: "Tabungan Bersama & Cashflow",
      desc: "Pantau setoran pihak pria dan wanita lalu cocokkan dengan jadwal DP vendor.",
      accent: "#2a5c4e",
      holdSec: 2.0,
    });
    await rec.scrollWindow(560, 2.1);
    await rec.hold(0.35);
    await rec.stop();
  } else {
    await navigateClean(page, `${baseUrl}/demo/tabungan`, isMobile);
    const rec = new DeterministicRecorder(page, clips.tabungan, isMobile);
    await rec.start();
    await rec.scrollWindow(80, 0.5);
    await rec.showCoachmark({
      textMatch: "Tabungan Menuju Hari-H",
      step: 5,
      title: "Proyeksi Tabungan vs Jadwal DP",
      desc: "Bandingkan target tabungan bulanan berdua dengan kewajiban DP vendor empat bulan ke depan.",
      accent: "#2a5c4e",
      holdSec: 2.2,
      maxHeight: 270,
    });
    await rec.scrollWindow(420, 2.4);
    await rec.hold(0.5);
    await rec.scrollWindow(700, 1.9);
    await rec.hold(0.35);
    await rec.stop();
  }

  // --- 06: Rundown Acara (7.35s — Coachmark 6/10) ---
  clips.rundown = path.join(tmpDir, `raw-${mode}-rundown.mp4`);
  await navigateClean(page, `${baseUrl}/demo/rundown`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.rundown, isMobile);
    await rec.start();
    await rec.scrollWindow(isMobile ? 80 : 40, 0.45);
    await rec.showCoachmark({
      selectors: ["button", "div"],
      textMatch: "Salin WA",
      step: 6,
      title: "Rundown Acara Siap Salin WA",
      desc: "Susun jadwal akad dan resepsi lengkap dengan penanggung jawab, lalu salin satu klik ke grup WhatsApp.",
      accent: "#0073ea",
      holdSec: 2.1,
      preferExactButton: true,
      maxHeight: 110,
    });
    await rec.scrollWindow(isMobile ? 420 : 320, 2.35);
    await rec.hold(0.45);
    await rec.scrollWindow(isMobile ? 740 : 540, 1.3);
    await rec.stop();
  }

  // --- 07: Dokumen KUA & Legal (7.35s — Coachmark 7/10 + Live Status Click) ---
  clips.dokumen_kua = path.join(tmpDir, `raw-${mode}-dokumen_kua.mp4`);
  await navigateClean(page, `${baseUrl}/demo/dokumen-kua`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.dokumen_kua, isMobile);
    await rec.start();
    await rec.scrollWindow(isMobile ? 90 : 40, 0.45);
    await rec.showCoachmark({
      textMatch: "Kelengkapan Berkas KUA",
      step: 7,
      title: "Checklist Berkas KUA N1–N4",
      desc: "Pisahkan syarat pihak pria, wanita, dan bersama mulai dari surat pengantar hingga SIMKAH.",
      accent: "#6161ff",
      holdSec: 2.05,
      maxHeight: 200,
    });
    await rec.scrollWindow(isMobile ? 340 : 210, 1.15);
    await rec.clickMatch(["button"], "Belum Diurus", { moveSec: 0.4, settleSec: 1.05 });
    await rec.scrollWindow(isMobile ? 540 : 380, 1.25);
    await rec.stop();
  }

  // --- 08: Seserahan & Hadiah (7.35s — Coachmark 8/10) ---
  clips.seserahan = path.join(tmpDir, `raw-${mode}-seserahan.mp4`);
  await navigateClean(page, `${baseUrl}/demo/seserahan`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.seserahan, isMobile);
    await rec.start();
    await rec.scrollWindow(isMobile ? 90 : 40, 0.45);
    await rec.showCoachmark({
      textMatch: "Total Estimasi",
      step: 8,
      title: "Daftar Mahar & Box Seserahan",
      desc: "Catat daftar mahar, nomor box hias, dan kontrol estimasi dibanding realisasi belanja.",
      accent: "#9d50dd",
      holdSec: 2.1,
      maxHeight: 220,
    });
    await rec.scrollWindow(isMobile ? 420 : 280, 2.3);
    await rec.hold(0.45);
    await rec.scrollWindow(isMobile ? 680 : 480, 1.35);
    await rec.stop();
  }

  // --- 09: Checklist & Timeline H-12 (7.35s — Coachmark 9/10 + Live Check!) ---
  clips.checklist = path.join(tmpDir, `raw-${mode}-checklist.mp4`);
  await navigateClean(page, `${baseUrl}/demo/checklist`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.checklist, isMobile);
    await rec.start();
    await rec.scrollWindow(isMobile ? 150 : 90, 0.5);
    await rec.showCoachmark({
      textMatch: "H-12 Bulan",
      step: 9,
      title: "Timeline Tugas Sejak H-12 Bulan",
      desc: "Panduan persiapan terstruktur dari dua belas bulan sebelum hari pernikahan lengkap dengan PIC.",
      accent: "#fdab3d",
      holdSec: 2.05,
      maxHeight: 230,
    });
    await rec.clickMatch(["main button[aria-label]", "button"], "Tandai", { moveSec: 0.4, settleSec: 0.95 });
    await rec.scrollWindow(isMobile ? 520 : 360, 2.35);
    await rec.hold(0.35);
    await rec.stop();
  }

  // --- 10: Angpao & Dompet Honeymoon (8.00s — Coachmark 10/10) ---
  clips.angpao = path.join(tmpDir, `raw-${mode}-angpao.mp4`);
  await navigateClean(page, `${baseUrl}/demo/angpao`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.angpao, isMobile);
    await rec.start();
    await rec.scrollWindow(isMobile ? 190 : 120, 0.65);
    await rec.showCoachmark({
      textMatch: "Aksi Cepat Jembatan Angpao",
      step: 10,
      title: "Rekap Angpao ke Dana Honeymoon",
      desc: "Catat amplop tunai, transfer, dan kado tamu lalu alokasikan langsung ke dompet bulan madu.",
      accent: "#2a5c4e",
      holdSec: 2.25,
      maxHeight: 210,
    });
    await rec.scrollWindow(isMobile ? 540 : 400, 2.45);
    await rec.hold(0.5);
    await rec.scrollWindow(0, 1.35);
    await rec.hold(0.25);
    await rec.stop();
  }

  await page.close();
  return clips;
}

// ============================================================================
// Normalize Full-Screen Clips + Crossfade (xfade) + Mixed 80s Audio + Export
// ============================================================================
function normalizeFullScreenClip({ rawClip, mode, targetDuration, outMp4 }) {
  const isMobile = mode === "mobile";
  const W = isMobile ? 1080 : 1920;
  const H = isMobile ? 1920 : 1080;

  const actualDur = getDuration(rawClip);
  const safeRatio = actualDur > 0.5 ? Math.max(0.75, Math.min(1.38, targetDuration / actualDur)) : 1.0;

  runSync(
    FFMPEG,
    [
      "-y",
      "-i", rawClip,
      "-vf", `setpts=${safeRatio.toFixed(5)}*PTS,fps=${FPS},scale=${W}:${H}:flags=lanczos,setsar=1,trim=duration=${targetDuration},setpts=PTS-STARTPTS,format=yuv420p`,
      "-t", String(targetDuration),
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-crf", "16",
      "-pix_fmt", "yuv420p",
      "-color_range", "tv",
      "-r", String(FPS),
      "-video_track_timescale", "30000",
      outMp4,
    ],
    `normalize ${path.basename(outMp4)}`
  );
}

function buildMixedAudio({ audioAssets, voPath, bgmOverride, outWav }) {
  const bgmFile = bgmOverride || audioAssets.bgm;
  // Synced to all 10 Coachmark pop-ins + 9 crossfade transitions + interactive clicks
  const sfxEvents = [
    { file: audioAssets.pop, at: 0.75, vol: 0.28 },
    { file: audioAssets.whoosh, at: 7.9, vol: 0.24 },
    { file: audioAssets.pop, at: 9.2, vol: 0.28 },
    { file: audioAssets.whoosh, at: 15.9, vol: 0.24 },
    { file: audioAssets.pop, at: 16.8, vol: 0.28 },
    { file: audioAssets.click, at: 19.8, vol: 0.32 },
    { file: audioAssets.whoosh, at: 24.9, vol: 0.24 },
    { file: audioAssets.pop, at: 25.8, vol: 0.28 },
    { file: audioAssets.chime, at: 28.6, vol: 0.42 }, // Buka Undangan!
    { file: audioAssets.whoosh, at: 35.9, vol: 0.24 },
    { file: audioAssets.pop, at: 37.2, vol: 0.28 },
    { file: audioAssets.whoosh, at: 43.9, vol: 0.24 },
    { file: audioAssets.pop, at: 44.6, vol: 0.28 },
    { file: audioAssets.whoosh, at: 50.9, vol: 0.24 },
    { file: audioAssets.pop, at: 51.6, vol: 0.28 },
    { file: audioAssets.check, at: 55.6, vol: 0.4 }, // Status KUA updated!
    { file: audioAssets.whoosh, at: 57.9, vol: 0.24 },
    { file: audioAssets.pop, at: 58.6, vol: 0.28 },
    { file: audioAssets.whoosh, at: 64.9, vol: 0.24 },
    { file: audioAssets.pop, at: 65.6, vol: 0.28 },
    { file: audioAssets.check, at: 68.7, vol: 0.4 }, // Checklist checked!
    { file: audioAssets.whoosh, at: 71.9, vol: 0.24 },
    { file: audioAssets.pop, at: 72.7, vol: 0.28 },
  ];

  const inputs = ["-i", bgmFile];
  for (const ev of sfxEvents) inputs.push("-i", ev.file);
  if (voPath) inputs.push("-i", voPath);

  const bgmVol = voPath ? 0.22 : 0.72;
  const filterParts = [
    `[0:a]atrim=0:${TOTAL_DURATION},asetpts=PTS-STARTPTS,volume=${bgmVol}[bgm]`,
  ];
  const mixLabels = ["[bgm]"];

  sfxEvents.forEach((ev, idx) => {
    const ms = Math.round(ev.at * 1000);
    const label = `sfx${idx}`;
    filterParts.push(
      `[${idx + 1}:a]aformat=channel_layouts=stereo,volume=${ev.vol},adelay=${ms}|${ms}[${label}]`
    );
    mixLabels.push(`[${label}]`);
  });

  if (voPath) {
    const voIdx = sfxEvents.length + 1;
    filterParts.push(`[${voIdx}:a]aformat=channel_layouts=stereo,volume=1.05[vo]`);
    mixLabels.push("[vo]");
  }

  filterParts.push(
    `${mixLabels.join("")}amix=inputs=${mixLabels.length}:duration=first:normalize=0,alimiter=limit=0.92,atrim=0:${TOTAL_DURATION}[aout]`
  );

  runSync(
    FFMPEG,
    [
      "-y",
      ...inputs,
      "-filter_complex", filterParts.join(";"),
      "-map", "[aout]",
      "-ar", "44100",
      "-ac", "2",
      "-t", String(TOTAL_DURATION),
      outWav,
    ],
    "mix audio"
  );
}

function assembleWithXfade({ segmentInfos, mixedAudioWav, mode, promoOut, webOut, qaSheetOut }) {
  const isMobile = mode === "mobile";
  fs.mkdirSync(path.dirname(promoOut), { recursive: true });
  fs.mkdirSync(path.dirname(webOut), { recursive: true });
  fs.mkdirSync(path.dirname(qaSheetOut), { recursive: true });

  const inputs = [];
  for (const s of segmentInfos) inputs.push("-i", s.path);
  inputs.push("-i", mixedAudioWav);
  const audioIdx = segmentInfos.length;

  const filters = [];
  for (let i = 0; i < segmentInfos.length; i++) {
    filters.push(`[${i}:v]settb=AVTB,fps=${FPS},format=yuv420p[v${i}]`);
  }

  let accOffset = 0;
  let prevLabel = "v0";
  for (let i = 1; i < segmentInfos.length; i++) {
    accOffset += segmentInfos[i - 1].duration - FADE_DUR;
    const nextLabel = i === segmentInfos.length - 1 ? "vout" : `xf${i}`;
    filters.push(
      `[${prevLabel}][v${i}]xfade=transition=fade:duration=${FADE_DUR}:offset=${accOffset.toFixed(3)}[${nextLabel}]`
    );
    prevLabel = nextLabel;
  }

  // 1. Promo Master (Full-Screen 1080p, 30fps, clean yuv420p)
  runSync(
    FFMPEG,
    [
      "-y",
      ...inputs,
      "-filter_complex", filters.join(";"),
      "-map", "[vout]",
      "-map", `${audioIdx}:a:0`,
      "-t", String(TOTAL_DURATION),
      "-c:v", "libx264",
      "-profile:v", "high",
      "-level:v", "4.1",
      "-preset", "medium",
      "-crf", "18",
      "-pix_fmt", "yuv420p",
      "-color_range", "tv",
      "-c:a", "aac",
      "-b:a", "192k",
      "-movflags", "+faststart",
      promoOut,
    ],
    `export promo ${mode}`
  );

  // 2. Web-Optimized MP4 for Landing Page (lightweight ~3.5-4.8 MB for 80s, +faststart)
  const webScale = isMobile ? "540:960" : "1280:720";
  const webMaxRate = isMobile ? "420k" : "480k";
  const webBufSize = isMobile ? "840k" : "960k";
  runSync(
    FFMPEG,
    [
      "-y",
      "-i", promoOut,
      "-vf", `scale=${webScale}:flags=lanczos,format=yuv420p`,
      "-c:v", "libx264",
      "-profile:v", "main",
      "-preset", "slow",
      "-crf", "24",
      "-maxrate", webMaxRate,
      "-bufsize", webBufSize,
      "-pix_fmt", "yuv420p",
      "-color_range", "tv",
      "-c:a", "aac",
      "-b:a", "96k",
      "-ac", "2",
      "-movflags", "+faststart",
      webOut,
    ],
    `export web ${mode}`
  );

  // 3. Visual QA Contact Sheet (15 evenly-spaced frames in 5x3 grid covering all 10 features!)
  const tileScale = isMobile ? "240:426" : "426:240";
  runSync(
    FFMPEG,
    [
      "-y",
      "-i", promoOut,
      "-vf", `fps=15/80,scale=${tileScale}:flags=lanczos,tile=5x3:padding=8:margin=8:color=#323338`,
      "-frames:v", "1",
      "-q:v", "3",
      qaSheetOut,
    ],
    `qa sheet ${mode}`
  );
}

// ============================================================================
// Main Orchestrator
// ============================================================================
async function main() {
  const args = parseArgs(process.argv);
  const puppeteer = loadPuppeteer();
  const tmpDir = path.join(ROOT, "exports/videos/.tmp-work");
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  console.log(`[1/4] Generating ${TOTAL_DURATION}s royalty-free BGM & UI SFX audio...`);
  const audioAssets = generateAllAudio(path.join(tmpDir, "audio"), TOTAL_DURATION);
  const mixedAudioWav = path.join(tmpDir, "mixed-80s.wav");
  buildMixedAudio({
    audioAssets,
    voPath: args.vo,
    bgmOverride: args.bgm,
    outWav: mixedAudioWav,
  });

  let serverChild = null;
  const port = args.port || (await getFreePort());
  const baseUrl = args.url || `http://127.0.0.1:${port}`;
  if (!args.url) {
    console.log(`[2/4] Starting local Next.js production server at ${baseUrl}...`);
    serverChild = startLocalServer(port);
    await waitForServer(baseUrl);
  } else {
    console.log(`[2/4] Using running server at ${baseUrl}...`);
    await waitForServer(baseUrl);
  }

  let browser = null;
  try {
    browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu-sandbox",
        "--font-render-hinting=none",
        "--autoplay-policy=no-user-gesture-required",
      ],
    });

    const modes = args.only ? [args.only] : ["desktop", "mobile"];
    for (const mode of modes) {
      console.log(`\n[3/4] Capturing FULL-SCREEN 30fps Coachmark chapters (${mode.toUpperCase()})...`);
      const rawClips = await recordAllRealScenes(browser, baseUrl, mode, tmpDir);

      const segmentInfos = [];
      for (const ch of CHAPTERS) {
        const normMp4 = path.join(tmpDir, `seg-${mode}-${ch.index}-${ch.id}.mp4`);
        normalizeFullScreenClip({
          rawClip: rawClips[ch.id],
          mode,
          targetDuration: ch.clipDuration,
          outMp4: normMp4,
        });
        segmentInfos.push({ path: normMp4, duration: ch.clipDuration });
      }

      console.log(`[4/4] Crossfading & exporting 80s Promo Master + Web MP4 (${mode.toUpperCase()})...`);
      const promoOut =
        mode === "desktop"
          ? path.join(ROOT, "exports/videos/nikahplan-demo-desktop-1080p.mp4")
          : path.join(ROOT, "exports/videos/nikahplan-demo-mobile-1080x1920.mp4");
      const webOut =
        mode === "desktop"
          ? path.join(ROOT, "public/videos/nikahplan-demo-desktop.mp4")
          : path.join(ROOT, "public/videos/nikahplan-demo-mobile.mp4");
      const qaSheetOut = path.join(args.qaDir, `qa-${mode}-sheet.jpg`);

      assembleWithXfade({
        segmentInfos,
        mixedAudioWav,
        mode,
        promoOut,
        webOut,
        qaSheetOut,
      });

      const promoDur = getDuration(promoOut).toFixed(2);
      const promoMB = (fs.statSync(promoOut).size / 1024 / 1024).toFixed(2);
      const webMB = (fs.statSync(webOut).size / 1024 / 1024).toFixed(2);
      console.log(
        `✓ ${mode.toUpperCase()} DONE — Duration: ${promoDur}s | Promo: ${promoMB} MB | Web: ${webMB} MB | QA: ${qaSheetOut}`
      );
    }
  } finally {
    if (browser) await browser.close();
    if (serverChild) serverChild.kill("SIGTERM");
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("[produce-demo-videos] ERROR:", err);
  process.exit(1);
});
