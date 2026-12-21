<script setup lang="ts">
import TooltipDemo from '../examples/TooltipDemo.vue'
import TooltipVirtualDemo from '../examples/TooltipVirtualDemo.vue'
import TooltipPlacementDemo from '../examples/TooltipPlacementDemo.vue'
</script>

# Tooltip 文字提示

在触发元素旁显示简短的文字说明。

## 悬停、聚焦和轻点

多段说明、链接和交互控件使用 [Popover](./popover.md)。

默认支持鼠标悬停、键盘聚焦和触屏轻点。按 Esc、轻点其他位置或滚动触发器所在容器可关闭提示。触发器应有可访问名称，展开时组件将提示 ID 追加到控件的 `aria-describedby`，关闭时保留原有描述

<DemoExample>

<ClientOnly>
  <TooltipDemo />
</ClientOnly>

<template #source>

<<< @/examples/TooltipDemo.vue

</template>

</DemoExample>

## 位置、翻转和主题

将指针移到四个方向的按钮上，或用 Tab 依次聚焦。默认的 `light` 使用当前主题的浮层背景和文字颜色，切换站点深浅色时会一起变化。开启「使用深色提示」可对比显式 `effect="dark"` 的效果。

`placement` 表示首选位置。滚动页面使按钮靠近视口边缘，再试一次。空间不足时浮层会调整位置，默认的 `z-slide-fade` 从触发器向实际显示的一侧滑入。

<DemoExample>

<ClientOnly>
  <TooltipPlacementDemo />
</ClientOnly>

<template #source>

<<< @/examples/TooltipPlacementDemo.vue

</template>

</DemoExample>

## 外部锚点和受控显示

`virtual-triggering` 使用外部元素作为触发器，省略默认插槽。多个控件共用一个提示时，绑定 `v-model:visible` 并设置 `:trigger="[]"`，由调用方选择锚点并打开，组件仍可请求关闭。仅传 `:visible` 时，打开和关闭都由调用方负责

<DemoExample>

<ClientOnly>
  <TooltipVirtualDemo />
</ClientOnly>

<template #source>

<<< @/examples/TooltipVirtualDemo.vue

</template>

</DemoExample>

需要按坐标定位时，传入实现 `getBoundingClientRect(): DOMRect` 的对象并控制显隐。坐标变化后调用 `updatePopper()` 重新测量。没有锚点时不会显示

## Tooltip API {#api}

### 属性

| 属性                               | 说明                                              | 类型                                         | 默认值              |
| ---------------------------------- | ------------------------------------------------- | -------------------------------------------- | ------------------- |
| `content`                          | 提示内容，`content` 插槽优先                      | `string`                                     | —                   |
| `visible / v-model:visible`        | 单向控制或双向绑定显隐，不传时组件管理            | `boolean \| null`                            | `null`              |
| `virtual-triggering / virtual-ref` | 启用外部触发，指定元素或虚拟坐标                  | `boolean`、`PopoverReference \| null`        | `false` / —         |
| `placement / offset`               | 方向和偏移量，沿用 [Popover](./popover.md)        | `PopoverPlacement`、`number`                 | `bottom` / `12`     |
| `trigger`                          | `hover`、`focus`、`click`、`contextmenu` 或其数组 | `PopoverTrigger`                             | `hover`             |
| `effect`                           | `light` 或 `dark`                                 | `'light' \| 'dark'`                          | `light`             |
| `show-after / hide-after`          | 悬停打开和移出关闭的延迟，单位毫秒                | `number`                                     | `0` / `200`         |
| `auto-close`                       | 显示后自动关闭的毫秒数，0 表示不自动关闭          | `number`                                     | `0`                 |
| `disabled`                         | 禁止显示                                          | `boolean`                                    | `false`             |
| `show-arrow / enterable`           | 显示箭头、允许鼠标移入提示                        | `boolean`                                    | `true`              |
| `teleported / append-to / z-index` | 传送浮层、目标元素或选择器、层级                  | `boolean`、`string \| HTMLElement`、`number` | `true` / `body` / — |
| `persistent`                       | 关闭后保留内容节点                                | `boolean`                                    | `false`             |
| `transition`                       | Vue 过渡名称                                      | `string`                                     | `z-slide-fade`      |
| `popper-class / popper-style`      | 提示内容的样式类和内联样式                        | `string`、`string \| CSSProperties`          | —                   |
| `role / aria-label`                | 浮层的无障碍角色与名称                            | `'tooltip' \| 'dialog'`、`string`            | `tooltip` / —       |

### 事件

| 事件                        | 参数               | 说明             |
| --------------------------- | ------------------ | ---------------- |
| `update:visible`            | `visible: boolean` | 请求更新显隐状态 |
| `before-show / before-hide` | 无                 | 开始显示或隐藏   |
| `show / hide`               | 无                 | 完成显示或隐藏   |

### 插槽

| 名称      | 说明                                         |
| --------- | -------------------------------------------- |
| 默认      | 触发元素，接收 `{ open, close, toggle, id }` |
| `content` | 提示内容，优先于 `content` 属性              |

### 实例

| 方法             | 说明             |
| ---------------- | ---------------- |
| `show()`         | 显示提示         |
| `hide()`         | 隐藏提示         |
| `updatePopper()` | 重新计算浮层位置 |

| 属性        | 说明     |
| ----------- | -------- |
| `popperRef` | 浮层实例 |

## CSS 类名

提示内容默认挂载到 `body`。需要单独调整某条提示时，用 `popper-class` 标记内容区。虚拟触发不会向外部锚点添加类名

| 选择器                                                    | 位置                             |
| --------------------------------------------------------- | -------------------------------- |
| `.z-tooltip`                                              | 触发区根节点，合并传入的 `class` |
| `.z-tooltip.is-open`、`.z-tooltip.is-disabled`            | 展开、禁用时的根节点             |
| `.z-tooltip__content`                                     | 提示内容区，合并 `popper-class`  |
| `.z-tooltip__content--light`、`.z-tooltip__content--dark` | 内容区上的 `effect` 主题         |
| `.z-popover__panel`、`.z-popover__arrow`                  | 提示所在的浮层面板和箭头         |
