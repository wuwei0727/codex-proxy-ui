<script setup lang="ts">
import MenuDemo from '../examples/MenuDemo.vue'
import MenuBasicDemo from '../examples/MenuBasicDemo.vue'
import MenuHorizontalDemo from '../examples/MenuHorizontalDemo.vue'
</script>

# Menu 导航菜单

通过纵向或横向菜单在不同页面或视图间导航。

## 基础用法 {#basic}

组件管理高亮和分组展开状态。监听 `select` 切换视图或跳转路由。

每项使用唯一的字符串 `index`。点击“星标”或“已读”查看对应邮件，再点“收件箱”恢复完整列表。

<DemoExample wide>

<ClientOnly>
  <MenuBasicDemo />
</ClientOnly>

<template #source>

<<< @/examples/MenuBasicDemo.vue

</template>

</DemoExample>

## 分组与收起 {#collapse}

将品牌和底部操作放在 `ZAside` 中。`ZMenuItem` 的默认插槽放置图标，`ZMenuItem` 的 `title` 插槽放置文字。点击「已安装」后可以看到完整路径。收起侧栏后，悬停或点击「插件」图标仍能访问子项。

<DemoExample wide>

<ClientOnly>
  <MenuDemo />
</ClientOnly>

<template #source>

<<< @/examples/MenuDemo.vue

</template>

</DemoExample>

## 横向导航与分组 {#horizontal}

点击「管理」展开菜单。用 `ZMenuItemGroup` 区分团队和项目操作，分组标题不参与选择。键盘聚焦「管理」后按 ↓ 可进入第一项，按 Esc 关闭并返回标题。

<DemoExample wide>

<ClientOnly>
  <MenuHorizontalDemo />
</ClientOnly>

<template #source>

<<< @/examples/MenuHorizontalDemo.vue

</template>

</DemoExample>

## Menu API {#api}

从 `@codex-proxy/ui/menu` 导入 `ZMenu`、`ZSubMenu`、`ZMenuItem` 和 `ZMenuItemGroup`。在同一菜单中，每个菜单项和子菜单都要使用唯一的 `index`。

### 属性

| 属性                     | 说明                             | 类型                         | 默认值       |
| ------------------------ | -------------------------------- | ---------------------------- | ------------ |
| `mode`                   | 菜单方向                         | `'vertical' \| 'horizontal'` | `'vertical'` |
| `collapse`               | 纵向菜单收起为图标               | `boolean`                    | `false`      |
| `collapse-transition`    | 启用收起和展开的过渡动画         | `boolean`                    | `true`       |
| `default-active`         | 当前菜单项索引，可跟随页面更新   | `string`                     | `''`         |
| `default-openeds`        | 默认展开的子菜单索引列表         | `string[]`                   | `[]`         |
| `unique-opened`          | 纵向菜单只展开一条路径           | `boolean`                    | `false`      |
| `menu-trigger`           | 横向子菜单触发方式               | `'hover' \| 'click'`         | `'hover'`    |
| `close-on-click-outside` | 点击外部时关闭内嵌子菜单         | `boolean`                    | `false`      |
| `popper-class`           | 浮层类名                         | `string`                     | —            |
| `popper-style`           | 浮层样式                         | `StyleValue`                 | —            |
| `popper-offset`          | 浮层与触发项的距离，单位为像素   | `number`                     | `6`          |
| `show-timeout`           | 悬停后显示浮层的延迟，单位为毫秒 | `number`                     | `300`        |
| `hide-timeout`           | 移出后隐藏浮层的延迟，单位为毫秒 | `number`                     | `300`        |

### 事件

| 事件     | 参数                                                        | 说明                                                                   |
| -------- | ----------------------------------------------------------- | ---------------------------------------------------------------------- |
| `select` | `index: string, indexPath: string[], item: MenuItemClicked` | 选中菜单项，路径从最外层子菜单开始，`item` 包含 `index` 和 `indexPath` |
| `open`   | `index: string, indexPath: string[]`                        | 展开子菜单                                                             |
| `close`  | `index: string, indexPath: string[]`                        | 关闭子菜单                                                             |

