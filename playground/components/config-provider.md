<script setup lang="ts">
import ConfigProviderDemo from '../examples/ConfigProviderDemo.vue'
import ConfigProviderSizeDemo from '../examples/ConfigProviderSizeDemo.vue'
</script>

# ConfigProvider 全局配置

为整个应用或局部区域统一设置组件默认值。

## 统一尺寸与局部覆盖

配置随属性更新，传送到其他 DOM 容器的浮层也会继承。

在第一个输入框里输入文字，再切换「紧凑布局」。上方输入框和清空按钮一起改变大小，下方预览显式设置了 `size="default"`，因此尺寸始终不变。调整配置不影响已输入的内容。

<DemoExample>

<ClientOnly>
  <ConfigProviderSizeDemo />
</ClientOnly>

<template #source>

<<< @/examples/ConfigProviderSizeDemo.vue

</template>

</DemoExample>

## 嵌套配置

切换「圆角按钮」后，点击「预览」查看浮层中的按钮。「重置」位于内层，使用独立的按钮配置，仍然继承外层尺寸

<DemoExample wide>

<ClientOnly>
  <ConfigProviderDemo />
</ClientOnly>

<template #source>

<<< @/examples/ConfigProviderDemo.vue

</template>

</DemoExample>

## 禁用范围

需要统一禁用表单时，给 [ZForm](./form.md#统一禁用) 设置 `disabled`。按钮、输入框等控件继承表单状态。提交期间只需阻止一个操作时，直接给对应按钮设置 `loading` 或 `disabled`

要暂停整个页面区域的键盘和指针交互，可在原生容器上绑定 `:inert="busy"`。将进度提示和取消入口放在容器外。已传送到容器外的弹层需单独管理关闭和操作状态

## ConfigProvider API {#api}

### 属性

| 属性      | 说明                                                                                            | 类型                        | 默认值 |
| --------- | ----------------------------------------------------------------------------------------------- | --------------------------- | ------ |
| `locale`  | [组件语言](../guide/i18n.md)，默认英文                                                          | `UiLocale`                  | 英文   |
| `size`    | [组件尺寸](../guide/api.md#组件尺寸)，省略时保留各组件的默认尺寸                                | `small`、`default`、`large` | 继承   |
| `z-index` | 浮层的起始层级，默认 `2000`                                                                     | `number`                    | `2000` |
| `button`  | [按钮](./button.md#api)的 `type`、`plain`、`text`、`round`、`dashed` 和 `autoInsertSpace`       | `ButtonConfigContext`       | 继承   |
| `card`    | [卡片](./card.md#api)的 `shadow`                                                                | `CardConfigContext`         | 继承   |
| `form`    | [字段说明溢出提示](./form.md#description-overflow)的 `showDescriptionOverflowTooltip`，默认关闭 | `FormConfigContext`         | 继承   |
| `link`    | [链接](./link.md)的 `type` 和 `underline`                                                       | `LinkConfigContext`         | 继承   |
| `table`   | [表格溢出提示](./table.md#overflow)的 `showOverflowTooltip` 和 `tooltipOptions`                 | `TableTooltipConfig`        | 继承   |

### 覆盖顺序

- 组件显式属性优先，包括 `:round="false"`。按钮的 `type` 依次读取按钮、按钮组、全局配置
- 内层未指定的配置继承外层。传入 `button`、`card`、`form` 或 `link` 时整组替换。只想修改一项时，可以通过外层默认插槽读取 `config` 并展开对应配置
- `ZForm` 的 `show-description-overflow-tooltip` 优先于 `form.showDescriptionOverflowTooltip`。独立使用的 `ZFormItem` 直接读取区域配置
- `table` 和 `table.tooltipOptions` 分别按字段合并。表格和列可以单独覆盖
- [Popover](./popover.md#api)、Select 的下拉面板和 Dialog 在起始层级上按打开顺序递增。单个 Popover 或 Dialog 可通过 `z-index` 固定层级

### 插槽

| 名称 | 说明                                                                                  |
| ---- | ------------------------------------------------------------------------------------- |
| 默认 | 接收 `{ config }`，包含当前作用域合并后的配置。组件自身的默认值和局部属性由各组件处理 |

```vue
<ZConfigProvider v-slot="{ config }" :button="{ type: 'primary', round: true }">
  <ZConfigProvider :button="{ ...config.button, round: false }">
    <ZButton>保存</ZButton>
  </ZConfigProvider>
</ZConfigProvider>
```

## CSS 类名

`ZConfigProvider` 只渲染默认插槽，没有自己的 DOM 元素。需要限定样式范围时，把类名加在业务容器或具体组件上。组件会根据实际继承的配置更新类名，见[按钮](./button.md#css-类名)
