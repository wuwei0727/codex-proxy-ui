<script setup lang="ts">
import PopoverDemo from '../examples/PopoverDemo.vue'
import PopoverEditDemo from '../examples/PopoverEditDemo.vue'
</script>

# Popover 气泡

在触发元素旁展示补充内容或操作。

## 基础用法

将触发元素放入 `reference` 插槽。默认点击打开，使用 `:trigger="['hover', 'click']"` 可同时支持悬停和点击。浮层从触发器向外滑入。下方空间不足时，面板可翻到上方并向上滑入。只需要淡入淡出时，设置 `transition="z-fade"`。

`role="tooltip"` 的名称提示在触发器所在容器滚动时关闭，同时取消待显示的提示

<DemoExample>

<ClientOnly>
  <PopoverDemo />
</ClientOnly>

<template #source>

<<< @/examples/PopoverDemo.vue

</template>

</DemoExample>

## 在浮层里修改设置

点击「订阅设置」，切换开关后先点「取消」，再打开对比原值。浮层每次打开都从已保存的配置创建草稿，只有点击「应用」才会同步到外部。

默认插槽提供的 `close()` 可用于取消操作。如果在弹窗中打开浮层，按一次 Esc 先关闭浮层。只有一行说明时可改用 [Tooltip](./tooltip.md)。

<DemoExample>

<ClientOnly>
  <PopoverEditDemo />
</ClientOnly>

<template #source>

<<< @/examples/PopoverEditDemo.vue

</template>

</DemoExample>

## Popover API {#api}

### 属性

| 属性                               | 说明                                                           | 类型                                                            | 默认值                 |
| ---------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------- | ---------------------- |
| `v-model`                          | 控制打开状态                                                   | `boolean`                                                       | `false`                |
| `popper-style`                     | 浮层容器的内联样式                                             | `StyleValue`                                                    | —                      |
| `fallback-placements`              | 首选位置空间不足时按顺序尝试的候选位置                         | `PopoverPlacement[]`                                            | 自动选择对侧和相邻位置 |
| `placement`                        | 首选位置，空间不足时自动调整                                   | `top`、`bottom`、`left`、`right`，各方向可加 `-start` 或 `-end` | `bottom-end`           |
| `trigger`                          | 触发方式，可组合使用                                           | `click`、`hover`、`focus`、`contextmenu` 或其数组               | `click`                |
| `offset`                           | 与锚点的距离，单位 px                                          | `number`                                                        | `6`                    |
| `show-arrow`                       | 显示浮层箭头                                                   | `boolean`                                                       | `true`                 |
| `show-after`                       | 悬停或聚焦后打开的延迟，单位 ms。点击时立即打开                | `number`                                                        | `400`                  |
| `hide-after`                       | 悬停关闭延迟，单位 ms                                          | `number`                                                        | `200`                  |
| `enterable`                        | 鼠标移入浮层时保持打开，适用于悬停触发                         | `boolean`                                                       | `true`                 |
| `transition`                       | Vue 过渡名称，可复用公共动画                                   | `string`                                                        | `'z-slide-fade'`       |
| `disabled / animatePosition`       | 禁用触发与位置过渡                                             | `boolean`                                                       | `false`                |
| `reference-element`                | 外部锚点，默认使用触发区                                       | `HTMLElement \| null`                                           | `null`                 |
| `virtual-triggering / virtual-ref` | 使用外部元素触发或通过虚拟坐标定位，见 [Tooltip](./tooltip.md) | `boolean` / `PopoverReference`                                  | `false` / —            |
| `persistent`                       | 关闭后保留内容节点                                             | `boolean`                                                       | `false`                |
| `teleported`                       | 将浮层传送到指定容器，关闭时在原位渲染                         | `boolean`                                                       | `true`                 |
| `popper-class`                     | 添加到浮层面板的类名                                           | `string \| object \| array \| boolean`                          | —                      |
| `append-to`                        | 传送目标，支持 CSS 选择器或已挂载的元素                        | `string \| HTMLElement`                                         | `'body'`               |
| `z-index`                          | 固定层级，省略时从 [全局配置](./config-provider.md) 自动分配   | `number`                                                        | —                      |
| `role`                             | 浮层的无障碍角色                                               | `'tooltip' \| 'dialog'`                                         | —                      |
| `arrowSurfaceClass`                | 箭头表面类，可按 top、right、bottom、left 指定                 | `string \| Partial<Record<PopoverSide, string>>`                | —                      |

### 事件

| 事件                | 参数             | 说明             |
| ------------------- | ---------------- | ---------------- |
| `update:modelValue` | `value: boolean` | 请求更新显隐状态 |
| `open / close`      | 无               | 开始打开或关闭   |
| `opened / closed`   | 无               | 完成入场或退场   |

### 插槽

| 名称        | 说明                                                                  |
| ----------- | --------------------------------------------------------------------- |
| `reference` | 触发内容，接收 `{ open, close, toggle, id }`，id 可用于 aria-controls |
| 默认        | 浮层内容，接收 `{ open, close, toggle }`                              |

插槽中的 `open` 是当前显隐布尔值，`close` 与 `toggle` 是操作函数

### 实例

| 方法               | 说明             |
| ------------------ | ---------------- |
| `open()`           | 打开浮层         |
| `close()`          | 关闭浮层         |
| `focus()`          | 聚焦触发元素     |
| `updatePosition()` | 重新计算浮层位置 |

## CSS 类名

默认将面板传送到 `body`，可以直接用 `.z-popover__panel` 定位。虚拟触发时根节点保留 `display: contents`，外部锚点的类名保持不变

| 选择器                      | 位置                                            |
| --------------------------- | ----------------------------------------------- |
| `.z-popover`                | 触发区根节点，合并传入的 `class`                |
| `.z-popover__panel`         | 承载默认插槽的浮层面板                          |
| `.z-popover__panel.is-open` | 展开的面板。关闭后保留的节点会移除 `is-open`    |
| `.z-popover__arrow`         | 浮层箭头，合并 `arrow-surface-class` 指定的类名 |
