# บทบาทและสิทธิ์

## ทำอะไร

กำหนดว่าใครเข้าหน้าไหน เรียก API ไหน และเห็นนักศึกษาคนไหน — บทบาทในฐานข้อมูลมี 3 ค่า (`student` · `teacher` · `staff` ตัวเล็กเสมอ) แต่อาจารย์แยกหน้าที่ได้อีกหลายแบบ

## ทำงานอย่างไร

### บทบาทจริงในระบบ

| บทบาท | มาจาก | ทำอะไรได้ |
|---|---|---|
| นักศึกษา | `User.role = student` + แถว `Student` | ยื่นคำร้อง ส่งเอกสาร เสนอวันนิเทศ ดูประกาศ (หน้า `/student/*`) |
| อาจารย์ที่ปรึกษาโครงงานสหกิจ | `Student.coopAdvisorId` ชี้อาจารย์ | ตรวจ T002/T003 · พิจารณาวันนิเทศ · ไปนิเทศ (หน้า `/teacher/*`) |
| อาจารย์ที่ปรึกษาทั่วไป | `Student.generalAdvisorId` (มาจากไฟล์นำเข้า) | ข้อมูลอ้างอิง — ไม่ได้ให้สิทธิ์ตัดสินอะไร |
| อาจารย์นิเทศร่วม | `SupervisionCoTeacher` | ระบุวันว่างของนัดที่ถูกเชิญ · เห็นแบบประเมินการนิเทศ |
| อาจารย์ประจำวิชาสหกิจ | `Teacher.isCoopTeacher` + `CoopTeacherMajor` (หลักสูตรที่ดูแล) | "เจ้าหน้าที่ประจำหลักสูตร": เข้าหน้า `/admin/*` เฉพาะหลักสูตรที่ดูแล — **ยกเว้น** ออกหนังสือราชการ, รหัสผ่าน, จัดการหลักสูตร, ตั้งค่าคณบดี/แม่แบบหนังสือ, บัญชีเจ้าหน้าที่, บันทึกการใช้งาน |
| เจ้าหน้าที่ | `User.role = staff` | ทุกอย่าง ทุกหลักสูตร (หน้า `/admin/*`) |

อาจารย์คนเดียวเป็นได้หลายแบบพร้อมกัน — อาจารย์ประจำวิชามีปุ่ม "⚙️ จัดการหลักสูตร X" บนแถบบน สลับระหว่าง `/teacher/*` (หน้าอาจารย์ของฉัน) กับ `/admin/*` (หน้าจัดการ ใช้หน้าเดียวกับเจ้าหน้าที่ แต่ซ่อนเมนูและข้อมูลนอกหลักสูตร)

### ชั้นตรวจสิทธิ์ฝั่ง backend (ทุก route)

