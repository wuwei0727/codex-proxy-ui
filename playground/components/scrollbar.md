<script setup lang="ts">
import ScrollbarDemo from '../examples/ScrollbarDemo.vue'
import ScrollbarLoadDemo from '../examples/ScrollbarLoadDemo.vue'
</script>

# Scrollbar 滚动容器

为内容区域或已有的滚动容器提供滚动条。

## 基础用法

日志区域通过 `height` 固定为 180px。滚动时可看到横向和纵向偏移量。点击“查看最新记录”跳到底部，点击“回到开头”同时复位两个方向

启用 `horizontal` 后，缩窄窗口直到日志超出容器宽度，即可拖动底部滑块查看每行末尾

<DemoExample>

<ClientOnly>
  <ScrollbarDemo />
</ClientOnly>

<template #source>

<<< @/examples/ScrollbarDemo.vue

</template>

</DemoExample>

## 滚动到底部追加内容

`max-height` 允许容器随内容增高，达到上限后才出现滚动条。滚到列表底部，示例每次追加最多 8 个本地批次，直到全部 22 个批次可见。`always` 让有溢出的轨道保持可见

<DemoExample>

<ClientOnly>
  <ScrollbarLoadDemo />
</ClientOnly>

<template #source>

<<< @/examples/ScrollbarLoadDemo.vue

</template>

</DemoExample>

`end-reached` 在向边界滚动并到达时触发。只处理 `bottom` 可避免横向滚动或回到顶部误触发加载。接入远程数据时还应检查请求是否在途、是否还有下一页

## 页面与外部容器

`target="document"` 将滚动条连接到页面，保留锚点跳转、目录跟随和浏览器滚动位置恢复。页面内容仍放在原有位置，组件只渲染轨道

```vue
<script setup lang="ts">
import { ZScrollbar } from '@codex-proxy/ui'
</script>

<template>
  <ZScrollbar target="document" class="page-scrollbar" />
</template>

<style scoped>
.page-scrollbar {
  position: fixed;
  inset: 0 0 0 auto;
  width: 12px;
  height: auto;
}
</style>
```

`target` 也可传入已有滚动元素，滚动条根节点的尺寸与位置应覆盖该元素的可视区域。外部容器的内容尺寸变化后调用 `update()`；页面模式自动观察正文尺寸

连接外部目标时隐藏其原生滚动条，切换目标或卸载时恢复；此模式不渲染默认插槽

## Scrollbar API {#api}

### 属性

| 属性                  | 说明                               | 类型                        | 默认值  |
| --------------------- | ---------------------------------- | --------------------------- | ------- |
| `height / max-height` | 容器高度与最大高度，数字按 px 处理 | `string \| number`          | —       |
| `horizontal`          | 显示横向滚动轨道                   | `boolean`                   | `false` |
| `vertical`            | 显示纵向滚动轨道                   | `boolean`                   | `true`  |
| `always`              | 溢出时始终显示滚动条               | `boolean`                   | `false` |
| `target`              | 已有滚动元素或整个页面             | `HTMLElement \| 'document'` | —       |

### 事件

| 事件          | 参数                        | 说明                                          |
| ------------- | --------------------------- | --------------------------------------------- |
| `scroll`      | `{ scrollTop, scrollLeft }` | 滚动时传出垂直和水平偏移量，单位为 px         |
| `end-reached` | `direction`                 | 到达的边界方向，`top / bottom / left / right` |

### 插槽

| 名称 | 说明                                     |
| ---- | ---------------------------------------- |
| 默认 | 内置滚动容器的内容，未设置 target 时生效 |

### 实例

| 方法                               | 说明                                   |
| ---------------------------------- | -------------------------------------- |
| `update()`                         | 内容尺寸变化后重算滚动条               |
| `scrollToTop() / scrollToBottom()` | 滚动到顶部或底部，返回 `Promise<void>` |

| 属性      | 说明                                       |
| --------- | ------------------------------------------ |
| `wrapRef` | 当前滚动元素，可读取 scrollTop、scrollLeft |

## CSS 类名

| 选择器                                                             | 位置                                                                |
| ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `.z-scrollbar.z-scrollbar--custom`                                 | 组件根元素。用这个组合排除仅使用 `z-scrollbar` 工具类的原生滚动区域 |
| `.z-scrollbar__wrap`、`.z-scrollbar__view`                         | 内部滚动区域及其内容容器。使用外部 `target` 时不渲染这两个节点      |
| `.z-scrollbar__track`                                              | 滚动条轨道                                                          |
| `.z-scrollbar__track--vertical`、`.z-scrollbar__track--horizontal` | 纵向、横向轨道                                                      |
| `.z-scrollbar__thumb`、`.z-scrollbar__thumb.is-dragging`           | 滑块和拖动中的滑块                                                  |
