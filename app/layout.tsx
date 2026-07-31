import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: {
    default: '衣服不闲置 - 智能衣橱管理工具 | 穿搭频次统计',
    template: '%s | 衣服不闲置',
  },
  description:
    '智能衣橱管理工具，记录每日穿搭及服饰使用频次，自动统计闲置单品。按季节/分类管理衣物，追踪穿搭频率，让每一件衣服都被充分利用。离线可用，数据本地存储，无需注册登录。',
  keywords: [
    '衣橱管理',
    '穿搭记录',
    '衣服闲置',
    '每日穿搭',
    '衣橱整理',
    '服饰管理',
    '穿搭频率统计',
    '智能衣橱',
  ],
  authors: [{name: '衣服不闲置'}],
  openGraph: {
    title: '衣服不闲置 - 智能衣橱管理工具',
    description:
      '记录每日穿搭及服饰使用频次，自动统计闲置单品，让每一件衣服都被充分利用。',
    type: 'website',
    siteName: '衣服不闲置',
    locale: 'zh_CN',
  },
  twitter: {
    card: 'summary_large_image',
    title: '衣服不闲置 - 智能衣橱管理工具',
    description:
      '记录每日穿搭及服饰使用频次，自动统计闲置单品，让每一件衣服都被充分利用。',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="zh-CN">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
