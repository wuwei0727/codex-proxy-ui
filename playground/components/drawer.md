<script setup lang="ts">
import DrawerDemo from '../examples/DrawerDemo.vue'
import DrawerGuardDemo from '../examples/DrawerGuardDemo.vue'
</script>

# Drawer 抽屉

从页面边缘展开面板，查看详情或编辑设置。

## 打开方向与尺寸

点击四个方向的入口，对比抽屉从哪一侧进入。`rtl` 从右侧进入，`ltr` 从左侧进入，`ttb` 从顶部进入，`btt` 从底部进入。修改开关后分别尝试「取消」和「保存」，外部状态只在保存时更新。

使用 `v-model` 控制抽屉。左右打开时 `size` 设置宽度，上下打开时设置高度。数字和数字字符串按像素计算，也可以传入百分比或其他 CSS 长度

<DemoExample wide>

<ClientOnly>
  <DrawerDemo />
</ClientOnly>

<template #source>

<<< @/examples/DrawerDemo.vue

</template>

</DemoExample>

## 关闭控制

点击关闭按钮或遮罩、按 Esc、调用 `handleClose()` 或标题插槽中的 `close()` 都会请求关闭。设置 `before-close` 后，调用 `done()` 确认关闭，调用 `done(true)` 取消关闭。等待期间不会重复请求，每次回调只接受第一次决定。直接将 `v-model` 设为 `false` 会跳过回调

打开时焦点进入抽屉，Tab 在面板内循环，退场完成后焦点回到触发控件。嵌套在其他弹窗中时，建议使用 `append-to-body`。默认锁定页面滚动，直到最后一个持有滚动锁的面板退场

## 离开前检查草稿

在抽屉里输入一行备注，然后按 Esc。此时 `before-close` 通过 `done(true)` 拒绝本次关闭，保留备注并显示提示。清空输入后再按 Esc 就能关闭。

「放弃草稿」直接更新打开状态，等 `closed` 触发后再清空数据，避免退场时文字先消失。

<DemoExample>

<ClientOnly>
  <DrawerGuardDemo />
</ClientOnly>

<template #source>

<<< @/examples/DrawerGuardDemo.vue

</template>

</DemoExample>

## Drawer API {#api}

### 属性

| 属性                                                     | 说明                                      | 类型                                         | 默认值   |
| -------------------------------------------------------- | ----------------------------------------- | -------------------------------------------- | -------- |
| `v-model`                                                | 打开状态                                  | `boolean`                                    | `false`  |
| `title`                                                  | 标题与无障碍名称，隐藏标题栏时也建议设置  | `string`                                     | `''`     |
| `direction`                                              | 从右、左、上、下打开                      | `'rtl' \| 'ltr' \| 'ttb' \| 'btt'`           | `'rtl'`  |
| `size`                                                   | 宽度或高度，受可用空间限制                | `number \| string`                           | `'30%'`  |
| `with-header`                                            | 显示标题栏，关闭后也会隐藏关闭按钮        | `boolean`                                    | `true`   |
| `header-aria-level`                                      | 默认标题的无障碍层级                      | `string`                                     | `'2'`    |
| `show-close`                                             | 显示标题栏关闭按钮                        | `boolean`                                    | `true`   |
| `close-icon`                                             | 自定义关闭图标                            | `string \| Component`                        | `X`      |
| `modal`                                                  | 显示遮罩                                  | `boolean`                                    | `true`   |
| `modal-penetrable`                                       | 仅在隐藏遮罩时允许点击背后的页面          | `boolean`                                    | `false`  |
| `lock-scroll`                                            | 锁定页面滚动                              | `boolean`                                    | `true`   |
| `close-on-click-modal`                                   | 点击遮罩请求关闭                          | `boolean`                                    | `true`   |
| `close-on-press-escape`                                  | 按 Esc 请求关闭                           | `boolean`                                    | `true`   |
| `before-close`                                           | 处理关闭请求                              | `(done: (cancel?: boolean) => void) => void` | —        |
| `destroy-on-close`                                       | 退场后卸载内容                            | `boolean`                                    | `false`  |
| `append-to-body`                                         | 将抽屉挂载到 body，默认在原位置渲染       | `boolean`                                    | `false`  |
| `append-to`                                              | 指定其他挂载目标时优先于 `append-to-body` | `string \| HTMLElement`                      | `'body'` |
| `z-index`                                                | 指定层级，省略时按打开顺序递增            | `number`                                     | —        |
| `modal-class / header-class / body-class / footer-class` | 遮罩和各分区样式类                        | `string \| object \| array \| boolean`       | —        |

### 事件

| 事件                | 参数             | 说明                                             |
| ------------------- | ---------------- | ------------------------------------------------ |
| `open / close`      | 无               | 开始打开或关闭                                   |
| `opened / closed`   | 无               | 入场或退场结束，过渡被打断时不触发对应的完成事件 |
| `update:modelValue` | `value: boolean` | 组件内发起关闭时，在 `closed` 后回写 `false`     |

### 插槽

| 名称     | 说明                                                                                       |
| -------- | ------------------------------------------------------------------------------------------ |
| 默认     | 抽屉正文，超出面板时内部滚动                                                               |
| `header` | 接收 `{ close, titleId, titleClass }`。未设置 `title` 时将 `titleId` 绑定到标题元素的 `id` |
| `footer` | 底部操作，由调用方控制保存和取消                                                           |

### 实例

| 方法            | 说明                          |
| --------------- | ----------------------------- |
| `handleClose()` | 请求关闭，遵循 `before-close` |

## CSS 类名

| 选择器                                                                 | 位置                                                                    |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `.z-drawer`                                                            | 抽屉面板，合并传入的 `class`                                            |
| `.z-drawer.is-open`                                                    | 展开的面板                                                              |
| `.z-drawer--rtl`、`.z-drawer--ltr`、`.z-drawer--ttb`、`.z-drawer--btt` | 分别从右、左、上、下滑入的面板                                          |
| `.z-drawer__overlay`                                                   | 包住面板的外层，合并 `modal-class`。关闭遮罩时仍保留                    |
| `.z-drawer__header`、`.z-drawer__body`、`.z-drawer__footer`            | 头部、正文和页脚，分别合并 `header-class`、`body-class`、`footer-class` |
| `.z-drawer__title`                                                     | 内置标题。自定义标题可绑定插槽参数 `titleClass` 沿用此类名              |
| `.z-drawer__close`                                                     | 头部关闭按钮                                                            |
