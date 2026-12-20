<script setup lang="ts">
import { useNamespace } from '../../../shared/composables/useNamespace'
import ColorPicker from '../../color-picker/ColorPicker.vue'
import { useEditorLocale } from '../composables/useEditorLocale'
import ThemeTokenLabel from './ThemeTokenLabel.vue'

withDefaults(defineProps<{
  label: string
  token: string
  value: string
  description?: string
  predefine?: readonly string[]
  overridden?: boolean
  showAlpha?: boolean
}>(), {
  description: undefined,
  predefine: () => [],
  overridden: false,
  showAlpha: false,
})

const emit = defineEmits<{
  change: [value: string]
  reset: []
}>()
const ns = useNamespace('theme-editor')
const messages = useEditorLocale()
</script>

<template>
  <div :class="[ns.e('field'), ns.em('field', 'color'), ns.is('overridden', overridden)]" class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-z-lg bg-z-fill-quaternary px-3 py-3">
    <ThemeTokenLabel :label="label" :token="token" :description="description" :overridden="overridden" @reset="emit('reset')" />

    <div class="flex items-center gap-1.5 rounded-z bg-z-bg-container p-1 shadow-z-tertiary">
      <ColorPicker
        :model-value="value"
        :predefine="predefine"
        :show-alpha="showAlpha"
        :aria-label="messages.edit(label)"
        @update:model-value="emit('change', $event)"
      />
      <span class="min-w-17 font-mono text-[10px] tabular-nums text-z-text-secondary" :class="ns.e('value')">{{ value }}</span>
    </div>
  </div>
</template>
