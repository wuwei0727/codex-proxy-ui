<script setup lang="ts">
import TimePickerDemo from '../examples/TimePickerDemo.vue'
import TimePickerDisabledDemo from '../examples/TimePickerDisabledDemo.vue'
import TimePickerCommitDemo from '../examples/TimePickerCommitDemo.vue'
</script>

# TimePicker 时间选择器

输入时间，或滚动选择时、分、秒。

## 按分钟选择

将 `format` 和 `value-format` 都设为 `HH:mm`，输入框和绑定值就使用相同的 24 小时制文本。适合班次起止时间等只需要时、分的场景

<DemoExample>

<ClientOnly>
  <TimePickerDemo />
</ClientOnly>

<template #source>

<<< @/examples/TimePickerDemo.vue

</template>

</DemoExample>

## 限制可选时间

以下示例允许预约 09:30:00 至 17:59:00。小时、分钟和秒的禁用规则同时作用于手动输入、鼠标和键盘选择。先选 09 时查看前 30 分钟，再切到 10 时对比。选择 17:59 时，秒列只有 00 可用。

<DemoExample>

<ClientOnly>
  <TimePickerDisabledDemo />
</ClientOnly>

<template #source>

<<< @/examples/TimePickerDisabledDemo.vue

</template>

</DemoExample>

## 预览与确认的区别

聚焦空输入框，再点击面板外部。关闭「失焦时保存」时，08:30 只作为初始预览，点击确认才会写入。清空后打开开关再试，对比下方的已保存值。

如果空值表示未设置提醒，可关闭 `save-on-blur`，避免用户只是经过输入框就保存了默认时间。

<DemoExample>

<ClientOnly>
  <TimePickerCommitDemo />
</ClientOnly>

<template #source>

<<< @/examples/TimePickerCommitDemo.vue

</template>

</DemoExample>

## 键盘操作

- 在输入框按 ↑ 或 ↓ 进入小时列，按 ← 或 → 切换时间列
- 在列内按 ↑ 或 ↓ 选择相邻可用值，按 Home 或 End 选择首个或末个可用值
- 按 Enter 确认，按 Escape 放弃本次修改。默认在失焦时提交有效输入，格式错误或时间不可选时恢复原值

## TimePicker API {#api}

### 属性

| 属性                          | 说明                                                 | 类型                                                             | 默认值                  |
| ----------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------- | ----------------------- |
| `v-model`                     | 单个时间或自定义空值                                 | `TimePickerValue`                                                | `''`                    |
| `format`                      | Day.js 显示和输入格式，含 `ss` 时显示秒列            | `string`                                                         | `'HH:mm:ss'`            |
| `value-format`                | 绑定值格式，省略时提交 `Date`，`x` 表示毫秒时间戳    | `string`                                                         | —                       |
| `default-value`               | 空值打开面板时的初始时间                             | `Date`                                                           | 当前时间                |
| `disabled-hours`              | 禁用的小时，取值 0–23                                | `(role: string) => number[]`                                     | —                       |
| `disabled-minutes`            | 根据所选小时禁用分钟，取值 0–59                      | `(hour: number, role: string) => number[]`                       | —                       |
| `disabled-seconds`            | 根据所选时、分禁用秒，取值 0–59                      | `(hour: number, minute: number, role: string) => number[]`       | —                       |
| `editable`                    | 允许手动输入，关闭后仍可通过面板选择                 | `boolean`                                                        | `true`                  |
| `disabled / readonly`         | 禁用或只读，两者均禁止修改                           | `boolean`                                                        | `false`                 |
| `clearable`                   | 允许清空                                             | `boolean`                                                        | `true`                  |
| `empty-values`                | 视为空值的列表                                       | `unknown[]`                                                      | `['', undefined, null]` |
| `value-on-clear`              | 清空时提交的值，应在空值列表中                       | `string \| number \| boolean \| null \| (() => TimePickerValue)` | `null`                  |
| `save-on-blur`                | 空值聚焦时预览初始时间，失焦时保存。关闭后须主动确认 | `boolean`                                                        | `true`                  |
| `automatic-dropdown`          | 输入框聚焦时打开面板                                 | `boolean`                                                        | `true`                  |
| `placeholder`                 | 输入提示                                             | `string`                                                         | `''`                    |
| `size`                        | 组件尺寸                                             | `'small' \| 'default' \| 'large'`                                | `'default'`             |
| `prefix-icon / clear-icon`    | 前缀图标或清空图标                                   | `string \| Component`                                            | 时钟、圆形关闭          |
| `teleported`                  | 将面板挂载到 body                                    | `boolean`                                                        | `true`                  |
| `placement`                   | 面板弹出位置                                         | `PopoverPlacement`                                               | `'bottom'`              |
| `popper-class / popper-style` | 面板内容的类名与样式                                 | `string` / `string \| CSSProperties`                             | —                       |
| `validate-event`              | 随控件事件触发表单校验                               | `boolean`                                                        | `true`                  |

