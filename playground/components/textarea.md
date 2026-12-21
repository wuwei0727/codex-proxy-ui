<script setup lang="ts">
import TextareaDemo from '../examples/TextareaDemo.vue'
import TextareaAutosizeDemo from '../examples/TextareaAutosizeDemo.vue'
import TextareaSummaryDemo from '../examples/TextareaSummaryDemo.vue'
</script>

# Textarea 文本域

输入和编辑多行文本。

## 基础用法

用 `v-model` 绑定含换行符的字符串。

用 `rows` 设置初始高度。示例从三行开始，拖动右下角可改变高度。`maxlength` 限制输入长度，配合 `show-word-limit` 在右下方显示计数

<DemoExample>

<ClientOnly>
  <TextareaDemo />
</ClientOnly>

<template #source>

<<< @/examples/TextareaDemo.vue

</template>

</DemoExample>

## 自适应高度

逐行追加交接事项，文本域从两行逐渐增至五行。超过 `maxRows` 后可在框内滚动，删减内容后高度自动缩小

开启 `autosize` 会关闭手动拖动。未指定 `minRows` 时使用 `rows` 作为最小行数。容器宽度变化引起的自动换行也会重新计算高度

<DemoExample>

<ClientOnly>
  <TextareaAutosizeDemo />
</ClientOnly>

<template #source>

<<< @/examples/TextareaAutosizeDemo.vue

</template>

</DemoExample>

## 只读预览与全选

修改标题会更新下方的报告。原生 `readonly` 允许聚焦和复制，但禁止直接修改预览。点击“全选报告内容”调用实例的 `select()`，再按系统复制快捷键即可复制

<DemoExample>

<ClientOnly>
  <TextareaSummaryDemo />
</ClientOnly>

<template #source>

<<< @/examples/TextareaSummaryDemo.vue

</template>

</DemoExample>

## Textarea API {#api}

### 属性

| 属性              | 说明                             | 类型                                                | 默认值       |
| ----------------- | -------------------------------- | --------------------------------------------------- | ------------ |
| `validate-event`  | 随控件事件触发表单校验           | `boolean`                                           | `true`       |
| `v-model`         | 字符串值                         | `string`                                            | `''`         |
| `maxlength`       | 原生输入长度上限                 | `number \| string`                                  | —            |
| `show-word-limit` | 配合 maxlength 显示已用长度      | `boolean`                                           | `false`      |
| `placeholder`     | 占位文字                         | `string`                                            | `''`         |
| `size`            | 组件尺寸                         | `'small' \| 'default' \| 'large'`                   | `'default'`  |
| `rows`            | 初始行数和 autosize 默认最小行数 | `number`                                            | `5`          |
| `autosize`        | 随内容与宽度调整高度             | `boolean \| { minRows?: number, maxRows?: number }` | `false`      |
| `resize`          | 拖动方向，autosize 时关闭拖动    | `'none' \| 'both' \| 'horizontal' \| 'vertical'`    | `'vertical'` |
| `disabled`        | 禁用输入                         | `boolean`                                           | `false`      |
| `input-style`     | 原生文本域的内联样式             | `StyleValue`                                        | —            |

原生属性与 ARIA 属性传给 textarea，外层接收 class、style。自动填充默认关闭，可用 `autocomplete` 显式开启。输入法组合完成后更新模型

### 事件

| 事件                | 参数                | 说明                     |
| ------------------- | ------------------- | ------------------------ |
| `update:modelValue` | `value: string`     | 请求更新绑定值           |
| `input`             | `value: string`     | 有效输入或清空           |
| `change`            | `value: string`     | 触发原生 `change` 或清空 |
| `focus / blur`      | `event: FocusEvent` | 控件获得或失去焦点       |

### 实例

| 方法               | 说明               |
| ------------------ | ------------------ |
| `focus()`          | 聚焦控件           |
| `blur()`           | 移出焦点           |
| `select()`         | 选中全部文本       |
| `clear()`          | 清空内容           |
| `resizeTextarea()` | 重新测量自适应高度 |

| 属性          | 说明                   |
| ------------- | ---------------------- |
| `isComposing` | 是否处于输入法组合状态 |
| `textarea`    | 原生文本域             |

## CSS 类名

| 选择器                                                             | 位置                       |
| ------------------------------------------------------------------ | -------------------------- |
| `.z-textarea`                                                      | 文本域根节点               |
| `.z-textarea--small`、`.z-textarea--default`、`.z-textarea--large` | 根节点的实际尺寸           |
| `.z-textarea.is-disabled`、`.z-textarea.is-invalid`                | 根节点的禁用、校验失败状态 |
| `.z-textarea.is-readonly`                                          | 根节点的只读状态           |
| `.z-textarea__field`                                               | 原生 `textarea`            |
| `.z-textarea__count`                                               | 字数统计                   |
