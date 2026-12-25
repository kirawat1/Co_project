# โครง Frontend

## ทำอะไร

React 19 + TypeScript + Vite — แอปเดียวแยก 3 ส่วนตามบทบาท ใช้ธีม ตัวช่วย และส่วนประกอบร่วมกัน

## ทำงานอย่างไร

### เส้นทางและการแยกบทบาท

- [App.tsx](../Frontend/src/App.tsx): `/` หน้า login · `/student/*` · `/admin/*` · `/teacher/*` — แต่ละส่วนโหลดแบบ lazy (`S_App`, `A_App`, `T_App`) แยกไฟล์ JS
- แต่ละ `*_App.tsx` มีแถบบน + เมนูข้าง (`*_Sidebar.tsx`) + route ของหน้าภายใน
- หน้าใน `/admin/*` ใช้ร่วมระหว่างเจ้าหน้าที่กับอาจารย์ประจำวิชา — `useAdminRole()` ซ่อนงานของเจ้าหน้าที่ ([roles.md](roles.md))
- ชื่อไฟล์: `A_*` เจ้าหน้าที่ · `T_*` อาจารย์ · `S_*` นักศึกษา · `M_*` พี่เลี้ยง · ไม่มี prefix = ใช้ร่วม

### เรียก API

- relative path `/api/...` เสมอ · axios (interceptor ใน [main.tsx](../Frontend/src/main.tsx#L14)) หรือ [apiFetch.ts](../Frontend/src/utils/apiFetch.ts) `apiFetch` — ใส่ token ให้ · 401 → ออกจากระบบ
- ตัวกรองหลักสูตรของเจ้าหน้าที่ส่งเป็น header `X-Major-Filter` ([majorFilter.ts](../Frontend/src/utils/majorFilter.ts) `majorFilterHeader`)

### ธีมและหน้าตา

- [S_Theme.tsx](../Frontend/src/components/S_Theme.tsx): ตัวแปร CSS ทั้งระบบ (สีหลัก `#0074B7`, ฟอนต์ Inter + Noto Sans Thai) · คลาสปุ่ม `btn` / `btn-secondary` / `btn-success` / `btn-danger` / `btn-warning` / `btn-outline` (สูง 44px) · การ์ด · ตาราง
- ธีมมืด: `data-theme="dark"` บน `<html>` ([ThemeContext.tsx](../Frontend/src/components/ThemeContext.tsx)) · S_Theme แปลงสีที่เขียนตรงใน `style` ให้อ่านได้บนพื้นมืด · **เอกสาร/หนังสือเป็นพื้นขาวเสมอ**
- Tailwind มีติดตั้ง แต่หน้าส่วนใหญ่ใช้คลาสของ S_Theme + inline style

### ตัวช่วยร่วม

| ตัวช่วย | ใช้ทำอะไร |
|---|---|
| [notify.ts](../Frontend/src/utils/notify.ts) `notify` · `askConfirm` | ข้อความแจ้ง (success/error/info/warning) · กล่องยืนยัน (ใช้แทน `confirm()`) |
| [Spinner.tsx](../Frontend/src/components/Spinner.tsx) `Spinner` · `BusyLabel` · `LoadingBlock` | สถานะกำลังโหลด/กำลังบันทึกบนปุ่ม (คำว่า ⏳ ในป้ายสถานะ = รอคนอื่น ไม่ใช่กำลังโหลด) |
| [Modal.tsx](../Frontend/src/components/Modal.tsx) | หน้าต่าง (`role="dialog"`) |
| [defaultPeriod.ts](../Frontend/src/utils/defaultPeriod.ts) `defaultPeriodId` | ตัวเลือกรอบเริ่มที่รอบที่เปิดอยู่ |
| [useInfinitePages.ts](../Frontend/src/utils/useInfinitePages.ts) · [useLoadMore.ts](../Frontend/src/utils/useLoadMore.ts) | รายการยาวโหลดเพิ่มเมื่อเลื่อน |
| [bangkokDate.ts](../Frontend/src/utils/bangkokDate.ts) · [dateFormat.ts](../Frontend/src/utils/dateFormat.ts) | วันตามเวลาไทย · แสดงวันที่แบบไทย |
| [usePendingCounts.ts](../Frontend/src/hooks/usePendingCounts.ts) · [useNotifCounts.ts](../Frontend/src/hooks/useNotifCounts.ts) | ตัวเลขงานค้าง/แจ้งเตือนบนเมนู |
| `utils/pdf*.ts` · `docGeneratorUtils.ts` · `letterLayout.ts` | สร้าง PDF/Word ในเบราว์เซอร์ ([letters.md](letters.md)) |

### หน้าใหญ่ที่แก้บ่อย

- [A_DocT000.tsx](../Frontend/src/components/A_DocT000.tsx) — ตรวจ T000 + ใบตอบรับ + ออกหนังสือ
- [A_SupervisionManage.tsx](../Frontend/src/components/A_SupervisionManage.tsx) · [T_SupervisionReview.tsx](../Frontend/src/components/T_SupervisionReview.tsx) · [SupervisionCalendar.tsx](../Frontend/src/components/SupervisionCalendar.tsx)
- [S_Docs.tsx](../Frontend/src/components/S_Docs.tsx) — หน้าเอกสารของนักศึกษา
- [A_Students.tsx](../Frontend/src/components/A_Students.tsx) — รายชื่อ + นำเข้า

## ทำไมถึงเป็นแบบนี้

- แยกโหลดตามบทบาท (2026-10-22): นักศึกษาไม่ต้องโหลดโค้ดหน้าเจ้าหน้าที่ หน้าแรกเปิดเร็วขึ้น
- ปุ่มรวมเป็นคลาสชุดเดียว (2026-10-28): เดิมตกแต่งเองกว่า 220 ปุ่ม หน้าตาไม่เหมือนกัน — มีเทสต์กันไว้
- `askConfirm` แทน `confirm()`: หน้าตาเข้าธีม และใช้ในเทสต์อัตโนมัติได้

## โค้ดที่เกี่ยวข้อง

- [App.tsx](../Frontend/src/App.tsx) · [main.tsx](../Frontend/src/main.tsx) · [S_Theme.tsx](../Frontend/src/components/S_Theme.tsx)
- [notify.ts](../Frontend/src/utils/notify.ts) `askConfirm` · [apiFetch.ts](../Frontend/src/utils/apiFetch.ts) `apiFetch`

## ระวัง

- ปุ่มใหม่ใช้คลาสของ S_Theme — เทสต์ `buttonStyles.spec.ts` จับปุ่มที่ตกแต่งเอง
- สีเขียนตรงใน style ใช้ค่าที่ S_Theme รู้จัก ไม่งั้นธีมมืดอ่านไม่ออก
- ข้อความบนหน้าจอใช้ในเทสต์/การสาธิต (หาปุ่มจากชื่อ) — เปลี่ยนข้อความปุ่มแล้วรัน `node run-tests.js` และการสาธิตแบบอัตโนมัติด้วย ([testing.md](testing.md))

ตรวจกับโค้ดล่าสุด: 2026-12-25 (commit e00562c)
