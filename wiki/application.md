# ยื่นคำร้องและการพิจารณา

## ทำอะไร

นักศึกษายื่นคำร้องขอเข้าร่วมสหกิจในรอบที่เปิด (ตำแหน่งงาน + ลิงก์ผลการเรียน + ไฟล์ประกอบ) · อาจารย์ประจำวิชาหรือเจ้าหน้าที่พิจารณา: ผ่านเกณฑ์ / พักไว้รอเกรด / ส่งกลับแก้ / ไม่ผ่าน

## ทำงานอย่างไร

### นักศึกษายื่น (`/student/gateway`, [S_Gateway.tsx](../Frontend/src/components/S_Gateway.tsx))

- ต้องเลือกบริษัทและผู้ติดต่อ (HR ผู้รับหนังสือ) ในหน้าข้อมูลบริษัทก่อน
- หน้าเปิดรับเมื่อ `/api/coop/config/apply` บอกว่าเปิด ([deadlineConfigController.js](../backend/controllers/deadlineConfigController.js#L96) `getApplyConfig`) — รอบของหลักสูตรต้อง isActive และถึงวันเริ่มแล้ว ([rounds-deadlines.md](rounds-deadlines.md))
- คำอธิบาย/ลิงก์แบบฟอร์มผลการเรียน/คำอธิบายช่องอัปโหลด มาจากค่าตั้ง `GATEWAY_SETTINGS` (ตั้งแยกหลักสูตรได้ — [curricula.md](curricula.md)) ผ่าน `/api/coop/config/gateway`
- ส่ง `POST /api/coop/apply` ([coopController.js](../backend/controllers/coopController.js#L34) `submitCoopApplication`):
  - ตรวจ: รอบถูกต้อง · นักศึกษามีหลักสูตร · หน้าต่างยื่นเปิด · `gradeSheetUrl` เป็น http/https
  - ยื่นใหม่ได้เฉพาะ `REAPPLY_ALLOWED` = NOT_SUBMITTED · APPLICATION_EDITS_REQUIRED — สถานะอื่น 409 พร้อมข้อความตามกรณี (ไม่ผ่านแล้ว / รอพิจารณาอยู่)
  - ไฟล์ประกอบเก็บเป็น `Document` ชนิด `APPLICATION_DOC` · สถานะ → APPLYING · แจ้งเตือนผู้พิจารณา

### ผู้พิจารณา (`/admin/coop-applications`, [A_CoopApplications.tsx](../Frontend/src/components/A_CoopApplications.tsx))

- รายการคำร้องในขอบเขตหลักสูตร ([adminDocController.js](../backend/controllers/adminDocController.js) `getCoopApplications`) — ช่องงานค้าง "คำร้องรอตรวจคุณสมบัติ" นับ APPLYING
- "🔍 ตรวจคำร้อง" เปิดดูไฟล์ประกอบ + ลิงก์ผลการเรียน → ปุ่มผล → `PATCH /api/admin/coop-applications/:id/status` ([adminDocController.js](../backend/controllers/adminDocController.js#L1055) `updateCoopApplicationStatus`)
  - รับได้เฉพาะ QUALIFIED · QUALIFICATION_FAILED · APPLICATION_EDITS_REQUIRED · PENDING_GRADE
  - ส่งกลับแก้/ไม่ผ่าน ต้องมีเหตุผล (400) — หน้าเว็บส่งเหตุผลทั้งสองแบบ (เดิมส่งเฉพาะส่งกลับแก้ กด "ไม่ผ่าน" ไม่ได้เลย แก้ 2026-11-24)
  - เหตุผลเก็บทั้ง `staffCheckComment` (หน้าผู้พิจารณาเปิดดู) และ `teacherCheckComment` (หน้ายื่นคำร้อง/หน้าแรกนักศึกษาอ่าน) · ผ่านโดยไม่พิมพ์ = ล้างทั้งคู่
  - เปลี่ยนผลได้จนกว่านักศึกษาส่ง T000 — หลังจากนั้น 400 "จัดการต่อที่หน้าเอกสาร T000"
  - นักศึกษาได้แจ้งเตือน · ผ่านแล้วแถบขั้นตอนถัดไปพาไปส่ง T000

### ทางเก่า

- `PUT /api/coop/status` ([coopController.js](../backend/controllers/coopController.js#L201) `updateCoopStatus`) — ทางที่หน้าอาจารย์ที่ปรึกษาเคยใช้ (หน้า `/teacher/requests` ถูกเอาออกแล้ว) ยังมีอยู่แต่ถูกจำกัดขอบเขตหลักสูตรและกติกาเดียวกัน

## ทำไมถึงเป็นแบบนี้

- ผู้พิจารณา = อาจารย์ประจำวิชา + เจ้าหน้าที่ (2026-11-08) — อาจารย์ที่ปรึกษาไม่ใช่ผู้ตัดสินคุณสมบัติ
- PENDING_GRADE: เกรดเทอมล่าสุดยังไม่ออก ผู้ตรวจพักคำร้องไว้ได้โดยไม่ต้องตัดสินทันที
- ต้องถึงวันเริ่มรอบ (2026-11-05): เปิดรอบล่วงหน้าแล้วนักศึกษายื่นก่อนกำหนด
- ไม่มีเกณฑ์อัตโนมัติ (GPA ฯลฯ) — อาจารย์ตัดสินจากเอกสารเอง (ตัดทิ้ง 2026-09-30)

## โค้ดที่เกี่ยวข้อง

- [coopController.js](../backend/controllers/coopController.js) `submitCoopApplication` · `updateCoopStatus`
- [adminDocController.js](../backend/controllers/adminDocController.js) `getCoopApplications` · `updateCoopApplicationStatus`
- [applyWindow.js](../backend/utils/applyWindow.js) `applyState` · `applyWindowMessage`
- [configController.js](../backend/controllers/configController.js) `getGatewaySettings` · `updateGatewaySettings`

## ระวัง

- ไฟล์ที่อัปโหลดมากับคำขอที่ถูกปฏิเสธต้องลบทิ้งทุกทาง (โค้ดลบให้ในแต่ละจุดที่ตอบ 400)
- นักศึกษาไม่มีหลักสูตรยื่นไม่ได้ — ต้องให้เจ้าหน้าที่ตั้งหลักสูตรก่อน

ตรวจกับโค้ดล่าสุด: 2026-11-24 (commit daac15a + จำลองกดมือ)
