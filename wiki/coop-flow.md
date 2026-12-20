# เส้นทางสถานะสหกิจ (CoopStatus)

## ทำอะไร

สถานะหลักของนักศึกษา 1 คนเก็บที่ `StudentCoop.status` — ทุกหน้าใช้ตัดสินว่าใครทำอะไรต่อได้ (ปุ่มไหนเปิด เอกสารไหนส่งได้ แจ้งเตือน/งานค้างของใคร) ค่าทั้งหมด: [reference/statuses.md](reference/statuses.md#coopstatus)

## ทำงานอย่างไร

```mermaid
stateDiagram-v2
  [*] --> NOT_SUBMITTED
  NOT_SUBMITTED --> APPLYING: นักศึกษายื่นคำร้อง
  APPLYING --> QUALIFIED: ผ่านเกณฑ์
  APPLYING --> PENDING_GRADE: พักไว้ (เกรดยังไม่ออก)
  APPLYING --> APPLICATION_EDITS_REQUIRED: ส่งกลับแก้ (ต้องมีเหตุผล)
  APPLYING --> QUALIFICATION_FAILED: ไม่ผ่าน (ต้องมีเหตุผล)
  PENDING_GRADE --> QUALIFIED
  APPLICATION_EDITS_REQUIRED --> APPLYING: นักศึกษาแก้แล้วส่งใหม่
  QUALIFIED --> WAITING_FOR_STAFF_CHECK: ส่ง T000 ครบหัวข้อบังคับ
  WAITING_FOR_STAFF_CHECK --> EDITS_REQUIRED: ส่งกลับแก้ (ต้องมีเหตุผล)
  EDITS_REQUIRED --> WAITING_FOR_STAFF_CHECK: ส่งไฟล์แก้
  WAITING_FOR_STAFF_CHECK --> DOCS_APPROVED: เอกสารผ่าน
  DOCS_APPROVED --> REQ_LETTER_ISSUED: ออกหนังสือขอความอนุเคราะห์ (เจ้าหน้าที่)
  REQ_LETTER_ISSUED --> WAITING_FOR_PLACEMENT_LETTER: นักศึกษาดาวน์โหลดหนังสือ
  REQ_LETTER_ISSUED --> WAITING_FOR_STAFF_CHECK_LETTER: ส่งใบตอบรับ
  WAITING_FOR_PLACEMENT_LETTER --> WAITING_FOR_STAFF_CHECK_LETTER: ส่งใบตอบรับ
  WAITING_FOR_STAFF_CHECK_LETTER --> ACCEPTANCE_CHECKED: ใบตอบรับผ่าน
  WAITING_FOR_STAFF_CHECK_LETTER --> WAITING_FOR_PLACEMENT_LETTER: ตีกลับใบตอบรับ
  ACCEPTANCE_CHECKED --> PLACEMENT_LETTER_ISSUED: ออกหนังสือส่งตัว (นักศึกษานำไปเอง)
  ACCEPTANCE_CHECKED --> INTERNSHIP_STARTED: ออกหนังสือส่งตัว (เจ้าหน้าที่ส่งให้บริษัท)
  PLACEMENT_LETTER_ISSUED --> INTERNSHIP_STARTED: นักศึกษาดาวน์โหลดหนังสือส่งตัว
  INTERNSHIP_STARTED --> [*]: T002/T003 · นิเทศ · T005–T008 (สถานะหลักไม่เปลี่ยนแล้ว)
```

### ใครเปลี่ยนสถานะไหน

| จาก → ไป | ใคร | ที่ไหนในโค้ด |
|---|---|---|
| ไม่มี/NOT_SUBMITTED → APPLYING | นักศึกษา (ยื่นคำร้อง) | [coopController.js](../backend/controllers/coopController.js#L34) `submitCoopApplication` |
| APPLYING → QUALIFIED / PENDING_GRADE / APPLICATION_EDITS_REQUIRED / QUALIFICATION_FAILED | อาจารย์ประจำวิชา · เจ้าหน้าที่ | [adminDocController.js](../backend/controllers/adminDocController.js#L1055) `updateCoopApplicationStatus` — รับได้แค่ 4 ค่านี้ · ส่งกลับแก้/ไม่ผ่านต้องมีเหตุผล · แก้ผลย้อนหลังได้จนกว่านักศึกษาส่ง T000 |
| QUALIFIED → WAITING_FOR_STAFF_CHECK | นักศึกษา (อัปโหลดครบหัวข้อบังคับ) | [submittedSteps.js](../backend/utils/submittedSteps.js#L54) `syncT000Submission` (เรียกจาก `uploadDocument`) |
| EDITS_REQUIRED → WAITING_FOR_STAFF_CHECK | นักศึกษา (ไฟล์แรกที่ส่งแก้) | [docController.js](../backend/controllers/docController.js#L142) `uploadDocument` — ตั้ง `t000Status = EDITS_REQUIRED` ไว้บอกว่า "ส่งแก้ไขแล้ว" |
| T000: → EDITS_REQUIRED / DOCS_APPROVED · ใบตอบรับ: → ACCEPTANCE_CHECKED / WAITING_FOR_PLACEMENT_LETTER | เจ้าหน้าที่ · อาจารย์ประจำวิชา | [adminDocController.js](../backend/controllers/adminDocController.js#L228) `reviewStudentStatus` (ตาราง `REVIEW_FROM` จำกัดว่าไปสถานะไหนได้จากขั้นไหน) · `approveAllDocs` · `updateDocStatus` |
| DOCS_APPROVED → REQ_LETTER_ISSUED · ACCEPTANCE_CHECKED → PLACEMENT_LETTER_ISSUED | **เจ้าหน้าที่เท่านั้น** | `reviewStudentStatus` (เดี่ยว) · [adminDocController.js](../backend/controllers/adminDocController.js#L670) `issueLetterBatch` (รวม/หลายฉบับ) — ดู [letters.md](letters.md) |
| REQ_LETTER_ISSUED → WAITING_FOR_PLACEMENT_LETTER | นักศึกษา (กดดาวน์โหลดหนังสือ) | [docController.js](../backend/controllers/docController.js#L387) `acknowledgeDispatchDownload` |
| → WAITING_FOR_STAFF_CHECK_LETTER | นักศึกษา (ส่งใบตอบรับ) | `uploadDocument` ชนิด `CP-ACCEPTANCE` |
| PLACEMENT_LETTER_ISSUED → INTERNSHIP_STARTED | นักศึกษา (ดาวน์โหลดหนังสือส่งตัว) | [studentController.js](../backend/controllers/studentController.js#L453) `downloadPlacementLetter` |
| ย้อนไป QUALIFIED / NOT_SUBMITTED | เจ้าหน้าที่ · อาจารย์ประจำวิชา (ย้ายรอบ) | [coopPeriodController.js](../backend/controllers/coopPeriodController.js#L239) `moveStudentPeriod` — ล้างเอกสาร/หนังสือของขั้นที่ย้อน |

### กันสถานะย้อน / ข้ามขั้น

- `COOP_STATUS_ORDER` ([adminDocController.js](../backend/controllers/adminDocController.js#L21)) เรียงตาม enum — ออกหนังสือซ้ำ (พิมพ์ซ้ำ) ให้คนที่ผ่านขั้นนั้นไปแล้ว = เก็บหนังสือใหม่แต่ **ไม่ย้อนสถานะ**
- `T000_REVIEWABLE` = QUALIFIED · WAITING_FOR_STAFF_CHECK · EDITS_REQUIRED · DOCS_APPROVED — ตรวจ T000 ได้เฉพาะช่วงนี้ (ต้องผ่านคำร้องก่อน)
- `ACCEPTANCE_REVIEWABLE` = WAITING_FOR_PLACEMENT_LETTER · WAITING_FOR_STAFF_CHECK_LETTER · ACCEPTANCE_CHECKED
- ทุกการเปลี่ยนสถานะทำใน transaction พร้อม `lockStudents` ([rowLock.js](../backend/utils/rowLock.js)) — กดพร้อมกันหลายคนสำเร็จครั้งเดียว

### หลังเริ่มฝึกงาน

- สถานะหลักค้างที่ `INTERNSHIP_STARTED` — T002/T003 ส่งคู่ขนาน สถานะย่อยอ่านจากไฟล์ล่าสุดของแต่ละฟอร์ม ([internship-forms.md](internship-forms.md))
- ค่าเก่า `T002_SUBMITTED` … `T003_APPROVED` ยังอยู่ใน enum = ข้อมูลเก่า ต้องถือเหมือน `INTERNSHIP_STARTED` ทุกจุด ([internshipForms.js](../backend/utils/internshipForms.js#L8) `LEGACY_INTERNSHIP_STATUSES`)
- นิเทศมีสถานะของตัวเอง (`SupervisionStatus`) ไม่ใช่ CoopStatus — [supervision.md](supervision.md)

### ฝั่งหน้าเว็บ

- ป้ายสถานะ: [StatusBadge.tsx](../Frontend/src/components/StatusBadge.tsx) · ชื่อภาษาไทยฝั่ง backend: [coopStatusLabels.js](../backend/utils/coopStatusLabels.js)
- แถบ "ขั้นตอนถัดไป" ของนักศึกษา: [S_StatusTracker.tsx](../Frontend/src/components/S_StatusTracker.tsx) `ACTION_CONFIG` (สถานะ → ข้อความ + ปุ่มไปหน้าไหน · สีส้ม = ต้องแก้)

## ทำไมถึงเป็นแบบนี้

- ผู้พิจารณาคำร้อง = อาจารย์ประจำวิชา + เจ้าหน้าที่ (2026-11-08) · ตรวจ T000 ได้หลังผ่านคำร้องเท่านั้น — เดิมกดผ่าน T000 แล้วข้ามการพิจารณาคำร้องได้
- `/t000/review` เดิมรับ 12 สถานะจากขั้นไหนก็ได้ (ยังไม่ยื่นคำร้อง → "ออกหนังสือส่งตัวแล้ว" ได้ทันที) → ทำตาราง `REVIEW_FROM`
- เจ้าหน้าที่ส่งหนังสือส่งตัวให้บริษัทเอง → ข้ามไป INTERNSHIP_STARTED ทันที ไม่งั้นนักศึกษาที่ไม่กดดาวน์โหลดค้างอยู่ ส่ง T002/นัดนิเทศไม่ได้
- ตีกลับใบตอบรับ → WAITING_FOR_PLACEMENT_LETTER (เดิมเป็น EDITS_REQUIRED ซึ่งเป็นสถานะของขั้น T000 — นักศึกษาส่งใบตอบรับใหม่ไม่ได้ ติดค้าง)

## โค้ดที่เกี่ยวข้อง

- [schema.prisma](../backend/prisma/schema.prisma) `CoopStatus` · `StudentCoop`
- [adminDocController.js](../backend/controllers/adminDocController.js) `COOP_STATUS_ORDER` · `REVIEW_FROM` · `reviewStudentStatus` · `updateCoopApplicationStatus`
- [docController.js](../backend/controllers/docController.js) `uploadDocument` · `acknowledgeDispatchDownload`
- [internshipForms.js](../backend/utils/internshipForms.js) `INTERNSHIP_STATUSES` · `isInternshipStatus`

## ระวัง

- เพิ่มสถานะใหม่ต้องแก้หลายที่พร้อมกัน: enum + migration · `COOP_STATUS_ORDER` · ป้าย/ข้อความ (StatusBadge, coopStatusLabels, S_StatusTracker) · งานค้าง ([notifications.md](notifications.md)) · ไฟล์ส่งออก Excel
- ข้อมูลเก่าที่ค้างใน `T002_*`/`T003_*` — เช็กด้วย `isInternshipStatus` ห้ามเทียบ `=== 'INTERNSHIP_STARTED'` ตรง ๆ
- อย่าเชื่อสถานะที่หน้าเว็บส่งมา — ทุก handler ตรวจสถานะปัจจุบันใน transaction ก่อนเปลี่ยน

ตรวจกับโค้ดล่าสุด: 2026-11-22 (commit b206ecc)
