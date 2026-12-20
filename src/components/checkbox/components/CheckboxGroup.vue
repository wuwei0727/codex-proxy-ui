<script setup lang="ts">
import type { ChoiceGroupProps } from '../../../shared/composables/useChoiceGroup'
import type { CheckboxValue } from '../types'
import { isEqual } from 'es-toolkit'
import { computed, nextTick, provide, useTemplateRef } from 'vue'
import { useChoiceGroup } from '../../../shared/composables/useChoiceGroup'
import { useNamespace } from '../../../shared/composables/useNamespace'
import Checkbox from '../Checkbox.vue'
import { checkboxGroupKey } from '../context'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ChoiceGroupProps<CheckboxValue> & {
  type?: 'checkbox' | 'button'
  min?: number
  max?: number
  tag?: string
}>(), {
  disabled: undefined,
  validateEvent: true,
  tag: 'div',
  type: 'checkbox',
})
const emit = defineEmits<{ change: [value: CheckboxValue[]] }>()
const ns = useNamespace('checkbox-group')
const model = defineModel<CheckboxValue[]>({
  default: () => [],
})
const { context, options, groupAttrs, focus, blur, handleFocusOut } = useChoiceGroup<CheckboxValue>(props, 'checkbox', useTemplateRef<HTMLElement>('root'), model)
const selected = computed(() => new Set(model.value))

function isChecked(value: CheckboxValue) {
  return typeof value === 'object'
    ? model.value.some(item => isEqual(item, value))
    : selected.value.has(value)
}

function isLimited(checked: boolean) {
  return checked
    ? props.min !== undefined && selected.value.size <= props.min
    : props.max !== undefined && selected.value.size >= props.max
}

async function toggle(value: CheckboxValue, checked: boolean) {
  const next = new Set(selected.value)
  if (checked) {
    next.add(value)
  }
  else if (typeof value === 'object') {
    for (const item of next) {
      if (isEqual(item, value))
        next.delete(item)
    }
  }
  else {
    next.delete(value)
  }
  const values = [...next]
  model.value = values
  await nextTick()
  emit('change', values)
}

provide(checkboxGroupKey, {
  ...context,
  isChecked,
  isLimited,
  toggle,
})
defineExpose({ focus, blur })
</script>

<template>
  <component
    :is="tag"
    ref="root"
    v-bind="groupAttrs"
    class="flex min-w-0 flex-wrap items-center"
    :class="[
      ns.b(), ns.m(context.size.value), context.button.value && ns.m('button'),
      ns.is('disabled', context.disabled.value), ns.is('invalid', context.invalid.value),
      context.button.value ? 'gap-1' : 'gap-x-4 gap-y-3',
    ]"
    @focus.self="focus"
    @focusout="handleFocusOut"
  >
    <slot>
      <Checkbox v-for="(option, index) in options" :key="index" v-bind="option" />
    </slot>
  </component>
</template>
