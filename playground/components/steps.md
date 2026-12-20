<script setup lang="ts">
import StepsDemo from '../examples/StepsDemo.vue'
import StepsStatusDemo from '../examples/StepsStatusDemo.vue'
import StepsSimpleDemo from '../examples/StepsSimpleDemo.vue'
</script>

# Steps 步骤条

用 `ZSteps` 表示流程进度，按执行顺序放置 `ZStep`。调用方更新 `active` 来推进或回退流程

## 当前步骤与方向

点击「下一步」观察连接线向前填充，再点「上一步」退回。切换到垂直排列后，进度沿上下方向移动。

`active` 从 0 开始。小于该序号的步骤显示完成状态，当前步骤使用进行中状态，其余步骤等待。当 `active` 等于步骤数时，全部步骤完成

<DemoExample wide>

<ClientOnly>
  <StepsDemo />
</ClientOnly>

<template #source>

<<< @/examples/StepsDemo.vue

</template>

</DemoExample>

## 失败与重试

检查失败时保持 `active` 指向出错的步骤，用 `process-status="error"` 标记失败。点击「补全说明并重试」，检查通过后将进度推进到末尾。若只想固定某个节点的状态，可以单独设置该项的 `status`。

<DemoExample wide>

<ClientOnly>
  <StepsStatusDemo />
</ClientOnly>

<template #source>

<<< @/examples/StepsStatusDemo.vue

</template>

</DemoExample>

## 紧凑流程

空间有限且每步只需要一个短标题时可使用 `simple`。点击前进和后退按钮，观察当前步骤和按钮的可用状态。首尾边界由示例控制，步骤条负责显示传入的进度。

<DemoExample wide>

<ClientOnly>
  <StepsSimpleDemo />
</ClientOnly>

<template #source>

<<< @/examples/StepsSimpleDemo.vue

</template>

</DemoExample>

## Steps API {#api}

| 属性             | 说明                                                      | 默认值         |
| ---------------- | --------------------------------------------------------- | -------------- |
| `active`         | 当前步骤的序号                                            | `0`            |
| `direction`      | 水平 `horizontal` 或垂直 `vertical`                       | `horizontal`   |
| `space`          | 单步占用空间，数字按像素计算，字符串支持百分比等 CSS 长度 | `''`，自动分配 |
| `align-center`   | 水平排列时居中显示标题和描述                              | `false`        |
| `simple`         | 简洁模式，水平显示图标与标题，省略描述和自定义间距        | `false`        |
| `finish-status`  | 已完成步骤的状态                                          | `finish`       |
| `process-status` | 当前步骤的状态                                            | `process`      |

默认插槽接收 `ZStep`。当 `active` 改变时，`change` 依次传出新旧序号

## Step API

| 属性          | 说明                               | 默认值         |
| ------------- | ---------------------------------- | -------------- |
| `title`       | 步骤标题                           | `''`           |
| `description` | 步骤说明                           | `''`           |
| `icon`        | 图标组件或已注册的组件名           | `''`           |
| `status`      | 指定本步状态，覆盖按序号推导的结果 | `''`，自动推导 |

`status`、`finish-status`、`process-status` 均支持 `wait`、`process`、`finish`、`success`、`error`。当前步骤标记为 `aria-current="step"`，读屏状态文本跟随语言配置

`title`、`description`、`icon` 插槽分别替换对应内容。未指定图标时，成功与错误显示状态图标，其余状态显示步骤编号

## CSS 类名

| 选择器                                                           | 作用位置                                             |
| ---------------------------------------------------------------- | ---------------------------------------------------- |
| `.z-steps`                                                       | 步骤列表 `ol`                                        |
| `.z-steps--horizontal`、`.z-steps--vertical`、`.z-steps--simple` | 水平、垂直、简洁布局。简洁模式优先于 `direction`     |
| `.z-step`、`.z-step.is-active`                                   | 单步 `li`、当前步骤。当前步骤由 `active` 决定        |
| `.z-step.is-wait`、`.z-step.is-process`、`.z-step.is-finish`     | 等待、进行中、已完成的步骤                           |
| `.z-step.is-success`、`.z-step.is-error`                         | 成功、出错的步骤。单步 `status` 可覆盖自动推导的状态 |
| `.z-step__line`、`.z-step__arrow`                                | 普通布局的连接线、简洁布局的箭头                     |
| `.z-step__icon`                                                  | 编号或图标容器                                       |
| `.z-step__content`、`.z-step__title`、`.z-step__description`     | 文字区域、标题、说明                                 |
