<script setup lang="ts">
import type { VNode } from 'vue'
import type { TimelineProps } from './types'
import { provide } from 'vue'
import { flattenSlotNodes } from '../../shared/utils/slotNodes'
import { timelineKey } from './context'

const props = withDefaults(defineProps<TimelineProps>(), { mode: 'start' })
const slots = defineSlots<{ default?: () => VNode[] }>()
provide(timelineKey, props)

function Items() {
  const nodes = flattenSlotNodes(slots.default?.() ?? [])
  return props.reverse
    ? nodes.reverse()
    : nodes
}
</script>

<template>
  <ol class="m-0 min-w-0 list-none p-0">
    <Items />
  </ol>
</template>
