// Sort TSV rows by column two, numeric-aware: digit runs by value
// (leading zeros equal), other characters by code, stable for equal keys.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const input = process.env.MAKEFUN_INPUT_DIR || "/input";
const output = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const file = readdirSync(input).find((name) => name.endsWith(".in"))!;
const rows = readFileSync(input + "/" + file, "utf8").split("\n");
rows.pop(); // last LF ends the last row; nothing follows it

const digit = (ch: string) => ch >= "0" && ch <= "9";

// Compare two keys part by part; a part is a digit run or one character.
function compare(a: string, b: string): number {
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (digit(a[i]) && digit(b[j])) {
      while (a[i] === "0") i++; // leading zeros do not change the value
      while (b[j] === "0") j++;
      let diff = 0;
      while (digit(a[i]) && digit(b[j])) {
        if (!diff) diff = a.charCodeAt(i) - b.charCodeAt(j);
        i++; j++;
      }
      if (digit(a[i])) return 1; // longer run of significant digits wins
      if (digit(b[j])) return -1;
      if (diff) return diff;
    } else {
      const diff = a.charCodeAt(i) - b.charCodeAt(j);
      if (diff) return diff;
      i++; j++;
    }
  }
  return (i < a.length ? 1 : 0) - (j < b.length ? 1 : 0);
}

// Decorate with the second field once; sort is stable, so equal keys
// keep their input order.
const keyed = rows.map((row) => ({ row, key: row.split("\t")[1] }));
keyed.sort((x, y) => compare(x.key, y.key));

mkdirSync(output, { recursive: true });
writeFileSync(output + "/" + file.slice(0, -3) + ".out",
  keyed.map((entry) => entry.row).join("\n") + "\n");
