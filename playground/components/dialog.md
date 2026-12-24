<script setup lang="ts">
import DialogDemo from '../examples/DialogDemo.vue'
import DialogSubmitDemo from '../examples/DialogSubmitDemo.vue'
</script>

# Dialog 弹窗

在弹窗中展示信息或处理任务。

## 基础用法

点击「编辑名称」，修改名称后先取消，再次打开时仍显示原值。确认保存才写回分组，空名称无法提交。

通过 `v-model` 控制显示状态，使用 `title` 提供可访问名称。把临时输入放在草稿里，可以让关闭按钮、遮罩和 Esc 共用取消逻辑。

<DemoExample>

<ClientOnly>
  <DialogDemo />
</ClientOnly>

<template #source>

<<< @/examples/DialogDemo.vue

</template>

</DemoExample>

## 提交、失败与重试

点击「连接」后，试着按 Esc 或点击遮罩。请求期间用同一个状态禁用关闭按钮、遮罩、键盘和底部取消操作，并在提交函数内拦截重复调用。

示例用本地延时模拟请求。第一次连接会超时，弹窗保留输入。关闭「模拟失败」再试，成功后才关闭。用 `finally` 解除锁定，让失败后仍可取消或重试。

<DemoExample>

<ClientOnly>
  <DialogSubmitDemo />
</ClientOnly>

<template #source>

<<< @/examples/DialogSubmitDemo.vue

</template>

</DemoExample>

## Dialog API {#api}

### 属性

| 属性                                                        | 说明                                       | 类型                                                        | 默认值      |
| ----------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------- | ----------- |
| `v-model`                                                   | 打开状态                                   | `boolean`                                                   | `false`     |
| `title`                                                     | 对话框标题                                 | `string`                                                    | 必填        |
| `description`                                               | 标题说明                                   | `string`                                                    | —           |
| `width`                                                     | 数字为 px；受视口宽度限制                  | `number \| string`                                          | `'36rem'`   |
| `destroy-on-close`                                          | 退场后卸载插槽内容                         | `boolean`                                                   | `false`     |
| `fullscreen`                                                | 全屏显示                                   | `boolean`                                                   | `false`     |
| `body-scrollable`                                           | 正文整体滚动；关闭后由插槽内容管理滚动区域 | `boolean`                                                   | `true`      |
| `type`                                                      | 标题图标语义                               | `'default' \| 'info' \| 'warning' \| 'danger' \| 'success'` | `'default'` |
| `show-close / close-on-click-modal / close-on-press-escape` | 关闭按钮、遮罩、Escape 的独立策略          | `boolean`                                                   | `true`      |
| `before-close`                                              | 用户关闭前等待回调；false 阻止关闭         | `() => boolean \| void \| Promise<boolean \| void>`         | —           |
| `draggable`                                                 | 拖动标题，全屏时关闭拖动                   | `boolean`                                                   | `true`      |
| `role`                                                      | 无障碍角色                                 | `'dialog' \| 'alertdialog'`                                 | `'dialog'`  |
| `append-to`                                                 | 浮层挂载目标                               | `string \| HTMLElement`                                     | `'body'`    |
| `z-index`                                                   | 指定层级，省略时按打开顺序递增             | `number`                                                    | —           |
| `close-icon`                                                | 关闭图标                                   | `string \| Component`                                       | `X`         |
| `modal-class / header-class / body-class / footer-class`    | 遮罩和各内容区的样式类                     | `string`                                                    | —           |

需要局部滚动时设置 `:body-scrollable="false"`，插槽根节点使用 `min-height: 0` 的纵向 Flex 布局，由内部 `ZScrollbar` 管理滚动

窗口顶部有固定标题栏时，在 `:root` 或 `body` 上将 `--z-modal-inset-top` 设为需要预留的高度，默认值为 `0px`。Dialog 和 ConfirmDialog 的遮罩、面板和拖动范围都会避开这段区域，全屏模式也会保留这段空间

