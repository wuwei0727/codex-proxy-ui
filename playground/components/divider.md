<script setup lang="ts">
import DividerDemo from '../examples/DividerDemo.vue'
import DividerVerticalDemo from '../examples/DividerVerticalDemo.vue'
</script>

# Divider 分割线

分隔相邻内容，支持水平和垂直两种方向。

## 水平分割

切换居左、居中和居右，观察「未读消息」在虚线中的位置。`content-position` 只影响带默认插槽的水平分割线，上方的实线保持不变

<DemoExample>

<ClientOnly>
  <DividerDemo />
</ClientOnly>

<template #source>

<<< @/examples/DividerDemo.vue

</template>

</DemoExample>

## 垂直分割

打开「显示成功率」添加一项统计。将分割线与可选内容放在同一个 `v-if` 中，关闭时行尾不会留下分割线。垂直分割线高 `1em`，不渲染插槽

<DemoExample>

<ClientOnly>
  <DividerVerticalDemo />
</ClientOnly>

<template #source>

<<< @/examples/DividerVerticalDemo.vue

</template>

</DemoExample>

## Divider API {#api}

`ZDivider` 的按需导入路径为 `@codex-proxy/ui/divider`。

### 属性

| 属性               | 说明                            | 类型                              | 默认值         |
| ------------------ | ------------------------------- | --------------------------------- | -------------- |
| `direction`        | 分割线方向                      | `'horizontal'` / `'vertical'`     | `'horizontal'` |
| `content-position` | 水平分割线的内容位置            | `'left'` / `'center'` / `'right'` | `'center'`     |
| `border-style`     | 线型，例如 `dashed` 或 `dotted` | CSS `border-style`                | `'solid'`      |

### 插槽

| 名称 | 说明                           |
| ---- | ------------------------------ |
| 默认 | 水平分割线中的文字或自定义内容 |

分割线使用 `role="separator"` 并随方向设置 `aria-orientation`。

无自定义事件或公开方法

## CSS 类名

| 选择器                                                                                   | 位置                                       |
| ---------------------------------------------------------------------------------------- | ------------------------------------------ |
| `.z-divider`                                                                             | 分割线根节点                               |
| `.z-divider--horizontal`、`.z-divider--vertical`                                         | 根节点的方向，纵向分割线直接绘制在根节点上 |
| `.z-divider__line`                                                                       | 水平线段，有内容时左右各一段               |
| `.z-divider__content`                                                                    | 水平分割线的默认插槽容器                   |
| `.z-divider__content--left`、`.z-divider__content--center`、`.z-divider__content--right` | 内容容器的对齐位置                         |
