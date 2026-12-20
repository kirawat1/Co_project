// Frontend/src/components/LetterModalShared.tsx
// Shared components and styles for Issue*Letter modals
import React, { useState, useEffect } from "react";
import { apiFetch } from "../utils/apiFetch";
import { fmtDate, fmtDateTime } from "../utils/dateFormat";
import { notify, askConfirm } from "../utils/notify";
import { letterRecipient, recipientText } from "../utils/letterRecipient";
import { missingContact } from "../utils/contacts";
import { loadEmblem } from "../utils/letterAssets";

// ================= ตราสัญลักษณ์มหาวิทยาลัย =================
// เปิดหน้าต่างออกหนังสือแล้วเตือนทันทีถ้ายังไม่มีตรา หรือไฟล์ตราเปิดไม่ได้ (ไม่ต้องรอกดสร้างแล้วค่อยรู้)
// PDF ออกไม่ได้ (ปุ่มหยุดพร้อมข้อความ EMBLEM_PDF_BLOCKED) · Word ออกได้แต่ไม่มีตรา (เตือน EMBLEM_WORD_MISSING)
export const EMBLEM_PDF_BLOCKED = "⚠️ ไม่มีตราสัญลักษณ์มหาวิทยาลัย (ยังไม่อัปโหลด หรือไฟล์เปิดไม่ได้) จึงสร้าง PDF ไม่ได้ — อัปโหลดที่หน้า ตั้งค่า → เอกสารแม่แบบ";
export const EMBLEM_WORD_MISSING = "หนังสือ Word ฉบับนี้ไม่มีตราสัญลักษณ์มหาวิทยาลัย (ยังไม่อัปโหลด หรือไฟล์เปิดไม่ได้) — อัปโหลดที่หน้า ตั้งค่า → เอกสารแม่แบบ แล้วสร้างใหม่";

type EmblemStatus = "ok" | "missing" | "broken";
// โหลดรายการไฟล์ระบบไม่ได้ (เน็ตหลุด/ไม่มีสิทธิ์) = null ไม่เตือน — ปุ่มสร้างเอกสารแจ้งเองตอนกด
function useEmblemStatus(): EmblemStatus | null {
    const [status, setStatus] = useState<EmblemStatus | null>(null);
    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const res = await apiFetch("/api/admin/assets");
                if (!res.ok) return;
                const krut = ((await res.json()).assets || []).find((a: any) => a.key === "KRUT");
                const s: EmblemStatus = !krut ? "missing" : (await loadEmblem("/uploads/system/" + krut.path)) ? "ok" : "broken";
                if (alive) setStatus(s);
            } catch { /* ไม่เตือน */ }
        })();
        return () => { alive = false; };
    }, []);
    return status;
}

export function EmblemWarning() {
    const status = useEmblemStatus();
    if (status !== "missing" && status !== "broken") return null;
    return (
        <div role="alert" data-testid="emblem-warning" style={{ padding: '10px 12px', background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, fontSize: 12, color: '#991b1b', lineHeight: 1.6 }}>
            <div style={{ fontWeight: 700 }}>⚠️ {status === "missing" ? "ยังไม่ได้อัปโหลดตราสัญลักษณ์มหาวิทยาลัย" : "ไฟล์ตราสัญลักษณ์มหาวิทยาลัยเปิดไม่ได้ (ไฟล์หายหรือเสีย)"}</div>
            <div>PDF สร้างไม่ได้ · Word สร้างได้แต่หนังสือจะไม่มีตรา</div>
            <div>อัปโหลดที่ <a href="/admin/settings" target="_blank" rel="noreferrer" style={{ color: '#991b1b', fontWeight: 700 }}>ตั้งค่า → เอกสารแม่แบบ</a> แล้วเปิดหน้าต่างนี้ใหม่</div>
        </div>
    );
}