1. **`verifyToken`** ([authMiddleware.js](../backend/middlewares/authMiddleware.js#L11) `verifyToken`)
   - ไม่มี/ผิด/หมดอายุ → 401 (หน้าเว็บออกจากระบบเอง)
   - token เฉพาะงาน (มี `purpose` เช่น ลิงก์ดาวน์โหลด zip) ใช้แทน login ไม่ได้
   - `checkSession` ([session.js](../backend/utils/session.js#L16) `checkSession`): บัญชียังอยู่ · role ตรง · `tokenVersion` ตรง (เปลี่ยน/รีเซ็ตรหัสผ่าน = token เก่าใช้ไม่ได้ทุกเครื่อง) · นักศึกษาไม่อยู่ในถังขยะ
   - ตรวจไม่ได้เพราะฐานข้อมูลมีปัญหา → 503 (ไม่เตะผู้ใช้ออก)
   - ตั้ง cookie สำหรับเปิดไฟล์ `/uploads` (ดู [files-uploads.md](files-uploads.md))
2. **`verifyRole(...roles)`** ([L53](../backend/middlewares/authMiddleware.js#L53) `verifyRole`) — ไม่สนตัวพิมพ์ ไม่ผ่าน → 403
3. **`verifyCoopTeacherOrStaff`** ([L69](../backend/middlewares/authMiddleware.js#L69) `verifyCoopTeacherOrStaff`) — route ส่วนใหญ่ใน `/api/admin` ใช้ตัวนี้
4. **ขอบเขตหลักสูตร** ([majorScope.js](../backend/utils/majorScope.js) · [majorScopeGuards.js](../backend/middlewares/majorScopeGuards.js))
   - `getMajorScope(req)` ([L35](../backend/utils/majorScope.js#L35) `getMajorScope`): เจ้าหน้าที่ = ทุกหลักสูตร · อาจารย์ = หลักสูตรใน `CoopTeacherMajor` · อื่น ๆ = ไม่มี
   - ตัวกรองหลักสูตรบนแถบบน (header `X-Major-Filter`) **แคบลงได้อย่างเดียว และมีผลเฉพาะ GET** — ไม่ขยายสิทธิ์ ไม่ทำให้การกระทำโดน 403
   - `studentWhere(scope)` ใส่ใน where ของรายการ · `assertStudentInScope` ([L75](../backend/utils/majorScope.js#L75) `assertStudentInScope`) ตรวจก่อนทุกการกระทำกับนักศึกษารายคน → 403 "นักศึกษาคนนี้ไม่อยู่ในหลักสูตรที่คุณดูแล"
   - `visibleStudentWhere` ([L54](../backend/utils/majorScope.js#L54) `visibleStudentWhere`): หน้าที่อาจารย์ทั่วไปกับอาจารย์ประจำวิชาใช้ร่วมกัน = นักศึกษาในหลักสูตรที่ดูแล **หรือ** ที่ตัวเองเป็นที่ปรึกษาสหกิจ
   - `lettersStaffOnly` ([majorScopeGuards.js](../backend/middlewares/majorScopeGuards.js#L47) `lettersStaffOnly`): route ตรวจเอกสารที่ใช้ร่วมกับการออกหนังสือ — ถ้าคำขอมีเลขที่/วันที่หนังสือ หรือสถานะ "ออกหนังสือแล้ว" ต้องเป็นเจ้าหน้าที่
   - ตาราง route ทั้งหมดพร้อม middleware: [reference/api-routes.md](reference/api-routes.md)

### ฝั่ง frontend

- [App.tsx](../Frontend/src/App.tsx) แยก `/admin/*` · `/teacher/*` · `/student/*`
- [T_App.tsx](../Frontend/src/components/T_App.tsx) โหลด `isCoopTeacher` + `coopMajors` ของอาจารย์ → แสดงปุ่มจัดการหลักสูตร
- [adminRole.ts](../Frontend/src/components/adminRole.ts) `useAdminRole` → `{ isStaff, majors }` หน้าใน `/admin` ใช้ซ่อนปุ่มงานของเจ้าหน้าที่ (ค่าเริ่มต้น = ไม่ใช่เจ้าหน้าที่ ซ่อนไว้ก่อนเสมอ)
- ตัวกรองหลักสูตรของเจ้าหน้าที่เก็บใน localStorage `coop.adminMajorFilter` ([majorFilter.ts](../Frontend/src/utils/majorFilter.ts))
- การซ่อนปุ่มเป็นแค่หน้าตา — **สิทธิ์จริงตัดสินที่ backend เสมอ**

## ทำไมถึงเป็นแบบนี้

- อาจารย์ประจำวิชา = เจ้าหน้าที่ประจำหลักสูตร: แต่ละหลักสูตร (CS, AI, ต่อไป IT/GIS/CYB) มีอาจารย์ดูแลของตัวเอง แต่หนังสือราชการ/รหัสผ่าน/ตั้งค่ากลางยังเป็นของเจ้าหน้าที่ (ตัดสิน 2026-09-29 — ดู [decisions.md](decisions.md))
- อาจารย์ที่ปรึกษาไม่ได้พิจารณาคำร้องแล้ว: ผู้พิจารณาคำร้อง = อาจารย์ประจำวิชา + เจ้าหน้าที่ (2026-11-08)
- ตัวกรองหลักสูตรมีผลแค่ GET: กันกรณีเจ้าหน้าที่กรองไว้แล้วกดทำรายการกับนักศึกษาหลักสูตรอื่นแล้วโดน 403 ทั้งที่มีสิทธิ์
- `tokenVersion`: เปลี่ยนรหัสผ่านแล้ว token ที่ค้างในเครื่องอื่นต้องใช้ไม่ได้ทันที

## โค้ดที่เกี่ยวข้อง

- [authMiddleware.js](../backend/middlewares/authMiddleware.js) `verifyToken` · `verifyRole` · `verifyCoopTeacherOrStaff`
- [session.js](../backend/utils/session.js) `signSession` · `checkSession` · `revokeSessions`
- [majorScope.js](../backend/utils/majorScope.js) `getMajorScope` · `studentWhere` · `visibleStudentWhere` · `assertStudentInScope`
- [majorScopeGuards.js](../backend/middlewares/majorScopeGuards.js) `studentInScope` · `majorFieldInScope` · `lettersStaffOnly`
- [authController.js](../backend/controllers/authController.js) — เข้าสู่ระบบ / เปลี่ยนรหัสผ่าน

## ระวัง

- route ใหม่: `verifyToken` ก่อน `verifyRole` เสมอ · route ใน `/api/admin` ที่ทำกับนักศึกษารายคนต้องมีตรวจขอบเขตหลักสูตรด้วย (เคยมี 47 route ที่อาจารย์ทั่วไปเรียกได้ รวมรีเซ็ตรหัสผ่านเจ้าหน้าที่ — ปิดใน Phase 0)
- นักศึกษาที่ยังไม่มีหลักสูตร: เจ้าหน้าที่เห็นเท่านั้น (ตัวกรอง "ยังไม่ระบุหลักสูตร" = `__none__`) อาจารย์ประจำวิชาไม่เห็น
- บัญชีที่สร้างด้วย `scripts/create_user.js` มีแค่แถว `User` — หน้าอาจารย์/นักศึกษาจะ 404 จนกว่าจะตั้งโปรไฟล์

ตรวจกับโค้ดล่าสุด: 2026-12-25 (commit e00562c)
