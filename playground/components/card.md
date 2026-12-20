<script setup lang="ts">
import CardDemo from '../examples/CardDemo.vue'
import CardActionsDemo from '../examples/CardActionsDemo.vue'
import CardHeaderDemo from '../examples/CardHeaderDemo.vue'
</script>

# Card 卡片

用 `ZCard` 组织同一对象的标题、内容和操作。只需要正文时，直接写入默认插槽

## 基础用法

用 `header` 设置标题，默认插槽展示额度进度。在 `#footer` 中分别对齐用量和重置时间。只有一行普通文字时也可以传 `footer` 属性

<DemoExample wide>

<ClientOnly>
  <CardDemo />
</ClientOnly>

<template #source>

<<< @/examples/CardDemo.vue

</template>

</DemoExample>

## 标题旁的操作

点击「暂停计划」或「恢复计划」，卡片正文会同步更新状态和下次执行说明。用 `#actions` 保留默认头部布局，`padding="compact"` 缩小内边距，`shadow="hover"` 只在悬停时显示阴影

<DemoExample wide>

<ClientOnly>
  <CardActionsDemo />
</ClientOnly>

<template #source>

<<< @/examples/CardActionsDemo.vue

</template>

</DemoExample>

## 自定义整个头部

切换「按环境拆分」查看总计和明细。`#header` 接管标题、说明和操作区域。设为 `padding="none"` 后，可用 `header-class` 和 `body-class` 分别控制两个区域的留白

<DemoExample wide>

<ClientOnly>
  <CardHeaderDemo />
</ClientOnly>

<template #source>

<<< @/examples/CardHeaderDemo.vue

</template>

</DemoExample>

## Card API {#api}

### 属性

| 属性                                       | 说明                   | 类型                               | 默认值      |
| ------------------------------------------ | ---------------------- | ---------------------------------- | ----------- |
| `as`                                       | 根元素标签             | `keyof HTMLElementTagNameMap`      | `'section'` |
| `padding`                                  | 内容间距               | `'none' \| 'compact' \| 'default'` | `'default'` |
| `header / description`                     | 标题与说明             | `string`                           | —           |
| `footer`                                   | 底部文字               | `string`                           | —           |
| `shadow`                                   | 阴影显示时机           | `'always' \| 'hover' \| 'never'`   | `'always'`  |
| `header-class / body-class / footer-class` | 标题、主体、底部样式类 | `string`                           | —           |
| `body-style`                               | 主体内联样式           | `StyleValue`                       | —           |

未设置 `shadow` 时先读取 [全局配置](./config-provider.md) 的 `card.shadow`，再回退到 `always`。仅传默认插槽时，内容直接放在根元素内。使用头部、`body` 插槽、`body-class` 或 `body-style` 时，组件会为正文增加容器

### 插槽

| 插槽                  | 说明                |
| --------------------- | ------------------- |
| `default / body`      | 主体内容，body 优先 |
| `title / description` | 替换标题或说明文字  |
| `actions`             | 标题右侧操作        |
| `footer`              | 替换底部文字        |
| `header`              | 替换整个头部        |

### 事件与实例

无自定义事件或公开方法

## CSS 类名

| 选择器                                                                          | 位置                                                       |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `.z-card`                                                                       | 由 `as` 指定的卡片根节点                                   |
| `.z-card--padding-none`、`.z-card--padding-compact`、`.z-card--padding-default` | 根节点的内边距                                             |
| `.z-card--shadow-always`、`.z-card--shadow-hover`、`.z-card--shadow-never`      | 根节点的阴影策略，包含从全局配置继承的值                   |
| `.z-card__header`                                                               | 头部容器，与 `header-class` 合并                           |
| `.z-card__title`、`.z-card__description`、`.z-card__actions`                    | 内置头部的标题、说明和操作区。`header` 插槽会替换这三部分  |
| `.z-card__body`                                                                 | 正文容器，与 `body-class` 合并。仅传默认插槽时不生成此容器 |
| `.z-card__footer`                                                               | 底部容器，与 `footer-class` 合并                           |
