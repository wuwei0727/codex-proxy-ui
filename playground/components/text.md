<script setup lang="ts">
import TextDemo from '../examples/TextDemo.vue'
import TextTruncatedDemo from '../examples/TextTruncatedDemo.vue'
import TextClampDemo from '../examples/TextClampDemo.vue'
</script>

# Text 文本

设置文本的颜色、字号和溢出显示方式。

## 语义颜色与尺寸

通过 `tag` 保留原生标签的语义，例如用 `strong` 强调结果，用 `p` 表示段落。

不传 `type` 时沿用父元素的文字颜色。显式指定 `type="default"` 会使用次级文字颜色，适合显示总计或补充说明

<DemoExample>

<ClientOnly>
  <TextDemo />
</ClientOnly>

<template #source>

<<< @/examples/TextDemo.vue

</template>

</DemoExample>

## 单行省略

向左拖动滑块缩小容器，文件名会省略尾部，右侧的 CSV 标记保持可见。放在弹性布局中时，让容器可以收缩，并为需要保留的文字设置 `shrink-0`

<DemoExample>

<ClientOnly>
  <TextTruncatedDemo />
</ClientOnly>

<template #source>

<<< @/examples/TextTruncatedDemo.vue

</template>

</DemoExample>

## 多行省略与展开

用 `:line-clamp="2"` 限制摘要行数。点击「展开全文」移除行数限制，点击「收起」恢复。不要在需要多行显示时同时开启 `truncated`

<DemoExample>

<ClientOnly>
  <TextClampDemo />
</ClientOnly>

<template #source>

<<< @/examples/TextClampDemo.vue

</template>

</DemoExample>

## Text API {#api}

### 属性

| 属性         | 说明                                 | 类型                                                                     | 默认值       |
| ------------ | ------------------------------------ | ------------------------------------------------------------------------ | ------------ |
| `type`       | 语义颜色                             | `'default' \| 'primary' \| 'success' \| 'info' \| 'warning' \| 'danger'` | 继承文字颜色 |
| `size`       | 字号，未指定时继承表单或全局尺寸     | `'small' \| 'default' \| 'large'`                                        | `'default'`  |
| `tag`        | 根元素标签                           | `keyof HTMLElementTagNameMap`                                            | `'span'`     |
| `truncated`  | 单行截断，优先于多行设置             | `boolean`                                                                | `false`      |
| `line-clamp` | 最大行数，传入正整数或对应数字字符串 | `number \| string`                                                       | —            |

省略效果需要可用宽度受到限制。内容未溢出时不会出现省略号。多行限制直接交给 CSS 处理，组件不提供内置的展开操作

### 插槽

| 名称 | 说明     |
| ---- | -------- |
| 默认 | 文本内容 |

无自定义事件或公开方法。

## CSS 类名

| 选择器                                                                                                             | 位置                                                           |
| ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `.z-text`                                                                                                          | 由 `tag` 指定的文本根节点                                      |
| `.z-text--default`、`.z-text--primary`、`.z-text--success`、`.z-text--info`、`.z-text--warning`、`.z-text--danger` | 根节点的语义颜色，省略 `type` 时不添加这组类名                 |
| `.z-text--small`、`.z-text--large`                                                                                 | 根节点的非默认尺寸，包含继承的尺寸                             |
| `.z-text.is-truncated`、`.z-text.is-line-clamp`                                                                    | 根节点的单行省略或多行截断状态，同时设置时仅有 `.is-truncated` |
