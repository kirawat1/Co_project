<!-- สร้างโดย wiki/tools/gen-reference.js — ห้ามแก้มือ รันสคริปต์ใหม่แทน -->
# ตารางในฐานข้อมูล

30 ตาราง จาก backend/prisma/schema.prisma

## User

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| username | String | @unique |  |
| password | String? |  |  |
| passwordEnc | String? | @db.Text |  |
| email | String? |  |  |
| role | Role | @default(student) |  |
| tokenVersion | Int | @default(0) |  |
| provider | String | @default("credentials") |  |
| kkuAccessToken | String? | @db.Text |  |
| student | Student? |  |  |
| teacher | Teacher? |  |  |
| staffProfile | StaffProfile? |  |  |
| companies | Company[] |  |  |
| mentors | Mentor[] |  |  |
| createdContacts | CompanyContact[] | @relation("ContactCreatedBy") |  |
| notifications | Notification[] |  |  |
| feedbacks | Feedback[] |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## SystemConfig

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| key | String | @unique | เช่น 'EVALUATION_FORMS' |
| value | String | @db.Text | เก็บข้อมูลเป็น JSON String |
| updatedAt | DateTime | @updatedAt |  |

## Student

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| studentId | String | @unique |  |
| prefix | Prefix? |  |  |
| firstName | String |  |  |
| lastName | String |  |  |
| firstNameEn | String? |  |  |
| lastNameEn | String? |  |  |
| major | String? |  |  |
| year | String? |  |  |
| phone | String? |  |  |
| email | String? |  |  |
| studyProgram | StudyProgram? |  |  |
| gpa | Float? | @default(0.00) |  |
| activityUnit | Int | @default(0) |  |
| apiSyncedAt | DateTime? |  |  |
| advisorName | String? |  | ชื่ออาจารย์ที่ปรึกษา |
| jobPosition | String? |  | ตำแหน่งงานที่สนใจ/สมัคร |
| deletedAt | DateTime? |  | null = active, set = soft-deleted (in trash) |
| generalAdvisorId | Int? |  |  |
| coopAdvisorId | Int? |  |  |
| generalAdvisor | Teacher? | @relation("GeneralAdvisor", fields: [generalAdvisorId], references: [id], onDelete: SetNull) |  |
| coopAdvisor | Teacher? | @relation("CoopAdvisor", fields: [coopAdvisorId], references: [id], onDelete: SetNull) |  |
| userId | Int | @unique |  |
| user | User | @relation(fields: [userId], references: [id]) |  |
| coop | StudentCoop? |  |  |
| documents | Document[] |  |  |
| emails | StudentEmail[] |  |  |
| visits | Visit[] |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |
| coopApplicationForm | CoopApplicationForm? |  |  |
| t002Form | CoopT002Form? |  |  |
| t003Form | CoopT003Form? |  |  |
| supervisionAppointment | SupervisionAppointment? |  |  |

