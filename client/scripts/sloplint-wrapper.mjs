#!/usr/bin/env node
/**
 * Wrapper chạy `sloplint` (Hallmark's mechanical gate checker) lên toàn bộ
 * CSS/HTML của client. Tìm script sloplint trong skill vuhso-hallmark ở các
 * đường dẫn quen thuộc, hoặc biến môi trường HALLMARK_SLOPLINT trỏ trực tiếp.
 *
 * Usage: npm run lint:styles [-- <extra args>]
 */
import { existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const clientDir = dirname(dirname(fileURLToPath(import.meta.url)));

const candidates = [
  process.env.HALLMARK_SLOPLINT,
  join(process.env.USERPROFILE || '', '.config', 'opencode', 'skills', 'vuhso-hallmark', 'scripts', 'sloplint.mjs'),
  join(process.env.HOME || '', '.config', 'opencode', 'skills', 'vuhso-hallmark', 'scripts', 'sloplint.mjs'),
];

const sloplint = candidates.find((p) => p && existsSync(resolve(p)));

if (!sloplint) {
  console.error('sloplint không tìm thấy trong các đường dẫn Hallmark. Bỏ qua (cài vuhso-hallmark để chạy).');
  process.exit(0);
}

const extra = process.argv.slice(2);
const result = spawnSync(process.execPath, [sloplint, ...extra], {
  cwd: clientDir,
  stdio: 'inherit',
  shell: false,
});
process.exit(result.status ?? 0);
