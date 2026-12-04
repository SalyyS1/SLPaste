import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const namespaces = [
  "common",
  "commands",
  "clipboard",
  "onboarding",
  "preferences",
  "preview",
  "update",
];

function flatten(obj, prefix = "", out = new Map()) {
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      flatten(v, full, out);
    } else {
      out.set(full, String(v));
    }
  }
  return out;
}

function placeholders(str) {
  return [...str.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g)]
    .map((m) => m[1])
    .sort()
    .join(",");
}

let failed = false;
let totalKeys = 0;

for (const ns of namespaces) {
  const enObj = JSON.parse(
    readFileSync(path.join(root, "src", "locales", "en-US", `${ns}.json`), "utf8"),
  );
  const viObj = JSON.parse(
    readFileSync(path.join(root, "src", "locales", "vi-VN", `${ns}.json`), "utf8"),
  );
  const enMap = flatten(enObj);
  const viMap = flatten(viObj);
  totalKeys += enMap.size;

  for (const [k, enVal] of enMap) {
    if (!viMap.has(k)) {
      console.error(`[MISSING vi-VN] ${ns}: ${k}`);
      failed = true;
      continue;
    }
    const viVal = viMap.get(k);
    if (placeholders(enVal) !== placeholders(viVal)) {
      console.error(
        `[PLACEHOLDER MISMATCH] ${ns}: ${k} (en=${placeholders(enVal)} vs vi=${placeholders(viVal)})`,
      );
      failed = true;
    }
  }
  for (const k of viMap.keys()) {
    if (!enMap.has(k)) {
      console.error(`[EXTRA vi-VN] ${ns}: ${k}`);
      failed = true;
    }
  }
}

for (const lang of ["vi-VN", "en-US", "zh-CN"]) {
  const pref = JSON.parse(
    readFileSync(path.join(root, "src", "locales", lang, "preferences.json"), "utf8"),
  );
  const opts = pref?.schema?.settings?.appearance?.language?.options || {};
  if (!opts["vi-VN"] || !opts["en-US"] || !opts["zh-CN"]) {
    console.error(`[MISSING LANG OPTION] ${lang}:`, opts);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log(`Verified ${totalKeys} i18n keys across ${namespaces.length} namespaces with 100% en-US / vi-VN parity.`);
