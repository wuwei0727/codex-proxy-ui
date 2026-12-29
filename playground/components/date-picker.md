<script setup lang="ts">
import DatePickerDemo from '../examples/DatePickerDemo.vue'
import DatePickerRangeDemo from '../examples/DatePickerRangeDemo.vue'
import DatePickerTimeDemo from '../examples/DatePickerTimeDemo.vue'
import DatePickerDisabledDemo from '../examples/DatePickerDisabledDemo.vue'
</script>

# DatePicker 日期选择器

选择日期、日期时间或日期范围。

## 基础用法

面板默认从输入框向下展开。将输入框滚动到视口下沿再打开，面板会自动翻到上方。

点击日期写入模型。示例用 `value-format` 保存年、月、日，清空后回到「未选择」。需要一次指定两个日期时，可使用下方的日期范围模式。

<DemoExample>

<ClientOnly>
  <DatePickerDemo />
</ClientOnly>

<template #source>

<<< @/examples/DatePickerDemo.vue

</template>

</DemoExample>

## 日期格式

`format` 控制显示格式，`value-format` 控制绑定值。默认返回 `Date`，使用 `value-format="YYYY-MM-DD"` 返回日期字符串，使用 `x` 返回毫秒时间戳。日期按浏览器本地时区处理。

## 禁用周末与提交格式

选择一个工作日，对比输入框和下面的提交值。`format` 控制读到的年月日文本，`value-format` 控制写入模型的字符串。点击清除后，默认提交 `null`。

`disabled-date` 接收本地日期，周日和周六的 `getDay()` 分别为 0 和 6。把判断写成纯函数，便于在切换月份时重复调用。

<DemoExample>

<ClientOnly>
  <DatePickerDisabledDemo />
</ClientOnly>

<template #source>

<<< @/examples/DatePickerDisabledDemo.vue

</template>

</DemoExample>

## 日期范围

设置 `type="daterange"`，依次选择开始和结束日期。

<DemoExample>

<ClientOnly>
  <DatePickerRangeDemo />
</ClientOnly>

<template #source>

<<< @/examples/DatePickerRangeDemo.vue

</template>

</DemoExample>

## 日期时间

设置 `type="datetime"`，可同时选择日期和时间。直接输入时间，或点击时钟，在面板中滚动选择时、分、秒。日期时间范围为空时，两端分别提示开始时间和结束时间

<DemoExample>

<ClientOnly>
  <DatePickerTimeDemo />
</ClientOnly>

<template #source>

<<< @/examples/DatePickerTimeDemo.vue

</template>

</DemoExample>

## DatePicker API {#api}

### 属性

