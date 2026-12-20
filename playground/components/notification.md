<script setup lang="ts">
import NotificationDemo from '../examples/NotificationDemo.vue'
import NotificationPlacementDemo from '../examples/NotificationPlacementDemo.vue'
</script>

# Notification 通知

显示操作结果或状态通知。

## 基础用法

点击「显示提示」，观察右上角的成功通知。连续点击时，新通知会留出前一条的高度。关闭中间的一条，后面的通知会自动补位。需要提前结束某一条通知时，保存 `ZNotification.success()` 的返回值并调用它的 `close()`。

<DemoExample>

<ClientOnly>
  <NotificationDemo />
</ClientOnly>

<template #source>

<<< @/examples/NotificationDemo.vue

</template>

</DemoExample>

## 通知位置与倒计时

选择角落，观察通知从左侧或右侧进入。图标外沿的彩色线条随剩余时间缩短。把指针移到通知上或用键盘聚焦关闭按钮，倒计时会暂停，移开指针并移出焦点后继续。连续点击同一按钮，`deduplicate` 会复用同一角落里标题、类型和内容相同的通知。

示例单独创建通知服务，离开页面时仅清理这个示例创建的通知。需要在屏幕上方或下方显示简短结果时，可使用 [Message](./message.md)。

<DemoExample>

<ClientOnly>
  <NotificationPlacementDemo />
</ClientOnly>

<template #source>

<<< @/examples/NotificationPlacementDemo.vue

</template>

</DemoExample>

## Notification API {#api}

### 服务

`ZNotification` 接受字符串、VNode 或配置对象。调用返回值的 `close()` 方法可以关闭这条通知。要在通知内容中使用应用上下文，请将它作为第二个参数传入

快捷方法包括 `primary`、`success`、`warning`、`error` 和 `info`

同一角落的通知会根据内容高度自动排列。调用 `ZNotification.closeAll()` 可关闭当前服务的所有通知。需要手动更新位置时，调用 `updateOffsets(position?)`

| 选项                       | 类型                               | 默认值            | 说明                                                   |
| -------------------------- | ---------------------------------- | ----------------- | ------------------------------------------------------ |
| `message`                  | `string \| VNode \| (() => VNode)` | —                 | 正文，默认按文本显示                                   |
| `title`                    | `string`                           | 类型默认标题      | 传空字符串可隐藏标题                                   |
| `type`                     | `NotificationType`                 | `'info'`          | 设置图标与语义颜色                                     |
| `position`                 | `NotificationPosition`             | `'top-right'`     | 支持四个角落                                           |
| `offset`                   | `number`                           | `0`               | 垂直方向额外偏移量（px），基础间距为 16px              |
| `duration`                 | `number`                           | `4500`            | 毫秒，0 表示手动关闭                                   |
| `pauseOnHover`             | `boolean`                          | `true`            | 悬停暂停倒计时，移开后继续剩余时间                     |
| `progress`                 | `boolean \| NotificationProgress`  | `false`           | 传 `true` 沿图标外沿倒计时，传配置对象显示进度条       |
| `showClose`                | `boolean`                          | `true`            | 显示关闭按钮                                           |
| `icon / closeIcon`         | `string \| Component`              | 按类型 / 关闭图标 | 自定义通知图标或关闭图标                               |
| `appendTo`                 | `HTMLElement \| string`            | `document.body`   | 挂载元素或选择器                                       |
| `customClass / zIndex`     | Vue class / `number`               | — / `9999`        | 自定义类名或层级                                       |
| `onClick / onClose`        | 回调                               | —                 | 分别在点击通知和开始关闭时触发，关闭回调接收通知 VNode |
| `dangerouslyUseHTMLString` | `boolean`                          | `false`           | 将字符串正文作为 HTML 渲染，仅用于可信内容             |
| `deduplicate`              | `boolean`                          | `false`           | 在同一容器和角落复用类型、标题和正文相同的通知         |

设置 `progress: true` 时，倒计时跟随图标底色的圆角和通知的状态色。没有图标时使用底部进度条。`duration: 0` 的常驻通知不显示倒计时。

需要文字或条纹时，传入 `progress: { showText: true }` 等[进度条配置](./progress.md#api)。底部进度条默认线宽 3px，百分比由剩余时间决定。开启 `showText` 和 `textInside` 时，默认线宽为 18px。

Esc 关闭通知。Delete 和 Backspace 暂停倒计时，其他按键恢复倒计时。启用减少动态效果时直接显示和关闭

## CSS 类名

| 选择器                                                    | 位置                                               |
| --------------------------------------------------------- | -------------------------------------------------- |
| `.z-notification`                                         | 单条通知，`customClass` 合并到此处                 |
| `.z-notification--info`、`.z-notification--top-right`     | 通知类型和所在角落，按 `type` 和 `position` 取值   |
| `.z-notification__body`、`.z-notification__icon`          | 主内容区和图标                                     |
| `.z-notification__title`、`.z-notification__content`      | 标题、正文                                         |
| `.z-notification__close`                                  | 关闭按钮                                           |
| `.z-notification__countdown`、`.z-notification__progress` | 图标倒计时和独立进度条容器，按展示方式渲染其中一种 |
