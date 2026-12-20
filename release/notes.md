# v0.16.0

## 主题编辑器

- 在 [Playground 主题编辑器](https://zyycn.github.io/codex-proxy-ui/theme-editor/) 中调整配色、尺寸、圆角和阴影，切换页面与组件预览，复制或下载 `theme.ts`
- 从 `@codex-proxy/ui/theme-editor` 按需引入 `ZThemeEditor`。通过插槽接入自己的预览页面和保存操作，支持搜索主题变量、撤销修改和恢复默认值
- 拖动画板任意位置即可平移，滚轮围绕指针缩放。画板内的控件仅展示样式，不接收点击或键盘焦点

## 组件更新

- `ZForm` 支持通过 `disabled` 统一禁用控件。单个控件显式设置的 `disabled` 优先
- 分页省略号支持前后跳转五页，跨过省略号时页码平滑移动。总页数减少时，分页会通知父组件修正越界页码
- 修复弹窗开关时遮罩闪烁和拖动越界的问题。宿主可通过 `--z-modal-inset-top` 为窗口标题栏预留空间
- 修复侧栏切换时悬停反馈提前消失和部分缩放比例下开关滑块跳动的问题，收窄浅色柔光卡片的阴影

## 升级须知

- 自定义 `UiLocale` 语言包需要在 `pagination` 中补充 `previousPages(count)` 和 `nextPages(count)`。内置语言包已更新
- 传入 `current-page` 或 `page-size` 时，分页以父组件的值为准。需要双向同步时使用 `v-model:current-page` 和 `v-model:page-size`

## 安装

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.16.0/codex-proxy-ui-0.16.0.tgz
```

需要 Node.js 24+、Vue 3.5+，包名为 `@codex-proxy/ui`
