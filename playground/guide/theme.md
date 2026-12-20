<script setup lang="ts">
import ThemeMaterialDemo from '../examples/ThemeMaterialDemo.vue'
</script>

# 主题定制

使用预设配色，或按需调整主色、圆角、控件尺寸和阴影

[打开主题编辑器](../theme-editor/index.md)，选择预设，在组件或示例页面中预览效果。在全局或组件面板中按中文名称、Token 名或 CSS 变量名搜索，例如 `--z-card-border-radius`。修改仅保留在当前页面，离开前请复制或下载 `theme.ts`

## 设置主题 {#独立应用}

在客户端入口调用 `applyTheme`，将主题应用到整个页面

```ts
import { applyTheme, createTheme } from '@codex-proxy/ui/theme'
import '@codex-proxy/ui/styles.css'

applyTheme(
  document.documentElement,
  createTheme({ scheme: 'light' }),
)
```

`createTheme()` 默认创建浅色主题。使用服务端渲染时，请在客户端挂载后再调用 `applyTheme`

## 配色与密度

用 `colorId` 选择配色，用 `preset` 选择材质。只想切换配色和尺寸时，保留原来的 `preset`

```ts
import { createTheme, resolveThemeProfile } from '@codex-proxy/ui/theme'

const colorId = 'deep-teal'
const { customization } = resolveThemeProfile(colorId)
const theme = createTheme({ colorId, customization, preset: 'soft' })
```

- 使用推荐材质和尺寸时，传入 `createTheme({ colorId, ...themeProfiles[colorId] })`
- 保留已设置的功能色和中性色时，将原来的 `customization.seed` 作为第二个参数传给 `resolveThemeProfile`
- 使用自定义主色时，设置 `colorId: 'custom'`，并通过 `primaryColor` 传入十六进制色值
- 使用自定义背景色时，设置 `customization.seed.colorBgBase`。它的优先级高于预设背景色

## 表面材质

设置 `preset: 'soft'` 开启柔光。试着切换下方的材质，观察卡片下沿、按钮和选中项的阴影。字号、圆角、控件尺寸和表格行高都会保留

柔光模式下，弹窗背景会轻微虚化。如果系统开启了减少透明度，背景只显示遮罩

<DemoExample wide>

<ClientOnly>
  <ThemeMaterialDemo />
</ClientOnly>

<template #source>

<<< @/examples/ThemeMaterialDemo.vue

</template>

</DemoExample>

## 自定义样式

用 `seed` 调整全局字号、控件高度和圆角。要单独设置某个组件，请使用 `component` 或 `tokenOverrides`

```ts
import { createTheme } from '@codex-proxy/ui/theme'

const theme = createTheme({
  preset: 'soft',
  scheme: 'light',
  colorId: 'custom',
  primaryColor: '#0E7C72',
  customization: {
    seed: { fontSize: 14, controlHeight: 40, borderRadius: 10 },
    component: { tableRowHeight: 64, cardBorderRadius: 20, modalBorderRadius: 12 },
    tokenOverrides: {
      'segmented-track-bg': '#0E7C7220',
      'menu-item-selected-shadow': 'none',
    },
  },
})
```

上例为卡片和弹窗分别设置了圆角，也调整了分段选择的背景，关闭了菜单选中项的阴影。输入框和按钮保持原有样式

`tokenOverrides` 只接受允许覆盖的字段。无效的颜色设置会被忽略，自定义主色无效时使用默认色，尺寸会限制在允许范围内

`switch-unchecked-bg` 和 `brand-mark-bg` 分别控制开关关闭时的背景与品牌图标底色，前景色会随之调整。`input-tag-bg` 支持透明度。用 `input-error-active-bg` 和 `input-error-active-shadow` 调整错误输入框的悬停与聚焦反馈

## 局部主题

局部主题将派生的 Token 绑定到容器，不改写文档级主题

```vue
<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui'
import { createTheme, createThemeVars } from '@codex-proxy/ui/theme'

const theme = createTheme({ scheme: 'dark', colorId: 'deep-teal' })
</script>

<template>
  <section :data-theme="theme.scheme" :data-theme-color="theme.colorId" :style="createThemeVars(theme.tokens)">
    <ZButton type="primary">
      局部主题按钮
    </ZButton>
  </section>
</template>
```

挂载到 `body` 的弹窗等浮层会继承全局主题。要让 Popover 和 DatePicker 使用局部配色，请设置 `:teleported="false"`

## 深色与浅色

