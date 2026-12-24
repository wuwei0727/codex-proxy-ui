<script setup lang="ts">
import PopconfirmDemo from '../examples/PopconfirmDemo.vue'
import PopconfirmAsyncDemo from '../examples/PopconfirmAsyncDemo.vue'
</script>

# Popconfirm 气泡确认

在操作入口旁请求用户确认。

## 确认和取消

需要说明多项后果或填写表单时，使用 [Dialog](./dialog.md)。

将可聚焦的按钮放入 `reference` 插槽。点击或按 Enter 打开面板，焦点移入后按 Tab 选择操作。按 Esc 或点击外部关闭面板，只有点击操作按钮才会发送 `confirm` 或 `cancel` 事件

<DemoExample>

<ClientOnly>
  <PopconfirmDemo />
</ClientOnly>

<template #source>

<<< @/examples/PopconfirmDemo.vue

</template>

</DemoExample>

## 异步确认

通过 `actions` 插槽管理提交状态，等待请求成功后调用 `confirm(event)`。请求失败时保留面板并恢复按钮供重试。示例第一次提交会模拟超时，等待期间忽略关闭请求并禁用重复提交。点击「重试」后，只有成功时才会关闭面板并显示「已应用」。

<DemoExample>

<ClientOnly>
  <PopconfirmAsyncDemo />
</ClientOnly>

<template #source>

<<< @/examples/PopconfirmAsyncDemo.vue

</template>

</DemoExample>

## Popconfirm API {#api}

### 属性

| 属性                                       | 说明                                                                      | 类型                                       | 默认值                      |
| ------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------ | --------------------------- |
| `title`                                    | 确认问题，也用作面板的无障碍名称                                          | `string`                                   | —                           |
| `confirm-button-text / cancel-button-text` | 确认和取消按钮的文案                                                      | `string`                                   | 跟随语言包                  |
| `confirm-button-type / cancel-button-type` | [按钮语义类型](./button.md)，取消按钮使用文字样式                         | `ButtonType`                               | `primary` / `default`       |
| `icon / icon-color / hide-icon`            | 图标组件或名称、颜色、是否隐藏                                            | `string \| Component`、`string`、`boolean` | 问号图标 / `#f90` / `false` |
| `width`                                    | 数字及纯数字字符串按 px 处理，也可传 CSS 宽度。最小 150px，窄屏受视口限制 | `string \| number`                         | `150`                       |
| `trigger / placement`                      | 触发方式和首选方向                                                        | `PopoverTrigger`、`PopoverPlacement`       | `click` / `bottom`          |
| `hide-after`                               | 确认或取消后关闭的延迟，单位毫秒                                          | `number`                                   | `200`                       |
| `effect`                                   | `light` 或 `dark`                                                         | `'light' \| 'dark'`                        | `light`                     |
| `disabled`                                 | 禁止显示确认面板                                                          | `boolean`                                  | `false`                     |
| `teleported / persistent`                  | 传送面板、关闭后保留节点                                                  | `boolean`                                  | `true` / `false`            |

显隐控制、虚拟触发、箭头和定位选项见 [Tooltip](./tooltip.md)。确认文字使用 `title`，操作区通过 `actions` 插槽提供。需要限定某个实例的样式时，可指定独立的 `append-to` 容器，在容器内选中 `.z-popconfirm__content`

### 事件

| 事件               | 参数                | 说明               |
| ------------------ | ------------------- | ------------------ |
| `confirm / cancel` | `event: MouseEvent` | 点击确认或取消按钮 |

### 插槽

| 名称        | 说明                                                 |
| ----------- | ---------------------------------------------------- |
| `reference` | 触发元素，虚拟触发时省略                             |
| `actions`   | 替换按钮区，接收 `confirm(event)` 和 `cancel(event)` |

### 实例

| 方法     | 说明     |
| -------- | -------- |
| `hide()` | 关闭面板 |

| 属性        | 说明     |
| ----------- | -------- |
| `popperRef` | 浮层实例 |

## CSS 类名

面板默认传送到 `body`。可用 `.z-popconfirm__content .z-popconfirm__actions` 定位面板内的操作区

| 选择器                                               | 位置                                   |
| ---------------------------------------------------- | -------------------------------------- |
| `.z-popconfirm`                                      | 触发区根节点，虚拟触发时保留在组件原位 |
| `.z-popconfirm.is-open`、`.z-popconfirm.is-disabled` | 展开、禁用时的根节点                   |
| `.z-popconfirm__content`                             | 确认面板中接收焦点的内容区             |
| `.z-popconfirm__icon`、`.z-popconfirm__title`        | 提示图标和确认文字                     |
| `.z-popconfirm__actions`                             | 操作区，使用 `actions` 插槽时仍保留    |
| `.z-popconfirm__cancel`、`.z-popconfirm__confirm`    | 内置取消和确认按钮                     |
