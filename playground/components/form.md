<script setup lang="ts">
import FormDescriptionDemo from '../examples/FormDescriptionDemo.vue'
import FormSizeDemo from '../examples/FormSizeDemo.vue'
import FormDemo from '../examples/FormDemo.vue'
</script>

# Form 表单

收集、校验和提交表单数据。

## 基础用法

在 `ZForm` 上提供可写的 `model`，每个 `ZFormItem` 的 `prop` 对应模型中的字段路径，内部控件用 `v-model` 编辑同一字段

先点“校验并保存”，焦点会移到尚未选择的执行方式。选定后再次保存，示例通过 `setInitialValues(model)` 在本地更新重置基准。修改名称后点“重置”，可恢复刚才保存的内容。点击“清空校验”只移除校验反馈，保留输入

<DemoExample wide>

<ClientOnly>
  <FormDemo />
</ClientOnly>

<template #source>

<<< @/examples/FormDemo.vue

</template>

</DemoExample>

## 尺寸与提交校验 {#sizes}

切换上方尺寸，观察输入框、选择器和按钮随 `ZConfigProvider` 一起变化。也可以在 `ZForm` 上单独指定 `size`。示例中“接收摘要”通过 `ZFormItem` 固定小尺寸，重置按钮显式指定默认尺寸

以下示例使用 `:validate-event="false"` 关闭控件的事件校验，提交时调用 `validate()`。配合 `:show-message="false"`，无效字段只显示错误态

<DemoExample wide>

<ClientOnly>
  <FormSizeDemo />
</ClientOnly>

<template #source>

<<< @/examples/FormSizeDemo.vue

</template>

</DemoExample>

## 字段说明溢出提示 {#description-overflow}

字段说明默认换行。开启单行显示后，只有放不下的说明会显示省略号。悬停或用 Tab 聚焦约 500 毫秒可查看全文，触屏可直接点按。按 Esc 关闭提示。字段标签和校验错误保留原来的排版

