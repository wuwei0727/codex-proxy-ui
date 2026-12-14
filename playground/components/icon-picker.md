<script setup lang="ts">
import IconPickerDemo from '../examples/IconPickerDemo.vue'
</script>

# IconPicker 图标选择器

按名称或标识搜索并选择图标

## 基础用法

通过 `options` 提供图标列表，使用 `v-model` 绑定所选图标的标识

<DemoExample>
<ClientOnly><IconPickerDemo /></ClientOnly>
<template #source>

<<< @/examples/IconPickerDemo.vue

</template>
</DemoExample>

## 键盘操作 {#交互}

使用方向键浏览图标，按 Enter 选中。按 Esc 关闭面板并返回输入框，按 Tab 或 Shift + Tab 切换到其他控件

已选图标会排在最前面。将鼠标悬停在图标上或使用键盘聚焦，即可查看名称

面板宽度会随输入框和可用空间调整。图标随滚动分批加载，也可以传入异步 Vue 组件

## IconPicker API {#api}

| 属性             | 说明                                                                      | 默认值    |
| ---------------- | ------------------------------------------------------------------------- | --------- |
| `v-model`        | 选项标识 `string`，空值为 `undefined`                                     | —         |
| `options`        | `{ value: string, label: string, icon: Component, disabled?: boolean }[]` | 必填      |
| `size`           | `small / default / large`，继承表单或 ConfigProvider                      | `default` |
| `disabled`       | 禁用选择和清空                                                            | `false`   |
| `clearable`      | 显示字段内清除操作                                                        | `false`   |
| `placeholder`    | 空值时显示的文本，不写入绑定值                                            | 语言包    |
| `clear-label`    | 清除按钮的可访问名称                                                      | 语言包    |
| `validate-event` | 选择、清空及离开字段时触发表单校验                                        | `true`    |

使用 `ZFormItem` 或 `aria-label` 设置字段名称。必填状态、帮助文字和校验信息见[表单](./form.md)

### 事件

`change(value)`、`clear()`、`visible-change(open)`、`focus(event)`、`blur(event)`。外部更新值不触发用户事件

### 实例

`focus()`、`blur()`、`open()`、`close()`、`clear()`
