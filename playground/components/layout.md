<script setup lang="ts">
import LayoutDemo from '../examples/LayoutDemo.vue'
import LayoutResponsiveDemo from '../examples/LayoutResponsiveDemo.vue'
</script>

# Layout 布局

使用 24 栏栅格划分页面空间，支持响应式布局。

## 基础用法 {#basic}

行默认使用 Flex 布局，列宽总和超过 24 时自动换行。

用 `span` 指定列宽，`gutter` 设置相邻列的水平间距。行占满父容器时，两侧各留出一半间距，避免负外边距导致横向滚动

<DemoExample wide>

<ClientOnly>
  <LayoutDemo />
</ClientOnly>

<template #source>

<<< @/examples/LayoutDemo.vue

</template>

</DemoExample>

## 响应式布局

调整浏览器宽度，观察四个指标在一列、两列和四列之间切换。断点按视口宽度计算

<DemoExample wide>

<ClientOnly>
  <LayoutResponsiveDemo />
</ClientOnly>

<template #source>

<<< @/examples/LayoutResponsiveDemo.vue

</template>

</DemoExample>

## Row API {#api}

从 `@codex-proxy/ui/row` 导入 `ZRow`，从 `@codex-proxy/ui/col` 导入 `ZCol`。

### 属性

| 属性      | 说明                                                                                     | 类型                  | 默认值       |
| --------- | ---------------------------------------------------------------------------------------- | --------------------- | ------------ |
| `gutter`  | 水平间距，单位为 px                                                                      | `number`              | `0`          |
| `justify` | 主轴对齐，可选 `start`、`end`、`center`、`space-around`、`space-between`、`space-evenly` | `RowProps['justify']` | `start`      |
| `align`   | 交叉轴对齐，可选 `top`、`middle`、`bottom`                                               | `RowProps['align']`   | 随 Flex 布局 |
| `tag`     | 根元素标签                                                                               | `string`              | `div`        |

### 插槽

| 名称 | 说明                 |
| ---- | -------------------- |
| 默认 | 放置 `ZCol` 组成一行 |

## Col API {#col-api}

### 属性

| 属性                         | 说明                                                                | 类型      | 默认值             |
| ---------------------------- | ------------------------------------------------------------------- | --------- | ------------------ |
| `span`                       | 占用 0 到 24 栏，0 隐藏                                             | `number`  | `24`               |
| `offset`                     | 在列前留出指定栏数                                                  | `number`  | `0`                |
| `push`、`pull`               | 向后、向前移动指定栏数，原位置保留                                  | `number`  | `0`                |
| `xs`、`sm`、`md`、`lg`、`xl` | 数字表示 `span`，也可传包含 `span`、`offset`、`push`、`pull` 的对象 | `ColSize` | 沿用基础值或上一档 |
| `tag`                        | 根元素标签                                                          | `string`  | `div`              |

`xs` 只在宽度小于 768 px 时生效。`sm`、`md`、`lg` 和 `xl` 的起始宽度依次为 768、992、1200 和 1920 px。

### 插槽

| 名称 | 说明           |
| ---- | -------------- |
| 默认 | 列内的页面内容 |

## CSS 类名

| 选择器                                                                  | 位置                                                                 |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `.z-row`                                                                | 行根节点，默认渲染为 `div`                                           |
| `.z-row--start`、`.z-row--center`、`.z-row--end`                        | 行内列的起始、居中和末尾对齐方式                                     |
| `.z-row--space-between`、`.z-row--space-around`、`.z-row--space-evenly` | 行内列的间距分配方式                                                 |
| `.z-row--top`、`.z-row--middle`、`.z-row--bottom`                       | 设置 `align` 后行内列的垂直对齐方式                                  |
| `.z-col`                                                                | 列根节点，默认渲染为 `div`                                           |
| `.z-col--0`、`.z-col--12`、`.z-col--24`                                 | 基础 `span` 对应的列类名，数字为 0 至 24，分别以隐藏、半宽和整行为例 |
| `.z-col--xs`、`.z-col--sm`、`.z-col--md`、`.z-col--lg`、`.z-col--xl`    | 配置对应断点的列，具体布局由媒体查询决定                             |
