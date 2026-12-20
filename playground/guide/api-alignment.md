---
outline: 2
---

# API 对齐清单

从 Element Plus 迁移时，先找对应组件，再按 Props、Events、Slots、Exposes 核对调用。点击「本库用法」查看参数、类型、默认值和示例。新增 API 遵循[组件开发规范](./conventions.md#公开-api)

- **[基础组件](#基础组件)** [Button](#zbutton)、[IconButton](#ziconbutton)、[ButtonGroup](#zbuttongroup)、[MotionIcon](#zmotionicon)、[Link](#zlink)、[Text](#ztext)、[Scrollbar](#zscrollbar)、[Space](#zspace)
- **[配置组件](#配置组件)** [ConfigProvider](#zconfigprovider)
- **[表单组件](#表单组件)** [Checkbox](#zcheckbox)、[CheckboxGroup](#zcheckboxgroup)、[ColorPicker](#zcolorpicker)、[DatePicker](#zdatepicker)、[Form](#zform)、[FormItem](#zformitem)、[IconPicker](#ziconpicker)、[Input](#zinput)、[InputNumber](#zinputnumber)、[InputTag](#zinputtag)、[Textarea](#ztextarea)、[Radio](#zradio)、[RadioGroup](#zradiogroup)、[Select](#zselect)、[Slider](#zslider)、[Switch](#zswitch)、[TimePicker](#ztimepicker)、[TreeSelect](#ztreeselect)、[Upload](#zupload)
- **[数据展示](#数据展示)** [Avatar](#zavatar)、[Badge](#zbadge)、[Card](#zcard)、[Collapse](#zcollapse)、[CollapseItem](#zcollapseitem)、[Descriptions](#zdescriptions)、[DescriptionsItem](#zdescriptionsitem)、[Empty](#zempty)、[Image](#zimage)、[ImageViewer](#zimageviewer)、[Markdown](#zmarkdown)、[Pagination](#zpagination)、[Progress](#zprogress)、[Skeleton](#zskeleton)、[Table](#ztable)、[TableColumn](#tablecolumn)、[TableColumnSettings](#ztablecolumnsettings)、[Tag](#ztag)、[Timeline](#ztimeline)、[TimelineItem](#ztimelineitem)、[Tour](#ztour)、[TourStep](#ztourstep)、[Tree](#ztree)、[Segmented](#zsegmented)
- **[导航](#导航)** [Dropdown](#zdropdown)、[DropdownMenu](#zdropdownmenu)、[DropdownItem](#zdropdownitem)、[MenuItem](#zmenuitem)、[Sidebar](#zsidebar)、[PageHeader](#zpageheader)、[Steps](#zsteps)、[Step](#zstep)、[Tabs](#ztabs)、[TabPane](#ztabpane)
- **[反馈组件](#反馈组件)** [Alert](#zalert)、[Dialog](#zdialog)、[Drawer](#zdrawer)、[v-loading](#v-loading)、[Message](#zmessage)、[ConfirmDialog](#zconfirmdialog)、[Notification](#znotification)、[Popconfirm](#zpopconfirm)、[Popover](#zpopover)、[Tooltip](#ztooltip)
- **[其他](#其他)** [Divider](#zdivider)、[Watermark](#zwatermark)
- **[主题编辑](#主题编辑)** [ThemeEditor](#zthemeeditor)

## 如何读表

- **本库**列出当前公开名称。与参照同名的项排在前面，**本库另有**标出本库单独提供的接口。没有直接对应组件的条目只列本库用法
- **Element Plus 另列**表示官方表中列出、本库未单独声明的名称。原生属性和事件仍可能透传给控件，详见组件页。`—` 表示该栏没有条目
- Props 和普通事件使用模板写法，`model-value` 与 `update:modelValue` 对应默认 `v-model`。具名模型同理。插槽名、实例成员和对象字段保留原名。服务的 Props 是选项，回调也在此列，Exposes 包含返回句柄和服务方法
- 参照 [Element Plus 2.14.10](https://github.com/element-plus/element-plus/tree/2.14.10/packages/components) 的公开 API 表，结合源码补充模型更新、继承属性及事件等。下方官网链接可能随版本更新。同名只表示入口对应，值类型、默认值、事件参数和触发条件仍需按本库用法核对

## 基础组件

### ZButton

[本库用法](../components/button.md) · [Element Plus Button](https://element-plus.org/zh-CN/component/button.html)

`type` 选语义，`native-type` 控制原生行为。已有 `variant` 调用仍可用，`link`、`text` 和 `plain` 优先

| API     | 本库                                                                                                                                                                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `size`、`type`、`plain`、`text`、`bg`、`link`、`round`、`circle`、`dashed`、`loading`、`loading-icon`、`disabled`、`icon`、`autofocus`、`native-type`、`auto-insert-space`、`color`、`dark`、`tag`<br>**本库另有** `icon-position`、`square`、`variant` |
| Events  | `click`                                                                                                                                                                                                                                                 |
| Slots   | `default`、`loading`、`icon`                                                                                                                                                                                                                            |
| Exposes | `ref`、`size`、`type`、`disabled`、`shouldAddSpace`<br>**本库另有** `element`、`focus`、`blur`                                                                                                                                                          |

### ZIconButton

[本库用法](../components/button.md#icon-button-api) · [Element Plus Button](https://element-plus.org/zh-CN/component/button.html)

本库的纯图标按钮，参照 Button。用 `aria-label` 命名，`pressed` 表示按下状态

| API     | 本库                                                                                                                                                                                                                             | Element Plus 另列   |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Props   | `size`、`type`、`plain`、`text`、`bg`、`link`、`round`、`circle`、`dashed`、`loading`、`loading-icon`、`disabled`、`icon`、`autofocus`、`native-type`、`color`、`dark`、`tag`<br>**本库另有** `variant`、`aria-label`、`pressed` | `auto-insert-space` |
| Events  | `click`                                                                                                                                                                                                                          | —                   |
| Slots   | `default`、`loading`                                                                                                                                                                                                             | `icon`              |
| Exposes | `ref`、`size`、`type`、`disabled`<br>**本库另有** `element`、`focus`、`blur`                                                                                                                                                     | `shouldAddSpace`    |

### ZButtonGroup

[本库用法](../components/button.md#button-group) · [Element Plus ButtonGroup](https://element-plus.org/zh-CN/component/button.html)

从 `@codex-proxy/ui/button` 导入。组内按钮可单独覆盖尺寸和类型

| API     | 本库                        |
| ------- | --------------------------- |
| Props   | `size`、`type`、`direction` |
| Events  | —                           |
| Slots   | `default`                   |
| Exposes | —                           |

### ZMotionIcon

[本库用法](../components/motion-icon.md) · 本库组件

将图标放在默认插槽中，系统偏好减少动效时停用动画

| API     | 本库            |
| ------- | --------------- |
| Props   | `as`、`variant` |
| Events  | —               |
| Slots   | `default`       |
| Exposes | —               |

### ZLink

[本库用法](../components/link.md) · [Element Plus Link](https://element-plus.org/zh-CN/component/link.html)

用 `href` 导航。禁用时移除链接地址并跳过 Tab 聚焦

| API     | 本库                                                      |
| ------- | --------------------------------------------------------- |
| Props   | `type`、`underline`、`disabled`、`href`、`target`、`icon` |
| Events  | `click`                                                   |
| Slots   | `default`、`icon`                                         |
| Exposes | —                                                         |

### ZText

[本库用法](../components/text.md) · [Element Plus Text](https://element-plus.org/zh-CN/component/text.html)

用 `truncated` 或 `line-clamp` 截断内容。实例不公开截断状态

| API     | 本库                                             | Element Plus 另列 |
| ------- | ------------------------------------------------ | ----------------- |
| Props   | `type`、`size`、`truncated`、`line-clamp`、`tag` | —                 |
| Events  | —                                                | —                 |
| Slots   | `default`                                        | —                 |
| Exposes | —                                                | `isTruncated`     |

### ZScrollbar

[本库用法](../components/scrollbar.md) · [Element Plus Scrollbar](https://element-plus.org/zh-CN/component/scrollbar.html)

`target` 可指向文档滚动区域。实例提供滚动到顶部和底部的方法

| API     | 本库                                                                                | Element Plus 另列                                                                                                                                                               |
| ------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `height`、`max-height`、`always`<br>**本库另有** `horizontal`、`vertical`、`target` | `native`、`wrap-style`、`wrap-class`、`view-style`、`view-class`、`noresize`、`tag`、`mask`、`min-size`、`id`、`role`、`aria-label`、`aria-orientation`、`tabindex`、`distance` |
| Events  | `scroll`、`end-reached`                                                             | —                                                                                                                                                                               |
| Slots   | `default`                                                                           | —                                                                                                                                                                               |
| Exposes | `update`、`wrapRef`<br>**本库另有** `scrollToTop`、`scrollToBottom`                 | `handleScroll`、`scrollTo`、`setScrollTop`、`setScrollLeft`                                                                                                                     |

### ZSpace

[本库用法](../components/space.md) · [Element Plus Space](https://element-plus.org/zh-CN/component/space.html)

`size` 接受尺寸名、像素数或横纵间距数组。`class` 和 `style` 透传给根节点

| API     | 本库                                                                                   | Element Plus 另列 |
| ------- | -------------------------------------------------------------------------------------- | ----------------- |
| Props   | `alignment`、`direction`、`prefix-cls`、`spacer`、`size`、`wrap`、`fill`、`fill-ratio` | `class`、`style`  |
| Events  | —                                                                                      | —                 |
| Slots   | `default`                                                                              | —                 |
| Exposes | —                                                                                      | —                 |

## 配置组件

### ZConfigProvider

[本库用法](../components/config-provider.md) · [Element Plus ConfigProvider](https://element-plus.org/zh-CN/component/config-provider.html)

默认插槽提供 `config`。嵌套时，`table.tooltipOptions` 逐项合并，`button`、`card`、`link` 按配置对象继承

| API     | 本库                                                           | Element Plus 另列                                                                           |
| ------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Props   | `locale`、`size`、`z-index`、`button`、`link`、`table`、`card` | `namespace`、`dialog`、`message`、`experimental-features`、`empty-values`、`value-on-clear` |
| Events  | —                                                              | —                                                                                           |
| Slots   | `default`                                                      | —                                                                                           |
| Exposes | —                                                              | —                                                                                           |

## 表单组件

### ZCheckbox

[本库用法](../components/checkbox.md) · [Element Plus Checkbox](https://element-plus.org/zh-CN/component/checkbox.html)

独立使用时绑定布尔值，组内用 `value` 标识选项。`indeterminate` 只控制半选状态

| API     | 本库                                                                                           | Element Plus 另列                                                                                                                          |
| ------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Props   | `model-value`、`value`、`label`、`disabled`、`size`、`name`、`indeterminate`、`validate-event` | `true-value`、`false-value`、`border`、`checked`、`tabindex`、`id`、`aria-controls`、`aria-label`、`true-label`、`false-label`、`controls` |
| Events  | `update:modelValue`、`change`<br>**本库另有** `focus`、`blur`                                  | —                                                                                                                                          |
| Slots   | `default`<br>**本库另有** `label`                                                              | —                                                                                                                                          |
| Exposes | **本库另有** `focus`、`blur`                                                                   | —                                                                                                                                          |

### ZCheckboxGroup

[本库用法](../components/checkbox.md#checkbox-group-api) · [Element Plus CheckboxGroup](https://element-plus.org/zh-CN/component/checkbox.html)

从 `@codex-proxy/ui/checkbox` 导入，绑定选中值数组。`min` 和 `max` 限制用户可选数量

| API     | 本库                                                                                                                                     | Element Plus 另列 |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Props   | `model-value`、`size`、`disabled`、`min`、`max`、`aria-label`、`text-color`、`fill`、`tag`、`validate-event`、`options`、`props`、`type` | `label`           |
| Events  | `update:modelValue`、`change`                                                                                                            | —                 |
| Slots   | `default`                                                                                                                                | —                 |
| Exposes | **本库另有** `focus`、`blur`                                                                                                             | —                 |

### ZColorPicker

[本库用法](../components/color-picker.md) · [Element Plus ColorPicker](https://element-plus.org/zh-CN/component/color-picker.html)

编辑 HEX 颜色，`show-alpha` 开启透明度。确认后才写回模型

| API     | 本库                                                                           | Element Plus 另列                                                                                                                                                               |
| ------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `model-value`、`disabled`、`size`、`show-alpha`、`predefine`、`validate-event` | `clearable`、`color-format`、`popper-class`、`popper-style`、`tabindex`、`aria-label`、`empty-values`、`value-on-clear`、`id`、`teleported`、`label`、`persistent`、`append-to` |
| Events  | `update:modelValue`、`change`、`focus`、`blur`                                 | `active-change`、`clear`                                                                                                                                                        |
| Slots   | —                                                                              | —                                                                                                                                                                               |
| Exposes | `focus`、`blur`                                                                | `color`、`show`、`hide`                                                                                                                                                         |

### ZDatePicker

[本库用法](../components/date-picker.md) · [Element Plus DatePicker](https://element-plus.org/zh-CN/component/date-picker.html)

`format` 决定展示格式，`value-format` 决定绑定格式。`locale` 可单独覆盖语言

| API     | 本库                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Element Plus 另列                                                     |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Props   | `model-value`、`readonly`、`disabled`、`size`、`editable`、`clearable`、`placeholder`、`start-placeholder`、`end-placeholder`、`type`、`format`、`popper-class`、`popper-style`、`range-separator`、`default-value`、`default-time`、`value-format`、`unlink-panels`、`single-panel`、`prefix-icon`、`clear-icon`、`validate-event`、`disabled-date`、`shortcuts`、`cell-class-name`、`teleported`、`value-on-clear`、`placement`、`show-footer`、`show-confirm`、`show-week-number`、`automatic-dropdown`<br>**本库另有** `locale` | `popper-options`、`id`、`name`、`empty-values`、`fallback-placements` |
| Events  | `update:modelValue`、`change`、`blur`、`focus`、`clear`、`calendar-change`、`panel-change`、`visible-change`                                                                                                                                                                                                                                                                                                                                                                                                                        | —                                                                     |
| Slots   | `default`、`range-separator`、`prev-month`、`next-month`、`prev-year`、`next-year`                                                                                                                                                                                                                                                                                                                                                                                                                                                  | —                                                                     |
| Exposes | `focus`、`blur`、`handleOpen`、`handleClose`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | —                                                                     |

### ZForm

[本库用法](../components/form.md) · [Element Plus Form](https://element-plus.org/zh-CN/component/form.html)

由应用提供模型与规则。`focus-on-error` 设置校验失败时的焦点行为，`focusField` 定位到指定字段

| API     | 本库                                                                                                                                                                                                                                                                    | Element Plus 另列                         |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Props   | `model`、`rules`、`label-position`、`label-width`、`label-suffix`、`hide-required-asterisk`、`require-asterisk-position`、`show-message`、`validate-on-rule-change`、`size`、`disabled`、`scroll-to-error`、`scroll-into-view-options`<br>**本库另有** `focus-on-error` | `inline`、`inline-message`、`status-icon` |
| Events  | `validate`                                                                                                                                                                                                                                                              | —                                         |
| Slots   | `default`                                                                                                                                                                                                                                                               | —                                         |
| Exposes | `validate`、`validateField`、`resetFields`、`scrollToField`、`clearValidate`、`fields`、`getField`、`setInitialValues`<br>**本库另有** `focusField`                                                                                                                     | —                                         |

### ZFormItem

[本库用法](../components/form.md#zformitem) · [Element Plus FormItem](https://element-plus.org/zh-CN/component/form.html)

从 `@codex-proxy/ui/form` 导入。`label-extra` 紧邻标签，`extra` 提供额外操作区

| API     | 本库                                                                                                                                                                                                     | Element Plus 另列 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Props   | `prop`、`label`、`label-position`、`label-width`、`required`、`rules`、`error`、`show-message`、`size`、`for`、`validate-status`<br>**本库另有** `description`                                           | `inline-message`  |
| Events  | —                                                                                                                                                                                                        | —                 |
| Slots   | `default`、`label`<br>**本库另有** `label-extra`、`extra`                                                                                                                                                | `error`           |
| Exposes | `validateMessage`、`validateState`、`validate`、`resetField`、`clearValidate`、`setInitialValue`<br>**本库另有** `$el`、`prop`、`propString`、`fieldValue`、`getInitialValue`、`focus`、`scrollIntoView` | `size`            |

### ZIconPicker

[本库用法](../components/icon-picker.md) · 本库组件

调用方提供图标目录，模型保存选项的字符串值。面板管理搜索和键盘移动

| API     | 本库                                                                                                      |
| ------- | --------------------------------------------------------------------------------------------------------- |
| Props   | `options`、`size`、`disabled`、`clearable`、`validate-event`、`placeholder`、`clear-label`、`model-value` |
| Events  | `change`、`clear`、`visible-change`、`focus`、`blur`、`update:modelValue`                                 |
| Slots   | —                                                                                                         |
| Exposes | `focus`、`blur`、`open`、`close`、`clear`                                                                 |

### ZInput

[本库用法](../components/input.md) · [Element Plus Input](https://element-plus.org/zh-CN/component/input.html)

绑定字符串。多行编辑和高度自适应用 [ZTextarea](#ztextarea)。`readonly` 等原生属性透传给输入框

| API     | 本库                                                                                                                                                                                                                       | Element Plus 另列                                                                                                                                                                                                                     |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `type`、`model-value`、`maxlength`、`show-word-limit`、`placeholder`、`clearable`、`clear-icon`、`formatter`、`parser`、`show-password`、`disabled`、`size`、`prefix-icon`、`suffix-icon`、`validate-event`、`input-style` | `model-modifiers`、`minlength`、`word-limit-position`、`rows`、`autosize`、`autocomplete`、`name`、`readonly`、`max`、`min`、`step`、`resize`、`autofocus`、`form`、`aria-label`、`tabindex`、`label`、`inputmode`、`count-graphemes` |
| Events  | `update:modelValue`、`blur`、`focus`、`change`、`input`、`clear`                                                                                                                                                           | `keydown`、`mouseleave`、`mouseenter`、`compositionstart`、`compositionupdate`、`compositionend`                                                                                                                                      |
| Slots   | `prefix`、`suffix`                                                                                                                                                                                                         | `prepend`、`append`、`password-icon`                                                                                                                                                                                                  |
| Exposes | `blur`、`clear`、`focus`、`input`、`select`、`isComposing`                                                                                                                                                                 | `ref`、`resizeTextarea`、`textarea`、`textareaStyle`、`passwordVisible`                                                                                                                                                               |

### ZInputNumber

[本库用法](../components/input-number.md) · [Element Plus InputNumber](https://element-plus.org/zh-CN/component/input-number.html)

`input` 传入原始文本，`change` 在提交值变化时传入新值。用 `:value-on-clear="null"` 允许清空为 `null`

| API     | 本库                                                                                                                                                                                                           | Element Plus 另列                                                                                                 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Props   | `model-value`、`min`、`max`、`step`、`step-strictly`、`precision`、`size`、`readonly`、`disabled`、`controls`、`placeholder`、`value-on-clear`、`validate-event`、`formatter`、`parser`<br>**本库另有** `unit` | `controls-position`、`name`、`aria-label`、`id`、`label`、`inputmode`、`align`、`disabled-scientific`、`tabindex` |
| Events  | `update:modelValue`、`change`、`blur`、`focus`、`input`                                                                                                                                                        | —                                                                                                                 |
| Slots   | `prefix`、`suffix`                                                                                                                                                                                             | `decrease-icon`、`increase-icon`                                                                                  |
| Exposes | `focus`、`blur`                                                                                                                                                                                                | —                                                                                                                 |

### ZInputTag

[本库用法](../components/input-tag.md) · [Element Plus InputTag](https://element-plus.org/zh-CN/component/input-tag.html)

绑定已确认的字符串数组。实例的 `commit` 确认编辑中的文本，`clear` 同时清空标签和草稿

| API     | 本库                                                                                                                                                                                                      | Element Plus 另列                                                                                                                                    |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `model-value`、`max`、`trigger`、`draggable`、`size`、`collapse-tags`、`collapse-tags-tooltip`、`save-on-blur`、`clearable`、`disabled`、`validate-event`、`readonly`、`max-collapse-tags`、`placeholder` | `tag-type`、`tag-effect`、`effect`、`delimiter`、`clear-icon`、`autofocus`、`id`、`tabindex`、`maxlength`、`minlength`、`autocomplete`、`aria-label` |
| Events  | `update:modelValue`、`change`、`add-tag`、`remove-tag`、`drag-tag`、`focus`、`blur`、`clear`                                                                                                              | `input`                                                                                                                                              |
| Slots   | `prefix`、`suffix`                                                                                                                                                                                        | `tag`                                                                                                                                                |
| Exposes | `focus`<br>**本库另有** `commit`、`clear`                                                                                                                                                                 | `blur`                                                                                                                                               |

### ZTextarea

[本库用法](../components/textarea.md) · [Element Plus Input](https://element-plus.org/zh-CN/component/input.html)

本库将多行编辑拆成独立组件。`autosize` 控制高度，布局变化后可调用 `resizeTextarea`

| API     | 本库                                                                                                                                            | Element Plus 另列                                                                                                                                                                                                                                                                                                |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `model-value`、`maxlength`、`show-word-limit`、`placeholder`、`disabled`、`size`、`rows`、`autosize`、`resize`、`validate-event`、`input-style` | `type`、`model-modifiers`、`minlength`、`word-limit-position`、`clearable`、`clear-icon`、`formatter`、`parser`、`show-password`、`prefix-icon`、`suffix-icon`、`autocomplete`、`name`、`readonly`、`max`、`min`、`step`、`autofocus`、`form`、`aria-label`、`tabindex`、`label`、`inputmode`、`count-graphemes` |
| Events  | `update:modelValue`、`blur`、`focus`、`change`、`input`                                                                                         | `clear`、`keydown`、`mouseleave`、`mouseenter`、`compositionstart`、`compositionupdate`、`compositionend`                                                                                                                                                                                                        |
| Slots   | —                                                                                                                                               | `prefix`、`suffix`、`prepend`、`append`、`password-icon`                                                                                                                                                                                                                                                         |
| Exposes | `blur`、`clear`、`focus`、`resizeTextarea`、`select`、`textarea`、`isComposing`                                                                 | `input`、`ref`、`textareaStyle`、`passwordVisible`                                                                                                                                                                                                                                                               |

### ZRadio

[本库用法](../components/radio.md) · [Element Plus Radio](https://element-plus.org/zh-CN/component/radio.html)

单独使用时，同组控件共用 `name` 和模型。为各项设置唯一的 `value`

| API     | 本库                                                                                         | Element Plus 另列 |
| ------- | -------------------------------------------------------------------------------------------- | ----------------- |
| Props   | `model-value`、`value`、`label`、`disabled`、`size`、`name`<br>**本库另有** `validate-event` | `border`          |
| Events  | `update:modelValue`、`change`<br>**本库另有** `focus`、`blur`                                | —                 |
| Slots   | `default`                                                                                    | —                 |
| Exposes | **本库另有** `focus`、`blur`                                                                 | —                 |

### ZRadioGroup

[本库用法](../components/radio.md#radio-group-api) · [Element Plus RadioGroup](https://element-plus.org/zh-CN/component/radio.html)

从 `@codex-proxy/ui/radio` 导入。用 `options` 或默认插槽提供选项，绑定单个选中值

| API     | 本库                                                                                                                        | Element Plus 另列 |
| ------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Props   | `model-value`、`size`、`disabled`、`validate-event`、`text-color`、`fill`、`aria-label`、`name`、`options`、`props`、`type` | `id`、`label`     |
| Events  | `update:modelValue`、`change`                                                                                               | —                 |
| Slots   | `default`                                                                                                                   | —                 |
| Exposes | **本库另有** `focus`、`blur`                                                                                                | —                 |

### ZSelect

[本库用法](../components/select.md) · [Element Plus Select](https://element-plus.org/zh-CN/component/select.html)

用 `options` 提供选项和分组，取值为字符串或数字。单选空值为 `undefined`，多选为 `[]`。远程搜索可监听 `query-change`

| API     | 本库                                                                                                                                                                                                                                                                                                                                                                                                              | Element Plus 另列                                                                                                                                                                                                                                                                                                                                                                                            |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Props   | `model-value`、`multiple`、`options`、`disabled`、`size`、`clearable`、`collapse-tags`、`collapse-tags-tooltip`、`multiple-limit`、`placeholder`、`filterable`、`allow-create`、`filter-method`、`remote`、`debounce`、`remote-method`、`loading`、`loading-text`、`no-match-text`、`no-data-text`、`reserve-keyword`、`default-first-option`、`clear-icon`、`suffix-icon`、`validate-event`、`max-collapse-tags` | `props`、`value-key`、`tag-tooltip`、`id`、`name`、`effect`、`autocomplete`、`remote-show-suffix`、`popper-class`、`popper-style`、`teleported`、`append-to`、`persistent`、`automatic-dropdown`、`fit-input-width`、`tag-type`、`tag-effect`、`offset`、`show-arrow`、`placement`、`fallback-placements`、`popper-options`、`aria-label`、`empty-values`、`value-on-clear`、`suffix-transition`、`tabindex` |
| Events  | `update:modelValue`、`change`、`visible-change`、`remove-tag`、`clear`、`blur`、`focus`、`popup-scroll`、`end-reached`<br>**本库另有** `query-change`                                                                                                                                                                                                                                                             | —                                                                                                                                                                                                                                                                                                                                                                                                            |
| Slots   | `prefix`、`empty`、`tag`、`label`<br>**本库另有** `option`                                                                                                                                                                                                                                                                                                                                                        | `default`、`header`、`footer`、`loading`                                                                                                                                                                                                                                                                                                                                                                     |
| Exposes | `focus`、`blur`<br>**本库另有** `clear`、`open`、`close`                                                                                                                                                                                                                                                                                                                                                          | `selectedLabel`                                                                                                                                                                                                                                                                                                                                                                                              |

### ZSlider

[本库用法](../components/slider.md) · [Element Plus Slider](https://element-plus.org/zh-CN/component/slider.html)

绑定单个数值。`input` 对应调节过程，`change` 对应提交，`unit` 用于补充单位

| API     | 本库                                                                                             | Element Plus 另列                                                                                                                                                                                                                                                         |
| ------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `model-value`、`min`、`max`、`disabled`、`step`、`size`、`validate-event`<br>**本库另有** `unit` | `show-input`、`show-input-controls`、`input-size`、`show-stops`、`show-tooltip`、`format-tooltip`、`range`、`vertical`、`height`、`aria-label`、`range-start-label`、`range-end-label`、`format-value-text`、`tooltip-class`、`placement`、`marks`、`persistent`、`label` |
| Events  | `update:modelValue`、`change`、`input`<br>**本库另有** `focus`、`blur`                           | —                                                                                                                                                                                                                                                                         |
| Slots   | —                                                                                                | —                                                                                                                                                                                                                                                                         |
| Exposes | **本库另有** `focus`、`blur`                                                                     | —                                                                                                                                                                                                                                                                         |

### ZSwitch

[本库用法](../components/switch.md) · [Element Plus Switch](https://element-plus.org/zh-CN/component/switch.html)

模型为布尔值。`before-change` 返回 `false` 或 Promise 拒绝时保留原值

| API     | 本库                                                                                                                                               | Element Plus 另列                                                                                                                                                                                        |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `model-value`、`disabled`、`loading`、`size`、`width`、`inline-prompt`、`active-text`、`inactive-text`、`validate-event`、`before-change`、`label` | `active-icon`、`inactive-icon`、`active-action-icon`、`inactive-action-icon`、`active-value`、`inactive-value`、`name`、`id`、`tabindex`、`aria-label`、`active-color`、`inactive-color`、`border-color` |
| Events  | `update:modelValue`、`change`<br>**本库另有** `focus`、`blur`                                                                                      | —                                                                                                                                                                                                        |
| Slots   | —                                                                                                                                                  | `active-action`、`inactive-action`、`active`、`inactive`                                                                                                                                                 |
| Exposes | `focus`<br>**本库另有** `blur`                                                                                                                     | —                                                                                                                                                                                                        |

### ZTimePicker

[本库用法](../components/time-picker.md) · [Element Plus TimePicker](https://element-plus.org/zh-CN/component/time-picker.html)

选择单个时间，默认显示 `HH:mm:ss`。未传 `value-format` 时确认后返回 `Date`

| API     | 本库                                                                                                                                                                                                                                                                                                                                                                         | Element Plus 另列                                                                                                                                                                |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `model-value`、`readonly`、`disabled`、`editable`、`clearable`、`size`、`placeholder`、`popper-class`、`popper-style`、`placement`、`format`、`default-value`、`value-format`、`prefix-icon`、`clear-icon`、`disabled-hours`、`disabled-minutes`、`disabled-seconds`、`teleported`、`empty-values`、`value-on-clear`、`save-on-blur`、`automatic-dropdown`、`validate-event` | `start-placeholder`、`end-placeholder`、`is-range`、`arrow-control`、`popper-options`、`fallback-placements`、`range-separator`、`id`、`name`、`aria-label`、`tabindex`、`label` |
| Events  | `update:modelValue`、`change`、`blur`、`focus`、`clear`、`visible-change`                                                                                                                                                                                                                                                                                                    | —                                                                                                                                                                                |
| Slots   | —                                                                                                                                                                                                                                                                                                                                                                            | —                                                                                                                                                                                |
| Exposes | `focus`、`blur`、`handleOpen`、`handleClose`                                                                                                                                                                                                                                                                                                                                 | —                                                                                                                                                                                |

### ZTreeSelect

[本库用法](../components/tree-select.md) · [Element Plus TreeSelect](https://element-plus.org/zh-CN/component/tree-select.html)

按官方说明合并 Tree 与 Select 的参照项。用 `data` 提供树，单选绑定键，多选绑定键数组。树操作通过 `treeRef` 调用

| API     | 本库                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Element Plus 另列                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Props   | `data`、`empty-text`、`node-key`、`props`、`highlight-current`、`default-expand-all`、`expand-on-click-node`、`check-on-click-node`、`check-on-click-leaf`、`auto-expand-parent`、`default-expanded-keys`、`show-checkbox`、`check-strictly`、`default-checked-keys`、`current-node-key`、`filter-node-method`、`accordion`、`indent`、`icon`、`model-value`、`multiple`、`disabled`、`value-key`、`size`、`clearable`、`collapse-tags`、`collapse-tags-tooltip`、`placeholder`、`filterable`、`filter-method`、`no-match-text`、`no-data-text`、`reserve-keyword`、`teleported`、`validate-event`、`max-collapse-tags` | `cache-data`、`render-after-expand`、`load`、`render-content`、`lazy`、`draggable`、`allow-drag`、`allow-drop`、`options`、`tag-tooltip`、`multiple-limit`、`id`、`name`、`effect`、`autocomplete`、`allow-create`、`remote`、`debounce`、`remote-method`、`remote-show-suffix`、`loading`、`loading-text`、`popper-class`、`popper-style`、`default-first-option`、`append-to`、`persistent`、`automatic-dropdown`、`clear-icon`、`fit-input-width`、`suffix-icon`、`tag-type`、`tag-effect`、`offset`、`show-arrow`、`placement`、`fallback-placements`、`popper-options`、`aria-label`、`empty-values`、`value-on-clear`、`suffix-transition`、`tabindex` |
| Events  | `node-click`、`check-change`、`check`、`current-change`、`node-expand`、`node-collapse`、`update:modelValue`、`change`、`visible-change`、`remove-tag`、`clear`、`blur`、`focus`                                                                                                                                                                                                                                                                                                                                                                                                                                        | `node-contextmenu`、`node-drag-start`、`node-drag-enter`、`node-drag-leave`、`node-drag-over`、`node-drag-end`、`node-drop`、`popup-scroll`、`end-reached`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Slots   | `default`、`empty`、`prefix`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `header`、`footer`、`tag`、`loading`、`label`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Exposes | `treeRef`、`focus`、`blur`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `selectRef`、`filter`、`updateKeyChildren`、`getCheckedNodes`、`setCheckedNodes`、`getCheckedKeys`、`setCheckedKeys`、`setChecked`、`getHalfCheckedNodes`、`getHalfCheckedKeys`、`getCurrentKey`、`getCurrentNode`、`setCurrentKey`、`setCurrentNode`、`getNode`、`remove`、`append`、`insertBefore`、`insertAfter`、`selectedLabel`                                                                                                                                                                                                                                                                                                                         |

### ZUpload

[本库用法](../components/upload.md) · [Element Plus Upload](https://element-plus.org/zh-CN/component/upload.html)

用 `v-model:file-list` 同步列表，上传回调归入 Props。关闭 `auto-upload` 后调用 `submit()` 开始上传

| API     | 本库                                                                                                                                                                                                                                                                                                                                                        |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `action`、`headers`、`method`、`multiple`、`data`、`name`、`with-credentials`、`show-file-list`、`drag`、`accept`、`crossorigin`、`on-preview`、`on-remove`、`on-success`、`on-error`、`on-progress`、`on-change`、`on-exceed`、`before-upload`、`before-remove`、`file-list`、`list-type`、`auto-upload`、`http-request`、`disabled`、`limit`、`directory` |
| Events  | `update:fileList`                                                                                                                                                                                                                                                                                                                                           |
| Slots   | `default`、`trigger`、`tip`、`file`                                                                                                                                                                                                                                                                                                                         |
| Exposes | `abort`、`submit`、`clearFiles`、`handleStart`、`handleRemove`                                                                                                                                                                                                                                                                                              |

## 数据展示

### ZAvatar

[本库用法](../components/avatar.md) · [Element Plus Avatar](https://element-plus.org/zh-CN/component/avatar.html)

图片加载失败时触发 `error`，回退内容优先使用默认插槽，其次使用 `icon`

| API     | 本库                                                    |
| ------- | ------------------------------------------------------- |
| Props   | `icon`、`size`、`shape`、`src`、`src-set`、`alt`、`fit` |
| Events  | `error`                                                 |
| Slots   | `default`                                               |
| Exposes | —                                                       |

### ZBadge

[本库用法](../components/badge.md) · [Element Plus Badge](https://element-plus.org/zh-CN/component/badge.html)

`content` 插槽收到按 `max` 处理后的显示值。`is-dot` 开启时只显示圆点

| API     | 本库                                                                                                     |
| ------- | -------------------------------------------------------------------------------------------------------- |
| Props   | `value`、`max`、`is-dot`、`hidden`、`type`、`show-zero`、`color`、`offset`、`badge-style`、`badge-class` |
| Events  | —                                                                                                        |
| Slots   | `default`、`content`                                                                                     |
| Exposes | —                                                                                                        |

### ZCard

[本库用法](../components/card.md) · [Element Plus Card](https://element-plus.org/zh-CN/component/card.html)

可用 `header` 整体替换头部，或用 `title`、`description`、`actions` 分开定制

| API     | 本库                                                                                                                                    |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `header`、`footer`、`body-style`、`header-class`、`body-class`、`footer-class`、`shadow`<br>**本库另有** `as`、`padding`、`description` |
| Events  | —                                                                                                                                       |
| Slots   | `default`、`header`、`footer`<br>**本库另有** `title`、`description`、`actions`、`body`                                                 |
| Exposes | —                                                                                                                                       |

### ZCollapse

[本库用法](../components/collapse.md) · [Element Plus Collapse](https://element-plus.org/zh-CN/component/collapse.html)

默认绑定名称数组。手风琴模式绑定单个名称，`before-collapse` 可阻止切换

| API     | 本库                                                                  |
| ------- | --------------------------------------------------------------------- |
| Props   | `model-value`、`accordion`、`expand-icon-position`、`before-collapse` |
| Events  | `update:modelValue`、`change`                                         |
| Slots   | `default`                                                             |
| Exposes | `activeNames`、`setActiveNames`                                       |

### ZCollapseItem

[本库用法](../components/collapse.md#collapse-item-api) · [Element Plus CollapseItem](https://element-plus.org/zh-CN/component/collapse.html)

从 `@codex-proxy/ui/collapse` 导入。标题和图标插槽可读取当前展开状态

| API     | 本库                                |
| ------- | ----------------------------------- |
| Props   | `name`、`title`、`icon`、`disabled` |
| Events  | —                                   |
| Slots   | `default`、`title`、`icon`          |
| Exposes | `isActive`                          |

### ZDescriptions

[本库用法](../components/descriptions.md) · [Element Plus Descriptions](https://element-plus.org/zh-CN/component/descriptions.html)

默认按三列水平布局，标题和额外操作可通过同名插槽替换。开启 `border` 时标签和内容各占独立单元格，项目主题通过底色和间距区分单元格，省去网格线

| API     | 本库                                                                     |
| ------- | ------------------------------------------------------------------------ |
| Props   | `border`、`column`、`direction`、`size`、`title`、`extra`、`label-width` |
| Events  | —                                                                        |
| Slots   | `default`、`title`、`extra`                                              |
| Exposes | —                                                                        |

### ZDescriptionsItem

[本库用法](../components/descriptions.md#descriptions-item-api) · [Element Plus DescriptionsItem](https://element-plus.org/zh-CN/component/descriptions.html)

从 `@codex-proxy/ui/descriptions` 导入。`span` 控制跨列，`rowspan` 控制跨行

| API     | 本库                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------- |
| Props   | `label`、`span`、`rowspan`、`width`、`min-width`、`label-width`、`align`、`label-align`、`class-name`、`label-class-name` |
| Events  | —                                                                                                                         |
| Slots   | `default`、`label`                                                                                                        |
| Exposes | —                                                                                                                         |

### ZEmpty

[本库用法](../components/empty.md) · [Element Plus Empty](https://element-plus.org/zh-CN/component/empty.html)

可用 `icon` 替换图标，`action` 提供后续操作

| API     | 本库                                                             | Element Plus 另列                 |
| ------- | ---------------------------------------------------------------- | --------------------------------- |
| Props   | `description`<br>**本库另有** `title`、`icon`、`size`、`surface` | `image`、`image-size`             |
| Events  | —                                                                | —                                 |
| Slots   | **本库另有** `icon`、`action`                                    | `default`、`image`、`description` |
| Exposes | —                                                                | —                                 |

### ZImage

[本库用法](../components/image.md) · [Element Plus Image](https://element-plus.org/zh-CN/component/image.html)

通过 `preview-src-list` 开启预览。`showPreview` 主动打开查看器，预览插槽随图片传入

| API     | 本库                                                                                                                                                                                                                                                                         | Element Plus 另列 |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Props   | `src`、`fit`、`hide-on-click-modal`、`loading`、`lazy`、`scroll-container`、`alt`、`crossorigin`、`preview-src-list`、`z-index`、`initial-index`、`close-on-press-escape`、`preview-teleported`、`infinite`、`zoom-rate`、`scale`、`min-scale`、`max-scale`、`show-progress` | `referrerpolicy`  |
| Events  | `load`、`error`、`switch`、`close`、`show`                                                                                                                                                                                                                                   | —                 |
| Slots   | `placeholder`、`error`、`viewer`、`progress`、`toolbar`、`viewer-placeholder`、`viewer-error`                                                                                                                                                                                | —                 |
| Exposes | `showPreview`                                                                                                                                                                                                                                                                | —                 |

### ZImageViewer

[本库用法](../components/image-viewer.md) · [Element Plus ImageViewer](https://element-plus.org/zh-CN/component/image.html#image-viewer-api)

从 `@codex-proxy/ui/image-viewer` 独立导入。`url-list` 提供图片列表，`setActiveItem` 切换当前图片

| API     | 本库                                                                                                                                                                                             |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Props   | `url-list`、`z-index`、`initial-index`、`infinite`、`hide-on-click-modal`、`teleported`、`zoom-rate`、`scale`、`min-scale`、`max-scale`、`close-on-press-escape`、`show-progress`、`crossorigin` |
| Events  | `close`、`error`、`switch`、`rotate`                                                                                                                                                             |
| Slots   | `default`、`progress`、`toolbar`、`viewer-placeholder`、`viewer-error`                                                                                                                           |
| Exposes | `setActiveItem`                                                                                                                                                                                  |

### ZMarkdown

[本库用法](../components/markdown.md) · 本库组件

通过 `source` 传入 Markdown，组件负责渲染内容与代码复制

| API     | 本库     |
| ------- | -------- |
| Props   | `source` |
| Events  | —        |
| Slots   | —        |
| Exposes | —        |

### ZPagination

[本库用法](../components/pagination.md) · [Element Plus Pagination](https://element-plus.org/zh-CN/component/pagination.html)

使用 `v-model:current-page` 和 `v-model:page-size`。默认尺寸为 `small`，翻页请求由应用发起

| API     | 本库                                                                                          | Element Plus 另列                                                                                                                                                                                                             |
| ------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `size`、`page-size`、`total`、`current-page`、`page-sizes`、`disabled`、`hide-on-single-page` | `background`、`default-page-size`、`page-count`、`pager-count`、`default-current-page`、`layout`、`append-size-to`、`popper-class`、`popper-style`、`prev-text`、`prev-icon`、`next-text`、`next-icon`、`teleported`、`small` |
| Events  | `size-change`、`current-change`、`update:currentPage`、`update:pageSize`                      | `change`、`prev-click`、`next-click`                                                                                                                                                                                          |
| Slots   | —                                                                                             | `default`                                                                                                                                                                                                                     |
| Exposes | —                                                                                             | —                                                                                                                                                                                                                             |

### ZProgress

[本库用法](../components/progress.md) · [Element Plus Progress](https://element-plus.org/zh-CN/component/progress.html)

支持直线、圆环和仪表盘。默认插槽接收 `percentage`。圆环和仪表盘优先展示插槽或 `format` 指定的内容

| API     | 本库                                                                                                                                                | Element Plus 另列           |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Props   | `type`、`percentage`、`width`、`stroke-width`、`text-inside`、`status`、`color`、`show-text`、`stroke-linecap`、`format`、`striped`、`striped-flow` | `indeterminate`、`duration` |
| Events  | —                                                                                                                                                   | —                           |
| Slots   | `default`                                                                                                                                           | —                           |
| Exposes | —                                                                                                                                                   | —                           |

### ZSkeleton

[本库用法](../components/skeleton.md) · [Element Plus Skeleton](https://element-plus.org/zh-CN/component/skeleton.html)

单个组件表示一块占位内容。应用组合多个占位块并切换到真实内容

| API     | 本库                                     | Element Plus 另列                      |
| ------- | ---------------------------------------- | -------------------------------------- |
| Props   | `animated`<br>**本库另有** `as`、`shape` | `count`、`loading`、`rows`、`throttle` |
| Events  | —                                        | —                                      |
| Slots   | —                                        | `default`、`template`                  |
| Exposes | —                                        | —                                      |

### ZTable

[本库用法](../components/table.md) · [Element Plus Table](https://element-plus.org/zh-CN/component/table.html)

通过 `columns` 描述列，排序由应用处理。选择列使用 `type: 'selection'`，跨页保留选择时设置稳定的 `row-key` 并在列上开启 `reserveSelection`

| API     | 本库                                                                                                                                                                                                                                                                                                                                                                                                                 | Element Plus 另列                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `data`、`stripe`、`border`、`size`、`row-class-name`、`cell-class-name`、`cell-style`、`row-key`、`empty-text`、`tooltip-options`、`show-summary`、`sum-text`、`summary-method`、`span-method`、`select-on-indeterminate`、`scrollbar-always-on`、`show-overflow-tooltip`、`allow-drag-last-column`<br>**本库另有** `columns`、`selected-row-keys`、`expanded-row-keys`、`loading`、`show-header-when-empty`、`sort` | `height`、`max-height`、`fit`、`show-header`、`highlight-current-row`、`current-row-key`、`row-style`、`header-row-class-name`、`header-row-style`、`header-cell-class-name`、`header-cell-style`、`default-expand-all`、`expand-row-keys`、`default-sort`、`tooltip-effect`、`append-filter-panel-to`、`indent`、`lazy`、`load`、`tree-props`、`table-layout`、`flexible`、`scrollbar-tabindex`、`tooltip-formatter`、`preserve-expanded-content`、`native-scrollbar`、`row-expandable` |
| Events  | `select`、`select-all`、`selection-change`、`cell-click`、`cell-dblclick`、`row-click`、`row-dblclick`、`sort-change`、`header-dragend`<br>**本库另有** `update:selectedRowKeys`                                                                                                                                                                                                                                     | `cell-mouse-enter`、`cell-mouse-leave`、`cell-contextmenu`、`row-contextmenu`、`header-click`、`header-contextmenu`、`filter-change`、`current-change`、`expand-change`、`scroll`                                                                                                                                                                                                                                                                                                        |
| Slots   | `empty`<br>**本库另有** `header-${column.key}`、`column.key`、`expanded`                                                                                                                                                                                                                                                                                                                                             | `default`、`append`                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Exposes | `clearSelection`、`getSelectionRows`、`toggleRowSelection`、`toggleAllSelection`                                                                                                                                                                                                                                                                                                                                     | `getHalfSelectionRows`、`toggleRowExpansion`、`setCurrentRow`、`clearSort`、`clearFilter`、`doLayout`、`sort`、`scrollTo`、`setScrollTop`、`setScrollLeft`、`columns`、`updateKeyChildren`                                                                                                                                                                                                                                                                                               |

### TableColumn

[本库用法](../components/table.md#列合同) · [Element Plus TableColumn](https://element-plus.org/zh-CN/component/table.html#table-column-api)

列配置使用对象。Props 行按 `camelCase` 对照对象字段，列内容和表头插槽按列键写在 [ZTable](#ztable) 上。`type` 支持 `default`、`selection` 和 `index`，`formatter` 接收值和行对象。列的 `resizable` 默认跟随表格的 `border`，在无边框表格中可显式开启拖拽调宽

| API     | 本库                                                                                                                                                                                                                                                | Element Plus 另列                                                                                                                                                                                                                                        |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `type`、`label`、`width`、`minWidth`、`fixed`、`sortable`、`resizable`、`formatter`、`showOverflowTooltip`、`align`、`selectable`、`reserveSelection`<br>**本库另有** `key`、`kind`、`size`、`fixedWidth`、`hideable`、`defaultHidden`、`emptyText` | `index`、`columnKey`、`prop`、`renderHeader`、`sortMethod`、`sortBy`、`sortOrders`、`headerAlign`、`className`、`labelClassName`、`filters`、`filterPlacement`、`filterClassName`、`filterMultiple`、`filterMethod`、`filteredValue`、`tooltipFormatter` |
| Events  | —                                                                                                                                                                                                                                                   | —                                                                                                                                                                                                                                                        |
| Slots   | —                                                                                                                                                                                                                                                   | `default`、`header`、`filter-icon`、`expand`                                                                                                                                                                                                             |
| Exposes | —                                                                                                                                                                                                                                                   | —                                                                                                                                                                                                                                                        |

### ZTableColumnSettings

[本库用法](../components/table.md#columns) · 本库组件

与表格共用 `@codex-proxy/ui/table` 入口，配合 `useTableColumns` 管理列显隐、重排和重置

| API     | 本库                         |
| ------- | ---------------------------- |
| Props   | `options`                    |
| Events  | `change`、`reorder`、`reset` |
| Slots   | —                            |
| Exposes | —                            |

### ZTag

[本库用法](../components/tag.md) · [Element Plus Tag](https://element-plus.org/zh-CN/component/tag.html)

`close` 通知调用方移除标签。根节点可监听原生点击，`close-label` 用于命名关闭按钮

| API     | 本库                                                                                                    | Element Plus 另列     |
| ------- | ------------------------------------------------------------------------------------------------------- | --------------------- |
| Props   | `type`、`closable`、`hit`、`color`、`size`、`effect`、`round`<br>**本库另有** `disabled`、`close-label` | `disable-transitions` |
| Events  | `close`                                                                                                 | `click`               |
| Slots   | `default`                                                                                               | —                     |
| Exposes | —                                                                                                       | —                     |

### ZTimeline

[本库用法](../components/timeline.md) · [Element Plus Timeline](https://element-plus.org/zh-CN/component/timeline.html)

`reverse` 反转展示顺序，时间戳仅作展示，组件不解析时间来排序

| API     | 本库              |
| ------- | ----------------- |
| Props   | `reverse`、`mode` |
| Events  | —                 |
| Slots   | `default`         |
| Exposes | —                 |

### ZTimelineItem

[本库用法](../components/timeline.md#timelineitem-api) · [Element Plus TimelineItem](https://element-plus.org/zh-CN/component/timeline.html)

从 `@codex-proxy/ui/timeline` 导入。`dot` 插槽替换整个节点，默认插槽显示事件内容

| API     | 本库                                                                                            |
| ------- | ----------------------------------------------------------------------------------------------- |
| Props   | `timestamp`、`hide-timestamp`、`center`、`placement`、`type`、`color`、`size`、`icon`、`hollow` |
| Events  | —                                                                                               |
| Slots   | `default`、`dot`                                                                                |
| Exposes | —                                                                                               |

### ZTour

[本库用法](../components/tour.md) · [Element Plus Tour](https://element-plus.org/zh-CN/component/tour.html)

步骤从 `0` 开始。`v-model` 控制显示，`v-model:current` 同步步骤索引。未指定目标时卡片居中

| API     | 本库                                                                                                                                                                                                                          |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `model-value`、`current`、`append-to`、`placement`、`show-arrow`、`content-style`、`type`、`mask`、`scroll-into-view-options`、`show-close`、`close-icon`、`gap`、`target-area-clickable`、`close-on-press-escape`、`z-index` |
| Events  | `update:modelValue`、`update:current`、`change`、`close`、`finish`                                                                                                                                                            |
| Slots   | `default`、`indicators`                                                                                                                                                                                                       |
| Exposes | —                                                                                                                                                                                                                             |

### ZTourStep

[本库用法](../components/tour.md#tourstep-api) · [Element Plus TourStep](https://element-plus.org/zh-CN/component/tour.html)

单步配置覆盖外层引导。目标可传原生元素、选择器或返回元素的函数

| API     | 本库                                                                                                                                                                                           |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `target`、`title`、`description`、`placement`、`show-arrow`、`content-style`、`type`、`mask`、`scroll-into-view-options`、`show-close`、`close-icon`、`prev-button-props`、`next-button-props` |
| Events  | `close`                                                                                                                                                                                        |
| Slots   | `default`、`header`                                                                                                                                                                            |
| Exposes | —                                                                                                                                                                                              |

### ZTree

[本库用法](../components/tree.md) · [Element Plus Tree](https://element-plus.org/zh-CN/component/tree.html)

设置 `node-key` 标识节点。调用 `filter` 前需提供 `filter-node-method`，勾选和当前节点分别管理

| API     | 本库                                                                                                                                                                                                                                                                                                                                          | Element Plus 另列                                                                                                           |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Props   | `data`、`empty-text`、`node-key`、`props`、`highlight-current`、`default-expand-all`、`expand-on-click-node`、`check-on-click-node`、`check-on-click-leaf`、`auto-expand-parent`、`default-expanded-keys`、`show-checkbox`、`check-strictly`、`default-checked-keys`、`current-node-key`、`filter-node-method`、`accordion`、`indent`、`icon` | `render-after-expand`、`load`、`render-content`、`lazy`、`draggable`、`allow-drag`、`allow-drop`                            |
| Events  | `node-click`、`check-change`、`check`、`current-change`、`node-expand`、`node-collapse`                                                                                                                                                                                                                                                       | `node-contextmenu`、`node-drag-start`、`node-drag-enter`、`node-drag-leave`、`node-drag-over`、`node-drag-end`、`node-drop` |
| Slots   | `default`、`empty`                                                                                                                                                                                                                                                                                                                            | —                                                                                                                           |
| Exposes | `filter`、`getCheckedNodes`、`setCheckedNodes`、`getCheckedKeys`、`setCheckedKeys`、`setChecked`、`getHalfCheckedNodes`、`getHalfCheckedKeys`、`getCurrentKey`、`getCurrentNode`、`setCurrentKey`、`setCurrentNode`、`getNode`<br>**本库另有** `handleKeydown`、`focus`                                                                       | `updateKeyChildren`、`remove`、`append`、`insertBefore`、`insertAfter`                                                      |

### ZSegmented

[本库用法](../components/segmented.md) · [Element Plus Segmented](https://element-plus.org/zh-CN/component/segmented.html)

用字符串值在少量选项中单选。每个选项有独立内容面板时用 [ZTabs](#ztabs)

| API     | 本库                                                                                                   | Element Plus 另列                           |
| ------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| Props   | `model-value`、`options`、`size`、`disabled`、`validate-event`、`aria-label`<br>**本库另有** `display` | `props`、`block`、`name`、`id`、`direction` |
| Events  | `update:modelValue`、`change`                                                                          | —                                           |
| Slots   | —                                                                                                      | `default`                                   |
| Exposes | **本库另有** `focus`                                                                                   | —                                           |

## 导航

### ZDropdown

[本库用法](../components/dropdown.md) · [Element Plus Dropdown](https://element-plus.org/zh-CN/component/dropdown.html)

默认插槽放触发器，`dropdown` 放菜单。使用既有 `reference` 写法时，默认插槽改放菜单项

| API     | 本库                                                                                                                                                                 | Element Plus 另列                                                                                                                                                                                            |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Props   | `disabled`、`placement`、`trigger`、`trigger-keys`、`hide-on-click`、`show-arrow`、`show-timeout`、`hide-timeout`、`teleported`、`loop`<br>**本库另有** `menu-class` | `type`、`size`、`button-props`、`max-height`、`split-button`、`effect`、`virtual-triggering`、`virtual-ref`、`role`、`tabindex`、`popper-class`、`popper-style`、`popper-options`、`append-to`、`persistent` |
| Events  | `command`、`visible-change`                                                                                                                                          | `click`                                                                                                                                                                                                      |
| Slots   | `default`、`dropdown`<br>**本库另有** `reference`                                                                                                                    | —                                                                                                                                                                                                            |
| Exposes | `handleOpen`、`handleClose`                                                                                                                                          | —                                                                                                                                                                                                            |

### ZDropdownMenu

[本库用法](../components/dropdown.md#dropdownmenu-api) · [Element Plus DropdownMenu](https://element-plus.org/zh-CN/component/dropdown.html)

从 `@codex-proxy/ui/dropdown` 导入，在默认插槽放置菜单项

| API     | 本库      |
| ------- | --------- |
| Props   | —         |
| Events  | —         |
| Slots   | `default` |
| Exposes | —         |

### ZDropdownItem

[本库用法](../components/dropdown.md#dropdownitem-api) · [Element Plus DropdownItem](https://element-plus.org/zh-CN/component/dropdown.html)

用 `command` 给父菜单传值，`divided` 在此项上方添加分隔线

| API     | 本库                                     |
| ------- | ---------------------------------------- |
| Props   | `command`、`disabled`、`divided`、`icon` |
| Events  | `click`                                  |
| Slots   | `default`、`icon`                        |
| Exposes | —                                        |

### ZMenuItem

[本库用法](../components/menu-item.md) · [Element Plus MenuItem](https://element-plus.org/zh-CN/component/menu.html)

本库的操作按钮，参照 MenuItem。需要通过命令值区分下拉菜单操作时用 [ZDropdownItem](#zdropdownitem)

| API     | 本库                                         | Element Plus 另列 |
| ------- | -------------------------------------------- | ----------------- |
| Props   | `disabled`<br>**本库另有** `type`、`loading` | `index`、`route`  |
| Events  | `click`                                      | —                 |
| Slots   | `default`<br>**本库另有** `loading`、`icon`  | `title`           |
| Exposes | —                                            | —                 |

### ZSidebar

[本库用法](../components/sidebar.md) · [Element Plus Menu](https://element-plus.org/zh-CN/component/menu.html)

参照 Menu。用 `items` 描述两级导航，应用根据 `select` 切换页面

| API     | 本库                                                                                                                   | Element Plus 另列                                                                                                                                                                                                                                                                                      |
| ------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Props   | `collapse`、`default-active`、`default-openeds`<br>**本库另有** `items`、`width`、`collapse-width`、`navigation-label` | `mode`、`ellipsis`、`ellipsis-icon`、`popper-offset`、`unique-opened`、`menu-trigger`、`router`、`collapse-transition`、`popper-effect`、`close-on-click-outside`、`popper-class`、`popper-style`、`show-timeout`、`hide-timeout`、`background-color`、`text-color`、`active-text-color`、`persistent` |
| Events  | `select`、`open`、`close`                                                                                              | —                                                                                                                                                                                                                                                                                                      |
| Slots   | **本库另有** `brand-icon`、`brand`、`footer`                                                                           | `default`                                                                                                                                                                                                                                                                                              |
| Exposes | `open`、`close`、`updateActiveIndex`                                                                                   | `handleResize`                                                                                                                                                                                                                                                                                         |

### ZPageHeader

[本库用法](../components/page-header.md) · [Element Plus PageHeader](https://element-plus.org/zh-CN/component/page-header.html)

用 `description` 补充标题，操作放在 `actions` 插槽。返回行为由页面绑定

| API     | 本库                                  | Element Plus 另列                                            |
| ------- | ------------------------------------- | ------------------------------------------------------------ |
| Props   | `title`<br>**本库另有** `description` | `icon`、`content`                                            |
| Events  | —                                     | `back`                                                       |
| Slots   | **本库另有** `description`、`actions` | `icon`、`title`、`content`、`extra`、`breadcrumb`、`default` |
| Exposes | —                                     | —                                                            |

### ZSteps

[本库用法](../components/steps.md) · [Element Plus Steps](https://element-plus.org/zh-CN/component/steps.html)

`active` 从 0 开始。`change` 依次传入新旧步骤序号

| API     | 本库                                                                                        |
| ------- | ------------------------------------------------------------------------------------------- |
| Props   | `space`、`direction`、`active`、`process-status`、`finish-status`、`align-center`、`simple` |
| Events  | `change`                                                                                    |
| Slots   | `default`                                                                                   |
| Exposes | —                                                                                           |

### ZStep

[本库用法](../components/steps.md#step-api) · [Element Plus Step](https://element-plus.org/zh-CN/component/steps.html)

从 `@codex-proxy/ui/steps` 导入。可单独指定步骤状态，三个插槽分别替换图标、标题和描述

| API     | 本库                                     |
| ------- | ---------------------------------------- |
| Props   | `title`、`description`、`icon`、`status` |
| Events  | —                                        |
| Slots   | `icon`、`title`、`description`           |
| Exposes | —                                        |

### ZTabs

[本库用法](../components/tabs.md) · [Element Plus Tabs](https://element-plus.org/zh-CN/component/tabs.html)

页签增删通过事件通知应用，应用更新面板列表。`before-leave` 可阻止切换

| API     | 本库                                                                                                                             | Element Plus 另列 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Props   | `model-value`、`default-value`、`type`、`closable`、`addable`、`editable`、`tab-position`、`stretch`、`before-leave`、`tabindex` | —                 |
| Events  | `update:modelValue`、`tab-click`、`tab-change`、`tab-remove`、`tab-add`、`edit`                                                  | —                 |
| Slots   | `default`、`add-icon`<br>**本库另有** `actions`                                                                                  | `addIcon`         |
| Exposes | `currentName`<br>**本库另有** `focus`                                                                                            | `tabNavRef`       |

### ZTabPane

[本库用法](../components/tabs.md#tabpane-api) · [Element Plus TabPane](https://element-plus.org/zh-CN/component/tabs.html)

从 `@codex-proxy/ui/tabs` 导入。`lazy` 推迟到首次激活时渲染内容

| API     | 本库                                            |
| ------- | ----------------------------------------------- |
| Props   | `label`、`disabled`、`name`、`closable`、`lazy` |
| Events  | —                                               |
| Slots   | `default`、`label`                              |
| Exposes | —                                               |

## 反馈组件

### ZAlert

[本库用法](../components/alert.md) · [Element Plus Alert](https://element-plus.org/zh-CN/component/alert.html)

在内容旁显示提示。`action` 插槽放置就近操作

| API     | 本库                                                                            | Element Plus 另列 |
| ------- | ------------------------------------------------------------------------------- | ----------------- |
| Props   | `title`、`type`、`description`、`closable`、`center`、`close-text`、`show-icon` | `effect`          |
| Events  | `close`                                                                         | —                 |
| Slots   | `default`、`title`、`icon`<br>**本库另有** `action`                             | —                 |
| Exposes | —                                                                               | —                 |

### ZDialog

[本库用法](../components/dialog.md) · [Element Plus Dialog](https://element-plus.org/zh-CN/component/dialog.html)

默认可拖动。`before-close` 无参数，可同步或异步返回，结果为 `false` 时阻止关闭。实例的 `close()` 遵循此回调，直接修改模型会跳过它

| API     | 本库                                                                                                                                                                                                                                                                                                                              | Element Plus 另列                                                                                                                                                                         |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `model-value`、`title`、`width`、`fullscreen`、`modal-class`、`header-class`、`body-class`、`footer-class`、`append-to`、`close-on-click-modal`、`close-on-press-escape`、`show-close`、`before-close`、`draggable`、`destroy-on-close`、`close-icon`、`z-index`<br>**本库另有** `description`、`body-scrollable`、`type`、`role` | `top`、`modal`、`modal-penetrable`、`append-to-body`、`lock-scroll`、`open-delay`、`close-delay`、`overflow`、`center`、`align-center`、`header-aria-level`、`transition`、`custom-class` |
| Events  | `update:modelValue`、`open`、`opened`、`close`、`closed`                                                                                                                                                                                                                                                                          | `open-auto-focus`、`close-auto-focus`                                                                                                                                                     |
| Slots   | `default`、`header`、`footer`<br>**本库另有** `icon`、`description`                                                                                                                                                                                                                                                               | `title`                                                                                                                                                                                   |
| Exposes | **本库另有** `focus`、`close`                                                                                                                                                                                                                                                                                                     | `resetPosition`、`handleClose`                                                                                                                                                            |

### ZDrawer

[本库用法](../components/drawer.md) · [Element Plus Drawer](https://element-plus.org/zh-CN/component/drawer.html)

`before-close` 接收 `done` 回调，允许关闭时调用 `done()`。默认从右侧打开，尺寸为 `30%`

| API     | 本库                                                                                                                                                                                                                                                                                                                                                | Element Plus 另列                                                             |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Props   | `model-value`、`append-to-body`、`append-to`、`lock-scroll`、`before-close`、`close-on-click-modal`、`close-on-press-escape`、`destroy-on-close`、`modal`、`modal-penetrable`、`direction`、`show-close`、`size`、`title`、`with-header`、`modal-class`、`header-class`、`body-class`、`footer-class`、`z-index`、`header-aria-level`、`close-icon` | `open-delay`、`close-delay`、`resizable`、`custom-class`                      |
| Events  | `update:modelValue`、`open`、`opened`、`close`、`closed`                                                                                                                                                                                                                                                                                            | `open-auto-focus`、`close-auto-focus`、`resize-start`、`resize`、`resize-end` |
| Slots   | `default`、`header`、`footer`                                                                                                                                                                                                                                                                                                                       | `title`                                                                       |
| Exposes | `handleClose`                                                                                                                                                                                                                                                                                                                                       | —                                                                             |

### v-loading

[本库用法](../components/loading.md) · [Element Plus Loading](https://element-plus.org/zh-CN/component/loading.html)

绑定布尔值或配置对象。表中将绑定对象与官方 Loading 服务选项对照。本库导出 `vLoading`，通过绑定值控制容器蒙层，未提供服务句柄或 `element-loading-*` 指令属性

| API     | 本库                                                | Element Plus 另列                                                                                                            |
| ------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Props   | `text`<br>**本库另有** `loading`、`preserveContent` | `target`、`body`、`fullscreen`、`lock`、`spinner`、`background`、`customClass`、`svg`、`svgViewBox`、`beforeClose`、`closed` |
| Events  | —                                                   | —                                                                                                                            |
| Slots   | —                                                   | —                                                                                                                            |
| Exposes | —                                                   | `close`                                                                                                                      |

### ZMessage

[本库用法](../components/message.md) · [Element Plus Message](https://element-plus.org/zh-CN/component/message.html)

消息默认在顶部居中显示。调用返回的句柄提供 `close`，其余方法挂在服务上。可用 `createMessage` 创建独立服务

| API     | 本库                                                                                                                                                                                    |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `message`、`type`、`plain`、`icon`、`dangerouslyUseHTMLString`、`customClass`、`duration`、`showClose`、`onClose`、`offset`、`placement`、`appendTo`、`grouping`、`repeatNum`、`zIndex` |
| Events  | —                                                                                                                                                                                       |
| Slots   | —                                                                                                                                                                                       |
| Exposes | `close`、`primary`、`success`、`warning`、`info`、`error`、`closeAll`、`closeAllByPlacement`                                                                                            |

### ZConfirmDialog

[本库用法](../components/confirm-dialog.md) · 本库组件

受控的确认弹窗。`confirm` 通知调用方执行操作，调用方决定何时关闭

| API     | 本库                                                                                                                                   |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `title`、`description`、`destructive`、`destroy-on-close`、`confirm-text`、`cancel-text`、`loading`、`confirm-disabled`、`model-value` |
| Events  | `confirm`、`cancel`、`open`、`opened`、`close`、`closed`、`update:modelValue`                                                          |
| Slots   | `default`                                                                                                                              |
| Exposes | —                                                                                                                                      |

### ZNotification

[本库用法](../components/notification.md) · [Element Plus Notification](https://element-plus.org/zh-CN/component/notification.html)

支持标题、正文和进度。`deduplicate` 控制去重。`close` 属于返回句柄，其余方法挂在服务上

| API     | 本库                                                                                                                                                                                                                                            |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `title`、`message`、`dangerouslyUseHTMLString`、`type`、`icon`、`customClass`、`duration`、`position`、`showClose`、`onClose`、`onClick`、`offset`、`appendTo`、`zIndex`、`closeIcon`、`progress`、`pauseOnHover`<br>**本库另有** `deduplicate` |
| Events  | —                                                                                                                                                                                                                                               |
| Slots   | —                                                                                                                                                                                                                                               |
| Exposes | `close`、`primary`、`success`、`warning`、`info`、`error`、`closeAll`、`updateOffsets`                                                                                                                                                          |

### ZPopconfirm

[本库用法](../components/popconfirm.md) · [Element Plus Popconfirm](https://element-plus.org/zh-CN/component/popconfirm.html)

用 `reference` 插槽提供触发器。`visible` 及 `onUpdate:visible` 透传给 [ZTooltip](#ztooltip)。自定义 `actions` 可在异步操作成功后调用 `confirm(event)`

| API     | 本库                                                                                                                                                                                                                                                                                                                                                                                                       | Element Plus 另列                                                                                                                                            |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Props   | `title`、`effect`、`confirm-button-text`、`cancel-button-text`、`confirm-button-type`、`cancel-button-type`、`icon`、`icon-color`、`hide-icon`、`hide-after`、`teleported`、`persistent`、`width`、`append-to`、`placement`、`visible`、`disabled`、`offset`、`transition`、`show-after`、`show-arrow`、`auto-close`、`enterable`、`trigger`、`virtual-triggering`、`virtual-ref`、`aria-label`、`z-index` | `content`、`raw-content`、`fallback-placements`、`popper-options`、`arrow-offset`、`popper-class`、`popper-style`、`trigger-keys`、`focus-on-target`、`role` |
| Events  | `confirm`、`cancel`                                                                                                                                                                                                                                                                                                                                                                                        | —                                                                                                                                                            |
| Slots   | `reference`、`actions`                                                                                                                                                                                                                                                                                                                                                                                     | —                                                                                                                                                            |
| Exposes | `popperRef`、`hide`                                                                                                                                                                                                                                                                                                                                                                                        | —                                                                                                                                                            |

### ZPopover

[本库用法](../components/popover.md) · [Element Plus Popover](https://element-plus.org/zh-CN/component/popover.html)

既有写法用默认 `v-model` 和 `open`、`opened`、`close`、`closed`。官方使用 `v-model:visible` 和显隐过渡事件

| API     | 本库                                                                                                                                                                                                                                                                                                                            | Element Plus 另列                                                                                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Props   | `trigger`、`placement`、`disabled`、`offset`、`transition`、`show-arrow`、`show-after`、`hide-after`、`teleported`、`append-to`、`persistent`、`virtual-triggering`、`virtual-ref`、`enterable`、`z-index`、`role`<br>**本库另有** `hover-delay`、`reference-element`、`animate-position`、`arrow-surface-class`、`model-value` | `trigger-keys`、`title`、`effect`、`content`、`width`、`visible`、`popper-options`、`popper-class`、`popper-style`、`auto-close`、`tabindex`、`fallback-placements`、`arrow-offset`、`focus-on-target` |
| Events  | **本库另有** `open`、`opened`、`close`、`closed`、`update:modelValue`                                                                                                                                                                                                                                                           | `show`、`before-enter`、`after-enter`、`hide`、`before-leave`、`after-leave`、`update:visible`                                                                                                         |
| Slots   | `default`、`reference`                                                                                                                                                                                                                                                                                                          | —                                                                                                                                                                                                      |
| Exposes | **本库另有** `open`、`close`、`focus`、`updatePosition`                                                                                                                                                                                                                                                                         | `hide`                                                                                                                                                                                                 |

### ZTooltip

[本库用法](../components/tooltip.md) · [Element Plus Tooltip](https://element-plus.org/zh-CN/component/tooltip.html)

项目默认使用 `effect="light"`，提示面板与箭头跟随主题。单独传 `visible` 时由外部控制。使用 `v-model:visible` 时可接收组件的显隐请求，虚拟触发配合 `virtual-ref`

| API     | 本库                                                                                                                                                                                                                                                                                                           | Element Plus 另列                                                                                         |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Props   | `append-to`、`effect`、`content`、`placement`、`visible`、`disabled`、`offset`、`transition`、`show-after`、`show-arrow`、`hide-after`、`auto-close`、`popper-class`、`popper-style`、`enterable`、`teleported`、`trigger`、`virtual-triggering`、`virtual-ref`、`persistent`、`aria-label`、`z-index`、`role` | `raw-content`、`fallback-placements`、`popper-options`、`arrow-offset`、`trigger-keys`、`focus-on-target` |
| Events  | `before-show`、`show`、`before-hide`、`hide`、`update:visible`                                                                                                                                                                                                                                                 | —                                                                                                         |
| Slots   | `default`、`content`                                                                                                                                                                                                                                                                                           | —                                                                                                         |
| Exposes | `popperRef`、`updatePopper`、`hide`<br>**本库另有** `show`                                                                                                                                                                                                                                                     | `contentRef`、`isFocusInsideContent`、`onOpen`、`onClose`                                                 |

## 其他

### ZDivider

[本库用法](../components/divider.md) · [Element Plus Divider](https://element-plus.org/zh-CN/component/divider.html)

水平分隔线支持插入内容并设置位置，垂直分隔线只显示线条

| API     | 本库                                            |
| ------- | ----------------------------------------------- |
| Props   | `direction`、`border-style`、`content-position` |
| Events  | —                                               |
| Slots   | `default`                                       |
| Exposes | —                                               |

### ZWatermark

[本库用法](../components/watermark.md) · [Element Plus Watermark](https://element-plus.org/zh-CN/component/watermark.html)

加载图片失败时回退到 `content`。未指定 `font.color` 时，文字随浅色与深色主题切换

| API     | 本库                                                                                |
| ------- | ----------------------------------------------------------------------------------- |
| Props   | `content`、`image`、`width`、`height`、`rotate`、`font`、`gap`、`offset`、`z-index` |
| Events  | —                                                                                   |
| Slots   | `default`                                                                           |
| Exposes | —                                                                                   |

## 主题编辑

### ZThemeEditor

[本库用法](./theme.md#嵌入主题编辑器) · 本库组件

独立入口 `@codex-proxy/ui/theme-editor`。通过模型编辑草稿，预览内容和保存操作由应用提供

| API     | 本库                                                                                                |
| ------- | --------------------------------------------------------------------------------------------------- |
| Props   | `title`、`description`、`baseline`、`board-width`、`board-height`、`styles-revision`、`model-value` |
| Events  | `update:modelValue`                                                                                 |
| Slots   | `status`、`actions`、`preview`                                                                      |
| Exposes | —                                                                                                   |
