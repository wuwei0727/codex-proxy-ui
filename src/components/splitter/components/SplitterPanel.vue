<script setup lang="ts">
import type { SplitterPanelEmits, SplitterPanelProps, SplitterPanelSlots } from '../types'
import { inject, useTemplateRef } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { splitterKey } from '../context'

const props = withDefaults(defineProps<SplitterPanelProps>(), { resizable: true })
const emit = defineEmits<SplitterPanelEmits>()
const slots = defineSlots<SplitterPanelSlots>()
const ns = useNamespace('splitter-panel')
const element = useTemplateRef('element')
const pixels = inject(splitterKey, null)?.register({
  element,
  props,
  slots,
  resize: size => emit('update:size', size),
})
</script>

<template>
  <div
    ref="element"
    :class="[ns.b(), ns.is('collapsed', pixels === 0)]"
    :inert="pixels === 0"
    :style="{ flexBasis: pixels == null ? (typeof size === 'number' ? `${size}px` : size) : `${pixels}px` }"
  >
    <slot />
  </div>
</template>