## StudentCoop

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| studentId | Int | @unique |  |
| student | Student | @relation(fields: [studentId], references: [id], onDelete: Cascade) |  |
| status | CoopStatus | @default(APPLYING) |  |
| teacherCheckComment | String? | @db.Text |  |
| teacherCheckDate | DateTime? |  |  |
| companyId | String? |  | ยังเป็น Optional เพราะตอนสมัครครั้งแรกอาจยังไม่เลือก |
| company | Company? | @relation(fields: [companyId], references: [id]) |  |
| jobPosition | String? |  | ตำแหน่งที่สมัคร |
| t000Status | DocStatus | @default(WAITING) |  |
| t000Comment | String? | @db.Text |  |
| staffCheckComment | String? | @db.Text | เหตุผลที่ให้แก้เอกสาร (EDITS_REQUIRED) |
| reqDocNumber | String? |  |  |
| reqLetterBatch | String? |  | id หนังสือรวม (null = หนังสือเดี่ยว) |
| reqDocDate | DateTime? |  | วันที่ออกหนังสือ |
| reqLetterUrl | String? |  | ไฟล์ PDF ออกเอกสารยื่นสหกิจ |
| reqLetterPendingAt | DateTime? |  |  |
| reqLetterDraftNumber | String? |  |  |
| reqLetterDraftDate | DateTime? |  |  |
| reqLetterDelivery | String? |  | วิธีส่งหนังสือให้บริษัท: STUDENT = นักศึกษานำไปยื่นเอง · STAFF = เจ้าหน้าที่จัดส่งให้แล้ว |
| acceptanceFileUrl | String? |  | ไฟล์ใบตอบรับจากบริษัท (หน้า 13) |
| actualStartDate | DateTime? |  | วันเริ่มงานจริง |
| actualEndDate | DateTime? |  | วันจบงานจริง |
| placeDocNumber | String? |  |  |
| placeLetterBatch | String? |  | id หนังสือรวม (null = หนังสือเดี่ยว) |
| placeDocDate | DateTime? |  | วันที่ออกหนังสือส่งตัว |
| placeLetterUrl | String? |  | ไฟล์ PDF ส่งตัว |
| placeLetterPendingAt | DateTime? |  |  |
| placeLetterDraftNumber | String? |  |  |
| placeLetterDraftDate | DateTime? |  |  |
| placeLetterDelivery | String? |  | STUDENT \| STAFF (เหมือน reqLetterDelivery) |
| mentors | Mentor[] |  |  |
| contacts | CompanyContact[] | @relation("CoopContacts") |  |
| deadlineExtensions | Json? |  |  |
| submittedSteps | Json? |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |
| coopPeriod | CoopPeriod? | @relation(fields: [coopPeriodId], references: [id]) |  |
| coopPeriodId | Int? |  |  |

## CoopPeriod

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| academicYear | String |  | ปีการศึกษา เช่น "2569" |
| semester | Int |  | ภาคการศึกษา เช่น 1, 2, 3 |
| startDate | DateTime |  |  |
| endDate | DateTime |  |  |
| deadlines | Json? |  |  |
| studentCoops | StudentCoop[] |  |  |
| majors | CoopPeriodMajor[] |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## CoopApplicationForm

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| studentId | Int | @unique |  |
| student | Student | @relation(fields: [studentId], references: [id], onDelete: Cascade) |  |
| contactAddress | String? | @db.Text |  |
| contactAddrNo | String? |  |  |
| contactMoo | String? |  |  |
| contactSoi | String? |  |  |
| contactRoad | String? |  |  |
| contactSubDistrict | String? |  |  |
| contactDistrict | String? |  |  |
| contactProvince | String? |  |  |
| contactZipcode | String? |  |  |
| contactPhone | String? |  |  |
| contactEmail | String? |  |  |
| emergencyName | String? |  |  |
| emergencyRelation | String? |  |  |
| emergencyJob | String? |  |  |
| emergencyWorkplace | String? |  |  |
| emergencyAddress | String? | @db.Text |  |
| emerAddrNo | String? |  |  |
| emerMoo | String? |  |  |
| emerSoi | String? |  |  |
| emerRoad | String? |  |  |
| emerSubDistrict | String? |  |  |
| emerDistrict | String? |  |  |
| emerProvince | String? |  |  |
| emerZipcode | String? |  |  |
| emergencyPhone | String? |  |  |
| emergencyEmail | String? |  |  |
| startDate | DateTime? |  |  |
| endDate | DateTime? |  |  |
| careerObjective1 | String? |  |  |
| careerObjective2 | String? |  |  |
| careerObjective3 | String? |  |  |
| gradeSheetUrl | String? |  |  |
| photoPath | String? |  |  |
| updatedAt | DateTime | @updatedAt |  |

## CoopCriteria

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | String | @id @default(uuid()) |  |
| major | String | @unique |  |
| nameTh | String? |  |  |
| updatedAt | DateTime | @updatedAt |  |
| coopTeachers | CoopTeacherMajor[] |  |  |
| docRequirementRules | DocumentRequirementMajor[] |  |  |
| coopPeriods | CoopPeriodMajor[] |  |  |

