# เครื่องจริง · deploy · สำรองข้อมูล

## ทำอะไร

สรุปว่าระบบรันจริงอย่างไรและดูแลอย่างไร — **ขั้นตอนละเอียดอยู่ใน `docs/` (ต้นฉบับ)** หน้านี้ชี้ทางเท่านั้น · สถานะว่า VM รันโค้ด commit ไหนอยู่ บันทึกในความจำของ Claude (deploy-status) ไม่ใช่ที่นี่

## ทำงานอย่างไร

### เครื่องจริง

- Windows VM ของวิทยาลัย · โดเมน `coop.computing.kku.ac.th` (มี proxy nginx ของมหาวิทยาลัยอยู่หน้าอีกชั้น)
- ส่วนประกอบ: MySQL 8.4 (ฐาน `coop_mysql_db`, ผู้ใช้แอปมีสิทธิ์เฉพาะฐานนี้) · backend รันด้วย PM2 (`coop-backend`) · nginx เสิร์ฟ frontend ที่ build แล้ว + ส่ง `/api`, `/uploads` ไป backend · ngrok (โหมดเดิม/redirect ลิงก์เก่า)
- เครือข่าย KKU ต้อง login — มีสคริปต์ login อัตโนมัติ + ตัวเฝ้าทุก 15 นาที เพราะ session หลุดเองระหว่างวัน ([network.md](../docs/network.md))
- ติดตั้งเครื่องใหม่: `install-vm.ps1` · `setup-vm.ps1` ([docs/README.md](../docs/README.md))

### deploy ([deploy.ps1](../docs/deploy.ps1))

รันบน VM แบบ **Run as administrator** — ลำดับ:

1. เช็กอินเทอร์เน็ต (login KKU-Net ใหม่ถ้าหลุด)
2. `git pull`
3. `npm install` ของ backend
4. `npx prisma generate` (สั่งตรง ๆ — ห้ามพึ่ง postinstall)
5. `prisma migrate deploy`
6. build frontend
7. restart backend (PM2)

- บาง commit ต้องรันสคริปต์ตามหลัง deploy (`backend/scripts/one-off/*.js`) — ข้อความ commit/CHANGELOG จะบอก · รัน `--dry-run` ก่อนเสมอ
- เมื่อเริ่มเครื่อง: `startup.ps1` (login เครือข่าย + `deploy.ps1 -ServicesOnly`)

### สำรองข้อมูล ([backup.md](../docs/backup.md))

- ทุกคืน 02:00: `mysqldump` → `C:\coop-backups\db\*.sql.gz` (เก็บ 14 วัน) + คัดลอกไฟล์อัปโหลดใหม่ → `C:\coop-backups\uploads\`
- ทุกอาทิตย์ 03:30: ทดสอบกู้ dump ล่าสุดลงฐานชั่วคราว
- ตรวจ: `node backend/scripts/backup.js --verify` · บันทึกผล `C:\coop-backups\backup.log`
- ที่สำรองอยู่ดิสก์เดียวกับ VM — ควรตั้ง `BACKUP_MIRROR_DIR` ไปไดรฟ์อื่น (ไดรฟ์ D: ของ VM เป็น CD-ROM ใช้ไม่ได้) · ตอนนี้ผู้ใช้คัดลอกออกนอกเครื่องเองเป็นระยะ

### สคริปต์ดูแลข้อมูล (`backend/scripts/`)

- `create_user.js` · `hash_password.js` · `backup.js` · `check_data_consistency.js` (ตรวจข้อมูลที่ไม่ควรเกิด อ่านอย่างเดียว)
- `one-off/` แก้ข้อมูลครั้งเดียว (เช่น `fix_thai_letter_filenames.js`, `migrate_internship_forms.js`) · `dev/` สร้างข้อมูลทดสอบ — **ห้ามรันบนเครื่องจริง**

### ค่าใน `.env` ของ backend (ชื่อเท่านั้น)

`DATABASE_URL` · `JWT_SECRET` (บังคับ) · `FRONTEND_URL` · `PORT` · `TRUST_PROXY_HOPS` · `API_RATE_LIMIT_MAX` · กุญแจเข้ารหัสรหัสผ่าน · ค่าสำรองข้อมูล (`BACKUP_*`)

## ทำไมถึงเป็นแบบนี้

- `prisma generate` ตรง ๆ: เคย deploy แล้ว signin 500 (`P2022`) เพราะ postinstall ล้มเงียบเมื่อ PM2 จับไฟล์ DLL ไว้
- ต้องเป็น administrator: PM2 ของบริการเริ่มแบบ elevated — shell ธรรมดาสร้าง daemon ใหม่ซ้อน (เคยค้าง 24 ตัว) และหยุด backend ไม่ได้ → prisma generate ติดล็อก
- `JWT_SECRET` ถูกเปลี่ยนแล้วหลังไฟล์ `.env` เคยหลุด — อย่าขอให้ผู้ใช้วาง `.env` ในแชท

## โค้ดที่เกี่ยวข้อง

- [deploy.ps1](../docs/deploy.ps1) · [startup.ps1](../docs/startup.ps1) · [network-login.js](../docs/network-login.js)
- [backup.js](../backend/scripts/backup.js) · [check_data_consistency.js](../backend/scripts/check_data_consistency.js)
- [nginx.conf](../docs/nginx.conf) · [domain-migration.md](../docs/domain-migration.md)

## ระวัง

- ไฟล์ `.ps1` เขียนภาษาอังกฤษล้วน (ASCII) — PowerShell 5.1 บน VM อ่าน UTF-8 ไม่มี BOM ผิด
- หลัง deploy ที่มีการเปลี่ยน schema ถ้าเจอ `P2022 column does not exist` → สงสัย Prisma Client ค้างก่อน
- อย่าใส่รหัสผ่าน/ค่าใน `.env`/รหัส KKU-Net ลงวิกิ

ตรวจกับโค้ดล่าสุด: 2026-12-25 (commit e00562c)
