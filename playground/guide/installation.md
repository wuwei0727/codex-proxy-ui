# 快速开始

在 Vue 3 项目中安装 Codex Proxy UI，并添加一个按钮

## 安装

环境要求为 Node.js 24+ 和 Vue 3.5+。组件库通过 [GitHub Releases](https://github.com/zyycn/codex-proxy-ui/releases) 分发，安装时使用对应版本的压缩包地址

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.17.0/codex-proxy-ui-0.17.0.tgz
```

提交项目的锁文件以固定版本。每个版本都提供 `.sha256` 文件，方便校验安装包

## 引入样式和主题

在 `main.ts` 中引入一次组件样式，并在挂载应用前初始化[主题](./theme.md)

```ts
import { applyTheme, createTheme } from '@codex-proxy/ui/theme'
import '@codex-proxy/ui/styles.css'

applyTheme(document.documentElement, createTheme())
```

使用服务端渲染时，请在客户端调用 `applyTheme`

## 使用组件 {#组件入口}

在 `App.vue` 中导入 `ZButton`。点击按钮即可更新计数

```vue
<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui'
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <ZButton type="primary" @click="count++">
    已点击 {{ count }} 次
  </ZButton>
</template>
```

更多示例见[组件总览](../components/index.md)

## 按需导入

打包工具可以通过 tree-shaking 移除未使用的组件。你也可以直接从组件路径导入

```ts
import { ZButton } from '@codex-proxy/ui/button'
```

两种方式都提供 TypeScript 类型声明。Vue 由项目提供，`styles.css` 包含完整的组件样式，不随 JavaScript 一起裁剪

## 使用 Tailwind CSS {#样式边界}

如果项目使用 Tailwind CSS 4，在样式入口中引入主题映射，即可使用组件库提供的工具类

```css
@import 'tailwindcss/theme.css' layer(theme);
@import '@codex-proxy/ui/tailwind.css';
@import 'tailwindcss/utilities.css' layer(utilities);
```

## 公共过渡动画

在 Vue 的 `<Transition>` 上设置 `name`，即可使用 `styles.css` 中的过渡效果

| 名称            | 效果与用途                                                                       |
| --------------- | -------------------------------------------------------------------------------- |
| `z-fade`        | 淡入淡出，用于遮罩和无方向的状态切换                                             |
| `z-slide-fade`  | 从触发器向最终显示的一侧滑入，关闭时淡出。用于 Popover、Select、日期选择器等浮层 |
| `z-zoom-in-top` | 从顶部纵向展开、收起，用于表单错误提示                                           |

```vue
<Transition name="z-fade">
  <p v-if="visible">提示内容</p>
</Transition>
```

三种公共过渡均为 200ms，只改变透明度和变换，布局高度保持不变。系统启用 `prefers-reduced-motion: reduce` 时关闭过渡

| 场景           | 时长  | 示例                               |
| -------------- | ----- | ---------------------------------- |
| 操作反馈       | 150ms | 悬停、按压、表格行底色             |
| 状态切换与浮层 | 200ms | 开关、分段选择、行展开、弹窗、通知 |
| 导航布局       | 300ms | 侧栏折叠、选中块移动、子菜单展开   |

悬停和按压使用常规缓动，进入与移动时减速，退出时加速。加载、进度和品牌图标保留各自的节奏
