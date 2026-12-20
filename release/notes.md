# v0.17.0

## 表格与表单

- [表格](https://zyycn.github.io/codex-proxy-ui/components/table#selection)内置多选、全选和禁选行。为选择列设置 `reserveSelection: true`，配合唯一的 `row-key` 即可跨页保留选择
- 表格支持拖动或用键盘调整列宽、合并单元格、显示合计行。可用 `show-overflow-tooltip` 查看被截断的内容
- 新增复选框组、单选框组、时间选择器和树形选择器。下拉选择支持选项分组和创建新选项，数字输入支持清空、严格步进和格式化

## 新组件与交互

- 新增标签页、折叠面板、抽屉、步骤条和时间线。用[漫游引导](https://zyycn.github.io/codex-proxy-ui/components/tour)逐步介绍页面操作，用水印标记文档或图片
- [上传](https://zyycn.github.io/codex-proxy-ui/components/upload)支持拖放、手动提交和图片卡片。进度条新增圆环和仪表盘，通知可沿图标外缘显示倒计时
- 新增文字提示、气泡确认和轻量消息。浮层根据实际弹出位置调整动效，侧栏改用浏览器原生动画，移除 GSAP 和 `@vueuse/integrations` 依赖

## 升级须知

- 自定义 `UiLocale` 需补齐 `image`、`tabs`、`tour`、`steps`、`upload`，以及 `table` 下的 `selectAll`、`selectRow`、`resize` 和 `sum`。内置语言包已更新
- `ZSegmented` 默认按内容确定宽度。需要铺满容器时，设置 `width: 100%` 或添加 `class="w-full"`

## 安装

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.17.0/codex-proxy-ui-0.17.0.tgz
```

需要 Node.js 24+、Vue 3.5+，包名为 `@codex-proxy/ui`
