<script setup lang="ts">
import ImageDemo from '../examples/ImageDemo.vue'
import ImageErrorDemo from '../examples/ImageErrorDemo.vue'
import ImageFitDemo from '../examples/ImageFitDemo.vue'
</script>

# Image 图片

展示图片，支持加载占位、失败回退和大图预览。

## 缩略图与预览

通过容器尺寸和 `fit` 控制图片如何填充空间。

提供 `preview-src-list` 后，点击缩略图或聚焦后按 Enter、空格打开预览。用 `initial-index` 指定起始图片

<DemoExample wide>

<ClientOnly>
  <ImageDemo />
</ClientOnly>

<template #source>

<<< @/examples/ImageDemo.vue

</template>

</DemoExample>

## 同一张图片的三种填充方式

三个容器的宽高比相同。用 `contain` 显示完整横幅时上下会留白，`cover` 铺满容器时两侧会被裁掉，`fill` 会拉伸图像。需要让文字或标志保持原比例时，可使用 `contain` 或让容器与图片等比例。

<DemoExample wide>

<ClientOnly>
  <ImageFitDemo />
</ClientOnly>

<template #source>

<<< @/examples/ImageFitDemo.vue

</template>

</DemoExample>

## 加载和失败

初始图片地址无法加载，`error` 插槽显示「无法显示」。点击「加载图标」用有效的 `src` 重试，再点击「模拟失败」可重复验证。预先设置图片尺寸，让等待、失败和成功三种状态占用相同空间。

<DemoExample>

<ClientOnly>
  <ImageErrorDemo />
</ClientOnly>

<template #source>

<<< @/examples/ImageErrorDemo.vue

</template>

</DemoExample>

## Image API {#api}

`ZImage` 的按需导入路径为 `@codex-proxy/ui/image`。

### 属性

| 属性                 | 说明                                          | 类型                                                             | 默认值  |
| -------------------- | --------------------------------------------- | ---------------------------------------------------------------- | ------- |
| `src`                | 图片地址                                      | `string`                                                         | `''`    |
| `alt`                | 图片替代文字，预览入口也会使用                | `string`                                                         | `''`    |
| `fit`                | 对应 CSS object-fit                           | `'' \| 'contain' \| 'cover' \| 'fill' \| 'none' \| 'scale-down'` | `''`    |
| `loading`            | 原生加载策略，`eager` 优先于 `lazy` 属性      | `'eager' \| 'lazy'`                                              | —       |
| `lazy`               | 进入滚动容器视区后再请求图片                  | `boolean`                                                        | `false` |
| `scroll-container`   | 懒加载的滚动容器选择器或元素                  | `string \| HTMLElement`                                          | 视口    |
| `crossorigin`        | 缩略图与预览图的跨域设置                      | `'' \| 'anonymous' \| 'use-credentials'`                         | —       |
| `referrerpolicy`     | 传给缩略图的原生来源策略                      | `ReferrerPolicy`                                                 | —       |
| `preview-src-list`   | 预览地址列表，空数组关闭预览入口              | `string[]`                                                       | `[]`    |
| `preview-teleported` | 将预览挂载到 body，避免被祖先的变换或裁剪限制 | `boolean`                                                        | `false` |

`class`、`style` 作用于外层容器，其他原生图片属性透传给 `img`。预览的 `initial-index`、`infinite`、`hide-on-click-modal`、`close-on-press-escape`、`z-index`、`scale`、`zoom-rate`、`min-scale`、`max-scale`、`show-progress` 与 [ImageViewer](./image-viewer.md#api) 相同

### 事件

| 事件           | 参数            | 说明                               |
| -------------- | --------------- | ---------------------------------- |
| `load / error` | `event: Event`  | 缩略图加载成功或失败，传出原生事件 |
| `show / close` | 无              | 打开或关闭预览                     |
| `switch`       | `index: number` | 切换预览图片，传出从 0 开始的索引  |

### 插槽

| 名称                                | 说明                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| `placeholder`                       | 缩略图加载中的占位内容                                                               |
| `error`                             | 缩略图加载失败时的回退内容                                                           |
| `viewer`                            | 在预览中追加内容                                                                     |
| `progress / toolbar`                | 自定义预览进度和工具栏，参数见 [ImageViewer 插槽](./image-viewer.md#slots)           |
| `viewer-placeholder / viewer-error` | 自定义预览图加载中和失败时的内容，参数见 [ImageViewer 插槽](./image-viewer.md#slots) |

### 实例

| 方法            | 说明                                    |
| --------------- | --------------------------------------- |
| `showPreview()` | 打开预览，需要非空的 `preview-src-list` |

## CSS 类名

| 选择器                                                                                             | 位置                                                                   |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `.z-image`                                                                                         | 缩略图根节点，合并传入的 `class`                                       |
| `.z-image--contain`、`.z-image--cover`、`.z-image--fill`、`.z-image--none`、`.z-image--scale-down` | 指定 `fit` 后根节点上的填充方式                                        |
| `.z-image.is-loading`、`.z-image.is-error`                                                         | 正在加载、加载失败时的根节点                                           |
| `.z-image.is-previewable`                                                                          | 提供了非空预览列表的根节点                                             |
| `.z-image__wrapper`                                                                                | 图片外层，支持预览时为按钮                                             |
| `.z-image__img`                                                                                    | 原生 `img` 元素                                                        |
| `.z-image__placeholder`、`.z-image__error`                                                         | 加载占位容器和内置失败提示。`error` 插槽替换内置提示                   |
| `.z-image__viewer`                                                                                 | 打开预览后的 [ImageViewer](./image-viewer.md) 根节点，与缩略图分开挂载 |
