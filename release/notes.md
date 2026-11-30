# v0.14.0

## 新增功能

- 新增 `ZIconPicker`，支持搜索、网格浏览、键盘选择和清除图标
- `ZDialog` 支持由内容自行管理滚动，便于固定工具栏并单独滚动列表或代码区
- `ZPopover` 支持通过 `show-arrow` 隐藏箭头

## 问题修复

- 滚动提示目标所在区域时关闭文字提示，避免提示跟随已移出可见区域的图标
- 修正浮层边缘定位，以及日期、标签和下拉选择控件在输入法组合期间的键盘操作

## 安装

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.14.0/codex-proxy-ui-0.14.0.tgz
```

需要 Node.js 24+、Vue 3.5+，包名为 `@codex-proxy/ui`
