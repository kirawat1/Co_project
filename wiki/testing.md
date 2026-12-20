# การทดสอบและการสาธิต

## ทำอะไร

เทสต์อัตโนมัติ 3 ชั้น (backend Jest · frontend ฟังก์ชัน/หน้าเว็บจำลอง · e2e กับระบบจริง) และการสาธิตแบบกดให้ดูทีละขั้น (`node demo.js`)

## ทำงานอย่างไร

### รันทั้งหมด: `node run-tests.js`

[run-tests.js](../run-tests.js) — เมนูเลือกชุด หรือ `node run-tests.js 1 3` · `quick` (1–4) · `e2e` (5–10) · `all` · `--list`

| ชุด | อะไร | ใช้ฐานข้อมูล? |
|---|---|---|
| 1 | Backend Jest — API, สิทธิ์, กติกาทุก controller (~2,000 ข้อ) | ไม่ (mock Prisma) |
| 2 | TypeScript + lint | ไม่ |
| 3 | ฟังก์ชันล้วนฝั่งหน้าเว็บ (Playwright unit config) | ไม่ |
| 4 | หน้าเว็บ + API จำลอง | ไม่ |
| 5–10 | E2E: นักศึกษา · หนังสือ · ฝึกงาน/นิเทศ · เจ้าหน้าที่ · ความปลอดภัย · ช้า (ตั้งเวลา + กดทุกปุ่ม) | ใช่ (สร้างข้อมูลเองแล้วลบ) |

- เปิด backend ให้เองถ้ายังไม่เปิด · ไม่ยอมรัน e2e ถ้า `backend/.env` เป็น production
- เตือนไฟล์ spec ที่ยังไม่ได้อยู่ในชุดไหน — เพิ่ม spec ใหม่ต้องใส่ใน `UNIT_SPECS` / `MOCK_UI_SPECS` / ชุด e2e

### Backend (`backend/__tests__/`, Jest)

- mock Prisma: `jest.mock('../config/prismaClient', () => require('./__mocks__/prismaClient'))` · ตั้ง env ทดสอบที่ `setup.js`
- ตารางสิทธิ์ทุก route: `__tests__/routes/all.permissions.test.js` + `admin.permissions.test.js` — **เพิ่ม/ลบ route หรือ guard ต้องแก้ตารางนี้**
- รันไฟล์เดียว: `cd backend && npx jest __tests__/ชื่อไฟล์.test.js`

### Frontend (`Frontend/tests/`, Playwright)

- unit (`playwright.unit.config.ts`): เช่น `deadlines.spec.ts`, `letterLayout.spec.ts`, `bulkLetters.spec.ts`, `bangkokDate.spec.ts`
- หน้าเว็บ + API จำลอง: [mockApi.ts](../Frontend/tests/helpers/mockApi.ts) · กันปุ่มตกแต่งเอง `buttonStyles.spec.ts`
- e2e กับ backend + ฐานข้อมูลจริง: แต่ละไฟล์สร้าง "โลก" ข้อมูลของตัวเอง (`helpers/*World.ts` + [worldKit.ts](../Frontend/tests/helpers/worldKit.ts)) แล้วลบทิ้ง · token ทดสอบต้องมี `tv: 0`
- กติกาปุ่มต่อสถานะ: [workflow.e2e.spec.ts](../Frontend/tests/workflow.e2e.spec.ts) `ALLOW`

### จำลองรอบสหกิจ 100 คน: `node backend/scripts/dev/simulate_round.js`