点击关闭按钮或遮罩、按 Esc，或调用实例和插槽提供的 `close()` 时，都会触发 `before-close`。等待回调期间无法重复关闭。直接修改 `v-model` 绑定的值会跳过此回调

弹窗内打开 Popover 或 Select 下拉菜单时，第一次按 Esc 只收起浮层。再次按 Esc 才按弹窗的 `close-on-press-escape` 设置处理

### 事件

| 事件                | 参数             | 说明                                             |
| ------------------- | ---------------- | ------------------------------------------------ |
| `open / close`      | 无               | 开始打开或关闭                                   |
| `opened / closed`   | 无               | 入场或退场结束，过渡被打断时不触发对应的完成事件 |
| `update:modelValue` | `value: boolean` | 组件内发起关闭时，在 `closed` 后回写 `false`     |

初始值为 `true` 时也会播放打开动画。内容在首次打开时挂载，默认保留到组件卸载。需要在每次退出后释放表单或图表时，启用 `destroy-on-close`

### 插槽

| 名称          | 说明                                                                               |
| ------------- | ---------------------------------------------------------------------------------- |
| 默认          | 弹窗正文                                                                           |
| `description` | 自定义描述                                                                         |
| `icon`        | 自定义图标                                                                         |
| `header`      | 接收 `{ titleId, close }`，自定义标题。将 `titleId` 绑定到标题元素以保留可访问名称 |
| `footer`      | 接收 `{ close }`，提供遵循关闭守卫的页脚操作                                       |

### 实例

| 方法      | 说明                                                |
| --------- | --------------------------------------------------- |
| `focus()` | 聚焦弹窗面板                                        |
| `close()` | 请求关闭，返回 `Promise<void>`，遵循 `before-close` |

### 自定义模态面板

`useModalFocus(panelRef, { isOpen, onEscape })` 提供焦点管理，可用于移动导航等自定义模态面板。打开前调用 `rememberFocus()`，挂载后调用 `focusInitial()`，将外层 `keydown` 交给 `handleKeydown`，退场完成后调用 `restoreFocus()`

面板设置 `role="dialog"`、`aria-modal="true"`、可访问名称和 `tabindex="-1"`。请自行添加遮罩、为背景设置 `inert` 并锁定滚动。`onEscape` 返回 `false` 可阻止当前面板处理 Esc。Tab 在可聚焦控件之间循环，退场和卸载恢复来源焦点，并避免抢走后续弹窗的焦点

当前控件被禁用或移除后，若焦点落到 `body` 且面板仍打开，焦点会回到面板。已移入其他控件或浮层的焦点保持不变

## CSS 类名

遮罩和面板一起挂载到 `append-to` 指定的容器，默认在 `body` 下。将 `class` 传给 `ZDialog` 可以单独定位面板

| 选择器                                                                                                   | 位置                                                                    |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `.z-dialog`                                                                                              | 弹窗面板                                                                |
| `.z-dialog--default`、`.z-dialog--info`、`.z-dialog--warning`、`.z-dialog--danger`、`.z-dialog--success` | 面板的 `type`                                                           |
| `.z-dialog.is-open`、`.z-dialog.is-fullscreen`                                                           | 展开、全屏状态的面板                                                    |
| `.z-dialog.is-draggable`、`.z-dialog.is-dragging`                                                        | 允许拖动、正在拖动的面板                                                |
| `.z-dialog__overlay`                                                                                     | 包住面板的遮罩，合并 `modal-class`                                      |
| `.z-dialog__header`、`.z-dialog__body`、`.z-dialog__footer`                                              | 头部、正文和页脚，分别合并 `header-class`、`body-class`、`footer-class` |
| `.z-dialog__icon`、`.z-dialog__close`                                                                    | 非默认类型的图标容器和右上角关闭按钮                                    |
| `.z-dialog__heading`、`.z-dialog__content`                                                               | 标题区容器和默认插槽的内容容器                                          |
| `.z-dialog__title`、`.z-dialog__description`                                                             | 内置标题和说明，使用 `header` 插槽时由插槽内容替换                      |
