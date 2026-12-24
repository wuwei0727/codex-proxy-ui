<script setup lang="ts">
import RadioDemo from '../examples/RadioDemo.vue'
import RadioDisabledDemo from '../examples/RadioDisabledDemo.vue'
import RadioGroupDemo from '../examples/RadioGroupDemo.vue'
</script>

# Radio 单选框

从一组选项中选择一项。

## 基础用法 {#basic}

让同一组单选框共享 `name` 和 `v-model`，每项设置不同的 `value`。选择“全部请求”时，绑定值变为 `all`，原先选中的“指定请求”自动取消。不同问题请使用不同的 `name`

<DemoExample>

<ClientOnly>
  <RadioDemo />
</ClientOnly>

<template #source>

<<< @/examples/RadioDemo.vue

</template>

</DemoExample>

## 单选框组 {#radio-group}

将选中值绑定到 `ZRadioGroup`，通过 `options` 创建选项，也可在默认插槽内放置 `ZRadio`。按 Tab 进入单选框组，方向键循环选择可用项，空格键选中当前项

<DemoExample>

<ClientOnly>
  <RadioGroupDemo />
</ClientOnly>

<template #source>

<<< @/examples/RadioGroupDemo.vue

</template>

</DemoExample>

## 禁用状态

点击 CSV 或 JSON 切换格式，再开启“锁定导出格式”。组上的 `disabled` 会保留当前选择并禁用全部选项。解除锁定后，Excel 仍因自身的禁用标记不可选

示例通过 `props` 映射接口字段，`code` 对应值，`title` 对应显示文字，`unavailable` 对应禁用状态。`type="button"` 只用于 `options` 生成的选项

<DemoExample>

<ClientOnly>
  <RadioDisabledDemo />
</ClientOnly>

<template #source>

<<< @/examples/RadioDisabledDemo.vue

</template>

</DemoExample>

## Radio API {#api}

按需导入使用 `@codex-proxy/ui/radio`。选项值 `RadioValue` 支持 `string`、`number`、`boolean`，数字和同名字符串分别匹配

### 属性

| 属性             | 说明                                 | 类型                            | 默认值 |
| ---------------- | ------------------------------------ | ------------------------------- | ------ |
| `v-model`        | 独立使用时的当前选中值               | `RadioValue`                    | —      |
| `value`          | 组内唯一的选项值，未指定时使用 label | `RadioValue`                    | —      |
| `name`           | 原生分组名，组内统一由单选框组提供   | `string`                        | —      |
| `label`          | 可见标签，隐藏名称使用 `aria-label`  | `string` / `number` / `boolean` | —      |
| `size`           | 尺寸，优先于组尺寸                   | `ComponentSize`                 | 继承   |
| `disabled`       | 禁用此项，组禁用仍生效               | `boolean`                       | 继承   |
| `validate-event` | 独立使用时触发表单校验               | `boolean`                       | `true` |

### 事件

| 事件                | 参数         | 说明                 |
| ------------------- | ------------ | -------------------- |
| `update:modelValue` | `RadioValue` | 独立使用时更新选中值 |
| `change`            | `RadioValue` | 用户选中此项         |
| `focus / blur`      | `FocusEvent` | 原生控件焦点变化     |

### 插槽

| 名称 | 说明                           |
| ---- | ------------------------------ |
| 默认 | 自定义可见标签，优先于 `label` |

### 实例

| 方法      | 说明     |
| --------- | -------- |
| `focus()` | 聚焦控件 |
| `blur()`  | 移出焦点 |

## RadioGroup API {#radio-group-api}

使用 `ZFormItem` 的标签为整组命名，也可以传入 `aria-label` 或 `aria-labelledby`。必填和错误信息归整个字段，组内移动焦点不会触发失焦校验

### 属性

| 属性                | 说明                                                    | 类型                                                    | 默认值    |
| ------------------- | ------------------------------------------------------- | ------------------------------------------------------- | --------- |
| `v-model`           | 当前选中值                                              | `RadioValue`                                            | 未选中    |
| `options`           | 选项数据，每项提供 `value`、`label` 和可选的 `disabled` | `RadioOption[]` 或自定义对象数组                        | —         |
| `type`              | options 的显示方式                                      | `'radio'` / `'button'`                                  | `'radio'` |
| `fill / text-color` | 按钮选中时的背景色和文字颜色                            | `string`                                                | 主题色    |
| `props`             | 自定义选项字段名                                        | `{ value?: string, label?: string, disabled?: string }` | 同名字段  |
| `id`                | 分组容器的原生标识                                      | `string`                                                | 自动生成  |
| `name`              | 原生分组名，同一表单中的不同组应使用不同名称            | `string`                                                | 自动生成  |
| `aria-label`        | 整组的可访问名称                                        | `string`                                                | —         |
| `size`              | 选项尺寸                                                | `ComponentSize`                                         | 继承      |
| `disabled`          | 禁用整组                                                | `boolean`                                               | 继承      |
| `validate-event`    | 选中值变化或焦点离开整组时触发表单校验                  | `boolean`                                               | `true`    |

### 事件

| 事件                | 参数         | 说明                   |
| ------------------- | ------------ | ---------------------- |
| `update:modelValue` | `RadioValue` | 更新选中值             |
| `change`            | `RadioValue` | 用户切换选项后返回新值 |

### 插槽

| 名称 | 说明                                                      |
| ---- | --------------------------------------------------------- |
| 默认 | 放置 `ZRadio`，可嵌套布局元素。提供插槽时优先于 `options` |

### 实例

| 方法      | 说明                                         |
| --------- | -------------------------------------------- |
| `focus()` | 聚焦首个可用的已选项，没有时聚焦首个可用选项 |
| `blur()`  | 移出焦点                                     |

## CSS 类名

| 选择器                                                                      | 位置                                |
| --------------------------------------------------------------------------- | ----------------------------------- |
| `.z-radio`                                                                  | 包裹单选框的 `label`                |
| `.z-radio--small`、`.z-radio--default`、`.z-radio--large`                   | 根节点的实际尺寸                    |
| `.z-radio.is-disabled`、`.z-radio.is-invalid`                               | 根节点的禁用、校验失败状态          |
| `.z-radio--button`                                                          | 按钮模式的选项根节点                |
| `.z-radio.is-checked`                                                       | 选中时的根节点                      |
| `.z-radio__input`                                                           | 原生 `input`                        |
| `.z-radio__label`                                                           | 选项文字或插槽内容的容器            |
| `.z-radio__indicator`、`.z-radio__dot`                                      | 普通模式的圆框、选中圆点            |
| `.z-radio-group`                                                            | 单选框组根节点                      |
| `.z-radio-group--small`、`.z-radio-group--default`、`.z-radio-group--large` | 根节点的实际尺寸                    |
| `.z-radio-group.is-disabled`、`.z-radio-group.is-invalid`                   | 根节点的禁用、校验失败状态          |
| `.z-radio-group--button`                                                    | 通过 `options` 渲染按钮时的组根节点 |
