# v0.20.0

## 新增功能

- [Table 多列排序](https://zyycn.github.io/codex-proxy-ui/components/table#multi-sort)支持按点击顺序设置排序优先级。用 `v-model:sort-state` 接收排序条件，由调用方对数据排序
- [列设置](https://zyycn.github.io/codex-proxy-ui/components/table#columns)新增列宽标尺，支持拖动、键盘调整和单列还原。确认后在当前浏览器保存列宽
- [Form](https://zyycn.github.io/codex-proxy-ui/components/form#description-overflow) 开启 `show-overflow-tooltip` 后，标签和说明分别在溢出时显示省略号，悬停、键盘聚焦或触屏点按可查看全文
- InputNumber 支持用 `align` 设置数字左对齐、居中或右对齐
- 组件和主题编辑器新增日语支持，可从 `@codex-proxy/ui/locale` 导入 `ja`

## 优化改进

- Table 横向滚动时，展开内容跟随可视区域。展开或收起一行时，其他行的详情保持不变
- Menu 的选中背景随子菜单展开和收起平滑移动
- 减少滚动时的重复渲染和多个浮层同时定位时的开销

## 问题修复

- 修复 Table 加载期间勾选状态与可见行不一致、空表仍显示合计的问题
- 修复 Markdown 链接和图片悬停时出现浏览器原生提示的问题

## 升级须知

- 调整列宽的入口已从表头移到列设置。需要调宽的表格请用同一次 `useTableColumns` 返回的 `visibleColumns` 和 `columnOptions` 分别接入 `ZTable` 和 `ZTableColumnSettings`
- 自行实现完整 `UiLocale` 的项目需在 `table` 中补充 `adjustWidths`、`finishResize`、`rulerHelp` 和 `fixedColumn`
- 已在开发版启用字段说明提示的项目，请将 `showDescriptionOverflowTooltip` 改为 `showOverflowTooltip`，模板中使用 `show-overflow-tooltip`

## 安装

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.20.0/codex-proxy-ui-0.20.0.tgz
```

需要 Node.js 24+、Vue 3.5+，包名为 `@codex-proxy/ui`
