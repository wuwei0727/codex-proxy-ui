<script setup lang="ts">
import SelectBasicDemo from '../examples/SelectBasicDemo.vue'
import SelectFilterableDemo from '../examples/SelectFilterableDemo.vue'
import SelectGroupedDemo from '../examples/SelectGroupedDemo.vue'
import SelectCreateDemo from '../examples/SelectCreateDemo.vue'
import SelectMultipleDemo from '../examples/SelectMultipleDemo.vue'
import SelectCollapseDemo from '../examples/SelectCollapseDemo.vue'
import SelectRemoteDemo from '../examples/SelectRemoteDemo.vue'
</script>

# Select 选择器

从下拉列表中选择一项或多项。

## 基础用法

使用 `v-model` 绑定选中项的 `value`，通过 `options` 提供选项。

<DemoExample>

<ClientOnly>
  <SelectBasicDemo />
</ClientOnly>

<template #source>

<<< @/examples/SelectBasicDemo.vue

</template>

</DemoExample>

## 筛选选项 {#filterable}

设置 `filterable` 后，可直接在选择框内输入关键词，按名称或说明筛选选项。用方向键定位，按回车选中。

<DemoExample>

<ClientOnly>
  <SelectFilterableDemo />
</ClientOnly>

<template #source>

<<< @/examples/SelectFilterableDemo.vue

</template>

</DemoExample>

## 远程搜索与空结果

输入「华」查看三个结果，再输入「华东」缩小范围。等候选项出现后按 Enter 即可选中首个可用项。输入「西」可以查看空结果。

启用 `filterable` 和 `remote` 后，组件默认等待 300 毫秒再调用 `remote-method`。示例用定时器模拟接口并取消上次待处理的查询。接入真实接口时应中止过期请求或校验请求顺序，避免旧结果覆盖新关键词。

<DemoExample>

<ClientOnly>
  <SelectRemoteDemo />
</ClientOnly>

<template #source>

<<< @/examples/SelectRemoteDemo.vue

</template>

</DemoExample>

## 选项分组与选中标签 {#grouping}

`options` 可以混排普通选项和分组。分组使用 `label` 和 `options`，设置 `disabled` 可禁用整组。筛选后只显示仍有匹配项的组。用 `#label` 单独设置选中内容的显示方式

<DemoExample>

<ClientOnly>
  <SelectGroupedDemo />
</ClientOnly>

<template #source>

<<< @/examples/SelectGroupedDemo.vue

</template>

</DemoExample>

## 多选 {#multiple}

设置 `multiple` 可选择多项，绑定值为数组。

<DemoExample>

<ClientOnly>
  <SelectMultipleDemo />
</ClientOnly>

<template #source>

<<< @/examples/SelectMultipleDemo.vue

</template>

</DemoExample>

## 折叠标签 {#collapse-tags}

设置 `collapse-tags` 折叠已选项，搭配 `collapse-tags-tooltip` 可查看隐藏标签。

<DemoExample>

<ClientOnly>
  <SelectCollapseDemo />
</ClientOnly>

<template #source>

<<< @/examples/SelectCollapseDemo.vue

</template>

</DemoExample>

## 创建选项与自定义标签 {#allow-create}

同时开启 `filterable` 和 `allow-create`，输入新名称后点击候选项，或用方向键定位后按回车。开启 `default-first-option` 后可直接按回车

新选项使用输入的字符串作为值和名称，纯空白输入不会创建选项。创建只更新选中值，若希望该选项长期出现在列表中，由调用方更新 `options`

<DemoExample>

<ClientOnly>
  <SelectCreateDemo />
</ClientOnly>

<template #source>

<<< @/examples/SelectCreateDemo.vue

</template>

</DemoExample>

## Select API {#api}

### 属性

