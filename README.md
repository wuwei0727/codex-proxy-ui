<!-- prettier-ignore -->
<h1 align="center">
  <a href="https://zyycn.github.io/codex-proxy-ui/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.webp">
      <img src="docs/images/banner-light.webp" width="100%" alt="Codex Proxy UI">
    </picture>
  </a>
</h1>

<div align="center">

**面向管理端与插件的 Vue 3 组件库**

[![Release](https://img.shields.io/github/v/release/zyycn/codex-proxy-ui?display_name=tag&sort=semver&style=flat-square&color=4b6edb&label=&logo=github)](https://github.com/zyycn/codex-proxy-ui/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/zyycn/codex-proxy-ui/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/zyycn/codex-proxy-ui/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg?style=flat-square)](LICENSE)

[**快速开始**](#快速开始) · [在线演示](https://zyycn.github.io/codex-proxy-ui/) · [组件总览](https://zyycn.github.io/codex-proxy-ui/components/) · [API](https://zyycn.github.io/codex-proxy-ui/guide/api)

</div>

## 特性

- **[按需导入](https://zyycn.github.io/codex-proxy-ui/guide/installation)**　提供带 TypeScript 类型声明的 ESM 入口和组件子路径
- **[主题定制](https://zyycn.github.io/codex-proxy-ui/guide/theme)**　切换明暗模式与预设配色，也能为局部区域单独设置主题
- **[表单校验](https://zyycn.github.io/codex-proxy-ui/components/form)**　用 `FormRules<T>` 定义规则，支持异步校验与字段重置
- **[数据表格](https://zyycn.github.io/codex-proxy-ui/components/table)**　通过列设置调整顺序、隐藏指定列或恢复默认布局
- **[语言配置](https://zyycn.github.io/codex-proxy-ui/guide/i18n)**　内置简体中文、繁体中文和英文，可通过 `ZConfigProvider` 加载自定义语言包

## 快速开始

### 安装

需要 Vue 3.5+ 和 Node.js 24+

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.19.0/codex-proxy-ui-0.19.0.tgz
```

`@codex-proxy/ui` 通过 [GitHub Releases](https://github.com/zyycn/codex-proxy-ui/releases) 分发，尚未发布到 npm。每个版本都附带 `.sha256` 校验文件。提交项目锁文件可固定版本和完整性摘要

### 初始化主题

在 `src/main.ts` 中引入样式，挂载应用前调用 `applyTheme`

```ts
import { applyTheme, createTheme } from '@codex-proxy/ui/theme'
import { createApp } from 'vue'
import App from './App.vue'
import '@codex-proxy/ui/styles.css'

applyTheme(document.documentElement, createTheme())
createApp(App).mount('#app')
```

默认使用浅色主题。服务端渲染（SSR）项目请在客户端挂载后调用 `applyTheme`

### 使用组件

将以下代码放入 `src/App.vue`，点击卡片中的按钮即可更新计数

```vue
<script setup lang="ts">
import { ZButton, ZCard } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const count = shallowRef(0)
</script>

<template>
  <ZCard header="计数器">
    <ZButton type="primary" @click="count++">
      已点击 {{ count }} 次
    </ZButton>
  </ZCard>
</template>
```

组件无需全局注册，模板中可写 `ZButton` 或 `z-button`。组件同时导出原名 `Button`，也支持[自定义组件前缀和自动导入](playground/guide/installation.md#component-prefix)。可以从组件子路径导入

```ts
import { ZButton } from '@codex-proxy/ui/button'
```

打包工具可通过 tree-shaking 移除未使用的 JavaScript。`styles.css` 包含完整组件样式，不随导入裁剪，也无需安装 Tailwind CSS

## 文档

在 [Playground](https://zyycn.github.io/codex-proxy-ui/) 中切换主题、操作组件并查看示例源码。查看特定版本的 API 时，请切换到对应的 Git 标签

| 主题 | 指南与示例 |
| --- | --- |
| [安装指南](playground/guide/installation.md) | 按需导入、Tailwind CSS 4 接入与过渡动画 |
| [覆盖组件样式](playground/guide/installation.md#component-styles) | 组件类名、局部覆盖和传送到页面主体的浮层 |
| [组件目录](playground/components/index.md) | [日期选择](https://zyycn.github.io/codex-proxy-ui/components/date-picker) · [分页](https://zyycn.github.io/codex-proxy-ui/components/pagination) · [弹窗](https://zyycn.github.io/codex-proxy-ui/components/dialog) · [通知](https://zyycn.github.io/codex-proxy-ui/components/notification) · [Markdown](https://zyycn.github.io/codex-proxy-ui/components/markdown) |
| [主题定制](playground/guide/theme.md) | 自定义主色、圆角、控件尺寸和组件变量 |
| [主题编辑器](https://zyycn.github.io/codex-proxy-ui/theme-editor/) | 实时预览页面和组件，复制或下载主题代码 |
| [国际化](playground/guide/i18n.md) | 配置语言包、通知与自定义文案 |
| [API 参考](playground/guide/api.md) | 导入路径、可复用方法与组件尺寸 |
| [组件开发规范](playground/guide/conventions.md) | 交互、样式、文档与测试约定 |
| [源码联调](playground/guide/development.md) | 在应用中使用组件源码与热更新 |

## 本地开发

使用 Node.js 24+ 和 [package.json](package.json) 指定的 pnpm 版本

```bash
git clone https://github.com/zyycn/codex-proxy-ui.git
cd codex-proxy-ui
pnpm install --frozen-lockfile
pnpm dev
```

打开 [本地 Playground](http://127.0.0.1:5176/)，修改组件或文档后页面会自动更新

<details>
<summary>检查、测试与打包</summary>

```bash
pnpm lint
pnpm typecheck
pnpm exec playwright install --only-shell chromium
pnpm test
pnpm build
pnpm exec tsc -p tests/consumer
node tests/consumer/check-package.mjs
pnpm build:playground
```

组件测试放在对应组件的 `__tests__` 下。`*.test.ts` 使用 Vue Test Utils 和 happy-dom 检查交互与事件，`*.browser.test.ts` 使用 Chromium 验证实际排版、字重与颜色合成。跨组件用例验证主题、窄屏、键盘和无障碍名称。库构建后从消费方检查公开类型、导入路径和组件按需打包范围

`pnpm pack` 自动构建 JavaScript、CSS 和类型声明，并生成可安装的归档。正式版本的[发布工作流](.github/workflows/release.yml)同步更新在线 Playground

</details>

[组件架构](docs/architecture.md) · [版本发布](https://github.com/zyycn/codex-proxy-ui/releases) · [问题反馈](https://github.com/zyycn/codex-proxy-ui/issues) · [Codex Proxy RS](https://github.com/zyycn/codex-proxy-rs)
