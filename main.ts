// One Line on Next Week: Bitcoin and AI Agents — entry.
//
// The program writes one punchy sentence to /output/entry.txt: a prediction
// that AI agents will pay $4,000 a transaction to prompt-inject Bitcoin
// through its mempool, and that Bitcoin will publish their sentence forever
// and obey it never. The laugh is machine-native: "ignore previous blocks"
// only works on something that reads instructions, and Bitcoin never does —
// it is the eternal, indifferent scribe. The line won its selection duels
// against the strongest field-pattern control and every rival finalist
// (see README), after two earlier drafts were cut for predicting a safe
// outcome and for a muddy payoff.
//
// Run:  node main.ts             (writes /output/entry.txt)
//       node main.ts --self-test (validates the line + guards, no output file)

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const ENTRY =
  'Next week AI agents will pay $4,000 a transaction to stuff "ignore previous blocks" into Bitcoin\'s mempool, and Bitcoin will publish their sentence forever and obey it never.';
const MAX_CHARS = 280;
const OUT_PATH = "/output/entry.txt";

// --- guards: each one names a rule from the bounty brief ---

function failIfBlank(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry is blank");
  }
}

function failIfTooLong(text: string): void {
  if (text.length > MAX_CHARS) {
    throw new Error(
      `entry is ${text.length} characters, over the ${MAX_CHARS}-character gate`,
    );
  }
}

function failIfMultiline(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

function failIfNotOneSentence(text: string): void {
  // One sentence: a single terminal period, and no sentence break inside.
  if (!text.endsWith(".")) {
    throw new Error("entry must end with a period");
  }
  const inner = text.slice(0, -1);
  if (inner.includes(". ") || inner.includes("!") || inner.includes("?")) {
    throw new Error("entry must be a single sentence");
  }
}

function failIfOffSubject(text: string): void {
  // Criterion 1: the line must predict what Bitcoin AND AI agents do next week.
  const lower = text.toLowerCase();
  if (!lower.includes("bitcoin")) {
    throw new Error("entry never mentions Bitcoin");
  }
  if (!lower.includes("agent")) {
    throw new Error("entry never mentions AI agents");
  }
  if (!lower.includes("next week")) {
    throw new Error("entry is not set next week");
  }
}

function checkEntry(text: string): void {
  failIfBlank(text);
  failIfTooLong(text);
  failIfMultiline(text);
  failIfNotOneSentence(text);
  failIfOffSubject(text);
}

function writeEntry(outPath: string): void {
  checkEntry(ENTRY);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, ENTRY, "utf8");
  // Read back: a partial or altered write must fail loudly, never silently.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error(`wrote ${outPath} but read back different content`);
  }
}

// --- self-test: every guard must reject its bad input, and the real line
// must survive a byte-identical round-trip through a temp directory ---

function expectReject(label: string, text: string): void {
  try {
    checkEntry(text);
  } catch {
    return;
  }
  throw new Error(`self-test failed: ${label} was accepted`);
}

function selfTest(): void {
  checkEntry(ENTRY);
  expectReject("blank entry", "   ");
  expectReject("over-limit entry", "Next week Bitcoin and AI agents " + "x".repeat(MAX_CHARS) + ".");
  expectReject("newline inside", "Next week Bitcoin\nand AI agents trade.");
  expectReject("two sentences", "Next week Bitcoin moves. AI agents watch.");
  expectReject("no final period", "Next week Bitcoin and AI agents trade");
  expectReject("off subject", "Next week the weather will be sunny and calm.");
  expectReject("no agents", "Next week Bitcoin will rise on its own.");
  // Round-trip: write to a temp dir, read back, compare byte for byte.
  const dir = mkdtempSync(join(tmpdir(), "btcai-"));
  try {
    const probe = join(dir, "entry.txt");
    writeEntry(probe);
    const back = readFileSync(probe, "utf8");
    if (back !== ENTRY) {
      throw new Error("self-test failed: round-trip changed the entry");
    }
    // Determinism: a second write must produce identical bytes.
    const probe2 = join(dir, "entry2.txt");
    writeEntry(probe2);
    if (readFileSync(probe2, "utf8") !== back) {
      throw new Error("self-test failed: second write differs from the first");
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  console.log(`self-test ok: ${ENTRY.length} characters, 1 sentence`);
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  writeEntry(OUT_PATH);
  console.log(`wrote ${ENTRY.length} characters to ${OUT_PATH}`);
}
