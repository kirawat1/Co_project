#!/usr/bin/env node
// สร้างตารางอ้างอิงของวิกิจากโค้ด — node wiki/tools/gen-reference.js
//   อ่าน backend/server.js (จุด mount) + backend/routes/*.js + backend/prisma/schema.prisma
//   เขียน wiki/reference/api-routes.md · db-schema.md · statuses.md (ผลเหมือนเดิมทุกครั้งถ้าโค้ดไม่เปลี่ยน)
const fs = require('fs');
const path = require('path');

const HEADER = '<!-- สร้างโดย wiki/tools/gen-reference.js — ห้ามแก้มือ รันสคริปต์ใหม่แทน -->\n';

/** อ่านอาร์กิวเมนต์ของการเรียกฟังก์ชัน เริ่มหลัง "(" จนวงเล็บปิดคู่ — แยกด้วย "," ระดับบนสุด (ข้ามสตริง/วงเล็บซ้อน) */
function readArgs(src, start) {
  const args = [];
  let depth = 0, cur = '', quote = null;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      cur += c;
      if (c === '\\') { cur += src[++i]; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; cur += c; continue; }
    if (c === '(' || c === '[' || c === '{') depth++;
    if (c === ')' || c === ']' || c === '}') {
      if (depth === 0) { if (cur.trim()) args.push(cur.trim()); return { args, end: i }; }
      depth--;
    }
    if (c === ',' && depth === 0) { args.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  return { args, end: src.length };
}

const unquote = (s) => s.replace(/^['"`]|['"`]$/g, '');
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');

/** จุด mount ใน server.js → [{ prefix, routeFile }] เฉพาะที่ชี้ไฟล์ใน routes/ */
function parseMounts(serverSrc) {
  const src = stripComments(serverSrc);
  const vars = {};
  for (const m of src.matchAll(/const\s+(\w+)\s*=\s*require\(\s*['"]\.\/(routes\/[\w-]+)['"]\s*\)/g)) vars[m[1]] = `${m[2]}.js`;
  const out = [];
  for (const m of src.matchAll(/app\.use\(/g)) {
    const { args } = readArgs(src, m.index + m[0].length);
    if (args.length < 2 || !/^['"]/.test(args[0])) continue;
    const prefix = unquote(args[0]);
    const target = args[args.length - 1];
    const inline = target.match(/^require\(\s*['"]\.\/(routes\/[\w-]+)['"]\s*\)$/);
    const routeFile = inline ? `${inline[1]}.js` : vars[target];
    if (routeFile) out.push({ prefix, routeFile });
  }
  return out;
}

/** route ในไฟล์ router → [{ method, path, middlewares, handler }] */
function parseRoutes(routeSrc) {
  const src = stripComments(routeSrc);
  const out = [];
  for (const m of src.matchAll(/router\.(get|post|put|patch|delete)\(/g)) {
    const { args } = readArgs(src, m.index + m[0].length);
    if (!args.length || !/^['"`]/.test(args[0])) continue;
    const rest = args.slice(1);
    const last = rest.pop() || '';
    const handler = /=>|^function\b|^async\b/.test(last) ? '(inline)' : last.replace(/\s+/g, ' ');
    out.push({ method: m[1].toUpperCase(), path: unquote(args[0]), middlewares: rest.map((x) => x.replace(/\s+/g, ' ')), handler });
  }
  return out;
}

/** schema.prisma → { models, enums } พร้อม comment ท้ายบรรทัด */
function parseSchema(prismaSrc) {
  const models = [], enums = [];
  for (const m of prismaSrc.matchAll(/^(model|enum)\s+(\w+)\s*\{([\s\S]*?)^\}/gm)) {
    const lines = m[3].split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('//') && !l.startsWith('@@'));
    const split = (l) => { const i = l.indexOf('//'); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 2).trim()]; };
    if (m[1] === 'enum') {
      enums.push({ name: m[2], values: lines.map((l) => { const [v, comment] = split(l); return { name: v, comment }; }) });
    } else {
      models.push({ name: m[2], fields: lines.map((l) => {
        const [body, comment] = split(l);
        const [name, type, ...attrs] = body.split(/\s+/);
        return { name, type, attrs: attrs.join(' '), comment };
      }) });
    }
  }
  return { models, enums };
}

const joinPath = (prefix, p) => (p === '/' ? prefix : `${prefix}${p}`).replace(/\/+/g, '/');
const cell = (s) => String(s || '').replace(/\|/g, '\\|');

function render(rootDir) {
  const backend = path.join(rootDir, 'backend');
  const mounts = parseMounts(fs.readFileSync(path.join(backend, 'server.js'), 'utf8'));
  const rows = [];
  for (const { prefix, routeFile } of mounts) {
    const file = path.join(backend, routeFile);
    if (!fs.existsSync(file)) continue;
    for (const r of parseRoutes(fs.readFileSync(file, 'utf8'))) {
      rows.push(`| ${r.method} | \`${joinPath(prefix, r.path)}\` | ${cell(r.middlewares.join(' · '))} | ${cell(r.handler)} | ${routeFile} |`);
    }
  }
  const routesFiles = [...new Set(mounts.map((m) => m.routeFile))];
  const api = `${HEADER}# API ทั้งหมด\n\n${rows.length} endpoint จาก ${routesFiles.length} ไฟล์ route · เรียงตามลำดับ mount ใน server.js (ลำดับนี้มีผล: /api/coop/* ถูกจับก่อน /api/*)\n\n`
    + `| Method | Path | Middleware | Controller | ไฟล์ |\n|---|---|---|---|---|\n${rows.join('\n')}\n`;

  const schema = parseSchema(fs.readFileSync(path.join(backend, 'prisma', 'schema.prisma'), 'utf8'));
  const db = `${HEADER}# ตารางในฐานข้อมูล\n\n${schema.models.length} ตาราง จาก backend/prisma/schema.prisma\n\n`
    + schema.models.map((md) => `## ${md.name}\n\n| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |\n|---|---|---|---|\n`
      + md.fields.map((f) => `| ${f.name} | ${cell(f.type)} | ${cell(f.attrs)} | ${cell(f.comment)} |`).join('\n')).join('\n\n') + '\n';

  const st = `${HEADER}# สถานะและค่าคงที่ (enum)\n\n${schema.enums.length} enum จาก backend/prisma/schema.prisma\n\n`
    + schema.enums.map((e) => `## ${e.name}\n\n| ค่า | คำอธิบาย |\n|---|---|\n` + e.values.map((v) => `| ${v.name} | ${cell(v.comment)} |`).join('\n')).join('\n\n') + '\n';

  return { 'api-routes.md': api, 'db-schema.md': db, 'statuses.md': st };
}

module.exports = { parseMounts, parseRoutes, parseSchema, render, readArgs };

if (require.main === module) {
  const root = path.resolve(__dirname, '..', '..');
  const outDir = path.join(root, 'wiki', 'reference');
  fs.mkdirSync(outDir, { recursive: true });
  for (const [name, body] of Object.entries(render(root))) fs.writeFileSync(path.join(outDir, name), body);
  console.log(`เขียน wiki/reference/ แล้ว: ${Object.keys(render(root)).join(', ')}`);
}
