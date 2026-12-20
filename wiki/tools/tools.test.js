// เทสต์สคริปต์ของวิกิ — node --test wiki/tools/tools.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { parseMounts, parseRoutes, parseSchema, render } = require('./gen-reference');

const FIX = path.join(__dirname, 'fixtures');
const read = (p) => fs.readFileSync(path.join(FIX, p), 'utf8');

test('parseMounts: router เดียว mount สองที่ → ได้ทั้งสอง prefix · require ในบรรทัด app.use ก็อ่านได้ · middleware ที่ไม่ใช่ router ไม่นับ', () => {
  const m = parseMounts(read('backend/server.js'));
  assert.deepEqual(m, [
    { prefix: '/api/teacher', routeFile: 'routes/teacherRoutes.js' },
    { prefix: '/api/teachers', routeFile: 'routes/teacherRoutes.js' },
    { prefix: '/api/feedback', routeFile: 'routes/feedbackRoutes.js' },
  ]);
});

test('parseRoutes: route เขียนหลายบรรทัด → method/path/middleware/handler ครบ', () => {
  const r = parseRoutes(read('backend/routes/teacherRoutes.js'));
  assert.deepEqual(r[1], { method: 'POST', path: '/x', middlewares: ['verifyToken', "verifyRole('staff')"], handler: 'ctrl.fn' });
  assert.equal(r[0].handler, 'ctrl.getMe');
});

test('parseRoutes: handler เป็นฟังก์ชันในบรรทัด → handler = "(inline)" และไม่พังที่วงเล็บซ้อน', () => {
  const r = parseRoutes(read('backend/routes/feedbackRoutes.js'));
  assert.deepEqual(r, [{ method: 'POST', path: '/', middlewares: ['verifyToken', "upload.single('file')"], handler: '(inline)' }]);
});

test('parseSchema: enum และ field พร้อมคำอธิบายภาษาไทย', () => {
  const s = parseSchema(read('backend/prisma/schema.prisma'));
  assert.deepEqual(s.enums[0], { name: 'CoopStatus', values: [{ name: 'NOT_SUBMITTED', comment: 'ยังไม่ยื่น' }, { name: 'APPLYING', comment: 'ยื่นคำร้องแล้ว' }] });
  const f = s.models[0].fields.find((x) => x.name === 'studentId');
  assert.deepEqual(f, { name: 'studentId', type: 'String', attrs: '@unique', comment: 'รหัสนักศึกษา' });
});

test('render: api-routes มีแถวของทั้ง /api/teacher และ /api/teachers · ผลเหมือนเดิมทุกครั้ง', () => {
  const a = render(FIX), b = render(FIX);
  assert.match(a['api-routes.md'], /\| POST \| `\/api\/teacher\/x` \|/);
  assert.match(a['api-routes.md'], /\| POST \| `\/api\/teachers\/x` \|/);
  assert.match(a['api-routes.md'], /\| POST \| `\/api\/feedback` \|/);
  assert.match(a['statuses.md'], /APPLYING.*ยื่นคำร้องแล้ว/);
  assert.deepEqual(a, b);
});

// ── check-wiki ──
const { checkWiki } = require('./check-wiki');
const prep = (name, freshRef) => {
  const dir = path.join(FIX, name);
  // reference ของ wiki-ok ตรงกับ render ล่าสุดเสมอ · ของ wiki-bad ถูกแก้ให้ล้าสมัย
  for (const [f, body] of Object.entries(render(FIX))) fs.writeFileSync(path.join(dir, 'reference', f), freshRef ? body : body + '\n| เก่า |\n');
  return dir;
};
const kinds = (r) => [...new Set(r.problems.map((p) => p.kind))].sort(); // ชนิดที่จับได้ (reference เสีย 3 ไฟล์ = 3 รายการชนิดเดียวกัน)

test('checkWiki: วิกิที่ถูกต้อง → ไม่มีปัญหา', () => {
  const r = checkWiki(prep('wiki-ok', true), FIX, { today: '2026-11-22' });
  assert.deepEqual(r.problems, []);
});

test('checkWiki: จับไฟล์หาย · บรรทัดเกิน · ฟังก์ชันย้าย · ฟังก์ชันไม่มี · หน้าวิกิไม่มี · reference ล้าสมัย · หน้าเก่าเกิน 30 วัน', () => {
  const r = checkWiki(prep('wiki-bad', false), FIX, { today: '2026-11-22' });
  assert.deepEqual(kinds(r), ['missing-file', 'missing-line', 'missing-page', 'old-page', 'stale-reference', 'symbol-missing', 'symbol-moved'].sort());
  assert.match(r.problems.find((p) => p.kind === 'symbol-moved').detail, /40/);
  assert.equal(r.problems.find((p) => p.kind === 'missing-file').page, 'page.md');
});
