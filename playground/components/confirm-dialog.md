<script setup lang="ts">
import ConfirmDialogDemo from '../examples/ConfirmDialogDemo.vue'
import ConfirmDialogGuardDemo from '../examples/ConfirmDialogGuardDemo.vue'
</script>

# ConfirmDialog 确认弹窗

在执行操作前请求确认。

## 基础用法

监听 `confirm` 执行操作，成功后将 `v-model` 设为 `false`。执行期间将 `loading` 设为 `true`，确认按钮显示加载状态，取消按钮禁用，弹窗隐藏关闭按钮并阻止用户通过遮罩或 Esc 关闭

<DemoExample wide>

<ClientOnly>
  <ConfirmDialogDemo />
</ClientOnly>

<template #source>

<<< @/examples/ConfirmDialogDemo.vue

</template>

</DemoExample>

## 确认前核对条件

需要用户先完成备份时，把检查项放入默认插槽，并用 `confirm-disabled` 控制确认按钮。勾选后点击「覆盖」，外面的版本号会更新。取消操作不改变版本，重新打开时需要再次勾选。

<DemoExample>

<ClientOnly>
  <ConfirmDialogGuardDemo />
</ClientOnly>

<template #source>

<<< @/examples/ConfirmDialogGuardDemo.vue

</template>

</DemoExample>

## ConfirmDialog API {#api}

### 属性

| 属性                         | 说明               | 类型      | 默认值            |
| ---------------------------- | ------------------ | --------- | ----------------- |
| `v-model`                    | 控制打开状态       | `boolean` | `false`           |
| `title`                      | 确认标题           | `string`  | 必填              |
| `description`                | 确认说明           | `string`  | —                 |
| `destroy-on-close`           | 退场后卸载内容     | `boolean` | `false`           |
| `destructive`                | 使用危险操作样式   | `boolean` | `false`           |
| `confirm-text / cancel-text` | 操作按钮文案       | `string`  | `'确认' / '取消'` |
| `loading`                    | 阻止重复确认和关闭 | `boolean` | `false`           |
| `confirm-disabled`           | 禁用确认按钮       | `boolean` | `false`           |

### 事件

| 事件                | 参数    | 说明                                     |
| ------------------- | ------- | ---------------------------------------- |
| `update:modelValue` | `false` | 用户关闭时在 `closed` 后回写 `false`     |
| `confirm`           | 无      | 点击确认时触发，由调用方完成操作并关闭   |
| `cancel`            | 无      | 点击取消按钮时触发                       |
| `open / close`      | 无      | 打开 / 关闭开始                          |
| `opened`            | 无      | 入场动画完成                             |
| `closed`            | 无      | 退出动画完成后触发，可执行必要的业务收尾 |

### 插槽

| 名称 | 说明         |
| ---- | ------------ |
| 默认 | 补充确认内容 |

## CSS 类名

确认框复用 [Dialog](./dialog.md) 的遮罩和分区。面板默认挂载在 `body` 下，可用 `.z-confirm-dialog .z-dialog__title` 定位标题

| 选择器                                                             | 位置                                                |
| ------------------------------------------------------------------ | --------------------------------------------------- |
| `.z-confirm-dialog`                                                | 同时带有 `.z-dialog` 的确认面板，合并传入的 `class` |
| `.z-confirm-dialog.is-destructive`、`.z-confirm-dialog.is-loading` | 危险操作、等待确认结果时的面板                      |
| `.z-confirm-dialog__content`                                       | 默认插槽的补充内容容器                              |
| `.z-confirm-dialog__cancel`、`.z-confirm-dialog__confirm`          | 取消和确认按钮                                      |
