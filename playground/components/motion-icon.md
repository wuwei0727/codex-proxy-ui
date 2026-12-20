<script setup lang="ts">
import MotionIconDemo from '../examples/MotionIconDemo.vue'
import MotionIconButtonDemo from '../examples/MotionIconButtonDemo.vue'
</script>

# MotionIcon 动效图标

用 `ZMotionIcon` 为图标添加指针反馈。图标和旁边的文字可以分开摆放，让文字在动画期间保持原位

## 随机动效与品牌动效

反复移入、移出两个图标。默认的 `random` 会避开上一次使用的动效，`brand` 每次播放相同的动作。指针移出时图标回到原位，系统开启「减少动态效果」时停止播放

<DemoExample wide>

<ClientOnly>
  <MotionIconDemo />
</ClientOnly>

<template #source>

<<< @/examples/MotionIconDemo.vue

</template>

</DemoExample>

## 在图标按钮中使用

将图标放入 [ZIconButton](./button.md#icon-button) 的默认插槽。指针移入图标只播放动效，点击按钮或聚焦后按空格键才会切换通知。关闭动效时仍可通过图标和文字识别状态

<DemoExample>

<ClientOnly>
  <MotionIconButtonDemo />
</ClientOnly>

<template #source>

<<< @/examples/MotionIconButtonDemo.vue

</template>

</DemoExample>

## MotionIcon API {#api}

### 属性

| 属性      | 说明                   | 类型                          | 默认值     |
| --------- | ---------------------- | ----------------------------- | ---------- |
| `as`      | 根元素标签             | `keyof HTMLElementTagNameMap` | `'span'`   |
| `variant` | 随机反馈或固定品牌动效 | `'random' \| 'brand'`         | `'random'` |

### 插槽

| 插槽      | 说明               |
| --------- | ------------------ |
| `default` | 需要动效的图标内容 |

### 事件与实例

无自定义事件或公开方法。`as` 只替换根元素，默认的 `span` 没有按钮语义。使用 `inline-flex` 或 `inline-grid` 让图标外层也能参与变换

## CSS 类名

| 选择器                                            | 位置                                |
| ------------------------------------------------- | ----------------------------------- |
| `.z-motion-icon`                                  | 由 `as` 指定的根节点，负责外层变换  |
| `.z-motion-icon--random`、`.z-motion-icon--brand` | 根节点的动效类型                    |
| `.z-motion-icon__glyph`                           | 包裹默认插槽的 `span`，负责内层变换 |
