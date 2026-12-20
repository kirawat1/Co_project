# วิกิระบบสหกิจ

วิกินี้อธิบายว่าระบบทำงานอย่างไรและทำไม — อยู่ใน git (ตั้งแต่ 2026-12-20 · เดิมเก็บในเครื่องเท่านั้น) ให้คนที่เอาโปรเจกต์ไปศึกษาต่ออ่านได้ · ภาษาไทย ชื่อในโค้ดเป็นภาษาอังกฤษ · ห้ามใส่รหัสผ่าน/ค่าใน `.env` ลงวิกิ

## วิธีใช้

- **เริ่มที่** [overview.md](overview.md) → [roles.md](roles.md) → [coop-flow.md](coop-flow.md) แล้วค่อยเปิดหน้าตามเรื่องที่สนใจ
- ทุกหน้ามี 6 ส่วน: ทำอะไร · ทำงานอย่างไร · ทำไมถึงเป็นแบบนี้ · โค้ดที่เกี่ยวข้อง · ระวัง · วันที่ตรวจกับโค้ดล่าสุด
- ลิงก์โค้ดกดเปิดไฟล์ได้ (ชี้บรรทัดถ้ามี `#Lnn`) · ชื่อในวงเล็บ \`…\` หลังลิงก์ = ฟังก์ชันที่ควรหาเจอในไฟล์นั้น
- **ตาราง reference/ สร้างจากโค้ด ห้ามแก้มือ** — รันสคริปต์แทน
- แผนภาพ mermaid: preview ของ VS Code ต้องลงส่วนเสริม "Markdown Preview Mermaid Support" (ไม่ลงก็อ่านเป็นข้อความได้)

## คำสั่ง

```
node wiki/tools/gen-reference.js     สร้าง reference/ ใหม่ (หลังแก้ route / schema / enum)
node wiki/tools/check-wiki.js        ตรวจว่าลิงก์ บรรทัด ฟังก์ชัน และ reference ยังตรงกับโค้ด
node --test wiki/tools/tools.test.js เทสต์ของสองสคริปต์ข้างบน
```

## สารบัญ

### เริ่มต้น
- [overview.md](overview.md) — ภาพรวม: ส่วนประกอบ เส้นทางของคำขอ โครงโฟลเดอร์ การรัน
- [roles.md](roles.md) — บทบาทและสิทธิ์ · ขอบเขตหลักสูตร
- [coop-flow.md](coop-flow.md) — เส้นทางสถานะสหกิจ ใครเปลี่ยนสถานะไหน

### ขั้นตอนสหกิจ
- [application.md](application.md) — ยื่นคำร้องและการพิจารณา
- [t000.md](t000.md) — เอกสารสมัคร T000 · ใบตอบรับ
- [letters.md](letters.md) — หนังสือราชการ · เลขที่ · รอลงนาม · หนังสือรวม
- [internship-forms.md](internship-forms.md) — T002/T003 · T005–T008
- [supervision.md](supervision.md) — นัดนิเทศ · อาจารย์ร่วม · นัดพร้อมกัน · แบบประเมิน

### การตั้งค่าและข้อมูล
- [rounds-deadlines.md](rounds-deadlines.md) — รอบ · ปฏิทินกำหนดส่ง · ขยายเวลา
- [curricula.md](curricula.md) — หลายหลักสูตร · ค่าตั้งเฉพาะหลักสูตร · ความพร้อม
- [people-data.md](people-data.md) — นักศึกษา (นำเข้า Excel) · อาจารย์ · บริษัท/ผู้ติดต่อ/พี่เลี้ยง
- [notifications.md](notifications.md) — แจ้งเตือน · งานค้าง · ประกาศ

### ระบบ
- [files-uploads.md](files-uploads.md) — อัปโหลด · สิทธิ์เปิดไฟล์
- [security-audit.md](security-audit.md) — JWT · rate limit · CORS · บันทึกการใช้งาน
- [frontend.md](frontend.md) — โครง frontend · ตัวช่วยร่วม
- [ops.md](ops.md) — VM · deploy · สำรองข้อมูล · เครือข่าย
- [testing.md](testing.md) — เทสต์ · การสาธิต

### อ้างอิง
- [decisions.md](decisions.md) — กติกาที่ผู้ใช้ตัดสินแล้ว (ถามก่อนเปลี่ยน)
- [gotchas.md](gotchas.md) — เรื่องที่พลาดง่าย
- [reference/api-routes.md](reference/api-routes.md) — API ทั้งหมด (สร้างจากโค้ด)
- [reference/db-schema.md](reference/db-schema.md) — ตารางในฐานข้อมูล (สร้างจากโค้ด)
- [reference/statuses.md](reference/statuses.md) — enum ทั้งหมด (สร้างจากโค้ด)
- [log.md](log.md) — บันทึกการอัปเดตวิกิ