| 属性                                                   | 说明                                                                   | 类型                                                  | 默认值                  |
| ------------------------------------------------------ | ---------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------- |
| `validate-event`                                       | 随控件事件触发表单校验                                                 | `boolean`                                             | `true`                  |
| `multiple-limit`                                       | 多选可选数量上限，0 表示不限                                           | `number`                                              | `0`                     |
| `no-match-text`                                        | 搜索无匹配时的文案                                                     | `string`                                              | 语言包                  |
| `loading-text`                                         | 加载时的文案                                                           | `string`                                              | 语言包                  |
| `v-model`                                              | Value 为 string 或 number；单选空值 undefined，多选空值 []，0 是有效值 | `Value \| undefined` 或 `Value[]`                     | 必填                    |
| `options`                                              | 普通选项或分组，所有选项的 value 需唯一                                | `(SelectOption<Value> \| SelectOptionGroup<Value>)[]` | 必填                    |
| `size`                                                 | 组件尺寸                                                               | `'small' \| 'default' \| 'large'`                     | `'default'`             |
| `multiple`                                             | 开启多选                                                               | `boolean`                                             | `false`                 |
| `disabled / loading / filterable / clearable / remote` | 禁用、加载、搜索、清空、外部筛选                                       | `boolean`                                             | `false`                 |
| `allow-create`                                         | 可搜索时允许创建新选项，已有名称或值不会重复创建                       | `boolean`                                             | `false`                 |
| `default-first-option`                                 | 搜索或远程模式下优先定位首个可选项，可直接按回车选中                   | `boolean`                                             | `false`                 |
| `remote-method`                                        | 远程搜索回调，接收最后一次输入的关键词                                 | `(query: string) => void`                             | —                       |
| `debounce`                                             | 远程搜索的防抖时间（毫秒），0 表示立即调用                             | `number`                                              | `300`                   |
| `placeholder / no-data-text`                           | 占位和空状态                                                           | `string`                                              | `'请选择' / '暂无选项'` |
| `collapse-tags / collapse-tags-tooltip`                | 折叠标签与溢出提示                                                     | `boolean`                                             | `false`                 |
| `max-collapse-tags`                                    | 至少显示一个标签                                                       | `number`                                              | `1`                     |
| `filter-method`                                        | 自定义搜索，调用方更新选项，优先于远程回调                             | `(query: string) => void`                             | —                       |
| `reserve-keyword`                                      | 可搜索多选修改选中值后保留关键词，创建新项后始终清空                   | `boolean`                                             | `true`                  |
| `suffix-icon / clear-icon`                             | 下拉和清空图标                                                         | `string \| Component`                                 | `ChevronDown` / `X`     |

`SelectOption` 包含 `label`、`value`，可选 `description` 和 `disabled`。`SelectOptionGroup` 包含 `label` 和一层普通选项 `options`，可选 `disabled`。多选时清空或删除标签会保留禁用项

空列表使用 `no-data-text`。搜索无结果使用 `no-match-text`。

`remote` 模式下，`query-change` 随输入立即发出，可用于取消旧请求。`remote-method` 在停止输入后调用，关闭菜单会取消等待中的回调。分页由 `end-reached` 触发。通过 `ZFormItem` 或 `aria-label` 为控件命名

### 事件

| 事件                         | 参数                          | 说明                            |
| ---------------------------- | ----------------------------- | ------------------------------- |
| `update:modelValue / change` | 当前模型值                    | 模型变化 / 用户选择、移除或清空 |
| `clear`                      | 无                            | 清空选择                        |
| `remove-tag`                 | `Value`                       | 用户移除一个标签                |
| `visible-change`             | `boolean`                     | 菜单显隐变化                    |
| `query-change`               | `string`                      | 搜索输入完成                    |
| `popup-scroll`               | `{ scrollTop, scrollLeft }`   | 下拉浮层的滚动坐标              |
| `end-reached`                | `top / bottom / left / right` | 滚动到达的边界方向              |
| `focus / blur`               | `FocusEvent`                  | 触发控件焦点变化                |

远程分页时监听 `end-reached`，方向为 `bottom`、有下一页且请求空闲时才加载。将新选项追加到原列表会保留滚动位置与键盘焦点，`loading` 用于替换整份结果时的加载提示。

### 插槽

- `prefix` 显示在选择框内容之前
- `option({ option, index, selected, disabled })` 自定义选项内容，索引按筛选结果计算，跳过分组标题
- `label({ label, value, index })` 自定义单选内容或多选标签内的文字。索引按原选项顺序计算，当前列表外的选中值为 `-1`
- `tag({ data, selectDisabled, deleteTag })` 自定义整个多选标签区。使用 `item.currentLabel` 和 `item.isDisabled` 读取名称与禁用状态，通过 `deleteTag($event, item)` 移除标签。此时内置标签折叠和溢出提示不生效
- `empty({ search })` 自定义无匹配选项时的内容

### 实例

`focus()`、`blur()`、`clear()`、`open()`、`close()`
