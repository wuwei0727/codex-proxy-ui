<script setup lang="ts">
import AutocompleteBasicDemo from '../examples/AutocompleteBasicDemo.vue'
import AutocompleteRemoteDemo from '../examples/AutocompleteRemoteDemo.vue'
</script>

# Autocomplete 自动补全

输入文本时展示候选内容，可选中建议，也可以保留自由输入的文本。

## 基础用法 {#basic}

聚焦后显示所有城市，输入「南」查看筛选结果。上下键定位，回车填入选中的城市，Esc 收起建议。建议列表展开时可用 Home、End 定位首尾，Page Up、Page Down 每次移动十项。`fetch-suggestions` 接收当前文本和回调，筛选规则由调用方决定。

<DemoExample>

<ClientOnly>
  <AutocompleteBasicDemo />
</ClientOnly>

<template #source>

<<< @/examples/AutocompleteBasicDemo.vue

</template>

</DemoExample>

## 异步建议 {#remote}

输入「华」或 `east`，等待建议出现后按回车。`value-key` 指定填入的字段，默认插槽同时显示区域代码。示例返回 Promise，快速修改文本时只接受最近一次查询的结果。

<DemoExample>

<ClientOnly>
  <AutocompleteRemoteDemo />
</ClientOnly>

<template #source>

<<< @/examples/AutocompleteRemoteDemo.vue

</template>

</DemoExample>

## Autocomplete API {#api}

### 属性

| 属性                           | 说明                                           | 类型                                                                              | 默认值             |
| ------------------------------ | ---------------------------------------------- | --------------------------------------------------------------------------------- | ------------------ |
| `v-model / model-value`        | 当前输入值                                     | `string \| number`                                                                | `''`               |
| `placeholder`                  | 输入提示                                       | `string`                                                                          | `''`               |
| `size`                         | 输入框和建议项尺寸                             | `'small' \| 'default' \| 'large'`                                                 | 继承表单或全局配置 |
| `disabled`                     | 禁用输入和选择                                 | `boolean`                                                                         | 继承表单           |
| `readonly`、`clearable`        | 只读、允许清空                                 | `boolean`                                                                         | `false`            |
| `fetch-suggestions`            | 建议数组或查询函数，固定数组直接展示           | `AutocompleteFetchSuggestions<T>`                                                 | —                  |
| `value-key`                    | 默认展示和选中后写入的字段名                   | `string`                                                                          | `'value'`          |
| `debounce`                     | 输入后等待的毫秒数                             | `number`                                                                          | `300`              |
| `trigger-on-focus`             | 聚焦时请求建议                                 | `boolean`                                                                         | `true`             |
| `highlight-first-item`         | 收到建议时定位第一项                           | `boolean`                                                                         | `false`            |
| `loop-navigation`              | 方向键在首尾循环                               | `boolean`                                                                         | `true`             |
| `select-when-unmatched`        | 未定位建议时按回车也触发 `select`              | `boolean`                                                                         | `false`            |
| `hide-loading`                 | 隐藏加载提示                                   | `boolean`                                                                         | `false`            |
| `fit-input-width`              | 面板与输入区等宽，关闭时输入区宽度作为最小宽度 | `boolean`                                                                         | `false`            |
| `placement`                    | 面板首选位置                                   | `'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end'` | `'bottom-start'`   |
| `popper-class`、`popper-style` | 面板类名、内联样式                             | `ComponentClass`、`StyleValue`                                                    | —                  |
| `show-arrow`                   | 显示面板箭头                                   | `boolean`                                                                         | `false`            |
| `teleported`                   | 将面板移到指定容器                             | `boolean`                                                                         | `true`             |
| `append-to`                    | 面板挂载位置                                   | `string \| HTMLElement`                                                           | `'body'`           |

查询函数接收 `(query: string, done: (items: T[]) => void)`。可调用 `done(items)`，或直接返回数组及其 Promise。没有结果时传入空数组。请求失败时由调用方处理错误并结束加载。`name`、`aria-label` 等属性透传给[输入框](./input.md)。

### 事件

| 事件            | 参数                                     | 说明                                                 |
| --------------- | ---------------------------------------- | ---------------------------------------------------- |
| `focus`、`blur` | `event: FocusEvent`                      | 输入框获得、失去焦点                                 |
| `input`         | `value: string \| number`                | 输入、清空或选中建议时触发，外部赋值不触发           |
| `change`        | `value: string \| number`                | 输入框提交更改或清空时触发                           |
| `select`        | `item: T \| { value: string \| number }` | 选中时返回原对象，启用未匹配选择时返回含当前值的对象 |
| `clear`         | 无                                       | 点击清空按钮后触发                                   |

### 插槽

| 名称                | 说明                                           |
| ------------------- | ---------------------------------------------- |
| 默认                | 接收 `{ item }`，默认显示 `value-key` 指定的值 |
| `header`、`footer`  | 建议列表上方、下方的固定内容                   |
| `loading`           | 查询中的提示，默认使用语言包文案               |
| `prefix`、`suffix`  | 输入框内的前缀、后缀                           |
| `prepend`、`append` | 输入框外的前置、后置内容                       |

### 实例

| 方法                 | 说明                                                                             |
| -------------------- | -------------------------------------------------------------------------------- |
| `focus()`、`blur()`  | 聚焦、移出输入框，返回 `void`                                                    |
| `close()`            | 收起面板并作废待处理的请求，返回 `void`                                          |
| `highlight(index)`   | 按从零开始的索引定位建议，返回 `void`                                            |
| `handleSelect(item)` | 选中建议，返回 `Promise<void>`，在视图更新后完成                                 |
| `handleKeyEnter()`   | 执行回车操作，返回 `Promise<void>`，等待选中操作或安排下一次查询                 |
| `getData(query)`     | 立即请求建议，返回 `Promise<void>`。回调形式在查询函数返回后完成，结果由回调写入 |

| 属性                    | 说明                            |
| ----------------------- | ------------------------------- |
| `inputRef`、`popperRef` | 挂载后的输入框和浮层实例        |
| `activated`             | 是否处于建议交互中              |
| `loading`               | 是否正在请求建议                |
| `suggestions`           | 当前建议数组                    |
| `highlightedIndex`      | 当前定位的索引，未定位时为 `-1` |

## CSS 类名

建议面板默认挂载到 `body`，相对输入区定位。关闭 `teleported` 后面板保留在组件内。

| 选择器                                               | 位置                           |
| ---------------------------------------------------- | ------------------------------ |
| `.z-autocomplete`                                    | 根节点                         |
| `.z-autocomplete__wrapper`、`.z-autocomplete__input` | 输入区和输入框                 |
| `.z-autocomplete__popper`                            | 建议面板                       |
| `.z-autocomplete__header`、`.z-autocomplete__footer` | 提供对应插槽时的面板顶部和底部 |
| `.z-autocomplete__list`、`.z-autocomplete__item`     | 列表和建议项                   |
| `.z-autocomplete__item[aria-selected="true"]`        | 当前定位的建议项               |
| `.z-autocomplete__loading`                           | 加载提示                       |
