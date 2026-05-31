// โครงสร้างข้อมูลกลางของแอป "ดูพระ AI"

/** ตัวเลือกพระที่เป็นไปได้ (กรณี AI ไม่มั่นใจ) */
export interface AmuletPossibility {
  /** ชื่อพระที่คาดว่าเป็น */
  name: string;
  /** ความมั่นใจของตัวเลือกนี้ 0–100 */
  confidence: number;
  /** เหตุผลสั้น ๆ ว่าทำไมถึงคาดเช่นนี้ */
  reason?: string;
}

/** ผลการวิเคราะห์พระเครื่องจาก AI */
export interface AmuletAnalysis {
  /** true = พบลักษณะพระเครื่องในภาพ, false = ไม่พบ */
  isAmulet: boolean;

  /** ข้อความกรณีไม่พบพระเครื่องในภาพ */
  notAmuletMessage?: string;

  /** ชื่อพระที่คาดว่าเป็น */
  name: string;
  /** วัด/สำนักที่สร้าง */
  temple: string;
  /** ปีที่สร้างโดยประมาณ (พ.ศ.) */
  yearBE: string;
  /** เนื้อพระ เช่น เนื้อผง เนื้อดิน เนื้อโลหะ */
  material: string;
  /** พุทธคุณ เช่น เมตตามหานิยม แคล้วคลาด โชคลาภ */
  blessings: string[];
  /** ประวัติย่อของพระและผู้สร้าง */
  history: string;
  /** ราคาเช่าบูชาโดยประมาณ (ช่วงราคา) */
  priceRange: string;
  /** ความมั่นใจของ AI โดยรวม 0–100 */
  confidence: number;
  /** ตัวเลือกที่เป็นไปได้ 2–3 รายการ (กรณีไม่มั่นใจ) */
  possibilities: AmuletPossibility[];
}

/** รายการประวัติการวิเคราะห์ที่เก็บใน Local Storage */
export interface HistoryItem {
  id: string;
  /** เวลาที่วิเคราะห์ (ISO string) */
  createdAt: string;
  /** รูปภาพแบบ data URL (ย่อขนาดแล้ว) */
  imageDataUrl: string;
  /** ผลการวิเคราะห์ */
  result: AmuletAnalysis;
}

/** รูปแบบ response ของ API /api/analyze */
export interface AnalyzeApiResponse {
  ok: boolean;
  data?: AmuletAnalysis;
  error?: string;
}
