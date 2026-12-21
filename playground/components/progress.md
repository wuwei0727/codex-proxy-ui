<script setup lang="ts">
import ProgressDemo from '../examples/ProgressDemo.vue'
import ProgressCircleDemo from '../examples/ProgressCircleDemo.vue'
import ProgressStatusDemo from '../examples/ProgressStatusDemo.vue'
import ProgressColorDemo from '../examples/ProgressColorDemo.vue'
</script>

# Progress 进度条

显示任务进度或资源用量。

## 基础用法

使用 `aria-label` 或 `aria-labelledby` 为每条进度命名。

拖动滑块或按方向键调整今日用量。达到 80% 时，示例将 `status` 切换为 `warning`。阈值由调用方决定，单独设置 `percentage` 不会改变状态

<DemoExample>

<ClientOnly>
  <ProgressDemo />
</ClientOnly>

<template #source>

<<< @/examples/ProgressDemo.vue

</template>

</DemoExample>

## 圆环与仪表盘

拖动滑块同时改变三种进度。圆环从顶部顺时针前进，到 100% 时示例把 `status` 切到 `success`，中心显示对勾。仪表盘在底部留出缺口，通过默认插槽展示用量，达到 80% 后改用警告色。

文件名旁的小环将 `width` 设为 18、`stroke-width` 设为 2，隐藏中间的文字。供读屏软件使用的进度值仍随 `percentage` 更新。

<DemoExample>

<ClientOnly>
  <ProgressCircleDemo />
</ClientOnly>

<template #source>

<<< @/examples/ProgressCircleDemo.vue

</template>

</DemoExample>

## 状态与文字

切换条纹流动开关，第一条进度的百分比保持不变。条内文字用 `text-inside` 和较大的 `stroke-width` 留出空间。第二条用 `format` 替换百分比，第三条用默认插槽说明失败位置

<DemoExample>

<ClientOnly>
  <ProgressStatusDemo />
</ClientOnly>

<template #source>

<<< @/examples/ProgressStatusDemo.vue

</template>

</DemoExample>

## 按区间着色

将滑块分别调到 60%、65%、90% 和 95%。用量不超过 60% 时使用成功色，超过 60% 到 90% 使用警告色，超过 90% 使用错误色。颜色取自当前主题

<DemoExample>

<ClientOnly>
  <ProgressColorDemo />
</ClientOnly>

<template #source>

<<< @/examples/ProgressColorDemo.vue

</template>

</DemoExample>

## Progress API {#api}

### 属性

| 属性             | 说明                                                              | 类型                                                                               | 默认值    |
| ---------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------- | --------- |
| `percentage`     | 百分比，小于 0 按 0 显示，大于 100 按 100 显示，非有限数按 0 显示 | `number`                                                                           | `必填`    |
| `type`           | 直线、圆环或仪表盘                                                | `'line' \| 'circle' \| 'dashboard'`                                                | `'line'`  |
| `width`          | 圆环和仪表盘的直径，单位为 px                                     | `number`                                                                           | `126`     |
| `stroke-width`   | 线宽，单位为 px                                                   | `number`                                                                           | `6`       |
| `stroke-linecap` | 端点形状                                                          | `'round' \| 'butt' \| 'square' \| 'inherit'`                                       | `'round'` |
| `status`         | 当前状态                                                          | `'success' \| 'warning' \| 'exception' \| ''`                                      | —         |
| `color`          | 进度颜色，优先于状态色                                            | `string \| { color: string, percentage: number }[] \| ((value: number) => string)` | —         |
| `show-text`      | 显示文字                                                          | `boolean`                                                                          | `true`    |
| `text-inside`    | 将文字放入进度条内                                                | `boolean`                                                                          | `false`   |
| `format`         | 自定义进度文字                                                    | `(percentage: number) => string`                                                   | —         |
| `striped`        | 显示条纹                                                          | `boolean`                                                                          | `false`   |
| `striped-flow`   | 开启条纹流动，跟随系统减少动态效果设置                            | `boolean`                                                                          | `false`   |

颜色数组按 `percentage` 从小到大匹配，每段包含上限。超过最后一段时沿用最后一段的颜色。传函数时，`color` 和 `format` 接收的都是限制在 0 到 100 的数值

在窄列中展示很小的进度时，可在直线进度条上设置 `style="--z-progress-min-width: 2px"`。最小宽度只影响非零进度的显示，读屏数值和格式化结果仍使用实际百分比。

`text-inside`、`striped`、`striped-flow` 只适用于直线。`striped-flow` 需要同时开启 `striped`。圆环和仪表盘设置状态后默认显示状态图标，可用 `format` 或默认插槽替换图标。

### 插槽

| 名称 | 说明                                                                                                                       |
| ---- | -------------------------------------------------------------------------------------------------------------------------- |
| 默认 | 接收 `{ percentage }`，优先于 `format`。`show-text` 为 `false` 时隐藏，提供 `format` 时格式化结果同时用于 `aria-valuetext` |

无自定义事件或公开方法

## CSS 类名

| 选择器                                                                   | 位置                                                          |
| ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `.z-progress`                                                            | 带有 `role="progressbar"` 的根节点                            |
| `.z-progress--line`、`.z-progress--circle`、`.z-progress--dashboard`     | 根节点的进度展示类型                                          |
| `.z-progress--success`、`.z-progress--warning`、`.z-progress--exception` | 设置对应 `status` 时的根节点                                  |
| `.z-progress.is-text-inside`                                             | 文字显示在直线进度条内时的根节点                              |
| `.z-progress__ring`                                                      | 圆环和仪表盘的 `svg`                                          |
| `.z-progress__track`、`.z-progress__fill`                                | 底轨和进度填充。直线使用 `div`，圆环和仪表盘使用 `circle`     |
| `.z-progress__text`                                                      | 进度文字、状态图标或默认插槽的容器，关闭 `show-text` 时不渲染 |
| `.z-progress__icon`                                                      | 圆环和仪表盘的内置状态图标                                    |