## CoopPeriodMajor

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| periodId | Int |  |  |
| major | String |  |  |
| startDate | DateTime |  |  |
| endDate | DateTime |  |  |
| isActive | Boolean | @default(false) |  |
| supervisionStartDate | DateTime? |  |  |
| supervisionEndDate | DateTime? |  |  |
| isSupervisionOpen | Boolean | @default(false) |  |
| deadlines | Json? |  |  |
| updatedAt | DateTime | @updatedAt |  |
| period | CoopPeriod | @relation(fields: [periodId], references: [id], onDelete: Cascade) |  |
| criteria | CoopCriteria | @relation(fields: [major], references: [major], onDelete: Cascade, onUpdate: Cascade) |  |

## DocumentRequirementMajor

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| requirementId | Int |  |  |
| major | String |  |  |
| excluded | Boolean | @default(false) |  |
| requirement | DocumentRequirement | @relation(fields: [requirementId], references: [id], onDelete: Cascade) |  |
| criteria | CoopCriteria | @relation(fields: [major], references: [major], onDelete: Cascade, onUpdate: Cascade) |  |

## CoopTeacherMajor

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| teacherId | Int |  |  |
| major | String |  |  |
| teacher | Teacher | @relation(fields: [teacherId], references: [id], onDelete: Cascade) |  |
| criteria | CoopCriteria | @relation(fields: [major], references: [major], onDelete: Cascade, onUpdate: Cascade) |  |

## Company

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | String | @id @default(uuid()) |  |
| name | String |  |  |
| nameEn | String? |  |  |
| address | String? | @db.Text |  |
| addressNo | String? |  | เลขที่ |
| moo | String? |  | หมู่ |
| soi | String? |  | ซอย |
| road | String? |  | ถนน |
| subDistrict | String? |  | ตำบล/แขวง |
| district | String? |  | อำเภอ/เขต |
| province | String? |  | จังหวัด |
| zipcode | String? |  | รหัสไปรษณีย์ |
| fax | String? |  | โทรสาร |
| phone | String? |  |  |
| email | String? |  |  |
| website | String? |  |  |
| pastYears | String? |  |  |
| contactPerson | String? |  |  |
| contactPosition | String? |  |  |
| mentors | Mentor[] |  |  |
| contacts | CompanyContact[] |  |  |
| studentCoops | StudentCoop[] |  |  |
| createdById | Int? |  |  |
| createdBy | User? | @relation(fields: [createdById], references: [id]) |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## Mentor

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | String | @id @default(uuid()) |  |
| firstName | String |  |  |
| lastName | String |  |  |
| department | String? |  |  |
| position | String? |  |  |
| email | String? |  |  |
| phone | String? |  |  |
| companyId | String |  |  |
| company | Company | @relation(fields: [companyId], references: [id], onDelete: Cascade) |  |
| studentCoops | StudentCoop[] |  |  |
| createdById | Int? |  |  |
| createdBy | User? | @relation(fields: [createdById], references: [id]) |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## CompanyContact

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | String | @id @default(uuid()) |  |
| firstName | String |  |  |
| lastName | String | @default("") |  |
| position | String? |  |  |
| department | String? |  | ทีม/แผนก — บริษัทใหญ่มี HR แยกตามทีม |
| email | String? |  |  |
| phone | String? |  |  |
| companyId | String |  |  |
| company | Company | @relation(fields: [companyId], references: [id], onDelete: Cascade) |  |
| studentCoops | StudentCoop[] | @relation("CoopContacts") |  |
| createdById | Int? |  |  |
| createdBy | User? | @relation("ContactCreatedBy", fields: [createdById], references: [id], onDelete: SetNull) |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## Teacher

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| prefix | String? |  |  |
| firstName | String |  |  |
| lastName | String |  |  |
| email | String | @unique |  |
| phone | String? |  |  |
| faculty | String? |  |  |
| major | String? |  |  |
| isCoopTeacher | Boolean | @default(false) |  |
| userId | Int | @unique |  |
| user | User | @relation(fields: [userId], references: [id]) |  |
| visits | Visit[] |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |
| supervisionAppointments | SupervisionAppointment[] |  |  |
| coSupervisions | SupervisionCoTeacher[] |  |  |
| coopMajors | CoopTeacherMajor[] |  |  |
| generalAdvisees | Student[] | @relation("GeneralAdvisor") |  |
| coopAdvisees | Student[] | @relation("CoopAdvisor") |  |

