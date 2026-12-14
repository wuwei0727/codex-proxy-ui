<script setup lang="ts">
import BadgeDemo from '../examples/BadgeDemo.vue'
</script>

# Badge 徽标

在按钮或头像旁显示数量、短文字或圆点。

## 数字与圆点

点击铃铛切换已读状态。`max` 限制数字的展示上限，`is-dot` 仅显示圆点。

<DemoExample>

<ClientOnly>
  <BadgeDemo />
</ClientOnly>

<template #source>

<<< @/examples/BadgeDemo.vue

</template>

</DemoExample>

## Badge API {#api}

### 属性

| 属性        | 说明                           | 类型                                                        | 默认值     |
| ----------- | ------------------------------ | ----------------------------------------------------------- | ---------- |
| `value`     | 显示内容，仅数字受 max 限制    | `string \| number`                                          | —          |
| `max`       | 显示上限，超出时显示上限和加号 | `number`                                                    | `99`       |
| `type`      | 徽标类型                       | `'primary' \| 'success' \| 'info' \| 'warning' \| 'danger'` | `'danger'` |
| `is-dot`    | 仅显示圆点                     | `boolean`                                                   | `false`    |
| `show-zero` | 显示数字 0                     | `boolean`                                                   | `true`     |
| `hidden`    | 隐藏徽标并保留主体             | `boolean`                                                   | `false`    |
| `offset`    | 水平和垂直偏移，单位为 px      | `[number, number]`                                          | `[0, 0]`   |
| `color`     | 自定义背景色                   | `string`                                                    | —          |

### 插槽

`default` 放置主体，省略时可单独展示徽标。`content` 接收 `{ value }`，用来自定义徽标内容。
