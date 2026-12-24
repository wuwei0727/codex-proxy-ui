<script setup lang="ts">
import SegmentedDemo from '../examples/SegmentedDemo.vue'
import SegmentedIconDemo from '../examples/SegmentedIconDemo.vue'
</script>

# Segmented 分段选择

在一组选项间切换，常用于切换视图。

## 基础用法

用唯一的字符串 `value` 标识选项，`label` 用于显示或提供可访问名称。

默认按内容确定宽度，每项等宽。在表单网格中也会保持紧凑，需要铺满容器时显式添加 `class="w-full"`。

按 Tab 进入控件后，用左右或上下方向键循环切换。示例会跳过禁用的“待更新”，直接切到“扩展页”。Home 和 End 分别选择首个和末个可用项

容器宽度不足时可以横向滚动。选中项变化或容器缩窄后，组件会把选中项滚入可视区域

<DemoExample>

<ClientOnly>
  <SegmentedDemo />
</ClientOnly>

<template #source>

<<< @/examples/SegmentedDemo.vue

</template>

</DemoExample>

## 图标切换布局

点击图标，在网格和列表之间切换。`display="icon"` 会隐藏文字，每一项都要提供 `icon` 和可供辅助技术读取的 `label`

<DemoExample>

<ClientOnly>
  <SegmentedIconDemo />
</ClientOnly>

<template #source>

<<< @/examples/SegmentedIconDemo.vue

</template>

</DemoExample>

当绑定值没有匹配项时，控件不显示选中背景。已选项不可用时，Tab 聚焦首个可用项，绑定值保持不变。点击已选项不会再次触发 `change`

## Segmented API {#api}

### 属性

| 属性             | 说明                                       | 类型                              | 默认值      |
| ---------------- | ------------------------------------------ | --------------------------------- | ----------- |
| `validate-event` | 随控件事件触发表单校验                     | `boolean`                         | `true`      |
| `v-model`        | 当前选项值                                 | `string`                          | 必填        |
| `aria-label`     | 选项组名称，未设置时沿用 FormItem 标签     | `string`                          | —           |
| `options`        | 选项包含 label、value，可选 icon、disabled | `SegmentedOption[]`               | 必填        |
| `display`        | 显示文本或图标                             | `'label' \| 'icon'`               | `'label'`   |
| `size`           | 尺寸                                       | `'small' \| 'default' \| 'large'` | `'default'` |
| `disabled`       | 禁用整组                                   | `boolean`                         | `false`     |

### 事件

| 事件                | 参数            | 说明         |
| ------------------- | --------------- | ------------ |
| `update:modelValue` | `value: string` | 绑定值变化   |
| `change`            | `value: string` | 用户切换选项 |

### 实例

| 方法      | 说明                          |
| --------- | ----------------------------- |
| `focus()` | 聚焦当前可通过 Tab 访问的选项 |

## CSS 类名

| 选择器                                                                | 位置                       |
| --------------------------------------------------------------------- | -------------------------- |
| `.z-segmented`                                                        | 分段选择根节点             |
| `.z-segmented--small`、`.z-segmented--default`、`.z-segmented--large` | 根节点的实际尺寸           |
| `.z-segmented.is-disabled`、`.z-segmented.is-invalid`                 | 根节点的禁用、校验失败状态 |
| `.z-segmented--label`、`.z-segmented--icon`                           | 根节点的文字、纯图标模式   |
| `.z-segmented__indicator`                                             | 跟随选中项移动的指示器     |
| `.z-segmented__option`                                                | 选项按钮                   |
| `.z-segmented__option.is-checked`、`.z-segmented__option.is-disabled` | 选中、禁用的选项           |
| `.z-segmented__icon`、`.z-segmented__label`                           | 选项图标、文字             |
