<script setup lang="ts">
import TreeDemo from '../examples/TreeDemo.vue'
import TreeCheckDemo from '../examples/TreeCheckDemo.vue'
import TreeRestoreDemo from '../examples/TreeRestoreDemo.vue'
</script>

# Tree 树形控件

以树形结构展示层级数据，支持展开、勾选和筛选。

## 展开与过滤

需要在表单中选择节点时可以使用 [TreeSelect](./tree-select.md)。

点击「组件」或旁边的箭头，整组子节点一起展开或收起。用方向键连续导航、输入搜索词或在系统中开启「减少动态效果」时，子节点直接显示或隐藏。

通过 `node-key` 指定全树唯一的键。调用 `filter(value)` 时，`filter-node-method` 逐个判断节点是否匹配。匹配项和它的祖先一起显示，清空关键词后恢复原来的展开状态

<DemoExample>

<ClientOnly>
  <TreeDemo />
</ClientOnly>

<template #source>

<<< @/examples/TreeDemo.vue

</template>

</DemoExample>

## 勾选节点

打开 `show-checkbox` 后，父节点和子节点默认联动。点击父节点的勾选框会切换可选的子节点，禁用的叶子保留原来的状态。只需要叶子时使用 `getCheckedKeys(true)`

<DemoExample>

<ClientOnly>
  <TreeCheckDemo />
</ClientOnly>

<template #source>

<<< @/examples/TreeCheckDemo.vue

</template>

</DemoExample>

## 恢复默认与读取半选状态

勾选「后端」，父节点会从半选变为全选。下面分别显示提交的叶子键和仅用于显示的半选父级键。点击「清空」后再点「恢复默认」，可观察两组结果如何变化。

`default-checked-keys` 用来初始化勾选。打开另一份配置或撤销修改时，可通过实例方法 `setCheckedKeys(keys)` 替换选择。

<DemoExample>

<ClientOnly>
  <TreeRestoreDemo />
</ClientOnly>

<template #source>

<<< @/examples/TreeRestoreDemo.vue

</template>

</DemoExample>

## 键盘操作

按 Tab 聚焦树。上下键移动，右键展开或进入第一个子节点，左键折叠或回到父节点。Home 和 End 移到首尾，Enter 操作当前节点，显示勾选框时按空格切换勾选

## Tree API {#api}

### 属性

| 属性                    | 说明                                     | 类型                             | 默认值                                                           |
| ----------------------- | ---------------------------------------- | -------------------------------- | ---------------------------------------------------------------- |
| `data`                  | 层级数据                                 | `TreeNodeData[]`                 | `[]`                                                             |
| `node-key`              | 键字段名。键值为字符串或数字             | `string`                         | —                                                                |
| `props`                 | 标签、子节点、禁用状态和行样式的字段映射 | `TreeFields`                     | `{ label: 'label', children: 'children', disabled: 'disabled' }` |
| `empty-text`            | 空状态文案                               | `string`                         | 语言包                                                           |
| `highlight-current`     | 高亮当前节点                             | `boolean`                        | `false`                                                          |
| `current-node-key`      | 当前节点键                               | `TreeKey`                        | —                                                                |
| `default-expand-all`    | 初始展开全部节点                         | `boolean`                        | `false`                                                          |
| `default-expanded-keys` | 初始展开的节点键                         | `TreeKey[]`                      | —                                                                |
| `auto-expand-parent`    | 展开初始节点的祖先                       | `boolean`                        | `true`                                                           |
| `expand-on-click-node`  | 点击节点内容时切换展开状态               | `boolean`                        | `true`                                                           |
| `accordion`             | 手动展开节点时折叠同一父节点下的其他分支 | `boolean`                        | `false`                                                          |
| `indent`                | 每级缩进的像素数                         | `number`                         | `18`                                                             |
| `icon`                  | 展开图标                                 | `string \| Component`            | 箭头                                                             |
| `show-checkbox`         | 显示勾选框                               | `boolean`                        | `false`                                                          |
| `default-checked-keys`  | 初始勾选的节点键                         | `TreeKey[]`                      | —                                                                |
| `check-strictly`        | 父子节点独立勾选                         | `boolean`                        | `false`                                                          |
| `check-on-click-node`   | 点击节点内容时切换勾选                   | `boolean`                        | `false`                                                          |
| `check-on-click-leaf`   | 显示勾选框时，点击叶子内容也切换勾选     | `boolean`                        | `true`                                                           |
| `filter-node-method`    | 调用 `filter` 前需提供，返回是否匹配     | `(value, data, node) => boolean` | —                                                                |

