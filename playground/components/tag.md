<script setup lang="ts">
import TagDemo from '../examples/TagDemo.vue'
import TagEffectDemo from '../examples/TagEffectDemo.vue'
import TagCloseDemo from '../examples/TagCloseDemo.vue'
</script>

# Tag 标签

标记对象的分类或状态。

## 基础用法

将状态名称写在标签内，便于通过文字区分状态。

默认插槽提供文字，`type` 选择语义颜色。相同状态在列表和详情页保持一致，例如都用 `danger` 表示失败

<DemoExample>

<ClientOnly>
  <TagDemo />
</ClientOnly>

<template #source>

<<< @/examples/TagDemo.vue

</template>

</DemoExample>

## 尺寸与外观

前三个标签依次使用 `small`、`default` 和 `large`。切换背景和圆角观察差异。末尾的 `plain` 标签始终使用透明背景，适合放置次要信息

<DemoExample>

<ClientOnly>
  <TagEffectDemo />
</ClientOnly>

<template #source>

<<< @/examples/TagEffectDemo.vue

</template>

</DemoExample>

## 可移除标签

点击关闭图标或聚焦后按回车移除分组，点击「恢复全部」还原。默认分组设置了 `disabled`，仍显示关闭图标，但不能移除。`closable` 只负责显示按钮，列表由调用方更新

<DemoExample>

<ClientOnly>
  <TagCloseDemo />
</ClientOnly>

<template #source>

<<< @/examples/TagCloseDemo.vue

</template>

</DemoExample>

## Tag API {#api}

### 属性

| 属性                          | 说明                                     | 类型                                                                     | 默认值      |
| ----------------------------- | ---------------------------------------- | ------------------------------------------------------------------------ | ----------- |
| `type`                        | 状态样式                                 | `'default' \| 'primary' \| 'success' \| 'info' \| 'warning' \| 'danger'` | `'default'` |
| `size`                        | 尺寸                                     | `'small' \| 'default' \| 'large'`                                        | `'default'` |
| `round / closable / disabled` | 圆角、关闭按钮与禁用状态                 | `boolean`                                                                | `false`     |
| `close-label`                 | 关闭按钮名称，默认由“移除”和标签内容组合 | `string`                                                                 | —           |
| `effect`                      | 标签外观                                 | `'light' \| 'dark' \| 'plain'`                                           | `'light'`   |
| `color`                       | 自定义背景色                             | `string`                                                                 | —           |
| `hit`                         | 强调轮廓                                 | `boolean`                                                                | `false`     |

未指定 `size` 时继承表单或全局尺寸。`color` 会覆盖 `effect` 的背景色。禁用状态使用统一配色，并忽略 `color` 和 `hit`

### 事件

| 事件    | 参数                | 说明                                                            |
| ------- | ------------------- | --------------------------------------------------------------- |
| `close` | `event: MouseEvent` | 点击关闭按钮时传入 `MouseEvent`，阻止点击冒泡，由调用方移除标签 |

### 插槽

| 名称 | 说明     |
| ---- | -------- |
| 默认 | 标签内容 |

## CSS 类名

| 选择器                                                                                                       | 位置                               |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| `.z-tag`                                                                                                     | 标签根节点                         |
| `.z-tag--default`、`.z-tag--primary`、`.z-tag--success`、`.z-tag--info`、`.z-tag--warning`、`.z-tag--danger` | 根节点的标签类型                   |
| `.z-tag--small`、`.z-tag--large`                                                                             | 根节点的非默认尺寸，包含继承的尺寸 |
| `.z-tag--light`、`.z-tag--dark`、`.z-tag--plain`                                                             | 根节点的外观                       |
| `.z-tag.is-round`、`.z-tag.is-closable`、`.z-tag.is-disabled`                                                | 根节点的圆角、可关闭和禁用状态     |
| `.z-tag.is-hit`                                                                                              | 显示强调轮廓时的根节点，禁用时移除 |
| `.z-tag__content`、`.z-tag__close`                                                                           | 默认插槽容器和可选的关闭按钮       |
