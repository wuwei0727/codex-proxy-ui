# v0.15.0

## 新增功能

- 新增 Alert 警告、Avatar 头像、Badge 徽标和 Progress 进度条，支持按需引入
- Button 和 IconButton 支持自定义加载图标，Button 支持圆角按钮和图标属性
- Input 支持前后缀图标和字数统计，Switch 支持加载状态，Card 支持通过 `footer` 设置底部内容
- 主题开放更多组件颜色与阴影，支持单独调整菜单、表格、输入标签、错误输入框、开关和品牌图标等样式

## 优化改进

- 柔光材质统一卡片、输入框、按钮、导航和浮层的层次，调整悬停、选中和键盘焦点反馈
- 统一常用交互动效，适配减少动态效果的系统偏好
- 更新 Playground 首页、主题画廊和交互示例，优化文档导航、代码复制和示例背景

## 问题修复

- 修复嵌套弹窗关闭顺序和焦点恢复问题，改善小尺寸触发器的气泡箭头定位
- 修复分段选项被遮挡和字号未跟随主题的问题，稳定选择器搜索时的字重和图标选择器的异步布局
- 修正禁用链接按钮的背景和表格排序图标的对齐，修复日期选择器在 Node.js 下的模块导入

## 升级须知

本版移除以下旧属性，请同步更新调用代码。

| 组件 | 旧属性 | 新属性 |
| --- | --- | --- |
| Card | `title` | `header` |
| ColorPicker | `allow-alpha` | `show-alpha` |
| ColorPicker | `presets` | `predefine` |
| Scrollbar | `always-visible` | `always` |
| Select | `empty-text` | `no-data-text` |
| Table | `scrollbar-always-visible` | `scrollbar-always-on` |

ColorPicker 默认关闭透明度，需要时显式设置 `show-alpha`。Card 的 `#title` 插槽和 Table 的 `empty-text` 属性保持原有用途。

## 安装

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.15.0/codex-proxy-ui-0.15.0.tgz
```

需要 Node.js 24+、Vue 3.5+，包名为 `@codex-proxy/ui`
