<script setup lang="ts">
import CascaderDemo from '../examples/CascaderDemo.vue'
import CascaderMultipleDemo from '../examples/CascaderMultipleDemo.vue'
import CascaderPanelDemo from '../examples/CascaderPanelDemo.vue'
</script>

# Cascader 级联选择器

逐级选择一项或多项数据，支持搜索和懒加载。

## 基础用法 {#basic}

依次选择「江苏」和「南京」，默认返回完整路径。也可以输入「南京」搜索，按 Enter 选中，按 Escape 关闭。

<DemoExample>

<ClientOnly>
  <CascaderDemo />
</ClientOnly>

<template #source>

<<< @/examples/CascaderDemo.vue

</template>

</DemoExample>

## 多选和自定义字段

`props.multiple` 开启多选。勾选父项会联动可用子项，`emitPath: false` 只提交节点值。将鼠标移到折叠标签可查看其余项目

<DemoExample>

<ClientOnly>
  <CascaderMultipleDemo />
</ClientOnly>

<template #source>

<<< @/examples/CascaderMultipleDemo.vue

</template>

</DemoExample>

## 独立面板与懒加载 {#cascader-panel}

`ZCascaderPanel` 直接显示选项。开启 `checkStrictly` 后可以选中任意层级。示例用延时模拟加载，根节点的 `level` 为 0。请求失败时调用 `reject()` 即可在下次展开时重试

<DemoExample>

<ClientOnly>
  <CascaderPanelDemo />
</ClientOnly>

<template #source>

<<< @/examples/CascaderPanelDemo.vue

</template>

</DemoExample>

## Cascader API {#api}

`ZCascader`、`ZCascaderPanel` 的按需导入路径为 `@codex-proxy/ui/cascader`。

输入框默认宽 190px，可用 `class` 或 `style` 调整。普通菜单每列至少 180px，展开下级时原有列宽不变。窄屏可横向滚动。使用上下键移动，左右键切换层级。

### 属性

