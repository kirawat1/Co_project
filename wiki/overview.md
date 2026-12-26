# ภาพรวมระบบ

## ทำอะไร

ระบบจัดการสหกิจศึกษาของวิทยาลัยการคอมพิวเตอร์ มข. — นักศึกษายื่นคำร้องและส่งเอกสาร · อาจารย์พิจารณาและนิเทศ · เจ้าหน้าที่ตรวจเอกสารและออกหนังสือราชการ ตั้งแต่นำเข้ารายชื่อจนนักศึกษาส่งเล่มรายงาน รองรับหลายหลักสูตรในรอบเดียวกัน

## ทำงานอย่างไร

### ส่วนประกอบ

| ส่วน | เทคโนโลยี | ที่อยู่ |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite 7 + Tailwind 4 · axios · jsPDF (สร้าง PDF ฝั่งเบราว์เซอร์) | `Frontend/` พอร์ต 5173 |
| Backend | Express 4 + Prisma 4 · JWT · multer (อัปโหลด) · xlsx (นำเข้า/ส่งออก Excel) | `backend/` พอร์ต 5000 |
| ฐานข้อมูล | MySQL (Prisma schema 30 ตาราง · 7 enum — ดู [reference/db-schema.md](reference/db-schema.md)) | `backend/prisma/schema.prisma` |
| ไฟล์อัปโหลด | ดิสก์ `backend/uploads/` (ไม่ได้เก็บในฐานข้อมูล) | ดู [files-uploads.md](files-uploads.md) |

PDF ส่วนใหญ่ (ใบสมัคร T000, T002/T003, หนังสือราชการฉบับร่าง) **สร้างในเบราว์เซอร์ด้วย jsPDF** (`Frontend/src/utils/pdf*.ts`) แล้วผู้ใช้ดาวน์โหลด/ลงนาม/อัปโหลดกลับ — backend ไม่ได้สร้าง PDF

### เส้นทางของคำขอหนึ่งครั้ง

