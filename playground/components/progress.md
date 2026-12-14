<script setup lang="ts">
import ProgressDemo from '../examples/ProgressDemo.vue'
import ProgressStatusDemo from '../examples/ProgressStatusDemo.vue'
</script>

# Progress 进度条

用条形进度展示任务进度或用量占比。

## 基础用法

拖动滑块调整 `percentage`，当用量达到 80% 时显示警告色。

<DemoExample>

<ClientOnly>
  <ProgressDemo />
</ClientOnly>

<template #source>

<<< @/examples/ProgressDemo.vue

</template>

</DemoExample>

## 状态与文字

通过 `format` 或默认插槽设置文字。使用 `text-inside` 时，增加 `stroke-width` 为文字留出空间。

<DemoExample>

<ClientOnly>
  <ProgressStatusDemo />
</ClientOnly>

<template #source>

<<< @/examples/ProgressStatusDemo.vue

</template>

</DemoExample>

## Progress API {#api}

### 属性

| 属性             | 说明                                   | 类型                                                                               | 默认值    |
| ---------------- | -------------------------------------- | ---------------------------------------------------------------------------------- | --------- |
| `percentage`     | 百分比，显示范围为 0 到 100            | `number`                                                                           | `必填`    |
| `stroke-width`   | 线宽，单位为 px                        | `number`                                                                           | `6`       |
| `stroke-linecap` | 端点形状                               | `'round' \| 'butt' \| 'square' \| 'inherit'`                                       | `'round'` |
| `status`         | 当前状态                               | `'success' \| 'warning' \| 'exception'`                                            | —         |
| `color`          | 进度颜色，优先于状态色                 | `string \| { color: string, percentage: number }[] \| ((value: number) => string)` | —         |
| `show-text`      | 显示文字                               | `boolean`                                                                          | `true`    |
| `text-inside`    | 将文字放入进度条内                     | `boolean`                                                                          | `false`   |
| `format`         | 自定义进度文字                         | `(percentage: number) => string`                                                   | —         |
| `striped`        | 显示条纹                               | `boolean`                                                                          | `false`   |
| `striped-flow`   | 开启条纹流动，跟随系统减少动态效果设置 | `boolean`                                                                          | `false`   |

颜色数组中的 `percentage` 表示该段的上限。超过最后一段时沿用最后一段的颜色。

### 插槽

`default` 接收 `{ percentage }`，替换进度文字。通过 `aria-label` 或 `aria-labelledby` 为进度条命名。
