<script setup lang="ts">
import SplitterDemo from '../examples/SplitterDemo.vue'
</script>

# Splitter 分隔面板

将区域分成可拖动调节大小的面板。

## 基础用法 {#basic}

拖动手柄调整面板大小，点击箭头收起或还原目录。打开「松开后调整」后，拖动时只移动手柄，松开后才更新目录宽度或编辑区高度。

<DemoExample wide>

<ClientOnly>
  <SplitterDemo />
</ClientOnly>

<template #source>

<<< @/examples/SplitterDemo.vue

</template>

</DemoExample>

## Splitter API {#api}

`ZSplitter`、`ZSplitterPanel` 的按需导入路径为 `@codex-proxy/ui/splitter`。

### 属性

| 属性     | 说明                                       | 类型                         | 默认值       |
| -------- | ------------------------------------------ | ---------------------------- | ------------ |
| `layout` | `horizontal` 左右分隔，`vertical` 上下分隔 | `'horizontal' \| 'vertical'` | `horizontal` |
| `lazy`   | 在拖动结束时更新面板尺寸                   | `boolean`                    | `false`      |

容器占满父元素。纵向布局时需要给父元素指定高度。鼠标悬停或键盘聚焦时显示分隔提示。聚焦后可用方向键调整尺寸，`Home` 和 `End` 可直接调到最小和最大尺寸。

### 事件

| 事件           | 参数                 | 说明                                                             |
| -------------- | -------------------- | ---------------------------------------------------------------- |
| `resize-start` | `index, sizes`       | 开始调整。分隔条序号从 0 开始，尺寸数组按面板顺序排列，单位为 px |
| `resize`       | `index, sizes`       | 调整尺寸。开启 `lazy` 后拖动过程中不触发                         |
| `resize-end`   | `index, sizes`       | 结束调整，返回最终尺寸                                           |
| `collapse`     | `index, type, sizes` | 收起或还原面板，方向为 `start` 或 `end`                          |

### 插槽

| 名称 | 说明                            |
| ---- | ------------------------------- |
| 默认 | 按显示顺序放置 `ZSplitterPanel` |

## SplitterPanel API {#splitter-panel-api}

### 属性

| 属性                    | 说明                                           | 类型               | 默认值       |
| ----------------------- | ---------------------------------------------- | ------------------ | ------------ |
| `size` / `v-model:size` | 数字、像素或百分比字符串，拖动后更新为像素数值 | `string \| number` | 均分剩余空间 |
| `min`、`max`            | 最小、最大尺寸，格式同 `size`                  | `string \| number` | 无额外限制   |
| `resizable`             | 允许拖动相邻分隔条                             | `boolean`          | `true`       |
| `collapsible`           | 显示收起和还原按钮                             | `boolean`          | `false`      |

### 事件

| 事件          | 参数           | 说明                   |
| ------------- | -------------- | ---------------------- |
| `update:size` | `size: number` | 面板调整后回写像素尺寸 |

### 插槽

| 名称                | 说明                                 |
| ------------------- | ------------------------------------ |
| 默认                | 面板内容                             |
| `start-collapsible` | 替换后方分隔条上朝起始方向的折叠图标 |
| `end-collapsible`   | 替换后方分隔条上朝结束方向的折叠图标 |

## CSS 类名

| 选择器                                             | 位置                                          |
| -------------------------------------------------- | --------------------------------------------- |
| `.z-splitter`                                      | 分隔面板容器                                  |
| `.z-splitter--horizontal`、`.z-splitter--vertical` | 左右、上下分隔的容器                          |
| `.z-splitter.is-dragging`                          | 拖动分隔条时的容器                            |
| `.z-splitter-panel`                                | 单个面板的内容容器                            |
| `.z-splitter-panel.is-collapsed`                   | 尺寸为零的收起面板                            |
| `.z-splitter__bar`                                 | 相邻面板之间的分隔条，包含拖动区域和折叠按钮  |
| `.z-splitter__bar.is-active`                       | 正在拖动的分隔条                              |
| `.z-splitter__bar.is-preview`                      | 开启 `lazy` 后拖动时显示的预览位置            |
| `.z-splitter__handle`                              | 可拖动或通过键盘调整尺寸的区域                |
| `.z-splitter__handle.is-disabled`                  | 受尺寸约束或 `resizable` 限制，无法拖动的区域 |
| `.z-splitter__collapse`                            | 允许折叠时显示的收起或还原按钮                |