1. หน้าเว็บเรียก `/api/...` แบบ relative path เสมอ — ผ่าน axios (interceptor ใส่ token + 401 → ออกจากระบบ ใน [main.tsx](../Frontend/src/main.tsx#L14)) หรือ `apiFetch` ([apiFetch.ts](../Frontend/src/utils/apiFetch.ts#L10) `apiFetch` ทำแบบเดียวกันสำหรับ fetch)
2. เครื่องพัฒนา: Vite proxy ส่ง `/api` และ `/uploads` ไปพอร์ต 5000 ([vite.config.ts](../Frontend/vite.config.ts#L11)) · เครื่องจริง: nginx (ดู [ops.md](ops.md))
3. [server.js](../backend/server.js) ตามลำดับ:
   - ตั้งเวลาไทยทั้งโปรเซสก่อนอย่างอื่น ([timezone.js](../backend/config/timezone.js)) — โค้ดหลายจุดใช้เวลาเครื่อง (วันปิดรับ, เช้า/บ่ายของนัดนิเทศ)
   - ไม่มี `JWT_SECRET` / `DATABASE_URL` → ปิดโปรแกรมทันที ([L14](../backend/server.js#L14))
   - `trust proxy` = 2 ชั้น (ngrok → nginx) ให้ rate limit เห็น IP จริง ([L29](../backend/server.js#L29))
   - helmet → rate limit 2000 คำขอ/15 นาที ต่อผู้ใช้ ([L38](../backend/server.js#L38)) → บันทึกการใช้งาน ([L44](../backend/server.js#L44)) → CORS ([L70](../backend/server.js#L70))
   - `/uploads` ต้อง login และมีสิทธิ์ในไฟล์ ([L83](../backend/server.js#L83))
   - route ทั้งหมด ([L89](../backend/server.js#L89)) → errorHandler ปิดท้าย ([L108](../backend/server.js#L108))
4. route → middleware `verifyToken` → `verifyRole(...)` → controller → Prisma (ดู [roles.md](roles.md))
5. controller ตอบรูปแบบ `{ ok: true, ... }` หรือ `{ ok: false, message }` พร้อมรหัส 401/403/404/409/500

### งานเบื้องหลังที่รันในโปรเซสเดียวกับ server ([L111](../backend/server.js#L111))

- ลบบันทึกการใช้งานที่เกิน 1 ปี
- ประกาศตั้งเวลา: ถึงเวลาแล้วแจ้งนักศึกษา (ทุก 1 นาที)
- ล้างแจ้งเตือนที่อ่านแล้วเกิน 180 วัน (วันละครั้ง)
- เตือนนักศึกษาก่อนปิดรับ 3 วัน ตามปฏิทินของรอบ (วันละครั้ง)

### โครงโฟลเดอร์

```
backend/
  server.js          จุดเริ่ม · ลำดับ middleware · mount route
  routes/            ประกาศ route อย่างเดียว (14 ไฟล์ · 208 endpoint — ดู reference/api-routes.md)
  controllers/       ตรรกะของแต่ละเรื่อง
  middlewares/       authMiddleware (verifyToken/verifyRole) · rateLimit · auditLogger · uploadsGuard · errorHandler
  utils/             กติกาที่ใช้ร่วมกัน (กำหนดส่ง, ขอบเขตหลักสูตร, เลขที่หนังสือ, ล็อกแถว ฯลฯ)
  prisma/            schema + migrations
  scripts/           create_user · backup · check_data_consistency · one-off/ (แก้ข้อมูลบน VM) · dev/
  __tests__/         Jest + Prisma mock
Frontend/src/
  components/        A_* เจ้าหน้าที่ · T_* อาจารย์ · S_* นักศึกษา · M_* พี่เลี้ยง · ไม่มี prefix = ใช้ร่วม
  utils/  hooks/     ตัวช่วยร่วม · สร้าง PDF · คำนวณวันที่
Frontend/tests/      Playwright (หน่วย · UI จำลอง API · e2e)
Frontend/demo/       การสาธิต (node demo.js)
docs/                คู่มือติดตั้ง/deploy/สำรองข้อมูล/เครือข่าย
```

### การรัน (เครื่องพัฒนา)

- backend: `cd backend && npm run dev` (nodemon) · frontend: `cd Frontend && npm run dev`
- ทดสอบทั้งหมด: `node run-tests.js` · สาธิต: `node demo.js` — ดู [testing.md](testing.md)

## ทำไมถึงเป็นแบบนี้

- สร้าง PDF ในเบราว์เซอร์: ไม่ต้องลงฟอนต์/เครื่องมือ PDF บน VM และเจ้าหน้าที่เห็นตัวอย่างทันทีก่อนดาวน์โหลด
- rate limit ต่อผู้ใช้ (ไม่ใช่ต่อ IP): นักศึกษาใช้เน็ตมหาวิทยาลัย/VPN ร่วม IP เดียวกัน ช่วงปิดส่งจะโดนบล็อกทั้งกลุ่ม
- `/uploads` ต้อง login: เดิมเปิดสาธารณะ ใครรู้ชื่อไฟล์ก็เปิดเอกสารส่วนตัวได้

## โค้ดที่เกี่ยวข้อง

- [server.js](../backend/server.js) — จุดเริ่มทั้งหมด
- [authMiddleware.js](../backend/middlewares/authMiddleware.js) `verifyToken` · `verifyRole`
- [prismaClient.js](../backend/config/prismaClient.js) — Prisma client ตัวเดียวทั้งระบบ
- [main.tsx](../Frontend/src/main.tsx) — axios interceptor ระดับทั้งแอป · [App.tsx](../Frontend/src/App.tsx) — แยกเส้นทางตามบทบาท (`/admin/*`, `/teacher/*`, `/student/*`)

## ระวัง

- ลำดับ `app.use` มีผลเมื่อ path ซ้ำ: router ที่ mount ก่อนชนะ (`/api/coop` ก่อน `/api`) · path ที่ไม่ตรงจะไหลไป router ถัดไป (ดู [gotchas.md](gotchas.md))
- เปลี่ยน schema แล้วต้อง `prisma generate` ก่อน start — เคยทำ signin พังบนเครื่องจริง (ดู [gotchas.md](gotchas.md))

ตรวจกับโค้ดล่าสุด: 2026-12-26 (commit 242b386)
