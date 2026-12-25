# หลายหลักสูตร

## ทำอะไร

ระบบรองรับหลายหลักสูตรในรอบเดียวกัน (ตอนนี้ CS, AI · ต่อไป IT/GIS/CYB) — แต่ละหลักสูตรมีอาจารย์ประจำวิชา หัวข้อเอกสาร ช่วงรับสมัคร/กำหนดส่ง และค่าตั้ง (ลิงก์แบบฟอร์ม ฯลฯ) ของตัวเองได้ โดยมี "ค่ากลาง" ใช้ร่วมเป็นค่าเริ่มต้น

## ทำงานอย่างไร

### ทะเบียนหลักสูตร

- ตาราง `CoopCriteria` (`major` = รหัส เช่น `CS` · `nameTh` = ชื่อไทย) — ตารางอื่นอ้างด้วย FK (`onUpdate: Cascade`)
- หน้า `/admin/criteria` (เจ้าหน้าที่เท่านั้น — [criteriaController.js](../backend/controllers/criteriaController.js#L37) `createCriteria` · `updateCriteria` · `deleteCriteria`)
  - เปลี่ยนรหัส = เปลี่ยนตามทุกที่ใน transaction เดียว (Student/Teacher.major, ประกาศ, ค่าตั้ง `key@major`, ชื่อจับคู่ตอนนำเข้า)
  - ชื่อหัวหน้าหลักสูตร (`headName` ในฟอร์มแก้ไข) → ค่าตั้ง `MAJOR_HEAD@<รหัส>` → ใบยินยอมผู้ปกครอง "เรียน หัวหน้าสาขาวิชา …" (นักศึกษาอ่านที่ `GET /api/coop/config/major-head` · ยังไม่ตั้ง = เส้นประ · 2026-11-25)
  - ลบได้เฉพาะหลักสูตรที่ไม่มีใครใช้ (มีนักศึกษา/อาจารย์/อาจารย์ประจำวิชา/แถวรอบ/กฎหัวข้อเอกสาร = 409 พร้อมจำนวน)

### สิ่งที่แยกตามหลักสูตร

| เรื่อง | เก็บที่ | หน้า |
|---|---|---|
| อาจารย์ประจำวิชา | `CoopTeacherMajor` (อาจารย์ 1 คนดูแลได้หลายหลักสูตร) | `/admin/teachers` สวิตช์ "อาจารย์ประจำวิชาสหกิจ" + เลือกหลักสูตร |
| ขอบเขตการเห็นข้อมูล | `getMajorScope` ([roles.md](roles.md)) | ทุกหน้า `/admin/*` |
| ช่วงรับสมัคร · เปิด/ปิด · ช่วงนิเทศ · ปฏิทินกำหนดส่ง | `CoopPeriodMajor` ([rounds-deadlines.md](rounds-deadlines.md)) | `/admin/coop-period` |
| หัวข้อเอกสาร T000 | `DocumentRequirementMajor` ([t000.md](t000.md)) | `/admin/doc-requirements` |
| ค่าตั้งแบบฟอร์ม/ลิงก์ | `SystemConfig` key `<KEY>@<MAJOR>` | หน้าตั้งค่าแต่ละหน้า (แท็บหลักสูตร) |
| ประกาศ | `Announcement.targetMajors` ([notifications.md](notifications.md)) | `/admin/announcements` |

### ค่าตั้งเฉพาะหลักสูตร ([majorConfig.js](../backend/utils/majorConfig.js))

- `REGISTRY` บอกว่าค่าตั้งไหน ช่องไหนตั้งทับรายหลักสูตรได้: `GATEWAY_SETTINGS` (ฟอร์มยื่นคำร้อง) · `EVALUATION_FORMS` (T005/T006) · `CONFIG_T007` · `CONFIG_T008` · `CONFIG_SUPERVISION_EVAL` (แบบประเมินการนิเทศ)
- เก็บค่ากลางที่ key เดิม · ค่าเฉพาะที่ `<KEY>@<MAJOR>` เป็น JSON ของช่องที่ทับเท่านั้น
- อ่าน: [majorConfig.js](../backend/utils/majorConfig.js#L87) `readEffective(key, major)` = ค่ากลาง ทับด้วยค่าเฉพาะ · ตรวจ/เขียน: `validateOverride` · `writeOverride` (ลิงก์ต้อง http/https)
- หน้าเว็บ: [MajorConfigTabs.tsx](../Frontend/src/components/MajorConfigTabs.tsx) ครอบฟอร์มตั้งค่าเดิม — แท็บ "🌐 ค่ากลาง" (แก้ได้เฉพาะเจ้าหน้าที่) + แท็บรายหลักสูตร (ติ๊ก "ใช้ค่าเฉพาะ" ทีละช่อง) · API `GET/PUT /api/admin/major-config/:key?major=CS` — PUT `{ override: { ช่อง: ค่า | null } }` แทนที่ค่าเฉพาะทั้งชุด (ช่องที่ไม่ส่ง/null = ใช้ค่ากลาง) ([majorConfigController.js](../backend/controllers/majorConfigController.js#L132) `putMajorConfig`)

### ความพร้อมของหลักสูตร (`/admin/major-config`)

- สรุปว่าหลักสูตรไหนตั้งทับช่องไหนบ้าง (`getSummary`) + เช็กลิสต์ ([majorConfigController.js](../backend/controllers/majorConfigController.js#L53) `getReadiness` · [MajorReadiness.tsx](../Frontend/src/components/MajorReadiness.tsx)):
  - ✕ ต้องมี: ตั้งรอบล่าสุดแล้ว · มีอาจารย์ประจำวิชา
  - ! ควรมี: อาจารย์ในหลักสูตร · หัวข้อเอกสารที่ใช้กับหลักสูตร
- เตือนชื่อหลักสูตรที่มีคนใช้แต่ยังไม่เพิ่มในระบบ (เช่น อาจารย์ IT/GIS) และนักศึกษาที่ยังไม่ระบุหลักสูตร

## ทำไมถึงเป็นแบบนี้

- ทำเป็น 6 ระยะ (2026-09-29/30): ปิดช่องสิทธิ์ → ผูกอาจารย์↔หลักสูตร → ขอบเขตทุกรายการและทุกการกระทำ → หัวข้อเอกสาร → ค่าตั้ง → รอบ — แต่ละระยะ commit แยก มีเทสต์
- ค่าเฉพาะรายช่อง (ไม่ใช่ทั้งชุด): หลักสูตรส่วนใหญ่ต่างกันแค่ลิงก์ฟอร์ม ช่องที่ไม่ติ๊กยังตามค่ากลางเมื่อเจ้าหน้าที่แก้
- นำเข้า Excel ไม่สร้างหลักสูตรให้เอง — ชื่อที่ไม่รู้จักต้องจับคู่ก่อน (กันหลักสูตรซ้ำจากชื่อสะกดต่างกัน)

## โค้ดที่เกี่ยวข้อง

- [majorConfig.js](../backend/utils/majorConfig.js) `REGISTRY` · `readEffective` · `validateOverride` · `writeOverride`
- [majorConfigController.js](../backend/controllers/majorConfigController.js) `getSummary` · `getReadiness` · `putMajorConfig`
- [criteriaController.js](../backend/controllers/criteriaController.js) `createCriteria` · `updateCriteria` · `deleteCriteria`
- [A_CriteriaPage.tsx](../Frontend/src/components/A_CriteriaPage.tsx) · [A_MajorConfigSummary.tsx](../Frontend/src/components/A_MajorConfigSummary.tsx)

## ระวัง

- ค่าตั้งใหม่ที่อยากให้แยกหลักสูตรได้ → เพิ่มใน `REGISTRY` และครอบหน้าด้วย `MajorConfigTabs`
- ช่องที่ไม่อยู่ใน `REGISTRY` เป็นค่ากลางอย่างเดียว (เช่น รูปประกอบ T008)
- การสาธิตสร้างหลักสูตรที่ขึ้นต้น `DEMO` — `resetDemo` ลบทุกหลักสูตรที่ขึ้นต้น DEMO

ตรวจกับโค้ดล่าสุด: 2026-11-25 (commit 68d4c47 + ชื่อหัวหน้าหลักสูตร)
