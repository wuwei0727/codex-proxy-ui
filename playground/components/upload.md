<script setup lang="ts">
import UploadDemo from '../examples/UploadDemo.vue'
import UploadManualDemo from '../examples/UploadManualDemo.vue'
import UploadPictureDemo from '../examples/UploadPictureDemo.vue'
</script>

# Upload 上传

通过 `@codex-proxy/ui/upload` 导入 `ZUpload`。默认选中文件后立即上传，使用前设置 `action` 或提供 `http-request`。本页示例只在浏览器内处理文件。

## 选择和替换单个文件

把 `auto-upload` 设为 `false` 后，可以从 `file.raw` 取出原始文件，交给已有的提交逻辑。再次选择时，`on-exceed` 收到本次选择和已有列表，可清空后加入新文件。

选择文件 A，再用文件 B 替换它。列表中应只留下 B。点击「清空」会移除本地选择，重新选择同一文件也能触发更新。

<DemoExample>

<ClientOnly>
  <UploadDemo />
</ClientOnly>

<template #source>

<<< @/examples/UploadDemo.vue

</template>

</DemoExample>

## 拖放和手动上传

拖入两个文件，点击「开始上传」。文件名右侧的[进度环](./progress.md#圆环与仪表盘)随上传进度填充。点击第一行的环形停止按钮，该文件会回到待上传状态，第二个文件继续上传。点击「全部取消」可中止所有上传。再次点击「开始上传」时，已完成的文件会被跳过。

<DemoExample>

<ClientOnly>
  <UploadManualDemo />
</ClientOnly>

<template #source>

<<< @/examples/UploadManualDemo.vue

</template>

</DemoExample>

## 图片预览和失败处理

用 `v-model:file-list` 回显已有的 `logo.svg`。点击正方形缩略图，通过 `on-preview` 打开 [ImageViewer](./image-viewer.md)。悬停或用 Tab 聚焦卡片时，右上角会显示垃圾桶图标，点击即可移除图片，触屏设备上可直接操作。

选择一张不超过 1 MiB 的图片，新的缩略图会排在已有图片后面。再选一张超过限制的图片，已有图片会保留，列表下方会显示失败原因。移除图片后可以重新选择。

`before-upload` 检查文件类型。示例用返回 Promise 的 `http-request` 模拟大小限制，失败时从列表移除该项并调用 `on-error`。

<DemoExample>

<ClientOnly>
  <UploadPictureDemo />
</ClientOnly>

<template #source>

<<< @/examples/UploadPictureDemo.vue

</template>

</DemoExample>

## Upload API {#api}

### 属性

| 属性                              | 说明                                               | 类型                                            | 默认值   |
| --------------------------------- | -------------------------------------------------- | ----------------------------------------------- | -------- |
| `file-list` / `v-model:file-list` | 初始列表或双向绑定的文件列表                       | `UploadUserFile[]`                              | `[]`     |
| `action`                          | 请求地址                                           | `string`                                        | `'#'`    |
| `method`                          | 请求方法                                           | `string`                                        | `'post'` |
| `headers`                         | 请求头                                             | `Headers \| Record<string, any>`                | —        |
| `data`                            | 附加表单字段，函数按文件调用                       | `UploadData`、对应 Promise 或返回两者之一的函数 | `{}`     |
| `name`                            | 文件字段名                                         | `string`                                        | `'file'` |
| `with-credentials`                | 跨域请求携带凭据                                   | `boolean`                                       | `false`  |
| `http-request`                    | 接管单个文件的请求                                 | `UploadRequestHandler`                          | 内置 XHR |
| `auto-upload`                     | 选择后自动上传                                     | `boolean`                                       | `true`   |
| `multiple`                        | 一次接收多个文件                                   | `boolean`                                       | `false`  |
| `limit`                           | 列表总数上限，超出时拒绝整批                       | `number`                                        | 不限     |
| `accept`                          | 原生选择器的文件类型提示，拖放时应在上传前自行检查 | `string`                                        | `''`     |
| `drag`                            | 启用拖放区                                         | `boolean`                                       | `false`  |
| `directory`                       | 选择目录并展开文件，配合 `multiple` 接收全部文件   | `boolean`                                       | `false`  |
| `show-file-list`                  | 显示文件列表                                       | `boolean`                                       | `true`   |
| `list-type`                       | 文件列表样式                                       | `'text' \| 'picture' \| 'picture-card'`         | `'text'` |
| `crossorigin`                     | 缩略图的跨域方式                                   | `'anonymous' \| 'use-credentials' \| ''`        | —        |
| `disabled`                        | 禁用选择和列表操作                                 | `boolean`                                       | 跟随表单 |

`UploadUserFile` 至少提供 `name`。已有文件可传 `url`，未指定 `status` 时按已上传处理。回调中的 `UploadFile` 包含唯一的 `uid` 和 `status`，本地文件可从 `raw` 获取，上传进度和响应分别在 `percentage` 和 `response` 中

组件卸载时会取消未完成的请求并释放本地预览。用 `v-model:file-list` 保留文件列表时，重新挂载会根据 `raw` 重建本地预览，中断的上传回到待上传状态，可调用 `submit()` 重试。外部提供的图片地址由调用方管理。

### 回调属性

| 属性            | 参数                    | 调用时机与返回值                                                                 |
| --------------- | ----------------------- | -------------------------------------------------------------------------------- |
| `before-upload` | `rawFile`               | 上传前检查。返回 `false` 或拒绝 Promise 可中止，返回 File 或 Blob 可替换上传内容 |
| `before-remove` | `file, files`           | 移除前确认。返回 `false` 或拒绝 Promise 可保留该项                               |
| `on-change`     | `file, files`           | 选中、上传成功或失败时调用                                                       |
| `on-exceed`     | `selected, files`       | 超出数量上限，`selected` 是本次选择的 `File[]`                                   |
| `on-preview`    | `file`                  | 点击文件名或图片卡片中的缩略图                                                   |
| `on-remove`     | `file, files`           | 移除文件后调用                                                                   |
| `on-progress`   | `event, file, files`    | 上传进度变化，百分比在 `event.percent` 中                                        |
| `on-success`    | `response, file, files` | 状态变为 `success`                                                               |
| `on-error`      | `error, file, files`    | 失败项的状态为 `fail`，`files` 是移除该项后的列表                                |

### 自定义请求

`http-request(options)` 接收 `UploadRequestOptions`，包含 `action`、`method`、`headers`、`withCredentials`、`data`、`filename` 和 `file`。其中 `filename` 对应属性 `name`

- 返回 XMLHttpRequest 时，调用 `options.onProgress(event)`、`options.onSuccess(response)` 或 `options.onError(error)` 报告结果。取消时组件会调用请求的 `abort()`
- 返回 Promise 时，组件按兑现值或拒绝原因处理结果。取消后忽略迟到结果，底层任务仍由调用方管理

### 插槽

| 名称      | 说明                                                          |
| --------- | ------------------------------------------------------------- |
| 默认      | 选择区内容。提供 `trigger` 后，默认插槽改为选择区旁的独立操作 |
| `trigger` | 自定义文件选择区，原生输入负责点击和键盘操作                  |
| `tip`     | 选择区下方的提示                                              |
| `file`    | 自定义文件行，接收 `{ file, index }`                          |

### 实例

| 方法                    | 说明                                                          |
| ----------------------- | ------------------------------------------------------------- |
| `submit()`              | 上传所有带原始文件的 `ready` 项                               |
| `abort(file?)`          | 取消指定文件或全部进行中的请求，回到 `ready`                  |
| `clearFiles(statuses?)` | 按 `UploadStatus[]` 清理列表，省略时全部清空                  |
| `handleStart(rawFile)`  | 手动加入一个待上传文件，可用 `genFileId()` 设置 `rawFile.uid` |
| `handleRemove(file)`    | 移除文件，执行 `before-remove` 和 `on-remove`                 |

## CSS 类名

| 选择器                                                             | 作用位置                                                 |
| ------------------------------------------------------------------ | -------------------------------------------------------- |
| `.z-upload`                                                        | 上传根容器，合并传入的 `class`                           |
| `.z-upload--small`、`.z-upload--default`、`.z-upload--large`       | 根容器继承的尺寸                                         |
| `.z-upload--text`、`.z-upload--picture`、`.z-upload--picture-card` | 根容器上的文件列表样式                                   |
| `.z-upload.is-disabled`、`.z-upload.is-invalid`                    | 根容器的禁用、校验失败状态                               |
| `.z-upload.is-drag`、`.z-upload.is-dragging`                       | 启用拖放、文件拖入选择区时的根容器                       |
| `.z-upload__trigger`、`.z-upload__label`、`.z-upload__input`       | 选择区、接收点击和拖放的 `label`、原生文件输入框         |
| `.z-upload__tip`、`.z-upload__error`                               | 提示插槽容器、内置超限或失败提示                         |
| `.z-upload__list`、`.z-upload__item`                               | 文件列表 `ul`、文件项 `li`。自定义 `file` 插槽保留这两层 |
| `.z-upload__item.is-ready`、`.z-upload__item.is-uploading`         | 待上传、上传中的文件项                                   |
| `.z-upload__item.is-success`、`.z-upload__item.is-fail`            | 列表中状态为 `success` 或 `fail` 的文件项                |
| `.z-upload__thumbnail`、`.z-upload__name`、`.z-upload__preview`    | 内置缩略图、非卡片模式的文件名、预览按钮                 |
| `.z-upload__actions`、`.z-upload__progress`                        | 内置操作区、上传进度                                     |
| `.z-upload__abort`、`.z-upload__remove`                            | 取消上传、移除文件按钮                                   |
