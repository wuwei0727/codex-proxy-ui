<script setup lang="ts">
import { RotateCcw } from '@lucide/vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import IconButton from '../../icon-button/IconButton.vue'
import { useEditorLocale } from '../composables/useEditorLocale'

defineProps<{
  label: string
  token: string
  description?: string
  overridden?: boolean
}>()

const emit = defineEmits<{ reset: [] }>()
const ns = useNamespace('theme-editor')
const messages = useEditorLocale()
</script>

<template>
  <div class="flex min-w-0 items-center justify-between gap-1" :class="ns.e('label')">
    <div class="min-w-0">
      <strong class="block text-z-sm font-bold wrap-anywhere text-z-text">{{ label }}</strong>
      <code class="mt-1 block truncate font-mono text-[10px] text-z-text-quaternary" :class="ns.e('token')">{{ token }}</code>
      <p v-if="description" class="mt-1.5 mb-0 truncate text-[10px] leading-[1.45] font-emphasis text-z-text-secondary">
        {{ description }}
      </p>
    </div>
    <IconButton
      text
      :class="[ns.e('reset'), { invisible: !overridden }]"
      :disabled="!overridden"
      :aria-label="messages.restoreDerivedValue(label)"
      :icon="RotateCcw"
      size="small"
      type="primary"
      @click="emit('reset')"
    />
  </div>
</template>
