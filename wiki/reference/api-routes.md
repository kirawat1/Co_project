<!-- สร้างโดย wiki/tools/gen-reference.js — ห้ามแก้มือ รันสคริปต์ใหม่แทน -->
# API ทั้งหมด

208 endpoint จาก 14 ไฟล์ route · เรียงตามลำดับ mount ใน server.js (ลำดับนี้มีผล: /api/coop/* ถูกจับก่อน /api/*)

| Method | Path | Middleware | Controller | ไฟล์ |
|---|---|---|---|---|
| POST | `/api/auth/signin` | loginPerIp · loginPerAccount | signIn | routes/authRoutes.js |
| POST | `/api/auth/login/google` | loginPerIp | loginWithGoogle | routes/authRoutes.js |
| POST | `/api/auth/logout` |  | logout | routes/authRoutes.js |
| GET | `/api/auth/me` | verifyToken | getProfile | routes/authRoutes.js |
| PUT | `/api/auth/me/password` | verifyToken · verifyRole('student', 'teacher', 'staff') | changeMyPassword | routes/authRoutes.js |
| GET | `/api/companies/search` | verifyToken | companyController.searchCompanies | routes/companyRoutes.js |
| POST | `/api/companies/bulk` | verifyToken · verifyRole('staff') | companyController.bulkImportCompanies | routes/companyRoutes.js |
| GET | `/api/companies` | verifyToken | companyController.getCompanies | routes/companyRoutes.js |
| POST | `/api/companies` | verifyToken · verifyRole('staff', 'teacher', 'student') | companyController.addCompany | routes/companyRoutes.js |
| GET | `/api/companies/contacts` | verifyToken · verifyCoopTeacherOrStaff | companyController.getAllContacts | routes/companyRoutes.js |
| POST | `/api/companies/:companyId/contacts` | verifyToken · verifyRole('staff', 'teacher', 'student') | companyController.addContact | routes/companyRoutes.js |
| PUT | `/api/companies/contacts/:id` | verifyToken · verifyRole('staff', 'teacher', 'student') | companyController.updateContact | routes/companyRoutes.js |
| DELETE | `/api/companies/contacts/:id` | verifyToken · verifyRole('staff', 'teacher', 'student') | companyController.deleteContact | routes/companyRoutes.js |
| PUT | `/api/companies/:id` | verifyToken · verifyRole('staff', 'teacher', 'student') | companyController.updateCompany | routes/companyRoutes.js |
| DELETE | `/api/companies/:id` | verifyToken · verifyRole('staff', 'teacher', 'student') | companyController.deleteCompany | routes/companyRoutes.js |
| POST | `/api/companies/:companyId/mentors` | verifyToken · verifyRole('staff', 'teacher', 'student') | companyController.addMentor | routes/companyRoutes.js |
| PUT | `/api/companies/mentors/:id` | verifyToken · verifyRole('staff', 'teacher', 'student') | companyController.updateMentor | routes/companyRoutes.js |
| DELETE | `/api/companies/mentors/:id` | verifyToken · verifyRole('staff', 'teacher', 'student') | companyController.deleteMentor | routes/companyRoutes.js |
| GET | `/api/announcements` | verifyToken | controller.getAnnouncements | routes/announcementRoutes.js |
| GET | `/api/announcements/rooms` | verifyToken | controller.getRooms | routes/announcementRoutes.js |
| PATCH | `/api/announcements/:id/pin` | verifyToken · verifyCoopTeacherOrStaff | controller.setPinned | routes/announcementRoutes.js |
| POST | `/api/announcements` | verifyToken · verifyCoopTeacherOrStaff · controller.upload.array("attachments") | controller.addOrUpdateAnnouncement | routes/announcementRoutes.js |
| DELETE | `/api/announcements/:id` | verifyToken · verifyCoopTeacherOrStaff | controller.deleteAnnouncement | routes/announcementRoutes.js |
| GET | `/api/students/me` | verifyToken · verifyRole('student') | studentController.getMyProfile | routes/studentRoutes.js |
| PUT | `/api/students/me` | verifyToken · verifyRole('student') | studentController.updateMyProfile | routes/studentRoutes.js |
| GET | `/api/students` | verifyToken · verifyRole('staff', 'teacher') | studentController.getStudents | routes/studentRoutes.js |
| POST | `/api/students/acknowledge-dispatch` | verifyToken · verifyRole('student') | docController.acknowledgeDispatchDownload | routes/studentRoutes.js |
| POST | `/api/students/download-placement-letter` | verifyToken · verifyRole('student') | studentController.downloadPlacementLetter | routes/studentRoutes.js |
| GET | `/api/students/coop-periods/active` | verifyToken | coopPeriodController.getActivePeriod | routes/studentRoutes.js |
| GET | `/api/students/coop-periods` | verifyToken | coopPeriodController.getAllCoopPeriods | routes/studentRoutes.js |
| GET | `/api/students/doc-requirements` | verifyToken | docReqController.getRequirements | routes/studentRoutes.js |
| GET | `/api/coop/departments` | verifyToken | criteriaController.getDepartmentsWithNames | routes/coopRoutes.js |
| POST | `/api/coop/apply` | verifyToken · verifyRole('student') · coopController.upload.array("files") | coopController.submitCoopApplication | routes/coopRoutes.js |
| DELETE | `/api/coop/documents/:id` | verifyToken · verifyRole('student') | coopController.deleteDocument | routes/coopRoutes.js |
| PUT | `/api/coop/status` | verifyToken · verifyRole('staff', 'teacher') | coopController.updateCoopStatus | routes/coopRoutes.js |
| GET | `/api/coop/supervision/me` | verifyToken · verifyRole('student') | supervisionController.getStudentSupervision | routes/coopRoutes.js |
| POST | `/api/coop/supervision/propose` | verifyToken · verifyRole('student') | supervisionController.proposeSupervisionDate | routes/coopRoutes.js |
| GET | `/api/coop/supervision/calendar` | verifyToken | supervisionController.getSupervisionCalendar | routes/coopRoutes.js |
| GET | `/api/coop/supervision/company-queue` | verifyToken · verifyRole("student") | supervisionController.getCompanySupervisionQueue | routes/coopRoutes.js |
| GET | `/api/coop/config/gateway` | verifyToken | configController.getGatewaySettings | routes/coopRoutes.js |
| GET | `/api/coop/config/major-head` | verifyToken | configController.getMajorHead | routes/coopRoutes.js |
| GET | `/api/coop/config/t000` | verifyToken | deadlineConfigController.getT000Config | routes/coopRoutes.js |
| GET | `/api/coop/config/t002` | verifyToken | deadlineConfigController.getT002Config | routes/coopRoutes.js |
| GET | `/api/coop/config/apply` | verifyToken | deadlineConfigController.getApplyConfig | routes/coopRoutes.js |
| GET | `/api/coop/config/t003` | verifyToken | deadlineConfigController.getT003Config | routes/coopRoutes.js |
| GET | `/api/coop/round-deadlines` | verifyToken · verifyRole("student") | deadlineConfigController.getRoundDeadlines | routes/coopRoutes.js |
| GET | `/api/coop/config/evaluation` | verifyToken | deadlineConfigController.getEvaluationConfig | routes/coopRoutes.js |
| GET | `/api/coop/config/t007` | verifyToken | deadlineConfigController.getT007Config | routes/coopRoutes.js |
| GET | `/api/coop/config/t008` | verifyToken | deadlineConfigController.getT008Config | routes/coopRoutes.js |
| GET | `/api/coop/doc-requirements` | verifyToken | docReqController.getRequirements | routes/coopRoutes.js |
| GET | `/api/visits/student/:studentId` | verifyToken · verifyRole('teacher', 'staff') | visitController.getVisitsByStudent | routes/visitRoutes.js |
| POST | `/api/visits` | verifyToken · verifyRole('teacher') | visitController.createVisit | routes/visitRoutes.js |
| PUT | `/api/visits/:id/toggle` | verifyToken · verifyRole('teacher') | visitController.toggleVisitStatus | routes/visitRoutes.js |
| DELETE | `/api/visits/:id` | verifyToken · verifyRole('teacher') | visitController.deleteVisit | routes/visitRoutes.js |
| GET | `/api/teacher/me` | verifyToken · verifyRole('teacher', 'staff') | teacherController.getProfile | routes/teacherRoutes.js |
| PUT | `/api/teacher/me` | verifyToken · verifyRole('teacher') | teacherController.updateProfile | routes/teacherRoutes.js |
| GET | `/api/teacher/prefixes` | verifyToken · verifyRole('teacher', 'staff') | teacherController.getTeacherPrefixes | routes/teacherRoutes.js |
| GET | `/api/teacher/my-students` | verifyToken · verifyRole('teacher') | teacherController.getMyStudents | routes/teacherRoutes.js |
| GET | `/api/teacher/students/export` | verifyToken · verifyRole('teacher') | teacherController.exportMyStudents | routes/teacherRoutes.js |
| GET | `/api/teacher` | verifyToken | teacherController.getAllTeachers | routes/teacherRoutes.js |
| PUT | `/api/teacher/:id` | verifyToken · verifyRole('staff') | teacherController.updateTeacherById | routes/teacherRoutes.js |
| PUT | `/api/teacher/documents/review-t002` | verifyToken · verifyRole('teacher', 'staff') | teacherController.reviewT002 | routes/teacherRoutes.js |
| PUT | `/api/teacher/documents/review-t003` | verifyToken · verifyRole('teacher', 'staff') | teacherController.reviewT003 | routes/teacherRoutes.js |
| GET | `/api/teacher/supervisions/by-company` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.getSupervisionsByCompany | routes/teacherRoutes.js |
| POST | `/api/teacher/supervisions/confirm-group` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.confirmGroupSupervision | routes/teacherRoutes.js |
| GET | `/api/teacher/supervisions` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.getSupervisionsForTeacher | routes/teacherRoutes.js |
| PUT | `/api/teacher/supervisions/:id/review` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.reviewSupervision | routes/teacherRoutes.js |
| PUT | `/api/teacher/supervisions/:id/availability` | verifyToken · verifyRole('teacher') | supervisionController.setCoTeacherAvailability | routes/teacherRoutes.js |
| PUT | `/api/teacher/supervisions/:id/complete` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.completeSupervision | routes/teacherRoutes.js |
| GET | `/api/teacher/supervision-eval` | verifyToken · verifyRole('teacher') | require('../controllers/supervisionEvalController').getMyEval | routes/teacherRoutes.js |
| GET | `/api/teacher/stats` | verifyToken · verifyRole('teacher', 'staff') | teacherController.getDashboardStats | routes/teacherRoutes.js |
| GET | `/api/teacher/latest-requests` | verifyToken · verifyRole('teacher', 'staff') | teacherController.getLatestRequests | routes/teacherRoutes.js |
| POST | `/api/docs/save-form` | verifyToken · verifyRole('student') | docController.saveApplicationForm | routes/docRoutes.js |
| GET | `/api/docs/my-application` | verifyToken · verifyRole('student') | docController.getMyApplication | routes/docRoutes.js |
| POST | `/api/docs/upload` | verifyToken · verifyRole('student') · upload.single('files') | docController.uploadDocument | routes/docRoutes.js |
| DELETE | `/api/docs/delete/:id` | verifyToken · verifyRole('student') | docController.deleteDocument | routes/docRoutes.js |
| DELETE | `/api/docs/document/type/:docType` | verifyToken · verifyRole('student') | docController.deleteDocumentByType | routes/docRoutes.js |
| POST | `/api/docs/form-photo` | verifyToken · verifyRole('student') · (req, res, next) => { photoUpload.single('photo')(req, res, (err) => { if (!err) return rejectFakeFiles(req, res, next); const message = err.code === 'LIMIT_FILE_SIZE' ? 'รูปใหญ่เกิน 5 MB' : (err.message \|\| 'อัปโหลดรูปไม่สำเร็จ'); res.status(400).json({ ok: false, message }); }); } | formPhotoController.uploadFormPhoto | routes/docRoutes.js |
| DELETE | `/api/docs/form-photo` | verifyToken · verifyRole('student') | formPhotoController.deleteFormPhoto | routes/docRoutes.js |
| POST | `/api/docs/t002-form` | verifyToken · verifyRole('student') | docController.saveT002Form | routes/docRoutes.js |
| POST | `/api/docs/t003-form` | verifyToken · verifyRole('student') | docController.saveT003Form | routes/docRoutes.js |
| GET | `/api/admin/t000/students` | verifyToken · verifyCoopTeacherOrStaff | adminDocController.getStudentsForT000 | routes/adminRoutes.js |
| GET | `/api/admin/feedback` | verifyToken · verifyRole(...STAFF_ONLY) | feedbackController.listFeedback | routes/adminRoutes.js |
| PATCH | `/api/admin/feedback/:id` | verifyToken · verifyRole(...STAFF_ONLY) | feedbackController.updateFeedback | routes/adminRoutes.js |
| GET | `/api/admin/logs/export` | verifyToken · verifyRole(...STAFF_ONLY) | auditLogController.exportAuditLogs | routes/adminRoutes.js |
| GET | `/api/admin/logs/actors` | verifyToken · verifyRole(...STAFF_ONLY) | auditLogController.getAuditActors | routes/adminRoutes.js |
| GET | `/api/admin/logs` | verifyToken · verifyRole(...STAFF_ONLY) | auditLogController.getAuditLogs | routes/adminRoutes.js |
| PUT | `/api/admin/doc/:id/status` | verifyToken · verifyCoopTeacherOrStaff | adminDocController.updateDocStatus | routes/adminRoutes.js |
| POST | `/api/admin/t000/approve-all` | verifyToken · verifyCoopTeacherOrStaff · studentInScope((r) => r.body?.studentId) | adminDocController.approveAllDocs | routes/adminRoutes.js |
| PUT | `/api/admin/t000/review` | verifyToken · verifyCoopTeacherOrStaff · upload.single('file') · lettersStaffOnly · studentInScope((r) => r.body?.studentId) | adminDocController.reviewStudentStatus | routes/adminRoutes.js |
| POST | `/api/admin/t000/acceptance-received` | verifyToken · verifyCoopTeacherOrStaff · upload.single('file') · studentInScope((r) => r.body?.studentId) | adminDocController.markAcceptanceReceived | routes/adminRoutes.js |
| POST | `/api/admin/t000/acceptance-replace` | verifyToken · verifyCoopTeacherOrStaff · upload.single('file') · studentInScope((r) => r.body?.studentId) | adminDocController.replaceAcceptanceFile | routes/adminRoutes.js |
| PUT | `/api/admin/t000/letter-pending` | verifyToken · verifyRole(...STAFF_ONLY) | adminDocController.markLetterPending | routes/adminRoutes.js |
| PUT | `/api/admin/t000/letter-pending-bulk` | verifyToken · verifyRole(...STAFF_ONLY) | adminDocController.markLetterPendingBulk | routes/adminRoutes.js |
| PUT | `/api/admin/t000/letter-batch` | verifyToken · verifyRole(...STAFF_ONLY) · upload.single('file') | adminDocController.issueLetterBatch | routes/adminRoutes.js |
| GET | `/api/admin/assets` | verifyToken · verifyRole(...STAFF_ONLY) | systemAssetController.getAllAssets | routes/adminRoutes.js |
| POST | `/api/admin/assets` | verifyToken · verifyRole(...STAFF_ONLY) · systemUpload.single('file') | systemAssetController.updateAsset | routes/adminRoutes.js |
| DELETE | `/api/admin/assets/:key` | verifyToken · verifyRole(...STAFF_ONLY) | systemAssetController.deleteAsset | routes/adminRoutes.js |
| GET | `/api/admin/coop-periods` | verifyToken · verifyRole(...ADMIN_ROLES) | coopPeriodController.getPeriods | routes/adminRoutes.js |
| POST | `/api/admin/coop-periods` | verifyToken · verifyCoopTeacherOrStaff | coopPeriodController.createPeriod | routes/adminRoutes.js |
| PUT | `/api/admin/coop-periods/:id` | verifyToken · verifyCoopTeacherOrStaff | coopPeriodController.updatePeriod | routes/adminRoutes.js |
| PATCH | `/api/admin/coop-periods/:id/toggle` | verifyToken · verifyCoopTeacherOrStaff | coopPeriodController.togglePeriod | routes/adminRoutes.js |
| DELETE | `/api/admin/coop-periods/:id` | verifyToken · verifyRole(...STAFF_ONLY) | coopPeriodController.deletePeriod | routes/adminRoutes.js |
| DELETE | `/api/admin/coop-periods/:id/majors/:major` | verifyToken · verifyCoopTeacherOrStaff | coopPeriodController.removePeriodMajor | routes/adminRoutes.js |
| GET | `/api/admin/coop-periods/:id/deadlines` | verifyToken · verifyCoopTeacherOrStaff | coopPeriodController.getDeadlines | routes/adminRoutes.js |
| PUT | `/api/admin/coop-periods/:id/deadlines` | verifyToken · verifyCoopTeacherOrStaff | coopPeriodController.saveDeadlines | routes/adminRoutes.js |
| POST | `/api/admin/coop-periods/:id/deadlines/copy` | verifyToken · verifyCoopTeacherOrStaff | coopPeriodController.copyDeadlines | routes/adminRoutes.js |
| PUT | `/api/admin/students/:id/deadline-extension` | verifyToken · verifyCoopTeacherOrStaff | deadlineExtensionController.setExtension | routes/adminRoutes.js |
| DELETE | `/api/admin/students/:id/deadline-extension/:stepKey` | verifyToken · verifyCoopTeacherOrStaff | deadlineExtensionController.clearExtension | routes/adminRoutes.js |
| GET | `/api/admin/coop-periods/active` | verifyToken · verifyRole(...ADMIN_ROLES) | coopPeriodController.getActivePeriod | routes/adminRoutes.js |
| GET | `/api/admin/coop-periods/all` | verifyToken · verifyRole(...ADMIN_ROLES) | coopPeriodController.getAllCoopPeriods | routes/adminRoutes.js |
| GET | `/api/admin/letters/download` | verifyToken · verifyCoopTeacherOrStaff | letterDownloadController.downloadLetters | routes/adminRoutes.js |
| GET | `/api/admin/letters/summary` | verifyToken · verifyCoopTeacherOrStaff | letterDownloadController.letterSummary | routes/adminRoutes.js |
| POST | `/api/admin/letters/download-link` | verifyToken · verifyCoopTeacherOrStaff | letterDownloadController.createDownloadLink | routes/adminRoutes.js |
| GET | `/api/admin/letters/zip` |  | letterDownloadController.downloadByLink | routes/adminRoutes.js |
| GET | `/api/admin/dashboard-stats` | verifyToken · verifyCoopTeacherOrStaff | adminDashboardController.getDashboardStats | routes/adminRoutes.js |
| GET | `/api/admin/majors` | verifyToken · verifyRole(...ADMIN_ROLES) | criteriaController.getMajorList | routes/adminRoutes.js |
| GET | `/api/admin/criteria` | verifyToken · verifyCoopTeacherOrStaff | criteriaController.getAllCriteria | routes/adminRoutes.js |
| POST | `/api/admin/criteria` | verifyToken · verifyRole(...STAFF_ONLY) | criteriaController.createCriteria | routes/adminRoutes.js |
| PUT | `/api/admin/criteria/:id` | verifyToken · verifyRole(...STAFF_ONLY) | criteriaController.updateCriteria | routes/adminRoutes.js |
| DELETE | `/api/admin/criteria/:id` | verifyToken · verifyRole(...STAFF_ONLY) | criteriaController.deleteCriteria | routes/adminRoutes.js |
| POST | `/api/admin/students/import-preview` | verifyToken · verifyCoopTeacherOrStaff · multerMemory.single('file') | studentImportController.previewStudents | routes/adminRoutes.js |
| POST | `/api/admin/students/import-excel` | verifyToken · verifyCoopTeacherOrStaff · multerMemory.single('file') | studentImportController.importStudents | routes/adminRoutes.js |
| GET | `/api/admin/students/export` | verifyToken · verifyCoopTeacherOrStaff | studentController.exportStudents | routes/adminRoutes.js |
| GET | `/api/admin/my-scope` | verifyToken · verifyRole(...ADMIN_ROLES) | (inline) | routes/adminRoutes.js |
| GET | `/api/admin/students/majors` | verifyToken · verifyCoopTeacherOrStaff | (inline) | routes/adminRoutes.js |
| POST | `/api/admin/students/create` | verifyToken · verifyCoopTeacherOrStaff · majorFieldInScope('major', { required: true }) | studentController.createStudentSingle | routes/adminRoutes.js |
| PUT | `/api/admin/students/:id` | verifyToken · verifyCoopTeacherOrStaff · studentInScope((r) => r.params.id) · majorFieldInScope('major') | studentController.updateStudentBasicInfo | routes/adminRoutes.js |
| PATCH | `/api/admin/students/:id/reset-password` | verifyToken · verifyRole(...STAFF_ONLY) | studentController.resetStudentPassword | routes/adminRoutes.js |
| POST | `/api/admin/students/:id/password/reveal` | verifyToken · verifyRole(...STAFF_ONLY) | studentController.revealStudentPassword | routes/adminRoutes.js |
| DELETE | `/api/admin/students/:id` | verifyToken · verifyCoopTeacherOrStaff · studentInScope((r) => r.params.id) | studentController.softDeleteStudent | routes/adminRoutes.js |
| POST | `/api/admin/students/:id/move-period` | verifyToken · verifyCoopTeacherOrStaff · studentInScope((r) => r.params.id) | coopPeriodController.moveStudentPeriod | routes/adminRoutes.js |
| GET | `/api/admin/students/trash` | verifyToken · verifyCoopTeacherOrStaff | studentController.getTrashedStudents | routes/adminRoutes.js |
| POST | `/api/admin/students/:id/restore` | verifyToken · verifyCoopTeacherOrStaff · studentInScope((r) => r.params.id) | studentController.restoreStudent | routes/adminRoutes.js |
| DELETE | `/api/admin/students/:id/permanent` | verifyToken · verifyCoopTeacherOrStaff · studentInScope((r) => r.params.id) | studentController.permanentlyDeleteStudent | routes/adminRoutes.js |
| GET | `/api/admin/coop-applications` | verifyToken · verifyCoopTeacherOrStaff | adminDocController.getCoopApplications | routes/adminRoutes.js |
| PATCH | `/api/admin/coop-applications/:id/status` | verifyToken · verifyCoopTeacherOrStaff | adminDocController.updateCoopApplicationStatus | routes/adminRoutes.js |
| GET | `/api/admin/doc-requirements` | verifyToken · verifyCoopTeacherOrStaff | docReqController.getAllRequirements | routes/adminRoutes.js |
| POST | `/api/admin/doc-requirements` | verifyToken · verifyCoopTeacherOrStaff | docReqController.createRequirement | routes/adminRoutes.js |
| PUT | `/api/admin/doc-requirements/:id` | verifyToken · verifyCoopTeacherOrStaff | docReqController.updateRequirement | routes/adminRoutes.js |
| DELETE | `/api/admin/doc-requirements/:id` | verifyToken · verifyCoopTeacherOrStaff | docReqController.deleteRequirement | routes/adminRoutes.js |
| PUT | `/api/admin/doc-requirements/:id/exclusions` | verifyToken · verifyCoopTeacherOrStaff | docReqController.setExclusion | routes/adminRoutes.js |
| GET | `/api/admin/config/dean-info` |  | systemAssetController.getDeanInfo | routes/adminRoutes.js |
| POST | `/api/admin/config/dean-info` | verifyToken · verifyRole(...STAFF_ONLY) | systemAssetController.saveDeanInfo | routes/adminRoutes.js |
| GET | `/api/admin/students` | verifyToken · verifyRole(...ADMIN_ROLES) | adminDocController.getAllStudentsForReview | routes/adminRoutes.js |
| PUT | `/api/admin/documents/review-t002` | verifyToken · verifyCoopTeacherOrStaff · studentInScope((r) => r.body?.studentId) | adminDocController.reviewT002 | routes/adminRoutes.js |
| PUT | `/api/admin/documents/review-t003` | verifyToken · verifyCoopTeacherOrStaff · studentInScope((r) => r.body?.studentId) | adminDocController.reviewT003 | routes/adminRoutes.js |
| GET | `/api/admin/config/evaluation` | verifyToken · verifyCoopTeacherOrStaff | configController.getEvaluationConfig | routes/adminRoutes.js |
| PUT | `/api/admin/config/evaluation` | verifyToken · verifyRole(...STAFF_ONLY) | configController.updateEvaluationConfig | routes/adminRoutes.js |
| GET | `/api/admin/config/t007` | verifyToken · verifyCoopTeacherOrStaff | configController.getT007Config | routes/adminRoutes.js |
| PUT | `/api/admin/config/t007` | verifyToken · verifyRole(...STAFF_ONLY) | configController.updateT007Config | routes/adminRoutes.js |
| GET | `/api/admin/config/t008` | verifyToken · verifyCoopTeacherOrStaff | configController.getT008Config | routes/adminRoutes.js |
| PUT | `/api/admin/config/t008` | verifyToken · verifyRole(...STAFF_ONLY) · systemUpload.single('image') | configController.updateT008Config | routes/adminRoutes.js |
| GET | `/api/admin/config/gateway` | verifyToken · verifyCoopTeacherOrStaff | configController.getGatewaySettings | routes/adminRoutes.js |
| PUT | `/api/admin/config/gateway` | verifyToken · verifyRole(...STAFF_ONLY) | configController.updateGatewaySettings | routes/adminRoutes.js |
| GET | `/api/admin/major-config` | verifyToken · verifyCoopTeacherOrStaff | majorConfigController.getSummary | routes/adminRoutes.js |
| GET | `/api/admin/major-readiness` | verifyToken · verifyCoopTeacherOrStaff | majorConfigController.getReadiness | routes/adminRoutes.js |
| GET | `/api/admin/major-config/:key` | verifyToken · verifyCoopTeacherOrStaff | majorConfigController.getMajorConfig | routes/adminRoutes.js |
| PUT | `/api/admin/major-config/:key` | verifyToken · verifyCoopTeacherOrStaff | majorConfigController.putMajorConfig | routes/adminRoutes.js |
| PUT | `/api/admin/supervisions/:id/co-teachers` | verifyToken · verifyCoopTeacherOrStaff | supervisionController.assignCoTeachers | routes/adminRoutes.js |
| GET | `/api/admin/staff` | verifyToken · verifyRole(...STAFF_ONLY) | staffController.listStaff | routes/adminRoutes.js |
| POST | `/api/admin/staff` | verifyToken · verifyRole(...STAFF_ONLY) | staffController.createStaff | routes/adminRoutes.js |
| PATCH | `/api/admin/staff/:id/password` | verifyToken · verifyRole(...STAFF_ONLY) | staffController.resetPassword | routes/adminRoutes.js |
| DELETE | `/api/admin/staff/:id` | verifyToken · verifyRole(...STAFF_ONLY) | staffController.deleteStaff | routes/adminRoutes.js |
| POST | `/api/admin/teachers` | verifyToken · verifyRole(...STAFF_ONLY) | teacherController.createTeacher | routes/adminRoutes.js |
| PUT | `/api/admin/teachers/:id` | verifyToken · verifyCoopTeacherOrStaff | teacherController.adminUpdateTeacher | routes/adminRoutes.js |
| DELETE | `/api/admin/teachers/:id` | verifyToken · verifyRole(...STAFF_ONLY) | teacherController.deleteTeacher | routes/adminRoutes.js |
| PUT | `/api/admin/teachers/:id/password` | verifyToken · verifyRole(...STAFF_ONLY) | teacherController.resetTeacherPassword | routes/adminRoutes.js |
| POST | `/api/admin/teachers/:id/password/reveal` | verifyToken · verifyRole(...STAFF_ONLY) | teacherController.revealTeacherPassword | routes/adminRoutes.js |
| GET | `/api/teachers/me` | verifyToken · verifyRole('teacher', 'staff') | teacherController.getProfile | routes/teacherRoutes.js |
| PUT | `/api/teachers/me` | verifyToken · verifyRole('teacher') | teacherController.updateProfile | routes/teacherRoutes.js |
| GET | `/api/teachers/prefixes` | verifyToken · verifyRole('teacher', 'staff') | teacherController.getTeacherPrefixes | routes/teacherRoutes.js |
| GET | `/api/teachers/my-students` | verifyToken · verifyRole('teacher') | teacherController.getMyStudents | routes/teacherRoutes.js |
| GET | `/api/teachers/students/export` | verifyToken · verifyRole('teacher') | teacherController.exportMyStudents | routes/teacherRoutes.js |
| GET | `/api/teachers` | verifyToken | teacherController.getAllTeachers | routes/teacherRoutes.js |
| PUT | `/api/teachers/:id` | verifyToken · verifyRole('staff') | teacherController.updateTeacherById | routes/teacherRoutes.js |
| PUT | `/api/teachers/documents/review-t002` | verifyToken · verifyRole('teacher', 'staff') | teacherController.reviewT002 | routes/teacherRoutes.js |
| PUT | `/api/teachers/documents/review-t003` | verifyToken · verifyRole('teacher', 'staff') | teacherController.reviewT003 | routes/teacherRoutes.js |
| GET | `/api/teachers/supervisions/by-company` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.getSupervisionsByCompany | routes/teacherRoutes.js |
| POST | `/api/teachers/supervisions/confirm-group` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.confirmGroupSupervision | routes/teacherRoutes.js |
| GET | `/api/teachers/supervisions` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.getSupervisionsForTeacher | routes/teacherRoutes.js |
| PUT | `/api/teachers/supervisions/:id/review` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.reviewSupervision | routes/teacherRoutes.js |
| PUT | `/api/teachers/supervisions/:id/availability` | verifyToken · verifyRole('teacher') | supervisionController.setCoTeacherAvailability | routes/teacherRoutes.js |
| PUT | `/api/teachers/supervisions/:id/complete` | verifyToken · verifyRole('teacher', 'staff') | supervisionController.completeSupervision | routes/teacherRoutes.js |
| GET | `/api/teachers/supervision-eval` | verifyToken · verifyRole('teacher') | require('../controllers/supervisionEvalController').getMyEval | routes/teacherRoutes.js |
| GET | `/api/teachers/stats` | verifyToken · verifyRole('teacher', 'staff') | teacherController.getDashboardStats | routes/teacherRoutes.js |
| GET | `/api/teachers/latest-requests` | verifyToken · verifyRole('teacher', 'staff') | teacherController.getLatestRequests | routes/teacherRoutes.js |
| GET | `/api/notifications/unread-count` | verifyToken | notifController.getUnreadCount | routes/notificationRoutes.js |
| GET | `/api/notifications/counts` | verifyToken | notifController.getCounts | routes/notificationRoutes.js |
| POST | `/api/notifications/mark-all-read` | verifyToken | notifController.markAllRead | routes/notificationRoutes.js |
| POST | `/api/notifications/mark-read` | verifyToken | notifController.markRead | routes/notificationRoutes.js |
| GET | `/api/notifications/pending` | verifyToken | require('../controllers/pendingController').getPendingCounts | routes/notificationRoutes.js |
| POST | `/api/feedback` | verifyToken · upload.single('image') | feedbackController.submitFeedback | routes/feedbackRoutes.js |
| GET | `/api/feedback/me` | verifyToken | feedbackController.getMyFeedback | routes/feedbackRoutes.js |
| GET | `/api/status` | verifyToken · verifyRole('staff') | getStatus | routes/statusRoutes.js |
| GET | `/api/internal-status` | localOnly | getStatus | routes/internalStatusRoutes.js |
| GET | `/api/admin/supervision-periods` | verifyToken · verifyCoopTeacherOrStaff | supervisionController.getSupervisionPeriods | routes/supervisionRoutes.js |
| POST | `/api/admin/supervision-periods` | verifyToken · verifyCoopTeacherOrStaff | supervisionController.saveSupervisionPeriod | routes/supervisionRoutes.js |
| GET | `/api/admin/supervisions` | verifyToken · verifyCoopTeacherOrStaff | supervisionController.getAllSupervisions | routes/supervisionRoutes.js |
| GET | `/api/admin/supervisions/export` | verifyToken · verifyCoopTeacherOrStaff | supervisionController.exportSupervisionSchedule | routes/supervisionRoutes.js |
| PUT | `/api/admin/supervisions/:id/confirmed-date` | verifyToken · verifyCoopTeacherOrStaff | supervisionController.updateConfirmedDate | routes/supervisionRoutes.js |
| POST | `/api/admin/supervisions/:id/upload-letter` | verifyToken · verifyRole('staff') · upload.single('file') | supervisionController.uploadOfficialLetter | routes/supervisionRoutes.js |
| PUT | `/api/admin/supervisions/:id/letter-pending` | verifyToken · verifyRole('staff') | supervisionController.markSupervisionLetterPending | routes/supervisionRoutes.js |
| PUT | `/api/admin/supervisions/:id/complete` | verifyToken · verifyCoopTeacherOrStaff | supervisionController.completeSupervision | routes/supervisionRoutes.js |
| GET | `/api/admin/supervision-eval/config` | verifyToken · verifyCoopTeacherOrStaff | configController.getSupervisionEvalConfig | routes/supervisionRoutes.js |
| PUT | `/api/admin/supervision-eval/config` | verifyToken · verifyRole('staff') | configController.updateSupervisionEvalConfig | routes/supervisionRoutes.js |
| GET | `/api/admin/supervision-eval` | verifyToken · verifyCoopTeacherOrStaff | supervisionEvalController.listEvalAppointments | routes/supervisionRoutes.js |
| POST | `/api/admin/supervision-eval/send` | verifyToken · verifyCoopTeacherOrStaff | supervisionEvalController.sendEval | routes/supervisionRoutes.js |
