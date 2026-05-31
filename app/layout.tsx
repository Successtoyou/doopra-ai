import type { Metadata, Viewport } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";

const thaiFont = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-thai",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ดูพระ AI — วิเคราะห์พระเครื่องจากภาพ",
  description:
    "อัปโหลดรูปพระเครื่อง แล้วให้ AI ช่วยประเมินเบื้องต้นว่าอาจเป็นพระอะไร พร้อมข้อมูลประกอบ วัด ปีที่สร้าง เนื้อพระ พุทธคุณ และช่วงราคาประเมิน",
  keywords: ["พระเครื่อง", "ดูพระ", "วิเคราะห์พระ", "AI", "เบญจภาคี"],
};

export const viewport: Viewport = {
  themeColor: "#1A120B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={thaiFont.variable}>
      <body className="font-thai antialiased">{children}</body>
    </html>
  );
}
