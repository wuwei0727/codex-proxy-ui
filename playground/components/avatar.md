<script setup lang="ts">
import AvatarDemo from '../examples/AvatarDemo.vue'
</script>

# Avatar 头像

使用图片、图标或文字展示用户和团队。

## 形状与尺寸

切换 `shape` 改变形状。`size` 支持组件尺寸和像素值。图片加载失败时显示默认插槽。

<DemoExample>

<ClientOnly>
  <AvatarDemo />
</ClientOnly>

<template #source>

<<< @/examples/AvatarDemo.vue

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

### 事件

`error(event: Event)` 在图片加载失败时触发。更换图片地址或候选图片集后会重新加载。

### 插槽

`default` 自定义回退内容，优先于 `icon`。
