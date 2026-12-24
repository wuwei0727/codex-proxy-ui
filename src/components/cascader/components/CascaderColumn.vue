<script setup lang="ts">
import type { CascaderState } from '../composables/useCascader'
import type { CascaderNode, CascaderSlots } from '../types'
import { ChevronRight, LoaderCircle } from '@lucide/vue'
import { computed, nextTick, onScopeDispose, shallowRef, useTemplateRef, watch } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { getSelectOptionClasses } from '../../../shared/styles/selectOption'
import Checkbox from '../../checkbox/Checkbox.vue'
import Radio from '../../radio/Radio.vue'

const props = defineProps<{
  state: CascaderState
  nodes: CascaderNode[]
  menuId: string
  virtualScroll: boolean
  itemSize: number
  height: number
}>()
defineSlots<Pick<CascaderSlots, 'default' | 'suggestion-item'>>()
const ns = useNamespace('cascader-panel')
const { config, active, path, suggestions, choose, expand, handleKeyDown } = props.state
const list = useTemplateRef('list')
const scroll = shallowRef(0)
const rowHeight = computed(() => Math.max(1, props.itemSize))
const start = computed(() => props.virtualScroll
  ? Math.max(0, Math.floor(scroll.value / rowHeight.value) - 3)
  : 0)
const end = computed(() => props.virtualScroll
  ? Math.min(props.nodes.length, start.value + Math.ceil(props.height / rowHeight.value) + 6)
  : props.nodes.length)
const items = computed(() => props.nodes.slice(start.value, end.value))
const spacer = computed(() => props.virtualScroll
  ? { paddingBlockStart: `${start.value * rowHeight.value}px`, paddingBlockEnd: `${(props.nodes.length - end.value) * rowHeight.value}px` }
  : undefined)
const prefix = computed(() => config.value.showPrefix && (config.value.multiple || config.value.checkStrictly))

let timer: ReturnType<typeof setTimeout> | undefined
function cancelHover() {
  clearTimeout(timer)
}
onScopeDispose(cancelHover)
function hover(node: CascaderNode) {
  cancelHover()
  if (suggestions.value || node.isLeaf || config.value.expandTrigger !== 'hover')
    return
  timer = setTimeout(expand, config.value.hoverThreshold, node)
}
function canExpand(node: CascaderNode) {
  return !node.isDisabled || (config.value.checkStrictly && !node.isLeaf)
}
function select(node: CascaderNode, toggle = false) {
  cancelHover()
  if (!canExpand(node))
    return
  active.value = node
  choose(node, toggle)
}
function click(event: MouseEvent, node: CascaderNode) {
  // label 和原生控件都会收到 click，选择状态统一由控件的模型事件提交。
  if (event.target instanceof Element && event.target.closest('label,input'))
    return
  select(node)
}
function reveal() {
  const el = list.value
  if (!el || !active.value)
    return
  const index = props.nodes.indexOf(active.value)
  if (index < 0)
    return
  if (props.virtualScroll) {
    const top = index * rowHeight.value
    el.scrollTop = Math.max(Math.min(el.scrollTop, top), top + rowHeight.value - el.clientHeight)
    scroll.value = el.scrollTop
  }
  else {
    const item = el.firstElementChild?.children[index] as HTMLElement | undefined
    if (item) {
      const top = item.offsetTop
      el.scrollTop = Math.max(Math.min(el.scrollTop, top), top + item.offsetHeight - el.clientHeight)
    }
  }
}
watch(active, () => nextTick(reveal), { flush: 'post' })
watch(() => props.nodes, () => {
  cancelHover()
  scroll.value = 0
  if (list.value)
    list.value.scrollTop = 0
  void nextTick(reveal)
})
defineExpose({ reveal })
</script>

<template>
  <div
    ref="list"
    role="group"
    class="z-scrollbar"
    :class="[ns.e('menu')]"
    :style="{ maxHeight: `min(${height}px, 50dvh)` }"
    @scroll="scroll = list?.scrollTop ?? 0"
    @pointerleave="cancelHover"
  >
    <div :style="spacer">
      <div
        v-for="node in items"
        :id="`${menuId}-${node.uid}`"
        :key="node.uid"
        role="treeitem"
        tabindex="-1"
        :aria-labelledby="`${menuId}-label-${node.uid}`"
        :class="[ns.e('node'), ns.is('checked', node.checked), ns.is('expanded', path.includes(node)), ns.is('active', active === node),
                 getSelectOptionClasses('default', !canExpand(node), path.includes(node) || (node.checked && (!config.multiple || !prefix)), active === node)]"
        :style="virtualScroll ? { height: `${rowHeight}px`, minHeight: 0 } : undefined"
        :aria-level="suggestions ? 1 : node.level"
        :aria-expanded="!suggestions && !node.isLeaf ? path.includes(node) : undefined"
        :aria-selected="node.checked"
        :aria-checked="node.indeterminate ? 'mixed' : node.checked"
        :aria-disabled="node.isDisabled"
        @pointerenter="hover(node)"
        @mousedown.prevent
        @click="click($event, node)"
        @keydown.self="handleKeyDown"
      >
        <Checkbox
          v-if="prefix && config.multiple"
          tabindex="-1"
          :class="ns.e('checkbox')"
          :model-value="node.checked"
          :indeterminate="node.indeterminate"
          :disabled="node.isDisabled"
          :validate-event="false"
          :aria-label="node.label"
          @update:model-value="select(node, true)"
        />
        <Radio
          v-else-if="prefix"
          tabindex="-1"
          :class="ns.e('radio')"
          :value="node.uid"
          :model-value="node.checked ? node.uid : undefined"
          :disabled="node.isDisabled"
          :validate-event="false"
          :aria-label="node.label"
          @update:model-value="select(node, true)"
        />
        <span :id="`${menuId}-label-${node.uid}`" :class="ns.e('label')">
          <slot v-if="suggestions" name="suggestion-item" :item="node">{{ node.text }}</slot>
          <slot v-else :node="node" :data="node.data">{{ node.label }}</slot>
        </span>
        <LoaderCircle v-if="node.loading" :class="ns.e('loading')" :size="14" aria-hidden="true" />
        <ChevronRight v-else-if="!suggestions && !node.isLeaf" :size="15" aria-hidden="true" />
      </div>
    </div>
  </div>
</template>