| 属性                                  | 说明                                                                                                                                                      | 类型                                                                            | 默认值               |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------- |
| `v-model`                             | 绑定值                                                                                                                                                    | `Date \| string \| number \| (Date \| string \| number)[] \| null \| undefined` | `undefined`          |
| `type`                                | `date / dates / week / month / months / year / years / quarter / quarters / datetime / daterange / datetimerange / monthrange / yearrange / quarterrange` | `DatePickerType`                                                                | `'date'`             |
| `size`                                | 输入框尺寸                                                                                                                                                | `'small' \| 'default' \| 'large'`                                               | `'default'`          |
| `disabled / readonly`                 | 禁用 / 只读，均不可修改或打开面板                                                                                                                         | `boolean`                                                                       | `false`              |
| `editable / clearable`                | 允许输入 / 显示清空按钮                                                                                                                                   | `boolean`                                                                       | `true`               |
| `placeholder`                         | 单值占位                                                                                                                                                  | `string`                                                                        | `''`                 |
| `start-placeholder / end-placeholder` | 范围起止占位                                                                                                                                              | `string`                                                                        | `''`                 |
| `format / value-format`               | Day.js 展示格式 / 绑定格式                                                                                                                                | `string`                                                                        | 按类型 / 无          |
| `range-separator`                     | 范围分隔符                                                                                                                                                | `string`                                                                        | `'-'`                |
| `default-value / default-time`        | 默认日历日期 / 选择日期时的时间                                                                                                                           | `Date \| [Date, Date]`                                                          | 无                   |
| `disabled-date`                       | 禁用日期，月、季、年在整个周期不可选时禁用                                                                                                                | `(date: Date) => boolean`                                                       | 无                   |
| `cell-class-name`                     | 单元格类名                                                                                                                                                | `(date: Date) => string`                                                        | 无                   |
| `shortcuts`                           | 快捷选择                                                                                                                                                  | `{ text: string, value: Date \| Date[] \| (() => Date \| Date[]) }[]`           | `[]`                 |
| `unlink-panels / single-panel`        | 范围面板独立导航 / 只显示一个面板                                                                                                                         | `boolean`                                                                       | `false`              |
| `show-week-number`                    | 显示周数，周选择始终显示                                                                                                                                  | `boolean`                                                                       | `false`              |
| `show-footer / show-confirm`          | 多选和日期时间的底栏 / 确认按钮                                                                                                                           | `boolean`                                                                       | `true`               |
| `automatic-dropdown`                  | 输入框聚焦时打开                                                                                                                                          | `boolean`                                                                       | `true`               |
| `validate-event`                      | 触发表单校验                                                                                                                                              | `boolean`                                                                       | `true`               |
| `teleported`                          | 将面板传送到 body                                                                                                                                         | `boolean`                                                                       | `true`               |
| `placement`                           | 复用 Popover 定位与边界处理                                                                                                                               | `PopoverPlacement`                                                              | `'bottom-start'`     |
| `popper-class / popper-style`         | 面板正文类名 / 样式                                                                                                                                       | `string / CSSProperties`                                                        | 无                   |
| `prefix-icon / clear-icon`            | 自定义图标                                                                                                                                                | `Component \| string`                                                           | 日历或时钟 / X       |
| `value-on-clear`                      | 清空时输出的值                                                                                                                                            | `DatePickerValue \| (() => DatePickerValue)`                                    | `null`               |
| `locale`                              | 组件语言包，支持 `en`、`ja`、`zhHans`、`zhHant`，不接受 Day.js locale 字符串                                                                              | `UiLocale`                                                                      | 继承 Provider 或英文 |

默认展示格式：日期 `YYYY-MM-DD`、月份 `YYYY-MM`、年份 `YYYY`、季度 `YYYY-[Q]Q`、日期时间 `YYYY-MM-DD HH:mm:ss`。周格式随语言包变化，英文为 `gggg [Week] ww`，日文为 `gggg[年 第]ww[週]`，简体和繁体中文为 `gggg [第] ww [周]`

原生 `id / name` 接收字符串，范围结束输入框 ID 自动追加 `-end`

### 事件

| 事件                | 参数                                             | 说明                                |
| ------------------- | ------------------------------------------------ | ----------------------------------- |
| `update:modelValue` | `DatePickerValue`                                | 有效选择、输入、快捷选择或清空      |
| `change`            | `DatePickerValue`                                | 确认或关闭时值有变化，清空立即触发  |
| `clear`             | 无                                               | 用户清空                            |
| `focus / blur`      | `FocusEvent`                                     | 输入框焦点变化                      |
| `visible-change`    | `boolean`                                        | 面板显隐变化                        |
| `calendar-change`   | `[Date \| null, Date \| null]`                   | 范围选择进度，未选择结束值时为 null |
| `panel-change`      | `Date \| Date[], DatePickerView, DatePickerView` | 导航后的面板日期、当前模式与视图    |

### 插槽

| 名称                      | 说明                                                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 默认                      | 接收 `cell: DatePickerCell`，自定义日期单元格，包含 `date`、`dayjs`、`text`、`renderText`、`isSelected`、`disabled`、`inRange`、`start` 和 `end` 等状态 |
| `range-separator`         | 范围分隔内容                                                                                                                                            |
| `prev-month / next-month` | 上月、下月导航图标                                                                                                                                      |
| `prev-year / next-year`   | 上年、下年导航图标                                                                                                                                      |

### 实例

| 方法            | 说明         |
| --------------- | ------------ |
| `focus()`       | 聚焦控件     |
| `blur()`        | 移出焦点     |
| `handleOpen()`  | 打开选择面板 |
| `handleClose()` | 关闭选择面板 |

## CSS 类名

