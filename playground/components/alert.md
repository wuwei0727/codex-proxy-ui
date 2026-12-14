<script setup lang="ts">
import AlertDemo from '../examples/AlertDemo.vue'
import AlertTypeDemo from '../examples/AlertTypeDemo.vue'
</script>

# Alert 提示

在当前页面显示需要关注的信息。

## 带操作的提示

在 `action` 插槽中放置操作。设置 `closable` 为 `false` 可隐藏关闭按钮。

<DemoExample wide>

<ClientOnly>
  <AlertDemo />
</ClientOnly>

<template #source>

<<< @/examples/AlertDemo.vue

</template>

</DemoExample>

## 提示类型

使用 `type` 选择提示类型，设置 `show-icon` 显示对应的图标。

<DemoExample wide>

<ClientOnly>
  <AlertTypeDemo />
</ClientOnly>

<template #source>

<<< @/examples/AlertTypeDemo.vue

</template>

</DemoExample>

## Alert API {#api}

### 属性

| 属性                  | 说明               | 类型                                                       | 默认值   |
| --------------------- | ------------------ | ---------------------------------------------------------- | -------- |
| `title / description` | 标题和正文         | `string`                                                   | —        |
| `type`                | 提示类型           | `'primary' \| 'success' \| 'info' \| 'warning' \| 'error'` | `'info'` |
| `closable`            | 显示关闭按钮       | `boolean`                                                  | `true`   |
| `close-text`          | 以文字替换关闭图标 | `string`                                                   | —        |
| `show-icon`           | 显示图标           | `boolean`                                                  | `false`  |
| `center`              | 内容居中           | `boolean`                                                  | `false`  |

### 事件

`close(event: MouseEvent)` 在用户关闭提示时触发。

### 插槽

`title` 和 `default` 分别替换标题和正文，`icon` 自定义图标，`action` 放置操作。
