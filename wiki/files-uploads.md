# ไฟล์และการอัปโหลด

## ทำอะไร

เก็บไฟล์ที่ผู้ใช้อัปโหลด (เอกสาร T000, ใบตอบรับ, T002/T003, หนังสือฉบับลงนาม, ไฟล์แนบประกาศ ฯลฯ) ไว้บนดิสก์ และให้เปิดได้เฉพาะคนที่มีสิทธิ์

## ทำงานอย่างไร

### อัปโหลด

- multer เขียนไฟล์ลง `backend/uploads/` ด้วยชื่อสุ่ม (ไม่ใช้ชื่อจากผู้ใช้เป็นชื่อไฟล์บนดิสก์) · จำกัด 50 MB ([uploadMiddleware.js](../backend/middlewares/uploadMiddleware.js))
  - หนังสือขอนิเทศขึ้นต้น `SUPERVISION_LETTER_` · ไฟล์ระบบ (รูปประกอบ/ตรา) อยู่ `uploads/system/`
- ตรวจชนิดสองชั้น ([fileFilters.js](../backend/utils/fileFilters.js)): นามสกุล (`pdfOrImageFileFilter`) + **ไบต์ต้นไฟล์จริง** (`withContentCheck` / `rejectFakeFiles` — PDF/JPG/PNG/GIF/WEBP) ทุก route ที่รับไฟล์ · ไม่ผ่าน = 400 "ไม่ใช่ไฟล์ PDF หรือรูปภาพจริง"
- ชื่อไฟล์เดิมจากผู้ใช้เก็บที่ `Document.name` — **ต้องแปลงจาก latin1 เป็น UTF-8** ก่อนเก็บ (multer ให้มาเป็น latin1)
- ทางเชื่อมในฐานข้อมูล: `Document` (เอกสารของนักศึกษา: `type`, `path`, `name`, `status`, `rejectReason`) · ช่องไฟล์ใน `StudentCoop` (`reqLetterUrl`, `placeLetterUrl`, `acceptanceFileUrl`) · `SupervisionAppointment.officialLetterPath` · ไฟล์แนบประกาศ
- ไฟล์ที่ไม่มีใครอ้างถึงแล้ว (แทนที่/ลบ) ถูกลบจากดิสก์ ([uploadCleanup.js](../backend/utils/uploadCleanup.js#L15) `removeUnreferencedUploads` — เช็กก่อนว่าไม่มีแถวอื่นใช้ไฟล์เดียวกัน เช่น หนังสือรวม)

### เปิดไฟล์ (`/uploads/*`)

ด่าน [uploadsGuard.js](../backend/middlewares/uploadsGuard.js) ก่อน `express.static`:

1. ต้อง login — token จาก header `Authorization` หรือ cookie `coop_file` (httpOnly · ตั้งโดย `verifyToken` ทุกครั้งที่เรียก API — [fileCookie.js](../backend/utils/fileCookie.js#L15) `setFileCookie` · ลิงก์/รูปส่ง header เองไม่ได้จึงต้องมี cookie) · ตรวจ session แบบเดียวกับ API
2. ต้องมีสิทธิ์ในไฟล์ ([uploadAccess.js](../backend/utils/uploadAccess.js#L59) `canAccessUpload`): เจ้าหน้าที่ทุกไฟล์ · ไฟล์ใช้ร่วม (ประกาศ, ไฟล์ระบบ) ทุกคนที่ login · เจ้าของไฟล์ · นักศึกษาเจ้าของเอกสาร · อาจารย์ที่เห็นนักศึกษาคนนั้น (ที่ปรึกษา/นิเทศ/ประจำวิชาของหลักสูตร)
3. ส่งไฟล์แบบ `inline` พร้อมชื่อไทยที่อ่านได้ `รหัส_ชื่อ_นามสกุล_ประเภท.pdf` ([uploadFileName.js](../backend/utils/uploadFileName.js#L34) `friendlyUploadName`) · `Cache-Control: private`
4. ออกจากระบบ (`POST /api/auth/logout`) ล้าง cookie

### เครื่องพัฒนา

Vite proxy ส่ง `/uploads` ไป backend เหมือน `/api` — ใช้ path relative ได้เลย

## ทำไมถึงเป็นแบบนี้

- เดิม `/uploads` เปิดสาธารณะ — ใครมีลิงก์ก็เปิดบัตรประชาชน/ใบรับรองผลการศึกษาได้ (ปิด 2026-10-22)
- ตรวจไบต์จริง (2026-11-10): กันไฟล์อันตรายที่เปลี่ยนนามสกุลเป็น .pdf
- ชื่อไฟล์ดาวน์โหลดภาษาไทย (2026-11-10): เดิมได้ชื่อเป็นตัวเลขสุ่ม เจ้าหน้าที่แยกไฟล์ไม่ออก

## โค้ดที่เกี่ยวข้อง

- [uploadsGuard.js](../backend/middlewares/uploadsGuard.js) · [uploadAccess.js](../backend/utils/uploadAccess.js) `canAccessUpload` · `uploadOwners`
- [fileFilters.js](../backend/utils/fileFilters.js) `pdfOrImageFileFilter` · `withContentCheck` · `rejectFakeFiles`
- [uploadFileName.js](../backend/utils/uploadFileName.js) `friendlyUploadName` · [uploadCleanup.js](../backend/utils/uploadCleanup.js) `removeUnreferencedUploads`

## ระวัง

- route ใหม่ที่รับไฟล์: ใช้ multer ที่ครอบ `withContentCheck` แล้ว และแปลงชื่อไฟล์จาก latin1 (ข้อความแจ้งไฟล์ปลอมใช้ `displayName` แล้ว — เดิมชื่อไทยเพี้ยน)
- ไฟล์ใหญ่เกิน 50 MB: server ตอบ 413 "ไฟล์ใหญ่เกินขนาดที่กำหนด" หลังอัปโหลดเสร็จ (หน้าเว็บนักศึกษาไม่เช็กขนาดก่อน)
- ประเภทไฟล์ใหม่ที่เก็บนอก `Document` ต้องเพิ่มใน `uploadOwners` ไม่งั้นเปิดได้แค่เจ้าหน้าที่
- โฟลเดอร์ `backend/uploads/` ไม่อยู่ใน git — สำรองด้วย `backup.js` ([ops.md](ops.md))

ตรวจกับโค้ดล่าสุด: 2026-11-24 (commit daac15a + จำลองกดมือ)
