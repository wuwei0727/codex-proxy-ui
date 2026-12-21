<script setup lang="ts">
import WatermarkDemo from '../examples/WatermarkDemo.vue'
import WatermarkSettingsDemo from '../examples/WatermarkSettingsDemo.vue'
import WatermarkImageDemo from '../examples/WatermarkImageDemo.vue'
</script>

# Watermark 水印

在指定区域叠加文字或图片水印。

## 文字水印

将报表、图片或预览区放进默认插槽，水印只覆盖这个区域，跟随内容滚动。

设置 `content` 后，组件按文字大小生成重复图案。试着选中一段文字或展开明细，水印层不拦截点击，也不参与文档排版。只展示图案时，给容器设置高度或最小高度

<DemoExample wide>

<ClientOnly>
  <WatermarkDemo />
</ClientOnly>

<template #source>

<<< @/examples/WatermarkDemo.vue

</template>

</DemoExample>

## 多行内容与间距

传入字符串数组，每项占一行。修改接收人、旋转角度或间距，观察图案如何错列平铺。`font.fontGap` 只改变同一组文字的行距，`gap` 控制相邻图案的距离。此例固定了首个图案的偏移，调整间距时起点保持不变

<DemoExample wide>

<ClientOnly>
  <WatermarkSettingsDemo />
</ClientOnly>

<template #source>

<<< @/examples/WatermarkSettingsDemo.vue

</template>

</DemoExample>

## 图片与加载失败

`image` 优先于文字。图片按指定宽高绘制，建议使用展示尺寸两倍或三倍的透明图片，保留原图比例。远程图片需要允许跨域读取，加载失败时显示 `content`。切换开关可观察回退效果

<DemoExample wide>

<ClientOnly>
  <WatermarkImageDemo />
</ClientOnly>

<template #source>

<<< @/examples/WatermarkImageDemo.vue

</template>

</DemoExample>

## Watermark API {#api}

`ZWatermark` 的按需导入路径为 `@codex-proxy/ui/watermark`。

### 属性

| 属性      | 说明                                | 类型                | 默认值                   |
| --------- | ----------------------------------- | ------------------- | ------------------------ |
| `content` | 水印文字，数组按顺序逐行绘制        | `string / string[]` | `'Codex Proxy UI'`       |
| `image`   | 图片地址或 Data URL                 | `string`            | —                        |
| `width`   | 旋转前的单个图案宽度，单位 px       | `number`            | 文字自动测量，图片 `120` |
| `height`  | 旋转前的单个图案高度，单位 px       | `number`            | 文字自动测量，图片 `64`  |
| `rotate`  | 旋转角度，负值逆时针                | `number`            | `-22`                    |
| `font`    | 文字绘制样式                        | `WatermarkFontType` | 见下表                   |
| `gap`     | 水平和垂直间距，单位 px             | `[number, number]`  | `[100, 100]`             |
| `offset`  | 第一个图案相对左上角的偏移，单位 px | `[number, number]`  | `[gap[0]/2, gap[1]/2]`   |
| `z-index` | 容器内水印层级                      | `number`            | `9`                      |

### 字体配置

| 字段           | 说明                                       | 类型                                                         | 默认值                     |
| -------------- | ------------------------------------------ | ------------------------------------------------------------ | -------------------------- |
| `color`        | 文字颜色，显式指定后不随浅色或深色主题反转 | `string`                                                     | 浅色黑色 15%，深色白色 15% |
| `fontSize`     | 字号，数字按 px 计算                       | `number / string`                                            | `16`                       |
| `fontStyle`    | 字形                                       | `normal / none / italic / oblique`                           | `normal`                   |
| `fontWeight`   | 字重                                       | `number / normal / bold / lighter / bolder`                  | `normal`                   |
| `fontFamily`   | 字体族                                     | `string`                                                     | `sans-serif`               |
| `fontGap`      | 多行文字行距，单位 px                      | `number`                                                     | `3`                        |
| `textAlign`    | 文字对齐方式                               | `start / end / left / right / center`                        | `center`                   |
| `textBaseline` | 文字基线                                   | `top / hanging / middle / alphabetic / ideographic / bottom` | `hanging`                  |

### 插槽

| 名称 | 说明                                     |
| ---- | ---------------------------------------- |
| 默认 | 需要覆盖水印的内容，内容高度决定容器高度 |

水印只标记浏览器中的展示区域，下载原文件或导出数据时不会自动写入水印。组件没有自定义事件和公开实例方法

## CSS 类名

| 选择器                | 位置                                                                       |
| --------------------- | -------------------------------------------------------------------------- |
| `.z-watermark`        | 包含默认插槽内容的根节点，合并传入的 `class`                               |
| `.z-watermark__layer` | 水印图案所在的覆盖层。图案生成后挂载，直接改写该层的类名或内联样式会被还原 |