- [simulate_round.js](../backend/scripts/dev/simulate_round.js) (ตัวรัน · ล้าง · สรุป) + [simulate_phases.js](../backend/scripts/dev/simulate_phases.js) `run` (12 ขั้น) — ใช้ API จริงทุกขั้น ล็อกอินจริง ไฟล์จริง ต่างจาก e2e ที่สร้างข้อมูลตรงลงฐานข้อมูล
- สร้าง: เจ้าหน้าที่ 2 (คนแรกแบบ create_user · คนที่ 2 ผ่าน API) · หลักสูตร SIMCS/SIMIT/SIMGIS/SIMAI · อาจารย์ประจำวิชา 4 + ที่ปรึกษา 12 · นักศึกษา 100 จากการนำเข้า Excel (รหัสผ่าน = รหัสนักศึกษา)
- แผนต่อคน (j = ลำดับในหลักสูตร 0–24) อยู่หัวไฟล์ phases — ทุกทาง: ส่งกลับแก้/ไม่ผ่าน/พักเกรด · T000 ส่งแก้ · ร่างรอลงนาม · หนังสือรวม/เดี่ยว · ส่งเอง/เจ้าหน้าที่ส่ง · ตีกลับใบตอบรับ · T002/T003 ตีกลับ · นิเทศเดี่ยว/รวม/ปฏิเสธ/อาจารย์ร่วมไม่ว่าง · จบนิเทศ · แบบประเมิน
- ผลที่ `backend/scripts/dev/sim-report.txt` (JSON) · ข้อมูลเก็บไว้เปิดดูในหน้าเว็บ (บัญชี `sim.*@kkumail.com`) · ลบ: `--cleanup` · ห้ามรันบนระบบจริง (เช็ก NODE_ENV + DATABASE_URL)
- ต้องเปิด backend ก่อน · ตั้ง `API_RATE_LIMIT_MAX` สูงขึ้น (เจ้าหน้าที่ยิง ~1,000 คำขอ/รอบ)
- รอบแรก 2026-11-24: 374 จุดผ่าน · API 2,350 ครั้ง ไม่มี 5xx · พบ 4 จุด (เหตุผลว่าง T000/ใบตอบรับ · ผู้ติดต่อของอาจารย์ประจำวิชา · หน้าแรกนักศึกษา 2 จุด)

### การสาธิต: `node demo.js`

- [demo.js](../demo.js) เปิดหน้าเมนู http://localhost:5199 (เปิด backend ให้ถ้ายังไม่เปิด) — เลือกชุด → Chrome เปิดขึ้นกดระบบให้ดู หยุดรอปุ่ม "ถัดไป ▶" ทุกขั้น
- 9 ชุด: ทั้งเส้นทาง 20 ขั้น (เลือก "เริ่มจากขั้นที่…" ได้ — `DEMO_FROM`) · รายงาน · เพิ่มหลักสูตร · ขยายเวลาและประกาศ · บันทึกการใช้งาน · ตีกลับ · งานค้าง · ออกหนังสือหลายฉบับ · นิเทศพร้อมกัน
- โค้ด: `Frontend/demo/` — [kit.ts](../Frontend/demo/kit.ts) (กล่องสาธิต เมาส์จำลอง ล็อกอินครั้งแรกต่อบัญชี เปิด PDF/Excel บนจอ) · [data.ts](../Frontend/demo/data.ts) (สร้าง/ล้างข้อมูล `demo.*` หลักสูตร `DEMO*` — `resetDemo` · กันรันซ้อน `.running.lock`) · `*.demo.ts` รายชุด
- จำลองกดมือทุกเส้นทาง [uisim.demo.ts](../Frontend/demo/uisim.demo.ts): `cd Frontend && DEMO_AUTO=1 DEMO_HEADLESS=1 npx playwright test --config=playwright.demo.config.ts uisim.demo.ts` (~10 นาที) — นักศึกษา 5 คนคนละเส้นทาง + ดับเบิลคลิก/ไม่ใส่เหตุผล/ไฟล์ปลอม/รีเฟรช/สองแท็บ/จอมือถือ · ผล `Frontend/test-results/uisim-report.json` · ไม่อยู่ใน run-tests.js (ใช้ข้อมูล demo.* ชุดเดียวกับการสาธิต ห้ามรันพร้อมกัน)
  - ต่างจาก simulate_round (ยิง API): จับบั๊กที่หน้าเว็บส่งข้อมูลไม่ครบ/ลำดับผิด ซึ่ง API ตรงจับไม่ได้ (2026-11-24 เจอ 7 จุด)
