# เรื่องที่พลาดง่าย

## ทำอะไร

รวมจุดที่เคยพังหรือเข้าใจผิดบ่อย — อ่านก่อนแก้โค้ดส่วนที่เกี่ยวข้อง แต่ละข้อบอกอาการ สาเหตุ และวิธีที่ถูก

## ทำงานอย่างไร

### Backend / API

- **ลำดับ route**: Express ตรวจ router ตามลำดับ `app.use` — `/api/coop` mount ก่อน `/api` ([server.js](../backend/server.js#L93)) · path ที่ coopRoutes ไม่มีจะไหลต่อไป router ถัดไปตามปกติ (ไม่ใช่ 404) แต่ถ้า path ซ้ำกันสองไฟล์ ตัวใน `coopRoutes.js` ชนะ ตัวใน `supervisionRoutes.js` ไม่ถูกเรียก · route แบบพารามิเตอร์ (`/:id`) ใน coopRoutes จะจับ path ที่ตั้งใจให้ไปไฟล์อื่นด้วย · ข้อตกลง: route `/api/coop/*` ทั้งหมด รวมนัดนิเทศฝั่งนักศึกษา (`/api/coop/supervision/*`) อยู่ใน `coopRoutes.js` ที่เดียว
- **`/api/teacher` กับ `/api/teachers`** ใช้ router ตัวเดียวกัน — แก้ที่ teacherRoutes มีผลทั้งสอง path
- **`/api/students` แบ่งหน้า**: คืน `{ data: [...], meta: { total, page, limit, totalPages } }` — ฝั่งหน้าเว็บต้อง `Array.isArray(d) ? d : (d?.data ?? [])`
- **`proposedDates`** ของนัดนิเทศเก็บเป็น JSON string — ต้อง `JSON.parse()` ก่อนใช้ (รูปแบบ `"YYYY-MM-DD|HH:MM-HH:MM|ONSITE"`)
- **ปฏิทินนิเทศ** ต้องกรองเฉพาะ `DATE_CONFIRMED | LETTER_UPLOADED | COMPLETED`
- **role ตัวเล็กเสมอ** ในฐานข้อมูล (`student`/`teacher`/`staff`) — `verifyRole` ไม่สนตัวพิมพ์ แต่เทียบเองในโค้ดต้อง `toLowerCase()`
- **สถานะเก่า `T002_*`/`T003_*`** = ช่วงฝึกงาน — เช็กด้วย `isInternshipStatus` ห้ามเทียบ `INTERNSHIP_STARTED` ตรง ๆ ([coop-flow.md](coop-flow.md))
- **ชื่อไฟล์ที่อัปโหลด** multer ให้มาเป็น latin1 — ต้องแปลง `Buffer.from(name, 'latin1').toString('utf8')` ก่อนเก็บ (เคยลืมในการออกหนังสือ ชื่อไทยเพี้ยนเป็น `à¸«à¸…` — [adminDocController.js](../backend/controllers/adminDocController.js#L20) `uploadedName`)
- **ไฟล์ต้องเป็นของจริง**: ทุก route อัปโหลดตรวจไบต์ต้นไฟล์ (PDF/รูป) — เปลี่ยนนามสกุลหลอก = 400 ([fileFilters.js](../backend/utils/fileFilters.js))
- **เปลี่ยนสถานะ/ออกเลขที่** ต้องทำใน transaction + ล็อก (`lockStudents`, `lockDocNumber` + `DOC_NUMBER_TX`) — ไม่งั้นกดพร้อมกันสำเร็จสองครั้ง
- **วันที่จากผู้ใช้** ใช้ `parseDateOr400` / `strictDate` ([docNumber.js](../backend/utils/docNumber.js)) — `new Date("2027-02-30")` ไม่ error แต่เลื่อนเป็น 2 มี.ค. เงียบ ๆ

### วันที่และเวลา

- **"วันนี้" ก่อน 07:00 น.**: `toISOString().slice(0,10)` ให้วันตาม UTC = เมื่อวานของไทย — ฝั่งหน้าเว็บใช้ [bangkokDate.ts](../Frontend/src/utils/bangkokDate.ts) · ฝั่ง backend ตั้ง `TZ=Asia/Bangkok` ([timezone.js](../backend/config/timezone.js)) และใช้ `bangkokDay` ของ resolveDeadline
- ยังมีบางจุดใช้ UTC (ค่าเริ่มวันที่บันทึกการเยี่ยม, ช่องแก้วันนิเทศ, ชื่อไฟล์ Excel) — ผิดเฉพาะก่อน 07:00 ผู้ใช้ยังไม่สั่งแก้

### ฐานข้อมูล / deploy

- **Prisma Client ค้างรุ่นเก่า**: เปลี่ยน schema แล้ว deploy บน Windows — postinstall ของ Prisma ล้มเงียบเพราะ PM2 จับไฟล์ DLL ไว้ → signin 500 `P2022 column does not exist` · `deploy.ps1` เรียก `npx prisma generate` ตรง ๆ แล้ว ([ops.md](ops.md))
- **deploy ต้อง Run as administrator** — ไม่งั้น PM2 daemon ซ้อนและ prisma generate ติดล็อก
- **ไฟล์ .ps1 ภาษาอังกฤษล้วน (ASCII)** — PowerShell 5.1 บน VM อ่านไฟล์ UTF-8 ไม่มี BOM เพี้ยน

### Frontend

- เรียก API ด้วย relative path (`/api/...`) เสมอ ห้ามใส่ `http://localhost:5000`
- token อยู่ที่ `localStorage["coop.token"]` · 401 → interceptor ล้าง token และกลับหน้า login
- การซ่อนปุ่มตามบทบาทเป็นแค่หน้าตา — สิทธิ์จริงอยู่ที่ backend
- jsPDF จัดวรรณยุกต์ไทยไม่สมบูรณ์ (เยื้องเล็กน้อย) — ข้อจำกัดของไลบรารี
- ปุ่มใช้คลาสของ S_Theme (`btn`, `btn-secondary`, …) — มีเทสต์กันปุ่มที่ตกแต่งเอง (`buttonStyles.spec.ts`) และความสูงขั้นต่ำ 44px

### เครื่องพัฒนา / ทดสอบ

- **บัญชีจาก `create_user.js`** มีแค่แถว `User` — หน้าอาจารย์/นักศึกษา 404 จนกว่าจะตั้งโปรไฟล์
- **rate limit** 2000 คำขอ/15 นาที ต่อผู้ใช้ — ตรวจหน้าเว็บอัตโนมัติจำนวนมากติด ๆ กันจะโดนบล็อกเงียบ ๆ (กลายเป็นวัดหน้า login) → ตั้ง `API_RATE_LIMIT_MAX` สูงขึ้นในเครื่อง
- **การสาธิต (`node demo.js`) ห้ามรันพร้อมกันสองชุด** — ข้อมูล `demo.*` ชุดเดียวกัน ล้างกันเองกลางทาง (มีไฟล์ล็อก `Frontend/demo/.running.lock` กันไว้แล้ว) · ห้ามรันการสาธิตจากเบื้องหลังขณะผู้ใช้กำลังใช้หน้าเมนู
- ข้อมูลสาธิตสร้างรอบปีอนาคต — หน้า "ความพร้อมของหลักสูตร" จะนับเป็นรอบล่าสุดจนกว่าจะล้างข้อมูลสาธิต (ข้อมูลจำลองรอบ `simulate_round.js` ก็เหมือนกัน — รอบปี +40)
- **`npm run dev` ของ backend (nodemon) รีสตาร์ตเมื่อไฟล์ .js/.json ใต้ `backend/` เปลี่ยน** — สคริปต์ที่เขียนไฟล์สถานะ/รายงานเป็น .json ใต้ backend ระหว่างรัน = backend ดับกลางทาง (simulate_round จึงใช้ `.sim-state` / `sim-report.txt`) · แก้สคริปต์ใน `scripts/` ก็รีสตาร์ต รอ ~3 วินาทีก่อนรันต่อ
- ค้นโค้ดเฉพาะ `backend/` และ `Frontend/src/` — ห้ามค้นใน `node_modules`, `.git`, `dist`, `uploads`
- git: ใช้ `git -C <path>` แทน `cd <path>; git …`

## ทำไมถึงเป็นแบบนี้

ทุกข้อมาจากเหตุการณ์จริงในโปรเจกต์ (CHANGELOG / บันทึกเหตุการณ์บนเครื่องจริง) — เก็บไว้ที่เดียวกันจะได้ไม่พลาดซ้ำ

## โค้ดที่เกี่ยวข้อง

- [server.js](../backend/server.js) — ลำดับ mount
- [coopRoutes.js](../backend/routes/coopRoutes.js) — route นัดนิเทศฝั่งนักศึกษา
- [fileFilters.js](../backend/utils/fileFilters.js) · [docNumber.js](../backend/utils/docNumber.js) `strictDate` · [bangkokDate.ts](../Frontend/src/utils/bangkokDate.ts) `todayBangkok`

## ระวัง

- เจอเรื่องพลาดใหม่ที่น่าจะเกิดซ้ำ → เพิ่มที่นี่ + log.md
- ห้ามแก้/เพิ่มไฟล์ .js ใต้ `backend/` (รวม `__tests__/`) ระหว่างรันเทสต์ผ่านหน้าเว็บ — nodemon รีสตาร์ต backend ทุก API ตอบ 500 กลางทาง (เจอ 2026-11-24)

ตรวจกับโค้ดล่าสุด: 2026-12-26 (commit 242b386)