`TimePickerValue` 支持 `Date`、格式化字符串或毫秒时间戳，也支持 `null`、`undefined` 和布尔空值

单时间模式的 `role` 为 `'start'`。只需关注上一级选择时，禁用函数可以省略后续参数。切换小时或分钟后，若原来的下级值已禁用，面板会选择该列首个可用值。整列禁用时无法确认

`id`、`name`、`tabindex` 和 `aria-label` 传给输入框，`class` 和 `style` 传给根节点

### 事件

| 事件                         | 参数                     | 说明                       |
| ---------------------------- | ------------------------ | -------------------------- |
| `update:modelValue / change` | `value: TimePickerValue` | 确认、失焦或清空导致值变化 |
| `clear`                      | 无                       | 点击清空图标               |
| `visible-change`             | `visible: boolean`       | 面板打开或关闭             |
| `focus / blur`               | `event: FocusEvent`      | 控件获得或失去焦点         |

### 实例

| 方法            | 说明         |
| --------------- | ------------ |
| `focus()`       | 聚焦控件     |
| `blur()`        | 移出焦点     |
| `handleOpen()`  | 打开选择面板 |
| `handleClose()` | 关闭选择面板 |

## CSS 类名

面板默认挂载到 `body`。可用 `.z-time-picker__panel .z-time-column__option.is-selected` 定位各列当前选项

| 选择器                                                                                  | 位置                                     |
| --------------------------------------------------------------------------------------- | ---------------------------------------- |
| `.z-time-picker`                                                                        | 时间选择器根节点，合并传入的 `class`     |
| `.z-time-picker--small`、`.z-time-picker--default`、`.z-time-picker--large`             | 根节点的实际尺寸                         |
| `.z-time-picker.is-disabled`、`.z-time-picker.is-readonly`、`.z-time-picker.is-invalid` | 根节点的禁用、只读、校验失败状态         |
| `.z-time-picker.is-open`                                                                | 面板展开时的根节点                       |
| `.z-time-picker__trigger`、`.z-time-picker__icon`                                       | 输入区外框、前缀图标                     |
| `.z-time-picker__input`、`.z-time-picker__clear`                                        | 原生输入框、清空按钮                     |
| `.z-time-picker__panel`                                                                 | 面板内容区，合并 `popper-class`          |
| `.z-time-picker__columns`、`.z-time-picker__indicator`                                  | 滚轮区域、中间的选中背景                 |
| `.z-time-picker__column`、`.z-time-column`                                              | 单列滚轮，后者也用于日期选择器内的时间列 |
| `.z-time-column__option`                                                                | 单个滚轮选项按钮                         |
| `.z-time-column__option.is-selected`、`.z-time-column__option.is-disabled`              | 各列当前选项、禁用选项                   |
| `.z-time-picker__footer`、`.z-time-picker__cancel`、`.z-time-picker__confirm`           | 底部操作区、取消按钮、确认按钮           |
