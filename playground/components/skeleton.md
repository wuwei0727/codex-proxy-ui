<script setup lang="ts">
import SkeletonDemo from '../examples/SkeletonDemo.vue'
import SkeletonListDemo from '../examples/SkeletonListDemo.vue'
</script>

# Skeleton 骨架屏

用 `ZSkeleton` 在首次加载时预留内容位置。每个实例绘制一个占位元素，数量、排列和替换时机由页面控制

## 基础用法

用圆形预留头像，用两段不同宽度的文字预留标题与摘要，再用矩形预留配图。关闭「播放动画」只会停止动画，仍保留占位元素

<DemoExample wide>

<ClientOnly>
  <SkeletonDemo />
</ClientOnly>

<template #source>

<<< @/examples/SkeletonDemo.vue

</template>

</DemoExample>

## 切换成员列表

关闭「正在加载成员」查看真实布局，再打开开关对比占位效果。两种状态使用相同的行高、头像尺寸和间距，列表下方的内容保持原位

<DemoExample wide>

<ClientOnly>
  <SkeletonListDemo />
</ClientOnly>

<template #source>

<<< @/examples/SkeletonListDemo.vue

</template>

</DemoExample>

## Skeleton API {#api}

### 属性

| 属性       | 说明                               | 类型                            | 默认值    |
| ---------- | ---------------------------------- | ------------------------------- | --------- |
| `as`       | 根元素标签                         | `keyof HTMLElementTagNameMap`   | `'span'`  |
| `shape`    | 占位形状                           | `'text' \| 'block' \| 'circle'` | `'block'` |
| `animated` | 播放加载动画，尊重减少动态效果设置 | `boolean`                       | `true`    |

`text` 自带 `h-3` 高度，宽度交给布局控制。`block` 需要给出高度，`circle` 需要设置相同的宽和高，否则会呈椭圆形。加载期间可在列表容器设置 `aria-busy`，将纯装饰的占位元素标记为 `aria-hidden`

### 事件、插槽与实例

无自定义事件、插槽或公开方法

## CSS 类名

| 选择器                                                           | 位置                                                           |
| ---------------------------------------------------------------- | -------------------------------------------------------------- |
| `.z-skeleton`                                                    | 由 `as` 指定的占位元素                                         |
| `.z-skeleton--text`、`.z-skeleton--block`、`.z-skeleton--circle` | 占位元素的形状                                                 |
| `.z-skeleton.is-animated`                                        | 开启 `animated` 时的占位元素，实际播放遵循系统减少动态效果设置 |
