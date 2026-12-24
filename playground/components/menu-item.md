<script setup lang="ts">
import DropdownReferenceDemo from '../examples/DropdownReferenceDemo.vue'
import MenuItemDemo from '../examples/MenuItemDemo.vue'
</script>

# MenuItem 菜单项

在菜单中提供带文字或图标的操作项。

## 基础用法

可以单独使用，也可以放入 [Dropdown](./dropdown.md)。在导航中使用时，参见 [Menu 导航菜单](./menu.md#menu-item)。

点击“添加星标”切换标记。点击“归档”模拟保存，等待时 `loading` 显示加载图标并阻止重复操作。归档后星标操作保持禁用，移回收件箱后恢复

<DemoExample wide>

<ClientOnly>
  <MenuItemDemo />
</ClientOnly>

<template #source>

<<< @/examples/MenuItemDemo.vue

</template>

</DemoExample>

## 自定义下拉菜单触发器 {#dropdown}

在 `ZDropdown` 的 `reference` 插槽中，将 `trigger` 绑定到触发按钮。默认插槽放置 `ZMenuItem`，选中后自动关闭。用 `menu-class` 设置菜单的宽度和内边距，`placement` 沿用 [Popover](./popover.md#api) 的位置，默认右下对齐

如需统一接收菜单命令、显示分隔线或分组，请使用 [ZDropdownMenu 和 ZDropdownItem](./dropdown.md)。两种用法共享键盘导航。按方向键会跳过禁用项，按 Escape 关闭菜单

<DemoExample>

<ClientOnly>
  <DropdownReferenceDemo />
</ClientOnly>

<template #source>

<<< @/examples/DropdownReferenceDemo.vue

</template>

</DemoExample>

## MenuItem API {#api}

`ZMenuItem` 的按需导入路径为 `@codex-proxy/ui/menu`。

### 属性

| 属性                 | 说明                 | 类型                    | 默认值      |
| -------------------- | -------------------- | ----------------------- | ----------- |
| `type`               | 普通或危险操作       | `'default' \| 'danger'` | `'default'` |
| `disabled / loading` | 禁用或加载时阻止点击 | `boolean`               | `false`     |

### 事件

| 事件    | 参数                | 说明                                  |
| ------- | ------------------- | ------------------------------------- |
| `click` | `event: MouseEvent` | 原生 MouseEvent，加载与禁用时不会触发 |

在下拉菜单里，如需处理点击后保持菜单打开，可用 `@click.prevent` 阻止该次默认关闭。`type="danger"` 只改变视觉提示，确认和执行逻辑由调用方提供

### 插槽

| 名称             | 说明                                 |
| ---------------- | ------------------------------------ |
| 默认             | 菜单文字                             |
| `icon / loading` | 加载时替换普通图标，默认显示旋转图标 |

## CSS 类名

| 选择器                                                | 位置                                           |
| ----------------------------------------------------- | ---------------------------------------------- |
| `.z-menu-item`                                        | 菜单项按钮                                     |
| `.z-menu-item--default`、`.z-menu-item--danger`       | 普通操作和危险操作按钮                         |
| `.z-menu-item.is-disabled`、`.z-menu-item.is-loading` | 显式禁用、加载状态的按钮，两种状态都会阻止点击 |
| `.z-menu-item__icon`、`.z-menu-item__loading`         | 图标和加载内容容器，加载时替换图标             |
| `.z-menu-item__label`                                 | 默认插槽的文字容器                             |
