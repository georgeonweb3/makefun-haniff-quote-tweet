// Quote-Tweet Haniff's Post (X Engagement) — make.fun entry (Node 22, stdlib only).
// The entry is the X post itself: POST.json names it, the house reads its counts via FxTwitter.
// This program copies POST.json to $MAKEFUN_OUTPUT_DIR/POST.json (fallback /output) with gate self-checks.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function checkPostJson(raw: string): void {
  const parsed = JSON.parse(raw) as { url?: string };
  if (!parsed.url) throw new Error("gate: POST.json has no url");
  if (parsed.url.includes("<")) throw new Error("gate: POST.json still holds the placeholder address");
  if (!/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(parsed.url)) {
    throw new Error(`gate: POST.json url is not an X post address: ${parsed.url}`);
  }
}

function main(): void {
  const src = join(BOT_DIR, "POST.json");
  checkPostJson(readFileSync(src, "utf8"));
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const dst = join(OUTPUT_DIR, "POST.json");
  copyFileSync(src, dst);
  const written = readFileSync(dst, "utf8");
  checkPostJson(written);
  if (written !== readFileSync(src, "utf8")) throw new Error("verify: POST.json mismatch");
}

main();
