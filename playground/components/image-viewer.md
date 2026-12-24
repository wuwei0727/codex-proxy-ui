<script setup lang="ts">
import ImageViewerDemo from '../examples/ImageViewerDemo.vue'
import ImageViewerToolbarDemo from '../examples/ImageViewerToolbarDemo.vue'
</script>

# ImageViewer 图片查看器

放大、旋转或切换预览中的图片。

## 独立预览

通过 `v-if` 打开查看器。点击关闭按钮、按 Esc 或点击允许关闭的遮罩后，组件先淡出，再触发 `close`。此时可将 `v-if` 设为 `false`。需要缩略图入口时可使用 [Image](./image.md)。

示例关闭循环切换，允许点击遮罩退出。关闭后焦点回到原来的触发控件

<DemoExample>

<ClientOnly>
  <ImageViewerDemo />
</ClientOnly>

<template #source>

<<< @/examples/ImageViewerDemo.vue

</template>

</DemoExample>

## 自定义工具栏与恢复上次位置

打开后点「下一张」，放大图片，再按 Esc。外部文本会显示刚才查看的图片。示例在 `switch` 时记录索引，下一次挂载通过 `initial-index` 恢复位置。

`toolbar` 插槽会替换默认工具栏。示例只保留缩放和切换功能，直接调用插槽提供的 `actions` 与 `next`。

<DemoExample>

<ClientOnly>
  <ImageViewerToolbarDemo />
</ClientOnly>

<template #source>

<<< @/examples/ImageViewerToolbarDemo.vue

</template>

</DemoExample>

## 操作

- 使用工具栏或滚轮缩放，拖动图片查看局部。切图时恢复初始比例和方向
- ←、→ 切换图片，↑、↓ 或 +、- 缩放，0 恢复初始视图
- Tab 和 Shift + Tab 在查看器内移动焦点，Esc 请求关闭

## ImageViewer API {#api}

`ZImageViewer` 的按需导入路径为 `@codex-proxy/ui/image-viewer`。

### 属性

| 属性                    | 说明                                  | 类型                                     | 默认值    |
| ----------------------- | ------------------------------------- | ---------------------------------------- | --------- |
| `url-list`              | 预览地址列表                          | `string[]`                               | `[]`      |
| `initial-index`         | 从 0 开始的初始索引，越界时显示第一张 | `number`                                 | `0`       |
| `infinite`              | 允许从首尾循环切换                    | `boolean`                                | `true`    |
| `hide-on-click-modal`   | 点击遮罩请求关闭                      | `boolean`                                | `false`   |
| `close-on-press-escape` | 按 Esc 请求关闭                       | `boolean`                                | `true`    |
| `teleported`            | 挂载到 body                           | `boolean`                                | `false`   |
| `z-index`               | 指定浮层层级                          | `number`                                 | 自动分配  |
| `zoom-rate`             | 单次缩放倍率，应大于 1                | `number`                                 | `1.2`     |
| `scale`                 | 初始缩放比例                          | `number`                                 | `1`       |
| `min-scale / max-scale` | 缩放比例下限和上限                    | `number`                                 | `0.2 / 7` |
| `show-progress`         | 显示当前序号和总数                    | `boolean`                                | `false`   |
| `crossorigin`           | 图片跨域设置                          | `'' \| 'anonymous' \| 'use-credentials'` | —         |

### 事件

| 事件     | 参数              | 说明                           |
| -------- | ----------------- | ------------------------------ |
| `close`  | 无                | 查看器退场结束后触发一次       |
| `switch` | `index: number`   | 切换图片后传出从 0 开始的索引  |
| `rotate` | `degrees: number` | 旋转后传出累计角度，顺时针为正 |
| `error`  | `event: Event`    | 图片加载失败，传出原生事件     |

### 插槽 {#slots}

| 名称                                | 说明                                                                          |
| ----------------------------------- | ----------------------------------------------------------------------------- |
| 默认                                | 追加预览内容                                                                  |
| `progress`                          | 自定义进度，接收 `{ activeIndex, total }`，优先于 `show-progress`             |
| `viewer-placeholder / viewer-error` | 自定义加载和失败内容，接收 `{ activeIndex, src }`                             |
| `toolbar`                           | 替换工具栏，接收 `{ actions, prev, next, reset, activeIndex, setActiveItem }` |

调用 `actions(action, options?)` 执行 `zoomIn`、`zoomOut`、`clockwise` 或 `anticlockwise`。可选参数为 `zoomRate`、`rotateDeg` 和 `enableTransition`。调用 `reset()` 在适应窗口和原始尺寸间切换

### 实例

| 方法                   | 说明                                         |
| ---------------------- | -------------------------------------------- |
| `setActiveItem(index)` | 切换到指定图片。关闭循环切换后，越界操作无效 |

## CSS 类名

| 选择器                                                                               | 位置                                                                |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `.z-image-viewer`                                                                    | 查看器根节点，合并传入的 `class`。启用 `teleported` 时挂载到 `body` |
| `.z-image-viewer.is-loading`、`.z-image-viewer.is-error`、`.z-image-viewer.is-empty` | 正在加载、加载失败、列表为空时的根节点                              |
| `.z-image-viewer.is-original`                                                        | 按原始尺寸显示时的根节点                                            |
| `.z-image-viewer__mask`                                                              | 启用 `hide-on-click-modal` 后接收背景点击的按钮                     |
| `.z-image-viewer__canvas`、`.z-image-viewer__img`                                    | 图片展示区和原生 `img` 元素                                         |
| `.z-image-viewer__status`                                                            | 加载、失败或空列表的提示容器                                        |
| `.z-image-viewer__close`、`.z-image-viewer__prev`、`.z-image-viewer__next`           | 关闭、上一张和下一张按钮                                            |
| `.z-image-viewer__progress`、`.z-image-viewer__toolbar`                              | 进度和工具栏容器，使用对应插槽时仍保留                              |
| `.z-image-viewer__scale`                                                             | 内置工具栏中的缩放比例                                              |
