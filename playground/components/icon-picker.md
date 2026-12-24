<script setup lang="ts">
import IconPickerDemo from '../examples/IconPickerDemo.vue'
import IconPickerPreviewDemo from '../examples/IconPickerPreviewDemo.vue'
</script>

# IconPicker 图标选择器

按名称或标识搜索并选择图标。

## 基础用法

通过 `options` 提供图标列表。打开后搜索「星星」或 `star`，选中后下方显示的是图标标识 `star`。「文件夹」为禁用项，可在列表中查看但不能选中。

<DemoExample>
<ClientOnly><IconPickerDemo /></ClientOnly>
<template #source>

<<< @/examples/IconPickerDemo.vue

</template>
</DemoExample>

## 图标预览与清空回退

切换日历和时钟，观察「今日任务」左侧的图标。选项列表维护标识到图标组件的映射，配置中只需保存字符串。清空后绑定值为 `undefined`，预览回退到列表图标。开启锁定后选择和清空都不可用。

<DemoExample>

<ClientOnly>
  <IconPickerPreviewDemo />
</ClientOnly>

<template #source>

<<< @/examples/IconPickerPreviewDemo.vue

</template>

</DemoExample>

## 键盘操作 {#交互}

使用方向键浏览图标，按 Enter 选中。按 Esc 关闭面板并返回输入框，按 Tab 或 Shift + Tab 切换到其他控件

已选图标会排在最前面。将鼠标悬停在图标上或使用键盘聚焦，即可查看名称

面板宽度会随输入框和可用空间调整。图标随滚动分批加载，也可以传入异步 Vue 组件

## IconPicker API {#api}

### 属性

| 属性             | 说明                                                                      | 类型                          | 默认值    |
| ---------------- | ------------------------------------------------------------------------- | ----------------------------- | --------- |
| `v-model`        | 选项标识 `string`，空值为 `undefined`                                     | `string \| undefined`         | —         |
| `options`        | `{ value: string, label: string, icon: Component, disabled?: boolean }[]` | `readonly IconPickerOption[]` | 必填      |
| `size`           | `small / default / large`，继承表单或 ConfigProvider                      | `ComponentSize`               | `default` |
| `disabled`       | 禁用选择和清空                                                            | `boolean`                     | `false`   |
| `clearable`      | 显示字段内清除操作                                                        | `boolean`                     | `false`   |
| `placeholder`    | 空值时显示的文本，不写入绑定值                                            | `string`                      | 语言包    |
| `clear-label`    | 清除按钮的可访问名称                                                      | `string`                      | 语言包    |
| `validate-event` | 选择、清空及离开字段时触发表单校验                                        | `boolean`                     | `true`    |

使用 `ZFormItem` 或 `aria-label` 设置字段名称。必填状态、帮助文字和校验信息见[表单](./form.md)

### 事件

| 事件                         | 参数                         | 说明                               |
| ---------------------------- | ---------------------------- | ---------------------------------- |
| `update:modelValue / change` | `value: string \| undefined` | 用户选择或清空图标，外部赋值不触发 |
| `clear`                      | 无                           | 清空图标                           |
| `visible-change`             | `open: boolean`              | 面板展开或收起                     |
| `focus / blur`               | `event: FocusEvent`          | 控件获得或失去焦点                 |

### 实例

| 方法      | 说明         |
| --------- | ------------ |
| `focus()` | 聚焦控件     |
| `blur()`  | 移出焦点     |
| `open()`  | 打开下拉面板 |
| `close()` | 收起下拉面板 |
| `clear()` | 清空选择     |

## CSS 类名

图标面板和图标名称提示分别挂载到 `body`。可用 `.z-icon-picker__panel .z-icon-picker__option.is-selected` 定位已选按钮

| 选择器                                                                              | 位置                                         |
| ----------------------------------------------------------------------------------- | -------------------------------------------- |
| `.z-icon-picker`                                                                    | 图标选择器根节点，合并传入的 `class`         |
| `.z-icon-picker--small`、`.z-icon-picker--default`、`.z-icon-picker--large`         | 根节点的实际尺寸                             |
| `.z-icon-picker.is-disabled`、`.z-icon-picker.is-invalid`、`.z-icon-picker.is-open` | 根节点的禁用、校验失败、面板展开状态         |
| `.z-icon-picker__wrapper`、`.z-icon-picker__trigger`                                | 选择框外层、触发按钮                         |
| `.z-icon-picker__icon`、`.z-icon-picker__label`                                     | 选择框和选项中的图标容器、选择框显示的文字   |
| `.z-icon-picker__arrow`、`.z-icon-picker__clear`                                    | 下拉箭头、清空按钮                           |
| `.z-icon-picker__panel`、`.z-icon-picker__search`                                   | 面板内容区、搜索输入组件根节点               |
| `.z-icon-picker__grid`、`.z-icon-picker__row`、`.z-icon-picker__cell`               | 图标网格、行、单元格                         |
| `.z-icon-picker__option`、`.z-icon-picker__check`                                   | 图标按钮、选中标记                           |
| `.z-icon-picker__option.is-selected`、`.z-icon-picker__option.is-disabled`          | 已选、禁用的图标按钮                         |
| `.z-icon-picker__tooltip`、`.z-icon-picker__empty`                                  | 浮层中的图标名称、无选项或无搜索结果时的提示 |