// ================= รอลงนาม =================
// ดาวน์โหลดร่างหนังสือไปเสนอลงนาม → ป้าย "รอลงนาม" (เห็นเฉพาะเจ้าหน้าที่/อาจารย์ สถานะหลักไม่เปลี่ยน)
// จำเลขที่/วันที่ของร่างไว้ ตอนกลับมาอัปโหลดฉบับลงนามจะเติมให้ตรงกับที่ส่งไปเซ็น

// ร่างที่สร้างแล้ว + เลขที่/วันที่ตอนกดสร้าง (แก้ช่องเลขที่ทีหลังไม่ทำให้ร่างเดิมเปลี่ยน)
export type LetterDraft = { blob: Blob; docNumber: string; docDate: string };

// record = แถวที่เก็บป้าย · prefix = ชื่อช่อง <prefix>PendingAt/DraftNumber/DraftDate
//   หนังสือขอความอนุเคราะห์: student.coop + "reqLetter" · หนังสือส่งตัว: student.coop + "placeLetter" · หนังสือขอนิเทศ: supervision + "letter"
export type LetterPendingTarget = { record: any; prefix: string; endpoint: string; body?: object };

export function letterPendingInfo(record: any, prefix: string) {
    return {
        pendingAt: (record?.[`${prefix}PendingAt`] as string | null) || null,
        draftNumber: (record?.[`${prefix}DraftNumber`] as string | null) || null,
        draftDate: record?.[`${prefix}DraftDate`] ? String(record[`${prefix}DraftDate`]).slice(0, 10) : null,
    };
}

export function useLetterPending({ record, prefix, endpoint, body: baseBody }: LetterPendingTarget) {
    const [info, setInfo] = useState(() => letterPendingInfo(record, prefix));

    const request = (body: object) => apiFetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...baseBody, ...body }),
    });

    // คืน false = ไม่ควรดาวน์โหลด (เลขที่ซ้ำ) · ถ้าบันทึกป้ายไม่สำเร็จด้วยเหตุอื่นยังให้ดาวน์โหลดได้
    const markPending = async (draft: LetterDraft): Promise<boolean> => {
        try {
            const res = await request({ docNumber: draft.docNumber, docDate: draft.docDate });
            const d = await res.json().catch(() => ({}));
            if (res.status === 409) { notify.error(`❌ ${d.message}`); return false; }
            if (!res.ok) { notify.error(`⚠️ บันทึกสถานะ "รอลงนาม" ไม่สำเร็จ: ${d.message || res.status} — ดาวน์โหลดไฟล์ต่อได้`); return true; }
            setInfo({ pendingAt: d.pendingAt, draftNumber: d.draftNumber, draftDate: d.draftDate ? String(d.draftDate).slice(0, 10) : null });
        } catch {
            notify.error('⚠️ บันทึกสถานะ "รอลงนาม" ไม่สำเร็จ — ดาวน์โหลดไฟล์ต่อได้');
        }
        return true;
    };

    const cancelPending = async () => {
        if (!(await askConfirm('ยกเลิกสถานะ "รอลงนาม" ของหนังสือนี้? (ใช้เมื่อไม่ได้นำร่างไปเสนอลงนามแล้ว)', { confirmLabel: "ยกเลิกสถานะ", cancelLabel: "ไม่ยกเลิก", danger: true }))) return;
        const res = await request({ cancel: true }).catch(() => null);
        if (!res?.ok) { const d = await res?.json().catch(() => ({})); return notify.error(`❌ ยกเลิกไม่สำเร็จ: ${d?.message || res?.status || ''}`); }
        setInfo({ pendingAt: null, draftNumber: null, draftDate: null });
    };

    return { ...info, markPending, cancelPending };
}

