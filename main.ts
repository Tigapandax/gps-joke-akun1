import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// The GPS Has No Idea Where You Are: one spoken GPS line to a lost driver,
// 1-200 chars, calm navigation register, no stale "recalculating" gag.
const ENTRY =
  "You are about 10 minutes from your destination, give or take the destination itself, but the 10 minutes are very solid.";
const MAX = 200;
const NAV_CUE = /(turn|continue|proceed|arriv|destination|route|miles?|feet|head|exit|u-turn)/i;

function validate(s: string): void {
  if (!s.trim()) throw new Error("entry must not be blank");
  if ([...s].length > MAX) throw new Error(`entry too long: ${[...s].length} > ${MAX}`);
  if (s.includes("\n")) throw new Error("entry must be one line");
  if (/recalculat/i.test(s)) throw new Error("stale recalculating gag is banned");
  if (!NAV_CUE.test(s)) throw new Error("entry must sound like a GPS line");
  if (!/[.!?]$/.test(s)) throw new Error("entry must end as one spoken line");
}

function selfTest(): void {
  const bad = [
    "",
    "   ",
    "x".repeat(MAX + 1),
    "Turn left.\nTurn right.",
    "Recalculating your route now.",
    "Hello, I am a person reading a map.",
    "You are 10 minutes from your destination",
  ];
  for (const b of bad) {
    let threw = false;
    try {
      validate(b);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`self-test failed: invalid entry accepted: ${JSON.stringify(b)}`);
  }
  validate(ENTRY);
}

selfTest();
const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(dir, { recursive: true });
const path = join(dir, "entry.txt");
writeFileSync(path, ENTRY, "utf8");
const back = readFileSync(path, "utf8");
if (back !== ENTRY) throw new Error("read-back mismatch");
console.log(ENTRY);
console.log(`chars=${[...ENTRY].length} bytes=${Buffer.byteLength(ENTRY, "utf8")}`);
