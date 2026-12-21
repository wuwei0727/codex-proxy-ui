<script setup lang="ts">
import CollapseDemo from '../examples/CollapseDemo.vue'
import CollapseAccordionDemo from '../examples/CollapseAccordionDemo.vue'
import CollapseGuardDemo from '../examples/CollapseGuardDemo.vue'
</script>

# Collapse 折叠面板

点击标题展开或收起对应的内容。

## 同时展开多项

`v-model` 绑定已展开项的名称数组。仅传入 `model-value` 时，组件等待调用方回写新值。省略绑定时，组件自行管理展开状态

<DemoExample>

<ClientOnly>
  <CollapseDemo />
</ClientOnly>

<template #source>

<<< @/examples/CollapseDemo.vue

</template>

</DemoExample>

## 手风琴与自定义标题

设置 `accordion` 后只展开一项，绑定值为单个名称，全部收起时为 `''`。标题和图标插槽可根据 `isActive` 切换内容

<DemoExample>

<ClientOnly>
  <CollapseAccordionDemo />
</ClientOnly>

<template #source>

<<< @/examples/CollapseAccordionDemo.vue

</template>

</DemoExample>

## 有条件地阻止收起

尝试收起「草稿」，再展开「操作记录」。`before-collapse` 收到本次操作的面板名称，示例结合当前展开列表，只拦截保存中的草稿收起请求。关闭「模拟保存中」后再点标题即可收起。

<DemoExample>

<ClientOnly>
  <CollapseGuardDemo />
</ClientOnly>

<template #source>

<<< @/examples/CollapseGuardDemo.vue

</template>

</DemoExample>

## 键盘操作

标题获得焦点时，按 Enter 或空格切换面板。↑、↓ 在同组可用标题间循环移动，Home 和 End 定位到首尾。收起后内容保持挂载，内部控件退出 Tab 顺序

## Collapse API {#api}

`ZCollapse`、`ZCollapseItem` 的按需导入路径为 `@codex-proxy/ui/collapse`。

### 属性

| 属性                    | 说明                                                            | 类型                                                        | 默认值    |
| ----------------------- | --------------------------------------------------------------- | ----------------------------------------------------------- | --------- |
| `model-value / v-model` | 展开项名称                                                      | `CollapseModelValue`                                        | `[]`      |
| `accordion`             | 最多展开一项                                                    | `boolean`                                                   | `false`   |
| `expand-icon-position`  | 图标位置                                                        | `'left' \| 'right'`                                         | `'right'` |
| `before-collapse`       | 点击或按键切换前调用，返回 false、抛错或 Promise 拒绝时取消切换 | `(name: CollapseActiveName) => boolean \| Promise<boolean>` | —         |

名称类型 `CollapseActiveName` 为 `string | number`，`CollapseModelValue` 接受单个名称或名称数组。

### 事件

| 事件                | 参数                        | 说明                                                     |
| ------------------- | --------------------------- | -------------------------------------------------------- |
| `update:modelValue` | `value: CollapseModelValue` | 请求写入新的展开值                                       |
| `change`            | `value: CollapseModelValue` | 用户操作通过检查后通知目标值，外部赋值和实例方法不会触发 |

### 插槽

| 名称 | 说明                 |
| ---- | -------------------- |
| 默认 | 放置 `ZCollapseItem` |

### 实例

| 方法                    | 说明                                         |
| ----------------------- | -------------------------------------------- |
| `setActiveNames(names)` | 传入名称数组请求更新，手风琴模式只采用第一项 |

| 属性          | 说明                 |
| ------------- | -------------------- |
| `activeNames` | 当前展开项的名称数组 |

## CollapseItem API {#collapse-item-api}

### 属性

| 属性       | 说明                                             | 类型                  | 默认值         |
| ---------- | ------------------------------------------------ | --------------------- | -------------- |
| `name`     | 同组唯一名称。受控时请显式指定，避免使用空字符串 | `string \| number`    | 自动生成       |
| `title`    | 标题文本                                         | `string`              | `''`           |
| `icon`     | 展开图标                                         | `string \| Component` | `ChevronRight` |
| `disabled` | 禁用本项标题                                     | `boolean`             | `false`        |

### 插槽

| 名称    | 说明                            |
| ------- | ------------------------------- |
| 默认    | 面板内容                        |
| `title` | 自定义标题，接收 `{ isActive }` |
| `icon`  | 自定义图标，接收 `{ isActive }` |

标题和图标都位于同一个按钮内，操作控件请放在面板内容中。

### 实例

| 属性       | 说明           |
| ---------- | -------------- |
| `isActive` | 当前项是否展开 |

## CSS 类名

| 选择器                                                       | 位置                                    |
| ------------------------------------------------------------ | --------------------------------------- |
| `.z-collapse`、`.z-collapse.is-accordion`                    | 折叠面板组及其手风琴模式                |
| `.z-collapse-item`                                           | 单个折叠项根容器                        |
| `.z-collapse-item.is-active`、`.z-collapse-item.is-disabled` | 已展开、已禁用的折叠项                  |
| `.z-collapse-item.is-pending`                                | 等待 `before-collapse` 确认的折叠项     |
| `.z-collapse-item__header`                                   | 控制展开和收起的按钮                    |
| `.z-collapse-item__title`、`.z-collapse-item__icon`          | 按钮内的标题和图标容器                  |
| `.z-collapse-item__panel`、`.z-collapse-item__content`       | 可折叠区域 `region`、默认插槽的内容容器 |