面板默认挂载到 `body`。可用 `.z-date-picker__panel` 直接定位面板内容，或用 `popper-class` 区分多个实例。范围预选时，起止标记按时间先后排列

| 选择器                                                                                                  | 位置                                                          |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `.z-date-picker`                                                                                        | 日期选择器根节点，合并传入的 `class`                          |
| `.z-date-picker--small`、`.z-date-picker--default`、`.z-date-picker--large`                             | 根节点的实际尺寸                                              |
| `.z-date-picker--date`、`.z-date-picker--dates`、`.z-date-picker--week`                                 | 根节点的日期、多日、周模式                                    |
| `.z-date-picker--month`、`.z-date-picker--months`、`.z-date-picker--year`、`.z-date-picker--years`      | 月、多月、年、多年模式                                        |
| `.z-date-picker--quarter`、`.z-date-picker--quarters`、`.z-date-picker--datetime`                       | 季度、多季度、日期时间模式                                    |
| `.z-date-picker--daterange`、`.z-date-picker--datetimerange`                                            | 日期、日期时间范围模式                                        |
| `.z-date-picker--monthrange`、`.z-date-picker--quarterrange`、`.z-date-picker--yearrange`               | 月、季度、年范围模式                                          |
| `.z-date-picker.is-range`、`.z-date-picker.is-open`                                                     | 范围模式、面板展开时的根节点                                  |
| `.z-date-picker.is-disabled`、`.z-date-picker.is-readonly`、`.z-date-picker.is-invalid`                 | 根节点的禁用、只读、校验失败状态                              |
| `.z-date-picker__trigger`、`.z-date-picker__icon`                                                       | 输入区外框、前缀图标                                          |
| `.z-date-picker__input`、`.z-date-picker__separator`、`.z-date-picker__clear`                           | 原生输入框、范围分隔符、清空按钮                              |
| `.z-date-picker__panel`                                                                                 | 面板内容区，合并 `popper-class`                               |
| `.z-date-picker__shortcuts`、`.z-date-picker__shortcut`                                                 | 快捷选项区、单个快捷按钮                                      |
| `.z-date-picker__calendar`、`.z-date-picker__header`、`.z-date-picker__title`                           | 单个日历、导航栏、年月标题区                                  |
| `.z-date-picker__prev-year`、`.z-date-picker__next-year`                                                | 向前、向后按年翻页的按钮，年份视图每次翻十年                  |
| `.z-date-picker__prev-month`、`.z-date-picker__next-month`                                              | 上月、下月按钮                                                |
| `.z-date-picker__grid`、`.z-date-picker__weekdays`                                                      | 日历网格、星期标题行                                          |
| `.z-date-picker__row`、`.z-date-picker__week-number`                                                    | 日历行、周数                                                  |
| `.z-date-picker__cell`、`.z-date-picker__cell-button`                                                   | 单元格及内部按钮，`cell-class-name` 作用于单元格              |
| `.z-date-picker__cell.is-today`、`.z-date-picker__cell.is-selected`、`.z-date-picker__cell.is-disabled` | 当前日期所在单元格、已选单元格、禁用单元格                    |
| `.z-date-picker__cell.is-in-range`、`.z-date-picker__cell.is-start`、`.z-date-picker__cell.is-end`      | 范围内的单元格、起点、终点，含预选范围                        |
| `.z-date-picker__time`、`.z-date-picker__time-field`                                                    | 时间编辑区、单个时间字段                                      |
| `.z-date-picker__time-field.is-open`、`.z-date-picker__time-field.is-disabled`                          | 时间面板展开、字段禁用                                        |
| `.z-date-picker__time-input`、`.z-date-picker__time-trigger`                                            | 时间输入框、时钟按钮                                          |
| `.z-date-picker__time-panel`、`.z-date-picker__time-column`、`.z-date-picker__time-footer`              | 时间子面板、各滚轮列、子面板操作区                            |
| `.z-time-column`、`.z-time-column__option`                                                              | 与 [TimePicker](./time-picker.md#css-类名) 共用的滚轮列和选项 |
| `.z-date-picker__footer`、`.z-date-picker__confirm`                                                     | 日期面板底部操作区、确认按钮                                  |
