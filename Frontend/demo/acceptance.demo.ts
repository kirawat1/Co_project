/**
 * สาธิตเจ้าหน้าที่จัดการใบตอบรับแทนนักศึกษา:
 *   (1) บริษัทส่งใบตอบรับถึงวิทยาลัยโดยตรง → เจ้าหน้าที่บันทึกแทน · นักศึกษาไม่ต้องอัปโหลด
 *   (2) นักศึกษาส่งใบตอบรับแล้ว แต่บริษัทส่งฉบับแก้มาที่วิทยาลัย → เจ้าหน้าที่เปลี่ยนไฟล์ แล้วตรวจผ่าน
 * เลขขั้น demo.step(n, บทบาท, "ชื่อขั้น") — demo.js อ่านจากไฟล์นี้ (เขียนเป็นข้อความตรง ห้ามเป็นตัวแปร)
 */
import { test, type Page } from "@playwright/test";
import { Demo } from "./kit";
import { waitStatus } from "./steps";
import {
  ACCOUNTS, COMPANY, MAJOR, PASSWORD, prisma, resetDemo, seedBase, seedOpenPeriod, seedReadyStudent, seedLetterFile, samplePdf, putUpload, studentEmail,
} from "./data";

const FILTER = { "coop.adminMajorFilter": MAJOR };

