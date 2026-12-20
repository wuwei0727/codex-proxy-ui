<script setup lang="ts">
import PageHeaderDemo from '../examples/PageHeaderDemo.vue'
import PageHeaderStatusDemo from '../examples/PageHeaderStatusDemo.vue'
</script>

# PageHeader 页头

用 `ZPageHeader` 展示页面标题、当前范围和整页操作。只影响单个列表或卡片的操作放在相应内容旁

## 切换统计范围

点击「只看失败」切换统计口径，说明文字同步变化，再次点击恢复全部记录。`title` 是固定的页面名称，变化的结果放在 `description` 中

<DemoExample wide>

<ClientOnly>
  <PageHeaderDemo />
</ClientOnly>

<template #source>

<<< @/examples/PageHeaderDemo.vue

</template>

</DemoExample>

## 在说明中展示状态

点击「暂停同步」或「恢复同步」，对比状态标签、说明文字和可用操作。`#description` 放在段落内，适合搭配行内标签。缩窄窗口时，`#actions` 整组移到标题下方

<DemoExample wide>

<ClientOnly>
  <PageHeaderStatusDemo />
</ClientOnly>

<template #source>

<<< @/examples/PageHeaderStatusDemo.vue

</template>

</DemoExample>

## PageHeader API {#api}

### 属性

| 属性          | 说明     | 类型     | 默认值 |
| ------------- | -------- | -------- | ------ |
| `title`       | 页面标题 | `string` | 必填   |
| `description` | 辅助说明 | `string` | —      |

### 插槽

| 插槽          | 说明                                            |
| ------------- | ----------------------------------------------- |
| `description` | 替换 `description` 属性，未设置时不显示说明区域 |
| `actions`     | 页头操作，未提供时不保留操作区                  |

`title` 渲染为 `h1`，通过属性传入纯文本。两个具名插槽均无参数，页头没有默认插槽

### 事件与实例

无自定义事件或公开方法。动作由插槽中的控件处理

## CSS 类名

| 选择器                        | 位置                                |
| ----------------------------- | ----------------------------------- |
| `.z-page-header`              | 页头根节点 `header`                 |
| `.z-page-header__content`     | 标题和说明的容器                    |
| `.z-page-header__title`       | 页面标题 `h1`                       |
| `.z-page-header__description` | 说明文字或 `description` 插槽的容器 |
| `.z-page-header__actions`     | 提供 `actions` 插槽时的操作区       |
