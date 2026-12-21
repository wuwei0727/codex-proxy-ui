<script setup lang="ts">
import SliderDemo from '../examples/SliderDemo.vue'
import SliderDisabledDemo from '../examples/SliderDisabledDemo.vue'
</script>

# Slider 滑块

拖动滑块，在指定范围内调整数值。

## 基础用法

拖动滑块时观察色块的不透明度。`v-model` 和 `input` 随拖动更新，松开后 `change` 提供确认值。用方向键每次可调整 5 个百分点

`unit` 为辅助技术提供带单位的读数。要在界面上显示读数，可直接展示绑定值

<DemoExample>

<ClientOnly>
  <SliderDemo />
</ClientOnly>

<template #source>

<<< @/examples/SliderDemo.vue

</template>

</DemoExample>

## 禁用状态

开启自动调整时，滑块和数字输入框都被禁用。关闭后可以拖动滑块粗调，或在 [InputNumber](./input-number.md) 中输入精确值。两者共用同一份范围、步长和模型

数字输入框开启了 `step-strictly`，手动输入也会对齐到 0.5 秒的倍数。外部写入绑定值时也应保证它处于范围内并符合步长

<DemoExample>

<ClientOnly>
  <SliderDisabledDemo />
</ClientOnly>

<template #source>

<<< @/examples/SliderDisabledDemo.vue

</template>

</DemoExample>

## Slider API {#api}

### 属性

| 属性             | 说明                         | 类型            | 默认值      |
| ---------------- | ---------------------------- | --------------- | ----------- |
| `size`           | 组件尺寸，未指定时继承       | `ComponentSize` | `'default'` |
| `validate-event` | 随控件事件触发表单校验       | `boolean`       | `true`      |
| `v-model`        | 当前数值                     | `number`        | 必填        |
| `aria-label`     | 可访问名称，建议填写具体用途 | `string`        | `'数值'`    |
| `min / max`      | 数值范围                     | `number`        | `0 / 100`   |
| `step`           | 步长                         | `number`        | `1`         |
| `unit`           | 辅助技术读取的数值单位       | `string`        | —           |
| `disabled`       | 禁止修改                     | `boolean`       | `false`     |

### 事件

| 事件                | 参数                | 说明               |
| ------------------- | ------------------- | ------------------ |
| `update:modelValue` | `value: number`     | 绑定值变化         |
| `input`             | `value: number`     | 用户调节中的数值   |
| `change`            | `value: number`     | 原生控件提交的数值 |
| `focus / blur`      | `event: FocusEvent` | 焦点变化           |

### 实例

| 方法      | 说明     |
| --------- | -------- |
| `focus()` | 聚焦控件 |
| `blur()`  | 移出焦点 |

## CSS 类名

轨道和滑块由浏览器绘制，可通过原生范围控件的伪元素设置样式

| 选择器                                                       | 位置                                     |
| ------------------------------------------------------------ | ---------------------------------------- |
| `.z-slider`                                                  | 原生 `input[type="range"]`，同时是根节点 |
| `.z-slider--small`、`.z-slider--default`、`.z-slider--large` | 根节点的实际尺寸                         |
| `.z-slider.is-disabled`、`.z-slider.is-invalid`              | 根节点的禁用、校验失败状态               |
