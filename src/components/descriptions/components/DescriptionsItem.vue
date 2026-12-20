<script setup lang="ts">
import type { DescriptionsItemProps } from '../types'

// 外层单元格由 Descriptions 渲染，class 也由它合并。
defineOptions({ inheritAttrs: false })

withDefaults(defineProps<DescriptionsItemProps>(), {
  label: '',
  span: 1,
  rowspan: 1,
  width: '',
  minWidth: '',
  align: 'left',
  className: '',
  labelClassName: '',
})

defineSlots<{
  label?: () => unknown
  default?: () => unknown
}>()
</script>

<template>
  <!-- 标签由列表放在同行或上一行，内容始终只挂载一次。 -->
  <slot />
</template>