## StaffProfile

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| userId | Int | @unique |  |
| user | User | @relation(fields: [userId], references: [id], onDelete: Cascade) |  |
| firstName | String |  |  |
| lastName | String |  |  |
| phone | String? |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## Visit

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| date | DateTime |  |  |
| time | String? |  |  |
| location | String? |  |  |
| note | String? |  |  |
| status | String | @default("scheduled") |  |
| studentId | Int |  |  |
| student | Student | @relation(fields: [studentId], references: [id], onDelete: Cascade) |  |
| teacherId | Int |  |  |
| teacher | Teacher | @relation(fields: [teacherId], references: [id]) |  |
| createdAt | DateTime | @default(now()) |  |

## Document

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| studentId | Int |  |  |
| student | Student | @relation(fields: [studentId], references: [id], onDelete: Cascade) |  |
| name | String |  |  |
| path | String |  |  |
| rejectReason | String? |  |  |
| type | String? |  | เช่น "T000", "PLACEMENT_LETTER", "OTHER" |
| status | DocStatus | @default(WAITING) |  |
| uploadedAt | DateTime | @default(now()) |  |

## DocumentRequirement

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| docKey | String | @unique | เช่น "CP-T000", "CP-TRANSCRIPT" |
| title | String |  | เช่น "ใบสมัครงานสหกิจศึกษา (T000)" |
| description | String? |  | คำอธิบายเพิ่มเติม (ถ้ามี) |
| isRequired | Boolean | @default(true) | บังคับอัปโหลดหรือไม่ |
| isActive | Boolean | @default(true) | เปิด/ปิด การใช้งาน |
| majorRules | DocumentRequirementMajor[] |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## StudentEmail

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| email | String |  |  |
| primary | Boolean | @default(false) |  |
| studentId | Int |  |  |
| student | Student | @relation(fields: [studentId], references: [id], onDelete: Cascade) |  |

## Announcement

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | String | @id @default(uuid()) |  |
| title | String |  |  |
| body | String? | @db.Text |  |
| date | DateTime |  |  |
| year | String |  |  |
| linkUrl | String? |  |  |
| targetMajors | Json | @default("[]") |  |
| files | AnnFile[] |  |  |
| pinned | Boolean | @default(false) | ปักหมุดไว้บนสุดของห้อง |
| authorId | Int? |  | ผู้โพสต์ (User.id) — ประกาศเก่าไม่มี |
| publishAt | DateTime? |  | ตั้งเวลาเผยแพร่ — null = เผยแพร่ทันที |
| notifiedAt | DateTime? |  | ส่งแจ้งเตือนนักศึกษาแล้ว — กันส่งซ้ำ (งานตั้งเวลาเช็กทุกนาที) |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @default(now()) @updatedAt |  |

## AnnFile

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | String | @id @default(uuid()) |  |
| announcementId | String |  |  |
| announcement | Announcement | @relation(fields: [announcementId], references: [id], onDelete: Cascade) |  |
| name | String |  |  |
| mime | String |  |  |
| path | String |  |  |

## SystemAsset

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| key | String | @id | ตัวระบุ เช่น 'KRUT', 'SIGNATURE', 'PROJECT_DETAILS', 'ACCEPTANCE_FORM' |
| label | String |  | ชื่อแสดงผล เช่น 'ตราครุฑ', 'รายละเอียดโครงการ' |
| path | String |  | path ไฟล์บน server |
| mimeType | String? |  | เก็บว่าเป็น pdf หรือ png |
| updatedAt | DateTime | @updatedAt |  |

