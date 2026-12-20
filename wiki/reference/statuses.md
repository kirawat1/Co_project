<!-- สร้างโดย wiki/tools/gen-reference.js — ห้ามแก้มือ รันสคริปต์ใหม่แทน -->
# สถานะและค่าคงที่ (enum)

7 enum จาก backend/prisma/schema.prisma

## CoopStatus

| ค่า | คำอธิบาย |
|---|---|
| NOT_SUBMITTED | 0. ยังไม่ยื่นสหกิจ |
| APPLYING | 1. นศ. ยื่นสหกิจ (รออาจารย์ตรวจสอบคุณสมบัติ) |
| PENDING_GRADE | 1.1 รอพิจารณาเกรด (เกรดยังไม่ออก — ผู้ตรวจพักคำร้องไว้ ค่อยกดผ่าน/ไม่ผ่านทีหลัง) |
| QUALIFICATION_FAILED | 2. ไม่ผ่าน (อาจารย์ปฏิเสธ -> กลับไปแก้คุณสมบัติไม่ได้แล้ว ต้องคุยนอกรอบ) |
| APPLICATION_EDITS_REQUIRED | 2. แก้ไขคุณสมบัติ (อาจารย์สั่งแก้ -> นศ. กลับไปแก้ -> ส่งใหม่) |
| QUALIFIED | 3. เป็นนักศึกษาสหกิจ (ผ่านเกณฑ์อาจารย์) |
| WAITING_FOR_STAFF_CHECK | 4. นศ. ยื่น KKU CP-T000 (รอเจ้าหน้าที่ตรวจ) |
| EDITS_REQUIRED | 5. แก้เอกสาร (เจ้าหน้าที่สั่งแก้ -> นศ. กลับไปแก้ -> ส่งใหม่) |
| DOCS_APPROVED | 6. เอกสารผ่าน (เจ้าหน้าที่อนุมัติเอกสาร) |
| REQ_LETTER_ISSUED | 6. ออกเอกสารยื่นสหกิจ (ผ่าน) -> นศ. โหลดไปยื่นบริษัท |
| WAITING_FOR_PLACEMENT_LETTER | 7. ยื่นใบตอบรับจากบริษัท |
| WAITING_FOR_STAFF_CHECK_LETTER | 7. รอเจ้าหน้าที่ตรวจหนังสือส่งตัว |
| ACCEPTANCE_CHECKED | 7. หนังสือส่งตัวผ่าน (รอเจ้าหน้าที่อนุมัติหนังสือส่งตัว) |
| PLACEMENT_LETTER_ISSUED | 8. ออกหนังสือรับรองการฝึกงานออกให้แล้ว |
| INTERNSHIP_STARTED | 9. เริ่มออกฝึกสหกิจ |
| T002_SUBMITTED |  |
| T002_EDITS_REQUIRED |  |
| T003_SUBMITTED |  |
| T003_EDITS_REQUIRED |  |
| T003_APPROVED |  |

## Role

| ค่า | คำอธิบาย |
|---|---|
| student |  |
| teacher |  |
| staff |  |

## Prefix

| ค่า | คำอธิบาย |
|---|---|
| MR |  |
| MS |  |

## StudyProgram

| ค่า | คำอธิบาย |
|---|---|
| normal |  |
| special |  |

## DocStatus

| ค่า | คำอธิบาย |
|---|---|
| WAITING |  |
| PENDING |  |
| APPROVED |  |
| REJECTED |  |
| EDITS_REQUIRED |  |

## SupervisionStatus

| ค่า | คำอธิบาย |
|---|---|
| PENDING_TEACHER | 1. นศ. เสนอวันแล้ว รออาจารย์เลือก |
| TEACHER_REJECTED | 2. อาจารย์ไม่ว่าง ให้ นศ. เลือกใหม่ |
| DATE_CONFIRMED | 3. อาจารย์เลือกวันแล้ว รอ จนท. ออกหนังสือ |
| LETTER_UPLOADED | 4. จนท. อัปโหลดหนังสือที่คณบดีเซ็นแล้ว |
| COMPLETED | 5. นิเทศเสร็จสิ้น |

## SupervisionType

| ค่า | คำอธิบาย |
|---|---|
| ONLINE |  |
| ONSITE |  |
