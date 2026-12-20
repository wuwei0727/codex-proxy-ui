<script setup lang="ts">
import type { TreeEmits, TreeNode, TreeProps, TreeSlots } from './types'
import { ChevronRight } from '@lucide/vue'
import { computed, inject, nextTick, provide, shallowRef, useTemplateRef } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'
import { getSelectOptionClasses } from '../../shared/styles/selectOption'
import { isComposingKey } from '../../shared/utils/keyboard'
import Checkbox from '../checkbox/Checkbox.vue'
import Empty from '../empty/Empty.vue'
import { formFieldKey } from '../form/context'
import TreeBranches from './components/TreeBranches.vue'
import { useTree } from './composables/useTree'
import { treeContextKey, treeDefaults } from './context'
import { treeBranches } from './utils/branches'

const props = withDefaults(defineProps<TreeProps>(), treeDefaults)
const emit = defineEmits<TreeEmits>()
defineSlots<TreeSlots>()
const ns = useNamespace('tree')
provide(formFieldKey, null)
const locale = useLocale()
const componentSize = useComponentSize(() => undefined)
const owner = inject(treeContextKey, null)
provide(treeContextKey, null)
const root = useTemplateRef<HTMLElement>('root')
const { visible, query, currentNode, toggleExpand, setCurrentKey, checkNode, methods, nodes, checkState, activeId, activeIndex, activeKey, itemId } = owner?.tree ?? useTree(props)

const branches = computed(() => treeBranches(visible.value))
const animate = shallowRef(false)

function moveTo(node?: TreeNode) {
  if (!node)
    return
  activeKey.value = node.key
  void nextTick(() => {
    root.value?.querySelector(`[id="${activeId.value}"]`)?.scrollIntoView({ block: 'nearest' })
  })
}
function expand(node: TreeNode, pointer = false) {
  if (node.isLeaf)
    return
  activeKey.value = node.key
  toggleExpand(node)
  if (pointer) {
    animate.value = true
    void nextTick(() => {
      animate.value = false
    })
  }
  if (node.expanded)
    emit('nodeExpand', node.data, node, null)
  else
    emit('nodeCollapse', node.data, node, null)
}
function check(node: TreeNode) {
  if (node.disabled)
    return
  activeKey.value = node.key
  const previous = checkState.value
  const state = checkNode(node)
  for (const item of nodes.value) {
    if (previous.checked.has(item.key) !== item.checked || previous.half.has(item.key) !== item.indeterminate)
      emit('checkChange', item.data, item.checked, item.indeterminate)
  }
  emit('check', node.data, state)
}
function select(node: TreeNode, event: MouseEvent | KeyboardEvent) {
  if (event instanceof MouseEvent && event.target instanceof Element && event.target.closest('label, button, a, input, select, textarea'))
    return
  activeKey.value = node.key
  if (props.expandOnClickNode)
    expand(node, event instanceof MouseEvent)
  if (currentNode.value !== node) {
    setCurrentKey(node.key, false)
    emit('currentChange', node.data, node)
  }
  if (props.checkOnClickNode || (props.showCheckbox && props.checkOnClickLeaf && node.isLeaf))
    check(node)
  emit('nodeClick', node.data, node, null, event)
}

function handleKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || isComposingKey(event))
    return
  const rows = visible.value
  const index = activeIndex.value
  const node = rows[index]
  if (!node)
    return
  switch (event.key) {
    case 'ArrowDown':
      moveTo(rows[index + 1])
      break
    case 'ArrowUp':
      moveTo(rows[index - 1])
      break
    case 'Home':
      moveTo(rows[0])
      break
    case 'End':
      moveTo(rows.at(-1))
      break
    case 'ArrowRight':
      if (!node.expanded)
        expand(node)
      else if (rows[index + 1]?.parent === node)
        moveTo(rows[index + 1])
      break
    case 'ArrowLeft':
      if (node.expanded)
        expand(node)
      else
        moveTo(node.parent ?? undefined)
      break
    case ' ':
    case 'Enter':
      if (props.showCheckbox && (event.key === ' ' || node.isLeaf))
        check(node)
      else
        select(node, event)
      break
    default:
      return
  }
  event.preventDefault()
}

