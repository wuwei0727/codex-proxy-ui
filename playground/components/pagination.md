<script setup lang="ts">
import PaginationDemo from '../examples/PaginationDemo.vue'
import PaginationFilterDemo from '../examples/PaginationFilterDemo.vue'
</script>

# Pagination 分页

按页浏览数据，支持切换页码和每页条数。

## 基础用法

组件负责翻页和越界修正，调用方负责数据切片或请求。

通过 `total` 设置总条数，使用 `v-model:current-page` 和 `v-model:page-size` 绑定页码和每页条数

宽度充足时最多显示 7 个页码。点击省略号可向前或向后跳 5 页，最多跳到首页或末页。容器变窄时优先保留当前页和翻页按钮，必要时隐藏总数或每页条数选择器

<DemoExample wide>

<ClientOnly>
  <PaginationDemo />
</ClientOnly>

<template #source>

<<< @/examples/PaginationDemo.vue

</template>

</DemoExample>

## 筛选结果与单页隐藏

先翻到第 3 页，再开启“只看待审核”。筛选结果只剩两条，`total` 缩小后组件将页码修正到第 1 页，`hide-on-single-page` 隐藏分页。取消筛选可继续翻页

切换每页条数时，示例通过 `size-change` 主动回到首页。`page-sizes` 应包含当前每页条数，并使用正整数

<DemoExample wide>

<ClientOnly>
  <PaginationFilterDemo />
</ClientOnly>

<template #source>

<<< @/examples/PaginationFilterDemo.vue

</template>

</DemoExample>

## Pagination API {#api}

### 属性

| 属性                   | 说明                         | 类型                                   | 默认值              |
| ---------------------- | ---------------------------- | -------------------------------------- | ------------------- |
| `size`                 | 组件尺寸，未指定时继承       | `ComponentSize`                        | `'small'`           |
| `hide-on-single-page`  | 不足两页时隐藏分页           | `boolean`                              | `false`             |
| `v-model:current-page` | 当前页码                     | `number`                               | `1`                 |
| `v-model:page-size`    | 每页条数                     | `number`                               | `20`                |
| `total`                | 总条数                       | `number`                               | 必填                |
| `page-sizes`           | 条数选项                     | `number[]`                             | `[10, 20, 50, 100]` |
| `popper-class`         | 添加到每页条数下拉面板的类名 | `string \| object \| array \| boolean` | `''`                |
| `disabled`             | 禁用全部操作                 | `boolean`                              | `false`             |

### 事件

| 事件                 | 参数           | 说明             |
| -------------------- | -------------- | ---------------- |
| `update:currentPage` | `page: number` | 更新当前页码     |
| `update:pageSize`    | `size: number` | 更新每页条数     |
| `current-change`     | `page: number` | 翻页或越界修正   |
| `size-change`        | `size: number` | 用户调整每页条数 |

未传入页码或每页条数时，组件自行管理对应的值。传入后以父组件的值为准，单独监听 `current-change` 或 `size-change` 时也需回写对应的值。远程分页可在发起请求时立即更新页码，失败后恢复原页码

总页数变化后，若当前页超过末页，组件会触发 `update:currentPage` 和 `current-change`，将页码修正到末页。调整每页条数时如需回到首页，可在 `size-change` 中同时将页码设为 `1`

总条数按非负整数显示，缺失、非数值或非有限值按 `0` 处理。没有数据时按第 1 页计算，开启 `hide-on-single-page` 后空列表也隐藏分页

## CSS 类名

| 选择器                                                                   | 位置                                                                              |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `.z-pagination`、`.z-pagination.is-disabled`                             | 分页根元素 `footer` 及其禁用状态                                                  |
| `.z-pagination--small`、`.z-pagination--default`、`.z-pagination--large` | 根元素的实际尺寸                                                                  |
| `.z-pagination__total`、`.z-pagination__sizes`                           | 总条数、每页条数选择区                                                            |
| `.z-pagination__pager`                                                   | 分页导航 `nav`                                                                    |
| `.z-pagination__prev`、`.z-pagination__next`                             | 上一页、下一页按钮                                                                |
| `.z-pagination__pages`                                                   | 页码组。用 `.z-pagination__pages:not([inert])` 选中当前布局，排除用于测量的隐藏组 |
| `.z-pagination__page`、`.z-pagination__page.is-active`                   | 数字页码按钮、当前页按钮                                                          |
| `.z-pagination__jump`                                                    | 向前或向后跳页的省略号按钮                                                        |
