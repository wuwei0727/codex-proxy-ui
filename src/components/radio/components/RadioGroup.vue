<script setup lang="ts">
import type { ChoiceGroupProps } from '../../../shared/composables/useChoiceGroup'
import type { RadioValue } from '../types'
import { computed, nextTick, provide, useId, useTemplateRef } from 'vue'
import { useChoiceGroup } from '../../../shared/composables/useChoiceGroup'
import { radioGroupKey } from '../context'
import Radio from '../Radio.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ChoiceGroupProps & { name?: string, type?: 'radio' | 'button' }>(), {
  disabled: undefined,
  validateEvent: true,
  fill: '',
  textColor: '',
  type: 'radio',
})
const emit = defineEmits<{ change: [value: RadioValue] }>()
const model = defineModel<RadioValue | undefined>({ default: undefined })
const { context, options, groupAttrs, focus, blur, handleFocusOut } = useChoiceGroup<RadioValue>(props, 'radio', useTemplateRef<HTMLElement>('root'), model)

async function select(value: RadioValue) {
  model.value = value
  await nextTick()
  emit('change', value)
}

const generatedName = useId()
provide(radioGroupKey, {
  ...context,
  name: computed(() => props.name || generatedName),
  model,
  select,
})
defineExpose({ focus, blur })
</script>

<template>
  <div
    ref="root"
    v-bind="groupAttrs"
    class="flex min-w-0 flex-wrap items-center"
    :class="context.button.value ? 'gap-1' : 'gap-x-4 gap-y-3'"
    @focus.self="focus"
    @focusout="handleFocusOut"
  >
    <slot>
      <Radio v-for="(option, index) in options" :key="index" v-bind="option" />
    </slot>
  </div>
</template>
