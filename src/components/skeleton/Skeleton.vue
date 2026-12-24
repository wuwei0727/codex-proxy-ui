<script setup lang="ts">
import { useNamespace } from '../../shared/composables/useNamespace'

type SkeletonShape = 'text' | 'block' | 'circle'

withDefaults(
  defineProps<{
    as?: keyof HTMLElementTagNameMap
    shape?: SkeletonShape
    animated?: boolean
  }>(),
  {
    as: 'span',
    shape: 'block',
    animated: true,
  },
)

const ns = useNamespace('skeleton')
</script>

<template>
  <component :is="as" :class="[ns.b(), ns.m(shape), ns.is('animated', animated)]" />
</template>
