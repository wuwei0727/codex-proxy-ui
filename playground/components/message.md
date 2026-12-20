<script setup lang="ts">
import MessageDemo from '../examples/MessageDemo.vue'
import MessageGroupingDemo from '../examples/MessageGroupingDemo.vue'
import MessagePlacementDemo from '../examples/MessagePlacementDemo.vue'
</script>

# Message 消息提示

调用 `ZMessage('没有新的更改')` 显示简短的操作反馈。消息默认在顶部居中显示，3 秒后自动关闭。需要标题和详细说明时可使用 [ZNotification](./notification.md)

## 消息类型

用 `ZMessage.success('设置已保存')` 等方法指定类型。图标颜色随类型变化，同一位置的消息依次排列

<DemoExample>

<ClientOnly>
  <MessageDemo />
</ClientOnly>

<template #source>

<<< @/examples/MessageDemo.vue

</template>

</DemoExample>

## 六个显示位置

点击同一列的上下两个按钮，对比入场方向。顶部三种位置都从上方进入，底部三种从下方进入。后缀 `left` 和 `right` 只决定水平对齐。

同一位置连续触发会依次排列。不同挂载容器、不同位置的消息独立排列和合并。消息较长且屏幕较窄时，建议在一个页面中固定使用同一位置，避免相邻消息互相遮挡。

<DemoExample>

<ClientOnly>
  <MessagePlacementDemo />
</ClientOnly>

<template #source>

<<< @/examples/MessagePlacementDemo.vue

</template>

</DemoExample>

## 合并与关闭

多次点击「显示提醒」可以看到次数累加。提醒会一直保留，直到手动关闭。点击「追加消息」可在同一位置显示另一条消息，3 秒后自动关闭

<DemoExample>

<ClientOnly>
  <MessageGroupingDemo />
</ClientOnly>

<template #source>

<<< @/examples/MessageGroupingDemo.vue

</template>

</DemoExample>

## Message API {#api}

从 `@codex-proxy/ui/message` 导入 `ZMessage` 或 `createMessage`。调用 `createMessage({ locale })` 创建独立服务，`locale` 支持语言包、ref 或返回语言包的函数

### 调用与关闭

`ZMessage(options, context?)` 接受字符串、VNode、返回 VNode 的函数或 `MessageOptions`。第二个参数可传入 Vue 的 `appContext`，供消息中的组件读取应用注入的值

| 方法                                                  | 作用                                           |
| ----------------------------------------------------- | ---------------------------------------------- |
| `ZMessage.primary / success / info / warning / error` | 直接指定消息类型                               |
| `handle.close()`                                      | 关闭本次调用返回的句柄对应的消息               |
| `ZMessage.closeAll(type?)`                            | 关闭当前服务的全部消息，传入类型时只关闭该类型 |
| `ZMessage.closeAllByPlacement(placement)`             | 关闭指定位置的消息                             |

鼠标悬停或键盘焦点位于消息内时暂停自动关闭，离开后重新计时。按 Esc 可关闭当前服务的消息

### 消息选项

| 选项                       | 类型                               | 默认值          | 说明                                                                    |
| -------------------------- | ---------------------------------- | --------------- | ----------------------------------------------------------------------- |
| `message`                  | `string \| VNode \| (() => VNode)` | `''`            | 消息正文，字符串默认按文本显示                                          |
| `type`                     | `MessageType`                      | `'info'`        | `primary`、`success`、`info`、`warning`、`error`                        |
| `duration`                 | `number`                           | `3000`          | 显示时长，单位为毫秒，设为 `0` 时需手动关闭                             |
| `showClose`                | `boolean`                          | `false`         | 显示关闭按钮                                                            |
| `onClose`                  | `() => void`                       | —               | 关闭时调用一次                                                          |
| `grouping`                 | `boolean`                          | `false`         | 合并同一位置的相同文本，更新类型并重新计时                              |
| `repeatNum`                | `number`                           | `1`             | 初始次数，大于 1 时显示徽标                                             |
| `placement`                | `MessagePlacement`                 | `'top'`         | `top`、`top-left`、`top-right`、`bottom`、`bottom-left`、`bottom-right` |
| `offset`                   | `number`                           | `16`            | 到顶部或底部的最小距离，单位为 px                                       |
| `appendTo`                 | `HTMLElement \| string`            | `document.body` | 挂载元素或 CSS 选择器                                                   |
| `icon`                     | `string \| Component`              | 随类型变化      | 自定义图标                                                              |
| `customClass`              | Vue class                          | `''`            | 添加到消息根元素的类名                                                  |
| `dangerouslyUseHTMLString` | `boolean`                          | `false`         | 将正文作为 HTML 渲染，仅用于可信字符串                                  |

合并后的调用返回同一个句柄，沿用首条消息的时长和关闭回调。分组建议使用字符串，分别创建的 VNode 即使显示内容相同也会分开排列

## CSS 类名

| 选择器                                    | 位置                               |
| ----------------------------------------- | ---------------------------------- |
| `.z-message`                              | 单条消息，`customClass` 合并到此处 |
| `.z-message--success`                     | 按消息类型定位，例如成功消息       |
| `.z-message__icon`、`.z-message__content` | 图标和正文                         |
| `.z-message__badge`、`.z-message__close`  | 重复次数和关闭按钮                 |
