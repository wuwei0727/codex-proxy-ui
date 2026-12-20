<script setup lang="ts">
import MarkdownDemo from '../examples/MarkdownDemo.vue'
import MarkdownEditDemo from '../examples/MarkdownEditDemo.vue'
import MarkdownAlertsDemo from '../examples/MarkdownAlertsDemo.vue'
</script>

# Markdown 内容

用 `ZMarkdown` 展示说明文档、操作步骤和代码片段。将完整的 Markdown 字符串传入 `source`，组件会随内容更新重新渲染

## 基础用法

点击代码块右上角的复制按钮，只会复制代码正文，不包含语言标记和围栏。按钮短暂显示复制结果，多个代码块各自反馈

<DemoExample wide>

<ClientOnly>
  <MarkdownDemo />
</ClientOnly>

<template #source>

<<< @/examples/MarkdownDemo.vue

</template>

</DemoExample>

## 编辑与预览

修改标题、加粗文字或添加列表项，观察下方预览。清空输入框后，示例用一行提示替代空白内容，点击「恢复示例」可重新编辑

<DemoExample wide>

<ClientOnly>
  <MarkdownEditDemo />
</ClientOnly>

<template #source>

<<< @/examples/MarkdownEditDemo.vue

</template>

</DemoExample>

## 提示块

把 `[!NOTE]` 等类型标记单独写在引用块的第一行，后续行继续以 `>` 开头。不同提示块之间留一个空行。以下五种类型各有对应的图标、标题和主题色

<DemoExample wide>

<ClientOnly>
  <MarkdownAlertsDemo />
</ClientOnly>

<template #source>

<<< @/examples/MarkdownAlertsDemo.vue

</template>

</DemoExample>

## Markdown API {#api}

### 属性

| 属性     | 说明                          | 类型             | 默认值 |
| -------- | ----------------------------- | ---------------- | ------ |
| `source` | Markdown 文本，空值显示空内容 | `string \| null` | —      |

正文在挂载后渲染到 Shadow DOM，外层页面的正文选择器不会直接命中内部段落。组件按 GFM 解析表格和列表，普通段落内的单个换行不会自动变成换行标签

### 事件、插槽与实例

无自定义事件、插槽或公开方法

## CSS 类名

页面样式用 `.z-markdown::part(body)` 调整正文容器，用 `.z-markdown::part(code-block)` 调整代码块容器。复制按钮位于普通 DOM 中，可直接使用 `.z-markdown__copy`

| 选择器                                                       | 作用位置                                       |
| ------------------------------------------------------------ | ---------------------------------------------- |
| `.z-markdown`                                                | 根节点，也是正文的 Shadow DOM 宿主             |
| `.z-markdown__body`                                          | Shadow DOM 内的正文容器                        |
| `.z-markdown__code-block`                                    | Shadow DOM 内含复制按钮插槽的代码块容器        |
| `.z-markdown__copy`                                          | 挂在根节点下、通过插槽显示在代码块旁的复制按钮 |
| `.z-markdown__copy.is-copied`、`.z-markdown__copy.is-failed` | 复制成功或失败时的按钮                         |
