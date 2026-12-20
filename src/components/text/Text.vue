<script setup lang="ts">
import type { ComponentSize, TextType } from '../../shared/types'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'
import { textColors } from '../../shared/styles/text'

const props = withDefaults(defineProps<{
  type?: TextType
  size?: ComponentSize
  truncated?: boolean
  lineClamp?: string | number
  tag?: keyof HTMLElementTagNameMap
}>(), { tag: 'span' })
const ns = useNamespace('text')
const componentSize = useComponentSize(() => props.size)
</script>

<template>
  <component
    :is="tag" class="min-w-0 max-w-full"
    :class="[
      ns.b(), ns.m(type), componentSize !== 'default' && ns.m(componentSize),
      ns.is('truncated', truncated), ns.is('line-clamp', !truncated && !!lineClamp),
      type && textColors[type],
      { small: 'text-z-xs', default: 'text-z', large: 'text-z-lg' }[componentSize],
      truncated ? 'inline-block truncate align-bottom' : lineClamp ? 'line-clamp-(--text-lines)' : 'wrap-anywhere',
    ]"
    :style="lineClamp && !truncated ? { '--text-lines': lineClamp } : undefined"
  >
    <slot />
  </component>
</template>
