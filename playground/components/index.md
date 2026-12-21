---
pageClass: component-catalog
---

<script setup lang="ts">
import { ArrowUp, ListStart, Search, Grid2X2, LayoutDashboard, Columns2, Network, Stamp, MapPinned, BetweenHorizontalStart, SeparatorHorizontal, ListOrdered, Clock, ListTree, Upload, Image, Images, FolderTree, History, PanelRight, CircleHelp, MessageSquare, AlignLeft, AppWindow, Badge, Bell, CalendarDays, ChevronsUpDown, CircleAlert, CircleDot, CircleUserRound, ClipboardList, Columns3, Ellipsis, FileText, Gauge, Hash, Inbox, LayoutList, List, ListChecks, ListFilter, Link2, Loader, MessageCircle, MessageSquareWarning, MousePointerClick, PanelLeft, PanelTop, PanelsTopLeft, Pipette, ScrollText, Settings2, Shapes, SlidersHorizontal, Sparkles, SquareCheck, SquareMousePointer, Table2, Tag, Tags, TextCursorInput, ToggleRight, Type } from '@lucide/vue'
import ComponentCatalog from '../.vitepress/theme/ComponentCatalog.vue'
</script>

<ComponentCatalog>

<template #title>

# 组件总览

</template>

## 基础组件

