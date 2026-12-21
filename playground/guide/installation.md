# 快速开始

在 Vue 3 项目中安装 Codex Proxy UI，并添加一个按钮

## 安装

环境要求为 Node.js 24+ 和 Vue 3.5+。组件库通过 [GitHub Releases](https://github.com/zyycn/codex-proxy-ui/releases) 分发，安装时使用对应版本的压缩包地址

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.18.0/codex-proxy-ui-0.18.0.tgz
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

## 自定义组件前缀 {#component-prefix}

组件同时导出原名和带 `Z` 的别名，二者指向同一个组件。只在当前文件换名时，可以直接用导入别名

```vue
<script setup lang="ts">
import { Button as XButton, Empty as XEmpty } from '@codex-proxy/ui'
</script>

<template>
  <XEmpty title="暂无数据">
    <template #action>
      <XButton>新建</XButton>
    </template>
  </XEmpty>
</template>
```

要在整个项目中使用 `X` 前缀，可以安装自动导入插件，在 `vite.config.ts` 中配置一次

```bash
pnpm add -D unplugin-vue-components
```

```ts
import { UIResolver } from '@codex-proxy/ui/vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    vue(),
    Components({
      resolvers: [
        UIResolver({ prefix: 'X' })
      ],
      dts: 'src/components.d.ts',
    }),
  ],
})
```

现在可以直接在模板中写 `<XEmpty />` 或 `<x-empty />`，省去上例中的手动导入。启动开发服务器并打开使用组件的页面，让插件生成类型声明，确保项目的 `tsconfig` 包含该文件。样式仍需[引入一次](#引入样式和主题)

| `prefix`    | 模板标签             | 自动导入                                    |
| ----------- | -------------------- | ------------------------------------------- |
| 省略        | `<ZEmpty />`         | `Empty` 来自 `@codex-proxy/ui/empty`        |
| `'X'`       | `<XButtonGroup />`   | `ButtonGroup` 来自 `@codex-proxy/ui/button` |
| `'acme-ui'` | `<AcmeUiFormItem />` | `FormItem` 来自 `@codex-proxy/ui/form`      |
| `''`        | `<Empty />`          | `Empty` 来自 `@codex-proxy/ui/empty`        |

非空前缀以字母开头，可包含字母、数字和分隔单词的连字符。无前缀时建议用 PascalCase，避免与原生标签重名

切换前缀后需要同步修改模板标签。迁移期间可同时配置 `[UIResolver(), UIResolver({ prefix: 'X' })]`。解析器只处理公开组件，手动导入、`ZMessage`、`ZNotification`、`vLoading` 和[主题变量前缀](./theme.md#自定义主题前缀)各自独立

## 自定义类名前缀 {#class-prefix}

组件类名前缀默认为 `z`。要让 `ZText` 渲染为 `.desk-ui-text`，在 `vite.config.ts` 中配置 `classPrefix`

```ts
import CodexProxyUI from '@codex-proxy/ui/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    CodexProxyUI({ classPrefix: 'desk-ui' }),
  ],
})
```

前缀以小写字母开头，可包含小写字母、数字和分隔单词的连字符。按上文在 `main.ts` 引入样式，重新构建后，组件、`vLoading`、`ZMessage` 和 `ZNotification` 的类名与样式一起生效。使用默认配置时无需改动项目

三个前缀可以分别设置。下表以弹窗为例

| 配置                                       | 默认结果            | 自定义结果              |
| ------------------------------------------ | ------------------- | ----------------------- |
| `UIResolver({ prefix: 'X' })`              | `<ZDialog>`         | `<XDialog>`             |
| `CodexProxyUI({ classPrefix: 'desk-ui' })` | `.z-dialog__body`   | `.desk-ui-dialog__body` |
| `CodexProxyUI({ themePrefix: 'brand' })`   | `--z-color-primary` | `--brand-color-primary` |

同时改类名和变量时，使用 `CodexProxyUI({ classPrefix: 'desk-ui', themePrefix: 'brand' })`。业务样式和测试中的组件选择器需要手动同步，例如 `.desk-ui-dialog.is-open`。状态类 `is-open`、工具类 `bg-z-primary` 和过渡名 `z-fade` 保持原名

## 覆盖组件样式 {#component-styles}

全站换色、字体和圆角优先使用[主题变量](./theme.md)。只调整某个组件时，查看对应组件页的「CSS 类名」。按 F12 打开浏览器开发者工具，选中目标元素后，先看 `class` 中的组件名和部位名，例如 `.z-dialog__body` 对应弹窗正文

以下示例使用默认[类名前缀](#class-prefix)。组件的固定样式放在 `components` 层，业务的 Tailwind 工具类在 `utilities` 层生效。例如 `<ZDialog header-class="p-0">` 可以去掉头部内边距

| 选择器     | 示例                   | 作用           |
| ---------- | ---------------------- | -------------- |
| 根节点     | `.z-button`            | 选中整个按钮   |
| 内部元素   | `.z-button__text`      | 只选中文字容器 |
| 类型或尺寸 | `.z-button--primary`   | 选中主按钮     |
| 状态       | `.z-button.is-loading` | 只在加载中生效 |

全局样式可直接使用 `.z-button--primary .z-button__text`。在 Vue 的 `<style scoped>` 中，给组件加一个业务类，再用 `:deep()` 选中内部元素。这样同页其他空状态的标题保持原样

```vue
<template>
  <ZEmpty class="account-empty" title="暂无账号" />
</template>

<style scoped>
.account-empty :deep(.z-empty__title) {
  font-size: 1.125rem;
}
</style>
```

下拉框和弹窗的面板默认传送到 `body`。业务容器的后代选择器无法匹配这些面板。用 `popper-class` 或 `modal-class` 标记实例，在全局样式中定位面板内的元素

```vue
<script setup lang="ts">
import { ZButton, ZDialog, ZSelect } from '@codex-proxy/ui'
import { ref } from 'vue'

const account = ref('Design')
const accounts = ['Design', 'Support'].map(value => ({ label: value, value }))
const visible = ref(false)
</script>

<template>
  <ZSelect v-model="account" :options="accounts" popper-class="account-options" />
  <ZButton @click="visible = true">
    查看账号
  </ZButton>
  <ZDialog v-model="visible" title="账号详情" modal-class="account-dialog">
    {{ account }}
  </ZDialog>
</template>

<style>
.account-options .z-select__option.is-selected {
  font-weight: 700;
}

.account-dialog .z-dialog__body {
  padding-inline: 2rem;
}
</style>
```

在局部样式中也可以用 `:global(.account-options .z-select__option.is-selected)`。组件内部的工具类和节点层级会随布局调整，建议只依赖文档列出的选择器。Markdown 正文使用 Shadow DOM，见 [Markdown 样式入口](../components/markdown.md#css-类名)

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
