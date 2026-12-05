import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";

const ENTRY_TEXT =
  "Next week AI agents will burn $4.2 million in Bitcoin fees to move the price eleven dollars, then announce the eleven dollars as their strategy.";

function emitEntry(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, ENTRY_TEXT);
}

emitEntry();
