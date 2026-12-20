<script setup lang="ts">
import ColorPickerDemo from '../examples/ColorPickerDemo.vue'
import ColorPickerAlphaDemo from '../examples/ColorPickerAlphaDemo.vue'
</script>

# ColorPicker 颜色选择

从色板选择颜色，也可以直接输入色值。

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

| 属性             | 说明                                    | 类型                | 默认值       |
| ---------------- | --------------------------------------- | ------------------- | ------------ |
| `size`           | 组件尺寸，未指定时继承                  | `ComponentSize`     | `'default'`  |
| `validate-event` | 随控件事件触发表单校验                  | `boolean`           | `true`       |
| `v-model`        | HEX 颜色值，允许透明度时可含 Alpha 通道 | `string`            | 必填         |
| `aria-label`     | 触发按钮名称                            | `string`            | `'选择颜色'` |
| `predefine`      | 预设颜色                                | `readonly string[]` | `[]`         |
| `show-alpha`     | 启用透明度编辑                          | `boolean`           | `false`      |
| `disabled`       | 禁用选择器                              | `boolean`           | `false`      |

### 事件

| 事件                | 说明                         |
| ------------------- | ---------------------------- |
| `update:modelValue` | string，绑定值变化           |
| `change`            | string，用户确认颜色         |
| `focus / blur`      | FocusEvent，触发按钮焦点变化 |

### 实例

`focus()`、`blur()` 控制触发按钮焦点
