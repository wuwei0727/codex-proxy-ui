<script setup lang="ts">
import SwitchDemo from '../examples/SwitchDemo.vue'
import SwitchTextDemo from '../examples/SwitchTextDemo.vue'
import SwitchConfirmDemo from '../examples/SwitchConfirmDemo.vue'
</script>

# Switch 开关

在开启和关闭两种状态间切换。

## 基础用法

点击“自动同步”或聚焦后按空格键切换。打开“模拟保存中”后，自动同步开关显示加载图标并暂停交互，关闭后可继续操作。`loading` 不改变当前绑定值

<DemoExample>

<ClientOnly>
  <SwitchDemo />
</ClientOnly>

<template #source>

<<< @/examples/SwitchDemo.vue

</template>

</DemoExample>

## 文字描述

设置 `inline-prompt` 后，轨道内只显示当前状态。省略时文字分别显示在两侧。两种用法都可通过 `aria-label` 提供稳定的开关名称，较长的文字可配合 `width` 使用

<DemoExample>

<ClientOnly>
  <SwitchTextDemo />
</ClientOnly>

<template #source>

<<< @/examples/SwitchTextDemo.vue

</template>

</DemoExample>

## 关闭前确认

尝试关闭“自动备份”。点击取消或按 Escape 保留原值，确认后才关闭。重新开启时直接生效。示例只更新本地状态

<DemoExample>

<ClientOnly>
  <SwitchConfirmDemo />
</ClientOnly>

<template #source>

<<< @/examples/SwitchConfirmDemo.vue

</template>

</DemoExample>

`before-change` 在更新模型前调用，等待期间会阻止重复切换。返回 `false` 或 Promise 被拒绝时保留原值，不触发 `change`。示例使用 [ConfirmDialog](./confirm-dialog.md) 的 `close` 事件处理所有未确认的关闭路径

## Switch API {#api}

### 属性

| 属性                          | 说明                                                | 类型                                | 默认值      |
| ----------------------------- | --------------------------------------------------- | ----------------------------------- | ----------- |
| `size`                        | 组件尺寸，未指定时继承                              | `ComponentSize`                     | `'default'` |
| `validate-event`              | 随控件事件触发表单校验                              | `boolean`                           | `true`      |
| `v-model`                     | 开关状态                                            | `boolean`                           | `false`     |
| `label`                       | 未设置状态文字时显示的标签，也可用 aria-label 命名  | `string`                            | —           |
| `active-text / inactive-text` | 开启与关闭文字                                      | `string`                            | `''`        |
| `inline-prompt`               | 在开关内部显示状态文字                              | `boolean`                           | `false`     |
| `width`                       | 轨道宽度，数字按 px 处理                            | `string \| number`                  | `''`        |
| `loading`                     | 显示加载图标并暂停切换                              | `boolean`                           | `false`     |
| `disabled`                    | 禁止修改                                            | `boolean`                           | `false`     |
| `before-change`               | 切换前校验，等待时禁用，返回 false 或拒绝时保留原值 | `() => boolean \| Promise<boolean>` | —           |

### 事件

| 事件                | 参数                | 说明             |
| ------------------- | ------------------- | ---------------- |
| `update:modelValue` | `value: boolean`    | 绑定值变化       |
| `change`            | `value: boolean`    | 用户切换开关状态 |
| `focus / blur`      | `event: FocusEvent` | 焦点变化         |

### 实例

| 方法      | 说明     |
| --------- | -------- |
| `focus()` | 聚焦控件 |
| `blur()`  | 移出焦点 |

## CSS 类名

| 选择器                                                       | 位置                                                  |
| ------------------------------------------------------------ | ----------------------------------------------------- |
| `.z-switch`                                                  | 包裹开关的 `label`                                    |
| `.z-switch--small`、`.z-switch--default`、`.z-switch--large` | 根节点的实际尺寸                                      |
| `.z-switch.is-disabled`、`.z-switch.is-invalid`              | 根节点的禁用、校验失败状态                            |
| `.z-switch.is-checked`                                       | 打开时的根节点                                        |
| `.z-switch.is-loading`                                       | 加载或等待切换确认时的根节点，此时也有 `.is-disabled` |
| `.z-switch__input`                                           | 原生复选框                                            |
| `.z-switch__track`、`.z-switch__thumb`                       | 轨道、滑块                                            |
| `.z-switch__loading`                                         | 设置 `loading` 时滑块内的加载图标                     |
| `.z-switch__label`                                           | 开关旁的标签                                          |
| `.z-switch__inactive-text`、`.z-switch__active-text`         | 轨道外的关闭、开启文字                                |
| `.z-switch__inline-text`                                     | 轨道内的当前状态文字                                  |
