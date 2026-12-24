<script setup lang="ts">
import type { CascaderState } from '../composables/useCascader'
import type { CascaderSlots } from '../types'
import { useEventListener } from '@vueuse/core'
import { nextTick, provide, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../../locale/context'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { formFieldKey } from '../../form/context'
import CascaderColumn from './CascaderColumn.vue'

const props = withDefaults(defineProps<{
  state: CascaderState
  menuId: string
  border?: boolean
  height?: number
  itemSize?: number
  virtualScroll?: boolean
  standalone?: boolean
}>(), { height: 204, itemSize: 34 })
defineSlots<CascaderSlots>()
provide(formFieldKey, null)
const ns = useNamespace('cascader-panel')
const locale = useLocale()
const { root, menus, active, config, checkedNodes, suggestions, handleKeyDown, getFlattedNodes, getCheckedNodes, clearCheckedNodes, loadLazyRootNodes } = props.state
const container = useTemplateRef('container')
useEventListener(container, 'keydown', (event) => {
  if (event.target === container.value)
    handleKeyDown(event)
})
const columns = useTemplateRef('columns')
function scrollToExpandingNode() {
  columns.value?.forEach(column => column?.reveal())
  const el = container.value
  if (el)
    el.scrollLeft = el.scrollWidth
}
watch(menus, () => nextTick(scrollToExpandingNode), { flush: 'post' })
defineExpose({
  scrollToExpandingNode,
  checkedNodes,
  menus,
  handleKeyDown,
  getFlattedNodes,
  getCheckedNodes,
  clearCheckedNodes,
  loadLazyRootNodes,
})
</script>

<template>
  <div
    :id="menuId"
    ref="container"
    role="tree"
    :tabindex="standalone ? 0 : -1"
    :aria-multiselectable="config.multiple"
    :aria-activedescendant="active ? `${menuId}-${active.uid}` : undefined"
    class="z-scrollbar"
    :class="[ns.b(), ns.is('bordered', border), ns.is('filtering', !!suggestions)]"
  >
    <template v-if="menus[0]?.length">
      <CascaderColumn
        v-for="(nodes, i) in menus"
        ref="columns"
        :key="i"
        :nodes="nodes"
        :menu-id="menuId"
        :state="state"
        :height="height"
        :item-size="itemSize"
        :virtual-scroll="virtualScroll"
      >
        <template v-if="$slots.default" #default="scope">
          <slot v-bind="scope" />
        </template>
        <template v-if="$slots['suggestion-item']" #suggestion-item="scope">
          <slot name="suggestion-item" v-bind="scope" />
        </template>
      </CascaderColumn>
    </template>
    <span v-else-if="root?.loading" :class="ns.e('empty')" role="status">{{ locale.common.loading }}</span>
    <div v-else :class="ns.e('empty')">
      <slot name="empty">
        {{ suggestions ? locale.select.noMatches : locale.select.empty }}
      </slot>
    </div>
  </div>
</template>
