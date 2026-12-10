import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://physics-and-beyond-atlas.vercel.app";
const SITE_TITLE = "《부분과 전체》 & 양자역학 인물 시공간 아틀라스 (1900–1975)";
const SITE_DESCRIPTION =
  "하이젠베르크 《부분과 전체》 독서를 돕는 양자역학사 58인의 연도별 소속 기관 이동 궤적, 교류 관계망, 제1~20장 대화 지도";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: "부분과 전체 & 양자역학 시공간 아틀라스",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "《부분과 전체》 & 양자역학 인물 시공간 아틀라스 (1900–1975)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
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
