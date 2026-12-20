# นิเทศ

## ทำอะไร

ระหว่างฝึกงาน อาจารย์ที่ปรึกษาไปนิเทศนักศึกษาที่บริษัท (หรือออนไลน์) — นักศึกษาเสนอวัน → อาจารย์เลือกวัน → เจ้าหน้าที่ออกหนังสือขอนิเทศถึงบริษัท → ไปนิเทศ → อาจารย์กดจบนิเทศ → อาจารย์ทำแบบประเมินการนิเทศ

## ทำงานอย่างไร

### ข้อมูล

- `SupervisionAppointment` — 1 นัดต่อนักศึกษา (`studentId @unique`) · `teacherId` อาจารย์หลัก · `supervisionType` ONLINE/ONSITE · `proposedDates` (JSON string รายการ `"YYYY-MM-DD|HH:MM-HH:MM|TYPE"`) · `confirmedDate`/`confirmedEndDate` · หนังสือ (`letterDocNumber`, `officialLetterPath`, รอลงนาม) · `groupId` (นัดพร้อมกัน) · `evalSentAt`
- `SupervisionCoTeacher` — อาจารย์นิเทศร่วม + `availableDates` (วันที่ว่างที่ติ๊ก)
- สถานะ ([reference/statuses.md](reference/statuses.md#supervisionstatus)):

```mermaid
stateDiagram-v2
  [*] --> PENDING_TEACHER: นักศึกษาเสนอวัน
  PENDING_TEACHER --> TEACHER_REJECTED: อาจารย์ปฏิเสธ (ต้องมีเหตุผล)
  TEACHER_REJECTED --> PENDING_TEACHER: เสนอใหม่
  PENDING_TEACHER --> DATE_CONFIRMED: อาจารย์เลือกวัน
  DATE_CONFIRMED --> LETTER_UPLOADED: เจ้าหน้าที่แนบหนังสือขอนิเทศฉบับลงนาม
  LETTER_UPLOADED --> COMPLETED: จบนิเทศ
```

### ขั้นตอน

1. **นักศึกษาเสนอวัน** (`/student/supervision` → `/api/coop/supervision/propose`, [supervisionController.js](../backend/controllers/supervisionController.js#L366) `proposeSupervisionDate`)
   - ต้องอยู่ช่วงฝึกงาน · หลักสูตรเปิดนิเทศ (`isSupervisionOpen`) · วันที่เสนอต้องอยู่ในช่วงนิเทศของหลักสูตร (ถ้าตั้งไว้) · สูงสุด 30 ตัวเลือก · รูปแบบวันเวลาถูกต้อง
   - หน้าเสนอวันแสดงคิวของเพื่อนบริษัทเดียวกัน (`getCompanySupervisionQueue`) ให้เลือกวันเดียวกันได้โดยเวลาไม่ทับ
2. **อาจารย์ร่วม** (อาจารย์หลัก/เจ้าหน้าที่เพิ่ม — `assignCoTeachers`) ติ๊กวันที่ว่างจากวันที่นักศึกษาเสนอ (`setCoTeacherAvailability`) · เสนอวันใหม่ = ล้างคำตอบเดิม
3. **อาจารย์หลักพิจารณา** (`/teacher/review-supervision` → [L787](../backend/controllers/supervisionController.js#L787) `reviewSupervision`): เลือกวัน (เห็นว่าอาจารย์ร่วมคนไหนไม่ว่าง — [coTeacherAvailability.js](../backend/utils/coTeacherAvailability.js)) หรือปฏิเสธพร้อมเหตุผล
   - ตรวจอาจารย์มีนัดชนช่วงเวลาเดียวกันไหม ([supervisionClash.js](../backend/utils/supervisionClash.js#L166) `assertNoTeacherClash`)
4. **นัดพร้อมกัน** (แท็บ "นิเทศตามบริษัท" → [L1250](../backend/controllers/supervisionController.js#L1250) `confirmGroupSupervision`): นักศึกษาบริษัทเดียวกันวันเดียวกัน ยืนยันรอบเดียว — แต่ละคนได้ช่วงเวลาที่ตัวเองเสนอ เรียงตามเวลา · เวลาทับกัน = 400 · ได้ `groupId` เดียวกัน → หนังสือขอนิเทศฉบับรวม
5. **หนังสือขอนิเทศ** (`/admin/supervision-manager`) — วงจรเดียวกับหนังสืออื่น ([letters.md](letters.md)) → LETTER_UPLOADED
6. **จบนิเทศ** ([L993](../backend/controllers/supervisionController.js#L993) `completeSupervision`) — อาจารย์หลัก หรืออาจารย์ประจำวิชา/เจ้าหน้าที่ · เฉพาะ LETTER_UPLOADED · กดซ้ำพร้อมกันสำเร็จครั้งเดียว · นักศึกษาได้แจ้งเตือนให้ส่งเล่ม T008
7. **แบบประเมินการนิเทศ** (`/admin/supervision-eval`): ลิงก์ Google Form ตั้งแยกหลักสูตร · ส่งเอง (ทีละรายการ/ทั้งหมด) หรือส่งอัตโนมัติเมื่อจบนิเทศ ([supervisionEval.js](../backend/utils/supervisionEval.js#L30) `sendEvalForAppointments`) · อาจารย์หลัก+อาจารย์ร่วมเห็นการ์ด "📋 แบบประเมินการนิเทศ" ในหน้านิเทศ

### ปฏิทินและตาราง

- ปฏิทิน ([SupervisionCalendar.tsx](../Frontend/src/components/SupervisionCalendar.tsx)) แสดงเฉพาะ DATE_CONFIRMED · LETTER_UPLOADED · COMPLETED · ขอบเขต: นักศึกษา = หลักสูตรตัวเอง+นัดตัวเอง · อาจารย์ = หลักสูตรตัวเอง+หลักสูตรที่ดูแล+นัดที่ตัวเองนิเทศ · เจ้าหน้าที่ = ทั้งหมด (`getSupervisionCalendar`)
- ตารางนิเทศส่งออก Excel (`exportSupervisionSchedule` · [supervisionExport.js](../backend/utils/supervisionExport.js))
- อาจารย์/เจ้าหน้าที่แก้วันที่ยืนยันแล้วได้ (`updateConfirmedDate`) — ไม่ติดช่วงนิเทศ แต่แก้ไม่ได้ระหว่างหนังสือรอลงนาม

## ทำไมถึงเป็นแบบนี้

- ช่วงนิเทศบังคับเฉพาะวันที่นักศึกษาเสนอ (2026-11-03) — อาจารย์/เจ้าหน้าที่มีกรณีพิเศษ
- อาจารย์ร่วมติ๊กวันว่าง (2026-10-05): เดิมไม่เคยถามอาจารย์ร่วมเรื่องวัน
- นัดพร้อมกัน: อาจารย์ไปบริษัทเดียวรอบเดียวนิเทศหลายคน และบริษัทได้หนังสือฉบับเดียว
- ไม่จำกัดปุ่มจบนิเทศเฉพาะอาจารย์ (ตัดสิน 2026-09-30 — เจ้าหน้าที่ช่วยกดแทนได้)

## โค้ดที่เกี่ยวข้อง

- [supervisionController.js](../backend/controllers/supervisionController.js) `proposeSupervisionDate` · `reviewSupervision` · `assignCoTeachers` · `setCoTeacherAvailability` · `confirmGroupSupervision` · `completeSupervision` · `updateConfirmedDate` · `getSupervisionCalendar`
- [supervisionClash.js](../backend/utils/supervisionClash.js) `parseProposedEntry` · `findTeacherClash` · [coTeacherAvailability.js](../backend/utils/coTeacherAvailability.js) `unavailableOn`
- [supervisionEvalController.js](../backend/controllers/supervisionEvalController.js) `listEvalAppointments` · `sendEval` · `getMyEval`
- หน้าเว็บ: [S_Supervision.tsx](../Frontend/src/components/S_Supervision.tsx) · [T_SupervisionReview.tsx](../Frontend/src/components/T_SupervisionReview.tsx) · [T_GroupSupervision.tsx](../Frontend/src/components/T_GroupSupervision.tsx) · [A_SupervisionManage.tsx](../Frontend/src/components/A_SupervisionManage.tsx) · [A_SupervisionEval.tsx](../Frontend/src/components/A_SupervisionEval.tsx)

## ระวัง

- route ฝั่งนักศึกษาอยู่ใน `coopRoutes.js` (`/api/coop/supervision/*`) · ฝั่งอาจารย์/เจ้าหน้าที่อยู่ใน `supervisionRoutes.js`/`teacherRoutes.js` (ดู [gotchas.md](gotchas.md))
- `proposedDates` เป็น JSON string — parse ด้วย `parseProposedList` · รายการเก่าที่มีแต่เวลาเริ่ม = 60 นาที
- ทุกการยืนยัน/จบนิเทศล็อกนัดก่อน (`lockAppointments`) — กดพร้อมกันสำเร็จครั้งเดียว
- หน้านิเทศอาจารย์แท็บ "ของฉัน": ตัวเลือกรอบเริ่มที่รอบที่เปิดรับสมัคร แต่นัดนิเทศมักเป็นของรอบที่กำลังฝึกงาน → แถบเตือน "มีนัดนิเทศรอคุณในรอบอื่น" + ปุ่มดูทุกปีการศึกษา (`myPendingOutside`)
- อาจารย์ไม่มีกล่องแจ้งเตือน (`createNotifications` ข้ามผู้รับที่ไม่ใช่นักศึกษา) — อาจารย์ร่วมรู้ว่าต้องระบุวันว่างจากตัวเลขงานค้างบนเมนู (`pendingController` `teacherSupervision`)

ตรวจกับโค้ดล่าสุด: 2026-11-24 (commit daac15a + จำลองกดมือ)