切换「区域内单行显示说明」查看 [ZConfigProvider](./config-provider.md#api) 的作用范围。开启「此表单始终换行」后，当前表单会覆盖上层配置

<DemoExample>

<ClientOnly>
  <FormDescriptionDemo />
</ClientOnly>

<template #source>

<<< @/examples/FormDescriptionDemo.vue

</template>

</DemoExample>

## 统一禁用

在 `ZForm` 上设置 `disabled`，表单内的输入、选择、开关和按钮都会跟随表单切换。控件显式设置的 `disabled` 优先。示例中“禁用表单”开关设置了 `:disabled="false"`，锁定其他控件后仍可用它解除禁用。加载中、只读和选项自身的限制仍然生效

## 标签对齐

设置 `label-position` 调整标签位置。水平布局使用 `label-width="auto"` 可按最长标签对齐。多个控件共用一个标签时，需分别提供可访问名称。

单个原生控件通过 `label for` 关联。Segmented 等分组控件使用可见文字与 `aria-labelledby` 关联，显式 `aria-label` 可覆盖组名称；帮助、错误和必填状态仍传递给整个组。`focusField()` 聚焦原生控件或组内当前可通过 Tab 访问的选项

## 校验规则

通过 `rules` 设置[校验规则](https://github.com/react-component/async-validator#rules)，使用 `trigger` 指定 `blur` 或 `change`。调用 `validate()` 可检查整个表单。只校验一个字段时使用 `validateField('name')`。如果只需要清除该字段的错误，使用 `clearValidate('name')`

## Form API {#api}

### 属性 {#zform}

| 属性                                | 说明                             | 类型                               | 默认值                 |
| ----------------------------------- | -------------------------------- | ---------------------------------- | ---------------------- |
| `size`                              | 组件尺寸，未指定时继承           | `ComponentSize`                    | 继承                   |
| `disabled`                          | 统一禁用，控件显式设置优先       | `boolean`                          | `false`                |
| `model`                             | 校验与重置操作的业务模型         | `object`                           | —                      |
| `rules`                             | 按字段路径配置的规则             | `FormRules<T>`                     | —                      |
| `label-position`                    | 标签位置                         | `'left' \| 'right' \| 'top'`       | `'top'`                |
| `label-width`                       | 横向标签列宽度                   | `string \| number`                 | `'auto'`               |
| `show-message`                      | 显示字段错误信息                 | `boolean`                          | `true`                 |
| `show-description-overflow-tooltip` | 单行显示说明，溢出时提示全文     | `boolean`                          | 继承，默认 `false`     |
| `validate-on-rule-change`           | 规则变化时重新校验               | `boolean`                          | `true`                 |
| `scroll-to-error`                   | 提交校验失败时滚动到首个错误字段 | `boolean`                          | `false`                |
| `scroll-into-view-options`          | 滚动选项                         | `boolean \| ScrollIntoViewOptions` | `{ block: 'nearest' }` |
| `focus-on-error`                    | 提交校验失败时聚焦首个错误字段   | `boolean`                          | `false`                |
| `label-suffix`                      | 默认字段标签的后缀               | `string`                           | `''`                   |
| `hide-required-asterisk`            | 隐藏星号，保留必填语义           | `boolean`                          | `false`                |
| `require-asterisk-position`         | 必填星号位置                     | `'left' \| 'right'`                | `'right'`              |

`ZForm` 支持原生 `<form>` 属性，并阻止浏览器默认提交。要使用组件的校验规则，请添加 `novalidate`，再在 `submit` 事件中校验和保存数据

### 事件

| 事件       | 参数                     | 说明               |
| ---------- | ------------------------ | ------------------ |
| `validate` | `prop, isValid, message` | 字段完成校验后触发 |

### 插槽

| 名称 | 说明             |
| ---- | ---------------- |
| 默认 | 表单字段与操作区 |

### 实例

| 方法                               | 说明                                     |
| ---------------------------------- | ---------------------------------------- |
| `validate(callback?)`              | 校验全部字段，返回 `Promise<boolean>`    |
| `validateField(props?, callback?)` | 校验全部或指定字段                       |
| `resetFields(props?)`              | 恢复字段初值并清空组件校验状态           |
| `clearValidate(props?)`            | 清空全部或指定字段的组件错误，不修改模型 |
| `scrollToField(prop)`              | 滚动到字段                               |
| `focusField(prop)`                 | 聚焦实际控件                             |
| `getField(prop)`                   | 返回指定字段的上下文                     |
| `setInitialValues(model)`          | 更新重置基准，不修改当前模型             |

| 属性     | 说明           |
| -------- | -------------- |
| `fields` | 已登记字段列表 |

未传 callback 时，校验通过 resolve `true`，失败 reject 按字段组织的错误对象；传入 callback 时调用 `(isValid, invalidFields?)`，失败 resolve `false`。后一次校验、清空或卸载使旧的异步结果失效，被取代的校验返回 `false`

`props` 支持字段名、字段名列表或嵌套路径列表，如 `['name', 'user.email']`、`[['user', 'email']]`；省略或空数组表示全部字段

重置时，表单会将字段恢复到首次挂载时的值。异步加载数据后，调用 `setInitialValues(model)` 可更新这些初始值。请确保传入的 `model` 可写

`clearValidate` 不修改调用方提供的 `error / validate-status`

## FormItem API {#formitem-api}

### 属性 {#zformitem}

| 属性                          | 说明                                               | 类型                                         | 默认值     |
| ----------------------------- | -------------------------------------------------- | -------------------------------------------- | ---------- |
| `size`                        | 组件尺寸，未指定时继承                             | `ComponentSize`                              | 继承       |
| `prop`                        | 模型字段路径，如 `user.name` 或 `['user', 'name']` | `string \| string[]`                         | —          |
| `rules`                       | 与表单规则合并的字段规则                           | `FormRule \| FormRule[]`                     | —          |
| `label-position`              | 标签位置                                           | `'' \| 'left' \| 'right' \| 'top'`           | 继承 Form  |
| `label-width`                 | 标签列宽度                                         | `string \| number`                           | 继承 Form  |
| `for`                         | 标签关联的控件 ID                                  | `string`                                     | 自动关联   |
| `label / description / error` | 标签、帮助与外部错误；外部错误优先                 | `string`                                     | —          |
| `required`                    | 覆盖必填规则与标记                                 | `boolean`                                    | 由规则推导 |
| `show-message`                | 显示错误信息                                       | `boolean`                                    | 继承 Form  |
| `validate-status`             | 外部校验状态                                       | `'' \| 'validating' \| 'success' \| 'error'` | 自动       |

### 插槽

| 名称          | 说明             |
| ------------- | ---------------- |
| 默认          | 字段控件         |
| `label`       | 自定义标签       |
| `label-extra` | 标签旁的辅助内容 |
| `extra`       | 字段辅助内容     |

### 实例

| 方法                                           | 说明                       |
| ---------------------------------------------- | -------------------------- |
| `validate(trigger?, callback?)`                | 校验当前字段               |
| `resetField()`                                 | 恢复字段初值并清空校验状态 |
| `clearValidate()`                              | 清空组件维护的校验状态     |
| `setInitialValue(value)` / `getInitialValue()` | 设置或读取重置基准         |
| `focus()`                                      | 聚焦字段控件               |
| `scrollIntoView(options?)`                     | 滚动到当前字段             |

| 属性                                | 说明               |
| ----------------------------------- | ------------------ |
| `validateState` / `validateMessage` | 当前校验状态与提示 |
| `fieldValue`                        | 当前字段值         |

## CSS 类名

| 选择器                                                                             | 位置                               |
| ---------------------------------------------------------------------------------- | ---------------------------------- |
| `.z-form`                                                                          | 原生 `form`                        |
| `.z-form--small`、`.z-form--default`、`.z-form--large`                             | 根节点的实际尺寸                   |
| `.z-form--label-top`、`.z-form--label-left`、`.z-form--label-right`                | 表单设置的标签位置                 |
| `.z-form.is-disabled`                                                              | 表单统一禁用时的根节点             |
| `.z-form-item`                                                                     | 表单项根节点                       |
| `.z-form-item--small`、`.z-form-item--default`、`.z-form-item--large`              | 根节点的实际尺寸                   |
| `.z-form-item--label-top`、`.z-form-item--label-left`、`.z-form-item--label-right` | 表单项实际使用的标签位置           |
| `.z-form-item.is-required`                                                         | 必填的表单项                       |
| `.z-form-item.is-validating`、`.z-form-item.is-success`、`.z-form-item.is-error`   | 校验中、校验成功、校验失败的表单项 |
| `.z-form-item__label`、`.z-form-item__asterisk`                                    | 标签、必填星号                     |
| `.z-form-item__extra`                                                              | `extra` 插槽的容器                 |
| `.z-form-item__content`                                                            | 包含说明、控件和错误提示的内容区   |
| `.z-form-item__description`、`.z-form-item__error`                                 | 字段说明、错误提示                 |
