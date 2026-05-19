import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '설렘수학 심화교재 생성기',
  description: 'AI가 자동으로 설렘수학 THINK1, THINK2 문제를 생성합니다.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