export function LetterPendingBanner({ pendingAt, draftNumber, draftDate, onCancel }: {
    pendingAt: string | null; draftNumber: string | null; draftDate: string | null; onCancel: () => void;
}) {
    if (!pendingAt) return null;
    return (
        <div style={{ padding: '10px 12px', background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 8, fontSize: 12, color: '#78350f', lineHeight: 1.6 }}>
            <div style={{ fontWeight: 700 }}>✍️ รอลงนาม</div>
            <div>ดาวน์โหลดร่างไปเมื่อ {fmtDateTime(pendingAt)}</div>
            <div>เลขที่ร่าง: <b>{draftNumber || '— ยังไม่ได้กรอกเลขที่ —'}</b>{draftDate && <> · ลงวันที่ <b>{fmtDate(draftDate)}</b></>}</div>
            <div style={{ marginTop: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ opacity: .8 }}>ได้ฉบับลงนามแล้ว แนบไฟล์ในข้อ 3</span>
                <button type="button" onClick={onCancel} style={{ fontSize: 11, color: '#b45309', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline', whiteSpace: 'nowrap' }}>ยกเลิกรอลงนาม</button>
            </div>
        </div>
    );
}

// ระหว่างรอลงนาม ปุ่มสร้างเอกสารถูกปิด — ร่างใหม่ (เลขอื่น) จะไม่ตรงกับร่างที่ส่งไปเซ็น
// ไฟล์ที่สร้างไว้แล้วในหน้าต่างนี้ยังโหลดซ้ำได้ (เลขเดิม) · ช่องเลขที่ยังแก้ได้ (ใช้ตอนบันทึกฉบับลงนาม)
export function DraftLockedNote({ pendingAt }: { pendingAt: string | null }) {
    if (!pendingAt) return null;
    return (
        <div style={{ marginTop: 6, fontSize: 11, color: '#92400e', lineHeight: 1.6 }}>
            มีร่างที่รอลงนามอยู่ จึงสร้างเอกสารใหม่ไม่ได้ — ถ้าจะออกร่างใหม่ กด "ยกเลิกรอลงนาม" ด้านบนก่อน
        </div>
    );
}

// ปุ่ม "แก้ไขวัน" นิเทศระหว่างรอลงนาม — วันในร่างที่ส่งไปเซ็นจะไม่ตรงกับวันใหม่ (server ตอบ 409 เหมือนกัน)
export const EDIT_DATE_PENDING_HINT = "มีร่างหนังสือขอนิเทศที่รอลงนามอยู่ — ยกเลิกรอลงนามที่หน้าต่างออกหนังสือก่อน แล้วค่อยแก้วัน";

// ป้ายในตารางรายชื่อ เช่น "✍️ รอลงนามหนังสือส่งตัว · 14 ก.ย. 2569" (ชี้ดูเลขที่ร่าง)
export function PendingSignBadge({ label, at, draftNumber }: { label: string; at: string; draftNumber?: string | null }) {
    return (
        <div title={draftNumber ? `เลขที่ร่าง ${draftNumber}` : 'ร่างยังไม่ได้กรอกเลขที่'}
            style={{ fontSize: 11, color: '#92400e', background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 6, padding: '2px 8px', marginTop: 4, whiteSpace: 'nowrap', width: 'fit-content' }}>
            {label} · {fmtDate(at)}
        </div>
    );
}

// เลขที่ที่จะบันทึกไม่ตรงกับร่างที่ส่งไปลงนาม → ให้ยืนยันก่อน (กันอัปโหลดไฟล์ผิดคน/ผิดฉบับ)
export async function confirmMatchesDraft(draftNumber: string | null, docNo: string): Promise<boolean> {
    if (!draftNumber || draftNumber === docNo) return true;
    return (await askConfirm(`⚠️ เลขที่หนังสือ "${docNo}" ไม่ตรงกับร่างที่ส่งไปลงนาม "${draftNumber}"\nตรวจสอบว่าไฟล์ที่แนบเป็นฉบับที่ถูกต้อง แล้วกด "บันทึกต่อ"`, { title: "เลขที่หนังสือไม่ตรงกับร่าง", confirmLabel: "บันทึกต่อ", danger: true, icon: "⚠️" }));
}

function buildAddressLine(c: any): string {
    const parts = [
        c.addressNo && `${c.addressNo}`,
        c.moo && `หมู่ ${c.moo}`,
        c.soi && `ซอย${c.soi}`,
        c.road && `ถนน${c.road}`,
        c.subDistrict && `ต.${c.subDistrict}`,
        c.district && `อ.${c.district}`,
        c.province && `จ.${c.province}`,
        c.zipcode && c.zipcode,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(' ') : (c.address || '');
}

// ผู้รับหนังสือของคำร้องนี้ + ป้ายเตือนถ้ายังไม่มีผู้ติดต่อ (คำร้องเก่า) — เตือนอย่างเดียว ไม่ขวางการออกหนังสือ
export function RecipientNotice({ coop }: { coop: any }) {
    const r = letterRecipient(coop);
    const text = recipientText(r);
    return (
        <div className="recipient-notice" style={{ marginBottom: 8, fontSize: 12, lineHeight: 1.6 }}>
            <div>เรียน: <b>{text || "(ใช้ค่าเริ่มต้นของหนังสือ)"}</b></div>
            {missingContact(coop) && (
                <div className="badge-no-contact" style={{ display: 'inline-block', marginTop: 4, fontWeight: 700, color: '#b45309', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 99, padding: '1px 8px' }}>
                    ⚠️ ยังไม่มีผู้ติดต่อ — ช่อง "เรียน" ใช้ผู้ติดต่อเดิมของบริษัท
                </div>
            )}
        </div>
    );
}

export function CompanyAddressBox({ company, coop }: { company: any; coop?: any }) {
    const base: React.CSSProperties = {
        marginTop: 8, padding: '12px 14px', borderRadius: 8, fontSize: 12,
        background: 'rgba(14,165,233,0.12)', border: '1px solid rgba(14,165,233,0.35)',
        color: 'inherit',
    };
    if (!company) return (
        <div style={{ ...base, background: 'rgba(234,179,8,0.12)', border: '1px solid rgba(234,179,8,0.35)' }}>
            ⚠️ ไม่พบข้อมูลบริษัทของนักศึกษา
        </div>
    );
    const addrLine = buildAddressLine(company);
    return (
        <div style={base}>
            <div style={{ fontWeight: 700, marginBottom: 6, color: '#38bdf8' }}>📦 ที่อยู่จัดส่ง</div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{company.name}</div>
            {addrLine && <div style={{ opacity: 0.85, marginBottom: 2, lineHeight: 1.5 }}>{addrLine}</div>}
            {recipientText(letterRecipient(coop ?? { company })) && <div style={{ opacity: 0.85, marginBottom: 2 }}>เรียน: {recipientText(letterRecipient(coop ?? { company }))}</div>}
            {company.phone && <div style={{ opacity: 0.85, marginBottom: 2 }}>โทร: {company.phone}</div>}
            {company.fax && <div style={{ opacity: 0.85 }}>แฟกซ์: {company.fax}</div>}
        </div>
    );
}

export function FileReady({ label, onDownload }: { label: string; onDownload: () => void | Promise<void> }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', background: '#f0fdf4', borderRadius: 8, border: '1px solid #bbf7d0' }}>
            <span style={{ fontSize: 12, color: '#166534', flex: 1 }}>✅ {label}</span>
            <button className="btn small" onClick={onDownload}>⬇️ โหลด</button>
        </div>
    );
}

export function DeliveryPicker({ value, onChange, name }: {
    value: "STUDENT" | "STAFF";
    onChange: (v: "STUDENT" | "STAFF") => void;
    name: string;
}) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', marginTop: 8 }}>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}>
                <input type="radio" name={name} value="STUDENT" checked={value === "STUDENT"} onChange={() => onChange("STUDENT")} style={{ marginTop: 2 }} />
                <div><b>นักศึกษาดาวน์โหลด</b></div>
            </label>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}>
                <input type="radio" name={name} value="STAFF" checked={value === "STAFF"} onChange={() => onChange("STAFF")} style={{ marginTop: 2 }} />
                <div><b>เจ้าหน้าที่จัดส่งให้บริษัท</b></div>
            </label>
        </div>
    );
}

