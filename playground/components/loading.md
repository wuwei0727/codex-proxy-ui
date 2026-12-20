<script setup lang="ts">
import LoadingDemo from '../examples/LoadingDemo.vue'
import LoadingRefreshDemo from '../examples/LoadingRefreshDemo.vue'
</script>

# Loading 加载

用 `v-loading` 标记正在加载的局部区域。给容器留出最小高度，数据尚未返回时也能看清加载提示

## 布尔值控制显隐

在 `<script setup>` 中导入 `vLoading`，即可在原生容器上使用 `v-loading`。开关放在容器外，蒙层显示时仍能操作。关闭后可以看到原来的统计内容

<DemoExample wide>

<ClientOnly>
  <LoadingDemo />
</ClientOnly>

<template #source>

<<< @/examples/LoadingDemo.vue

</template>

</DemoExample>

## 刷新时保留原内容

点击「刷新统计」模拟一次耗时 2 秒的查询。等待期间切换「保留原内容」，对比透明蒙层和带模糊背景的蒙层。`preserveContent` 只改变外观，防止重复提交仍需单独禁用按钮

<DemoExample wide>

<ClientOnly>
  <LoadingRefreshDemo />
</ClientOnly>

<template #source>

<<< @/examples/LoadingRefreshDemo.vue

</template>

</DemoExample>

## 全局注册

多个页面共用时，在应用入口的 `app.mount()` 之前注册一次，组件内即可省去局部导入

```ts
import { vLoading } from '@codex-proxy/ui'

app.directive('loading', vLoading)
```

## Loading API {#api}

### 指令值

`LoadingBinding` 为 `boolean | LoadingOptions`。传 `true` 等价于传 `{ loading: true }`。对象中只提供 `text` 不会开启蒙层

| LoadingOptions    | 类型      | 默认值      | 说明                                     |
| ----------------- | --------- | ----------- | ---------------------------------------- |
| `loading`         | `boolean` | `false`     | 控制蒙层显隐                             |
| `text`            | `string`  | `'Loading'` | 省略时使用英文默认值，空字符串只显示图标 |
| `preserveContent` | `boolean` | `false`     | 保留内容外观，移除背景与模糊             |

显示期间容器带有 `aria-busy="true"`，蒙层使用 `role="status"`。关闭或卸载时指令移除蒙层，恢复原来的 `aria-busy`、定位和溢出样式。蒙层不会自动禁用容器内的键盘操作

## CSS 类名

| 选择器                                                         | 位置                                   |
| -------------------------------------------------------------- | -------------------------------------- |
| `.z-loading`                                                   | 指令挂入目标元素的蒙层，加载结束时移除 |
| `.z-loading--preserve-content`                                 | 保留原内容可见时的蒙层                 |
| `.z-loading__panel`、`.z-loading__spinner`、`.z-loading__text` | 提示面板、旋转图标和文案               |
