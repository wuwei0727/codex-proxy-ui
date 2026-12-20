<script setup lang="ts">
import TabsDemo from '../examples/TabsDemo.vue'
import TabsEditableDemo from '../examples/TabsEditableDemo.vue'
import TabsGuardDemo from '../examples/TabsGuardDemo.vue'
</script>

# Tabs 标签页

用 `ZTabs` 在一组关联面板间切换。每个 `ZTabPane` 提供一个标签和对应的面板内容。仅切换筛选值或展示方式时可使用 [ZSegmented](./segmented.md)

## 按需加载

标签默认按文字和图标的宽度排列，切换时选中背景跟随目标标签移动。希望等分可用空间时设置 `stretch`。

`lazy` 会等到首次选中时才挂载内容，再次切换时保留已输入的备注。需要在离开时卸载内容，可在面板默认插槽中用 `v-if="active === 'notes'"` 按绑定值控制子组件

<DemoExample wide>

<ClientOnly>
  <TabsDemo />
</ClientOnly>

<template #source>

<<< @/examples/TabsDemo.vue

</template>

</DemoExample>

按 Tab 键聚焦当前标签。方向键循环切换可用标签，Home 和 End 分别切换到首项和末项。禁用项不可选，所有项都禁用时不显示面板

## 新增与关闭草稿

点击加号创建草稿，再关闭当前项。组件通过 `tab-add` 和 `tab-remove` 发出请求，示例更新数组并优先选中右侧相邻项。最后一项关闭时选中左侧，只剩一项时隐藏关闭入口。

为每一份草稿分配稳定的 `name` 和 `key`。数组下标会随删除操作变化，用它作为标识可能把编辑中的内容交给另一个页签。

<DemoExample wide>

<ClientOnly>
  <TabsEditableDemo />
</ClientOnly>

<template #source>

<<< @/examples/TabsEditableDemo.vue

</template>

</DemoExample>

## 阻止切换与侧边标签

保持「锁定编辑」开启并点「预览」，`before-leave` 会返回 `false`，当前面板仍然可见。解除锁定后再次切换。异步检查也可返回 Promise，在允许切换时完成，在拒绝切换时返回 `false`。

设置 `tab-position="left"` 后，标签纵向排列，使用上下方向键移动。

<DemoExample wide>

<ClientOnly>
  <TabsGuardDemo />
</ClientOnly>

<template #source>

<<< @/examples/TabsGuardDemo.vue

</template>

</DemoExample>

## Tabs API {#api}

| 属性            | 说明                                                                   | 默认值       |
| --------------- | ---------------------------------------------------------------------- | ------------ |
| `v-model`       | 选中项的 `name`，支持字符串和数字                                      | 首个可用项   |
| `default-value` | 未绑定选中项时使用的初始名称                                           | —            |
| `type`          | 默认以底色突出当前项，`card` 为分段样式，`border-card` 为带背景的卡片  | `''`         |
| `tab-position`  | 标签栏位置，可选 `top`、`right`、`bottom`、`left`                      | `top`        |
| `stretch`       | 横向标签占满剩余空间                                                   | `false`      |
| `tabindex`      | 选中标签与新增按钮的焦点顺序，支持数字和字符串                         | `0`          |
| `closable`      | 允许关闭已指定名称的标签                                               | `false`      |
| `addable`       | 显示新增按钮                                                           | `false`      |
| `editable`      | 同时启用新增与关闭                                                     | `false`      |
| `before-leave`  | 切换前接收目标名称和原名称。返回 `false`、抛出异常或异步拒绝时取消切换 | `() => true` |

`tab-click` 接收标签信息（`paneName`、`index`、`props`）与鼠标事件。用户切换成功后，`update:modelValue` 和 `tab-change` 传出目标名称。程序更新绑定值不会触发这些事件

调用方维护面板数组。新增时触发 `edit(undefined, 'add')` 和 `tab-add`，关闭时触发 `edit(name, 'remove')` 和 `tab-remove(name)`。聚焦可关闭的标签后，可按 Delete 或 Backspace 请求关闭

原生 `aria-label`、`aria-labelledby` 传给标签栏。用 `add-icon` 插槽替换新增图标，默认插槽放置 `ZTabPane`，`actions` 插槽放置标签栏旁的操作。通过实例的 `currentName` 获取当前名称，调用 `focus()` 聚焦当前标签

## TabPane API

| 属性       | 说明                                                                   | 默认值                    |
| ---------- | ---------------------------------------------------------------------- | ------------------------- |
| `name`     | 唯一名称，支持字符串和数字。动态面板建议同时指定稳定的 `key` 和 `name` | 从 `'0'` 开始的字符串序号 |
| `label`    | 标签文本，可用 `label` 插槽替换                                        | —                         |
| `closable` | 单项是否可关闭，覆盖整组设置                                           | 继承标签组                |
| `disabled` | 禁用标签                                                               | `false`                   |
| `lazy`     | 首次选中时挂载内容                                                     | `false`                   |

默认插槽放置面板内容

## CSS 类名

| 选择器                                                               | 作用位置                                     |
| -------------------------------------------------------------------- | -------------------------------------------- |
| `.z-tabs`                                                            | 标签组根容器，合并传入的 `class`             |
| `.z-tabs--small`、`.z-tabs--default`、`.z-tabs--large`               | 根容器继承的尺寸                             |
| `.z-tabs--top`、`.z-tabs--bottom`、`.z-tabs--left`、`.z-tabs--right` | 根容器上的标签栏位置                         |
| `.z-tabs--card`、`.z-tabs--border-card`                              | 分段样式、带背景的卡片样式                   |
| `.z-tabs__header`、`.z-tabs__track`                                  | 标签栏、标签滚动区                           |
| `.z-tabs__nav`、`.z-tabs__indicator`                                 | 标签列表 `tablist`、选中背景                 |
| `.z-tabs__item`                                                      | 标签按钮 `tab`                               |
| `.z-tabs__item.is-active`、`.z-tabs__item.is-disabled`               | 当前标签、禁用标签                           |
| `.z-tabs__add`、`.z-tabs__close`                                     | 新增按钮、单项关闭按钮                       |
| `.z-tab-pane`                                                        | 面板 `tabpanel`，合并 `TabPane` 上的 `class` |
| `.z-tab-pane.is-active`、`.z-tab-pane.is-disabled`                   | 当前面板、禁用标签对应的面板                 |