// ชื่อคลาสตั้งใจไม่ให้ชนกับ .modal-backdrop/.modal-card กลาง (S_Theme.tsx) — โมดัลออกหนังสือ 3 ไฟล์นี้
// ต้อง "บังคับโหมดสว่างเสมอ" (พรีวิวเอกสารต้องไม่ถูกธีมมืดของแอปกระทบ) ซึ่งต่างจากโมดัลทั่วไป จึงแยกเป็นสไตล์ของตัวเอง
export const MODAL_CSS = `
  .input { width: 100%; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-family: inherit; font-size: 13px; box-sizing: border-box; }
  .letter-modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; justify-content: center; align-items: center; z-index: 10000; padding: 12px; color-scheme: light; }
  .letter-modal-card { background: #ffffff; padding: 20px; border-radius: 16px; display: flex; flex-direction: column; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); color: #1e293b; }
  @media (max-width: 768px) {
    .letter-split { flex-direction: column !important; }
    .letter-preview { flex: none !important; min-height: 280px !important; }
    .letter-sidebar { width: 100% !important; }
  }
  /* นำหน้าด้วย .letter-modal-backdrop ให้ชนะกฎธีมมืดกลาง ([data-theme="dark"] :where(div) / label / input[type]) ที่ specificity เท่ากัน */
  .letter-modal-backdrop .letter-modal-card { color: #1e293b; }
  .letter-modal-backdrop .letter-modal-card .input, .letter-modal-backdrop .letter-modal-card select, .letter-modal-backdrop .letter-modal-card textarea { background: #f8fafc !important; color: #1e293b !important; border-color: #e2e8f0 !important; }
  .letter-modal-backdrop .letter-modal-card label { color: #374151 !important; }
  .letter-modal-backdrop .letter-modal-card h2, .letter-modal-backdrop .letter-modal-card h3 { color: #0f172a !important; }
  /* ปุ่มรอง (PDF / Word / เลือกไฟล์) ใช้หน้าตาโหมดสว่าง — ไม่ใช่ปุ่มสีเข้มของธีมมืด (รวม label.btn ที่ธีมมืดทำตัวอักษรขาว) */
  .letter-modal-backdrop .letter-modal-card .btn-secondary { background: #fff !important; color: #475569 !important; border: 1px solid #cbd5e1 !important; }
  .letter-modal-backdrop .letter-modal-card .btn-secondary:hover { background: #f1f5f9 !important; }
  .letter-modal-backdrop .letter-modal-card .btn-outline { background: #fff !important; color: #0074b7 !important; border: 1px solid #0074b7 !important; }
  .letter-modal-backdrop .letter-modal-card .btn-outline:hover { background: rgba(10,132,255,.08) !important; }
  .letter-modal-backdrop .letter-modal-card .btn-danger-outline { background: #fff !important; color: #dc2626 !important; border: 1px solid #fca5a5 !important; }
  .letter-modal-backdrop .letter-modal-card .filter-chip:not(.on) { background: #fff !important; color: #334155 !important; border-color: #cbd5e1 !important; }
  .letter-modal-backdrop .letter-modal-card .filter-chip .count { background: rgba(15,23,42,.08); }
  /* radio/checkbox ที่ไม่ได้เลือก: ธีมมืดถมพื้นทุก input เป็นสีเข้ม → ดูเหมือนถูกเลือก (วิธีจัดส่ง 2 ตัวเลือกดูติ๊กทั้งคู่) */
  .letter-modal-backdrop .letter-modal-card input[type="radio"], .letter-modal-backdrop .letter-modal-card input[type="checkbox"] { background-color: transparent !important; color-scheme: light; }
`;
