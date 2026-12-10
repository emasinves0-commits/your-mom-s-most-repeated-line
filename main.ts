import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry is a single spoken line: it must reach the judges exactly as
// written here, so it lives in one constant and is never assembled at runtime.
const LINE =
  "Kain na. Kain na, anak — ubusin mo, even the tutong stuck to the kaldero, kayurin mo. Si Ate Lorna, kinayod niya, five-seven si Ate Lorna. Ikaw, four-eleven pa rin.";

// A malformed entry (extra lines, empty, or over the length budget) would be
// scored as a different submission, so fail loudly before anything is written.
// Each message names the exact defect, because "invalid entry" alone would
// leave whoever reads the runner log guessing which rule fired.
function validate(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error(
      "Entry must be exactly one line: found a newline or carriage-return character.",
    );
  }
  const length = [...line].length;
  if (length < 1 || length > 200) {
    throw new Error(
      `Entry must be 1-200 code points long; this one is ${length}.`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error(
      "Entry must contain visible text; whitespace alone would submit a blank entry.",
    );
  }
}

// The runner tells us where artifacts belong; /output is only the fallback
// for environments that set neither variable. Precedence matters: the
// per-run variable wins over the generic one, so a stale OUTPUT_DIR left in
// a shell cannot quietly redirect a judged run somewhere else.
function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
}

function main(): void {
  validate(LINE);
  const outputDir = resolveOutputDir();
  mkdirSync(outputDir, { recursive: true });
  const entryPath = join(outputDir, "entry.txt");
  writeFileSync(entryPath, LINE, "utf8");
  chmodSync(entryPath, 0o644);
}

main();
