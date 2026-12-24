<script setup lang="ts">
import SpaceDemo from '../examples/SpaceDemo.vue'
import SpaceFillDemo from '../examples/SpaceFillDemo.vue'
import SpaceSpacerDemo from '../examples/SpaceSpacerDemo.vue'
</script>

# Space 间距

统一设置相邻元素的间距和对齐方式。

## 方向与间距

切换到纵向排列后，`alignment="flex-start"` 让宽度不同的子项靠左对齐。`size` 数组的顺序始终是水平、垂直，示例的列间距为 16 px，行间距为 8 px

<DemoExample>

<ClientOnly>
  <SpaceDemo />
</ClientOnly>

<template #source>

<<< @/examples/SpaceDemo.vue

</template>

</DemoExample>

## 自动换行与填充

把最小宽度从 40% 调到 50%，观察每行能容纳几项。两项各占 50% 再加上间距就会换行。`wrap` 只允许换行，`fill` 还会把每行的剩余空间分给该行子项

<DemoExample>

<ClientOnly>
  <SpaceFillDemo />
</ClientOnly>

<template #source>

<<< @/examples/SpaceFillDemo.vue

</template>

</DemoExample>

## 在相邻项之间插入内容

关闭「显示分组」，中间一项和多余的分隔符一起消失。`spacer` 只插在实际渲染的相邻项之间

<DemoExample>

<ClientOnly>
  <SpaceSpacerDemo />
</ClientOnly>

<template #source>

<<< @/examples/SpaceSpacerDemo.vue

</template>

</DemoExample>

## Space API {#api}

`ZSpace` 的按需导入路径为 `@codex-proxy/ui/space`。

### 属性

| 属性            | 说明                                                               | 类型                                                   | 默认值         |
| --------------- | ------------------------------------------------------------------ | ------------------------------------------------------ | -------------- |
| `direction`     | 排列方向                                                           | `'horizontal'` / `'vertical'`                          | `'horizontal'` |
| `alignment`     | 交叉轴对齐方式                                                     | CSS `align-items`                                      | `'center'`     |
| `size`          | `small`、`default`、`large` 对应 8、12、16 px，数组为 [水平, 垂直] | `ComponentSize` / `''` / `number` / `[number, number]` | `'small'`      |
| `wrap`          | 空间不足时换行                                                     | `boolean`                                              | `false`        |
| `fill`          | 允许换行并填充可用空间                                             | `boolean`                                              | `false`        |
| `fill-ratio`    | 填充模式的子项最小宽度百分比                                       | `number`                                               | `100`          |
| `spacer`        | 相邻项之间的分隔内容                                               | `string` / `number` / `VNode`                          | —              |
| `prefix-cls`    | 子项类名前缀，类名为前缀加 `__item`                                | `string`                                               | `'z-space'`    |
| `class / style` | 容器类名与样式                                                     | Vue 类名与样式绑定                                     | —              |

`size` 设为空字符串时使用 `small`。`fill-ratio` 只在 `fill` 开启时生效，数值表示百分比，不会自动扣除间距。`spacer` 也会参与间距和填充分配

### 插槽

| 名称 | 说明                                                                                             |
| ---- | ------------------------------------------------------------------------------------------------ |
| 默认 | 放置子项。循环渲染的每个节点独立占位，`v-if` 移除的节点不产生间距。`v-show` 仍保留节点和外层容器 |

## CSS 类名

| 选择器                                                   | 位置                                                                  |
| -------------------------------------------------------- | --------------------------------------------------------------------- |
| `.z-space`、`.z-space--horizontal`、`.z-space--vertical` | 容器及其排列方向                                                      |
| `.z-space__item`                                         | 每个可见子项的容器。指定 `prefix-cls="custom"` 后改用 `.custom__item` |
| `.z-space__spacer`                                       | 相邻子项之间的分隔内容                                                |
