<script setup lang="ts">
import type { CascaderPanelEmits, CascaderPanelProps, CascaderPanelSlots } from '../types'
import { useId, useTemplateRef } from 'vue'
import { useCascader } from '../composables/useCascader'
import CascaderMenus from './CascaderMenus.vue'

const props = withDefaults(defineProps<CascaderPanelProps>(), { border: true })
const emit = defineEmits<CascaderPanelEmits>()
defineSlots<CascaderPanelSlots>()
const state = useCascader(props, {
  change: value => emit('change', value),
  expand: path => emit('expandChange', path),
  close: () => emit('close'),
})
const panel = useTemplateRef('panel')
const menuId = `cascader-${useId()}`
const { checkedNodes, menus, handleKeyDown, getFlattedNodes, getCheckedNodes, clearCheckedNodes, loadLazyRootNodes } = state
defineExpose({
  checkedNodes,
  menus,
  handleKeyDown,
  getFlattedNodes,
  getCheckedNodes,
  clearCheckedNodes,
  loadLazyRootNodes,
  scrollToExpandingNode: () => panel.value?.scrollToExpandingNode(),
})
</script>

<template>
  <CascaderMenus
    ref="panel"
    standalone
    :menu-id="menuId"
    :state="state"
    :height="height"
    :border="border"
    :virtual-scroll="virtualScroll"
    :item-size="itemSize"
  >
    <template v-if="renderLabel || $slots.default" #default="scope">
      <component :is="renderLabel" v-if="renderLabel" v-bind="scope" />
      <slot v-else v-bind="scope" />
    </template>
    <template v-if="$slots.empty" #empty>
      <slot name="empty" />
    </template>
  </CascaderMenus>
</template>
