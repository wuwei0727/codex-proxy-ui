<script setup lang="ts">
import type { VNode } from 'vue'
import type { TimelineProps } from './types'
import { provide } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { flattenSlotNodes } from '../../shared/utils/slotNodes'
import { timelineKey } from './context'

const props = withDefaults(defineProps<TimelineProps>(), { mode: 'start' })
const slots = defineSlots<{ default?: () => VNode[] }>()
const ns = useNamespace('timeline')
provide(timelineKey, props)

function Items() {
  const nodes = flattenSlotNodes(slots.default?.() ?? [])
  return props.reverse
    ? nodes.reverse()
    : nodes
}
</script>

<template>
  <ol class="m-0 min-w-0 list-none p-0" :class="[ns.b(), ns.m(mode), ns.is('reverse', reverse)]">
    <Items />
  </ol>
</template>
