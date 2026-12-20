<!-- สร้างโดย wiki/tools/gen-reference.js — ห้ามแก้มือ รันสคริปต์ใหม่แทน -->
# API ทั้งหมด

5 endpoint จาก 2 ไฟล์ route · เรียงตามลำดับ mount ใน server.js (ลำดับนี้มีผล: /api/coop/* ถูกจับก่อน /api/*)

| Method | Path | Middleware | Controller | ไฟล์ |
|---|---|---|---|---|
| GET | `/api/teacher/me` | verifyToken · verifyRole('teacher') | ctrl.getMe | routes/teacherRoutes.js |
| POST | `/api/teacher/x` | verifyToken · verifyRole('staff') | ctrl.fn | routes/teacherRoutes.js |
| GET | `/api/teachers/me` | verifyToken · verifyRole('teacher') | ctrl.getMe | routes/teacherRoutes.js |
| POST | `/api/teachers/x` | verifyToken · verifyRole('staff') | ctrl.fn | routes/teacherRoutes.js |
| POST | `/api/feedback` | verifyToken · upload.single('file') | (inline) | routes/feedbackRoutes.js |

| เก่า |
