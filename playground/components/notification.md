<script setup lang="ts">
import NotificationDemo from '../examples/NotificationDemo.vue'
import NotificationPlacementDemo from '../examples/NotificationPlacementDemo.vue'
</script>

# Notification 通知

在页面角落显示带标题和详细内容的通知。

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

### 调用与关闭

`ZNotification(options, context?)` 接受字符串、VNode 或配置对象。第二个参数可传入 Vue 的 `appContext`。

| 方法                                                       | 说明                                                   |
| ---------------------------------------------------------- | ------------------------------------------------------ |
| `ZNotification.primary / success / info / warning / error` | 直接指定通知类型                                       |
| `handle.close()`                                           | 关闭当前通知                                           |
| `ZNotification.closeAll()`                                 | 关闭当前服务的所有通知                                 |
| `ZNotification.updateOffsets(position?)`                   | 手动更新通知位置，同一角落的通知默认按内容高度自动排列 |

### 通知选项

| 选项                       | 说明                                                   | 类型                               | 默认值            |
| -------------------------- | ------------------------------------------------------ | ---------------------------------- | ----------------- |
| `message`                  | 正文，默认按文本显示                                   | `string \| VNode \| (() => VNode)` | —                 |
| `title`                    | 传空字符串可隐藏标题                                   | `string`                           | 类型默认标题      |
| `type`                     | 设置图标与语义颜色                                     | `NotificationType`                 | `'info'`          |
| `position`                 | 支持四个角落                                           | `NotificationPosition`             | `'top-right'`     |
| `offset`                   | 垂直方向额外偏移量（px），基础间距为 16px              | `number`                           | `0`               |
| `duration`                 | 毫秒，0 表示手动关闭                                   | `number`                           | `4500`            |
| `pauseOnHover`             | 悬停暂停倒计时，移开后继续剩余时间                     | `boolean`                          | `true`            |
| `progress`                 | 传 `true` 沿图标外沿倒计时，传配置对象显示进度条       | `boolean \| NotificationProgress`  | `false`           |
| `showClose`                | 显示关闭按钮                                           | `boolean`                          | `true`            |
| `icon / closeIcon`         | 自定义通知图标或关闭图标                               | `string \| Component`              | 按类型 / 关闭图标 |
| `appendTo`                 | 挂载元素或选择器                                       | `HTMLElement \| string`            | `document.body`   |
| `customClass / zIndex`     | 自定义类名或层级                                       | Vue class / `number`               | — / `9999`        |
| `onClick / onClose`        | 分别在点击通知和开始关闭时触发，关闭回调接收通知 VNode | 回调                               | —                 |
| `dangerouslyUseHTMLString` | 将字符串正文作为 HTML 渲染，仅用于可信内容             | `boolean`                          | `false`           |
| `deduplicate`              | 在同一容器和角落复用类型、标题和正文相同的通知         | `boolean`                          | `false`           |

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
