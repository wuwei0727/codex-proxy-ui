<script setup lang="ts">
import TreeSelectDemo from '../examples/TreeSelectDemo.vue'
import TreeSelectMultipleDemo from '../examples/TreeSelectMultipleDemo.vue'
import TreeSelectParentDemo from '../examples/TreeSelectParentDemo.vue'
</script>

# TreeSelect 树形选择器

从下拉树中选择一个或多个节点。

## 搜索与单选

通过 `v-model` 绑定节点键，默认读取 `value` 字段。键值须在整棵树中唯一。

开启 `filterable` 后输入「南京」，按方向键定位，按 Enter 选中，按 Escape 关闭。再次打开时，选中项以底色突出。

默认点击父节点展开分支，选中叶节点后关闭面板。启用 `check-strictly` 后可以选择父节点，点击箭头仍可展开。

<DemoExample>

<ClientOnly>
  <TreeSelectDemo />
</ClientOnly>

<template #source>

<<< @/examples/TreeSelectDemo.vue

</template>

</DemoExample>

## 把父目录作为选项

选择文件的目标目录时，父级和子级都可以作为结果。开启 `check-strictly` 后点击「文档」文字可直接选中父目录，点击箭头则只展开目录。再选择「手册」，对比下方的目录键。「归档」为禁用项。

<DemoExample>

<ClientOnly>
  <TreeSelectParentDemo />
</ClientOnly>

<template #source>

<<< @/examples/TreeSelectParentDemo.vue

</template>

</DemoExample>

## 多选与自定义字段

通过 `node-key` 指定键字段，用 `props` 映射标签和子节点。多选时勾选父节点会提交可选叶子的键。设置 `check-strictly` 后仅切换被勾选的节点

<DemoExample>

<ClientOnly>
  <TreeSelectMultipleDemo />
</ClientOnly>

<template #source>

<<< @/examples/TreeSelectMultipleDemo.vue

</template>

</DemoExample>

## TreeSelect API {#api}

### 属性

节点数据、展开、勾选和 `filter-node-method` 的配置见 [Tree API](./tree.md#api)。选择结果由 `v-model` 管理。单选开启勾选框后，勾选父节点会选中首个可选叶子，已选中该分支内的叶子时再次勾选会清空选择

| 属性                           | 说明                                                                       | 类型                                   | 默认值             |
| ------------------------------ | -------------------------------------------------------------------------- | -------------------------------------- | ------------------ |
| `v-model`                      | 单选绑定一个键，多选绑定数组，单选清空为 `undefined`，多选清空时保留禁用项 | `TreeKey \| TreeKey[]`                 | —                  |
| `value-key`                    | 键字段名，优先使用 `node-key`                                              | `string`                               | `'value'`          |
| `multiple`                     | 多选                                                                       | `boolean`                              | `false`            |
| `clearable`                    | 允许清空                                                                   | `boolean`                              | `false`            |
| `disabled`                     | 禁用控件，默认继承表单                                                     | `boolean`                              | `false`            |
| `size`                         | 控件尺寸                                                                   | `'small' \| 'default' \| 'large'`      | 继承表单或全局尺寸 |
| `placeholder`                  | 输入占位文案                                                               | `string`                               | 语言包             |
| `filterable`                   | 支持输入筛选，默认忽略标签大小写                                           | `boolean`                              | `false`            |
| `filter-method`                | 由调用方按关键词更新数据，优先于本地筛选                                   | `(query: string) => void`              | —                  |
| `reserve-keyword`              | 搜索多选后保留关键词                                                       | `boolean`                              | `true`             |
| `no-data-text / no-match-text` | 空数据和搜索无结果时的文案                                                 | `string`                               | 语言包             |
| `collapse-tags`                | 折叠多选标签                                                               | `boolean`                              | `false`            |
| `max-collapse-tags`            | 折叠时保留的标签数量                                                       | `number`                               | `1`                |
| `collapse-tags-tooltip`        | 显示折叠标签的详情浮层                                                     | `boolean`                              | `false`            |
| `validate-event`               | 触发表单校验                                                               | `boolean`                              | `true`             |
| `teleported`                   | 将面板挂载到页面主体                                                       | `boolean`                              | `true`             |
| `popper-class`                 | 添加到树形下拉面板外层的类名                                               | `string \| object \| array \| boolean` | `''`               |

### 事件

除 [Tree 的节点事件](./tree.md#api) 外，还支持以下事件

| 事件                         | 参数         | 说明                   |
| ---------------------------- | ------------ | ---------------------- |
| `update:modelValue / change` | 当前模型值   | 更新模型和通知选择变化 |
| `remove-tag`                 | 节点键       | 移除多选标签           |
| `clear`                      | 无           | 清空选择               |
| `visible-change`             | `boolean`    | 面板显隐变化           |
| `focus / blur`               | `FocusEvent` | 输入控件获得或失去焦点 |

### 插槽

| 名称     | 说明                                  |
| -------- | ------------------------------------- |
| 默认     | 接收 `{ node, data }`，自定义节点内容 |
| `empty`  | 无数据或筛选无结果时的内容            |
| `prefix` | 选择框前缀                            |

### 实例

| 方法      | 说明     |
| --------- | -------- |
| `focus()` | 聚焦控件 |
| `blur()`  | 移出焦点 |

| 属性      | 说明                     |
| --------- | ------------------------ |
| `treeRef` | 面板打开时可访问的树实例 |

## CSS 类名

下拉面板默认挂载到 `body`，可直接用 `.z-tree-select__dropdown .z-tree__node` 定位节点。节点状态见 [Tree 的 CSS 类名](./tree.md#css-类名)

| 选择器                                                                      | 位置                                       |
| --------------------------------------------------------------------------- | ------------------------------------------ |
| `.z-tree-select`                                                            | 树选择器根节点                             |
| `.z-tree-select--small`、`.z-tree-select--default`、`.z-tree-select--large` | 根节点的实际尺寸                           |
| `.z-tree-select.is-disabled`、`.z-tree-select.is-invalid`                   | 根节点的禁用、校验失败状态                 |
| `.z-tree-select.is-open`                                                    | 下拉面板展开时的根节点                     |
| `.z-tree-select.is-multiple`、`.z-tree-select.is-filterable`                | 多选、可筛选模式的根节点                   |
| `.z-tree-select__wrapper`                                                   | 选择框的可见外框                           |
| `.z-tree-select__prefix`                                                    | 前缀容器                                   |
| `.z-tree-select__selection`                                                 | 选中内容和搜索词的显示区域                 |
| `.z-tree-select__indicator`、`.z-tree-select__icon`                         | 尾部操作区、下拉图标                       |
| `.z-tree-select__clear`                                                     | 清空按钮                                   |
| `.z-tree-select__trigger`                                                   | 用于触发下拉面板和输入搜索词的原生 `input` |
| `.z-tree-select__tag`                                                       | 多选时可见的标签                           |
| `.z-tree-select__dropdown`                                                  | 下拉面板内容的滚动容器                     |
| `.z-tree-select__tree`                                                      | 滚动容器内的树根节点                       |
| `.z-tag-overflow`、`.z-tag-overflow.is-open`                                | 折叠标签的数量提示及其展开状态             |
| `.z-tag-overflow__trigger`                                                  | 开启折叠提示时的触发按钮                   |
| `.z-tag-overflow__panel`、`.z-tag-overflow__tag`                            | 展开的浮层和其中的标签                     |
