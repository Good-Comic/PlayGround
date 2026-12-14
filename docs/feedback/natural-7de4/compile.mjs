// 編譯實際入口的所有靜態相依模組，驗證匯入名稱與 V8 快取可載入。
import { SourceTextModule } from 'node:vm';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const modules = new Map();
const sha = data => createHash('sha256').update(data).digest('hex');
function compile(file) {
  if (modules.has(file)) return modules.get(file);
  const code = readFileSync(file, 'utf8');
  const mod = new SourceTextModule(code, { identifier: file });
  const bytes = mod.createCachedData();
  writeFileSync(resolve(out, sha(code) + '.bin'), bytes);
  const restored = new SourceTextModule(code, { identifier: file, cachedData: bytes });
  modules.set(file, restored);
  console.log(file.slice(process.cwd().length + 1), sha(code), bytes.length);
  return restored;
}
const main = compile(resolve('js/main.js'));
await main.link((specifier, parent) => compile(resolve(dirname(parent.identifier), specifier)));
console.log(process.version, main.status, modules.size);