`props.children` 接受字段名。`props.label` 和 `props.disabled` 也可以使用 `(data, node)` 函数。`props.class` 接受类名，或使用函数返回类名或类名映射

### 事件

| 事件                          | 参数                           | 说明                           |
| ----------------------------- | ------------------------------ | ------------------------------ |
| `node-click`                  | `data, node, instance, event`  | 操作节点内容，独立节点实例为空 |
| `node-expand / node-collapse` | `data, node, instance`         | 展开或折叠节点                 |
| `current-change`              | `data, node`                   | 切换当前节点                   |
| `check-change`                | `data, checked, indeterminate` | 节点的勾选或半选状态发生变化   |
| `check`                       | `data, state`                  | 用户勾选后返回整棵树的状态     |

`state` 包含 `checkedKeys`、`checkedNodes`、`halfCheckedKeys` 和 `halfCheckedNodes`

### 插槽

| 名称    | 说明                                  |
| ------- | ------------------------------------- |
| 默认    | 接收 `{ node, data }`，自定义节点内容 |
| `empty` | 无数据或筛选无结果时的内容            |

### 实例

按键操作时需设置 `node-key`。当前节点与勾选状态分别管理

| 方法                                                                          | 说明                                         |
| ----------------------------------------------------------------------------- | -------------------------------------------- |
| `focus()`                                                                     | 聚焦树形控件                                 |
| `handleKeydown(event)`                                                        | 处理键盘导航和选择                           |
| `filter(value)`                                                               | 过滤节点                                     |
| `getNode(keyOrData)`                                                          | 取得节点对象                                 |
| `getCurrentKey() / getCurrentNode()`                                          | 读取当前节点键或原始数据                     |
| `setCurrentKey(key, autoExpand?) / setCurrentNode(data, autoExpand?)`         | 设置当前节点，默认展开祖先，传入 `null` 清除 |
| `getCheckedKeys(leafOnly?) / getCheckedNodes(leafOnly?, includeHalfChecked?)` | 读取勾选结果，默认包含父节点，排除半选节点   |
| `getHalfCheckedKeys() / getHalfCheckedNodes()`                                | 读取半选结果                                 |
| `setCheckedKeys(keys) / setCheckedNodes(nodes)`                               | 替换勾选结果                                 |
| `setChecked(keyOrData, checked, deep?)`                                       | 修改单个节点，`deep` 控制是否递归修改子节点  |

## CSS 类名

| 选择器                                                       | 位置                                        |
| ------------------------------------------------------------ | ------------------------------------------- |
| `.z-tree`                                                    | 树根节点                                    |
| `.z-tree--small`、`.z-tree--default`、`.z-tree--large`       | 根节点的实际尺寸                            |
| `.z-tree__node`                                              | 树节点行，保留 `props.class` 设置的类名     |
| `.z-tree__node.is-active`                                    | 当前定位的节点                              |
| `.z-tree__node.is-selected`                                  | 当前选中的节点，对应 `aria-selected="true"` |
| `.z-tree__node.is-disabled`、`.z-tree__node.is-expanded`     | 禁用、展开的节点                            |
| `.z-tree__node.is-checked`、`.z-tree__node.is-indeterminate` | 显示复选框时勾选、半选的节点                |
| `.z-tree__toggle`、`.z-tree__checkbox`                       | 展开按钮、复选框                            |
| `.z-tree__label`                                             | 节点标签或默认插槽的容器                    |
| `.z-tree__children`                                          | 展开后子节点的容器                          |
| `.z-tree__empty`                                             | 内置空状态                                  |
