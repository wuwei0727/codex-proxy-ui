<script setup lang="ts">
import TourDemo from '../examples/TourDemo.vue'
import TourMaskDemo from '../examples/TourMaskDemo.vue'
import TourControlledDemo from '../examples/TourControlledDemo.vue'
</script>

# Tour 漫游式引导

从 `@codex-proxy/ui/tour` 导入 `ZTour` 和 `ZTourStep`。用 `v-model` 打开引导，每个步骤介绍一个操作。适合首次使用或功能更新，也可以让用户随时重新打开

## 指向页面元素

依次定位到新建、打开和分享。示例分别使用原生元素、选择器和返回元素的函数。目标是 Vue 组件时，可将引用放在包住它的原生元素上。第二步优先出现在目标上方，空间不足会自动换边

点击「下一步」或使用左右方向键切换，观察卡片和高亮框如何移动到新目标。移动期间高亮区暂时不接受点击，避免误触途经的控件。系统开启「减少动态效果」时直接切换位置

按 Esc 退出。再次打开默认从第一步开始。完成引导和中途退出都能回到打开引导的按钮

<DemoExample wide>

<ClientOnly>
  <TourDemo />
</ClientOnly>

<template #source>

<<< @/examples/TourDemo.vue

</template>

</DemoExample>

## 遮罩与操作权限

先选择遮罩和点击设置，再开始引导。默认只允许操作高亮区域与引导卡片。将 `target-area-clickable` 设为 `false` 可演示位置并阻止误触。关闭遮罩后可以直接操作其他控件，例如切换同步设置

<DemoExample wide>

<ClientOnly>
  <TourMaskDemo />
</ClientOnly>

<template #source>

<<< @/examples/TourMaskDemo.vue

</template>

</DemoExample>

## 控制进度与自定义内容

通过 `v-model:current` 读写从 0 开始的步骤序号。第一步没有目标，卡片在视口居中。第二步指定目标和主题，使用 `header`、默认插槽与按钮的 `children` 自定义内容。指示器将序号加一后展示

点击最后一步的主按钮时，先关闭再触发 `finish`。只有完成后才需执行的操作应放在 `finish` 回调中

<DemoExample wide>

<ClientOnly>
  <TourControlledDemo />
</ClientOnly>

<template #source>

<<< @/examples/TourControlledDemo.vue

</template>

</DemoExample>

## Tour API {#api}

### 属性

| 属性                        | 说明                                                                     | 类型                              | 默认值                     |
| --------------------------- | ------------------------------------------------------------------------ | --------------------------------- | -------------------------- |
| `model-value / v-model`     | 是否显示引导                                                             | `boolean`                         | `false`                    |
| `current / v-model:current` | 当前步骤，从 0 开始。单向传值时需由调用方写回                            | `number`                          | 内部值 `0`                 |
| `append-to`                 | 浮层挂载位置                                                             | `string / HTMLElement`            | `body`                     |
| `placement`                 | 卡片相对目标的位置                                                       | `PopoverPlacement`                | `bottom`                   |
| `show-arrow`                | 显示指向目标的箭头，居中时自动隐藏                                       | `boolean`                         | `true`                     |
| `content-style`             | 卡片样式，例如宽度                                                       | `CSSProperties`                   | —                          |
| `type`                      | 卡片配色                                                                 | `default / primary`               | `default`                  |
| `mask`                      | 显示遮罩，也可以传入含 `color` 和 `style` 的对象                         | `TourMask`                        | `true`                     |
| `gap`                       | 高亮区外扩距离与圆角，单位 px，`offset` 可为数字或水平、垂直值组成的数组 | `TourGap`                         | `{ offset: 6, radius: 2 }` |
| `target-area-clickable`     | 有遮罩时允许点击目标                                                     | `boolean`                         | `true`                     |
| `scroll-into-view-options`  | 目标超出视口时传给原生 `scrollIntoView` 的参数                           | `boolean / ScrollIntoViewOptions` | `{ block: 'center' }`      |
| `show-close`                | 显示关闭按钮                                                             | `boolean`                         | `true`                     |
| `close-icon`                | 关闭图标                                                                 | `string / Component`              | 内置关闭图标               |
| `close-on-press-escape`     | 按 Esc 退出                                                              | `boolean`                         | `true`                     |
| `z-index`                   | 指定浮层层级                                                             | `number`                          | 从全局层级递增             |

`placement` 可选 `top`、`right`、`bottom`、`left`，每个方向可追加 `-start` 或 `-end`。例如 `bottom-start` 优先沿目标左侧对齐

