# 衣服不闲置 — Agent 指南

## 构建与检查命令

| 命令 | 作用 |
|---------|------|
| `pnpm dev` | 启动 Next.js 开发服务器（端口 3000） |
| `pnpm build` | 生产构建（`next build`） |
| `pnpm lint` | 对所有文件运行 ESLint |
| `pnpm clean` | 清除 `.next/` 缓存 |

使用 **pnpm**，不要用 npm 或 bun — `pnpm-lock.yaml` 是权威的锁定文件；`bun.lock` 已过期。

## 架构

- **Next.js 16 App Router**（扁平 `app/` 目录：`layout.tsx`、`page.tsx`、`not-found.tsx`）。
- **所有数据存储在客户端 IndexedDB** 中（通过 `idb` 库），无后端 API。图片以压缩后的 Base64 Data URL 存储（最大 800×800，JPEG 质量 85%，通过 `compressAndResizeImage` 处理）。
- **中文 UI**：季节 = `'春装' | '夏装' | '秋装' | '冬装'`，分类 = `'上装' | '下装' | '裙装' | '鞋子' | '配饰'`。
- **路径别名**：`@/*` 映射到项目根目录（`./*`）。始终使用 `@/components/…`、`@/lib/…` 等导入方式。

## 编码规范

- **导入方式**：仅使用 named exports。除 Next.js 页面外不使用 default export。
- **样式**：Tailwind CSS v4（`globals.css` 中使用 `@import "tailwindcss"`，**不是**旧的 `@tailwind` 指令）。CSS 自定义属性定义在 `:root` 中。`lib/utils.ts` 提供了 `cn()` 工具函数（`clsx` + `tailwind-merge`）。
- **状态管理**：组件使用 `useState`/`useEffect` + `lib/db.ts` 的回调函数，无全局状态管理库。
- **TypeScript**：开启 strict 模式。`tsconfig.json` 中配置了 `paths: { "@/*": ["./*"] }`。

## 易踩坑点

1. **`DISABLE_HMR=true` 可禁用文件监听。** 设置后 webpack 忽略所有文件变更——避免 agent 编辑文件时触发页面闪烁重载。**不要**删除 `next.config.ts` 中的这段逻辑。
2. **`turbopack: {}` 实际上是启用的**，尽管注释写着"Explicitly disable Turbopack"——注释有误导性，Turbopack 是开启的。自定义 webpack 配置（HMR 控制）与之共存。
3. **存在两个 ESLint 配置文件**：`eslint.config.mjs`（扁平配置，ESLint v9 实际使用）和 `.eslintrc.json`（旧版格式，v9 忽略）。只编辑 `eslint.config.mjs`。
4. **`tw-animate-css`** 是 devDependency，但未在 `globals.css` 中导入——要使用该库的 CSS 动画，需要显式添加 `@import "tw-animate-css"`。
5. **`<body>` 上的 `suppressHydrationWarning`**——这是因为 `getTodayDateString()` 在服务端和客户端渲染时会生成不同值，必须加上。
6. **示例种子数据**（`lib/sampleData.ts`）仅在首次加载时生效（IndexedDB 为空时，由 `initDatabase()` 触发）。当前仅含 1 件衣服 + 1 套穿搭，如需重新播种需清除浏览器存储。
7. **`canvas-confetti`** 在保存穿搭时触发——删除前请检查 `page.tsx` 中的 `confetti()` 调用，不要误删。
