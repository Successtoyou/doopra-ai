"use client";

import { useCallback, useEffect, useState } from "react";
import UploadBox from "@/components/UploadBox";
import ResultCard from "@/components/ResultCard";
import HistoryList from "@/components/HistoryList";
import type {
  AmuletAnalysis,
  AnalyzeApiResponse,
  HistoryItem,
} from "@/types/amulet";

const HISTORY_KEY = "doopra-ai-history";
const MAX_HISTORY = 10;

/** ย่อขนาดรูปก่อนเก็บลง localStorage เพื่อไม่ให้เต็มโควต้า */
function shrinkImage(dataUrl: string, maxSize = 320): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function HomePage() {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [result, setResult] = useState<AmuletAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // โหลดประวัติจาก localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const persistHistory = useCallback((items: HistoryItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch {
      /* localStorage อาจเต็ม — ข้ามได้ */
    }
  }, []);

  const handleImageSelected = (dataUrl: string) => {
    setImageDataUrl(dataUrl);
    setResult(null);
    setError(null);
  };

  const handleReset = () => {
    setImageDataUrl(null);
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!imageDataUrl) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl }),
      });
      const payload = (await res.json()) as AnalyzeApiResponse;

      if (!res.ok || !payload.ok || !payload.data) {
        throw new Error(payload.error || "เกิดข้อผิดพลาดในการวิเคราะห์");
      }

      setResult(payload.data);

      // บันทึกประวัติ (ย่อรูปก่อนเก็บ)
      const thumb = await shrinkImage(imageDataUrl);
      const newItem: HistoryItem = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : String(Date.now()),
        createdAt: new Date().toISOString(),
        imageDataUrl: thumb,
        result: payload.data,
      };
      persistHistory([newItem, ...history].slice(0, MAX_HISTORY));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการวิเคราะห์ กรุณาลองใหม่อีกครั้ง"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setImageDataUrl(item.imageDataUrl);
    setResult(item.result);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* ===== Header ===== */}
      <header className="sticky top-0 z-20 border-b border-gold/20 bg-sacred-dark/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-gradient text-xl shadow-gold">
              📿
            </span>
            <div>
              <h1 className="text-lg font-bold text-gold-gradient leading-tight">
                ดูพระ AI
              </h1>
              <p className="text-[11px] text-cream/50">วิเคราะห์พระเครื่องจากภาพ</p>
            </div>
          </div>
          <span className="hidden text-xs text-cream/50 sm:block">
            ขับเคลื่อนด้วย AI Vision
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
        {/* ===== Hero Section ===== */}
        <section className="mb-10 text-center animate-fade-in-up">
          <h2 className="text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
            <span className="text-gold-gradient">วิเคราะห์พระเครื่อง</span>
            <br className="sm:hidden" /> จากภาพถ่ายด้วย AI
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-cream/70 sm:text-base">
            อัปโหลดรูปพระเครื่องของคุณ แล้วให้ AI ช่วยประเมินเบื้องต้นว่าอาจเป็นพระอะไร
            พร้อมข้อมูลวัด ปีที่สร้าง เนื้อพระ พุทธคุณ และช่วงราคาประเมิน
          </p>
        </section>

        {/* ===== Upload + Preview + Analyze ===== */}
        <section className="mx-auto max-w-2xl">
          {!imageDataUrl ? (
            <UploadBox onImageSelected={handleImageSelected} disabled={loading} />
          ) : (
            <div className="premium-card animate-fade-in p-5">
              {/* Image Preview */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageDataUrl}
                alt="ตัวอย่างพระเครื่องที่อัปโหลด"
                className="mx-auto max-h-72 rounded-xl border border-gold/30 object-contain shadow-gold"
              />
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="btn-gold"
                >
                  {loading ? "⏳ กำลังวิเคราะห์..." : "🔮 วิเคราะห์พระ"}
                </button>
                <button
                  onClick={handleReset}
                  disabled={loading}
                  className="btn-ghost"
                >
                  เลือกรูปใหม่
                </button>
              </div>
            </div>
          )}

          {/* ===== Error ===== */}
          {error && (
            <p className="mt-5 rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-center text-sm text-red-300 animate-fade-in">
              ⚠️ {error}
            </p>
          )}

          {/* ===== Loading State ===== */}
          {loading && (
            <div className="mt-6 premium-card p-8 text-center animate-fade-in">
              <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-gold/30 border-t-gold" />
              <p className="text-gold-light animate-pulse-soft">
                AI กำลังตรวจสอบลักษณะพระ...
              </p>
              <div className="mt-4 space-y-2">
                <div className="shimmer h-3 w-3/4 mx-auto rounded-full" />
                <div className="shimmer h-3 w-1/2 mx-auto rounded-full" />
              </div>
            </div>
          )}
        </section>

        {/* ===== Result Cards ===== */}
        {result && !loading && (
          <section className="mx-auto mt-8 max-w-2xl">
            <ResultCard result={result} imageDataUrl={imageDataUrl ?? undefined} />
          </section>
        )}

        {/* ===== Search History ===== */}
        <section className="mt-12">
          <HistoryList
            items={history}
            onSelect={handleSelectHistory}
            onClear={() => persistHistory([])}
          />
        </section>
      </main>

      {/* ===== Footer ===== */}
      <footer className="border-t border-gold/20 bg-sacred-dark/60 py-6">
        <div className="mx-auto max-w-5xl px-4 text-center text-xs text-cream/50">
          <p className="mb-1.5 text-gold-light">📿 ดูพระ AI</p>
          <p className="leading-relaxed">
            ผลวิเคราะห์เป็นการประเมินเบื้องต้นจากภาพเท่านั้น ไม่ใช่การยืนยันพระแท้/พระเก๊
            หรือมูลค่าจริง · ควรปรึกษาผู้เชี่ยวชาญก่อนตัดสินใจเสมอ
          </p>
          <p className="mt-3 text-cream/40">
            © {new Date().getFullYear()} ดูพระ AI · เพื่อการศึกษาและอ้างอิงเบื้องต้น
          </p>
        </div>
      </footer>
    </div>
  );
}
