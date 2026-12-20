<script setup lang="ts">
import AvatarDemo from '../examples/AvatarDemo.vue'
import AvatarImageDemo from '../examples/AvatarImageDemo.vue'
</script>

# Avatar 头像

用 `ZAvatar` 标识成员或团队。头像旁没有名称时，用 `alt` 提供可访问名称

## 形状与尺寸

切换 `shape` 对比圆形和圆角方形。预设尺寸跟随控件高度，`:size="48"` 将宽高固定为 48 px。没有图片时可以传入文字或图标

<DemoExample>

<ClientOnly>
  <AvatarDemo />
</ClientOnly>

<template #source>

<<< @/examples/AvatarDemo.vue

</template>

</DemoExample>

## 图片加载失败与恢复

打开开关让浏览器读取损坏的图片，头像会显示「青」，`error` 计数增加。关闭开关切回有效地址，图片重新显示。示例使用内嵌图片，无需准备文件

<DemoExample>

<ClientOnly>
  <AvatarImageDemo />
</ClientOnly>

<template #source>

<<< @/examples/AvatarImageDemo.vue

</template>

</DemoExample>

## Avatar API {#api}

### 属性

| 属性            | 说明                               | 类型                                                       | 默认值      |
| --------------- | ---------------------------------- | ---------------------------------------------------------- | ----------- |
| `size`          | 头像尺寸，数字按 px 处理           | `ComponentSize \| number`                                  | `'default'` |
| `shape`         | 形状                               | `'circle' \| 'square'`                                     | `'circle'`  |
| `src / src-set` | 图片地址和候选图片集               | `string`                                                   | —           |
| `alt`           | 图片替代文本，回退时用作可访问名称 | `string`                                                   | `''`        |
| `fit`           | 图片填充方式                       | `'fill' \| 'contain' \| 'cover' \| 'none' \| 'scale-down'` | `'cover'`   |
| `icon`          | 未传图片和插槽时使用的图标         | `Component`                                                | —           |

省略 `size` 时先继承表单尺寸，再读取全局尺寸。数字尺寸请用 `v-bind` 传入

### 事件

`error(event: Event)` 在图片加载失败时触发。更换 `src` 或 `src-set` 会清除失败状态，传入相同的地址不会重试

### 插槽

未传图片或加载失败时，依次使用 `default` 插槽、`icon` 属性、内置用户图标。`fit` 仅作用于图片，`cover` 可能裁切边缘，`contain` 保留完整图片

### 实例

无公开方法

## CSS 类名

| 选择器                                                       | 位置                                                           |
| ------------------------------------------------------------ | -------------------------------------------------------------- |
| `.z-avatar`                                                  | 头像根节点                                                     |
| `.z-avatar--circle`、`.z-avatar--square`                     | 根节点的形状                                                   |
| `.z-avatar--small`、`.z-avatar--default`、`.z-avatar--large` | 根节点的实际尺寸，数字尺寸不添加这组类名                       |
| `.z-avatar__image`                                           | 显示头像图片的 `img`                                           |
| `.z-avatar__icon`                                            | 回退时显示的 `icon` 组件或内置图标。默认插槽直接渲染在根节点内 |
