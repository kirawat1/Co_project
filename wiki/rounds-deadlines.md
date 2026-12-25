# รอบสหกิจและกำหนดส่ง

## ทำอะไร

**รอบ** = ปีการศึกษา/เทอม ที่ทุกหลักสูตรใช้ร่วมกัน · แต่ละหลักสูตรตั้งช่วงรับสมัคร สวิตช์เปิด/ปิด ช่วงนิเทศ และ **ปฏิทินกำหนดส่ง** ของตัวเองในรอบนั้น · เจ้าหน้าที่/อาจารย์ประจำวิชา **ขยายเวลาให้รายคน** ได้

## ทำงานอย่างไร

### ข้อมูล

- `CoopPeriod` — ปี + เทอม (นักศึกษาผูกรอบผ่าน `StudentCoop.coopPeriodId`)
- `CoopPeriodMajor` ([schema.prisma](../backend/prisma/schema.prisma#L257)) — 1 แถวต่อ (รอบ × หลักสูตร): `startDate/endDate` รับสมัคร · `isActive` · `supervisionStartDate/EndDate` + `isSupervisionOpen` · `deadlines` (JSON)
  - **ไม่มีแถว = หลักสูตรนั้นยังไม่ได้ตั้งรอบนี้ = ปิด**
- `deadlines` = `{ T000: { due: "YYYY-MM-DD", mode: "HARD"|"SOFT", closed: bool }, T002: …, T003: …, T005_T006: { due }, T007: { due }, T008: { due } }` ([deadlines.js](../backend/utils/deadlines.js))
- `StudentCoop.deadlineExtensions` = `{ T000: "YYYY-MM-DD", … }` — วันที่ขยายให้รายคน

### หน้า `/admin/coop-period` ([A_CoopPeriod.tsx](../Frontend/src/components/A_CoopPeriod.tsx))

- สร้างรอบ (ปี/เทอม/วันรับสมัครตั้งต้น) → ตารางแถวละหลักสูตร: ตั้งวันรับสมัคร · เปิด/ปิดรับสมัคร · แก้วัน · เอาออก
- "📆 ปฏิทินของรอบ": ค่าตั้งต้นของวิทยาลัย + แท็บรายหลักสูตร ตั้งกำหนดส่งแต่ละขั้น (`saveDeadlines` · คัดลอกจากรอบอื่น `copyDeadlines`)
- ช่วงนิเทศของหลักสูตรตั้งที่หน้าจัดการนิเทศ (หน้าอาจารย์เห็นแบบอ่านอย่างเดียว)
- รอบที่เลยวันปิดรับถูกปิดอัตโนมัติเมื่อมีคนเปิดดู ([coopPeriodMajor.js](../backend/utils/coopPeriodMajor.js#L14) `autoCloseRows`)

### เปิดรับคำร้องเมื่อไร

[applyWindow.js](../backend/utils/applyWindow.js#L35) `applyState`: แถวของหลักสูตรต้อง `isActive` **และ** ถึงวันเริ่มแล้ว (นับวันตามเวลาไทย) — เปิดสวิตช์ก่อนวันเริ่ม = ยังยื่นไม่ได้ (NOT_YET พร้อมข้อความบอกวัน) · มีหลายรอบเปิดพร้อมกัน → รอบที่เริ่มแล้วชนะ · นักศึกษาที่ยังไม่มีหลักสูตรยื่นไม่ได้ ("ยังไม่ได้ระบุหลักสูตร…ติดต่อเจ้าหน้าที่")

### ตัดสินว่าส่งได้ไหม ณ ตอนนี้

[resolveDeadline.js](../backend/utils/resolveDeadline.js#L27) `resolveDeadline(stepKey, { studentId, major })` — ทุกจุดที่เปิด/ปิดรับเอกสารเรียกตัวนี้

1. ยังไม่มีรอบ (ข้อมูลเก่า) → ไม่มีกำหนด ส่งได้ (`source = NO_ROUND`)
2. แถวของหลักสูตรในรอบมีขั้นนี้ → ใช้ค่านั้น (`source = ROUND`)
3. รอบยังไม่ตั้งขั้นนี้ → ค่าเดิมใน SystemConfig (`T000_CONFIG` ฯลฯ — `source = LEGACY`)

กติกาของขั้นหนึ่ง ([deadlines.js](../backend/utils/deadlines.js#L65) `evaluateDeadline`):

| สถานการณ์ | ส่งได้? | นับว่าช้า? |
|---|---|---|
| เป็นการส่งแก้ (ถูกตีกลับ) | ได้เสมอ | ไม่ |
| `closed = true` (ปิดรับชั่วคราว) | ไม่ได้ | – |
| ยังไม่ถึงกำหนด | ได้ | ไม่ |
| เลยกำหนด · SOFT | ได้ | ใช่ (ป้าย "ส่งช้า") |
| เลยกำหนด · HARD | ได้เฉพาะคนที่ได้ขยายเวลาและยังไม่เลยวันที่ขยาย | ใช่ |

วันที่ "เลยกำหนด" = หลัง 23:59:59 ของวันนั้นตามเวลาไทย

### ขยายเวลารายคน

- ปุ่ม "ขยายเวลา" ในแถวนักศึกษา (หน้า T000/T002/T003) → วันที่ (ห้ามย้อนหลัง) + เหตุผล (เก็บในบันทึกการใช้งาน) — [DeadlineExtensionButton.tsx](../Frontend/src/components/DeadlineExtensionButton.tsx)
- API [deadlineExtensionController.js](../backend/controllers/deadlineExtensionController.js#L33) `setExtension` · `clearExtension` — ตรวจขอบเขตหลักสูตร + ล็อกแถวก่อนแก้
- หน้านักศึกษานับถอยหลังถึงวันที่ขยาย (`/api/coop/config/t000|t002|t003` ส่ง `endDate` = วันที่ขยายเมื่อเลยวันของรอบ — [deadlineConfigController.js](../backend/controllers/deadlineConfigController.js#L23))
- ย้ายรอบแล้ววันขยายถูกล้าง (เทียบกับกำหนดของรอบเดิม)

### งานอัตโนมัติ

- เตือนนักศึกษาก่อนปิดรับ 3 วัน วันละครั้ง ([deadlineReminders.js](../backend/utils/deadlineReminders.js#L70) `startDeadlineReminderJob`)
- ไทม์ไลน์กำหนดส่งของนักศึกษา: `/api/coop/round-deadlines` (`getRoundDeadlines`) → [S_RoundTimeline.tsx](../Frontend/src/components/S_RoundTimeline.tsx)

### ย้ายรอบ

[coopPeriodController.js](../backend/controllers/coopPeriodController.js#L239) `moveStudentPeriod` — ย้ายนักศึกษาไปรอบอื่น เลือกได้ว่าคงสถานะ / กลับไป QUALIFIED / กลับไป NOT_SUBMITTED (ล้างเอกสารและหนังสือของขั้นที่ย้อน) · รอบปลายทางต้องตั้งหลักสูตรของนักศึกษาไว้แล้ว

## ทำไมถึงเป็นแบบนี้

- รอบเดียวหลายหลักสูตร (Phase 5 แบบ ข): ไม่ต้องแตะตัวกรองรอบกว่า 20 จุดที่ผูกกับ `CoopPeriod` อยู่แล้ว เพิ่มตารางลูกแทน
- ต้องถึงวันเริ่มด้วย (2026-11-05): เดิมเจ้าหน้าที่เปิดรอบล่วงหน้าแล้วนักศึกษายื่นได้ทันที
- HARD/SOFT: บางขั้นต้องปิดจริง บางขั้นยอมรับช้าได้แต่ต้องรู้ว่าใครช้า
- ส่งแก้ไม่ติดกำหนด: ไม่งั้นคนที่ถูกตีกลับหลังวันปิดแก้ไม่ได้เลย

## โค้ดที่เกี่ยวข้อง

- [resolveDeadline.js](../backend/utils/resolveDeadline.js) `resolveDeadline` · [deadlines.js](../backend/utils/deadlines.js) `evaluateDeadline` · `normalizeDeadlines`
- [applyWindow.js](../backend/utils/applyWindow.js) `applyState` · `applyWindowMessage`
- [coopPeriodMajor.js](../backend/utils/coopPeriodMajor.js) `getRow` · `listPeriods` · `autoCloseRows`
- [coopPeriodController.js](../backend/controllers/coopPeriodController.js) `createPeriod` · `togglePeriod` · `saveDeadlines` · `moveStudentPeriod`
- [deadlineConfigController.js](../backend/controllers/deadlineConfigController.js) `windowGetter` · `getRoundDeadlines`
- [bangkokDate.ts](../Frontend/src/utils/bangkokDate.ts) — วันตามเวลาไทยฝั่งหน้าเว็บ

## ระวัง

- วันที่ทั้งหมดต้องคิดตามเวลาไทย — เครื่องที่ตั้ง UTC เคยทำให้ "วันนี้" ก่อน 07:00 น. เป็นเมื่อวาน (backend ตั้ง `TZ` ไว้แล้ว · frontend ใช้ `bangkokDate.ts`)
- เพิ่มขั้นใหม่ใน `deadlines` ต้องเพิ่มใน `STEP_KEYS` (และ `MODE_STEPS` ถ้าปิดรับได้)
- ข้อมูลรอบในเครื่องพัฒนาอาจมีรอบปีอนาคตของการสาธิต (`node demo.js`) — หน้าความพร้อมของหลักสูตรจะนับรอบนั้นเป็น "ล่าสุด"

ตรวจกับโค้ดล่าสุด: 2026-12-25 (commit e00562c)
