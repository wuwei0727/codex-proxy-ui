<script setup lang="ts">
import InputDemo from '../examples/InputDemo.vue'
import InputFamilyDemo from '../examples/InputFamilyDemo.vue'
import InputDisabledDemo from '../examples/InputDisabledDemo.vue'
import InputClearDemo from '../examples/InputClearDemo.vue'
import InputPasswordDemo from '../examples/InputPasswordDemo.vue'
import InputFormatDemo from '../examples/InputFormatDemo.vue'
</script>

# Input 输入框

输入和编辑单行文本。

## 基础用法

需要换行时使用 [Textarea](./textarea.md)，需要数值范围和步进时使用 [InputNumber](./input-number.md)。

`v-model` 保存字符串。中文输入法组合期间保留编辑中的文字，确认候选词后再更新模型。没有可见标签时，用 `aria-label` 说明用途

<DemoExample>

<ClientOnly>
  <InputDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputDemo.vue

</template>

</DemoExample>

## 输入控件对照 {#field-family}

切换上方的尺寸，比较文本、标签、选择器和日期输入框的高度与内边距。先改动任意字段再切换尺寸，已输入的值会保留

<DemoExample wide>

<ClientOnly>
  <InputFamilyDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputFamilyDemo.vue

</template>

</DemoExample>

## 禁用状态 {#disabled}

`disabled` 会阻止聚焦和编辑。需要让用户选中并复制内容时，可使用原生 `readonly` 属性。两种状态下都隐藏清空按钮

<DemoExample>

<ClientOnly>
  <InputDisabledDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputDisabledDemo.vue

</template>

</DemoExample>

## 可清空

输入内容后，悬停或聚焦可看到清空按钮。清空将值设为 `''`，触发 `input`、`change` 和 `clear`。示例同时通过 `maxlength` 和 `show-word-limit` 限制并显示长度

<DemoExample>

<ClientOnly>
  <InputClearDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputClearDemo.vue

</template>

</DemoExample>

## 格式化与解析

粘贴 `0012-3456-7890` 试试。`parser` 提取前 12 位数字，`formatter` 每四位插入一个空格。模型保留前导零，提交时不需要再去掉分隔符

<DemoExample>

<ClientOnly>
  <InputFormatDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputFormatDemo.vue

</template>

</DemoExample>

格式化仅对普通文本输入生效。`maxlength` 作用于原生输入框，显示用的空格也占长度。示例在解析时限制数字位数

## 密码框

设置 `show-password` 默认隐藏内容。点击眼睛图标可临时查看，绑定值不变。密码框不显示字数统计

<DemoExample>

<ClientOnly>
  <InputPasswordDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputPasswordDemo.vue

</template>

</DemoExample>

## Input API {#api}

### 属性

| 属性                                   | 说明                                                 | 类型                              | 默认值      |
| -------------------------------------- | ---------------------------------------------------- | --------------------------------- | ----------- |
| `validate-event`                       | 随控件事件触发表单校验                               | `boolean`                         | `true`      |
| `v-model`                              | 字符串值                                             | `string`                          | `''`        |
| `prefix-icon / suffix-icon`            | 前后图标，同名位置的插槽优先                         | `string \| Component`             | —           |
| `type`                                 | 原生输入类型                                         | `string`                          | `'text'`    |
| `maxlength`                            | 原生输入长度上限                                     | `number \| string`                | —           |
| `show-word-limit`                      | 配合 maxlength 显示已用长度                          | `boolean`                         | `false`     |
| `placeholder`                          | 占位文字                                             | `string`                          | `''`        |
| `size`                                 | 组件尺寸                                             | `'small' \| 'default' \| 'large'` | `'default'` |
| `disabled / clearable / show-password` | 禁用、清空按钮、密码显隐按钮                         | `boolean`                         | `false`     |
| `formatter / parser`                   | 普通文本的显示格式化与输入解析，模型和事件使用解析值 | `(value: string) => string`       | —           |
| `clear-icon`                           | 自定义清空图标                                       | `string \| Component`             | `X`         |
| `input-style`                          | 原生输入框的内联样式                                 | `StyleValue`                      | —           |

`id`、`name`、`required`、`readonly`、`autocomplete`、ARIA 属性传给实际 input；`class`、`style` 作用于外层。自动填充默认关闭，可用 `autocomplete` 显式开启。输入法组合期间保留草稿，组合完成后更新模型

字数统计仅用于普通文本框，长度与原生 `maxlength` 一致。

### 事件

| 事件                | 参数                | 说明                     |
| ------------------- | ------------------- | ------------------------ |
| `update:modelValue` | `value: string`     | 请求更新绑定值           |
| `input`             | `value: string`     | 有效输入或清空           |
| `change`            | `value: string`     | 触发原生 `change` 或清空 |
| `clear`             | 无                  | 用户清空输入框           |
| `focus / blur`      | `event: FocusEvent` | 控件获得或失去焦点       |

### 插槽

| 名称     | 说明       |
| -------- | ---------- |
| `prefix` | 输入区前缀 |
| `suffix` | 输入区后缀 |

### 实例

| 方法       | 说明         |
| ---------- | ------------ |
| `focus()`  | 聚焦控件     |
| `blur()`   | 移出焦点     |
| `select()` | 选中全部文本 |
| `clear()`  | 清空内容     |

| 属性          | 说明                   |
| ------------- | ---------------------- |
| `isComposing` | 是否处于输入法组合状态 |
| `input`       | 原生输入框             |

## CSS 类名

| 选择器                                                    | 位置                       |
| --------------------------------------------------------- | -------------------------- |
| `.z-input`                                                | 输入框根节点               |
| `.z-input--small`、`.z-input--default`、`.z-input--large` | 根节点的实际尺寸           |
| `.z-input.is-disabled`、`.z-input.is-invalid`             | 根节点的禁用、校验失败状态 |
| `.z-input.is-readonly`                                    | 根节点的只读状态           |
| `.z-input__wrapper`                                       | 包裹输入框和附加内容的容器 |
| `.z-input__field`                                         | 原生 `input`               |
| `.z-input__prefix`、`.z-input__suffix`                    | 前缀、后缀容器             |
| `.z-input__count`                                         | 字数统计                   |
| `.z-input__clear`                                         | 清空按钮                   |
| `.z-input__password-toggle`                               | 密码显隐按钮               |
