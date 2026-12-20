<script setup lang="ts">
import AlertTypeDemo from '../examples/AlertTypeDemo.vue'
import AlertDemo from '../examples/AlertDemo.vue'
import AlertContentDemo from '../examples/AlertContentDemo.vue'
</script>

# Alert 提示

用 `ZAlert` 在页面内说明当前状态。需要用户处理的问题可以在提示旁直接给出操作

## 提示类型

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

点击关闭按钮时，组件先将内部可见状态设为 `false`，再触发 `close(event: MouseEvent)`。要再次显示提示，请重新挂载组件

### 插槽

`title` 和 `default` 分别优先于 `title` 和 `description` 属性。`icon` 自定义图标，`action` 放置操作。插槽均无参数

### 实例

无公开方法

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