test("สาธิตเจ้าหน้าที่จัดการใบตอบรับแทนนักศึกษา", async ({ page, context }) => {
  const demo = new Demo(context, "สาธิต — เจ้าหน้าที่จัดการใบตอบรับ", 4);
  await demo.init(page);
  const p: Page = page;

  await resetDemo();
  const base = await seedBase();
  const period = await seedOpenPeriod();
  const company = { id: base.companyId, contactId: base.contactId };
  // s1: ออกหนังสือขอความอนุเคราะห์แล้ว ยังไม่มีใบตอบรับ
  const s1 = await seedReadyStudent(0, base, period.id, company, "REQ_LETTER_ISSUED", {
    reqDocNumber: "660301.26.6.2/90051", reqDocDate: new Date(), reqLetterUrl: await seedLetterFile("s1", "req", "หนังสือขอความอนุเคราะห์"),
  });
  // s2: ส่งใบตอบรับแล้ว รอเจ้าหน้าที่ตรวจ
  const s2 = await seedReadyStudent(1, base, period.id, company, "WAITING_FOR_STAFF_CHECK_LETTER", {
    reqDocNumber: "660301.26.6.2/90052", reqDocDate: new Date(), reqLetterUrl: await seedLetterFile("s2", "req", "หนังสือขอความอนุเคราะห์"),
  });
  const acc = putUpload(await samplePdf("acc-old", "ใบตอบรับนักศึกษาสหกิจศึกษา", [`${COMPANY.name} ยินดีรับ ${s2.first} ${s2.last}`, "(ฉบับแรก — ยังไม่ระบุตำแหน่งงาน)"]), `demo-${s2.key}-acceptance.pdf`);
  await prisma.document.create({ data: { studentId: s2.pk, type: "CP-ACCEPTANCE", name: "ใบตอบรับ.pdf", path: acc, status: "WAITING" } });
  await prisma.studentCoop.update({ where: { studentId: s2.pk }, data: { acceptanceFileUrl: acc } });

  const staff = () => demo.login("staff", ACCOUNTS.staff.email, PASSWORD, FILTER);
  // กล่องยืนยันของระบบ (หน้าต่างตรวจก็เป็น dialog — กล่องยืนยันมี animation confirmIn)
  const confirmBox = () => p.locator('[role="dialog"][aria-modal="true"]:has(> div[style*="confirmIn"])').last();
  const row = (s: { studentId: string }) => p.locator("tbody tr", { hasText: s.studentId }).first();
  const find = async (s: { studentId: string }) => {
    await demo.go("/admin/doct000");
    await demo.type(p.getByPlaceholder(/ค้นหา/).first(), s.studentId);
    await demo.wait(800);
  };

  await p.goto("/");
  await demo.step(0, null, "เริ่มการสาธิต",
    `นักศึกษา 2 คน ${COMPANY.name}\n• ${s1.first} ${s1.last} — ได้หนังสือขอความอนุเคราะห์แล้ว บริษัทส่งใบตอบรับมาที่วิทยาลัยทางอีเมล\n• ${s2.first} ${s2.last} — อัปโหลดใบตอบรับแล้ว แต่บริษัทส่งฉบับแก้ไขมาที่วิทยาลัยภายหลัง`);
  await demo.done("ข้อมูลตัวอย่างพร้อมแล้ว", "เริ่ม ▶");

  // ═══ 1. บริษัทส่งใบตอบรับถึงวิทยาลัย → เจ้าหน้าที่บันทึกแทน ═══
  await demo.step(1, "staff", "บันทึกใบตอบรับที่บริษัทส่งถึงวิทยาลัยโดยตรง",
    "แถวของนักศึกษาที่ยังรอใบตอบรับมีปุ่ม \"บันทึกใบตอบรับจากบริษัท\" — แนบไฟล์ (ถ้ามี) และหมายเหตุว่าได้รับทางไหน");
  await staff();
  await find(s1);
  await demo.click(row(s1).getByRole("button", { name: "บันทึกใบตอบรับจากบริษัท" }));
  const recv = p.getByRole("dialog").filter({ hasText: "บันทึกใบตอบรับที่ได้รับจากบริษัทโดยตรง" }).last();
  await demo.files(recv.locator('input[type="file"]'),
    await samplePdf("acc-direct", "ใบตอบรับนักศึกษาสหกิจศึกษา", [`${COMPANY.name} ยินดีรับ ${s1.first} ${s1.last}`, "(บริษัทส่งถึงงานสหกิจทางอีเมล)"]));
  await demo.type(recv.getByPlaceholder("เช่น บริษัทส่งทางอีเมล / ไปรษณีย์"), "บริษัทส่งทางอีเมลถึงงานสหกิจศึกษา");
  await demo.click(recv.getByRole("button", { name: "บันทึก", exact: true }));
  await demo.click(confirmBox().getByRole("button", { name: "ได้รับแล้ว" }));
  await waitStatus(s1.pk, "ACCEPTANCE_CHECKED");
  await demo.wait(800);
  await demo.done("บันทึกแล้ว — สถานะ: ตรวจใบตอบรับแล้ว ออกหนังสือส่งตัวต่อได้ทันที · นักศึกษาได้รับแจ้งว่าไม่ต้องอัปโหลดใบตอบรับ");

  // ═══ 2. นักศึกษาเห็นว่าไม่ต้องอัปโหลด ═══
  await demo.step(2, "student", "นักศึกษาเห็นว่าเจ้าหน้าที่ได้รับใบตอบรับแล้ว", "หน้าเอกสารสหกิจไม่ให้อัปโหลดซ้ำ บอกว่าเจ้าหน้าที่ได้รับจากบริษัทแล้ว");
  await demo.login("student", s1.email, PASSWORD);
  await demo.go("/student/docs");
  const note = p.getByText(/เจ้าหน้าที่ได้รับใบตอบรับจากบริษัท/).first();
  await note.waitFor();
  await demo.point(note);
  await demo.done("ขั้นถัดไปของนักศึกษา: รอเจ้าหน้าที่ออกหนังสือส่งตัว");

  // ═══ 3. บริษัทส่งใบตอบรับฉบับแก้ → เจ้าหน้าที่เปลี่ยนไฟล์ให้ ═══
  await demo.step(3, "staff", "เปลี่ยนไฟล์ใบตอบรับเป็นฉบับที่บริษัทส่งแก้มา",
    "เปิด \"ตรวจสอบใบตอบรับ\" → \"เปลี่ยนไฟล์ใบตอบรับ\" — ระบบเก็บไฟล์ใหม่แทนฉบับเดิม แล้วรอตรวจอีกครั้ง");
  await staff();
  await find(s2);
  await demo.click(row(s2).getByRole("button", { name: "ตรวจสอบใบตอบรับ" }));
  let modal = p.locator(".modal-backdrop").last();
  await modal.waitFor();
  await demo.wait(1000);
  await demo.pause("ฉบับเดิมที่นักศึกษาอัปโหลด (ยังไม่ระบุตำแหน่งงาน) แสดงทางซ้าย");
  await demo.files(modal.locator('input[type="file"]').first(),
    await samplePdf("acc-new", "ใบตอบรับนักศึกษาสหกิจศึกษา (ฉบับแก้ไข)", [`${COMPANY.name} ยินดีรับ ${s2.first} ${s2.last}`, "ตำแหน่ง: Software Developer (Intern)"]),
    modal.getByRole("button", { name: /เปลี่ยนไฟล์ใบตอบรับ|อัปโหลดใบตอบรับแทน/ }));
  await demo.click(confirmBox().getByRole("button", { name: "เปลี่ยนไฟล์" }));
  for (let i = 0; i < 40 && (await prisma.studentCoop.findUnique({ where: { studentId: s2.pk } }))?.acceptanceFileUrl === acc; i++) await p.waitForTimeout(250);
  await demo.done("เปลี่ยนไฟล์แล้ว — สถานะ: รอตรวจใบตอบรับ (ตรวจไฟล์ใหม่อีกครั้ง)");

  // ═══ 4. ตรวจไฟล์ใหม่แล้วผ่าน ═══
  await demo.step(4, "staff", "ตรวจใบตอบรับฉบับใหม่แล้วผ่าน", "เปิดดูไฟล์ใหม่ แล้วกดผ่าน");
  await p.keyboard.press("Escape");
  await find(s2);
  await demo.click(row(s2).getByRole("button", { name: "ตรวจสอบใบตอบรับ" }));
  modal = p.locator(".modal-backdrop").last();
  await modal.waitFor();
  await demo.wait(1000);
  await demo.pause("ไฟล์ใหม่ (ฉบับแก้ไข มีตำแหน่งงาน) แสดงทางซ้าย");
  await demo.click(modal.locator(".action-btn.pass").first());
  if (await confirmBox().count()) await demo.click(confirmBox().locator("button").last());
  await waitStatus(s2.pk, "ACCEPTANCE_CHECKED");
  await p.keyboard.press("Escape");
  await demo.end(`ใบตอบรับของทั้ง 2 คนเรียบร้อย — ออกหนังสือส่งตัวต่อได้ 🎉\nบัญชีสาธิต (รหัสผ่าน ${PASSWORD}): ${ACCOUNTS.staff.email} · ${studentEmail("s1")}`);
});
