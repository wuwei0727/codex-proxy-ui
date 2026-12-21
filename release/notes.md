# v0.19.1

## 优化改进

- Table 减少重复的行键计算和单元格格式化，换列动画结束后及时释放旧单元格
- Select 在大量选项已选中时，使用方向键切换选项更流畅
- Select、Popover 等下拉面板收起后不再持续监听外部点击和尺寸变化
- Dialog 和 Drawer 打开时更快聚焦首个可操作控件

## 问题修复

- 修复交叉关闭和重开弹窗时焦点无法回到原按钮的问题
- 修复移除自定义挂载容器后，Message 和 Notification 仍占用资源的问题
- 修复 Upload 在服务端渲染时创建本地图片预览地址的问题
- 修复 Upload 卸载后仍继续读取目录，以及同步清空队列时请求未中止的问题

## 升级须知

- Autocomplete 建议面板默认与 Select 一样隐藏箭头。如需保留箭头，请设置 `show-arrow`

## 安装

```bash
pnpm add https://github.com/zyycn/codex-proxy-ui/releases/download/v0.19.1/codex-proxy-ui-0.19.1.tgz
```

需要 Node.js 24+、Vue 3.5+，包名为 `@codex-proxy/ui`