- [<MousePointerClick aria-hidden="true" /> **ZButton 按钮** 执行操作或提交表单](./button.md)
- [<Columns3 aria-hidden="true" /> **ZButtonGroup 按钮组** 组合相关操作](./button.md#button-group)
- [<SquareMousePointer aria-hidden="true" /> **ZIconButton 图标按钮** 仅用图标展示操作](./button.md#icon-button)
- [<Sparkles aria-hidden="true" /> **ZMotionIcon 动效图标** 鼠标悬停时播放图标动效](./motion-icon.md)
- [<Link2 aria-hidden="true" /> **ZLink 链接** 打开页面或跳转到锚点](./link.md)
- [<Type aria-hidden="true" /> **ZText 文本** 语义颜色和单行或多行截断](./text.md)
- [<ScrollText aria-hidden="true" /> **ZScrollbar 滚动容器** 在指定区域内横向或纵向滚动](./scrollbar.md)
- [<Grid2X2 aria-hidden="true" /> **ZRow / ZCol 布局** 组合响应式的 24 栏栅格](./layout.md)
- [<LayoutDashboard aria-hidden="true" /> **ZContainer 布局容器** 组织页头、侧栏、主体与页脚](./container.md)
- [<Columns2 aria-hidden="true" /> **ZSplitter 分隔面板** 拖动或折叠相邻区域](./splitter.md)
- [<BetweenHorizontalStart aria-hidden="true" /> **ZSpace 间距** 按方向排列元素并统一留白](./space.md)

## 配置组件

- [<Settings2 aria-hidden="true" /> **ZConfigProvider 全局配置** 可嵌套的默认值、语言与层级](./config-provider.md)

## 表单组件

- [<Network aria-hidden="true" /> **ZCascader 级联选择器** 逐级选择路径或节点](./cascader.md)
- [<Network aria-hidden="true" /> **ZCascaderPanel 级联面板** 在页面内逐级浏览和选择](./cascader.md#cascader-panel)
- [<SquareCheck aria-hidden="true" /> **ZCheckbox 复选框** 独立开关与多项选择](./checkbox.md)
- [<ListChecks aria-hidden="true" /> **ZCheckboxGroup 复选框组** 在一组选项中选择多项](./checkbox.md#checkbox-group)
- [<Pipette aria-hidden="true" /> **ZColorPicker 颜色选择** 预设色、颜色输入与透明度](./color-picker.md)
- [<CalendarDays aria-hidden="true" /> **ZDatePicker 日期选择器** 日期、时间与范围选择](./date-picker.md)
- [<ClipboardList aria-hidden="true" /> **ZForm 表单** 字段布局、校验与提交](./form.md)
- [<Shapes aria-hidden="true" /> **ZIconPicker 图标选择器** 可搜索图标网格与单项选择](./icon-picker.md)
- [<Search aria-hidden="true" /> **ZAutocomplete 自动补全** 根据输入内容提供建议](./autocomplete.md)
- [<TextCursorInput aria-hidden="true" /> **ZInput 输入框** 单行文本输入](./input.md)
- [<Hash aria-hidden="true" /> **ZInputNumber 数字输入** 数值输入与步进操作](./input-number.md)
- [<Tags aria-hidden="true" /> **ZInputTag 标签输入** 逐条录入文本标签](./input-tag.md)
- [<AlignLeft aria-hidden="true" /> **ZTextarea 文本域** 多行文本输入](./textarea.md)
- [<CircleDot aria-hidden="true" /> **ZRadio 单选框** 同组互斥选项](./radio.md)
- [<CircleDot aria-hidden="true" /> **ZRadioGroup 单选框组** 在一组选项中选择一项](./radio.md#radio-group)
- [<ChevronsUpDown aria-hidden="true" /> **ZSelect 选择器** 选项列表与选择](./select.md)
- [<SlidersHorizontal aria-hidden="true" /> **ZSlider 滑块** 数值范围与步长调节](./slider.md)
- [<ToggleRight aria-hidden="true" /> **ZSwitch 开关** 开启或关闭一项设置](./switch.md)
- [<Clock aria-hidden="true" /> **ZTimePicker 时间选择器** 选择时分秒并限制可用时间](./time-picker.md)
- [<ListTree aria-hidden="true" /> **ZTreeSelect 树形选择** 从层级数据中选取一个或多个值](./tree-select.md)
- [<Upload aria-hidden="true" /> **ZUpload 上传** 选择、拖放和上传文件](./upload.md)

## 数据展示

- [<CircleUserRound aria-hidden="true" /> **ZAvatar 头像** 展示用户图片、图标或姓名缩写](./avatar.md)
- [<Badge aria-hidden="true" /> **ZBadge 徽标** 标记未读数或新消息](./badge.md)
- [<PanelsTopLeft aria-hidden="true" /> **ZCard 卡片** 内容分组与卡片容器](./card.md)
- [<ChevronsUpDown aria-hidden="true" /> **ZCollapse 折叠面板** 逐项查看长内容](./collapse.md)
- [<List aria-hidden="true" /> **ZDescriptions 描述列表** 分栏展示字段和取值](./descriptions.md)
- [<Inbox aria-hidden="true" /> **ZEmpty 空状态** 空内容反馈](./empty.md)
- [<Image aria-hidden="true" /> **ZImage 图片** 展示图片并处理加载和失败状态](./image.md)
- [<Images aria-hidden="true" /> **ZImageViewer 图片查看器** 切换、缩放和旋转图片](./image-viewer.md)
- [<FileText aria-hidden="true" /> **ZMarkdown 内容** 安全渲染 Markdown 内容](./markdown.md)
- [<Ellipsis aria-hidden="true" /> **ZPagination 分页** 翻页与每页条数](./pagination.md)
- [<Gauge aria-hidden="true" /> **ZProgress 进度条** 展示任务进度与用量占比](./progress.md)
- [<LayoutList aria-hidden="true" /> **ZSkeleton 骨架屏** 内容占位](./skeleton.md)
- [<Table2 aria-hidden="true" /> **ZTable 表格** 列定义、数据、加载与空状态](./table.md)
- [<Settings2 aria-hidden="true" /> **ZTableColumnSettings 列设置** 列显隐、排序与恢复默认](./table.md#columns)
- [<Tag aria-hidden="true" /> **ZTag 标签** 状态、类别与短标签](./tag.md)
- [<History aria-hidden="true" /> **ZTimeline 时间线** 按时间展示一组记录](./timeline.md)
- [<MapPinned aria-hidden="true" /> **ZTour 漫游式引导** 按步骤介绍界面中的操作入口](./tour.md)
- [<FolderTree aria-hidden="true" /> **ZTree 树形控件** 展开、筛选和勾选层级数据](./tree.md)
- [<Columns3 aria-hidden="true" /> **ZSegmented 分段选择** 切换视图或选项](./segmented.md)

## 导航

- [<ListStart aria-hidden="true" /> **ZAnchor 锚点** 按目录跳转并标记当前章节](./anchor.md)
- [<ArrowUp aria-hidden="true" /> **ZBacktop 回到顶部** 返回页面或滚动区域顶部](./backtop.md)
- [<ListFilter aria-hidden="true" /> **ZDropdown 下拉菜单** 将常用操作收进下拉列表](./dropdown.md)
- [<List aria-hidden="true" /> **ZMenuItem 菜单项** 在菜单中展示操作](./menu-item.md)
- [<PanelLeft aria-hidden="true" /> **ZMenu 导航菜单** 在侧栏和顶部导航中切换页面](./menu.md)
- [<PanelTop aria-hidden="true" /> **ZPageHeader 页头** 页面标题、副标题与操作区](./page-header.md)
- [<ListOrdered aria-hidden="true" /> **ZSteps 步骤条** 按顺序展示进度和步骤状态](./steps.md)
- [<PanelsTopLeft aria-hidden="true" /> **ZTabs 标签页** 用关联的页签切换内容面板](./tabs.md)

## 反馈组件

- [<CircleAlert aria-hidden="true" /> **ZAlert 提示** 在当前内容旁展示提示与操作](./alert.md)
- [<AppWindow aria-hidden="true" /> **ZDialog 弹窗** 弹窗内容与操作](./dialog.md)
- [<PanelRight aria-hidden="true" /> **ZDrawer 抽屉** 从屏幕边缘展开面板](./drawer.md)
- [<Loader aria-hidden="true" /> **v-loading 加载** 容器内加载蒙层](./loading.md)
- [<MessageSquare aria-hidden="true" /> **ZMessage 消息提示** 显示简短操作反馈](./message.md)
- [<MessageSquareWarning aria-hidden="true" /> **ZConfirmDialog 确认弹窗** 确认与取消操作](./confirm-dialog.md)
- [<Bell aria-hidden="true" /> **ZNotification 通知** 操作结果提示](./notification.md)
- [<CircleHelp aria-hidden="true" /> **ZPopconfirm 气泡确认** 就近确认简短操作](./popconfirm.md)
- [<MessageCircle aria-hidden="true" /> **ZPopover 气泡** 在触发元素旁显示补充信息](./popover.md)
- [<MessageCircle aria-hidden="true" /> **ZTooltip 文字提示** 悬停或聚焦时显示简短说明](./tooltip.md)

## 其他

- [<SeparatorHorizontal aria-hidden="true" /> **ZDivider 分割线** 划分同一页面内的内容区](./divider.md)
- [<Stamp aria-hidden="true" /> **ZWatermark 水印** 在指定区域平铺文字或图片](./watermark.md)

</ComponentCatalog>
