# v0.18.0

## 组件导入与样式

- 组件同时导出原名和带 `Z` 的别名，例如 `Button` 和 `ZButton`。使用 [UIResolver](https://zyycn.github.io/codex-proxy-ui/guide/installation#component-prefix) 可统一设置模板前缀并按需导入
- 组件文档列出了根节点、内部元素和状态的 [CSS 类名](https://zyycn.github.io/codex-proxy-ui/guide/installation#component-styles)。例如用 `.z-button__text` 单独调整按钮文字，切换模板前缀后选择器保持不变
- 下拉菜单、选择器、树形选择器和气泡支持 `popper-class`，可单独设置挂载到页面主体的浮层样式
- 消息改用中性背景，通过图标颜色区分类型。关闭按钮悬停时保持透明

## 升级须知

- `ZIconButton` 默认与 `ZButton` 一样显示实心背景。需要透明背景时使用 `text`，悬停时也要保持透明则使用 `link`
- 按钮用 `plain`、`text` 或 `link` 属性指定外观，例如将 `variant="text"` 或 `type="text"` 改为 `text`。实心按钮可直接移除 `variant="solid"`
- `ZPopover` 的 `trigger="hover-click"` 改为 `:trigger="['hover', 'click']"`，`hover-delay` 改为 `show-after`
- 调用 `ZMessage` 时移除 `plain` 和 `zIndex`，消息层级由浮层服务统一分配

## 安装

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.18.0/codex-proxy-ui-0.18.0.tgz
```

需要 Node.js 24+、Vue 3.5+，包名为 `@codex-proxy/ui`
