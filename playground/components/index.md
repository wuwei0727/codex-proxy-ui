---
pageClass: component-catalog
---

<script setup lang="ts">
import { AlignLeft, AppWindow, Badge, Bell, CalendarDays, ChevronsUpDown, CircleAlert, CircleDot, CircleUserRound, ClipboardList, Columns3, Ellipsis, FileText, Gauge, Hash, Inbox, LayoutList, List, ListChecks, ListFilter, Loader, MessageCircle, MessageSquareWarning, MousePointerClick, PanelLeft, PanelTop, PanelsTopLeft, Pipette, ScrollText, Settings2, Shapes, SlidersHorizontal, Sparkles, SquareCheck, SquareMousePointer, Table2, Tag, Tags, TextCursorInput, ToggleRight } from '@lucide/vue'
</script>

# 组件总览

## 基础

- [<MousePointerClick aria-hidden="true" /> **ZButton 按钮** 执行操作或提交表单](./button.md)
- [<SquareMousePointer aria-hidden="true" /> **ZIconButton 图标按钮** 仅用图标展示操作](./button.md#icon-button)
- [<Tag aria-hidden="true" /> **ZTag 标签** 状态、类别与短标签](./tag.md)
- [<Sparkles aria-hidden="true" /> **ZMotionIcon 动效图标** 鼠标悬停时播放图标动效](./motion-icon.md)

## 布局与导航

- [<PanelsTopLeft aria-hidden="true" /> **ZCard 卡片** 内容分组与卡片容器](./card.md)
- [<PanelTop aria-hidden="true" /> **ZPageHeader 页头** 页面标题、副标题与操作区](./page-header.md)
- [<PanelLeft aria-hidden="true" /> **ZSidebar 侧边栏** 在两级菜单中切换页面](./sidebar.md)
- [<Columns3 aria-hidden="true" /> **ZSegmented 分段选择** 切换视图或选项](./segmented.md)
- [<ListFilter aria-hidden="true" /> **ZDropdown 下拉菜单** 将常用操作收进下拉列表](./menu-item.md#dropdown)
- [<List aria-hidden="true" /> **ZMenuItem 菜单项** 在菜单中展示操作](./menu-item.md)
- [<ScrollText aria-hidden="true" /> **ZScrollbar 滚动容器** 在指定区域内横向或纵向滚动](./scrollbar.md)

## 表单

- [<ClipboardList aria-hidden="true" /> **ZForm 表单** 表单布局与提交](./form.md)
- [<ListChecks aria-hidden="true" /> **ZFormItem 表单项** 字段标签、提示与校验信息](./form.md)
- [<TextCursorInput aria-hidden="true" /> **ZInput 输入框** 单行文本输入](./input.md)
- [<Tags aria-hidden="true" /> **ZInputTag 标签输入** 逐条录入文本标签](./input-tag.md)
- [<Hash aria-hidden="true" /> **ZInputNumber 数字输入** 数值输入与步进操作](./input-number.md)
- [<AlignLeft aria-hidden="true" /> **ZTextarea 文本域** 多行文本输入](./textarea.md)
- [<ChevronsUpDown aria-hidden="true" /> **ZSelect 选择器** 选项列表与选择](./select.md)
- [<Shapes aria-hidden="true" /> **ZIconPicker 图标选择器** 可搜索图标网格与单项选择](./icon-picker.md)
- [<CalendarDays aria-hidden="true" /> **ZDatePicker 日期选择器** 日期、时间与范围选择](./date-picker.md)
- [<SquareCheck aria-hidden="true" /> **ZCheckbox 复选框** 独立开关与多项选择](./checkbox.md)
- [<CircleDot aria-hidden="true" /> **ZRadio 单选框** 同组互斥选项](./radio.md)
- [<ToggleRight aria-hidden="true" /> **ZSwitch 开关** 开启或关闭一项设置](./switch.md)
- [<Pipette aria-hidden="true" /> **ZColorPicker 颜色选择** 预设色、颜色输入与透明度](./color-picker.md)
- [<SlidersHorizontal aria-hidden="true" /> **ZSlider 滑块** 数值范围与步长调节](./slider.md)

## 数据展示

- [<CircleUserRound aria-hidden="true" /> **ZAvatar 头像** 展示用户图片、图标或姓名缩写](./avatar.md)
- [<Badge aria-hidden="true" /> **ZBadge 徽标** 标记未读数或新消息](./badge.md)
- [<Gauge aria-hidden="true" /> **ZProgress 进度条** 展示任务进度与用量占比](./progress.md)
- [<Table2 aria-hidden="true" /> **ZTable 表格** 列定义、数据、加载与空状态](./table.md)
- [<Ellipsis aria-hidden="true" /> **ZPagination 分页** 翻页与每页条数](./pagination.md)
- [<Settings2 aria-hidden="true" /> **ZTableColumnSettings 列设置** 列显隐、排序与恢复默认](./table.md#columns)
- [<FileText aria-hidden="true" /> **ZMarkdown 内容** 安全渲染 Markdown 内容](./markdown.md)

## 反馈与浮层

- [<CircleAlert aria-hidden="true" /> **ZAlert 提示** 在当前内容旁展示提示与操作](./alert.md)
- [<Inbox aria-hidden="true" /> **ZEmpty 空状态** 空内容反馈](./empty.md)
- [<LayoutList aria-hidden="true" /> **ZSkeleton 骨架屏** 内容占位](./skeleton.md)
- [<Bell aria-hidden="true" /> **ZNotification 消息提示** 操作结果提示](./notification.md)
- [<Loader aria-hidden="true" /> **v-loading 加载** 容器内加载蒙层](./loading.md)
- [<AppWindow aria-hidden="true" /> **ZDialog 弹窗** 弹窗内容与操作](./dialog.md)
- [<MessageSquareWarning aria-hidden="true" /> **ZConfirmDialog 确认弹窗** 确认与取消操作](./confirm-dialog.md)
- [<MessageCircle aria-hidden="true" /> **ZPopover 气泡** 在触发元素旁显示补充信息](./popover.md)
