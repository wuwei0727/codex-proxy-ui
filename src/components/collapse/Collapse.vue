<script setup lang="ts">
import type { CollapseActiveName, CollapseModelValue, CollapseProps } from './types'
import { computed, provide, shallowRef, useTemplateRef } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { isComposingKey } from '../../shared/utils/keyboard'
import { collapseKey } from './context'

const props = withDefaults(defineProps<CollapseProps>(), { expandIconPosition: 'right' })
const emit = defineEmits<{
  'update:modelValue': [value: CollapseModelValue]
  'change': [value: CollapseModelValue]
}>()
defineSlots<{ default?: () => unknown }>()

const ns = useNamespace('collapse')
const root = useTemplateRef<HTMLElement>('root')
const localValue = shallowRef<CollapseModelValue>([])
const activeNames = computed(() => {
  const value = props.modelValue ?? localValue.value
  const names = Array.isArray(value)
    ? [...value]
    : value === ''
      ? []
      : [value]
  return props.accordion
    ? names.slice(0, 1)
    : names
})

function setActiveNames(names: CollapseActiveName[]) {
  const value = props.accordion
    ? names[0] ?? ''
    : [...names]
  // 单向绑定 modelValue 时也由调用方决定是否接受展开请求。
  if (props.modelValue === undefined)
    localValue.value = value
  emit('update:modelValue', value)
  return value
}

function toggle(name: CollapseActiveName) {
  const names = activeNames.value
  const next = names.includes(name)
    ? names.filter(item => item !== name)
    : props.accordion
      ? [name]
      : [...names, name]
  emit('change', setActiveNames(next))
}

function navigate(event: KeyboardEvent) {
  if (!root.value || isComposingKey(event) || event.altKey || event.ctrlKey || event.metaKey
    || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
    return
  }
  const headers = [
    ...root.value.querySelectorAll<HTMLButtonElement>('[data-collapse-header]:not(:disabled)'),
  ]
    .filter(header => header.closest('[data-collapse]') === root.value)
  const index = headers.indexOf(event.currentTarget as HTMLButtonElement)
  if (index < 0)
    return
  event.preventDefault()
  const next = event.key === 'Home'
    ? 0
    : event.key === 'End'
      ? headers.length - 1
      : (index + (event.key === 'ArrowUp'
          ? -1
          : 1) + headers.length) % headers.length
  headers[next]?.focus()
}

provide(collapseKey, { props, activeNames, toggle, navigate })
defineExpose({ activeNames, setActiveNames })
</script>

<template>
  <div ref="root" class="grid min-w-0 grid-cols-1 gap-2" :class="[ns.b(), ns.is('accordion', accordion)]" data-collapse>
    <slot />
  </div>
</template>
