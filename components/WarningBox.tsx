/**
 * กล่องคำเตือนสำคัญ — แสดงทุกครั้ง เน้นให้เห็นชัด (โทนเหลือง/อำพัน)
 */
export default function WarningBox() {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border-2 border-amber-400/70 bg-amber-400/10 p-4 text-amber-100 shadow-[0_0_30px_-10px_rgba(251,191,36,0.5)]"
    >
      <span className="mt-0.5 shrink-0 text-2xl" aria-hidden>
        ⚠️
      </span>
      <p className="text-sm leading-relaxed sm:text-[15px]">
        <span className="font-semibold text-amber-300">คำเตือนสำคัญ: </span>
        ผลวิเคราะห์นี้เป็นการประเมินเบื้องต้นจากภาพเท่านั้น
        ไม่ใช่การยืนยันว่าพระแท้ พระเก๊ หรือมีมูลค่าตามราคาที่แสดง
        ควรให้ผู้เชี่ยวชาญตรวจสอบของจริงก่อนซื้อ ขาย หรือเช่าบูชา
      </p>
    </div>
  );
}