- ข้อมูลตัวอย่างสำหรับเปิดดู (ฐานว่างเท่านั้น): `npx prisma migrate reset --force --skip-seed` → `node scripts/dev/seed_demo.js` (18 คน) → `node scripts/dev/seed_more_statuses.js` (52 คน หลายแบบต่อสถานะ · `--cleanup`) → `node scripts/dev/simulate_round.js` (100 คน) · รหัสผ่านตัวอย่าง Demo@1234
  - บัญชีตัวอย่างใช้อีเมล `@example.*` — หน้าเข้าสู่ระบบรับเฉพาะตอน `npm run dev` ([loginpage.tsx](../Frontend/src/components/loginpage.tsx) `validateLogin`) · build จริงรับแค่อีเมลมหาวิทยาลัย
  - `seed_demo.js` ใส่ไฟล์ระบบตัวอย่าง (KRUT / PROJECT_DETAILS / ACCEPTANCE_FORM ใน `uploads/system`) — ไม่มีไฟล์เหล่านี้ ออกหนังสือ PDF ไม่ได้
- สาธิตเฉพาะเรื่อง 9 ชุดในเมนู (`demo.js` `DEMOS`) — เพิ่ม "นิเทศที่มีอาจารย์ร่วม" (`coteacher.demo.ts`) 2026-11-25 · ข้อมูลตัวอย่างในฐานทำให้คำค้นสั้นชนชื่อคนอื่นได้ (major.demo ค้น "วิไล" เจอ "วิไลวรรณ") — ค้นด้วยอีเมล/รหัส
- บัญชีสาธิต `demo.staff` / `demo.teacher` / `demo.s1`… `@kkumail.com` รหัส `demo1234`
- ตรวจสคริปต์สาธิตแบบไม่เปิดหน้าต่าง: `cd Frontend && DEMO_AUTO=1 DEMO_HEADLESS=1 npx playwright test --config=playwright.demo.config.ts` (+ `DEMO_SHOTS=<โฟลเดอร์>` เก็บภาพทุกจุดหยุด)

## ทำไมถึงเป็นแบบนี้

- e2e สร้างข้อมูลเองแล้วลบ: รันกับฐานข้อมูลเครื่องพัฒนาได้โดยไม่ทิ้งขยะ
- พิสูจน์ว่าเทสต์กันได้จริง: ถอยโค้ดที่แก้กลับแล้วรัน ต้องล้มที่เทสต์นั้น
- การสาธิตใช้ระบบจริง (ไม่ใช่วิดีโอ): อาจารย์ล็อกอินลองต่อได้ด้วยบัญชีสาธิต

## โค้ดที่เกี่ยวข้อง

- [run-tests.js](../run-tests.js) `SUITES` · [demo.js](../demo.js) `DEMOS`
- [playwright.demo.config.ts](../Frontend/playwright.demo.config.ts) · [playwright.config.ts](../Frontend/playwright.config.ts)

## ระวัง

- การสาธิตห้ามรันซ้อน และห้ามรันจากเบื้องหลังขณะผู้ใช้ใช้หน้าเมนู ([gotchas.md](gotchas.md))
- ข้อความปุ่ม/หัวข้อบนหน้าจอถูกใช้หาปุ่มในเทสต์และการสาธิต — เปลี่ยนแล้วรันทั้งสองอย่าง
- e2e ที่แตะค่าตั้งกลาง (SystemConfig) ต้องตั้งค่าทดสอบทับก่อนและคืนค่าหลังจบ
- ตรวจหน้าเว็บจำนวนมากติดกันจะชน rate limit — ตั้ง `API_RATE_LIMIT_MAX` สูงขึ้นในเครื่อง

ตรวจกับโค้ดล่าสุด: 2026-12-20 (commit 869bc76 + ทดลองติดตั้งตาม README บนโฟลเดอร์ใหม่)
