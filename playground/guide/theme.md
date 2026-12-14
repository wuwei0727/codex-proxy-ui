<script setup lang="ts">
import ThemeMaterialDemo from '../examples/ThemeMaterialDemo.vue'
</script>

# 主题定制

使用预设配色，或按需调整主色、圆角、控件尺寸和阴影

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
  plugins: [CodexProxyUI({ themePrefix: 'acme' })],
})
```

前缀以小写字母开头，支持小写字母、数字和连字符。更改后重新构建，运行时不切换前缀

插件会转换 CSS 变量的声明和引用。组件名和类名保持不变，仍可使用 `ZButton`、`z-input` 和 `bg-z-primary`

JavaScript 中使用 `getThemeVarName('color-primary')` 获取当前前缀下的变量名，使用 `createThemeVars(theme.tokens)` 生成可绑定到元素的 CSS 变量对象。主题配置的存储和传递始终使用语义 Token 名，不包含前缀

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
