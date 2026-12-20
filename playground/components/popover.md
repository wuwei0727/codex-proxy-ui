<script setup lang="ts">
import PopoverDemo from '../examples/PopoverDemo.vue'
import PopoverEditDemo from '../examples/PopoverEditDemo.vue'
</script>

# Popover 气泡

在触发元素旁展示补充内容。

## 基础用法

将触发元素放入 `reference` 插槽，通过 `trigger` 设置点击或悬停打开。浮层从触发器向外滑入。下方空间不足时，面板可翻到上方并向上滑入。只需要淡入淡出时，设置 `transition="z-fade"`。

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

| 属性                               | 说明                                                           | 类型                                                            | 默认值           |
| ---------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------- | ---------------- |
| `v-model`                          | 控制打开状态                                                   | `boolean`                                                       | `false`          |
| `placement`                        | 首选位置，空间不足时自动调整                                   | `top`、`bottom`、`left`、`right`，各方向可加 `-start` 或 `-end` | `bottom-end`     |
| `trigger`                          | 触发方式，兼容 `hover-click`                                   | `click`、`hover`、`focus`、`contextmenu` 或其数组               | `click`          |
| `offset`                           | 与锚点的距离，单位 px                                          | `number`                                                        | `6`              |
| `show-arrow`                       | 显示浮层箭头                                                   | `boolean`                                                       | `true`           |
| `hoverDelay`                       | 悬停打开延迟，单位 ms                                          | `number`                                                        | `400`            |
| `show-after`                       | 悬停打开延迟，单位 ms，优先于 `hoverDelay`                     | `number`                                                        | 无               |
| `hide-after`                       | 悬停关闭延迟，单位 ms                                          | `number`                                                        | `200`            |
| `enterable`                        | 鼠标移入浮层时保持打开，适用于悬停触发                         | `boolean`                                                       | `true`           |
| `transition`                       | Vue 过渡名称，可复用公共动画                                   | `string`                                                        | `'z-slide-fade'` |
| `disabled / animatePosition`       | 禁用触发与位置过渡                                             | `boolean`                                                       | `false`          |
| `reference-element`                | 外部锚点，默认使用触发区                                       | `HTMLElement \| null`                                           | `null`           |
| `virtual-triggering / virtual-ref` | 使用外部元素触发或通过虚拟坐标定位，见 [Tooltip](./tooltip.md) | `boolean` / `PopoverReference`                                  | `false` / —      |
| `persistent`                       | 关闭后保留内容节点                                             | `boolean`                                                       | `false`          |
| `teleported`                       | 将浮层传送到指定容器，关闭时在原位渲染                         | `boolean`                                                       | `true`           |
| `append-to`                        | 传送目标，支持 CSS 选择器或已挂载的元素                        | `string \| HTMLElement`                                         | `'body'`         |
| `z-index`                          | 固定层级，省略时从 [全局配置](./config-provider.md) 自动分配   | `number`                                                        | —                |
| `role`                             | 浮层的无障碍角色                                               | `'tooltip' \| 'dialog'`                                         | —                |
| `arrowSurfaceClass`                | 箭头表面类，可按 top、right、bottom、left 指定                 | `string \| Partial<Record<PopoverSide, string>>`                | —                |

### 事件

- `update:modelValue(value: boolean)`：打开状态变化
- `open / close`：打开、关闭开始
- `opened / closed`：入场、退场完成

### 实例

`open()`、`close()`、`focus()`、`updatePosition()`

### 插槽

| 插槽        | 说明                                                                  |
| ----------- | --------------------------------------------------------------------- |
| `reference` | 触发内容，接收 `{ open, close, toggle, id }`，id 可用于 aria-controls |
| `default`   | 浮层内容，接收 `{ open, close, toggle }`                              |

插槽中的 `open` 是当前显隐布尔值，`close` 与 `toggle` 是操作函数
