<script setup lang="ts">
import SidebarDemo from '../examples/SidebarDemo.vue'
import SidebarBasicDemo from '../examples/SidebarBasicDemo.vue'
</script>

# Sidebar 侧边栏

用一到两级菜单切换内容。组件管理高亮和分组展开状态，应用在 `select` 中切换视图或跳转路由

## 基础用法

每项使用唯一的字符串 `index`。点击“星标”或“已读”查看对应邮件，再点“收件箱”恢复完整列表。侧栏随父容器高度伸展，菜单过长时可在内部滚动

<DemoExample wide>

<ClientOnly>
  <SidebarBasicDemo />
</ClientOnly>

<template #source>

<<< @/examples/SidebarBasicDemo.vue

</template>

</DemoExample>

## 分组与收起

通过 `children` 声明子菜单，用 `default-openeds` 指定初始展开的分组。点击“插件”展开或收起分组，点击“已安装”会收到路径 `['plugins', 'installed']`。示例的“系统设置”已禁用

<DemoExample wide>

<ClientOnly>
  <SidebarDemo />
</ClientOnly>

<template #source>

<<< @/examples/SidebarDemo.vue

</template>

</DemoExample>

用底部按钮切换 `collapse`。收起侧栏后点击“插件”会直接触发分组的 `select`，此时路径只有 `['plugins']`。要为每个分组指定默认页面，可在事件处理函数中映射到对应路由

## Sidebar API {#api}

`SidebarItem` 和 `SidebarChildItem` 都需要 `index` 和 `label`，可提供 `icon` 组件和 `disabled`。只有顶层项支持 `children`，禁用分组也会禁用子项

外部修改 `default-active` 或调用 `updateActiveIndex()` 时，展开状态下的侧栏会显示所选子项的父分组。这种同步不会触发 `select` 或 `open`

### 属性

| 属性               | 说明                                                          | 类型            | 默认值    |
| ------------------ | ------------------------------------------------------------- | --------------- | --------- |
| `items`            | 两级菜单数据，顶层为 `SidebarItem`，子项为 `SidebarChildItem` | `SidebarItem[]` | 必填      |
| `collapse`         | 是否收起侧边栏                                                | `boolean`       | `false`   |
| `width`            | 展开宽度，支持 CSS 长度                                       | `string`        | `'251px'` |
| `collapse-width`   | 收起宽度，支持 CSS 长度                                       | `string`        | `'88px'`  |
| `default-active`   | 当前选中项的 index                                            | `string`        | `''`      |
| `default-openeds`  | 展开的分组 index                                              | `string[]`      | `[]`      |
| `navigation-label` | 内部 nav 的可访问名称                                         | `string`        | —         |

### 事件

| 事件     | 说明                                                          |
| -------- | ------------------------------------------------------------- |
| `select` | 用户选择菜单项，参数为 `index: string`、`indexPath: string[]` |
| `open`   | 分组展开，参数为 `index: string`、`indexPath: string[]`       |
| `close`  | 分组收起，参数为 `index: string`、`indexPath: string[]`       |

### 插槽

| 插槽         | 说明                 |
| ------------ | -------------------- |
| `brand-icon` | 收起后保留的品牌图标 |
| `brand`      | 展开时显示的品牌文字 |
| `footer`     | 固定底部操作区       |

各插槽接收 `{ collapse: boolean }`，底部按钮的业务状态与动作由调用方提供

### 实例

| 方法                               | 说明                      |
| ---------------------------------- | ------------------------- |
| `open(index: string)`              | 展开指定分组              |
| `close(index: string)`             | 收起指定分组              |
| `updateActiveIndex(index: string)` | 更新选中项，不触发 select |
