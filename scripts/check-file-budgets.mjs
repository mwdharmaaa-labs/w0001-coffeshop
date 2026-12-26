import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const MAX_LINES = 150;
const SRC_DIR = path.join(process.cwd(), 'src');
const EXTENSIONS = new Set(['.ts', '.tsx', '.css']);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (EXTENSIONS.has(path.extname(entry.name)) && !entry.name.endsWith('.generated.ts')) {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  const files = (await walk(SRC_DIR)).sort();
  const violations = [];
  for (const file of files) {
    const content = await readFile(file, 'utf8');
    const lines = content.split('\n').length;
    if (lines > MAX_LINES) {
      violations.push({ file: path.relative(process.cwd(), file), lines });
    }
  }

  if (violations.length > 0) {
    console.error(`[x] ${violations.length} file(s) exceed ${MAX_LINES}-line soft cap:`);
    for (const item of violations) {
      console.error(`    - ${item.file}: ${item.lines} lines`);
    }
    process.exit(1);
  }

  console.log(`[OK] Line budget passed: all ${files.length} source files <= ${MAX_LINES} lines.`);
}

main().catch((error) => {
  console.error('[x] Line budget check failed:', error);
  process.exit(1);
});
