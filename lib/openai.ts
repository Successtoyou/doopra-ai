import OpenAI from "openai";
import type { AmuletAnalysis } from "@/types/amulet";

/**
 * โมดูลนี้ทำงาน "ฝั่ง Server เท่านั้น"
 * OPENAI_API_KEY จะไม่ถูกส่งไปฝั่ง Client เพราะไม่ได้ขึ้นต้นด้วย NEXT_PUBLIC_
 */

let client: OpenAI | null = null;

function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ไม่พบ OPENAI_API_KEY กรุณาตั้งค่าในไฟล์ .env (ดูตัวอย่างที่ .env.example)"
    );
  }
  if (!client) {
    client = new OpenAI({ apiKey });
  }
  return client;
}

const MODEL = process.env.OPENAI_MODEL || "gpt-4o";

/** System prompt: ให้บริบทความรู้และกติกาแก่ AI */
const SYSTEM_PROMPT = `คุณเป็นผู้ช่วย AI ผู้เชี่ยวชาญด้านการประเมินพระเครื่องไทยจากภาพถ่าย
หน้าที่ของคุณคือวิเคราะห์ "เบื้องต้น" จากลักษณะที่มองเห็นในภาพเท่านั้น

ฐานความรู้ที่ใช้เป็นแนวทาง:
- เบญจภาคี: พระสมเด็จ, พระนางพญา, พระรอด, พระผงสุพรรณ, พระซุ้มกอ
- หลวงปู่ทวด, หลวงพ่อเงิน, หลวงพ่อคูณ, หลวงปู่โต๊ะ
- พระปิดตา, พระกริ่ง, พระเหรียญยอดนิยม
- เกจิอาจารย์ไทยที่มีชื่อเสียง

แนวทางประเมินช่วงราคา (เป็นการประเมินเบื้องต้นเท่านั้น ไม่ใช่ราคาซื้อขายจริง):
- พระทั่วไป: 500 – 5,000 บาท
- พระนิยมทั่วไป: 5,000 – 50,000 บาท
- พระดังหรือหายาก: 50,000 – 500,000 บาท
- พระยอดนิยม / เบญจภาคี: หลักแสนถึงหลักล้านขึ้นไป

กติกาสำคัญ:
1. ห้ามยืนยันว่าพระแท้หรือพระเก๊เด็ดขาด ให้ประเมินจากลักษณะภาพเท่านั้น
2. ถ้าภาพไม่ใช่พระเครื่อง ให้ตั้ง isAmulet = false และใส่ข้อความใน notAmuletMessage ว่า "ไม่พบลักษณะของพระเครื่องในภาพนี้"
3. ถ้าไม่มั่นใจ ให้ลด confidence และใส่ตัวเลือกที่เป็นไปได้ 2–3 รายการใน possibilities
4. ตอบเป็นภาษาไทยทั้งหมด
5. ราคาให้ระบุเป็นช่วง เช่น "ประมาณ 5,000 – 20,000 บาท"

คุณต้องตอบกลับเป็น JSON ตามโครงสร้างที่กำหนดเท่านั้น`;

/** อธิบายโครงสร้าง JSON ที่ต้องการ ให้โมเดลตอบตรงรูปแบบ */
const JSON_INSTRUCTION = `ตอบกลับเป็น JSON object เท่านั้น (ไม่มีข้อความอื่นนำหน้าหรือต่อท้าย) ตามโครงสร้าง:
{
  "isAmulet": boolean,
  "notAmuletMessage": string,        // ใส่เฉพาะกรณี isAmulet=false ไม่งั้นใส่ ""
  "name": string,                    // ชื่อพระที่คาดว่าเป็น
  "temple": string,                  // วัด/สำนักที่สร้าง
  "yearBE": string,                  // ปีที่สร้างโดยประมาณ พ.ศ. เช่น "ประมาณ พ.ศ. 2500"
  "material": string,                // เนื้อพระ
  "blessings": string[],             // พุทธคุณ เป็น array
  "history": string,                 // ประวัติย่อของพระและผู้สร้าง
  "priceRange": string,              // ช่วงราคาประเมินเบื้องต้น
  "confidence": number,              // 0-100
  "possibilities": [                 // 2-3 รายการเฉพาะเมื่อไม่มั่นใจ ไม่งั้นใส่ []
    { "name": string, "confidence": number, "reason": string }
  ]
}`;

/** ค่า default ที่ปลอดภัยกรณี field ขาด */
function normalize(raw: Partial<AmuletAnalysis>): AmuletAnalysis {
  return {
    isAmulet: Boolean(raw.isAmulet),
    notAmuletMessage: raw.notAmuletMessage || "",
    name: raw.name || "ไม่สามารถระบุได้",
    temple: raw.temple || "ไม่ทราบแน่ชัด",
    yearBE: raw.yearBE || "ไม่ทราบแน่ชัด",
    material: raw.material || "ไม่ทราบแน่ชัด",
    blessings: Array.isArray(raw.blessings) ? raw.blessings : [],
    history: raw.history || "ไม่มีข้อมูล",
    priceRange: raw.priceRange || "ไม่สามารถประเมินได้",
    confidence:
      typeof raw.confidence === "number"
        ? Math.max(0, Math.min(100, Math.round(raw.confidence)))
        : 0,
    possibilities: Array.isArray(raw.possibilities) ? raw.possibilities : [],
  };
}

/**
 * วิเคราะห์ภาพพระเครื่องด้วย OpenAI Vision
 * @param imageDataUrl data URL ของรูป (data:image/...;base64,....)
 */
export async function analyzeAmuletImage(
  imageDataUrl: string
): Promise<AmuletAnalysis> {
  const openai = getClient();

  const completion = await openai.chat.completions.create({
    model: MODEL,
    temperature: 0.4,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `กรุณาวิเคราะห์พระเครื่องในภาพนี้\n\n${JSON_INSTRUCTION}`,
          },
          {
            type: "image_url",
            image_url: { url: imageDataUrl, detail: "high" },
          },
        ],
      },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("AI ไม่ได้ส่งผลลัพธ์กลับมา กรุณาลองใหม่อีกครั้ง");
  }

  let parsed: Partial<AmuletAnalysis>;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("ไม่สามารถอ่านผลลัพธ์จาก AI ได้ กรุณาลองใหม่อีกครั้ง");
  }

  return normalize(parsed);
}
