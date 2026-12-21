<script setup lang="ts">
import BadgeDemo from '../examples/BadgeDemo.vue'
import BadgeDotDemo from '../examples/BadgeDotDemo.vue'
import BadgeContentDemo from '../examples/BadgeContentDemo.vue'
</script>

# Badge 徽标

在图标或文字旁标记数量和状态。

## 数字与上限

传入默认插槽时，徽标定位在主体右上角。省略插槽时，徽标可以随文字排列。

初始有 9 条未读。点击「新增消息」后徽标显示 `9+`，实际数量继续增加。点击铃铛清零，再切换「显示零值」观察数字 `0` 的显隐

<DemoExample>

<ClientOnly>
  <BadgeDemo />
</ClientOnly>

<template #source>

<<< @/examples/BadgeDemo.vue

</template>

</DemoExample>

## 头像上的圆点

`is-dot` 不需要 `value`。关闭「在线」时用 `hidden` 只隐藏圆点，头像保留原位。这里用 `[-4, 4]` 把圆点向左、向下各移 4 px

<DemoExample>

<ClientOnly>
  <BadgeDotDemo />
</ClientOnly>

<template #source>

<<< @/examples/BadgeDotDemo.vue

</template>

</DemoExample>

## 独立徽标与自定义内容

拖动滑块超过 20，`#content` 收到的是 `20+`，可以在后面追加单位。拖到 0 时，旁边的文字徽标显示「已清空」

<DemoExample>

<ClientOnly>
  <BadgeContentDemo />
</ClientOnly>

<template #source>

<<< @/examples/BadgeContentDemo.vue

</template>

</DemoExample>

## Badge API {#api}

### 属性

| 属性                        | 说明                           | 类型                                                        | 默认值     |
| --------------------------- | ------------------------------ | ----------------------------------------------------------- | ---------- |
| `value`                     | 显示内容，仅数字受 `max` 限制  | `string \| number`                                          | —          |
| `max`                       | 显示上限，超出时显示上限和加号 | `number`                                                    | `99`       |
| `type`                      | 徽标类型                       | `'primary' \| 'success' \| 'info' \| 'warning' \| 'danger'` | `'danger'` |
| `is-dot`                    | 仅显示圆点                     | `boolean`                                                   | `false`    |
| `show-zero`                 | 显示数字 0                     | `boolean`                                                   | `true`     |
| `hidden`                    | 隐藏徽标并保留主体             | `boolean`                                                   | `false`    |
| `offset`                    | 水平和垂直偏移，单位为 px      | `[number, number]`                                          | `[0, 0]`   |
| `color`                     | 自定义背景色                   | `string`                                                    | —          |
| `badge-class / badge-style` | 数字或圆点的样式类与内联样式   | `string` / `StyleValue`                                     | —          |

`max` 和 `show-zero` 只处理数字，字符串 `'0'` 仍会显示。非圆点模式下，空字符串和未传值都不渲染徽标，提供 `content` 插槽也需要有效的 `value`

### 插槽

| 名称      | 说明                                                     |
| --------- | -------------------------------------------------------- |
| 默认      | 放置徽标所依附的主体                                     |
| `content` | 接收 `{ value }`，替换处理上限后的内容。圆点模式下不渲染 |

无自定义事件或公开方法。点击操作绑定在主体控件上

## CSS 类名

| 选择器                                                                                              | 位置                                                          |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `.z-badge`                                                                                          | 徽标根节点，隐藏徽标时仍保留主体                              |
| `.z-badge--primary`、`.z-badge--success`、`.z-badge--warning`、`.z-badge--danger`、`.z-badge--info` | 根节点的徽标类型                                              |
| `.z-badge.is-dot`                                                                                   | 圆点模式下的根节点                                            |
| `.z-badge__content`                                                                                 | 数字、文字或圆点容器，与 `badge-class` 合并。徽标隐藏时不渲染 |
