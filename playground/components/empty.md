<script setup lang="ts">
import EmptyDemo from '../examples/EmptyDemo.vue'
import EmptyFilterDemo from '../examples/EmptyFilterDemo.vue'
</script>

# Empty 空状态

数据加载完成后，列表为空时用 `ZEmpty` 说明原因。首次使用时引导创建，筛选无结果时提供清除条件的入口

## 首次创建

点击「创建默认分组」将空状态替换为本地分组，撤销后恢复。将操作放入 `#action`，由列表根据数据决定是否显示空状态

<DemoExample>

<ClientOnly>
  <EmptyDemo />
</ClientOnly>

<template #source>

<<< @/examples/EmptyDemo.vue

</template>

</DemoExample>

## 筛选无结果

把「预发布」改成「测试」查看匹配项，或点击「清除筛选」显示全部分组。在搜索结果区使用 `size="small"` 缩减间距，`surface="none"` 让背景保持透明

<DemoExample>

<ClientOnly>
  <EmptyFilterDemo />
</ClientOnly>

<template #source>

<<< @/examples/EmptyFilterDemo.vue

</template>

</DemoExample>

## Empty API {#api}

### 属性

| 属性          | 说明       | 类型                            | 默认值               |
| ------------- | ---------- | ------------------------------- | -------------------- |
| `title`       | 空状态标题 | `string`                        | 当前语言的空状态文案 |
| `description` | 补充说明   | `string`                        | —                    |
| `icon`        | 图标组件   | `Component`                     | `Inbox`              |
| `size`        | 尺寸       | `'small' \| 'default'`          | `'default'`          |
| `surface`     | 背景表面   | `'subtle' \| 'inset' \| 'none'` | `'subtle'`           |

未指定 `title` 时使用语言包中的 `common.empty`，简体中文为「暂无数据」。`surface` 的 `subtle` 和 `inset` 都带背景，`inset` 的背景更淡

### 插槽

| 插槽     | 说明                                 |
| -------- | ------------------------------------ |
| `icon`   | 替换整个图标区域，优先于 `icon` 属性 |
| `action` | 空状态操作                           |

### 事件与实例

无自定义事件或公开方法
