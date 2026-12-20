# แจ้งเตือน · งานค้าง · ประกาศ

## ทำอะไร

สามช่องทางบอกผู้ใช้ว่ามีอะไรต้องรู้หรือต้องทำ:

- **แจ้งเตือน** (กระดิ่ง + ป้ายบนเมนูนักศึกษา) — เฉพาะ **นักศึกษา** เมื่อสถานะของตัวเองเปลี่ยน
- **งานค้าง** (แผง "งานที่รอคุณ" + ป้ายตัวเลขบนเมนู) — เจ้าหน้าที่/อาจารย์ นับจากงานที่ค้างจริง ไม่ใช่แจ้งเตือนที่ยังไม่อ่าน
- **ประกาศ** — ห้องตามหลักสูตรและรอบ เจ้าหน้าที่/อาจารย์ประจำวิชาเขียนถึงนักศึกษา

## ทำงานอย่างไร

### แจ้งเตือน

- สร้างด้วย [notificationHelper.js](../backend/utils/notificationHelper.js#L5) `createNotifications(userIds, { type, title, message, link })` — **กรองเหลือเฉพาะบัญชีนักศึกษา** · ข้อความเดิมที่ยังไม่อ่านไม่สร้างซ้ำ
- `type` + `link` บอกว่าป้ายไปขึ้นที่เมนูไหน (เช่น `DOCS_UPDATED` → `/student/docs`)
- API: `/api/notifications/unread-count|counts|mark-read|mark-all-read` ([notificationController.js](../backend/controllers/notificationController.js)) · หน้าเว็บ [useNotifCounts.ts](../Frontend/src/hooks/useNotifCounts.ts)
- แจ้งเตือนที่อ่านแล้วเกิน 180 วันถูกล้างวันละครั้ง ([retention.js](../backend/utils/retention.js#L25) `startRetentionJob`)
- เตือนก่อนปิดรับ 3 วัน ([rounds-deadlines.md](rounds-deadlines.md))

### งานค้าง

- `GET /api/notifications/pending` ([pendingController.js](../backend/controllers/pendingController.js#L13) `getPendingCounts`) — เงื่อนไขเดียวกับรายการในหน้านั้น ๆ จึงตัวเลขตรงกับที่หน้าแสดง และอยู่ในขอบเขตหลักสูตร (+ ตัวกรองบนแถบบน)

| ช่อง | ของใคร | นับอะไร |
|---|---|---|
| คำร้องรอตรวจคุณสมบัติ | เจ้าหน้าที่ · อาจารย์ประจำวิชา | สถานะ APPLYING |
| T000 รอตรวจ / รอออกหนังสือ | เจ้าหน้าที่ (อาจารย์ประจำวิชาเห็นเฉพาะรอตรวจ) | WAITING_FOR_STAFF_CHECK · WAITING_FOR_STAFF_CHECK_LETTER (+ DOCS_APPROVED · ACCEPTANCE_CHECKED สำหรับเจ้าหน้าที่) |
| T002 / T003 รอตรวจ | ทุกคนที่ตรวจได้ | ไฟล์ล่าสุดของฟอร์มรอตรวจ |
| หนังสือขอนิเทศรอออก | เจ้าหน้าที่ | นัด DATE_CONFIRMED |
| นัดนิเทศรอเลือกวัน / ระบุวันว่าง | อาจารย์ | นัดของตัวเองที่ PENDING_TEACHER หรือเป็นอาจารย์ร่วมที่ยังไม่ตอบวันว่าง |
| เรื่องที่ผู้ใช้แจ้งใหม่ | เจ้าหน้าที่ | feedback สถานะ NEW |

- หน้าเว็บ: [usePendingCounts.ts](../Frontend/src/hooks/usePendingCounts.ts) → ป้ายบนเมนู (A_Sidebar/T_Sidebar) + [PendingWorkPanel.tsx](../Frontend/src/components/PendingWorkPanel.tsx) บนหน้าแรก
- นักศึกษาไม่มีงานค้าง แต่มีแถบ "ขั้นตอนถัดไป" ([S_StatusTracker.tsx](../Frontend/src/components/S_StatusTracker.tsx) `NextStepBar`) — ตีกลับ = สีส้มพร้อมเหตุผล
  - หลัง T002/T003 ผ่านครบ ข้อความตามสถานะนัดนิเทศ ([studentSteps.ts](../Frontend/src/utils/studentSteps.ts) `afterFormsAction`): ยังไม่นัด → ไปนัดหมาย · ยืนยันวันแล้ว → ดูวันนิเทศ · นิเทศเสร็จ → ไปส่งเล่ม T008
  - กล่องนับถอยหลังบนหน้าแรกนับเฉพาะขั้นที่ยังต้องส่ง (`deadlineNeedsAction`) — เดิมนักศึกษาที่ฝึกงานแล้วเห็น "ปิดรับ T000"

### ประกาศ (`/admin/announcements` · `/student/announcements`)

- ห้อง = หลักสูตร × รอบ (`year` เช่น `1/2570`) + ห้องส่วนกลาง ([AnnouncementRooms.tsx](../Frontend/src/components/AnnouncementRooms.tsx))
- ใครเห็น ([announcementAudience.js](../backend/utils/announcementAudience.js#L57) `canSee`): เจ้าหน้าที่ทุกประกาศ · นักศึกษาเฉพาะห้องหลักสูตรตัวเอง (หรือส่วนกลาง) ในรอบตัวเอง ที่เผยแพร่แล้ว · อาจารย์ที่เผยแพร่แล้ว
- ใครเขียนได้ (`canWrite`): เจ้าหน้าที่ทุกห้อง · อาจารย์ประจำวิชาเฉพาะห้องหลักสูตรที่ดูแล · ส่วนกลาง = เจ้าหน้าที่เท่านั้น
- ปักหมุด · แนบไฟล์/รูป/ลิงก์ · ตั้งเวลาเผยแพร่ (ตัวตั้งเวลาทุก 1 นาที — `startAnnouncementScheduler`) · เผยแพร่แล้วแจ้งเตือนนักศึกษาในห้อง (`notifyIfDue`)

## ทำไมถึงเป็นแบบนี้

- แจ้งเตือนเฉพาะนักศึกษา (2026-11-02): ป้ายบนเมนูของเจ้าหน้าที่/อาจารย์เปลี่ยนเป็นงานค้างจริงแล้ว แจ้งเตือนของพวกเขาไม่มีหน้าไหนแสดง (ลบของเก่าด้วยสคริปต์ `prune_staff_notifications.js`)
- งานค้างนับจากงานจริง (2026-10-28): เดิมนับแจ้งเตือน กดเมนูครั้งเดียวหายทั้งที่งานยังค้าง · คนอื่นทำงานไปแล้วตัวเลขไม่ลด
- ประกาศแยกห้อง: นักศึกษาเห็นเฉพาะเรื่องของหลักสูตร/รอบตัวเอง

## โค้ดที่เกี่ยวข้อง

- [notificationHelper.js](../backend/utils/notificationHelper.js) `createNotifications`
- [pendingController.js](../backend/controllers/pendingController.js) `getPendingCounts`
- [announcementAudience.js](../backend/utils/announcementAudience.js) `canSee` · `canWrite` · `roomsFor` · `notifyIfDue`
- [announcementController.js](../backend/controllers/announcementController.js) · [AnnouncementEditor.tsx](../Frontend/src/components/AnnouncementEditor.tsx)

## ระวัง

- ช่องงานค้างใหม่ต้องใช้เงื่อนไขเดียวกับหน้ารายการ ไม่งั้นตัวเลขไม่ตรง
- แจ้งเตือนที่ข้อความเหมือนกันและยังไม่อ่านจะไม่ถูกสร้างซ้ำ — ใส่รายละเอียดที่ต่างกันในข้อความถ้าเป็นคนละเหตุการณ์

ตรวจกับโค้ดล่าสุด: 2026-11-24 (commit b206ecc + หน้าแรกนักศึกษา afterFormsAction/deadlineNeedsAction)
