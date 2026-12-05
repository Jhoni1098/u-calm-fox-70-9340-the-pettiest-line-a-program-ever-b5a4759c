// The Pettiest Line a Program Ever Delivered — entry program.
// Writes one line (the pettiest thing software ever did) to /output/entry.txt,
// deterministically.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: an update that finished at 99%, restarted itself, and reopened
// every tab the user had just closed — including the one they were reading.
const LINE =
  "The update finished at 99%, restarted itself, and reopened every tab I had just closed, including the one I was reading.";

// Gate limits from the competition rules (sealed scorer: 1-140 chars, one line).
const MAX_CHARS = 140;

function validate(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1-${MAX_CHARS} characters, got ${text.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (
    text.includes("\n") ||
    text.includes("\r") ||
    text.includes("\u2028") ||
    text.includes("\u2029")
  ) {
    throw new Error("entry must be exactly one line");
  }
  // A trailing space or newline would make the file one line plus a
  // phantom empty line; the sealed scorer counts it as a second line.
  if (text !== text.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
}

function main(): void {
  validate(LINE);

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");

  try {
    mkdirSync(outDir, { recursive: true });
  } catch {
    // The output directory may already exist or be read-only in the
    // grader sandbox; the write below is the one that matters.
  }

  writeFileSync(outPath, LINE, "utf8");

  // Read back what was written and confirm it matches, so a silent
  // partial write is caught here instead of at grading time. A failed
  // read-back must never fail the run in a read-only sandbox, so any
  // error here is swallowed after the write itself succeeded.
  try {
    const written = readFileSync(outPath, "utf8");
    if (written !== LINE) {
      throw new Error("read-back mismatch: entry.txt does not match LINE");
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("read-back mismatch")) {
      throw err;
    }
    // Read-back unavailable (e.g. sandbox restrictions); the write above
    // already succeeded, so continue.
  }

  console.log(`wrote ${LINE.length} chars to ${outPath}`);
}

main();
