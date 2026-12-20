<script setup lang="ts">
import type { StepsProps } from './types'
import { computed, onMounted, onUpdated, provide, shallowRef, useTemplateRef, watch } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { stepsKey } from './context'

const props = withDefaults(defineProps<StepsProps>(), {
  space: '',
  active: 0,
  direction: 'horizontal',
  processStatus: 'process',
  finishStatus: 'finish',
})
const emit = defineEmits<{ change: [active: number, previous: number] }>()
defineSlots<{ default: () => unknown }>()

const ns = useNamespace('steps')
const list = useTemplateRef('list')
const ordered = shallowRef<Element[]>([])
let initialIndex = 0
provide(stepsKey, {
  props,
  register(element) {
    const initial = initialIndex++
    return computed(() => element.value
      ? ordered.value.indexOf(element.value)
      : initial)
  },
})

// 初次渲染按声明顺序编号，后续以实际列表顺序处理条件分支和带 key 的重排。
function syncOrder() {
  if (list.value)
    ordered.value = Array.from(list.value.children)
}
onMounted(syncOrder)
onUpdated(syncOrder)
watch(() => props.active, (active, previous) => emit('change', active, previous))
</script>

<template>
  <ol
    ref="list"
    class="m-0 flex min-w-0 list-none p-0"
    :class="[
      ns.b(), ns.m(simple ? 'simple' : direction),
      simple ? 'items-center gap-2 rounded-z bg-z-fill-tertiary px-3 py-2' : direction === 'vertical' ? 'flex-col' : 'overflow-x-auto',
    ]"
  >
    <slot />
  </ol>
</template>
