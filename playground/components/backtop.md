<script setup lang="ts">
import BacktopBasicDemo from '../examples/BacktopBasicDemo.vue'
import BacktopCustomDemo from '../examples/BacktopCustomDemo.vue'
</script>

# Backtop 回到顶部

在页面或指定区域向下滚动后，提供返回顶部的快捷按钮。

## 基础用法 {#basic}

将列表向下滚动 200 像素，点击右下角的箭头回到开头。不传 `target` 时监听整个窗口。示例用 `contain: paint` 将固定定位的按钮限制在预览区内。

<DemoExample wide>

<ClientOnly>
  <BacktopBasicDemo />
</ClientOnly>

<template #source>

<<< @/examples/BacktopBasicDemo.vue

</template>

</DemoExample>

## 自定义内容 {#custom}

向下滚动 60 像素后出现文字按钮。用 Tab 聚焦按钮，按回车返回顶部。自定义内容只有图标时，请用 `aria-label` 提供按钮名称。

<DemoExample wide>

<ClientOnly>
  <BacktopCustomDemo />
</ClientOnly>

<template #source>

<<< @/examples/BacktopCustomDemo.vue

</template>

</DemoExample>

## Backtop API {#api}

### 属性

| 属性                | 说明                                     | 类型                    | 默认值 |
| ------------------- | ---------------------------------------- | ----------------------- | ------ |
| `target`            | 滚动区域的选择器或元素，空字符串表示窗口 | `string \| HTMLElement` | `''`   |
| `visibility-height` | 显示按钮的最小滚动距离，单位为像素       | `number`                | `200`  |
| `right`             | 距右侧的距离，单位为像素                 | `number`                | `40`   |
| `bottom`            | 距底部的距离，单位为像素                 | `number`                | `40`   |

### 事件

| 事件    | 参数                | 说明                       |
| ------- | ------------------- | -------------------------- |
| `click` | `event: MouseEvent` | 点击按钮开始回到顶部时触发 |

### 插槽

| 名称 | 说明                       |
| ---- | -------------------------- |
| 默认 | 按钮内容，默认显示向上箭头 |

## CSS 类名

| 选择器       | 位置                                 |
| ------------ | ------------------------------------ |
| `.z-backtop` | 滚动距离达到阈值后显示的固定定位按钮 |
