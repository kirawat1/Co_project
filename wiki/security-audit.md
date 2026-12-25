# ความปลอดภัยและบันทึกการใช้งาน

## ทำอะไร

การเข้าสู่ระบบ (JWT) · กันการยิงคำขอถี่ · CORS · header ความปลอดภัย · บันทึกการใช้งาน (ใครทำอะไร เมื่อไร กับใคร)

## ทำงานอย่างไร

### เข้าสู่ระบบ

- `POST /api/auth/signin` (+ Google login) → token JWT ([session.js](../backend/utils/session.js#L8) `signSession`) อายุ: "จดจำฉัน" 30 วัน · ไม่จดจำ 8 ชั่วโมง · ค่าเริ่ม 7 วัน
- token ฝังเลข `tv` (tokenVersion) — เปลี่ยน/รีเซ็ตรหัสผ่านเพิ่มเลขนี้ token เก่าทุกเครื่องใช้ไม่ได้ทันที (`revokeSessions`) · ทุกคำขอตรวจกับฐานข้อมูล ([roles.md](roles.md))
- กันเดารหัส ([authRoutes.js](../backend/routes/authRoutes.js#L17)): ต่อ IP 1000 ครั้งที่ล้มเหลว / ต่อบัญชี 30 ครั้งที่ล้มเหลว ในช่วงเวลา (สำเร็จไม่นับ)
- กติการหัสผ่าน ([validatePassword.js](../backend/utils/validatePassword.js)) · เจ้าหน้าที่ต้องใช้รหัสแข็งแรง
- รหัสผ่านเก็บเป็น bcrypt · บางบทบาทเก็บสำเนาเข้ารหัส (`passwordEnc`, [passwordVault.js](../backend/utils/passwordVault.js) — ใช้กุญแจจาก env) ให้เจ้าหน้าที่ "ดูรหัส" ให้คนที่ลืมได้
- token ใน `localStorage["coop.token"]` · cookie `coop_file` สำหรับเปิดไฟล์ ([files-uploads.md](files-uploads.md)) · token เฉพาะงาน (`purpose`, เช่น ลิงก์ดาวน์โหลด zip) ใช้แทน login ไม่ได้

### คำขอทั่วไป

- **rate limit** ([rateLimit.js](../backend/middlewares/rateLimit.js#L21) `createApiLimiter`): 2000 คำขอ/15 นาที (`API_RATE_LIMIT_MAX`) นับ **ต่อผู้ใช้** ที่ login (ยังไม่ login = ต่อ IP — [L8](../backend/middlewares/rateLimit.js#L8) `rateLimitKey`) · การเข้า/ออกจากระบบไม่นับในเพดานนี้
- `trust proxy` = 2 (ngrok → nginx) ให้เห็น IP จริง
- **helmet** header ความปลอดภัย · **CORS** อนุญาตเฉพาะ `FRONTEND_URL` (หลายค่าคั่นจุลภาค) — เว็บอื่นเรียก = 403 (เดิม 500)
- **errorHandler** ([errorHandler.js](../backend/middlewares/errorHandler.js)) ปิดท้าย: ไฟล์ใหญ่เกิน → 413 · ไฟล์/คำขอผิดรูป → 400 · CORS → 403 · อื่น ๆ → 500
- id จาก URL/body ตรวจด้วย `isDbId` ([dbId.js](../backend/utils/dbId.js)) ก่อนส่งให้ Prisma

### บันทึกการใช้งาน (`/admin/logs`, เจ้าหน้าที่เท่านั้น)

- [auditLogger.js](../backend/middlewares/auditLogger.js#L205) `auditLogger` ครอบทุก `/api`: บันทึกทุก POST/PUT/PATCH/DELETE + การเข้าสู่ระบบ + GET บางเส้น (เช่น ดูรหัสผ่าน · ส่งออก)
  - เก็บ: เวลา · ผู้ทำ (ชื่อ+บทบาท) · การกระทำ (ข้อความไทย) · เป้าหมาย (นักศึกษา/เอกสาร) · ผลลัพธ์ (สำเร็จ/รหัสผิดพลาด) · รายละเอียด (body ที่ตัดข้อมูลลับ เช่น รหัสผ่าน = `[ซ่อน]`) · IP
  - controller เติมรายละเอียดเพิ่มได้ด้วย `setAuditDetail(res, {...})` ([auditActions.js](../backend/utils/auditActions.js)) เช่น "ออกหนังสือส่งตัว เลขที่ … (พิมพ์ซ้ำ)"
- เก็บ 365 วัน (`startLogRetentionJob`) · หน้าเว็บค้นหา/กรองตามคน วันที่ บทบาท เฉพาะเรื่องเอกสาร เฉพาะที่ไม่สำเร็จ · ส่งออก Excel · ไม่มีปุ่มแก้/ลบ

## ทำไมถึงเป็นแบบนี้

- rate limit ต่อผู้ใช้ (2026-10-22): นักศึกษาแชร์ IP มหาวิทยาลัย/VPN — นับต่อ IP เคยบล็อกทั้งกลุ่มช่วงใกล้ปิดส่ง
- ไม่มี login limiter ต่อ IP แบบเข้ม: เหตุผลเดียวกัน (ใช้ต่อบัญชีแทน)
- tokenVersion (2026-10-17): เปลี่ยนรหัสแล้วเครื่องที่ถูกยืมไปยังใช้งานต่อได้
- `JWT_SECRET` ถูกเปลี่ยนแล้วหลังไฟล์ .env หลุด (ดู [ops.md](ops.md))

## โค้ดที่เกี่ยวข้อง

- [authController.js](../backend/controllers/authController.js) `signIn` · [authRoutes.js](../backend/routes/authRoutes.js) `loginPerAccount`
- [session.js](../backend/utils/session.js) `signSession` · `checkSession` · `revokeSessions`
- [rateLimit.js](../backend/middlewares/rateLimit.js) · [auditLogger.js](../backend/middlewares/auditLogger.js) `auditLogger` · `setAuditDetail`
- [A_Logs.tsx](../Frontend/src/components/A_Logs.tsx)

## ระวัง

- ช่องใหม่ที่เป็นข้อมูลลับใน body ต้องเพิ่มในตัวตัดข้อมูลลับของ auditLogger
- ตรวจหน้าเว็บอัตโนมัติจำนวนมากในเครื่อง → ตั้ง `API_RATE_LIMIT_MAX` สูงขึ้น ไม่งั้นโดนบล็อกเงียบ ๆ
- ห้ามใส่ค่าใน `.env` (JWT_SECRET, DATABASE_URL, กุญแจ vault) ลงวิกิหรือโค้ด

ตรวจกับโค้ดล่าสุด: 2026-12-25 (commit e00562c)
