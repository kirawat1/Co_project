# เอกสารช่วงฝึกงาน (T002/T003 · T005–T008)

## ทำอะไร

- **T002 แบบแจ้งรายละเอียดงาน** และ **T003 โครงร่างรายงาน**: นักศึกษากรอกในระบบ → ระบบสร้าง PDF → พิมพ์ไปให้ลงนาม → อัปโหลดฉบับลงนาม → อาจารย์ที่ปรึกษาตรวจ ผ่าน/ตีกลับ
- **T005/T006 · T007 · T008**: ฟอร์มนอกระบบ (Google Form / Google Drive) — ระบบแสดงคำชี้แจง ลิงก์ และกำหนดส่ง

## ทำงานอย่างไร

### T002/T003 — "เท่ากัน ไม่ต่อกัน"

- ส่งได้เมื่อสถานะหลักอยู่ช่วงฝึกงาน (`INTERNSHIP_STARTED` หรือสถานะเก่า `T00x_*`) — ส่งฟอร์มไหนก่อนก็ได้ ฟอร์มหนึ่งไม่กระทบอีกฟอร์ม
- **สถานะหลักไม่เปลี่ยน** — สถานะย่อยของแต่ละฟอร์มอ่านจากไฟล์ล่าสุด ([internshipForms.js](../backend/utils/internshipForms.js#L14) `formState`): NONE ยังไม่ส่ง · WAITING รอตรวจ · REJECTED ต้องแก้ · APPROVED ผ่าน
- นักศึกษาส่งได้เมื่อ NONE หรือ REJECTED ([L25](../backend/utils/internshipForms.js#L25) `canSubmitForm`) — `POST /api/docs/upload` ชนิด `T002_FORM`/`T003_FORM` · ข้อมูลในฟอร์มบันทึกที่ `saveT002Form`/`saveT003Form` (ตาราง `CoopT002Form`/`CoopT003Form`)
- PDF สร้างในเบราว์เซอร์: [pdfGeneratorT002.ts](../Frontend/src/utils/pdfGeneratorT002.ts) · [pdfGeneratorT003.ts](../Frontend/src/utils/pdfGeneratorT003.ts)
- ส่ง T002 จริง → พี่เลี้ยงที่กรอกในข้อ 3 ถูกเพิ่มเข้ารายชื่อพี่เลี้ยงของบริษัท ([t002Supervisors.js](../backend/utils/t002Supervisors.js#L55) `syncT002SupervisorsToMentors`)
- ตรวจ ([L29](../backend/utils/internshipForms.js#L29) `reviewActions` · [L41](../backend/utils/internshipForms.js#L41) `reviewForm`): รอตรวจ → ผ่าน/ตีกลับ · ผ่านแล้ว → ตีกลับย้อนหลังได้ · ตีกลับต้องมีเหตุผล (เก็บที่ `Document.rejectReason`)
  - อาจารย์ที่ปรึกษา: `/teacher/review-t002|t003` → [teacherController.js](../backend/controllers/teacherController.js#L295) `reviewT002` · `reviewT003`
  - อาจารย์ประจำวิชา/เจ้าหน้าที่: `/admin/doct002|doct003` → `adminDocController.reviewT002|reviewT003` (ตรวจขอบเขตหลักสูตร)
- กำหนดส่งตามปฏิทินของรอบ (HARD/SOFT · ขยายรายคนได้) — [rounds-deadlines.md](rounds-deadlines.md)
- งานค้าง: ช่อง "T002/T003 รอตรวจ" นับนักศึกษาที่ไฟล์ล่าสุดรอตรวจ (`formPendingStudent`)

### T005–T008 (ฟอร์มนอกระบบ)

| ฟอร์ม | ใครทำ | ค่าตั้ง (แยกหลักสูตรได้) | หน้านักศึกษา |
|---|---|---|---|
| T005/T006 แบบประเมินโดยพี่เลี้ยง | นักศึกษาส่งลิงก์ให้พี่เลี้ยง (CC อาจารย์) | `EVALUATION_FORMS`: คำชี้แจง · ลิงก์ T005/T006 · อีเมล CC · แม่แบบอีเมล | `/student/doc-t005-006` |
| T007 แบบประเมินสถานประกอบการ | นักศึกษา | `CONFIG_T007`: คำชี้แจง · ลิงก์ | `/student/doc-t007` |
| T008 เล่มรายงาน | นักศึกษาอัปโหลดเข้า Google Drive | `CONFIG_T008`: คำชี้แจง · ลิงก์ Drive (+ รูปประกอบ ค่ากลางเท่านั้น) | `/student/doc-t008` |

- อ่านผ่าน `/api/coop/config/evaluation|t007|t008` ([deadlineConfigController.js](../backend/controllers/deadlineConfigController.js) `formGetter`) — รวมค่ากลาง + ค่าเฉพาะหลักสูตรของนักศึกษา + กำหนดส่งจากปฏิทินของรอบ (เลยกำหนด = เตือนเท่านั้น ไม่ปิด)
- ตั้งค่าที่ `/admin/doc-t005-006` · `/admin/doc-t007` · `/admin/doc-t008` (ค่ากลางเจ้าหน้าที่เท่านั้น · ค่าเฉพาะหลักสูตรอาจารย์ประจำวิชาตั้งได้)
- อาจารย์กด "จบนิเทศ" → นักศึกษาได้แจ้งเตือนให้ส่งเล่ม T008 ([supervision.md](supervision.md))

## ทำไมถึงเป็นแบบนี้

- T002/T003 คู่ขนาน (ออกแบบใหม่ 2026-11-03): เดิมเป็นสถานะหลักต่อกัน (T002_SUBMITTED → T003_…) ต้องรอ T002 ผ่านก่อนส่ง T003 ทั้งที่สองฟอร์มไม่เกี่ยวกัน · สคริปต์ `migrate_internship_forms.js` ย้ายข้อมูลเก่าแล้วบน VM
- T005–T008 อยู่นอกระบบ: ผู้กรอกคือพี่เลี้ยง/บริษัทที่ไม่มีบัญชีในระบบ

## โค้ดที่เกี่ยวข้อง

- [internshipForms.js](../backend/utils/internshipForms.js) `formState` · `canSubmitForm` · `reviewActions` · `reviewForm` · `formPendingStudent`
- [docController.js](../backend/controllers/docController.js) `uploadDocument` · `saveT002Form` · `saveT003Form`
- หน้าเว็บ: [S_DocsT002Form.tsx](../Frontend/src/components/S_DocsT002Form.tsx) · [S_DocsT003Form.tsx](../Frontend/src/components/S_DocsT003Form.tsx) · [T_T002Review.tsx](../Frontend/src/components/T_T002Review.tsx) · [A_DocT008.tsx](../Frontend/src/components/A_DocT008.tsx) · [S_DocT008.tsx](../Frontend/src/components/S_DocT008.tsx)

## ระวัง

- อย่าเขียน `StudentCoop.status` ตอนส่ง/ตรวจ T002/T003 — สถานะย่อยอยู่ที่ไฟล์
- ข้อมูลเก่าในสถานะ `T002_SUBMITTED`… ต้องถือเหมือน INTERNSHIP_STARTED (`isInternshipStatus`)

ตรวจกับโค้ดล่าสุด: 2026-12-25 (commit e00562c)
