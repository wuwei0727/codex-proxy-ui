<script setup lang="ts">
import AnchorBasicDemo from '../examples/AnchorBasicDemo.vue'
import AnchorHorizontalDemo from '../examples/AnchorHorizontalDemo.vue'
</script>

# Anchor 锚点

通过页内目录跳转到指定章节。滚动时，短线跟随当前项移动，纵向目录标在文字左侧，横向目录标在文字下方。

## 基础用法 {#basic}

点击「邀请成员」或滚动右侧内容，观察目录中的当前项。将 `container` 绑定到滚动区域，用 `offset` 为顶部留出空间。`@click.prevent` 阻止浏览器修改地址栏，组件仍会滚动到目标位置。

<DemoExample wide>

<ClientOnly>
  <AnchorBasicDemo />
</ClientOnly>

<template #source>

<<< @/examples/AnchorBasicDemo.vue

</template>

</DemoExample>

## 横向导航 {#horizontal}

将 `direction` 设为 `horizontal` 横向排列链接。本例用 `type="underline"` 显示略短于文字的居中下划线。点击「运行日志」后可在下方继续滚动。

<DemoExample wide>

<ClientOnly>
  <AnchorHorizontalDemo />
</ClientOnly>

<template #source>

<<< @/examples/AnchorHorizontalDemo.vue

</template>

</DemoExample>

## Anchor API {#api}

### 属性

| 属性                | 说明                                                         | 类型                                      | 默认值       |
| ------------------- | ------------------------------------------------------------ | ----------------------------------------- | ------------ |
| `container`         | 滚动容器，接受选择器、元素或窗口                             | `string \| HTMLElement \| Window \| null` | `window`     |
| `offset`            | 跳转时目标距容器顶部的距离，单位为像素                       | `number`                                  | `0`          |
| `bound`             | 滚动时提前切换当前项的距离，单位为像素                       | `number`                                  | `15`         |
| `duration`          | 滚动时长，单位为毫秒。设为零或系统偏好减少动态效果时立即定位 | `number`                                  | `300`        |
| `select-scroll-top` | 位于顶部时是否选中正文中的第一项                             | `boolean`                                 | `false`      |
| `direction`         | 排列方向                                                     | `'vertical' \| 'horizontal'`              | `'vertical'` |
| `type`              | 当前项样式                                                   | `'default' \| 'underline'`                | `'default'`  |
| `marker`            | 是否显示当前项的短线或下划线                                 | `boolean`                                 | `true`       |

### 事件

| 事件     | 参数                               | 说明                                   |
| -------- | ---------------------------------- | -------------------------------------- |
| `click`  | `event: MouseEvent, href?: string` | 点击链接时触发，先于组件滚动           |
| `change` | `href: string`                     | 当前锚点变化时触发，未选中时为空字符串 |

### 插槽

| 名称 | 说明               |
| ---- | ------------------ |
| 默认 | 放置 `ZAnchorLink` |

### 实例

| 方法             | 说明                                                     |
| ---------------- | -------------------------------------------------------- |
| `scrollTo(href)` | 滚动到指定锚点，例如 `scrollTo('#members')`，返回 `void` |

## AnchorLink API {#anchor-link}

### 属性

| 属性    | 说明                               | 类型     | 默认值 |
| ------- | ---------------------------------- | -------- | ------ |
| `href`  | 以 `#` 开头的目标 ID，页面内应唯一 | `string` | —      |
| `title` | 链接文字                           | `string` | —      |

### 插槽

| 名称       | 说明                           |
| ---------- | ------------------------------ |
| 默认       | 自定义链接内容，优先于 `title` |
| `sub-link` | 放置子链接，仅在纵向布局显示   |

## CSS 类名

| 选择器                                         | 位置               |
| ---------------------------------------------- | ------------------ |
| `.z-anchor`                                    | 导航根节点         |
| `.z-anchor--vertical`、`.z-anchor--horizontal` | 纵向、横向导航     |
| `.z-anchor--default`、`.z-anchor--underline`   | 默认、下划线样式   |
| `.z-anchor.is-marker`                          | 启用标记的导航     |
| `.z-anchor__item`、`.z-anchor__list`           | 目录项和子链接列表 |
| `.z-anchor__link`、`.z-anchor__link.is-active` | 链接和当前链接     |
