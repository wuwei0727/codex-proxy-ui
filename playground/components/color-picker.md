<script setup lang="ts">
import ColorPickerDemo from '../examples/ColorPickerDemo.vue'
import ColorPickerAlphaDemo from '../examples/ColorPickerAlphaDemo.vue'
</script>

# ColorPicker 颜色选择

从色板选择颜色，或直接输入色值。

## 基础用法

点击色块，从预设中选择一种颜色或直接输入色值。拖动色板只改变面板中的预览，点击确认或按 Enter 后，下方的绑定值才会更新。输入无效颜色时先修正格式再提交。

<DemoExample>

<ClientOnly>
  <ColorPickerDemo />
</ClientOnly>

<template #source>

<<< @/examples/ColorPickerDemo.vue

</template>

</DemoExample>

## 透明度

默认编辑六位 HEX 颜色。设置 `show-alpha` 后，拖动透明度滑块，确认后观察下方色值。把透明度降到零表示完全透明，绑定值仍然是一种颜色。

<DemoExample>

<ClientOnly>
  <ColorPickerAlphaDemo />
</ClientOnly>

<template #source>

<<< @/examples/ColorPickerAlphaDemo.vue

</template>

</DemoExample>

## ColorPicker API {#api}

### 属性

| 属性             | 说明                                    | 类型                                   | 默认值       |
| ---------------- | --------------------------------------- | -------------------------------------- | ------------ |
| `size`           | 组件尺寸，未指定时继承                  | `ComponentSize`                        | `'default'`  |
| `validate-event` | 随控件事件触发表单校验                  | `boolean`                              | `true`       |
| `v-model`        | HEX 颜色值，允许透明度时可含 Alpha 通道 | `string`                               | 必填         |
| `aria-label`     | 触发按钮名称                            | `string`                               | `'选择颜色'` |
| `predefine`      | 预设颜色                                | `readonly string[]`                    | `[]`         |
| `show-alpha`     | 启用透明度编辑                          | `boolean`                              | `false`      |
| `popper-class`   | 添加到调色板外层的类名                  | `string \| object \| array \| boolean` | —            |
| `disabled`       | 禁用选择器                              | `boolean`                              | `false`      |

### 事件

| 事件                | 参数                | 说明             |
| ------------------- | ------------------- | ---------------- |
| `update:modelValue` | `value: string`     | 绑定值变化       |
| `change`            | `value: string`     | 用户确认颜色     |
| `focus / blur`      | `event: FocusEvent` | 触发按钮焦点变化 |

### 实例

| 方法      | 说明     |
| --------- | -------- |
| `focus()` | 聚焦控件 |
| `blur()`  | 移出焦点 |

## CSS 类名

面板挂载到 `body`。可用 `.z-color-picker__panel .z-color-picker__preset.is-selected` 定位当前草稿匹配的预设颜色

| 选择器                                                                                   | 位置                                 |
| ---------------------------------------------------------------------------------------- | ------------------------------------ |
| `.z-color-picker`                                                                        | 颜色选择器根节点，合并传入的 `class` |
| `.z-color-picker--small`、`.z-color-picker--default`、`.z-color-picker--large`           | 根节点的实际尺寸                     |
| `.z-color-picker.is-disabled`、`.z-color-picker.is-invalid`、`.z-color-picker.is-open`   | 根节点的禁用、校验失败、面板展开状态 |
| `.z-color-picker__trigger`、`.z-color-picker__swatch`、`.z-color-picker__arrow`          | 触发按钮、当前色块、下拉箭头         |
| `.z-color-picker__panel`                                                                 | 浮层内的颜色编辑面板                 |
| `.z-color-picker__sv`、`.z-color-picker__sv-cursor`                                      | 饱和度与亮度区域、取色光标           |
| `.z-color-picker__hue`、`.z-color-picker__hue-thumb`                                     | 色相轨道、滑块                       |
| `.z-color-picker__alpha`、`.z-color-picker__alpha-thumb`、`.z-color-picker__alpha-value` | 透明度轨道、滑块、百分比             |
| `.z-color-picker__presets`、`.z-color-picker__preset`                                    | 预设颜色组、单个颜色按钮             |
| `.z-color-picker__preset.is-selected`                                                    | 与当前草稿 RGB 值匹配的预设颜色按钮  |
| `.z-color-picker__footer`、`.z-color-picker__input`                                      | 底部操作区、颜色值输入组件根节点     |
| `.z-color-picker__error`、`.z-color-picker__confirm`                                     | 颜色值格式提示、确认按钮             |