## CoopT002Form

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| studentId | Int | @unique |  |
| student | Student | @relation(fields: [studentId], references: [id], onDelete: Cascade) |  |
| companyNameTh | String? |  |  |
| companyNameEn | String? |  |  |
| addressNo | String? |  |  |
| moo | String? |  |  |
| soi | String? |  |  |
| road | String? |  |  |
| subDistrict | String? |  |  |
| district | String? |  |  |
| province | String? |  |  |
| zipcode | String? |  |  |
| companyPhone | String? |  |  |
| companyFax | String? |  |  |
| companyEmail | String? |  |  |
| managerName | String? |  |  |
| managerPosition | String? |  |  |
| managerPhone | String? |  |  |
| managerFax | String? |  |  |
| managerEmail | String? |  |  |
| coordinatorType | String? |  |  |
| coordName | String? |  |  |
| coordPosition | String? |  |  |
| coordDept | String? |  |  |
| coordPhone | String? |  |  |
| coordFax | String? |  |  |
| coordEmail | String? |  |  |
| supervisorName | String? |  |  |
| supervisorPosition | String? |  |  |
| supervisorDept | String? |  |  |
| supervisorPhone | String? |  |  |
| supervisorFax | String? |  |  |
| supervisorEmail | String? |  |  |
| extraSupervisors | String? | @db.Text |  |
| jobPosition | String? |  |  |
| jobDescription | String? | @db.Text |  |
| accommodationAddress | String? | @db.Text |  |
| accomAddrNo | String? |  |  |
| accomMoo | String? |  |  |
| accomSoi | String? |  |  |
| accomRoad | String? |  |  |
| accomSubDistrict | String? |  |  |
| accomDistrict | String? |  |  |
| accomProvince | String? |  |  |
| accomZipcode | String? |  |  |
| accommodationPhone | String? |  |  |
| emergencyName | String? |  |  |
| emergencyAddress | String? | @db.Text |  |
| emerAddrNo | String? |  |  |
| emerMoo | String? |  |  |
| emerSoi | String? |  |  |
| emerRoad | String? |  |  |
| emerSubDistrict | String? |  |  |
| emerDistrict | String? |  |  |
| emerProvince | String? |  |  |
| emerZipcode | String? |  |  |
| emergencyPhone | String? |  |  |
| emergencyFax | String? |  |  |
| emergencyEmail | String? |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## CoopT003Form

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| studentId | Int | @unique |  |
| student | Student | @relation(fields: [studentId], references: [id], onDelete: Cascade) |  |
| reportTitleTh | String? | @db.Text |  |
| reportTitleEn | String? | @db.Text |  |
| objectives | String? | @db.Text |  |
| expectedOutcomes | String? | @db.Text |  |
| significance | String? | @db.Text |  |
| references | String? | @db.Text |  |
| methodology | String? | @db.Text |  |
| scope | String? | @db.Text |  |
| otherSuggestions | String? | @db.Text |  |
| workPlan | Json? |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## SupervisionAppointment

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| studentId | Int | @unique | 1 นศ. ต่อ 1 การนัดหมาย |
| teacherId | Int |  | อาจารย์ผู้นิเทศ |
| coTeacherName | String? | @db.Text |  |
| proposedDates | String | @db.Text |  |
| supervisionType | SupervisionType |  | ออนไลน์ หรือ ออนไซต์ |
| confirmedDate | DateTime? |  | วันที่อาจารย์เลือก (ถ้ามี) |
| confirmedEndDate | DateTime? |  |  |
| rejectReason | String? | @db.Text | เหตุผลที่ให้ นศ. เลือกใหม่ |
| status | SupervisionStatus | @default(PENDING_TEACHER) |  |
| officialLetterPath | String? |  |  |
| letterDocNumber | String? |  | เลขที่หนังสือขอนิเทศ เช่น "660301.26.6.2/1234" — ห้ามซ้ำข้ามฉบับ (ตรวจใน controller) · หนังสือรวมของกลุ่มนัด (groupId) ใช้เลขเดียวกัน |
| letterDocDate | DateTime? |  |  |
| letterPendingAt | DateTime? |  |  |
| letterDraftNumber | String? |  |  |
| letterDraftDate | DateTime? |  |  |
| onlineLink | String? | @db.Text |  |
| groupId | String? |  | UUID เชื่อม appointment ที่นัดพร้อมกัน (null = นัดเดี่ยว) |
| evalSentAt | DateTime? |  | ส่งลิงก์แบบประเมินการนิเทศให้อาจารย์ผู้นิเทศแล้วเมื่อไร (null = ยังไม่ส่ง) |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |
| student | Student | @relation(fields: [studentId], references: [id], onDelete: Cascade) |  |
| teacher | Teacher | @relation(fields: [teacherId], references: [id]) |  |
| coTeachers | SupervisionCoTeacher[] |  |  |