`createTheme` 的 `scheme` 接受 `'light'` 或 `'dark'`。跟随系统时先用 `resolveThemeScheme('system', prefersDark)` 解析模式，`prefersDark` 由应用读取系统偏好

文档顶部的主题开关可用于检查所有示例的明暗状态

## 自定义主题前缀

组件库默认使用 `--z-` 作为 CSS 变量前缀。例如，要将 `--z-color-primary` 改为 `--acme-color-primary`，在 Vite 配置中设置 `themePrefix`

```ts
import CodexProxyUI from '@codex-proxy/ui/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    CodexProxyUI({ themePrefix: 'acme' })
  ],
})
```

前缀以小写字母开头，支持小写字母、数字和连字符。更改后重新构建，运行时不切换前缀

插件会转换 CSS 变量的声明和引用。组件名和类名保持不变，仍可使用 `ZButton`、`z-input` 和 `bg-z-primary`

使用上面的配置后，滚动条悬停样式会读取 `var(--acme-scrollbar-thumb-hover-bg)`。Tailwind 工具类在源码中保留完整拼写，便于静态扫描。要单独调整某个滚动条，可以用 [`.z-scrollbar__thumb`](../components/scrollbar.md#css-类名) 定位滑块，参见[覆盖组件样式](./installation.md#component-styles)

JavaScript 中使用 `getThemeVarName('color-primary')` 获取当前前缀下的变量名，使用 `createThemeVars(theme.tokens)` 生成可绑定到元素的 CSS 变量对象。主题配置的存储和传递始终使用语义 Token 名，不包含前缀

## 嵌入主题编辑器

从 `@codex-proxy/ui/theme-editor` 按需导入 `ZThemeEditor`。给编辑器设置可用高度，通过 `v-model` 读取草稿。下面的示例把应用状态保留在当前页面，刷新后恢复默认值

```vue
<script setup lang="ts">
import type { ThemeOptions } from '@codex-proxy/ui/theme'
import { ZButton, ZCard } from '@codex-proxy/ui'
import { applyTheme, createTheme } from '@codex-proxy/ui/theme'
import { createThemeEditorDraft, ZThemeEditor } from '@codex-proxy/ui/theme-editor'
import { shallowRef } from 'vue'
import '@codex-proxy/ui/styles.css'

const saved = shallowRef(createThemeEditorDraft())
const draft = shallowRef(saved.value)

function applyDraft(options: ThemeOptions) {
  applyTheme(document.documentElement, createTheme(options))
  saved.value = draft.value
}
</script>

<template>
  <ZThemeEditor v-model="draft" :baseline="saved" style="height: 100dvh">
    <template #status="{ count }">
      {{ count }} 处修改
    </template>
    <template #actions="{ dirty, options }">
      <ZButton :disabled="!dirty" @click="applyDraft(options)">
        应用
      </ZButton>
    </template>
    <template #preview="{ scene }">
      <ZCard v-if="scene === 'page'" header="工作空间">
        本周共有 12 个活跃项目
      </ZCard>
      <ZButton v-else type="primary">
        新建项目
      </ZButton>
    </template>
  </ZThemeEditor>
</template>
```

- `baseline` 决定修改计数和撤销目标。替换基线时，编辑器会同步未修改的草稿，保留未保存的编辑
- `actions` 插槽提供 `dirty` 和当前预览的 `ThemeOptions`。需要持久化时保存完整的 `ThemeEditorDraft`，这样能保留跟随系统的模式
- `preview` 插槽提供 `scene`、`theme`、`variables` 和 `options`。`scene` 的类型为 `ThemeEditorPreview`，取值为 `page` 或 `components`。预览内容使用隔离的样式，异步引入样式后可递增 `stylesRevision` 重新同步
- 默认画板尺寸为 1600 × 1808，可用 `boardWidth` 和 `boardHeight` 调整。拖动画板任意位置即可平移，滚轮缩放。画板内的控件仅用于展示，不接收点击或键盘焦点

### CSS 类名

`.z-theme-editor__preview-host` 是预览区的 Shadow DOM 宿主。预览主题和画板在其影子根内，页面上的祖先选择器无法跨越这层边界

| 选择器                                                                                            | 作用位置                                              |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `.z-theme-editor`、`.z-theme-editor.is-dirty`                                                     | 编辑器根节点、草稿与基线不同时的根节点                |
| `.z-theme-editor__header`、`.z-theme-editor__status`、`.z-theme-editor__actions`                  | 页头、状态插槽容器、操作区                            |
| `.z-theme-editor__body`、`.z-theme-editor__panel`                                                 | 编辑与预览的公共容器、编辑面板                        |
| `.z-theme-editor__scope`、`.z-theme-editor__search`                                               | 编辑层级切换器、搜索输入组件根节点                    |
| `.z-theme-editor__global-panel`、`.z-theme-editor__component-panel`                               | 全局、组件 Token 面板                                 |
| `.z-theme-editor__mode`、`.z-theme-editor__material`、`.z-theme-editor__category`                 | 模式、材质、全局 Token 分类切换器                     |
| `.z-theme-editor__presets`、`.z-theme-editor__preset`、`.z-theme-editor__scene`                   | 配色预设组、预设按钮、预设示意图                      |
| `.z-theme-editor__preset.is-selected`                                                             | 当前选中的预设按钮                                    |
| `.z-theme-editor__derived`                                                                        | 派生变量折叠区                                        |
| `.z-theme-editor__components`、`.z-theme-editor__component`                                       | 组件分类列表、单个分类按钮                            |
| `.z-theme-editor__component.is-selected`、`.z-theme-editor__group`                                | 已选的分类按钮、组件 Token 分组                       |
| `.z-theme-editor__empty`                                                                          | 搜索无结果时的提示                                    |
| `.z-theme-editor__field`、`.z-theme-editor__field.is-overridden`                                  | 单个 Token 字段、已覆盖默认值的字段                   |
| `.z-theme-editor__field--color`、`.z-theme-editor__field--number`、`.z-theme-editor__field--text` | 颜色、数值、文本字段                                  |
| `.z-theme-editor__label`、`.z-theme-editor__token`、`.z-theme-editor__value`                      | 字段标签区、Token 名、颜色值                          |
| `.z-theme-editor__reset`                                                                          | 单项恢复按钮                                          |
| `.z-theme-editor__field.is-invalid`、`.z-theme-editor__error`                                     | 格式无效的文本字段、错误提示                          |
| `.z-theme-editor__preview`、`.z-theme-editor__toolbar`                                            | 实时预览区、预览工具栏                                |
| `.z-theme-editor__preview-type`、`.z-theme-editor__controls`                                      | 预览类型切换器、缩放操作区                            |
| `.z-theme-editor__viewport`、`.z-theme-editor__viewport.is-dragging`                              | 画板视口、拖动中的视口                                |
| `.z-theme-editor__stage`、`.z-theme-editor__preview-host`                                         | 画板定位容器、Shadow DOM 宿主                         |
| `.z-theme-editor__preview-scope`、`.z-theme-editor__board`                                        | 影子根内应用预览主题的容器、承载 `preview` 插槽的画板 |

## API 参考 {#公开-api}

`createTheme` 返回的 `Theme` 包含材质 `preset`、明暗模式 `scheme`、配色 `colorId`、主色 `seed`、基础变量 `seedTokens` 和完整的主题变量 `tokens`

| 导出                                                                                          | 用途                                                 |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `createThemeSeedTokens(options?)`                                                             | 仅解析 Seed，适用于品牌色卡等无需完整主题的预览      |
| `createTheme(options?)`                                                                       | 生成独立的 `Theme`，省略配置时使用浅色与默认配色     |
| `resolveThemeProfile(colorId, currentSeed?)`                                                  | 取得预设材质和配置，保留已有的功能色与中性色覆盖     |
| `applyTheme(root, theme)`                                                                     | 将主题应用到文档根元素                               |
| `resolveThemeScheme(mode, prefersDark)`                                                       | 将系统跟随模式解析为明暗方案                         |
| `createThemeVars(tokens)`、`getThemeVarName(name)`                                            | 生成当前构建前缀下的 CSS 变量                        |
| `isThemeMode(value)`、`isThemePresetId(value)`、`isThemeColorId(value)`                       | 校验外部或持久化配置中的枚举值                       |
| `normalizeThemeCustomization(value)`                                                          | 规范化持久化的主题覆盖配置                           |
| `supportsThemeTokenAlpha(name)`                                                               | 判断指定 Token 是否允许透明填充                      |
| `defaultThemeMode`、`defaultThemePresetId`、`defaultThemeColorId`、`defaultThemePrimaryColor` | 应用初始化和重置可复用的默认值                       |
| `themePresets`、`themeColorPresets`、`themeTokenNames`、`themePrefix`                         | 表面材质预设、品牌配色、语义 Token 名和 CSS 变量前缀 |
