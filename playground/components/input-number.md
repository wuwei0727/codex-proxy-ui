<script setup lang="ts">
import InputNumberDemo from '../examples/InputNumberDemo.vue'
import InputNumberFormatDemo from '../examples/InputNumberFormatDemo.vue'
import InputNumberStepDemo from '../examples/InputNumberStepDemo.vue'
</script>

# InputNumber 数字输入

输入或逐步调整数值，支持限制范围和精度。

## 基础用法

编号等需要保留前导零的内容请用 [Input](./input.md)。

并发数量限制在 1 到 100 之间。输入 120 后移开焦点，数值会修正为 100，增加按钮随之禁用。默认清空再失焦会恢复原值

<DemoExample>

<ClientOnly>
  <InputNumberDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputNumberDemo.vue

</template>

</DemoExample>

## 步长

`step` 指定每次增减的数值。开启 `step-strictly` 后，手动输入也会在提交时对齐到最近的步长倍数。试着输入 13，移开焦点后会显示 15。仅设置 `step` 时，手动输入的数值无需为步长的倍数

<DemoExample>

<ClientOnly>
  <InputNumberStepDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputNumberStepDemo.vue

</template>

</DemoExample>

## 可空数值和格式化

设置 `align="right"` 让金额靠右显示。`prefix` 和 `suffix` 插槽中的货币符号与周期位置保持不变。隐藏步进按钮后，输入区沿用普通输入框的字体和字重

将 `v-model` 声明为 `number | null`，传入 `:value-on-clear="null"`，即可清空预算

`formatter` 格式化已提交的数值，`parser` 在提交前移除分隔符。编辑过程中保留原始输入，便于继续输入负号、小数和指数。试着把金额改成 0，再清空并移开焦点，观察“每月预算 0 元”和“不限预算”的区别

<DemoExample>

<ClientOnly>
  <InputNumberFormatDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputNumberFormatDemo.vue

</template>

</DemoExample>

## InputNumber API {#api}

### 属性

| 属性                  | 说明                                         | 类型                               | 默认值      |
| --------------------- | -------------------------------------------- | ---------------------------------- | ----------- |
| `v-model`             | 有限数值，空值显示为空白                     | `number \| null`                   | 必填        |
| `value-on-clear`      | 清空后提交指定值。选择未设置的边界时恢复原值 | `number \| null \| 'min' \| 'max'` | 恢复原值    |
| `min / max`           | 提交和步进的边界                             | `number`                           | —           |
| `step`                | 正数步长，支持小数与科学计数法               | `number`                           | `1`         |
| `step-strictly`       | 将提交值对齐到最接近的步长倍数               | `boolean`                          | `false`     |
| `precision`           | 0–100 的整数，建议至少保留步长的小数位数     | `number`                           | —           |
| `formatter`           | 将数值文本格式化为显示文本                   | `(value: string) => string`        | —           |
| `parser`              | 从输入文本提取数值文本                       | `(value: string) => string`        | —           |
| `placeholder`         | 空值占位文本                                 | `string`                           | —           |
| `controls`            | 显示步进按钮                                 | `boolean`                          | `true`      |
| `align`               | 输入框内的文字对齐方式                       | `'left' \| 'center' \| 'right'`    | `'center'`  |
| `disabled / readonly` | 禁止编辑和步进                               | `boolean`                          | `false`     |
| `unit`                | 省略 `suffix` 插槽时显示的单位               | `string`                           | —           |
| `size`                | 组件尺寸                                     | `'small' \| 'default' \| 'large'`  | `'default'` |
| `aria-label`          | 可访问名称                                   | `string`                           | `'数值'`    |
| `validate-event`      | 随控件事件触发表单校验                       | `boolean`                          | `true`      |

编辑后在原生 `change` 或失焦时提交。解析失败时恢复原值。提交数值时依次对齐严格步长、按 `precision` 舍入、限制到 `min` 和 `max` 之间。空值按按钮步进时从 0 开始计算

设置 `formatter` 或 `parser` 后使用文本输入框。直接修改绑定值时，请自行检查精度和取值范围

### 事件

| 事件                         | 参数                    | 说明                                                   |
| ---------------------------- | ----------------------- | ------------------------------------------------------ |
| `update:modelValue / change` | `value: number \| null` | 提交或步进改变数值，显式允许清空为 `null` 时才返回空值 |
| `input`                      | `value: string`         | 编辑中的原始文本，可能为空                             |
| `focus / blur`               | `event: FocusEvent`     | 控件获得或失去焦点                                     |

### 插槽

| 名称     | 说明                      |
| -------- | ------------------------- |
| `prefix` | 输入区前缀                |
| `suffix` | 输入区后缀，优先于 `unit` |

### 实例

| 方法      | 说明     |
| --------- | -------- |
| `focus()` | 聚焦控件 |
| `blur()`  | 移出焦点 |

## CSS 类名

| 选择器                                                                             | 位置                                   |
| ---------------------------------------------------------------------------------- | -------------------------------------- |
| `.z-input-number`                                                                  | 数字输入框根节点                       |
| `.z-input-number--small`、`.z-input-number--default`、`.z-input-number--large`     | 根节点的实际尺寸                       |
| `.z-input-number.is-disabled`、`.z-input-number.is-invalid`                        | 根节点的禁用、校验失败状态             |
| `.z-input-number.is-readonly`                                                      | 根节点的只读状态                       |
| `.z-input-number.is-without-controls`                                              | 隐藏步进按钮时的根节点                 |
| `.z-input-number.is-left`、`.z-input-number.is-center`、`.z-input-number.is-right` | 根节点的文字对齐状态                   |
| `.z-input-number__decrease`、`.z-input-number__increase`                           | 减小、增大按钮                         |
| `.z-input-number__wrapper`                                                         | 数值及附加内容的容器                   |
| `.z-input-number__field`                                                           | 原生 `input`，包括格式化时使用的文本框 |
| `.z-input-number__prefix`、`.z-input-number__suffix`                               | 前缀、后缀容器                         |
| `.z-input-number__unit`                                                            | 未提供后缀插槽时显示的单位             |
