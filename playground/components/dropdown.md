<script setup lang="ts">
import DropdownDemo from '../examples/DropdownDemo.vue'
import DropdownGroupDemo from '../examples/DropdownGroupDemo.vue'
</script>

# Dropdown 下拉菜单

将一组操作收进下拉菜单。

## 基础用法

默认插槽放一个触发按钮，`dropdown` 插槽放菜单。悬停或按 ↓ 打开菜单。选中菜单项后，`command` 事件回传该项的命令值。给菜单项加上 `divided`，可在它上方显示分隔线

<DemoExample>

<ClientOnly>
  <DropdownDemo />
</ClientOnly>

<template #source>

<<< @/examples/DropdownDemo.vue

</template>

</DemoExample>

## 分组和快捷键提示

用 `v-for` 遍历分组和操作，给每组设置 `role="group"` 和可访问名称。菜单项的默认插槽可用 `<kbd>` 显示快捷键，按键监听由应用处理

示例使用 `trigger="click"` 打开菜单。将 `hide-on-click` 设为 `false` 后，可连续选择操作。先选「复制」，再选「粘贴」，观察菜单下方的操作名称。按 Esc 关闭菜单，焦点会回到「编辑」。

<DemoExample>

<ClientOnly>
  <DropdownGroupDemo />
</ClientOnly>

<template #source>

<<< @/examples/DropdownGroupDemo.vue

</template>

</DemoExample>

## 键盘操作

- 在触发按钮上按 Enter、空格或 ↓ 聚焦首个可用项。使用 `reference` 插槽时，也可按 ↑ 聚焦末项
- 菜单内用 ↑ 和 ↓ 跨组移动，Home 和 End 跳至首尾。禁用项、组标题和分隔线不参与导航
- Enter 或空格执行当前操作。Esc 收起并返回触发按钮，Tab 收起后继续移动焦点

## Dropdown API {#api}

`ZDropdown`、`ZDropdownMenu`、`ZDropdownItem` 的按需导入路径为 `@codex-proxy/ui/dropdown`。

### 属性

| 属性                          | 说明                                      | 类型                                           | 默认值                                           |
| ----------------------------- | ----------------------------------------- | ---------------------------------------------- | ------------------------------------------------ |
| `trigger`                     | 触发方式，可传数组组合使用                | `'hover' \| 'click' \| 'contextmenu'` 或其数组 | `'hover'`                                        |
| `trigger-keys`                | 打开菜单的键盘按键代码                    | `string[]`                                     | `['Enter', 'NumpadEnter', 'Space', 'ArrowDown']` |
| `placement`                   | 菜单位置，见 [Popover](./popover.md#api)  | `PopoverPlacement`                             | `'bottom'`                                       |
| `disabled`                    | 禁止打开，已打开时收起                    | `boolean`                                      | `false`                                          |
| `hide-on-click`               | 选中菜单项后收起                          | `boolean`                                      | `true`                                           |
| `loop`                        | 方向键可在首尾间循环                      | `boolean`                                      | `true`                                           |
| `show-arrow`                  | 显示浮层箭头                              | `boolean`                                      | `true`                                           |
| `show-timeout / hide-timeout` | 悬停打开和移出关闭的延迟，单位为毫秒      | `number`                                       | `150`                                            |
| `teleported`                  | 将菜单传送到页面主体                      | `boolean`                                      | `true`                                           |
| `menu-class`                  | 使用 `reference` 插槽时设置菜单容器的类名 | `string`                                       | —                                                |
| `popper-class`                | 添加到浮层面板的类名，两种插槽用法均生效  | `string \| object \| array \| boolean`         | —                                                |

### 事件

| 事件             | 参数                                  | 说明                         |
| ---------------- | ------------------------------------- | ---------------------------- |
| `command`        | `command: string \| number \| object` | 选中菜单项，返回该项的命令值 |
| `visible-change` | `visible: boolean`                    | 菜单展开或收起               |

### 插槽

| 名称        | 说明                                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 默认        | 单个原生元素或能透传属性和事件的组件，建议使用按钮                                                                                   |
| `dropdown`  | 包含菜单项的 `ZDropdownMenu`                                                                                                         |
| `reference` | [自定义触发按钮](./menu-item.md#dropdown)，提供 `{ trigger }`。此时默认插槽放菜单项，触发方式默认为 `click`，位置默认为 `bottom-end` |

### 实例

| 方法            | 说明     |
| --------------- | -------- |
| `handleOpen()`  | 打开菜单 |
| `handleClose()` | 收起菜单 |

## DropdownMenu API {#dropdownmenu-api}

### 插槽

| 名称 | 说明                                                    |
| ---- | ------------------------------------------------------- |
| 默认 | 放置 `ZDropdownItem`。可用 `class` 设置菜单宽度和内边距 |

## DropdownItem API {#dropdownitem-api}

### 属性

| 属性       | 说明                   | 类型                         | 默认值  |
| ---------- | ---------------------- | ---------------------------- | ------- |
| `command`  | 传给下拉菜单的命令值   | `string \| number \| object` | `{}`    |
| `disabled` | 禁止选中               | `boolean`                    | `false` |
| `divided`  | 在当前项上方显示分隔线 | `boolean`                    | `false` |
| `icon`     | 前置图标名称或组件     | `string \| Component`        | —       |

### 事件

| 事件    | 参数                | 说明           |
| ------- | ------------------- | -------------- |
| `click` | `event: MouseEvent` | 点击可用菜单项 |

### 插槽

| 名称   | 说明                     |
| ------ | ------------------------ |
| 默认   | 菜单项的操作内容         |
| `icon` | 前置图标，优先于同名属性 |

## CSS 类名

菜单默认传送到 `body`，可以用 `.z-dropdown-menu .z-dropdown-item` 选中菜单项。使用 `reference` 插槽时，将 `trigger` 绑定到触发元素

| 选择器                                                        | 位置                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------- |
| `.z-dropdown`                                                 | 触发区根节点                                                        |
| `.z-dropdown.is-open`、`.z-dropdown.is-disabled`              | 展开、禁用时的根节点                                                |
| `.z-dropdown__trigger`                                        | 默认触发元素或绑定 `trigger` 的自定义触发元素                       |
| `.z-dropdown__panel`                                          | 浮层面板，合并 `popper-class`                                       |
| `.z-dropdown-menu`                                            | 菜单容器，合并 `ZDropdownMenu` 的 `class` 或内置菜单的 `menu-class` |
| `.z-dropdown-item`                                            | 菜单项按钮，同时带有 `.z-menu-item`                                 |
| `.z-dropdown-item.is-disabled`、`.z-dropdown-item.is-divided` | 禁用、上方带分隔线的菜单项                                          |
| `.z-dropdown-item__divider`                                   | 菜单项前的分隔线，与按钮同级                                        |
| `.z-menu-item__icon`、`.z-menu-item__label`                   | 菜单项的图标和文字容器                                              |
