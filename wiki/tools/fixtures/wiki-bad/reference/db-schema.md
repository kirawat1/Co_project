<!-- สร้างโดย wiki/tools/gen-reference.js — ห้ามแก้มือ รันสคริปต์ใหม่แทน -->
# ตารางในฐานข้อมูล

1 ตาราง จาก backend/prisma/schema.prisma

## Student

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| studentId | String | @unique | รหัสนักศึกษา |
| coop | StudentCoop? |  |  |

| เก่า |
