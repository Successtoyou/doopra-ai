"use client";

import type { AmuletAnalysis } from "@/types/amulet";
import WarningBox from "./WarningBox";

interface ResultCardProps {
  result: AmuletAnalysis;
  imageDataUrl?: string;
}

/** แถบแสดงระดับความมั่นใจ */
function ConfidenceBar({ value }: { value: number }) {
  const color =
    value >= 70 ? "from-emerald-400 to-emerald-600" : value >= 40 ? "from-amber-400 to-amber-600" : "from-red-400 to-red-600";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-cream/70">ความมั่นใจของ AI</span>
        <span className="font-semibold text-gold-light">{value}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-700`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

/** แถวข้อมูล label / value */
function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex gap-3 rounded-xl bg-white/5 p-3.5">
      <span className="text-xl" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-cream/60">{label}</p>
        <p className="font-medium text-cream">{value}</p>
      </div>
    </div>
  );
}

export default function ResultCard({ result, imageDataUrl }: ResultCardProps) {
  // กรณีไม่ใช่พระเครื่อง
  if (!result.isAmulet) {
    return (
      <div className="space-y-5 animate-fade-in-up">
        <div className="premium-card p-8 text-center">
          <div className="mb-3 text-5xl">🔍</div>
          <h3 className="text-xl font-semibold text-gold-light">
            {result.notAmuletMessage || "ไม่พบลักษณะของพระเครื่องในภาพนี้"}
          </h3>
          <p className="mt-2 text-sm text-cream/70">
            กรุณาอัปโหลดภาพพระเครื่องที่ชัดเจน แล้วลองวิเคราะห์อีกครั้ง
          </p>
        </div>
        <WarningBox />
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="premium-card overflow-hidden">
        {/* หัวการ์ด */}
        <div className="bg-gold-gradient px-6 py-5">
          <p className="text-sm font-medium text-sacred-brown/80">ผลการวิเคราะห์เบื้องต้น</p>
          <h2 className="text-2xl font-bold text-sacred-black sm:text-3xl">
            {result.name}
          </h2>
        </div>

        <div className="space-y-5 p-6">
          {imageDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageDataUrl}
              alt={result.name}
              className="mx-auto max-h-56 rounded-xl border border-gold/30 object-contain shadow-gold"
            />
          )}

          <ConfidenceBar value={result.confidence} />

          {/* ข้อมูลหลัก */}
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoRow icon="🏯" label="วัด / สำนักที่สร้าง" value={result.temple} />
            <InfoRow icon="📅" label="ปีที่สร้างโดยประมาณ" value={result.yearBE} />
            <InfoRow icon="🧱" label="เนื้อพระ" value={result.material} />
            <InfoRow icon="💰" label="ช่วงราคาประเมินเบื้องต้น" value={result.priceRange} />
          </div>

          {/* พุทธคุณ */}
          {result.blessings.length > 0 && (
            <div>
              <p className="mb-2 text-sm text-cream/60">✨ พุทธคุณ</p>
              <div className="flex flex-wrap gap-2">
                {result.blessings.map((b, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-sm text-gold-light"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ประวัติ */}
          <div className="rounded-xl bg-white/5 p-4">
            <p className="mb-1.5 text-sm text-cream/60">📜 ประวัติย่อ</p>
            <p className="text-sm leading-relaxed text-cream/90">{result.history}</p>
          </div>

          {/* ตัวเลือกที่เป็นไปได้ (กรณีไม่มั่นใจ) */}
          {result.possibilities.length > 0 && (
            <div className="rounded-xl border border-gold/30 bg-white/5 p-4">
              <p className="mb-3 text-sm font-medium text-gold-light">
                🤔 AI ไม่มั่นใจ — ตัวเลือกที่เป็นไปได้
              </p>
              <ul className="space-y-2.5">
                {result.possibilities.map((p, i) => (
                  <li key={i} className="rounded-lg bg-white/5 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-cream">{p.name}</span>
                      <span className="shrink-0 text-sm text-gold-light">
                        {p.confidence}%
                      </span>
                    </div>
                    {p.reason && (
                      <p className="mt-1 text-xs text-cream/60">{p.reason}</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <WarningBox />
    </div>
  );
}
