# v0.19.0

## 新增功能

- [Menu 导航菜单](https://zyycn.github.io/codex-proxy-ui/components/menu)支持纵向侧栏、横向导航、多级子菜单和分组
- 使用 Autocomplete 展示本地或异步输入建议，使用 Cascader 逐级选择数据
- 使用 Anchor 跟随当前章节，使用 Backtop 返回页面或指定滚动区域的顶部
- 新增响应式栅格、布局容器和可拖动折叠的分隔面板
- [组件总览](https://zyycn.github.io/codex-proxy-ui/components/)支持按中文名、英文名和用途搜索

## 优化改进

- Select 可自定义下拉面板的页头、页脚、加载内容和挂载位置，支持键盘翻页
- 拖动标签排序时，相邻标签平滑让位，快速松手也能看到位置变化
- 组件样式放入 `components` 层，可用 Tailwind 工具类覆盖。Vite 插件支持通过 `classPrefix` 自定义组件类名前缀

## 问题修复

- 修复关闭对话框或抽屉后，下拉列表和气泡仍停留在页面上的问题
- 修复替换头像时图片闪烁的问题

## 升级须知

- 已移除 `ZSidebar`，请用 `ZAside` 承载侧栏，将导航项改为 `ZMenu`、`ZSubMenu` 和 `ZMenuItem`
- 按需导入 `ZMenuItem` 时，将 `@codex-proxy/ui/menu-item` 改为 `@codex-proxy/ui/menu`
- 自行实现完整 `UiLocale` 的项目需补充 `backtop` 和 `splitter` 文案

## 安装

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.19.0/codex-proxy-ui-0.19.0.tgz
```

需要 Node.js 24+、Vue 3.5+，包名为 `@codex-proxy/ui`
