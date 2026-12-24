<script setup lang="ts">
import ButtonDemo from '../examples/ButtonDemo.vue'
import IconButtonDemo from '../examples/IconButtonDemo.vue'
import ButtonGroupDemo from '../examples/ButtonGroupDemo.vue'
import ButtonDisabledDemo from '../examples/ButtonDisabledDemo.vue'
import ButtonLoadingDemo from '../examples/ButtonLoadingDemo.vue'
import ButtonSizesDemo from '../examples/ButtonSizesDemo.vue'
</script>

# Button 按钮

触发操作或提交表单。

## 基础用法 {#basic}

打开说明浮层可用 `link` 外观，跳转到其他页面使用 [Link](./link.md)。

`type` 设置语义颜色，四组按钮依次展示实心、`plain` 浅色、`text` 文字和 `link` 链接外观。点击按钮会短暂提示对应的外观和类型

文字按钮悬停时显示底色，加上 `bg` 可保留常态底色。链接按钮间距紧凑，悬停时没有底色和下划线

<DemoExample wide>

<ClientOnly>
  <ButtonDemo />
</ClientOnly>

<template #source>

<<< @/examples/ButtonDemo.vue

</template>

</DemoExample>

## 图标按钮 {#icon-button}

只有图标时使用 [ZIconButton](#icon-button-api)。它和 `ZButton` 都默认显示实心背景。使用 `plain` 显示浅色背景，`text` 仅在交互时显示背景，`link` 在悬停时只改变图标颜色

下面两个按钮共用收藏状态，点击任意一个可切换。图标按钮的 `aria-label` 保持不变，用 `pressed` 告知读屏软件当前状态

<DemoExample>

<ClientOnly>
  <IconButtonDemo />
</ClientOnly>

<template #source>

<<< @/examples/IconButtonDemo.vue

</template>

</DemoExample>

## 按钮组 {#button-group}

翻到首页或末页时，对应按钮会禁用。切换排列方向，观察相邻按钮的圆角。`ZButtonGroup` 统一设置 `type` 和 `size`，组内按钮可以单独覆盖，按需导入路径为 `@codex-proxy/ui/button`

<DemoExample>

<ClientOnly>
  <ButtonGroupDemo />
</ClientOnly>

<template #source>

<<< @/examples/ButtonGroupDemo.vue

</template>

</DemoExample>

## 禁用状态与表单提交

修改分组名称后按回车或点击「保存」，点击「还原」则恢复上次保存的值。名称为空或去掉首尾空格后没有变化时禁止保存。`type` 控制颜色，`native-type` 决定按钮能否提交或重置表单

<DemoExample>

<ClientOnly>
  <ButtonDisabledDemo />
</ClientOnly>

<template #source>

<<< @/examples/ButtonDisabledDemo.vue

</template>

</DemoExample>

## 加载状态

点击「刷新用量」模拟一次查询。等待期间 `loading` 会替换常态图标并阻止再次点击，约 1.5 秒后更新用量并恢复按钮。提示文字由默认插槽提供

<DemoExample>

<ClientOnly>
  <ButtonLoadingDemo />
</ClientOnly>

<template #source>

<<< @/examples/ButtonLoadingDemo.vue

</template>

</DemoExample>

## 按钮尺寸

点击不同尺寸的按钮，让输入框采用相同的 `size`。省略尺寸时，按钮依次读取按钮组、表单和全局配置，最后使用 `default`

<DemoExample>

<ClientOnly>
  <ButtonSizesDemo />
</ClientOnly>

<template #source>

<<< @/examples/ButtonSizesDemo.vue

</template>

</DemoExample>

## Button API {#api}

### 属性

| 属性                  | 说明                                                           | 类型                                                                           | 默认值      |
| --------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------- |
| `type`                | 语义类型                                                       | `'' \| 'default' \| 'primary' \| 'success' \| 'info' \| 'warning' \| 'danger'` | `''`        |
| `size`                | 空字符串和省略时均继承尺寸                                     | `'small' \| 'default' \| 'large' \| ''`                                        | `'default'` |
| `icon / loading-icon` | 常态和加载图标，插槽优先                                       | `string \| Component`                                                          | —           |
| `round`               | 使用全圆角                                                     | `boolean`                                                                      | `false`     |
| `native-type`         | 原生按钮行为                                                   | `'button' \| 'submit' \| 'reset'`                                              | `'button'`  |
| `loading / disabled`  | 加载与禁用均阻止点击                                           | `boolean`                                                                      | `false`     |
| `plain / text / link` | 浅色、文字或链接样式，同时设置时依次优先使用 link、text、plain | `boolean`                                                                      | `false`     |
| `bg`                  | 文字按钮常态背景                                               | `boolean`                                                                      | `false`     |
| `circle / square`     | 圆形或等宽高按钮                                               | `boolean`                                                                      | `false`     |
| `dashed`              | 虚线边框                                                       | `boolean`                                                                      | `false`     |
| `auto-insert-space`   | 纯文本为两个汉字时加宽字间距                                   | `boolean`                                                                      | `false`     |
| `icon-position`       | 图标位置                                                       | `'left' \| 'right'`                                                            | `'left'`    |
| `color / dark`        | 自定义颜色及深色模式下的混色方向                               | `string` / `boolean`                                                           | — / `false` |
| `tag`                 | 根标签或自定义组件                                             | `string \| Component`                                                          | `'button'`  |
| `autofocus`           | 原生按钮自动聚焦                                               | `boolean`                                                                      | `false`     |

使用 `text` 显示文字按钮，使用 `type="primary" link` 显示主色链接按钮。`native-type` 与 `autofocus` 只在 `tag="button"` 时作为原生属性传入。未指定 `disabled` 时继承表单的禁用状态

### 事件

| 事件    | 参数                | 说明                         |
| ------- | ------------------- | ---------------------------- |
| `click` | `event: MouseEvent` | 点击按钮，禁用或加载时不触发 |

### 插槽

| 名称      | 说明                                                 |
| --------- | ---------------------------------------------------- |
| 默认      | 按钮文字                                             |
| `icon`    | 图标，优先于同名属性                                 |
| `loading` | 加载图标，未提供时使用 `loading-icon` 或内置旋转图标 |

### 实例

| 方法      | 说明     |
| --------- | -------- |
| `focus()` | 聚焦控件 |
| `blur()`  | 移出焦点 |

| 属性             | 说明                         |
| ---------------- | ---------------------------- |
| `ref / element`  | 根元素，挂载前可能为 `null`  |
| `size / type`    | 当前尺寸和语义类型           |
| `disabled`       | 禁用状态，不包含加载状态     |
| `shouldAddSpace` | 是否需要在两个汉字间添加空格 |

## IconButton API {#icon-button-api}

支持 [Button](#api) 的通用属性，`auto-insert-space`、`icon-position` 和 `square` 仅用于 `ZButton`。图标按钮可继承组内类型和尺寸，不读取全局 `button` 外观配置

### 属性

| 属性         | 说明                             | 类型      | 默认值 |
| ------------ | -------------------------------- | --------- | ------ |
| `aria-label` | 只有图标时提供可访问名称         | `string`  | —      |
| `pressed`    | 切换按钮的按下状态，普通按钮省略 | `boolean` | —      |

### 事件

| 事件    | 参数                | 说明                         |
| ------- | ------------------- | ---------------------------- |
| `click` | `event: MouseEvent` | 点击按钮，禁用或加载时不触发 |

### 插槽

| 名称      | 说明                                 |
| --------- | ------------------------------------ |
| 默认      | 常态图标，优先于 `icon` 属性         |
| `loading` | 加载图标，优先于 `loading-icon` 属性 |

### 实例

| 方法      | 说明     |
| --------- | -------- |
| `focus()` | 聚焦控件 |
| `blur()`  | 移出焦点 |

| 属性            | 说明                        |
| --------------- | --------------------------- |
| `ref / element` | 根元素，挂载前可能为 `null` |
| `size / type`   | 当前尺寸和语义类型          |
| `disabled`      | 禁用状态，不包含加载状态    |

## ButtonGroup API {#button-group-api}

### 属性

| 属性        | 说明               | 类型                         | 默认值         |
| ----------- | ------------------ | ---------------------------- | -------------- |
| `type`      | 组内按钮的语义类型 | `ButtonType`                 | —              |
| `size`      | 组内按钮的尺寸     | `ComponentSize`              | —              |
| `direction` | 排列方向           | `'horizontal' \| 'vertical'` | `'horizontal'` |

### 插槽

| 名称 | 说明                                                      |
| ---- | --------------------------------------------------------- |
| 默认 | 直接放置 `ZButton` 或 `ZIconButton`，点击事件由各按钮处理 |

## CSS 类名

| 选择器                                                                        | 位置                                                           |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `.z-button`、`.z-icon-button`                                                 | 实际可点击的根元素，也适用于自定义 `tag`                       |
| `.z-button__text`、`.z-button__icon`、`.z-button__loading`                    | 文字、图标和加载插槽的容器。加载时替换图标                     |
| `.z-icon-button__icon`、`.z-icon-button__loading`                             | 图标按钮的内容和加载插槽容器                                   |
| `.z-button-group`、`.z-button-group--vertical`、`.z-button-group--horizontal` | 按钮组和排列方向                                               |
| `.z-button--primary`、`.z-button--plain`、`.z-button--small`                  | 生效的类型、外观和非默认尺寸。图标按钮使用 `.z-icon-button--*` |
| `.is-disabled`、`.is-loading`、`.is-circle`、`.is-round`、`.is-dashed`        | 根元素上的禁用、加载、圆形、圆角和虚线状态                     |
| `.z-icon-button.is-pressed`                                                   | 已按下的图标按钮                                               |

按钮会反映从按钮组或全局配置继承的类型、外观和尺寸。例如 `.z-button.z-button--primary .z-button__text` 只选中主按钮的文字。加载期间即使未设置 `disabled` 也会阻止点击，此时可用 `.is-loading` 定位
