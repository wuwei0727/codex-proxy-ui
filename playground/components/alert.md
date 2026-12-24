<script setup lang="ts">
import AlertTypeDemo from '../examples/AlertTypeDemo.vue'
import AlertDemo from '../examples/AlertDemo.vue'
import AlertContentDemo from '../examples/AlertContentDemo.vue'
</script>

# Alert 提示

在页面内提示当前状态或需要处理的问题。

## 提示类型

需要用户处理时，可以在提示旁放置操作按钮。

`type` 决定配色，`show-icon` 显示对应图标。短消息只写 `title`，需要解释原因或给出下一步时再加 `description`

<DemoExample wide>

<ClientOnly>
  <AlertTypeDemo />
</ClientOnly>

<template #source>

<<< @/examples/AlertTypeDemo.vue

</template>

</DemoExample>

## 带操作的提示

点击「重新连接」模拟恢复同步，再点击「知道了」收起成功提示。此时连接仍然有效，点击「断开连接」可以重新演示。用 `:closable="false"` 保留需要处理的警告

<DemoExample wide>

<ClientOnly>
  <AlertDemo />
</ClientOnly>

<template #source>

<<< @/examples/AlertDemo.vue

</template>

</DemoExample>

## 自定义图标与正文

开启 `show-icon` 后，`#icon` 才会替换类型图标。切换居中开关，观察图标和两行文字如何作为一组移动

<DemoExample wide>

<ClientOnly>
  <AlertContentDemo />
</ClientOnly>

<template #source>

<<< @/examples/AlertContentDemo.vue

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

| 事件    | 参数                | 说明                                                           |
| ------- | ------------------- | -------------------------------------------------------------- |
| `close` | `event: MouseEvent` | 点击关闭按钮，内部可见状态已设为 `false`。再次显示时需重新挂载 |

### 插槽

| 名称     | 说明                                |
| -------- | ----------------------------------- |
| 默认     | 提示正文，优先于 `description` 属性 |
| `title`  | 标题，优先于 `title` 属性           |
| `icon`   | 自定义提示图标                      |
| `action` | 操作区域                            |

## CSS 类名

| 选择器                                                                                             | 位置                          |
| -------------------------------------------------------------------------------------------------- | ----------------------------- |
| `.z-alert`                                                                                         | 提示根节点，关闭后移除        |
| `.z-alert--primary`、`.z-alert--success`、`.z-alert--info`、`.z-alert--warning`、`.z-alert--error` | 根节点的提示类型              |
| `.z-alert.is-center`、`.z-alert.is-closable`                                                       | 根节点的内容居中、可关闭状态  |
| `.z-alert__icon`                                                                                   | 开启 `show-icon` 时的图标容器 |
| `.z-alert__content`                                                                                | 标题和正文的容器              |
| `.z-alert__title`、`.z-alert__description`                                                         | 标题和正文                    |
| `.z-alert__close`                                                                                  | 文字或图标关闭按钮            |
