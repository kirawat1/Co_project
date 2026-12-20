#!/usr/bin/env node
// ตรวจวิกิกับโค้ด — node wiki/tools/check-wiki.js
//   ลิงก์ไฟล์/บรรทัดยังมีจริง · ชื่อฟังก์ชันที่กำกับลิงก์ยังอยู่ที่เดิม (±15 บรรทัด) · ลิงก์ไปหน้าวิกิมีไฟล์จริง
//   reference/ ตรงกับโค้ดล่าสุด · หน้าเนื้อหาตรวจกับโค้ดไม่เกิน 30 วัน
//   มีปัญหา → พิมพ์รายการ + exit 1 · ไม่มี → "วิกิตรงกับโค้ด"
const fs = require('fs');
const path = require('path');
const { render } = require('./gen-reference');

const NEAR = 15;
const EXEMPT_DATE = new Set(['index.md', 'log.md']);

function listPages(wikiDir) {
  return fs.readdirSync(wikiDir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.md'))
    .map((d) => d.name);
}

function checkLinks(page, text, wikiDir, problems) {
  for (const line of text.split(/\r?\n/)) {
    for (const m of line.matchAll(/\[[^\]]*\]\(([^)\s]+)\)(\s*`([\w$.]+)`)?/g)) {
      const href = m[1];
      const symbol = m[3] ? m[3].split('.').pop() : null;
      if (/^[a-z]+:/i.test(href) || href.startsWith('#')) continue; // ลิงก์ภายนอก / ในหน้าเดียวกัน
      const [file, hash] = href.split('#');
      const target = path.resolve(wikiDir, file);
      if (!href.startsWith('../')) {
        if (!fs.existsSync(target)) problems.push({ page, kind: 'missing-page', detail: `ไม่มีหน้า ${file}` });
        continue;
      }
      if (!fs.existsSync(target)) { problems.push({ page, kind: 'missing-file', detail: `ไม่มีไฟล์ ${file}` }); continue; }
      if (fs.statSync(target).isDirectory()) continue;
      const lines = fs.readFileSync(target, 'utf8').split(/\r?\n/);
      const want = hash && /^L\d+/.test(hash) ? Number(hash.slice(1).split('-')[0]) : null;
      if (want && want > lines.length) { problems.push({ page, kind: 'missing-line', detail: `${file} มี ${lines.length} บรรทัด แต่ลิงก์ชี้ L${want}` }); continue; }
      if (!symbol) continue;
      const re = new RegExp(`\\b${symbol.replace(/\$/g, '\\$')}\\b`);
      const hits = lines.map((l, i) => (re.test(l) ? i + 1 : 0)).filter(Boolean);
      if (!hits.length) { problems.push({ page, kind: 'symbol-missing', detail: `ไม่พบ ${symbol} ใน ${file}` }); continue; }
      if (want && !hits.some((h) => Math.abs(h - want) <= NEAR)) {
        problems.push({ page, kind: 'symbol-moved', detail: `${symbol} ใน ${file} ย้ายจาก L${want} ไปบรรทัด ${hits.join(', ')}` });
      }
    }
  }
}

function checkWiki(wikiDir, rootDir, { today = new Date().toISOString().slice(0, 10), maxAgeDays = 30 } = {}) {
  const problems = [];
  for (const page of listPages(wikiDir)) {
    const text = fs.readFileSync(path.join(wikiDir, page), 'utf8');
    checkLinks(page, text, wikiDir, problems);
    if (EXEMPT_DATE.has(page)) continue;
    const d = text.match(/ตรวจกับโค้ดล่าสุด:\s*(\d{4}-\d{2}-\d{2})/);
    if (!d) { problems.push({ page, kind: 'old-page', detail: 'ไม่มีบรรทัด "ตรวจกับโค้ดล่าสุด"' }); continue; }
    const age = (Date.parse(today) - Date.parse(d[1])) / 86_400_000;
    if (age > maxAgeDays) problems.push({ page, kind: 'old-page', detail: `ตรวจครั้งล่าสุด ${d[1]} (${Math.round(age)} วันก่อน)` });
  }
  const refDir = path.join(wikiDir, 'reference');
  for (const [name, body] of Object.entries(render(rootDir))) {
    const file = path.join(refDir, name);
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== body) {
      problems.push({ page: `reference/${name}`, kind: 'stale-reference', detail: 'ไม่ตรงกับโค้ดล่าสุด — รัน node wiki/tools/gen-reference.js' });
    }
  }
  return { problems };
}

module.exports = { checkWiki };

if (require.main === module) {
  const root = path.resolve(__dirname, '..', '..');
  const { problems } = checkWiki(path.join(root, 'wiki'), root);
  if (!problems.length) { console.log('วิกิตรงกับโค้ด'); process.exit(0); }
  for (const p of problems) console.log(`✗ [${p.kind}] ${p.page}: ${p.detail}`);
  console.log(`\nพบ ${problems.length} ปัญหา`);
  process.exit(1);
}
