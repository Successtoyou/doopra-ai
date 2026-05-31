"use client";

import type { HistoryItem } from "@/types/amulet";

interface HistoryListProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("th-TH", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function HistoryList({ items, onSelect, onClear }: HistoryListProps) {
  if (items.length === 0) {
    return (
      <div className="premium-card p-8 text-center text-cream/50">
        <div className="mb-2 text-3xl">🗂️</div>
        <p className="text-sm">ยังไม่มีประวัติการวิเคราะห์</p>
      </div>
    );
  }

  return (
    <div className="premium-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gold-light">
          ประวัติการวิเคราะห์ล่าสุด
        </h3>
        <button onClick={onClear} className="btn-ghost text-xs">
          🗑️ ล้างประวัติ
        </button>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => onSelect(item)}
              className="flex w-full items-center gap-3 rounded-xl border border-gold/20 bg-white/5 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-gold/50 hover:bg-white/[0.08]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageDataUrl}
                alt={item.result.name}
                className="h-14 w-14 shrink-0 rounded-lg border border-gold/30 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-cream">
                  {item.result.isAmulet
                    ? item.result.name
                    : "ไม่พบลักษณะพระเครื่อง"}
                </p>
                <p className="truncate text-xs text-cream/60">
                  {item.result.isAmulet && `ความมั่นใจ ${item.result.confidence}% · `}
                  {formatDate(item.createdAt)}
                </p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