| 属性                                                        | 说明                                                                   | 类型                                                       | 默认值                                                           |
| ----------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------- |
| `model-value` / `v-model`                                   | 单选返回路径或节点值，多选返回由相同结构组成的数组                     | `CascaderValue \| null`                                    | 未选择                                                           |
| `options`                                                   | 选项数据                                                               | `CascaderOption[]`                                         | 空数组                                                           |
| `props`                                                     | 字段映射和选择行为                                                     | `CascaderProps`                                            | 见下表                                                           |
| `virtual-scroll`                                            | 只渲染可见行和附近的选项                                               | `boolean`                                                  | `false`                                                          |
| `item-size`、`height`                                       | 虚拟行高、菜单最大高度，单位为 px                                      | `number`                                                   | `34`、`204`                                                      |
| `placeholder`、`size`、`disabled`                           | 占位文字、[控件尺寸](../guide/api.md#组件尺寸)、禁用                   | `string`、`ComponentSize`、`boolean`                       | 使用语言包，继承尺寸和表单禁用状态                               |
| `clearable`、`clear-icon`                                   | 允许清空、清空图标                                                     | `boolean`、`Component \| string`                           | `false`、`CircleX`                                               |
| `empty-values`、`value-on-clear`                            | 空值集合、单选清空值或返回清空值的函数                                 | `unknown[]`、`CascaderComponentProps['valueOnClear']`      | 空字符串、`null`、`undefined` 视为空，单选默认清空为 `undefined` |
| `show-all-levels`、`separator`                              | 显示完整路径、层级分隔符                                               | `boolean`、`string`                                        | `true`、`' / '`                                                  |
| `filterable`、`filter-method`                               | 开启筛选，`(node, keyword) => boolean` 返回是否匹配                    | `boolean`、`(node, keyword) => boolean`                    | `false`、匹配显示文字                                            |
| `debounce`、`before-filter`                                 | 筛选延迟毫秒数，前置回调接收关键词，返回 `false` 或拒绝 Promise 时停止 | `number`、`(value: string) => boolean \| Promise<unknown>` | `300`、无                                                        |
| `collapse-tags`、`max-collapse-tags`                        | 合并超出的标签、保留的标签数量                                         | `boolean`、`number`                                        | `false`、`1`                                                     |
| `collapse-tags-tooltip`、`max-collapse-tags-tooltip-height` | 显示折叠标签详情、详情最大高度                                         | `boolean`、`number \| string`                              | `false`、`12rem`                                                 |
| `show-checked-strategy`                                     | `child` 展示子项，`parent` 优先展示已全选的父项，提交值不变            | `'child' \| 'parent'`                                      | `child`                                                          |
| `tag-type`、`tag-effect`                                    | 标签类型和效果                                                         | `TagProps['type']`、`TagProps['effect']`                   | `default`、`light`                                               |
| `check-on-click-node`、`show-prefix`                        | 点击文字勾选、显示选择图标，`props` 内同名配置优先                     | `boolean`                                                  | `false`、`true`                                                  |
| `placement`、`fallback-placements`                          | 首选位置和空间不足时的候选位置                                         | `PopoverPlacement`、`PopoverPlacement[]`                   | `bottom-start`、优先下方和上方                                   |
| `teleported`、`persistent`                                  | 传送到页面根部、关闭时保留浮层                                         | `boolean`                                                  | `true`                                                           |
| `popper-class`、`popper-style`、`effect`                    | 浮层类名、浮层样式、`light` 或 `dark` 主题                             | `ComponentClass`、`StyleValue`、`'light' \| 'dark'`        | 无、无、`light`                                                  |
| `fit-input-width`                                           | 仅控制搜索建议。默认以输入框宽度为下限，`true` 等宽，数字指定像素宽度  | `boolean \| number`                                        | `false`                                                          |
| `validate-event`                                            | 修改或失焦时触发表单校验                                               | `boolean`                                                  | `true`                                                           |

### CascaderProps

以下字段放在 `:props` 对象中，使用小驼峰命名。

| 字段                                   | 说明                                                                        | 类型                                  | 默认值          |
| -------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------- | --------------- |
| `value`、`label`、`children`           | 节点值、显示文字和子项字段名                                                | `string`                              | 同字段名        |
| `disabled`、`leaf`                     | 禁用和叶节点判断，可用字段名或 `(data, node) => boolean`                    | `string \| ((data, node) => boolean)` | 同字段名        |
| `expandTrigger`、`hoverThreshold`      | 用 `click` 或 `hover` 展开，悬停延迟单位为 ms                               | `ExpandTrigger`、`number`             | `click`、`500`  |
| `multiple`、`checkStrictly`            | 多选、父子独立选择                                                          | `boolean`                             | `false`         |
| `emitPath`                             | 返回完整路径，关闭时建议使用全局唯一节点值                                  | `boolean`                             | `true`          |
| `checkOnClickNode`、`checkOnClickLeaf` | 点击节点或叶节点文字时切换勾选                                              | `boolean`                             | `false`、`true` |
| `showPrefix`                           | 显示多选或严格模式的选择图标                                                | `boolean`                             | `true`          |
| `lazy`、`lazyLoad`                     | 按需加载，`lazyLoad(node, resolve, reject)` 用 `resolve(children)` 返回子项 | `boolean`、`LazyLoad`                 | `false`、无     |

### 事件

| 事件                | 参数                | 说明                                   |
| ------------------- | ------------------- | -------------------------------------- |
| `update:modelValue` | `value`             | 请求更新选中值                         |
| `change`            | `value`             | 选中值变化，外部赋值不触发             |
| `expand-change`     | `path`              | 展开路径变化，返回沿途节点值组成的数组 |
| `visible-change`    | `visible: boolean`  | 下拉面板打开或关闭                     |
| `remove-tag`        | `value`             | 移除一个标签，返回对应的路径或节点值   |
| `clear`             | 无                  | 点击清空按钮                           |
| `focus / blur`      | `event: FocusEvent` | 控件获得或失去焦点                     |

### 插槽

| 名称              | 说明                                                    |
| ----------------- | ------------------------------------------------------- |
| 默认              | 接收 `{ node, data }`，自定义选项内容，默认显示节点名称 |
| `empty`           | 替换无选项时的提示                                      |
| `prefix`          | 输入框前缀                                              |
| `header`          | 下拉面板顶部内容                                        |
| `footer`          | 下拉面板底部内容                                        |
| `suggestion-item` | 接收 `{ item }`，自定义搜索建议                         |
| `tag`             | 接收 `{ data, deleteTag }`，自定义多选标签区            |

### 实例

| 方法                            | 说明                                         |
| ------------------------------- | -------------------------------------------- |
| `focus()`                       | 聚焦控件                                     |
| `blur()`                        | 移出焦点                                     |
| `getCheckedNodes(leafOnly?)`    | 返回已选节点数组，传入 `true` 时仅返回叶节点 |
| `togglePopperVisible(visible?)` | 打开或关闭下拉面板，省略参数时切换           |

| 属性               | 说明                          |
| ------------------ | ----------------------------- |
| `presentText`      | 单选时的回显文字              |
| `contentRef`       | 下拉内容元素                  |
| `cascaderPanelRef` | 面板实例，挂载前可能为 `null` |

## CascaderPanel API {#cascader-panel-api}

### 属性

| 属性                      | 说明                                                     | 类型                    | 默认值                             |
| ------------------------- | -------------------------------------------------------- | ----------------------- | ---------------------------------- |
| `model-value` / `v-model` | 单选返回路径或节点值，多选返回由相同结构组成的数组       | `CascaderValue \| null` | 未选择                             |
| `options`                 | 选项数据                                                 | `CascaderOption[]`      | 空数组                             |
| `props`                   | 字段映射和选择行为                                       | `CascaderProps`         | 见 [CascaderProps](#cascaderprops) |
| `virtual-scroll`          | 只渲染可见行和附近的选项                                 | `boolean`               | `false`                            |
| `item-size`、`height`     | 虚拟行高、菜单最大高度，单位为 px                        | `number`                | `34`、`204`                        |
| `border`                  | 用底色和阴影区分面板层级                                 | `boolean`               | `true`                             |
| `render-label`            | 接收 `{ node, data }`，返回 VNode 或数组，优先于默认插槽 | `RenderLabel`           | —                                  |

### 事件

| 事件                | 参数    | 说明                                             |
| ------------------- | ------- | ------------------------------------------------ |
| `update:modelValue` | `value` | 请求更新选中值                                   |
| `change`            | `value` | 用户操作或调用清空方法改变选中值，外部赋值不触发 |
| `expand-change`     | `path`  | 展开路径变化，返回沿途节点值组成的数组           |
| `close`             | 无      | 普通单选完成后请求关闭面板                       |

### 插槽

| 名称    | 说明                                                    |
| ------- | ------------------------------------------------------- |
| 默认    | 接收 `{ node, data }`，自定义选项内容，默认显示节点名称 |
| `empty` | 替换无选项时的提示                                      |

### 实例

| 方法                         | 说明                                             |
| ---------------------------- | ------------------------------------------------ |
| `getCheckedNodes(leafOnly?)` | 返回已选节点数组，传入 `true` 时仅返回叶节点     |
| `clearCheckedNodes()`        | 清空选择并收起展开路径                           |
| `getFlattedNodes(leafOnly?)` | 返回已加载的节点数组，传入 `true` 时仅返回叶节点 |
| `scrollToExpandingNode()`    | 将当前节点滚动到可见区域                         |
| `loadLazyRootNodes()`        | 加载尚未获取的根节点                             |
| `handleKeyDown(event)`       | 处理菜单键盘操作                                 |

| 属性           | 说明                   |
| -------------- | ---------------------- |
| `checkedNodes` | 当前模型对应的节点数组 |
| `menus`        | 当前各列的节点数组     |

## CSS 类名

下拉面板默认挂载到 `body`，可用 `.z-cascader__dropdown .z-cascader-panel__node.is-checked` 定位下拉菜单中的已选项。独立面板从 `.z-cascader-panel` 开始定位

| 选择器                                                             | 位置                                             |
| ------------------------------------------------------------------ | ------------------------------------------------ |
| `.z-cascader`                                                      | 级联选择器根节点                                 |
| `.z-cascader--small`、`.z-cascader--default`、`.z-cascader--large` | 根节点的实际尺寸                                 |
| `.z-cascader.is-disabled`、`.z-cascader.is-invalid`                | 根节点的禁用、校验失败状态                       |
| `.z-cascader.is-open`                                              | 下拉面板展开时的根节点                           |
| `.z-cascader.is-multiple`、`.z-cascader.is-filterable`             | 多选、可筛选模式的根节点                         |
| `.z-cascader.is-selected`                                          | 单选模式下有回显文字的根节点                     |
| `.z-cascader__wrapper`                                             | 选择框的可见外框                                 |
| `.z-cascader__prefix`                                              | 前缀插槽容器                                     |
| `.z-cascader__selection`                                           | 已选内容和搜索词的显示区域                       |
| `.z-cascader__input`                                               | 显示单选值或输入搜索词的原生 `input`             |
| `.z-cascader__tag`、`.z-cascader__tag-text`                        | 多选标签和标签文字                               |
| `.z-cascader__indicator`、`.z-cascader__icon`                      | 右侧操作区域和展开箭头                           |
| `.z-cascader__clear`                                               | 清空按钮                                         |
| `.z-cascader__dropdown`                                            | 下拉浮层的内容容器                               |
| `.z-cascader__dropdown--light`、`.z-cascader__dropdown--dark`      | 浮层内容的明暗主题                               |
| `.z-cascader__header`、`.z-cascader__footer`                       | 浮层的头部和底部插槽容器                         |
| `.z-cascader-panel`                                                | 下拉菜单和独立级联面板共用的根节点               |
| `.z-cascader-panel.is-bordered`                                    | 开启 `border` 的独立面板，使用底色和阴影区分层级 |
| `.z-cascader-panel.is-filtering`                                   | 显示搜索建议的面板                               |
| `.z-cascader-panel__menu`                                          | 单个层级的滚动区域                               |
| `.z-cascader-panel__node`                                          | 选项节点                                         |
| `.z-cascader-panel__node.is-active`                                | 当前操作的选项                                   |
| `.z-cascader-panel__node.is-expanded`                              | 展开路径上的父选项                               |
| `.z-cascader-panel__node.is-checked`                               | 已选中的选项                                     |
| `.z-cascader-panel__checkbox`、`.z-cascader-panel__radio`          | 多选框和严格单选模式下的单选框                   |
| `.z-cascader-panel__label`                                         | 选项文字或自定义插槽内容                         |
| `.z-cascader-panel__loading`                                       | 懒加载节点的加载图标                             |
| `.z-cascader-panel__empty`                                         | 初次加载、无选项或无匹配结果时的提示区域         |
