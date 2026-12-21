<script setup lang="ts">
import type { RowProps } from './types'
import { provide, toRef } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { rowGutterKey } from './context'

const props = withDefaults(defineProps<RowProps>(), { tag: 'div', gutter: 0, justify: 'start' })
defineSlots<{ default?: () => unknown }>()
provide(rowGutterKey, toRef(props, 'gutter'))
const ns = useNamespace('row')
</script>

<template>
  <component :is="tag" :class="[ns.b(), ns.m(justify), ns.m(align)]" :style="gutter ? { marginInline: `${-gutter / 2}px` } : undefined">
    <slot />
  </component>
</template>
