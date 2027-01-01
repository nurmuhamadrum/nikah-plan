/**
 * NikahPlan - Semantic Version Bumper
 *
 * Usage:
 *   node scripts/bump-version.mjs patch [--dry-run]
 *   node scripts/bump-version.mjs minor [--dry-run]
 *   node scripts/bump-version.mjs major [--dry-run]
 *   node scripts/bump-version.mjs --from-commit "feat: add new module" [--dry-run]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pkgPath = path.resolve(__dirname, "..", "package.json");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");

function detectBumpFromCommit(msg) {
  const normalized = (msg || "").trim();
  if (!normalized) return null;
  if (/BREAKING CHANGE/i.test(normalized) || /^[a-z]+(\([^)]+\))?!:/.test(normalized)) {
    return "major";
  }
  if (/^feat(\([^)]+\))?:/i.test(normalized)) {
    return "minor";
  }
  if (/^(fix|perf|style|refactor)(\([^)]+\))?:/i.test(normalized)) {
    return "patch";
  }
  return null;
}

let bumpType = null;
const fromCommitIdx = args.indexOf("--from-commit");
if (fromCommitIdx !== -1) {
  bumpType = detectBumpFromCommit(args[fromCommitIdx + 1] ?? "");
  if (!bumpType) {
    console.log("No version bump needed for commit message.");
    process.exit(0);
  }
} else {
  bumpType = args.find((a) => ["patch", "minor", "major"].includes(a)) ?? null;
}

if (!bumpType) {
  console.error(
    "Usage: node scripts/bump-version.mjs <patch|minor|major> [--dry-run]"
  );
  process.exit(1);
}

const rawPkg = fs.readFileSync(pkgPath, "utf-8");
const pkg = JSON.parse(rawPkg);
const current = String(pkg.version || "1.0.0");
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(current);

if (!match) {
  console.error(`Invalid semver version in package.json: "${current}"`);
  process.exit(1);
}

let [, major, minor, patch] = match.map(Number);

if (bumpType === "major") {
  major += 1;
  minor = 0;
  patch = 0;
} else if (bumpType === "minor") {
  minor += 1;
  patch = 0;
} else {
  patch += 1;
}

const nextVersion = `${major}.${minor}.${patch}`;

if (dryRun) {
  console.log(`[dry-run] v${current} -> v${nextVersion} (${bumpType})`);
  process.exit(0);
}

const updatedPkg = rawPkg.replace(
  /"version"\s*:\s*"[^"]+"/,
  `"version": "${nextVersion}"`
);

fs.writeFileSync(pkgPath, updatedPkg, "utf-8");
console.log(`Updated NikahPlan version: v${current} -> v${nextVersion} (${bumpType})`);
