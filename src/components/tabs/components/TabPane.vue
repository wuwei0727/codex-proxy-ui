<script setup lang="ts">
import type { VNodeChild } from 'vue'
import type { TabPaneProps } from '../types'
import { computed, inject, onBeforeUnmount, onBeforeUpdate, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { tabsKey } from '../context'

const props = withDefaults(defineProps<TabPaneProps>(), { label: '', closable: undefined })
const slots = defineSlots<{
  default?: () => unknown
  label?: () => VNodeChild
}>()
const tabs = inject(tabsKey)
if (!tabs)
  throw new Error('TabPane requires Tabs')

const ns = useNamespace('tab-pane')
const id = useId()
const element = useTemplateRef('panel')
const active = computed(() => tabs.activeId.value === id)
const visited = shallowRef(false)
// 标签在面板外渲染，列表更新替换插槽函数时需要同步通知标签。
const label = shallowRef(slots.label)
onBeforeUpdate(() => {
  label.value = slots.label
})
onBeforeUnmount(tabs.register({
  id,
  props,
  element,
  label: () => label.value?.() ?? props.label,
}))
watch(active, (value) => {
  if (value)
    visited.value = true
}, { immediate: true })
</script>

<template>
  <div
    :id="`panel-${id}`"
    ref="panel"
    role="tabpanel"
    :aria-labelledby="`tab-${id}`"
    :hidden="!active"
    :tabindex="active ? 0 : -1"
    :class="[ns.b(), ns.is('active', active), ns.is('disabled', disabled)]"
    class="min-h-0 min-w-0 flex-1 rounded-z outline-none focus-visible:ring-2 focus-visible:ring-z-control-outline"
  >
    <slot v-if="!lazy || visited" />
  </div>
</template>
