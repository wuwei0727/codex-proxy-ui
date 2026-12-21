<script setup lang="ts">
import LinkDemo from '../examples/LinkDemo.vue'
import LinkDisabledDemo from '../examples/LinkDisabledDemo.vue'
</script>

# Link 链接

打开网页、跳转到锚点或下载文件。

## 带图标的外部链接

在当前页面执行操作时，可用 [Button](./button.md) 的 `link` 外观。

点击链接在新标签页打开 Vue 文档。`icon` 属性在文字前插入图标，`#icon` 插槽在文字后标明会打开新页面，两者可以同时使用。这里设置 `underline="never"`，悬停时只改变文字颜色

<DemoExample>

<ClientOnly>
  <LinkDemo />
</ClientOnly>

<template #source>

<<< @/examples/LinkDemo.vue

</template>

</DemoExample>

## 按条件启用下载

打开「报表已生成」后点击链接，浏览器会请求下载本地生成的 CSV 文件。关闭开关再点击，下载次数保持不变。计数记录 `click` 事件，无法判断用户是否保存文件

<DemoExample>

<ClientOnly>
  <LinkDisabledDemo />
</ClientOnly>

<template #source>

<<< @/examples/LinkDisabledDemo.vue

</template>

</DemoExample>

## Link API {#api}

### 属性

| 属性            | 说明                              | 类型                                                                     | 默认值      |
| --------------- | --------------------------------- | ------------------------------------------------------------------------ | ----------- |
| `href / target` | 原生链接地址和打开目标            | `string`                                                                 | —           |
| `type`          | 文字颜色                          | `'default' \| 'primary' \| 'success' \| 'info' \| 'warning' \| 'danger'` | `'default'` |
| `underline`     | 下划线显示时机                    | `'always' \| 'hover' \| 'never' \| boolean`                              | `'hover'`   |
| `icon`          | 前置图标组件或名称                | `string \| Component`                                                    | —           |
| `disabled`      | 移除地址、跳过 Tab 聚焦并阻止点击 | `boolean`                                                                | `false`     |

`type` 和 `underline` 未指定时读取 [全局配置](./config-provider.md) 的 `link`。布尔值 `true` 对应 `hover`，`false` 对应 `never`。原生属性如 `rel` 和 `download` 直接传给 `<a>`

### 事件

| 事件    | 参数                | 说明                                                     |
| ------- | ------------------- | -------------------------------------------------------- |
| `click` | `event: MouseEvent` | 点击可用链接，可用 `event.preventDefault()` 取消本次跳转 |

### 插槽

| 名称   | 说明     |
| ------ | -------- |
| 默认   | 链接正文 |
| `icon` | 后置图标 |

## CSS 类名

| 选择器                                                                                                             | 位置                                                        |
| ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `.z-link`                                                                                                          | 原生 `a` 元素                                               |
| `.z-link--default`、`.z-link--primary`、`.z-link--success`、`.z-link--info`、`.z-link--warning`、`.z-link--danger` | 根节点的类型，包含从全局配置继承的值                        |
| `.z-link.is-disabled`                                                                                              | 禁用时的根节点                                              |
| `.z-link__icon`                                                                                                    | `icon` 属性指定的前置图标。后置 `icon` 插槽直接渲染在链接内 |
