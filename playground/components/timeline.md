<script setup lang="ts">
import TimelineDemo from '../examples/TimelineDemo.vue'
import TimelineHistoryDemo from '../examples/TimelineHistoryDemo.vue'
</script>

# Timeline 时间线

按时间顺序展示一组事件。

## 排列与顺序

每个 `ZTimelineItem` 表示一条记录，默认插槽放置事件内容。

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

### 属性

| 属性      | 说明                                                                                         | 类型                                                     | 默认值  |
| --------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------- |
| `reverse` | 倒序展示默认插槽中的事件                                                                     | `boolean`                                                | `false` |
| `mode`    | `start`、`end` 将轴放在起始侧或结束侧，`alternate`、`alternate-reverse` 将事件交替放在轴两侧 | `'start' \| 'end' \| 'alternate' \| 'alternate-reverse'` | `start` |

### 插槽

| 名称 | 说明                           |
| ---- | ------------------------------ |
| 默认 | 按时间顺序放置 `ZTimelineItem` |

## TimelineItem API {#timelineitem-api}

### 属性

| 属性             | 说明                                                             | 类型                        | 默认值   |
| ---------------- | ---------------------------------------------------------------- | --------------------------- | -------- |
| `timestamp`      | 时间戳文本                                                       | `string`                    | `''`     |
| `placement`      | 时间戳位置，上方 `top` 或下方 `bottom`                           | `'top' \| 'bottom'`         | `bottom` |
| `hide-timestamp` | 隐藏时间戳                                                       | `boolean`                   | `false`  |
| `center`         | 节点与事件内容垂直居中                                           | `boolean`                   | `false`  |
| `type`           | 节点颜色，可选 `primary`、`success`、`warning`、`danger`、`info` | `TimelineItemProps['type']` | `''`     |
| `color`          | 自定义节点颜色，优先于 `type`                                    | `string`                    | `''`     |
| `size`           | 节点尺寸，可选 `normal`、`large`                                 | `'normal' \| 'large'`       | `normal` |
| `icon`           | 图标组件或已注册的组件名                                         | `string \| Component`       | —        |
| `hollow`         | 使用空心节点                                                     | `boolean`                   | `false`  |

### 插槽

| 名称  | 说明                             |
| ----- | -------------------------------- |
| 默认  | 事件内容                         |
| `dot` | 替换整个节点，包括图标和节点背景 |

## CSS 类名

| 选择器                                                                                | 位置                                            |
| ------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `.z-timeline`、`.z-timeline.is-reverse`                                               | 事件列表 `ol` 及其倒序状态                      |
| `.z-timeline--start`、`.z-timeline--end`                                              | 轴位于起始侧或结束侧的列表                      |
| `.z-timeline--alternate`、`.z-timeline--alternate-reverse`                            | 两种交替布局的列表                              |
| `.z-timeline-item`                                                                    | 单个事件 `li`                                   |
| `.z-timeline-item--normal`、`.z-timeline-item--large`                                 | 事件根节点上的节点尺寸                          |
| `.z-timeline-item--primary`、`.z-timeline-item--success`、`.z-timeline-item--warning` | 事件根节点上的主色、成功、警告类型              |
| `.z-timeline-item--danger`、`.z-timeline-item--info`                                  | 事件根节点上的危险、信息类型                    |
| `.z-timeline-item.is-hollow`、`.z-timeline-item.is-center`                            | 空心节点、节点与内容垂直居中                    |
| `.z-timeline-item__axis`、`.z-timeline-item__line`                                    | 时间轴区域、连接线各段                          |
| `.z-timeline-item__dot`、`.z-timeline-item__node`                                     | 节点容器、默认节点。使用 `dot` 插槽后仍保留容器 |
| `.z-timeline-item__wrapper`、`.z-timeline-item__content`                              | 文字区域、事件正文                              |
| `.z-timeline-item__timestamp`                                                         | 顶部或底部的时间戳                              |
