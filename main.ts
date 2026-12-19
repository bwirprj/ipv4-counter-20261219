import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const files = readdirSync(inputDir).filter((name) => name.endsWith('.in'));
const inputName = files[0] ?? readdirSync(inputDir)[0];
const buf = readFileSync(join(inputDir, inputName));
const len = buf.length;

let cap = 1 << 19;
let mask = cap - 1;
let table = new Uint32Array(cap);
let tableCount = 0;
let count = 0;
let hasZero = 0;

function rehash(): void {
  const old = table;
  cap <<= 1;
  mask = cap - 1;
  table = new Uint32Array(cap);
  for (let j = 0; j < old.length; j++) {
    const val = old[j];
    if (val === 0) continue;
    let h = Math.imul(val ^ (val >>> 16), 0x45d9f3b) >>> 0;
    h = (h ^ (h >>> 16)) & mask;
    while (table[h] !== 0) h = (h + 1) & mask;
    table[h] = val;
  }
}

function countDistinct(): number {
  let i = 0;
  let ch = 0;
  while (i < len) {
    if (buf[i] === 10) {
      i++;
      continue;
    }
    let a = buf[i++] - 48;
    while (i < len && (ch = buf[i]) >= 48) {
      a = a * 10 + ch - 48;
      i++;
    }
    i++;
    let b = buf[i++] - 48;
    while (i < len && (ch = buf[i]) >= 48) {
      b = b * 10 + ch - 48;
      i++;
    }
    i++;
    let c = buf[i++] - 48;
    while (i < len && (ch = buf[i]) >= 48) {
      c = c * 10 + ch - 48;
      i++;
    }
    i++;
    let d = buf[i++] - 48;
    while (i < len && (ch = buf[i]) >= 48) {
      d = d * 10 + ch - 48;
      i++;
    }
    if (i < len && buf[i] === 10) i++;

    const ip = ((a << 24) | (b << 16) | (c << 8) | d) >>> 0;
    if (ip === 0) {
      if (hasZero === 0) {
        hasZero = 1;
        count++;
      }
      continue;
    }
    let h = Math.imul(ip ^ (ip >>> 16), 0x45d9f3b) >>> 0;
    h = (h ^ (h >>> 16)) & mask;
    while (true) {
      const cur = table[h];
      if (cur === 0) {
        table[h] = ip;
        tableCount++;
        count++;
        if (tableCount >= (cap >>> 1)) rehash();
        break;
      }
      if (cur === ip) break;
      h = (h + 1) & mask;
    }
  }
  return count;
}

const ans = countDistinct();
mkdirSync(outputDir, { recursive: true });
const outName = inputName.endsWith('.in') ? `${inputName.slice(0, -3)}.out` : `${inputName}.out`;
writeFileSync(join(outputDir, outName), `${ans}\n`);
