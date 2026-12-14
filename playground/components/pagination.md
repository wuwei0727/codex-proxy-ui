<script setup lang="ts">
import PaginationDemo from '../examples/PaginationDemo.vue'
</script>

# Pagination 分页

将较长的列表分成多页。

## 基础用法

通过 `total` 设置总条数，使用 `v-model:current-page` 和 `v-model:page-size` 绑定页码和每页条数

宽度充足时最多显示 7 个页码。点击省略号可向前或向后跳 5 页，最多跳到首页或末页。窄容器按可用宽度减少页码，始终保留当前页和翻页按钮

<DemoExample wide>

<ClientOnly>
  <PaginationDemo />
</ClientOnly>

<template #source>

<<< @/examples/PaginationDemo.vue

</template>

</DemoExample>

## Pagination API {#api}

### 属性

| 属性                   | 说明                   | 类型            | 默认值              |
| ---------------------- | ---------------------- | --------------- | ------------------- |
| `size`                 | 组件尺寸，未指定时继承 | `ComponentSize` | `'small'`           |
| `hide-on-single-page`  | 不足两页时隐藏分页     | `boolean`       | `false`             |
| `v-model:current-page` | 当前页码               | `number`        | `1`                 |
| `v-model:page-size`    | 每页条数               | `number`        | `20`                |
| `total`                | 总条数                 | `number`        | 必填                |
| `page-sizes`           | 条数选项               | `number[]`      | `[10, 20, 50, 100]` |
| `disabled`             | 禁用全部操作           | `boolean`       | `false`             |

### 事件

| 事件                 | 说明             | 参数           |
| -------------------- | ---------------- | -------------- |
| `update:currentPage` | 更新当前页码     | `page: number` |
| `update:pageSize`    | 更新每页条数     | `size: number` |
| `current-change`     | 翻页或越界修正   | `page: number` |
| `size-change`        | 用户调整每页条数 | `size: number` |

未传入页码或每页条数时，组件自行管理对应的值。传入后以父组件的值为准，单独监听 `current-change` 或 `size-change` 时也需回写对应的值。远程分页可在发起请求时立即更新页码，失败后恢复原页码

总页数变化后，若当前页超过末页，组件会触发 `update:currentPage` 和 `current-change`，将页码修正到末页。调整每页条数时如需回到首页，可在 `size-change` 中同时将页码设为 `1`

总条数按非负整数显示，缺失、非数值或非有限值按 `0` 处理。没有数据时显示第 1 页