function focus() {
  root.value?.focus({ preventScroll: true })
}
function onMouseDown(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a, button:not([tabindex="-1"]), input:not([type="checkbox"]), select, textarea'))
    return
  event.preventDefault()
  if (root.value && root.value.tabIndex >= 0)
    focus()
}
const multiSelect = computed(() => owner?.multiple.value ?? props.showCheckbox)
function isSelected(node: TreeNode) {
  return owner?.selection.value.has(node.key) ?? node.isCurrent
}
function rowClasses(node: TreeNode, index: number) {
  const active = index === activeIndex.value
  const selected = isSelected(node)
  const highlighted = selected && Boolean(owner || props.highlightCurrent)
  return [
    ns.e('node'),
    ns.is('active', active),
    ns.is('selected', selected),
    ns.is('disabled', node.disabled),
    ns.is('expanded', !node.isLeaf && node.expanded),
    ns.is('checked', props.showCheckbox && node.checked),
    ns.is('indeterminate', props.showCheckbox && node.indeterminate),
    getSelectOptionClasses(componentSize.value, node.disabled, highlighted, Boolean(owner) && active),
    !owner && active && (highlighted
      ? 'group-focus-visible/tree:bg-z-control-item-bg-active-hover'
      : 'group-focus-visible/tree:bg-z-bg-text-hover'),
    typeof props.props.class === 'function'
      ? props.props.class(node.data, node)
      : props.props.class,
  ]
}

function activateOption(node: TreeNode) {
  if (owner && !node.disabled)
    activeKey.value = node.key
}
defineExpose({ ...methods, handleKeydown, focus })
</script>

<template>
  <div
    ref="root"
    role="tree"
    tabindex="0"
    :aria-multiselectable="multiSelect || undefined"
    :aria-activedescendant="activeId"
    class="group/tree flex min-w-0 flex-col text-left outline-none"
    :class="[ns.b(), ns.m(componentSize)]"
    @keydown.self="handleKeydown"
    @mousedown="onMouseDown"
  >
    <TreeBranches v-slot="{ node, index }" :branches="branches" :animate="animate">
      <div
        :id="itemId(index)"
        role="treeitem"
        tabindex="-1"
        :aria-level="node.level"
        :aria-expanded="node.isLeaf ? undefined : node.expanded"
        :aria-selected="isSelected(node)"
        :aria-disabled="node.disabled || undefined"
        :aria-checked="showCheckbox ? (node.indeterminate ? 'mixed' : node.checked) : undefined"
        class="min-w-0"
        :class="[rowClasses(node, index), index > 0 && 'mt-1']"
        :style="{ paddingInlineStart: `${(node.level - 1) * indent + 4}px` }"
        @mouseenter="activateOption(node)"
        @focus="activateOption(node)"
        @click="select(node, $event)"
        @keydown.self="handleKeydown"
      >
        <button
          v-if="!node.isLeaf"
          type="button"
          tabindex="-1"
          :aria-expanded="node.expanded"
          :aria-label="node.label"
          class="inline-grid size-5 shrink-0 cursor-pointer place-items-center rounded-z-sm border-0 bg-transparent p-0 text-z-text-tertiary hover:bg-z-fill-secondary hover:text-z-text"
          :class="ns.e('toggle')"
          @click.stop="expand(node, true)"
        >
          <component :is="icon ?? ChevronRight" aria-hidden="true" :size="14" class="transition-transform duration-z-base ease-z-enter motion-reduce:transition-none" :class="node.expanded && 'rotate-90'" />
        </button>
        <span v-else class="size-5 shrink-0" aria-hidden="true" />
        <Checkbox
          v-if="showCheckbox"
          tabindex="-1"
          :size="componentSize"
          :aria-label="node.label"
          :disabled="node.disabled"
          :class="ns.e('checkbox')"
          :model-value="node.checked"
          :indeterminate="node.indeterminate"
          @update:model-value="check(node)"
        />
        <span class="min-w-0 flex-1 wrap-anywhere" :class="ns.e('label')">
          <slot :node="node" :data="node.data">{{ node.label }}</slot>
        </span>
      </div>
    </TreeBranches>
    <slot v-if="!visible.length" name="empty">
      <Empty :class="ns.e('empty')" :title="emptyText ?? (query ? locale.select.noMatches : locale.common.empty)" size="small" surface="none" role="status" />
    </slot>
  </div>
</template>
