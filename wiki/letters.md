# หนังสือราชการ

## ทำอะไร

ระบบออกหนังสือ 3 ประเภทถึงบริษัท — **ขอความอนุเคราะห์** (หลังเอกสาร T000 ผ่าน) · **ส่งตัว** (หลังใบตอบรับผ่าน) · **ขอนิเทศ** (หลังอาจารย์ยืนยันวันนิเทศ) · เจ้าหน้าที่เท่านั้นที่ออกได้

## ทำงานอย่างไร

### วงจรของหนังสือหนึ่งฉบับ

1. เปิดหน้าต่างออกหนังสือ (`/admin/doct000` สำหรับขอความอนุเคราะห์/ส่งตัว · `/admin/supervision-manager` สำหรับขอนิเทศ)
2. ใส่ **เลขที่** (รูปแบบ `660301.26.6.2/1234` — คำว่า "ที่ อว" ข้างหน้าตัดออกให้อัตโนมัติ [docNumber.js](../backend/utils/docNumber.js#L7) `normalizeDocNumber`) + วันที่ + วิธีจัดส่ง (นักศึกษานำไปเอง / เจ้าหน้าที่ส่งให้บริษัท)
3. ระบบสร้าง **ฉบับร่าง** ในเบราว์เซอร์: PDF (หนังสือ + เอกสารแนบรวมไฟล์เดียว) หรือ Word
4. กด "โหลด" ร่าง → บันทึก **รอลงนาม** (`reqLetterPendingAt` / `placeLetterPendingAt` / `letterPendingAt` + เลขที่/วันที่ร่าง) — [adminDocController.js](../backend/controllers/adminDocController.js#L780) `markLetterPending` · ขอนิเทศ: [supervisionController.js](../backend/controllers/supervisionController.js#L259) `markSupervisionLetterPending`
5. เสนอผู้บริหารลงนามนอกระบบ แล้วแนบ **ฉบับลงนาม** กลับ → สถานะนักศึกษาเปลี่ยน (REQ_LETTER_ISSUED / PLACEMENT_LETTER_ISSUED หรือ INTERNSHIP_STARTED ถ้าเจ้าหน้าที่ส่งเอง · นัดนิเทศ → LETTER_UPLOADED) และนักศึกษาได้แจ้งเตือนพร้อมวิธีจัดส่ง
   - เดี่ยว: `reviewStudentStatus` · รวมหลายคน: [adminDocController.js](../backend/controllers/adminDocController.js#L670) `issueLetterBatch` · ขอนิเทศ: [supervisionController.js](../backend/controllers/supervisionController.js#L171) `uploadOfficialLetter`
   - ไฟล์ลงนามเก็บเป็น `Document` ชนิด `DISPATCH_LETTER` / `PLACEMENT_LETTER` ด้วย (ชื่อไฟล์ภาษาไทยแปลงผ่าน `uploadedName`)

### เลขที่หนังสือ

- **ชุดเดียวทุกประเภท** ([letterNumberFree.js](../backend/utils/letterNumberFree.js#L19) `assertLetterNumberFree`):
  - ประเภทเดียวกัน → ห้ามซ้ำกับคนนอกฉบับ (หนังสือรวมหลายคนใช้เลขเดียวกันได้)
  - ต่างประเภท → ห้ามซ้ำเลย แม้นักศึกษาคนเดียวกัน
  - เทียบทั้งเลขที่ออกแล้ว **และเลขในร่างที่รอลงนาม** · ซ้ำ → 409 บอกว่าชนกับหนังสืออะไรของใคร
- กันสองคนออกเลขเดียวกันพร้อมกัน ([docNumberLock.js](../backend/utils/docNumberLock.js#L8) `lockDocNumber`): แทรกแถว `DocNumberLock(kind, number)` ให้คำขอที่สองรอ + transaction `READ COMMITTED` (`DOC_NUMBER_TX`) ให้เห็นข้อมูลที่คำขอแรกเพิ่ง commit
- เลขที่แม่แบบที่ยังไม่แก้ (จุดไข่ปลา, xxxx, ไม่มี "/เลข") ถือว่ายังไม่ได้กรอก (`isPlaceholderDocNo`)
- รอลงนามอยู่แล้วห้ามออกร่างเลขอื่นทับ (ต้องยกเลิกรอลงนามก่อน)

### หนังสือรวม / ออกหลายฉบับพร้อมกัน

- นักศึกษาบริษัทเดียวกัน → หนังสือฉบับเดียว เลขเดียว `reqLetterBatch`/`placeLetterBatch` เดียวกัน ([letterGroup.ts](../Frontend/src/utils/letterGroup.ts))
- "ออกร่างหลายฉบับพร้อมกัน" ([BulkLetterDraftModal.tsx](../Frontend/src/components/BulkLetterDraftModal.tsx)): เลือกนักศึกษา + เลขเริ่มต้น → ไล่เลขให้ทุกฉบับ → zip ของร่าง + เอกสารแนบ + ทะเบียน Excel · ตั้งรอลงนามทีเดียว (`markLetterPendingBulk` — รับเฉพาะคนที่อยู่ DOCS_APPROVED/ACCEPTANCE_CHECKED พอดีและยังไม่มีหนังสือ)
- "อัปโหลดฉบับลงนามหลายฉบับ" ([BulkSignedUploadModal.tsx](../Frontend/src/components/BulkSignedUploadModal.tsx)): จับคู่ไฟล์กับหนังสือจาก **เลขที่หนังสือต้นชื่อไฟล์** ([bulkLetters.ts](../Frontend/src/utils/bulkLetters.ts#L157) `matchFiles`) — ชื่อไฟล์ไม่ขึ้นต้นด้วยเลข / เลขตรงหลายฉบับ / ไฟล์ซ้ำ = ไม่จับคู่ให้

### หน้าตาหนังสือ

- เนื้อหามาจากโมเดลเดียว: [docGeneratorUtils.ts](../Frontend/src/utils/docGeneratorUtils.ts#L151) `dispatchLetterModel` · `placementLetterModel` · `supervisionLetterModel` → วาดเป็น PDF ([pdfLetter.ts](../Frontend/src/utils/pdfLetter.ts#L129) `renderLetterPdf`) หรือ Word ([docGeneratorUtils.ts](../Frontend/src/utils/docGeneratorUtils.ts#L400) `renderLetterHtml`)
- ตำแหน่งทุกอย่าง (มม.) อยู่ใน [letterLayout.ts](../Frontend/src/utils/letterLayout.ts) — วัดจากหนังสือจริงเลขที่ 811/893/1215
- ตราสัญลักษณ์มหาวิทยาลัย + ชื่อ/ตำแหน่งผู้ลงนาม + แม่แบบ ตั้งที่ `/admin/settings` (เจ้าหน้าที่เท่านั้น)
- ไม่มีตรา หรือไฟล์ตราเปิดไม่ได้: หน้าต่างออกหนังสือทุกแบบ (ขอความอนุเคราะห์ / ส่งตัว / นิเทศ / ออกร่างหลายฉบับ) ขึ้นป้ายแดงทันทีที่เปิด (`EmblemWarning` ใน [LetterModalShared.tsx](../Frontend/src/components/LetterModalShared.tsx)) · PDF หยุดไม่สร้าง · Word สร้างได้แต่เตือนว่าไม่มีตรา · ออกร่างหลายฉบับแบบ Word ถามยืนยันก่อนจองเลข

## ทำไมถึงเป็นแบบนี้

- เลขชุดเดียวทุกประเภท: เป็นเลขทะเบียนหนังสือออกของหน่วยงาน — เดิมตรวจซ้ำแค่ประเภทเดียวกัน เลขเดียวกันเลยไปอยู่บนกระดาษสองฉบับได้
- นับเลขในร่างด้วย: ร่างที่ส่งเสนอลงนามแล้วใช้เลขนั้นจริงบนกระดาษ
- โมเดลเดียวสำหรับ PDF + Word: เดิมข้อความถูกคัดลอก 6 ที่ แก้ไม่ตรงกันจนเกิดบั๊ก (เช่น "บริษัท บริษัท", PDF ไม่มี "อว")
- อาจารย์ประจำวิชาออกหนังสือไม่ได้ ([roles.md](roles.md) — `lettersStaffOnly`)

## โค้ดที่เกี่ยวข้อง

- [adminDocController.js](../backend/controllers/adminDocController.js) `reviewStudentStatus` · `issueLetterBatch` · `markLetterPending` · `markLetterPendingBulk` · `clearedLetterPending`
- [letterNumberFree.js](../backend/utils/letterNumberFree.js) `assertLetterNumberFree` · [docNumberLock.js](../backend/utils/docNumberLock.js) `lockDocNumber` · [docNumber.js](../backend/utils/docNumber.js) `normalizeDocNumber`
- [supervisionController.js](../backend/controllers/supervisionController.js) `uploadOfficialLetter` · `markSupervisionLetterPending`
- [letterDownloadController.js](../backend/controllers/letterDownloadController.js) — ดาวน์โหลดหนังสือ/zip
- หน้าต่าง: [IssueLetterModal.tsx](../Frontend/src/components/IssueLetterModal.tsx) · [IssuePlacementLetterModal.tsx](../Frontend/src/components/IssuePlacementLetterModal.tsx) · [IssueSupervisionLetterModal.tsx](../Frontend/src/components/IssueSupervisionLetterModal.tsx) · [LetterModalShared.tsx](../Frontend/src/components/LetterModalShared.tsx)

## ระวัง

- แก้หน้าตาหนังสือที่ `letterLayout.ts` / โมเดลใน `docGeneratorUtils.ts` เท่านั้น อย่าเพิ่มข้อความแยกรายไฟล์
- jsPDF จัดสระบนภาษาไทยไม่ได้สมบูรณ์ (วรรณยุกต์เยื้องเล็กน้อยทุก PDF) — ข้อจำกัดของไลบรารี
- ชื่อไฟล์ที่อัปโหลดต้องผ่าน `uploadedName()` — เคยเก็บแบบ latin1 แล้วชื่อไทยเพี้ยน (แก้ 2026-11-21 + สคริปต์ `fix_thai_letter_filenames.js`)
- หน้าต่างออกหนังสือบังคับโหมดสว่างเสมอ (เอกสาร = กระดาษขาว แม้ธีมมืด)
- เรียกตราภาพว่า "ตราสัญลักษณ์มหาวิทยาลัย" (ไฟล์ชื่อ KRUT แต่ไม่ใช่ตราครุฑ)

ตรวจกับโค้ดล่าสุด: 2026-12-20 (commit 869bc76 + ป้ายเตือนไม่มีตรา)
