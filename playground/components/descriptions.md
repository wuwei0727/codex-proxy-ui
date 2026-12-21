<script setup lang="ts">
import DescriptionsDemo from '../examples/DescriptionsDemo.vue'
import DescriptionsVerticalDemo from '../examples/DescriptionsVerticalDemo.vue'
</script>

# Descriptions 描述列表

成对展示字段名称和对应的值。

## 基础用法

`column` 设置每行的列数。示例中「路径」占两列。打开「独立标签列」后，`border` 让标签与内容分列对齐，用底色和留白区分单元格。

<DemoExample wide>

<ClientOnly>
  <DescriptionsDemo />
</ClientOnly>

<template #source>

<<< @/examples/DescriptionsDemo.vue

</template>

</DemoExample>

## 纵向排列与合并单元格

`direction="vertical"` 将标签放在内容上方。用 `span` 和 `rowspan` 指定占用的列数与行数，跨列范围以当前行连续的空位为限。最后一项自动占满当前行剩余的连续空位

<DemoExample wide>

<ClientOnly>
  <DescriptionsVerticalDemo />
</ClientOnly>

<template #source>

<<< @/examples/DescriptionsVerticalDemo.vue

</template>

</DemoExample>

## Descriptions API {#api}

`ZDescriptions`、`ZDescriptionsItem` 的按需导入路径为 `@codex-proxy/ui/descriptions`。

### 属性

| 属性          | 说明                         | 类型                          | 默认值         |
| ------------- | ---------------------------- | ----------------------------- | -------------- |
| `column`      | 每行列数                     | `number`                      | `3`            |
| `direction`   | 标签与内容的排列方向         | `'horizontal'` / `'vertical'` | `'horizontal'` |
| `border`      | 用底色区分标签和内容         | `boolean`                     | `false`        |
| `size`        | 文字和单元格尺寸             | `ComponentSize`               | 继承           |
| `title`       | 列表标题                     | `string`                      | `''`           |
| `extra`       | 标题旁的附加内容             | `string`                      | `''`           |
| `label-width` | 统一标签宽度，数值按像素计算 | `number` / `string`           | —              |

### 插槽

| 名称    | 说明                                            |
| ------- | ----------------------------------------------- |
| 默认    | 放置 `ZDescriptionsItem`，可用 `v-for` 循环渲染 |
| `title` | 自定义标题，优先于同名属性                      |
| `extra` | 自定义标题旁的操作或说明，优先于同名属性        |

## DescriptionsItem API {#descriptions-item-api}

### 属性

| 属性               | 说明                                   | 类型                              | 默认值       |
| ------------------ | -------------------------------------- | --------------------------------- | ------------ |
| `label`            | 字段名                                 | `string`                          | `''`         |
| `span`             | 占用列数                               | `number`                          | `1`          |
| `rowspan`          | 占用行数                               | `number`                          | `1`          |
| `width`            | 单元格宽度，横向内联时包含标签和内容   | `number` / `string`               | `''`         |
| `min-width`        | 单元格最小宽度，数值按像素计算         | `number` / `string`               | `''`         |
| `label-width`      | 标签宽度，优先于列表设置               | `number` / `string`               | —            |
| `align`            | 内容对齐方式，横向内联时同时作用于标签 | `'left'` / `'center'` / `'right'` | `'left'`     |
| `label-align`      | 标签独占单元格时的对齐方式             | 同 `align`                        | 跟随 `align` |
| `class-name`       | 内容类名                               | `string`                          | `''`         |
| `label-class-name` | 标签类名                               | `string`                          | `''`         |

### 插槽

| 名称    | 说明                       |
| ------- | -------------------------- |
| 默认    | 字段值                     |
| `label` | 自定义标签，优先于同名属性 |

## CSS 类名

| 选择器                                                                         | 位置                                                                            |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `.z-descriptions`                                                              | 描述列表根容器                                                                  |
| `.z-descriptions--small`、`.z-descriptions--default`、`.z-descriptions--large` | 根容器的实际尺寸                                                                |
| `.z-descriptions--horizontal`、`.z-descriptions--vertical`                     | 根容器上的排列方向                                                              |
| `.z-descriptions.is-bordered`                                                  | 启用边框的列表                                                                  |
| `.z-descriptions__header`、`.z-descriptions__title`、`.z-descriptions__extra`  | 标题栏、标题、附加操作区                                                        |
| `.z-descriptions__body`、`.z-descriptions__table`、`.z-descriptions__row`      | 滚动区、表格、表格行                                                            |
| `.z-descriptions-item`                                                         | 字段值所在的 `td`，合并 `DescriptionsItem` 上的 `class`                         |
| `.z-descriptions-item__label`                                                  | 标签，合并 `label-class-name`。横向无边框时落在 `span` 上，其余情况落在 `th` 上 |
| `.z-descriptions-item__content`                                                | 字段值，合并 `class-name`。横向无边框时落在 `span` 上，其余情况落在 `td` 上     |
