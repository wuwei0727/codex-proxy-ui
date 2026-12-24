<script setup lang="ts">
import CheckboxDemo from '../examples/CheckboxDemo.vue'
import CheckboxGroupDemo from '../examples/CheckboxGroupDemo.vue'
import CheckboxMixedDemo from '../examples/CheckboxMixedDemo.vue'
</script>

# Checkbox 复选框

选择一项或多项，也可单独切换一个布尔值。

## 基础用法 {#basic}

独立使用时，`v-model` 绑定布尔值。点击标签或聚焦后按空格键，都能切换是否允许修改响应头。需要向表单提交多个选项值时，使用下方的复选框组

<DemoExample>

<ClientOnly>
  <CheckboxDemo />
</ClientOnly>

<template #source>

<<< @/examples/CheckboxDemo.vue

</template>

</DemoExample>

## 复选框组 {#checkbox-group}

把数组绑定到 `ZCheckboxGroup`，每个 `ZCheckbox` 设置唯一的 `value`。示例允许选择一到两种通知。到达下限后无法取消已选项，到达上限后无法增加选项。按 Tab 在可用选项之间移动

<DemoExample>

<ClientOnly>
  <CheckboxGroupDemo />
</ClientOnly>

<template #source>

<<< @/examples/CheckboxGroupDemo.vue

</template>

</DemoExample>

## 半选状态

初始只选中“名称”，全选框显示横线。点击全选框补齐所有字段，再点一次清空。单独取消一个字段，全选框会回到半选状态

`indeterminate` 只控制半选显示。将全选框放在组外，从选中数组计算全选和半选状态，写入时一次性替换数组，就不需要单独同步两份选择状态

<DemoExample>

<ClientOnly>
  <CheckboxMixedDemo />
</ClientOnly>

<template #source>

<<< @/examples/CheckboxMixedDemo.vue

</template>

</DemoExample>

## Checkbox API {#api}

按需导入使用 `@codex-proxy/ui/checkbox`。选项值 `CheckboxValue` 支持 `string`、`number`、`boolean` 和对象，对象按内容匹配，数字和同名字符串分别匹配

### 属性

| 属性             | 说明                                | 类型            | 默认值  |
| ---------------- | ----------------------------------- | --------------- | ------- |
| `v-model`        | 独立使用时的选中状态                | `boolean`       | `false` |
| `value`          | 组内的选项值，未指定时使用 label    | `CheckboxValue` | —       |
| `label`          | 可见标签，隐藏名称使用 `aria-label` | `CheckboxValue` | —       |
| `name`           | 原生控件名                          | `string`        | —       |
| `indeterminate`  | 半选状态，保持绑定值                | `boolean`       | `false` |
| `size`           | 尺寸，优先于组尺寸                  | `ComponentSize` | 继承    |
| `disabled`       | 禁用此项，组禁用和数量限制仍生效    | `boolean`       | 继承    |
| `validate-event` | 独立使用时触发表单校验              | `boolean`       | `true`  |

### 事件

| 事件                | 参数         | 说明                   |
| ------------------- | ------------ | ---------------------- |
| `update:modelValue` | `boolean`    | 独立使用时更新选中状态 |
| `change`            | `boolean`    | 用户切换此项           |
| `focus / blur`      | `FocusEvent` | 原生控件焦点变化       |

### 插槽

| 名称    | 说明                                       |
| ------- | ------------------------------------------ |
| 默认    | 复选框内容，优先于 `label` 插槽和同名属性  |
| `label` | 未提供默认插槽时的标签内容，优先于同名属性 |

### 实例

| 方法      | 说明     |
| --------- | -------- |
| `focus()` | 聚焦控件 |
| `blur()`  | 移出焦点 |

## CheckboxGroup API {#checkbox-group-api}

使用 `ZFormItem` 的标签为整组命名，也可以传入 `aria-label` 或 `aria-labelledby`。必填和错误信息归整个字段，组内移动焦点不会触发失焦校验

### 属性

| 属性                | 说明                                                    | 类型                                                    | 默认值       |
| ------------------- | ------------------------------------------------------- | ------------------------------------------------------- | ------------ |
| `v-model`           | 选中值数组，新增项追加到末尾                            | `CheckboxValue[]`                                       | `[]`         |
| `min / max`         | 用户选择数量的下限与上限，外部赋值保持原样              | `number`                                                | 不限制       |
| `options`           | 选项数据，每项提供 `value`、`label` 和可选的 `disabled` | `CheckboxOption[]` 或自定义对象数组                     | —            |
| `type`              | options 的显示方式                                      | `'checkbox'` / `'button'`                               | `'checkbox'` |
| `fill / text-color` | 按钮选中时的背景色和文字颜色                            | `string`                                                | 主题色       |
| `props`             | 自定义选项的字段名                                      | `{ value?: string, label?: string, disabled?: string }` | 同名字段     |
| `tag`               | 容器标签                                                | `string`                                                | `'div'`      |
| `aria-label`        | 整组的可访问名称                                        | `string`                                                | —            |
| `size`              | 选项尺寸                                                | `ComponentSize`                                         | 继承         |
| `disabled`          | 禁用整组                                                | `boolean`                                               | 继承         |
| `validate-event`    | 选中值变化或焦点离开整组时触发表单校验                  | `boolean`                                               | `true`       |

使用 `options` 时可设置 `type="button"` 展示按钮组。直接传入 `ZCheckbox` 子项时由插槽决定布局，`options` 与按钮样式不生效

### 事件

| 事件                | 参数              | 说明                     |
| ------------------- | ----------------- | ------------------------ |
| `update:modelValue` | `CheckboxValue[]` | 更新选中值数组           |
| `change`            | `CheckboxValue[]` | 用户切换选项后返回新数组 |

### 插槽

| 名称 | 说明                                                         |
| ---- | ------------------------------------------------------------ |
| 默认 | 放置 `ZCheckbox`，可嵌套布局元素。提供插槽时优先于 `options` |

### 实例

| 方法      | 说明                                         |
| --------- | -------------------------------------------- |
| `focus()` | 聚焦首个可用的已选项，没有时聚焦首个可用选项 |
| `blur()`  | 移出焦点                                     |

## CSS 类名

| 选择器                                                                               | 位置                                |
| ------------------------------------------------------------------------------------ | ----------------------------------- |
| `.z-checkbox`                                                                        | 包裹复选框的 `label`                |
| `.z-checkbox--small`、`.z-checkbox--default`、`.z-checkbox--large`                   | 根节点的实际尺寸                    |
| `.z-checkbox.is-disabled`、`.z-checkbox.is-invalid`                                  | 根节点的禁用、校验失败状态          |
| `.z-checkbox--button`                                                                | 按钮模式的选项根节点                |
| `.z-checkbox.is-checked`                                                             | 选中时的根节点                      |
| `.z-checkbox.is-indeterminate`                                                       | 半选时的根节点                      |
| `.z-checkbox__input`                                                                 | 原生 `input`                        |
| `.z-checkbox__label`                                                                 | 选项文字或插槽内容的容器            |
| `.z-checkbox__box`                                                                   | 普通模式的勾选框                    |
| `.z-checkbox-group`                                                                  | 复选框组根节点                      |
| `.z-checkbox-group--small`、`.z-checkbox-group--default`、`.z-checkbox-group--large` | 根节点的实际尺寸                    |
| `.z-checkbox-group.is-disabled`、`.z-checkbox-group.is-invalid`                      | 根节点的禁用、校验失败状态          |
| `.z-checkbox-group--button`                                                          | 通过 `options` 渲染按钮时的组根节点 |
