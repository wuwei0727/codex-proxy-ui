<script setup lang="ts">
import { shallowRef } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { isSafeShadowValue } from '../../../theme/core/normalize'
import Input from '../../input/Input.vue'
import { useEditorLocale } from '../composables/useEditorLocale'
import ThemeTokenLabel from './ThemeTokenLabel.vue'

defineProps<{
  label: string
  token: string
  value: string
  overridden: boolean
}>()

const emit = defineEmits<{
  change: [value: string]
  reset: []
}>()
const ns = useNamespace('theme-editor')
const messages = useEditorLocale()
const input = shallowRef<string>()
const invalid = shallowRef(false)

function update(value: string) {
  input.value = value
  invalid.value = !isSafeShadowValue(value) || !CSS.supports('box-shadow', value)
  if (!invalid.value)
    emit('change', value)
}

function finish() {
  input.value = undefined
  invalid.value = false
}
</script>

<template>
  <div :class="[ns.e('field'), ns.em('field', 'text'), ns.is('overridden', overridden), ns.is('invalid', invalid)]" class="grid gap-2 rounded-z-lg bg-z-fill-quaternary px-3 py-3">
    <ThemeTokenLabel :label="label" :token="token" :overridden="overridden" @reset="emit('reset')" />
    <Input
      :model-value="input ?? value"
      :aria-label="label"
      class="font-mono"
      :aria-invalid="invalid || undefined"
      @update:model-value="update"
      @blur="finish"
    />
    <span v-if="invalid" :class="ns.e('error')" role="alert" class="text-z-xs text-z-error">
      {{ messages.invalidShadow }}
    </span>
  </div>
</template>
