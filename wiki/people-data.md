# ข้อมูลบุคคลและบริษัท

## ทำอะไร

จัดการนักศึกษา (นำเข้าจาก Excel · เพิ่มทีละคน · ถังขยะ) · อาจารย์ (โปรไฟล์ · อาจารย์ประจำวิชา) · บริษัท ผู้ติดต่อ (HR ผู้รับหนังสือ) และพี่เลี้ยง

## ทำงานอย่างไร

### นักศึกษา (`/admin/students`, [A_Students.tsx](../Frontend/src/components/A_Students.tsx))

- **นำเข้า Excel** ([studentImportController.js](../backend/controllers/studentImportController.js#L223) `previewStudents` → [L336](../backend/controllers/studentImportController.js#L336) `importStudents`)
  - อ่านได้ 2 แบบ: ไฟล์ส่งออกของระบบทะเบียน มข. (หัวภาษาอังกฤษ `STUDENTCODE`, `KKUMAIL`, `PROGRAMNAME`, `OFFICERNAME`…) หรือแม่แบบหัวภาษาไทย (`รหัสนักศึกษา`, `ชื่อ-นามสกุล (ภาษาไทย)`, `อีเมล`, `สาขาวิชา`, `ชื่ออาจารย์ที่ปรึกษา`…)
  - ดูตัวอย่างก่อน: แต่ละแถว สร้างใหม่ / อัปเดต / ข้าม (พร้อมเหตุผล) · อาจารย์ที่ปรึกษาหาจากชื่อ (ไม่พบ/ชื่อซ้ำ = เตือน ไม่แก้ค่าเดิม)
  - ชื่อหลักสูตรในไฟล์จับคู่กับรหัส/ชื่อไทย/ชื่อที่เคยจับคู่ (`MAJOR_IMPORT_ALIASES`) — ไม่รู้จัก = ต้องเลือกก่อนนำเข้า **ไม่สร้างหลักสูตรใหม่ให้**
  - บัญชีใหม่: username = อีเมล · รหัสผ่านเริ่มต้นตั้งจากรหัสนักศึกษา · นำเข้าซ้ำไม่ทับรหัสผ่านที่นักศึกษาเปลี่ยนแล้ว และไม่ล้างเบอร์โทร/ชั้นปีที่ไฟล์ไม่มี
  - อาจารย์ประจำวิชานำเข้าได้เฉพาะนักศึกษาหลักสูตรที่ดูแล (ตรวจรายแถว)
- รหัสนักศึกษาเก็บแบบมีขีด `643040001-1` — 10 หลักติดกันแปลงให้ ([studentId.js](../backend/utils/studentId.js))
- รายการแบ่งหน้า `{ data, meta }` ([studentController.js](../backend/controllers/studentController.js#L314) `getStudents`) · ส่งออก Excel (`exportStudents` · [studentExport.js](../backend/utils/studentExport.js))
- ลบ = ย้ายเข้าถังขยะ (`deletedAt`) · กู้คืน/ลบถาวรได้ · นักศึกษาในถังขยะล็อกอินไม่ได้
- นักศึกษาแก้หลักสูตรตัวเองไม่ได้หลังเข้ารอบ · บริษัท/ผู้ติดต่อล็อกเมื่อหนังสือขอความอนุเคราะห์รอลงนาม/ออกแล้ว ([studentController.js](../backend/controllers/studentController.js#L97) `updateMyProfile`)
- อาจารย์ที่ปรึกษามี 2 ช่อง: `generalAdvisorId` (จากไฟล์นำเข้า ข้อมูลอ้างอิง) · `coopAdvisorId` (ที่ปรึกษาโครงงานสหกิจ — ตรวจ T002/T003 · นิเทศ)

### อาจารย์ (`/admin/teachers`, [A_Teacher.tsx](../Frontend/src/components/A_Teacher.tsx))

- เพิ่ม/แก้/ลบ (`createTeacher` · `adminUpdateTeacher` · `deleteTeacher` ใน [teacherController.js](../backend/controllers/teacherController.js)) · สวิตช์อาจารย์ประจำวิชา + หลักสูตรที่ดูแล
- อาจารย์ประจำวิชาแก้อาจารย์ในหลักสูตรตัวเองได้ (ยกเว้นรหัสผ่าน) · ดู/รีเซ็ตรหัสผ่าน = เจ้าหน้าที่ (`revealTeacherPassword` — รหัสที่เก็บแบบเข้ารหัสใน `passwordEnc`)
- โปรไฟล์อาจารย์ + นักศึกษาในดูแล: `/teacher/profile` · `/teacher/students` (`getMyStudents`)

### บริษัท · ผู้ติดต่อ · พี่เลี้ยง

- `Company` · `CompanyContact` (HR — ผู้รับหนังสือ ผูกกับ `StudentCoop.contacts`) · `Mentor` (พี่เลี้ยง)
- นักศึกษาค้นหา/เพิ่มบริษัทเองได้ ([companyController.js](../backend/controllers/companyController.js#L19) `searchCompanies` · `addCompany`) · ที่อยู่แยกช่อง (เลขที่/ถนน/ตำบล/อำเภอ/จังหวัด/รหัสไปรษณีย์ — เติมจังหวัดจากรหัสไปรษณีย์ให้)
- ใช้ร่วมกันทั้งระบบ: ใครก็แก้ได้ · ลบได้เฉพาะที่ไม่มีนักศึกษาใช้
- หน้ารวมผู้ติดต่อ (HR) `/admin/contacts` → `GET /api/companies/contacts` = เจ้าหน้าที่ + อาจารย์ประจำวิชา (`verifyCoopTeacherOrStaff`) · อาจารย์ทั่วไป 403 — เดิมเจ้าหน้าที่อย่างเดียว แต่เมนูขึ้นให้อาจารย์ประจำวิชาด้วย หน้าเลย "โหลดไม่สำเร็จ" (แก้ 2026-11-24)
- เจ้าหน้าที่นำเข้าบริษัทจากไฟล์ได้ ([A_CompanyImport.tsx](../Frontend/src/components/A_CompanyImport.tsx) → `bulkImportCompanies`)
- พี่เลี้ยงเพิ่มอัตโนมัติจาก T002 ข้อ 3 ([internship-forms.md](internship-forms.md))

## ทำไมถึงเป็นแบบนี้

- ไม่สร้างหลักสูตรจากไฟล์นำเข้า (2026-10-17): ชื่อสาขาในไฟล์ทะเบียนสะกดต่างกันได้หลายแบบ เคยเกิดหลักสูตรซ้ำ
- นำเข้าซ้ำไม่ล้างค่าที่ไฟล์ไม่มี: ไฟล์ทะเบียนไม่มีเบอร์โทร/ชั้นปี นำเข้าใหม่เคยล้างข้อมูลที่นักศึกษากรอกทั้งรุ่น
- บริษัทใช้ร่วมกัน (2026-11-08): นักศึกษาหลายรุ่นไปบริษัทเดิม ข้อมูลควรอยู่ชุดเดียว

## โค้ดที่เกี่ยวข้อง

- [studentImportController.js](../backend/controllers/studentImportController.js) `previewStudents` · `importStudents`
- [studentController.js](../backend/controllers/studentController.js) `getStudents` · `updateMyProfile` · `softDeleteStudent` · `restoreStudent` · `createStudentSingle`
- [teacherController.js](../backend/controllers/teacherController.js) `getAllTeachers` · `adminUpdateTeacher` · `getMyStudents`
- [companyController.js](../backend/controllers/companyController.js) `searchCompanies` · `addCompany` · `deleteCompany` · `addContact` · `addMentor`

## ระวัง

- `/api/students` แบ่งหน้า — unwrap `data` ทุกที่
- บัญชีจาก `create_user.js` ไม่มีแถว Student/Teacher — หน้าโปรไฟล์ 404
- ชื่อไฟล์ Excel ภาษาไทยจากผู้ใช้ — แปลงจาก latin1 เหมือนการอัปโหลดอื่น

ตรวจกับโค้ดล่าสุด: 2026-11-24 (commit b206ecc + สิทธิ์ GET /companies/contacts)
