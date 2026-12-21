<script setup lang="ts">
import ContainerDemo from '../examples/ContainerDemo.vue'
</script>

# Container 布局容器

组合页头、侧栏、主体和页脚，搭建页面布局。

## 基础用法 {#basic}

直接子项中有 `ZHeader` 或 `ZFooter` 时按纵向排列，其余情况按横向排列。每层容器独立判断方向

<DemoExample wide>

<ClientOnly>
  <ContainerDemo />
</ClientOnly>

<template #source>

<<< @/examples/ContainerDemo.vue

</template>

</DemoExample>

## Container API {#api}

`ZContainer`、`ZHeader`、`ZAside`、`ZMain`、`ZFooter` 的按需导入路径为 `@codex-proxy/ui/container`。

### 属性

| 属性        | 说明                                | 类型                         | 默认值           |
| ----------- | ----------------------------------- | ---------------------------- | ---------------- |
| `direction` | `horizontal` 横向或 `vertical` 纵向 | `'horizontal' \| 'vertical'` | 根据直接子项判断 |

希望主体单独滚动时，为外层容器设置明确的高度。

### 插槽

| 名称 | 说明                                 |
| ---- | ------------------------------------ |
| 默认 | 放置页头、侧栏、主体、页脚或嵌套容器 |

## Header API {#header-api}

### 属性

| 属性     | 说明                        | 类型     | 默认值 |
| -------- | --------------------------- | -------- | ------ |
| `height` | 顶部高度，传 CSS 长度字符串 | `string` | `60px` |

### 插槽

| 名称 | 说明     |
| ---- | -------- |
| 默认 | 页头内容 |

## Aside API {#aside-api}

### 属性

| 属性    | 说明                        | 类型     | 默认值  |
| ------- | --------------------------- | -------- | ------- |
| `width` | 侧栏宽度，传 CSS 长度字符串 | `string` | `300px` |

### 插槽

| 名称 | 说明     |
| ---- | -------- |
| 默认 | 侧栏内容 |

## Main API {#main-api}

### 插槽

| 名称 | 说明                                       |
| ---- | ------------------------------------------ |
| 默认 | 主体内容，自动占用剩余空间，内容超出时滚动 |

## Footer API {#footer-api}

### 属性

| 属性     | 说明                        | 类型     | 默认值 |
| -------- | --------------------------- | -------- | ------ |
| `height` | 底部高度，传 CSS 长度字符串 | `string` | `60px` |

### 插槽

| 名称 | 说明     |
| ---- | -------- |
| 默认 | 页脚内容 |

## CSS 类名

| 选择器                     | 位置                                               |
| -------------------------- | -------------------------------------------------- |
| `.z-container`             | 容器根节点，对应 `section` 元素                    |
| `.z-container.is-vertical` | 指定纵向排列或根据直接子组件自动使用纵向排列的容器 |
| `.z-header`                | 页头根节点，对应 `header` 元素                     |
| `.z-aside`                 | 侧栏根节点，对应 `aside` 元素                      |
| `.z-main`                  | 主体根节点，对应 `main` 元素                       |
| `.z-footer`                | 页脚根节点，对应 `footer` 元素                     |