### 事件

| 名称                | 触发时机                             | 参数            |
| ------------------- | ------------------------------------ | --------------- |
| `update:modelValue` | 请求关闭                             | `false`         |
| `update:current`    | 请求切换步骤，关闭后请求重置到第一步 | `index: number` |
| `change`            | 打开时当前步骤实际改变               | `index: number` |
| `close`             | 关闭按钮、Esc 或完成引导             | `index: number` |
| `finish`            | 确认最后一步                         | —               |

### 插槽

| 名称         | 说明                                         | 参数                                 |
| ------------ | -------------------------------------------- | ------------------------------------ |
| `default`    | 按声明顺序排列的 `ZTourStep`，支持条件与循环 | —                                    |
| `indicators` | 替换步骤指示器                               | `{ current: number, total: number }` |

## TourStep API {#tourstep-api}

### 属性

| 属性                       | 说明                                                         | 类型                                                        | 默认值 |
| -------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------- | ------ |
| `target`                   | 原生元素、CSS 选择器或取元素的函数，未指定或找不到目标时居中 | `HTMLElement / string / (() => HTMLElement \| null) / null` | —      |
| `title`                    | 步骤标题                                                     | `string`                                                    | —      |
| `description`              | 步骤说明                                                     | `string`                                                    | —      |
| `placement`                | 当前步骤的位置                                               | `PopoverPlacement`                                          | 继承   |
| `show-arrow`               | 显示箭头                                                     | `boolean`                                                   | 继承   |
| `content-style`            | 当前卡片的样式                                               | `CSSProperties`                                             | 继承   |
| `type`                     | 卡片配色                                                     | `default / primary`                                         | 继承   |
| `mask`                     | 遮罩开关或样式                                               | `TourMask`                                                  | 继承   |
| `scroll-into-view-options` | 滚动参数                                                     | `boolean / ScrollIntoViewOptions`                           | 继承   |
| `show-close`               | 显示关闭按钮                                                 | `boolean`                                                   | 继承   |
| `close-icon`               | 关闭图标                                                     | `string / Component`                                        | 继承   |
| `prev-button-props`        | 上一步按钮属性，首步隐藏此按钮                               | `TourBtnProps`                                              | —      |
| `next-button-props`        | 下一步或完成按钮属性                                         | `TourBtnProps`                                              | —      |

标为「继承」的属性省略时使用外层 `ZTour` 的配置。按钮配置支持 [ZButton 属性](./button.md)，可用 `children` 传入文本或 VNode，`onClick` 在切换或完成后执行。需要阻止前进时使用 `disabled` 或 `loading`

### 插槽与事件

| 名称      | 类型 | 说明                                                               |
| --------- | ---- | ------------------------------------------------------------------ |
| `header`  | 插槽 | 替换标题                                                           |
| `default` | 插槽 | 替换说明                                                           |
| `close`   | 事件 | 通过关闭按钮或完成操作退出当前步骤，无参数。Esc 只触发外层关闭事件 |

两个组件均无额外公开实例方法

## CSS 类名

引导层挂载到 `append-to` 指定的容器，默认在 `body` 下。`ZTour` 的 `class` 作用于整个引导层，`ZTourStep` 的 `class` 只作用于当前步骤的内容区

| 选择器                                                               | 作用位置                                                   |
| -------------------------------------------------------------------- | ---------------------------------------------------------- |
| `.z-tour`                                                            | 引导层根节点                                               |
| `.z-tour--default`、`.z-tour--primary`                               | 根节点上的实际类型，步骤设置优先                           |
| `.z-tour__mask`、`.z-tour__panel`、`.z-tour__arrow`                  | 遮罩、引导面板和指向目标的箭头                             |
| `.z-tour__content`、`.z-tour-step`                                   | 面板内的滚动内容区，当前步骤挂载后同时带有这两个类名       |
| `.z-tour-step__header`、`.z-tour-step__title`、`.z-tour-step__close` | 步骤头部、标题容器和关闭按钮                               |
| `.z-tour-step__description`                                          | 步骤说明或默认插槽容器                                     |
| `.z-tour__footer`、`.z-tour__indicators`、`.z-tour__actions`         | 页脚、指示器容器和按钮区                                   |
| `.z-tour__indicator`、`.z-tour__indicator.is-active`                 | 内置指示点和其中的当前项                                   |
| `.z-tour__prev`、`.z-tour__next`                                     | 上一步和下一步按钮，最后一步的完成按钮沿用 `.z-tour__next` |
