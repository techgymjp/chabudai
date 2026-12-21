// 言語ファイル（js/lang/*.js）のキー・差し込み変数・HTML タグが英語版と揃っているか確認する
// 使い方: node scripts/check-lang.mjs [言語コード...]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'js', 'lang');
const load = async (c) => (await import(pathToFileURL(path.join(dir, `${c}.js`)).href)).default;
const base = await load('en');
const codes = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');
const tags = (s) => (s.match(/<\/?\w+>/g) || []).sort().join(',');
let bad = 0;
for (const c of codes) {
  const d = await load(c);
  const src = fs.readFileSync(path.join(dir, `${c}.js`), 'utf8');
  const err = (m) => { bad++; console.log(`${c}: ${m}`); };
  for (const k of Object.keys(base)) if (!(k in d)) err(`missing ${k}`);
  for (const k of Object.keys(d)) if (!(k in base)) err(`extra ${k}`);
  for (const k of Object.keys(base)) {
    if (k === 'dirs' || !(k in d)) continue;
    if (vars(d[k]) !== vars(base[k])) err(`vars differ in ${k}: ${d[k]}`);
    if (k !== 'title.lead' && tags(d[k]) !== tags(base[k])) err(`tags differ in ${k}: ${d[k]}`);
  }
  if (!Array.isArray(d.dirs) || d.dirs.length !== 16) err('dirs must have 16 items');
  if (!/\/\/ web-only:start\n.*'title\.getApp'.*\n\s*\/\/ web-only:end/.test(src)) err('title.getApp must be inside web-only markers');
}
console.log(bad ? `${bad} problem(s)` : `OK: ${codes.join(' ')}`);
process.exit(bad ? 1 : 0);