## SupervisionCoTeacher

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| appointmentId | Int |  |  |
| teacherId | Int |  |  |
| availableDates | String? | @db.Text |  |
| respondedAt | DateTime? |  |  |
| appointment | SupervisionAppointment | @relation(fields: [appointmentId], references: [id], onDelete: Cascade) |  |
| teacher | Teacher | @relation(fields: [teacherId], references: [id], onDelete: Cascade) |  |

## Notification

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| userId | Int |  |  |
| user | User | @relation(fields: [userId], references: [id], onDelete: Cascade) |  |
| type | String |  |  |
| title | String |  |  |
| message | String |  |  |
| link | String |  |  |
| isRead | Boolean | @default(false) |  |
| relatedId | String? |  |  |
| createdAt | DateTime | @default(now()) |  |

## AuditLog

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| createdAt | DateTime | @default(now()) |  |
| userId | Int? |  | null = ยังไม่ได้ล็อกอิน เช่น พยายามเข้าสู่ระบบแล้วไม่ผ่าน |
| role | String? | @db.VarChar(20) |  |
| actorName | String? | @db.VarChar(200) | ชื่อผู้ทำ ณ เวลานั้น |
| action | String | @db.VarChar(200) | ชื่อการกระทำภาษาไทย |
| method | String | @db.VarChar(10) |  |
| path | String | @db.VarChar(300) |  |
| targetType | String? | @db.VarChar(50) | นักศึกษา / นัดนิเทศ / บริษัท ... |
| targetId | String? | @db.VarChar(50) |  |
| targetName | String? | @db.VarChar(200) | ชื่อเป้าหมายที่คนอ่านออก เช่น "6430212186 นายดำ แดง" (ให้ใคร) |
| statusCode | Int |  |  |
| ip | String? | @db.VarChar(64) |  |
| detail | String? | @db.Text | ข้อมูลที่ส่งมาแบบย่อ (ตัดรหัสผ่าน/โทเคน/ไฟล์ออก) |

## Feedback

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| id | Int | @id @default(autoincrement()) |  |
| userId | Int |  |  |
| user | User | @relation(fields: [userId], references: [id], onDelete: Cascade) |  |
| role | String | @db.VarChar(20) |  |
| kind | String | @db.VarChar(20) | BUG = บัค · SUGGEST = ข้อเสนอแนะ |
| message | String | @db.Text |  |
| pagePath | String? | @db.VarChar(300) | หน้าที่เปิดอยู่ตอนแจ้ง |
| contextNote | String? | @db.VarChar(300) | สถานะสหกิจ/ข้อมูลประกอบ ณ เวลานั้น |
| userAgent | String? | @db.VarChar(300) |  |
| imagePath | String? | @db.VarChar(300) | ภาพหน้าจอที่แนบมา (ไม่บังคับ) |
| status | String | @default("NEW") @db.VarChar(20) | NEW \| IN_PROGRESS \| RESOLVED |
| staffReply | String? | @db.Text |  |
| handledById | Int? |  | ไม่ผูก relation เพราะบัญชีอาจถูกลบ — เก็บชื่อไว้ด้วย |
| handledName | String? | @db.VarChar(200) |  |
| handledAt | DateTime? |  |  |
| createdAt | DateTime | @default(now()) |  |
| updatedAt | DateTime | @updatedAt |  |

## DocNumberLock

| ฟิลด์ | ชนิด | คุณสมบัติ | คำอธิบาย |
|---|---|---|---|
| kind | String |  | REQ \| PLACE \| SUPERVISION |
| number | String |  |  |
| createdAt | DateTime | @default(now()) |  |
