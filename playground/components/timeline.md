<script setup lang="ts">
import TimelineDemo from '../examples/TimelineDemo.vue'
import TimelineHistoryDemo from '../examples/TimelineHistoryDemo.vue'
</script>

# Timeline 时间线

按时间展示关联事件。每个 `ZTimelineItem` 表示一条记录，默认插槽放置事件内容

## 排列与顺序

示例用 `mode="alternate"` 将审批记录交替放在时间轴两侧，用 `center` 让图标与正文和时间组成的两行内容居中对齐。时间默认放在正文下方，需要优先阅读时间时可设 `placement="top"`。

默认按声明顺序展示。开启 `reverse` 会反转显示和阅读顺序，时间戳仅用于展示，组件不解析时间

<DemoExample wide>

<ClientOnly>
  <TimelineDemo />
</ClientOnly>

<template #source>

<<< @/examples/TimelineDemo.vue

</template>

</DemoExample>

## 按需展开历史记录

先显示最近两条记录，点击「查看较早记录」在末尾追加历史事件。数据已按时间倒序排列，保持默认顺序即可。用稳定的记录键保持已有节点，避免加载下一页时把相同的时间戳误当成同一事件。

<DemoExample>

<ClientOnly>
  <TimelineHistoryDemo />
</ClientOnly>

<template #source>

<<< @/examples/TimelineHistoryDemo.vue

</template>

</DemoExample>

## Timeline API {#api}

| 属性      | 说明                                                                                         | 默认值  |
| --------- | -------------------------------------------------------------------------------------------- | ------- |
| `reverse` | 倒序展示默认插槽中的事件                                                                     | `false` |
| `mode`    | `start`、`end` 将轴放在起始侧或结束侧，`alternate`、`alternate-reverse` 将事件交替放在轴两侧 | `start` |

## TimelineItem API

| 属性             | 说明                                                             | 默认值   |
| ---------------- | ---------------------------------------------------------------- | -------- |
| `timestamp`      | 时间戳文本                                                       | `''`     |
| `placement`      | 时间戳位置，上方 `top` 或下方 `bottom`                           | `bottom` |
| `hide-timestamp` | 隐藏时间戳                                                       | `false`  |
| `center`         | 节点与事件内容垂直居中                                           | `false`  |
| `type`           | 节点颜色，可选 `primary`、`success`、`warning`、`danger`、`info` | `''`     |
| `color`          | 自定义节点颜色，优先于 `type`                                    | `''`     |
| `size`           | 节点尺寸，可选 `normal`、`large`                                 | `normal` |
| `icon`           | 图标组件或已注册的组件名                                         | —        |
| `hollow`         | 使用空心节点                                                     | `false`  |

`dot` 插槽可替换整个节点，包括默认图标和节点背景
