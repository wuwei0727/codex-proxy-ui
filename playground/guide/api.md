# API 参考

组件、服务和工具函数支持按名称导入。Vite 插件使用默认导入

## 导入路径 {#入口}

| 导入路径                       | 公开能力                                                               |
| ------------------------------ | ---------------------------------------------------------------------- |
| `@codex-proxy/ui`              | 组件原名与 `Z*` 别名、通知服务、组合式函数、表格定义与颜色校验工具     |
| `@codex-proxy/ui/<component>`  | 对应组件、公开方法及类型，例如 `@codex-proxy/ui/form`                  |
| `@codex-proxy/ui/theme`        | 主题创建、应用、配置校验、CSS 变量与主题类型，见[主题定制](./theme.md) |
| `@codex-proxy/ui/theme-editor` | [主题编辑器](./theme.md#嵌入主题编辑器)、草稿创建函数与类型            |
| `@codex-proxy/ui/locale`       | `en`、`zhHans`、`zhHant` 语言包及 `UiLocale` 类型                      |
| `@codex-proxy/ui/vite`         | 默认导出 `CodexProxyUI` 构建插件，具名导出 `UIResolver` 及选项类型     |
| `@codex-proxy/ui/styles.css`   | 完整组件样式与公共动画                                                 |
| `@codex-proxy/ui/tailwind.css` | Tailwind CSS 4 的主题工具类                                            |

[`UIResolver(options?: UIResolverOptions)`](./installation.md#component-prefix) 配合 `unplugin-vue-components` 使用。`prefix` 默认为 `'Z'`，空字符串使用原名。自定义的标签名仅用于模板自动导入，例如 `XEmpty` 对应 `@codex-proxy/ui/empty` 的 `Empty` 导出。Vite 插件 `CodexProxyUI` 的 [`classPrefix`](./installation.md#class-prefix) 控制组件类名，[`themePrefix`](./theme.md#自定义主题前缀) 控制 CSS 变量名

## 可复用方法

| 方法                               | 用途与子路径                                                                     |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `ZMessage(options, context?)`      | 显示[短消息](../components/message.md)，从 `message` 导入                        |
| `createMessage(config?)`           | 创建独立的短消息服务，可传入响应式语言配置                                       |
| `ZNotification(options)`           | 默认通知服务；`notification`                                                     |
| `createNotification(config?)`      | 创建独立通知服务，支持响应式语言配置，返回 `NotificationService`；`notification` |
| `useModalFocus(panel, options)`    | 管理自定义模态面板的焦点、Tab 循环及 Escape；`dialog`                            |
| `useTableColumns(source, tableId)` | 管理表格列显隐、排序和持久化偏好；`table`                                        |
| `defineTableColumns(columns)`      | 保留行类型约束的列定义；`table`                                                  |
| `normalizeHexColor(value)`         | 校验六位 HEX，返回规范化颜色或 `null`；`color-picker`                            |
| `normalizeRgbaHexColor(value)`     | 校验八位 RGBA HEX，返回规范化颜色或 `null`；`color-picker`                       |
| `vLoading`                         | Vue 加载状态指令；`loading`                                                      |

组件的实例方法见各组件的 API 说明。通知服务的配置、参数和返回值分别使用 `NotificationConfig`、`NotificationOptions` 和 `NotificationHandle` 类型

## 组件尺寸

通过 `ZConfigProvider` 的 `size` 统一设置按钮、标签、表单控件、分段选择、表格和分页的尺寸。可选值为 `small`、`default` 和 `large`

```vue
<script setup lang="ts">
import { ZButton, ZConfigProvider } from '@codex-proxy/ui'
</script>

<template>
  <ZConfigProvider size="small">
    <ZButton>小按钮</ZButton>
    <ZButton size="default">
      默认按钮
    </ZButton>
  </ZConfigProvider>
</template>
```

组件自身的 `size` 优先级最高，包括显式设置的 `default`。未指定时，先继承[表单项或表单](../components/form.md#sizes)的尺寸，再使用最近一层设置了 `size` 的 `ZConfigProvider`

如果没有设置尺寸，分页使用 `small`，其他控件使用 `default`。切换尺寸不会改变绑定值、表格列宽、弹窗宽度或每页条数

## 表格默认配置

通过 `ZConfigProvider` 的 `table` 配置统一开启[溢出提示](../components/table.md#overflow)。表格和列可以分别覆盖配置

```vue
<ZConfigProvider :table="{ showOverflowTooltip: true, tooltipOptions: { showAfter: 350 } }">
  <App />
</ZConfigProvider>
```
