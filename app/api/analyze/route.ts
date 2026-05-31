import { NextRequest, NextResponse } from "next/server";
import { analyzeAmuletImage } from "@/lib/openai";
import type { AnalyzeApiResponse } from "@/types/amulet";

// บังคับให้รันบน Node.js runtime (ใช้ openai sdk) และไม่ cache
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { imageDataUrl?: string };
    const imageDataUrl = body?.imageDataUrl;

    // --- Validation ---
    if (!imageDataUrl || typeof imageDataUrl !== "string") {
      return json({ ok: false, error: "ไม่พบรูปภาพในคำขอ" }, 400);
    }

    const match = imageDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!match) {
      return json(
        { ok: false, error: "รูปแบบรูปภาพไม่ถูกต้อง (ต้องเป็น data URL แบบ base64)" },
        400
      );
    }

    const mime = match[1];
    const base64 = match[2];

    if (!ALLOWED_MIME.includes(mime)) {
      return json(
        { ok: false, error: "รองรับเฉพาะไฟล์ JPEG, PNG และ WebP เท่านั้น" },
        400
      );
    }

    // ตรวจขนาดไฟล์จริงจากความยาว base64
    const sizeBytes = Math.ceil((base64.length * 3) / 4);
    if (sizeBytes > MAX_FILE_BYTES) {
      return json(
        { ok: false, error: "ไฟล์มีขนาดเกิน 5MB กรุณาเลือกไฟล์ที่เล็กกว่านี้" },
        413
      );
    }

    // --- เรียก AI วิเคราะห์ ---
    const result = await analyzeAmuletImage(imageDataUrl);
    return json({ ok: true, data: result }, 200);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "เกิดข้อผิดพลาดในการวิเคราะห์ กรุณาลองใหม่อีกครั้ง";
    console.error("[/api/analyze] error:", err);
    return json({ ok: false, error: message }, 500);
  }
}

function json(payload: AnalyzeApiResponse, status: number) {
  return NextResponse.json(payload, { status });
}
