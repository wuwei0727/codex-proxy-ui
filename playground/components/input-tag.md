<script setup lang="ts">
import InputTagDemo from '../examples/InputTagDemo.vue'
import InputTagCollapseDemo from '../examples/InputTagCollapseDemo.vue'
import InputTagDragDemo from '../examples/InputTagDragDemo.vue'
import InputTagTriggerDemo from '../examples/InputTagTriggerDemo.vue'
import InputTagLimitDemo from '../examples/InputTagLimitDemo.vue'
</script>

# InputTag 标签输入

将多个输入值保存为可单独移除的标签。

## 基础用法

输入文字确认后才会写入绑定的字符串数组。

输入 `30 8 * * 1,3,5` 后按回车。组件去掉首尾空白，保留中间的空格和逗号，整行形成一个标签。纯空白不会添加，输入为空时按退格删除最后一项

默认离开控件时也会确认草稿。需要在提交表单前主动确认，可通过实例调用 `commit()`

<DemoExample>

<ClientOnly>
  <InputTagDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputTagDemo.vue

</template>

</DemoExample>

## 折叠标签 {#collapse-tags}

开启 `collapse-tags` 后，放不下的标签会收进 `+N`。拖动滑块缩窄输入框，打开 `+N` 浮层即可查看和移除隐藏项。设置 `max-collapse-tags` 可以进一步限制可见数量，折叠不会改变绑定数组

<DemoExample>

<ClientOnly>
  <InputTagCollapseDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputTagCollapseDemo.vue

</template>

</DemoExample>

## 拖动排序 {#draggable}

拖动标签时，相邻标签会滑动让位。松手后，下方显示新的发布顺序。监听 `change` 获取列表，监听 `drag-tag` 获取拖动方向和索引。

<DemoExample>

<ClientOnly>
  <InputTagDragDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputTagDragDemo.vue

</template>

</DemoExample>

## 空格添加 {#trigger}

`trigger="Space"` 将确认键换为空格。输入“测试”后按空格会添加标签。再输入“生产”后直接按 Tab，因为示例设置了 `:save-on-blur="false"`，未确认的草稿会被丢弃

<DemoExample>

<ClientOnly>
  <InputTagTriggerDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputTagTriggerDemo.vue

</template>

</DemoExample>

## 数量限制 {#max}

添加第三个环境后，输入区暂停编辑。移除一项后可以继续添加，清空按钮会同时移除已确认的标签和草稿。`max` 限制用户新增的数量，不会裁剪外部传入的数组

<DemoExample>

<ClientOnly>
  <InputTagLimitDemo />
</ClientOnly>

<template #source>

<<< @/examples/InputTagLimitDemo.vue

</template>

</DemoExample>

## InputTag API {#api}

### 属性

| 属性                    | 说明                           | 类型                              | 默认值      |
| ----------------------- | ------------------------------ | --------------------------------- | ----------- |
| `validate-event`        | 随控件事件触发表单校验         | `boolean`                         | `true`      |
| `v-model`               | 已确认的标签，按显示顺序排列   | `string[]`                        | `[]`        |
| `placeholder`           | 没有标签时的输入提示           | `string`                          | —           |
| `size`                  | 尺寸                           | `'small' \| 'default' \| 'large'` | `'default'` |
| `max`                   | 最多可添加的标签数             | `number`                          | 不限        |
| `trigger`               | 确认标签的按键                 | `'Enter' \| 'Space'`              | `'Enter'`   |
| `collapse-tags`         | 将一行放不下的标签折叠为 +N    | `boolean`                         | `false`     |
| `max-collapse-tags`     | 限制可见数量，空间不足时可更少 | `number`                          | 按宽度      |
| `collapse-tags-tooltip` | 展开浮层查看或移除隐藏项       | `boolean`                         | `false`     |
| `draggable`             | 可拖动可见标签改变顺序         | `boolean`                         | `false`     |
| `save-on-blur`          | 离开控件时确认草稿             | `boolean`                         | `true`      |
| `clearable`             | 提供清空按钮                   | `boolean`                         | `false`     |
| `disabled / readonly`   | 禁用或只读                     | `boolean`                         | `false`     |

`class`、`style` 作用于外层；`id`、ARIA 属性传给实际输入框，可配合 `ZFormItem` 关联标签与校验信息

### 事件

| 事件                | 参数                           | 说明                                                |
| ------------------- | ------------------------------ | --------------------------------------------------- |
| `update:modelValue` | `tags: string[]`               | 请求更新标签列表                                    |
| `change`            | `tags: string[]`               | 用户添加、删除、清空或重排标签                      |
| `add-tag`           | `tag: string`                  | 添加标签                                            |
| `remove-tag`        | `tag: string, index: number`   | 删除标签                                            |
| `drag-tag`          | `oldIndex, newIndex, position` | 拖动排序，索引从 0 开始，位置为 `before` 或 `after` |
| `clear`             | 无                             | 清空标签和草稿                                      |
| `focus / blur`      | `event: FocusEvent`            | 控件获得或失去焦点                                  |

### 插槽

| 名称     | 说明       |
| -------- | ---------- |
| `prefix` | 输入区前缀 |
| `suffix` | 输入区后缀 |

### 实例

| 方法       | 说明         |
| ---------- | ------------ |
| `focus()`  | 聚焦输入框   |
| `commit()` | 确认当前草稿 |
| `clear()`  | 清空内容     |

## CSS 类名

| 选择器                                                                | 位置                           |
| --------------------------------------------------------------------- | ------------------------------ |
| `.z-input-tag`                                                        | 标签输入框根节点               |
| `.z-input-tag--small`、`.z-input-tag--default`、`.z-input-tag--large` | 根节点的实际尺寸               |
| `.z-input-tag.is-disabled`、`.z-input-tag.is-invalid`                 | 根节点的禁用、校验失败状态     |
| `.z-input-tag.is-readonly`                                            | 根节点的只读状态               |
| `.z-input-tag.is-full`                                                | 标签数达到上限时的根节点       |
| `.z-input-tag__prefix`、`.z-input-tag__suffix`                        | 前缀、后缀容器                 |
| `.z-input-tag__list`                                                  | 标签与输入框的容器             |
| `.z-input-tag__tag`                                                   | 列表中可见的标签               |
| `.z-input-tag__field`                                                 | 输入新标签的原生 `input`       |
| `.z-input-tag__clear`                                                 | 清空按钮                       |
| `.z-tag-overflow`、`.z-tag-overflow.is-open`                          | 折叠标签的数量提示及其展开状态 |
| `.z-tag-overflow__trigger`                                            | 开启折叠提示时的触发按钮       |
| `.z-tag-overflow__panel`、`.z-tag-overflow__tag`                      | 展开的浮层和其中的标签         |
