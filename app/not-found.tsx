import type {Metadata} from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '页面未找到',
  description: '抱歉，您访问的页面不存在或已被移除。',
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-stone-50 text-stone-800">
      <h2 className="text-2xl font-bold mb-2">页面未找到 (404)</h2>
      <p className="text-stone-500 mb-6 text-sm">抱歉，您访问的页面不存在或已被移除。</p>
      <Link
        href="/"
        className="px-5 py-2.5 bg-rose-500 text-white font-medium rounded-xl text-xs hover:bg-rose-600 transition-colors shadow-xs"
      >
        返回首页
      </Link>
    </div>
  );
}
