#!/usr/bin/env node
/**
 * End-to-End 60-Second Smooth Real App Demo Video Producer for NikahPlan (v3)
 *
 * Highlights:
 *   - 100% real live /demo application footage from 00:00 to 01:00 (no intro or outro bumper)
 *   - Deterministic frame-stepped 30fps CDP capture (zero frame drops, silky-smooth scroll & pointer)
 *   - Smooth 0.35s cross-dissolve (xfade) transitions between all 7 chapters
 *   - Includes full Live Invitation Preview chapter (real click "Buka Undangan" + smooth scroll)
 *   - Zoomed-in Mobile 9:16 screen (826x1510) with crisp top wording & zero blue line under device
 *
 * Produces:
 *   Promo Masters (exports/videos/):
 *     - nikahplan-demo-desktop-1080p.mp4   (1920x1080, 16:9, 30fps, H.264 + AAC)
 *     - nikahplan-demo-mobile-1080x1920.mp4 (1080x1920, 9:16, 30fps, H.264 + AAC)
 *   Web-Optimized Landing Page Videos (public/videos/):
 *     - nikahplan-demo-desktop.mp4         (1280x720, +faststart, lightweight)
 *     - nikahplan-demo-mobile.mp4          (540x960, +faststart, lightweight)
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
// 7 Real-App Chapters (No Intro, No Outro — 6 xfade @ 0.35s = Exact 60.00s!)
// Visible timeline:
//   00:00-00:07 (7s)  Dashboard Anggaran (fast, immediate motion)
//   00:07-00:15 (8s)  Vendor & Termin DP
//   00:15-00:23 (8s)  Editor 12 Tema Undangan
//   00:23-00:34 (11s) Preview Live Undangan (klik Buka Undangan + scroll isi)
//   00:34-00:42 (8s)  Tabungan Bersama
//   00:42-00:51 (9s)  Rundown, KUA & Seserahan
//   00:51-01:00 (9s)  Timeline H-12 & Angpao Honeymoon
// ============================================================================
const CHAPTERS = [
  {
    id: "dashboard",
    index: "01",
    visibleStart: 0,
    clipDuration: 7.35,
    route: "/demo",
    urlDisplay: "nikahplan.id/demo",
    badge: "Anggaran & Split Dana",
    accent: "#6161ff",
    desktopTitle: "Pantau Total Budget & Pembagian Dana Dua Keluarga",
    mobileTitle: "Pantau Total Budget &\nDana Dua Keluarga",
  },
  {
    id: "vendors",
    index: "02",
    visibleStart: 7,
    clipDuration: 8.35,
    route: "/demo/vendors",
    urlDisplay: "nikahplan.id/demo/vendors",
    badge: "Vendor & Termin DP",
    accent: "#fdab3d",
    desktopTitle: "Kelola Vendor & Jadwal Termin DP Anti Terlewat",
    mobileTitle: "Kelola Vendor & Jadwal\nTermin DP Teratur",
  },
  {
    id: "undangan_themes",
    index: "03",
    visibleStart: 15,
    clipDuration: 8.35,
    route: "/demo/undangan",
    urlDisplay: "nikahplan.id/demo/undangan",
    badge: "12 Tema Undangan Digital",
    accent: "#9d50dd",
    desktopTitle: "Pilih & Ganti 12 Tema Undangan Digital Real-Time",
    mobileTitle: "Pilih & Ganti 12 Tema\nUndangan Real-Time",
  },
  {
    id: "undangan_preview",
    index: "04",
    visibleStart: 23,
    clipDuration: 11.35,
    route: "/demo/undangan",
    urlDisplay: "nikahplan.id/u/dimas-dan-nadya",
    badge: "Preview Live Undangan",
    accent: "#6161ff",
    desktopTitle: "Buka Undangan Live: Mempelai, Jadwal, Amplop & RSVP",
    mobileTitle: "Pratinjau Live Undangan\nDigital + RSVP Tamu",
  },
  {
    id: "tabungan",
    index: "05",
    visibleStart: 34,
    clipDuration: 8.35,
    route: "/demo/tabungan",
    urlDisplay: "nikahplan.id/demo/tabungan",
    badge: "Tabungan Bersama",
    accent: "#2a5c4e",
    desktopTitle: "Proyeksi Tabungan Bersama vs Jadwal DP Vendor",
    mobileTitle: "Tabungan Bersama &\nProyeksi Cashflow DP",
  },
  {
    id: "kua_rundown",
    index: "06",
    visibleStart: 42,
    clipDuration: 9.35,
    route: "/demo/rundown",
    urlDisplay: "nikahplan.id/demo/dokumen-kua",
    badge: "Rundown, KUA & Seserahan",
    accent: "#0073ea",
    desktopTitle: "Rundown WhatsApp, Berkas KUA N1–N4 & Seserahan",
    mobileTitle: "Rundown Acara, Berkas\nKUA N1–N4 & Seserahan",
  },
  {
    id: "checklist_angpao",
    index: "07",
    visibleStart: 51,
    clipDuration: 9.0,
    route: "/demo/checklist",
    urlDisplay: "nikahplan.id/demo/angpao",
    badge: "Timeline H-12 & Angpao",
    accent: "#6161ff",
    desktopTitle: "Timeline H-12 Bulan, Rekap Angpao & Dana Honeymoon",
    mobileTitle: "Timeline H-12, Rekap\nAngpao & Dana Honeymoon",
  },
];

// ============================================================================
// Page Helpers: Deterministic Frame-Stepped Pointer, Ripple & Scroll
// ============================================================================
async function injectDemoHelpers(page, isMobile) {
  await page.evaluate((mobile) => {
    try {
      localStorage.setItem("nikahplan_pwa_dismissed", "1");
    } catch {}

    // Replace local 127.0.0.1 URL strings with production domain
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
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-thumb { background: rgba(97,97,255,0.26); border-radius: 99px; }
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
          width: ${mobile ? 46 : 38}px;
          height: ${mobile ? 46 : 38}px;
          margin-left: ${mobile ? -23 : -19}px;
          margin-top: ${mobile ? -23 : -19}px;
          border-radius: 9999px;
          border: 3px solid #6161ff;
          background: rgba(97, 97, 255, 0.22);
          transform: scale(0.35);
          opacity: 1;
        }
      `;
      document.head.appendChild(style);
    }

    if (!document.getElementById("__np_pointer")) {
      const ptr = document.createElement("div");
      ptr.id = "__np_pointer";
      if (mobile) {
        ptr.innerHTML = `<div style="width:26px;height:26px;margin-left:-13px;margin-top:-13px;border-radius:9999px;background:rgba(97,97,255,0.3);border:2.5px solid #ffffff;box-shadow:0 4px 14px rgba(50,51,56,0.32);"></div>`;
      } else {
        ptr.innerHTML = `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" style="filter:drop-shadow(0 3px 6px rgba(24,28,46,0.35))"><path d="M5 3L22 14.2L13.8 15.8L10.4 23.8L5 3Z" fill="#323338" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/></svg>`;
      }
      document.body.appendChild(ptr);
    }

    window.__npPtrPos = window.__npPtrPos || { x: mobile ? 188 : 640, y: mobile ? 340 : 360 };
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
  }, isMobile);
}

async function navigateClean(page, url, isMobile) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.evaluate(() => document.fonts.ready);
  await sleep(420);
  await injectDemoHelpers(page, isMobile);
}

// ============================================================================
// Deterministic 30fps Frame-Stepped Recorder (Zero Stutter, True 30fps!)
// ============================================================================
const easeInOutCubic = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);

class DeterministicRecorder {
  constructor(page, outMp4) {
    this.page = page;
    this.outMp4 = outMp4;
    this.cdp = null;
    this.ff = null;
    this.ffErr = "";
    this.frameCount = 0;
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
    // Wait one compositor paint tick so scroll/DOM updates are flushed cleanly
    await this.page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
    const { data } = await this.cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 92,
    });
    const buf = Buffer.from(data, "base64");
    if (!this.ff.stdin.write(buf)) {
      await new Promise((r) => this.ff.stdin.once("drain", r));
    }
    this.frameCount++;
  }

  async hold(sec) {
    const n = Math.max(1, Math.round(sec * FPS));
    for (let i = 0; i < n; i++) {
      await this.captureFrame();
    }
  }

  async movePointer(toX, toY, sec = 0.45) {
    const from = await this.page.evaluate(() => window.__npPtrPos || { x: 200, y: 200 });
    const n = Math.max(2, Math.round(sec * FPS));
    for (let i = 1; i <= n; i++) {
      const e = easeOutCubic(i / n);
      const cx = from.x + (toX - from.x) * e;
      const cy = from.y + (toY - from.y) * e;
      await this.page.evaluate((x, y) => window.__npSetPtr(x, y, true), cx, cy);
      await this.captureFrame();
    }
  }

  async scrollWindow(targetY, sec = 1.8) {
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

  async scrollContainer(finderFn, targetRatioOrPx, sec = 2.5, isRatio = true) {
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

  async clickMatch(selectors, textIncludes, { moveSec = 0.42, rippleSec = 0.3, settleSec = 0.55 } = {}) {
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
    // Click real DOM element right as ripple starts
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

// Helper function evaluated in browser to locate the scrollable invitation inner container
const FIND_INVITATION_SCROLLER = () => {
  const candidates = [...document.querySelectorAll("div.overflow-y-auto")].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 200 && r.height > 250 && el.scrollHeight > el.clientHeight + 80;
  });
  // Prefer the innermost invitation preview scroller (not outer dialog wrapper)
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
// Smooth Choreographies for All 7 Real-App Chapters (Desktop & Mobile)
// ============================================================================
async function recordAllRealScenes(browser, baseUrl, mode, tmpDir) {
  const isMobile = mode === "mobile";
  const page = await browser.newPage();

  if (isMobile) {
    // 376x688 @ 2x = 752x1376 exact even retina pixels -> enlarged zoomed mobile screen!
    await page.setViewport({
      width: 376,
      height: 688,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
  } else {
    // 1280x720 @ 1.25x = exact 1600x900 native crisp retina pixels
    await page.setViewport({
      width: 1280,
      height: 720,
      deviceScaleFactor: 1.25,
    });
  }

  // Verify fresh server + CSS loaded
  await navigateClean(page, `${baseUrl}/demo`, isMobile);
  const cssCount = await page.evaluate(() => document.styleSheets.length);
  if (cssCount < 1) {
    throw new Error(`No CSS stylesheets loaded at ${baseUrl}/demo — aborting`);
  }

  const clips = {};

  // --- 01: Dashboard Anggaran (7.35s — SHORT & IMMEDIATELY MOVING!) ---
  clips.dashboard = path.join(tmpDir, `raw-${mode}-dashboard.mp4`);
  await navigateClean(page, `${baseUrl}/demo`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.dashboard);
    await rec.start();
    // Immediate smooth motion from 0.25s (no long static pause!)
    await rec.hold(0.25);
    await rec.movePointer(isMobile ? 210 : 680, isMobile ? 260 : 280, 0.55);
    await rec.scrollWindow(isMobile ? 480 : 380, 2.35);
    await rec.hold(0.35);
    await rec.scrollWindow(isMobile ? 960 : 780, 2.35);
    await rec.hold(0.45);
    await rec.scrollWindow(0, 1.05);
    await rec.stop();
  }

  // --- 02: Vendor & Termin DP (8.35s) ---
  clips.vendors = path.join(tmpDir, `raw-${mode}-vendors.mp4`);
  await navigateClean(page, `${baseUrl}/demo/vendors`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.vendors);
    await rec.start();
    await rec.hold(0.35);
    await rec.movePointer(isMobile ? 190 : 560, isMobile ? 280 : 290, 0.55);
    await rec.scrollWindow(isMobile ? 500 : 360, 2.6);
    await rec.hold(0.45);
    await rec.scrollWindow(isMobile ? 1020 : 760, 2.9);
    await rec.hold(0.6);
    await rec.scrollWindow(isMobile ? 240 : 180, 0.9);
    await rec.stop();
  }

  // --- 03: Editor 12 Tema Undangan (8.35s) ---
  clips.undangan_themes = path.join(tmpDir, `raw-${mode}-undangan_themes.mp4`);
  await navigateClean(page, `${baseUrl}/demo/undangan?theme=NEWSPAPER_ZINE`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.undangan_themes);
    await rec.start();
    await rec.hold(0.35);
    await rec.scrollWindow(isMobile ? 210 : 120, 0.85);
    // Live switch theme 1: Koran Indie -> Aura Glass
    const open1 =
      (await rec.clickMatch(["button[role='combobox']"], "Wedding Times", { moveSec: 0.45, settleSec: 0.45 })) ||
      (await rec.clickMatch(["button[role='combobox']"], "Koran", { moveSec: 0.45, settleSec: 0.45 }));
    if (open1) {
      await rec.clickMatch(["[role='option']"], "Aura Glass", { moveSec: 0.4, settleSec: 1.4 });
      // Live switch theme 2: Aura Glass -> Javanese Heritage
      const open2 = await rec.clickMatch(["button[role='combobox']"], "Aura Glass", { moveSec: 0.4, settleSec: 0.4 });
      if (open2) {
        await rec.clickMatch(["[role='option']"], "Javanese", { moveSec: 0.4, settleSec: 1.45 });
      }
    } else {
      await rec.hold(3.5);
    }
    await rec.hold(0.6);
    await rec.stop();
  }

  // --- 04: Preview Live Undangan Digital (11.35s — Click "Buka Undangan" & Smooth Scroll Content!) ---
  clips.undangan_preview = path.join(tmpDir, `raw-${mode}-undangan_preview.mp4`);
  await navigateClean(page, `${baseUrl}/demo/undangan?theme=AURA_GLASS`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.undangan_preview);
    await rec.start();
    if (isMobile) {
      await rec.hold(0.25);
      // Tap "Pratinjau Penuh" button in top dark header or sticky bottom bar
      const openedModal =
        (await rec.clickMatch(["button"], "Pratinjau Penuh", { moveSec: 0.42, settleSec: 0.65 })) ||
        (await rec.clickMatch(["button"], "Pratinjau", { moveSec: 0.42, settleSec: 0.65 }));
      if (openedModal) {
        // Click real "Buka Undangan" button inside the live cover!
        const openedCover =
          (await rec.clickMatch(["button"], "Buka Undangan", { moveSec: 0.5, settleSec: 0.85 })) ||
          (await rec.clickMatch(["button"], "Isi Undangan", { moveSec: 0.45, settleSec: 0.75 }));
        if (openedCover) {
          // Smoothly scroll through the entire real wedding invitation content (Quote -> Couple -> Schedule -> Gift -> RSVP)
          await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.34, 2.35, true);
          await rec.hold(0.35);
          await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.68, 2.45, true);
          await rec.hold(0.35);
          await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.96, 2.15, true);
          await rec.hold(0.45);
        } else {
          await rec.hold(6.5);
        }
      } else {
        await rec.hold(8.5);
      }
    } else {
      // Desktop: Right-hand LivePreviewPanel is directly visible alongside editor!
      await rec.scrollWindow(110, 0.55);
      await rec.hold(0.35);
      // Click real "Buka Undangan" button inside the embedded live phone preview!
      const openedCover =
        (await rec.clickMatch(["aside button", "button"], "Buka Undangan", { moveSec: 0.55, settleSec: 0.9 })) ||
        (await rec.clickMatch(["aside button", "button"], "Isi Undangan", { moveSec: 0.5, settleSec: 0.8 }));
      if (openedCover) {
        // Smoothly scroll through the entire live invitation inside the phone mockup
        await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.32, 2.45, true);
        await rec.hold(0.4);
        await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.66, 2.55, true);
        await rec.hold(0.4);
        await rec.scrollContainer(FIND_INVITATION_SCROLLER, 0.97, 2.3, true);
        await rec.hold(0.45);
      } else {
        await rec.hold(7.5);
      }
    }
    await rec.stop();
  }

  // --- 05: Tabungan Bersama (8.35s — Mobile shows Bottom Sheet Menu Drawer -> Tabungan Bersama!) ---
  clips.tabungan = path.join(tmpDir, `raw-${mode}-tabungan.mp4`);
  if (isMobile) {
    await navigateClean(page, `${baseUrl}/demo`, isMobile);
    const rec = new DeterministicRecorder(page, clips.tabungan);
    await rec.start();
    await rec.hold(0.25);
    const openedDrawer =
      (await rec.clickMatch(["nav button", "button"], "Menu", { moveSec: 0.35, settleSec: 0.85 })) ||
      (await rec.clickMatch(["nav button", "button"], "Lainnya", { moveSec: 0.35, settleSec: 0.85 }));
    if (openedDrawer) {
      // Wait for bottom sheet slide animation to settle completely before measuring link coordinates
      await sleep(350);
      await rec.clickMatch(['a[href="/demo/tabungan"]'], "", { moveSec: 0.35, settleSec: 0.7 });
      if (!page.url().includes("/demo/tabungan")) {
        await navigateClean(page, `${baseUrl}/demo/tabungan`, isMobile);
      } else {
        await injectDemoHelpers(page, isMobile);
      }
    } else {
      await navigateClean(page, `${baseUrl}/demo/tabungan`, isMobile);
    }
    await rec.hold(0.45);
    await rec.scrollWindow(420, 2.35);
    await rec.hold(0.4);
    await rec.scrollWindow(780, 1.85);
    await rec.hold(0.35);
    await rec.stop();
  } else {
    await navigateClean(page, `${baseUrl}/demo/tabungan`, isMobile);
    const rec = new DeterministicRecorder(page, clips.tabungan);
    await rec.start();
    await rec.hold(0.35);
    await rec.movePointer(600, 310, 0.5);
    await rec.scrollWindow(360, 2.6);
    await rec.hold(0.5);
    await rec.scrollWindow(720, 2.8);
    await rec.hold(0.7);
    await rec.scrollWindow(180, 0.9);
    await rec.stop();
  }

  // --- 06: Rundown, Dokumen KUA & Seserahan (9.35s) ---
  clips.kua_rundown = path.join(tmpDir, `raw-${mode}-kua_rundown.mp4`);
  await navigateClean(page, `${baseUrl}/demo/rundown`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.kua_rundown);
    await rec.start();
    await rec.hold(0.3);
    await rec.scrollWindow(isMobile ? 340 : 250, 1.85);
    await rec.hold(0.35);
    // Navigate live to Dokumen KUA
    if (!isMobile) {
      const ok = await rec.clickMatch(["aside a", "a"], "Dokumen KUA", { moveSec: 0.4, settleSec: 0.6 });
      if (!ok) await navigateClean(page, `${baseUrl}/demo/dokumen-kua`, isMobile);
      else await injectDemoHelpers(page, isMobile);
    } else {
      await navigateClean(page, `${baseUrl}/demo/dokumen-kua`, isMobile);
      await rec.hold(0.35);
    }
    await rec.clickMatch(["button"], "Belum Diurus", { moveSec: 0.42, settleSec: 0.95 });
    await rec.scrollWindow(isMobile ? 260 : 180, 1.0);
    // Navigate live to Seserahan & Hadiah
    if (!isMobile) {
      const ok = await rec.clickMatch(["aside a", "a"], "Seserahan", { moveSec: 0.4, settleSec: 0.6 });
      if (!ok) await navigateClean(page, `${baseUrl}/demo/seserahan`, isMobile);
      else await injectDemoHelpers(page, isMobile);
    } else {
      await navigateClean(page, `${baseUrl}/demo/seserahan`, isMobile);
      await rec.hold(0.35);
    }
    await rec.scrollWindow(isMobile ? 340 : 240, 1.55);
    await rec.hold(0.45);
    await rec.stop();
  }

  // --- 07: Timeline H-12 & Angpao Honeymoon (9.00s — Clean final live app finish!) ---
  clips.checklist_angpao = path.join(tmpDir, `raw-${mode}-checklist_angpao.mp4`);
  await navigateClean(page, `${baseUrl}/demo/checklist`, isMobile);
  {
    const rec = new DeterministicRecorder(page, clips.checklist_angpao);
    await rec.start();
    await rec.hold(0.35);
    await rec.clickMatch(["main button[aria-label]", "button"], "Tandai", { moveSec: 0.42, settleSec: 0.85 });
    await rec.scrollWindow(isMobile ? 280 : 200, 1.35);
    // Navigate live to Angpao & Gift Bridge
    const clickedAngpao = await rec.clickMatch(
      isMobile ? ["nav a", "a"] : ["aside a", "a"],
      "Angpao",
      { moveSec: 0.42, settleSec: 0.7 }
    );
    if (!clickedAngpao) {
      await navigateClean(page, `${baseUrl}/demo/angpao`, isMobile);
    } else {
      await injectDemoHelpers(page, isMobile);
    }
    await rec.hold(0.5);
    await rec.scrollWindow(isMobile ? 480 : 360, 2.55);
    await rec.hold(0.65);
    await rec.scrollWindow(0, 1.15);
    await rec.hold(0.35);
    await rec.stop();
  }

  await page.close();
  return clips;
}

// ============================================================================
// Studio Frame Cutout Overlays (True Alpha Hole, No Blue Line Under Device)
// ============================================================================
const LOGO_RINGS_SVG = (size = 28) => `
<svg width="${Math.round(size * 1.45)}" height="${size}" viewBox="0 0 42 28" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M12.5 5.2L15.2 2.5H18.8L21.5 5.2L17 9.3L12.5 5.2Z" stroke="#323338" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="14.5" cy="17.2" r="8.2" stroke="#323338" stroke-width="2.8"/>
  <circle cx="26.5" cy="17.2" r="8.2" stroke="#6161ff" stroke-width="2.8"/>
</svg>`;

async function extractAppFonts(browser, baseUrl) {
  const fontPage = await browser.newPage();
  await fontPage.goto(`${baseUrl}/demo`, { waitUntil: "domcontentloaded", timeout: 45000 });
  await fontPage.evaluate(() => document.fonts.ready);
  const res = await fontPage.evaluate(() => {
    const links = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.outerHTML);
    return { fontStyles: links.join("\n"), htmlClass: document.documentElement.className };
  });
  await fontPage.close();
  return res;
}

async function renderChapterOverlays(browser, baseUrl, mode, tmpDir, fontMeta) {
  const isMobile = mode === "mobile";
  const W = isMobile ? 1080 : 1920;
  const H = isMobile ? 1920 : 1080;

  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  const { fontStyles, htmlClass } = fontMeta;
  const overlayPaths = {};

  for (const ch of CHAPTERS) {
    const outPng = path.join(tmpDir, `overlay-${mode}-${ch.id}.png`);
    const html = (isMobile
      ? buildMobileOverlayHtml(ch, fontStyles, baseUrl)
      : buildDesktopOverlayHtml(ch, fontStyles, baseUrl)
    ).replace("<html>", `<html class="${htmlClass}">`);

    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await sleep(80);
    await page.screenshot({ path: outPng, omitBackground: true });
    overlayPaths[ch.id] = outPng;
  }

  await page.close();
  return overlayPaths;
}

function buildDesktopOverlayHtml(ch, fontStyles, baseUrl) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<base href="${baseUrl}/" />
${fontStyles}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px; height: 1080px; overflow: hidden;
    background: transparent !important;
    font-family: var(--font-poppins), 'Poppins', -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
</style>
</head>
<body>
  <svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;inset:0;">
    <defs>
      <pattern id="dotGrid" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.2" fill="rgba(97,97,255,0.13)" />
      </pattern>
      <radialGradient id="glowL" cx="15%" cy="15%" r="45%">
        <stop offset="0%" stop-color="#dbdbff" stop-opacity="0.7" />
        <stop offset="100%" stop-color="#f0f3ff" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glowR" cx="88%" cy="85%" r="45%">
        <stop offset="0%" stop-color="#fcd0f8" stop-opacity="0.45" />
        <stop offset="100%" stop-color="#f0f3ff" stop-opacity="0" />
      </radialGradient>
      <mask id="screenHole">
        <rect x="0" y="0" width="1920" height="1080" fill="white" />
        <path d="M 160 144 H 1760 V 1024 A 20 20 0 0 1 1740 1044 H 180 A 20 20 0 0 1 160 1024 Z" fill="black" />
      </mask>
      <filter id="winShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="14" stdDeviation="24" flood-color="#595ad4" flood-opacity="0.16" />
      </filter>
    </defs>

    <g mask="url(#screenHole)">
      <rect x="0" y="0" width="1920" height="1080" fill="#f0f3ff" />
      <rect x="0" y="0" width="1920" height="1080" fill="url(#glowL)" />
      <rect x="0" y="0" width="1920" height="1080" fill="url(#glowR)" />
      <rect x="0" y="0" width="1920" height="1080" fill="url(#dotGrid)" />
      <rect x="158" y="98" width="1604" height="948" rx="22" fill="#ffffff" filter="url(#winShadow)" />
    </g>

    <path d="M 160 144 V 120 A 20 20 0 0 1 180 100 H 1740 A 20 20 0 0 1 1760 120 V 144 Z" fill="#ffffff" />
    <line x1="160" y1="144" x2="1760" y2="144" stroke="#dddfeb" stroke-width="1.5" />
    <rect x="160" y="100" width="1600" height="944" rx="20" fill="none" stroke="#dddfeb" stroke-width="2" />

    <circle cx="192" cy="122" r="6.5" fill="#ff7575" />
    <circle cx="214" cy="122" r="6.5" fill="#fdab3d" />
    <circle cx="236" cy="122" r="6.5" fill="#2a5c4e" />
  </svg>

  <div style="position:absolute;top:107px;left:50%;transform:translateX(-50%);height:30px;padding:0 18px;border-radius:999px;background:#f0f3ff;border:1px solid #dddfeb;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:#535768;">
    <span style="width:7px;height:7px;border-radius:99px;background:#2a5c4e;display:inline-block;"></span>
    <span>https://${ch.urlDisplay}</span>
  </div>

  <div style="position:absolute;top:110px;right:184px;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#6161ff;">
    <span style="width:7px;height:7px;border-radius:99px;background:#6161ff;display:inline-block;"></span>
    <span>Demo Aplikasi Asli</span>
  </div>

  <div style="position:absolute;top:24px;left:160px;right:160px;height:60px;display:flex;align-items:center;justify-content:space-between;gap:24px;">
    <div style="display:flex;align-items:center;gap:12px;background:#ffffff;border:1.5px solid #dddfeb;border-radius:999px;padding:8px 20px 8px 14px;box-shadow:0 4px 18px rgba(89,90,212,0.08);">
      ${LOGO_RINGS_SVG(24)}
      <span style="font-size:19px;font-weight:600;letter-spacing:-0.02em;color:#323338;">NikahPlan</span>
      <span style="font-size:13px;font-weight:500;color:#6161ff;background:#f0f3ff;padding:3px 10px;border-radius:999px;">nikahplan.id</span>
    </div>

    <div style="display:flex;align-items:center;gap:14px;background:#ffffff;border:1.5px solid #dddfeb;border-radius:999px;padding:8px 24px 8px 12px;box-shadow:0 4px 18px rgba(89,90,212,0.08);">
      <span style="display:inline-flex;align-items:center;gap:7px;border-radius:999px;background:${ch.accent};color:#ffffff;font-size:13px;font-weight:600;padding:5px 14px;letter-spacing:-0.01em;">
        ${ch.index} · ${ch.badge}
      </span>
      <span style="font-size:19px;font-weight:600;letter-spacing:-0.02em;color:#323338;">
        ${ch.desktopTitle}
      </span>
    </div>
  </div>
</body>
</html>`;
}

function buildMobileOverlayHtml(ch, fontStyles, baseUrl) {
  const lines = ch.mobileTitle.split("\n");
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<base href="${baseUrl}/" />
${fontStyles}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px; height: 1920px; overflow: hidden;
    background: transparent !important;
    font-family: var(--font-poppins), 'Poppins', -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
</style>
</head>
<body>
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0;">
    <defs>
      <pattern id="dotGridM" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.25" fill="rgba(97,97,255,0.13)" />
      </pattern>
      <radialGradient id="glowMT" cx="20%" cy="14%" r="55%">
        <stop offset="0%" stop-color="#dbdbff" stop-opacity="0.78" />
        <stop offset="100%" stop-color="#f0f3ff" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glowMB" cx="85%" cy="86%" r="50%">
        <stop offset="0%" stop-color="#fcd0f8" stop-opacity="0.48" />
        <stop offset="100%" stop-color="#f0f3ff" stop-opacity="0" />
      </radialGradient>
      <mask id="phoneHole">
        <rect x="0" y="0" width="1080" height="1920" fill="white" />
        <rect x="127" y="312" width="826" height="1510" rx="42" fill="black" />
      </mask>
      <filter id="phoneShadow" x="-15%" y="-10%" width="130%" height="120%">
        <feDropShadow dx="0" dy="22" stdDeviation="28" flood-color="#323338" flood-opacity="0.22" />
      </filter>
    </defs>

    <g mask="url(#phoneHole)">
      <rect x="0" y="0" width="1080" height="1920" fill="#f0f3ff" />
      <rect x="0" y="0" width="1080" height="1920" fill="url(#glowMT)" />
      <rect x="0" y="0" width="1080" height="1920" fill="url(#glowMB)" />
      <rect x="0" y="0" width="1080" height="1920" fill="url(#dotGridM)" />
      <rect x="111" y="296" width="858" height="1542" rx="56" fill="#23252d" filter="url(#phoneShadow)" />
      <rect x="114" y="299" width="852" height="1536" rx="53" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="2" />
      <rect x="105" y="510" width="6" height="72" rx="3" fill="#323338" />
      <rect x="105" y="610" width="6" height="106" rx="3" fill="#323338" />
      <rect x="969" y="575" width="6" height="132" rx="3" fill="#323338" />
    </g>

    <rect x="127" y="312" width="826" height="1510" rx="42" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
    <rect x="476" y="322" width="128" height="24" rx="12" fill="#181920" />
  </svg>

  <div style="position:absolute;top:88px;left:64px;right:64px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;">
    <div style="display:flex;align-items:center;gap:12px;">
      <div style="display:inline-flex;align-items:center;gap:9px;background:#ffffff;border:1.5px solid #dddfeb;border-radius:999px;padding:7px 18px 7px 13px;box-shadow:0 4px 16px rgba(89,90,212,0.08);">
        ${LOGO_RINGS_SVG(21)}
        <span style="font-size:18px;font-weight:600;letter-spacing:-0.02em;color:#323338;">nikahplan.id</span>
      </div>
      <span style="display:inline-flex;align-items:center;gap:6px;border-radius:999px;background:${ch.accent};color:#ffffff;font-size:16px;font-weight:600;padding:8px 18px;box-shadow:0 6px 18px rgba(97,97,255,0.22);">
        ${ch.index} · ${ch.badge}
      </span>
    </div>

    <div style="font-size:38px;font-weight:600;line-height:1.2;letter-spacing:-0.025em;color:#323338;">
      ${lines.join("<br/>")}
    </div>
  </div>
</body>
</html>`;
}

// ============================================================================
// FFmpeg Compositing + Smooth Crossfade (xfade) + Audio Mix + Dual Export
// ============================================================================
function compositeLiveChapter({ rawClip, overlayPng, mode, targetDuration, outMp4 }) {
  const isMobile = mode === "mobile";
  const W = isMobile ? 1080 : 1920;
  const H = isMobile ? 1920 : 1080;
  const slotW = isMobile ? 826 : 1600;
  const slotH = isMobile ? 1510 : 900;
  const slotX = isMobile ? 127 : 160;
  const slotY = isMobile ? 312 : 144;

  const actualDur = getDuration(rawClip);
  const safeRatio = actualDur > 0.5 ? Math.max(0.75, Math.min(1.35, targetDuration / actualDur)) : 1.0;

  const filterComplex = [
    `[0:v]setpts=${safeRatio.toFixed(5)}*PTS,fps=${FPS},scale=${slotW}:${slotH}:flags=lanczos,setsar=1[app]`,
    `color=c=#f0f3ff:s=${W}x${H}:r=${FPS}:d=${targetDuration}[bg]`,
    `[bg][app]overlay=x=${slotX}:y=${slotY}:shortest=0[mid]`,
    `[mid][1:v]overlay=0:0:shortest=0,trim=duration=${targetDuration},setpts=PTS-STARTPTS,format=yuv420p[outv]`,
  ].join(";");

  runSync(
    FFMPEG,
    [
      "-y",
      "-i", rawClip,
      "-loop", "1",
      "-i", overlayPng,
      "-filter_complex", filterComplex,
      "-map", "[outv]",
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
    `composite ${path.basename(outMp4)}`
  );
}

function buildMixedAudio({ audioAssets, voPath, bgmOverride, outWav }) {
  const bgmFile = bgmOverride || audioAssets.bgm;
  // Synced to the 7 smooth crossfade chapters (0, 7, 15, 23, 34, 42, 51)
  const sfxEvents = [
    { file: audioAssets.pop, at: 0.25, vol: 0.24 },
    { file: audioAssets.whoosh, at: 6.9, vol: 0.26 },
    { file: audioAssets.whoosh, at: 14.9, vol: 0.26 },
    { file: audioAssets.click, at: 16.7, vol: 0.34 },
    { file: audioAssets.pop, at: 19.3, vol: 0.26 },
    { file: audioAssets.whoosh, at: 22.9, vol: 0.26 },
    { file: audioAssets.chime, at: 24.4, vol: 0.42 }, // Buka Undangan!
    { file: audioAssets.whoosh, at: 33.9, vol: 0.26 },
    { file: audioAssets.click, at: 35.1, vol: 0.34 },
    { file: audioAssets.whoosh, at: 41.9, vol: 0.26 },
    { file: audioAssets.check, at: 46.2, vol: 0.4 },
    { file: audioAssets.whoosh, at: 50.9, vol: 0.26 },
    { file: audioAssets.check, at: 52.1, vol: 0.4 },
  ];

  const inputs = ["-i", bgmFile];
  for (const ev of sfxEvents) inputs.push("-i", ev.file);
  if (voPath) inputs.push("-i", voPath);

  const bgmVol = voPath ? 0.22 : 0.72;
  const filterParts = [
    `[0:a]atrim=0:60,asetpts=PTS-STARTPTS,volume=${bgmVol}[bgm]`,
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
    `${mixLabels.join("")}amix=inputs=${mixLabels.length}:duration=first:normalize=0,alimiter=limit=0.92,atrim=0:60[aout]`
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
      "-t", "60",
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

  // Build smooth chained xfade filtergraph across all 7 chapters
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

  // 1. Promo Master (Full HD 1080p, smooth 30fps, clean yuv420p)
  runSync(
    FFMPEG,
    [
      "-y",
      ...inputs,
      "-filter_complex", filters.join(";"),
      "-map", "[vout]",
      "-map", `${audioIdx}:a:0`,
      "-t", "60",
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

  // 2. Web-Optimized MP4 for Landing Page
  const webScale = isMobile ? "540:960" : "1280:720";
  const webMaxRate = isMobile ? "480k" : "600k";
  const webBufSize = isMobile ? "960k" : "1200k";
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

  // 3. Visual QA Contact Sheet (12 evenly-spaced frames across 0s..59s)
  const tileScale = isMobile ? "270:480" : "480:270";
  runSync(
    FFMPEG,
    [
      "-y",
      "-i", promoOut,
      "-vf", `fps=1/5,scale=${tileScale}:flags=lanczos,tile=4x3:padding=8:margin=8:color=#323338`,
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

  console.log("[1/5] Generating royalty-free BGM & UI SFX audio...");
  const audioAssets = generateAllAudio(path.join(tmpDir, "audio"));
  const mixedAudioWav = path.join(tmpDir, "mixed-60s.wav");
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
    console.log(`[2/5] Starting local Next.js production server at ${baseUrl}...`);
    serverChild = startLocalServer(port);
    await waitForServer(baseUrl);
  } else {
    console.log(`[2/5] Using running server at ${baseUrl}...`);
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

    const fontMeta = await extractAppFonts(browser, baseUrl);
    const modes = args.only ? [args.only] : ["desktop", "mobile"];
    for (const mode of modes) {
      console.log(`\n[3/5] Capturing SMOOTH 30fps live /demo chapters (${mode.toUpperCase()})...`);
      const rawClips = await recordAllRealScenes(browser, baseUrl, mode, tmpDir);

      console.log(`[4/5] Rendering studio overlays & compositing (${mode.toUpperCase()})...`);
      const overlays = await renderChapterOverlays(browser, baseUrl, mode, tmpDir, fontMeta);

      const segmentInfos = [];
      for (const ch of CHAPTERS) {
        const compMp4 = path.join(tmpDir, `seg-${mode}-${ch.index}-${ch.id}.mp4`);
        compositeLiveChapter({
          rawClip: rawClips[ch.id],
          overlayPng: overlays[ch.id],
          mode,
          targetDuration: ch.clipDuration,
          outMp4: compMp4,
        });
        segmentInfos.push({ path: compMp4, duration: ch.clipDuration });
      }

      console.log(`[5/5] Crossfading & exporting 60s Promo Master + Web MP4 (${mode.toUpperCase()})...`);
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