### 插槽

| 名称 | 说明                     |
| ---- | ------------------------ |
| 默认 | 放置菜单项、子菜单和分组 |

### 实例

| 方法                               | 说明                                     |
| ---------------------------------- | ---------------------------------------- |
| `open(index: string)`              | 展开子菜单及其上级，返回 `void`          |
| `close(index: string)`             | 关闭子菜单，返回 `void`                  |
| `updateActiveIndex(index: string)` | 更新选中项，不触发 `select`，返回 `void` |

## SubMenu API {#sub-menu}

### 属性

| 属性            | 说明                     | 类型         | 默认值   |
| --------------- | ------------------------ | ------------ | -------- |
| `index`         | 子菜单索引               | `string`     | 必填     |
| `disabled`      | 禁用子菜单及其所有子项   | `boolean`    | `false`  |
| `popper-class`  | 浮层类名                 | `string`     | 继承菜单 |
| `popper-style`  | 浮层样式                 | `StyleValue` | 继承菜单 |
| `popper-offset` | 浮层偏移，单位为像素     | `number`     | 继承菜单 |
| `show-timeout`  | 悬停显示延迟，单位为毫秒 | `number`     | 继承菜单 |
| `hide-timeout`  | 移出隐藏延迟，单位为毫秒 | `number`     | 继承菜单 |

### 插槽

| 名称    | 说明                                                   |
| ------- | ------------------------------------------------------ |
| `title` | 展开按钮内容，收起时保留开头的图标，文字放在 `span` 中 |
| 默认    | 放置菜单项、子菜单和分组                               |

## MenuItem API {#menu-item}

以下用法适用于导航菜单。单独执行操作或放入下拉菜单时，参见 [MenuItem 菜单项](./menu-item.md)。

### 属性

| 属性       | 说明       | 类型      | 默认值     |
| ---------- | ---------- | --------- | ---------- |
| `index`    | 菜单项索引 | `string`  | 导航中必填 |
| `disabled` | 禁用菜单项 | `boolean` | `false`    |

### 事件

| 事件    | 参数                       | 说明                                 |
| ------- | -------------------------- | ------------------------------------ |
| `click` | `item: MenuItemRegistered` | 点击菜单项时提供索引、路径及选中状态 |

### 插槽

| 名称    | 说明                                               |
| ------- | -------------------------------------------------- |
| 默认    | 菜单项内容，支持图标                               |
| `title` | 文字标签，收起时用作提示，未提供时提示使用默认插槽 |

## MenuItemGroup API {#menu-item-group}

### 属性

| 属性    | 说明     | 类型     | 默认值 |
| ------- | -------- | -------- | ------ |
| `title` | 分组标题 | `string` | —      |

### 插槽

| 名称    | 说明                     |
| ------- | ------------------------ |
| `title` | 分组标题，优先于同名属性 |
| 默认    | 放置菜单项               |

## CSS 类名

| 选择器                                                | 位置                                                         |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| `.z-menu`、`.z-menu--vertical`、`.z-menu--horizontal` | 导航根节点、纵向与横向菜单                                   |
| `.z-menu.is-collapse`                                 | 收起状态                                                     |
| `.z-menu__item`、`.z-menu__item.is-active`            | 导航按钮及选中路径上的按钮                                   |
| `.z-menu__indicator`                                  | 当前项的选中背景                                             |
| `.z-menu__tooltip`                                    | 收起时的文字提示，默认挂载在 `body` 下                       |
| `.z-sub-menu__title`、`.z-sub-menu__panel`            | 子菜单按钮和内容，浮层保留在子菜单内部，打开时进入浏览器顶层 |
| `.z-menu-item`、`.z-menu-item-group__title`           | 菜单项与分组标题                                             |
| `.z-sub-menu__content`                                | 子菜单内容区，浮层的自定义类名和样式作用于此                 |
