<script setup lang="ts">
import ButtonDemo from '../examples/ButtonDemo.vue'
import ButtonDisabledDemo from '../examples/ButtonDisabledDemo.vue'
import ButtonLoadingDemo from '../examples/ButtonLoadingDemo.vue'
import ButtonSizesDemo from '../examples/ButtonSizesDemo.vue'
import IconButtonDemo from '../examples/IconButtonDemo.vue'
</script>

# Button 按钮

用于执行操作或提交表单

## 基础用法

通过 `type` 设置按钮类型，通过 `variant` 选择实心、浅色、文字或链接样式

<DemoExample>

<ClientOnly>
  <ButtonDemo />
</ClientOnly>

<template #source>

<<< @/examples/ButtonDemo.vue

</template>

</DemoExample>

## 图标按钮 {#icon-button}

用 `icon` 传入图标组件，同名插槽优先。只显示图标时，使用 [ZIconButton](#icon-button-api)，并通过 `aria-label` 说明按钮的作用

<DemoExample>

<ClientOnly>
  <IconButtonDemo />
</ClientOnly>

<template #source>

<<< @/examples/IconButtonDemo.vue

</template>

</DemoExample>

## 禁用状态

设置 `disabled` 后，按钮将无法点击

<DemoExample>

<ClientOnly>
  <ButtonDisabledDemo />
</ClientOnly>

<template #source>

<<< @/examples/ButtonDisabledDemo.vue

</template>

</DemoExample>

## 加载状态

设置 `loading` 可以显示加载图标，避免重复提交

<DemoExample>

<ClientOnly>
  <ButtonLoadingDemo />
</ClientOnly>

<template #source>

<<< @/examples/ButtonLoadingDemo.vue

</template>

</DemoExample>

## 按钮尺寸

按钮有三种尺寸，通过 `size` 设置为 `small`、`default` 或 `large`

<DemoExample>

<ClientOnly>
  <ButtonSizesDemo />
</ClientOnly>

<template #source>

<<< @/examples/ButtonSizesDemo.vue

</template>

</DemoExample>

## Button API {#api}

### 属性

| 属性                  | 说明                     | 类型                                                                     | 默认值      |
| --------------------- | ------------------------ | ------------------------------------------------------------------------ | ----------- |
| `type`                | 语义类型                 | `'default' \| 'primary' \| 'success' \| 'info' \| 'warning' \| 'danger'` | `'default'` |
| `variant`             | 外观                     | `'solid' \| 'plain' \| 'text' \| 'link'`                                 | `'solid'`   |
| `size`                | 组件尺寸                 | `'small' \| 'default' \| 'large'`                                        | `'default'` |
| `icon / loading-icon` | 常态和加载图标，插槽优先 | `Component`                                                              | —           |
| `round`               | 使用全圆角               | `boolean`                                                                | `false`     |
| `native-type`         | 原生按钮行为             | `'button' \| 'submit' \| 'reset'`                                        | `'button'`  |
| `loading / disabled`  | 加载与禁用均阻止点击     | `boolean`                                                                | `false`     |

### 事件

- `click(event: MouseEvent)`：用户点击，禁用或加载时不触发

### 插槽

`default`、`icon`、`loading`

### 实例

`focus()`、`blur()`、`element`（原生按钮）

## IconButton API {#icon-button-api}

尺寸、语义类型、原生按钮行为、加载与禁用、点击事件及实例方法与 [Button](#api) 相同。也支持 `round`、`icon` 和 `loading-icon`。默认插槽和 `loading` 插槽分别优先于对应图标属性

| 属性         | 说明                             | 默认值   |
| ------------ | -------------------------------- | -------- |
| `aria-label` | 按钮的可访问名称                 | —        |
| `variant`    | 与 Button 相同的外观选项         | `'text'` |
| `pressed`    | 切换按钮的布尔状态，普通按钮省略 | —        |
