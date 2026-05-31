"use client";

import { useCallback, useRef, useState } from "react";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

interface UploadBoxProps {
  /** เรียกเมื่อได้ไฟล์ที่ผ่าน validation พร้อม data URL */
  onImageSelected: (dataUrl: string, file: File) => void;
  disabled?: boolean;
}

export default function UploadBox({ onImageSelected, disabled }: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndRead = useCallback(
    (file: File) => {
      setError(null);

      if (!ALLOWED_TYPES.includes(file.type)) {
        setError("รองรับเฉพาะไฟล์ JPEG, PNG และ WebP เท่านั้น");
        return;
      }
      if (file.size > MAX_BYTES) {
        setError("ไฟล์มีขนาดเกิน 5MB กรุณาเลือกไฟล์ที่เล็กกว่านี้");
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        if (typeof result === "string") {
          onImageSelected(result, file);
        }
      };
      reader.onerror = () => setError("อ่านไฟล์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      reader.readAsDataURL(file);
    },
    [onImageSelected]
  );

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    validateAndRead(files[0]);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="w-full">
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            inputRef.current?.click();
          }
        }}
        className={`group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all duration-300
          ${
            isDragging
              ? "border-gold bg-gold/10 scale-[1.01]"
              : "border-gold/40 bg-white/5 hover:border-gold/70 hover:bg-white/[0.07]"
          }
          ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-gradient text-3xl shadow-gold transition-transform duration-300 group-hover:scale-110">
          📿
        </div>
        <p className="text-lg font-semibold text-gold-light">
          ลากรูปพระเครื่องมาวางที่นี่
        </p>
        <p className="text-sm text-cream/70">
          หรือ <span className="text-gold underline">คลิกเพื่อเลือกไฟล์</span>
        </p>
        <p className="text-xs text-cream/50">
          รองรับ JPEG, PNG, WebP · ขนาดไม่เกิน 5MB
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          disabled={disabled}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-2.5 text-sm text-red-300 animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}
