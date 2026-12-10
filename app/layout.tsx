import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "부분과 전체 & 양자역학 인물 시공간 아틀라스 (1900–1975)",
  description:
    "하이젠베르크 《부분과 전체》 독서를 돕기 위한 양자역학사 58인의 연도별 소속 기관 이동 궤적, 교류 관계망, 제1~20장 독서 연동 아틀라스",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" data-theme="light" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
