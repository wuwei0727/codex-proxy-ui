<script setup lang="ts">
import type { CollapseItemProps } from '../types'
import { ChevronRight } from '@lucide/vue'
import { computed, inject, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { collapseKey } from '../context'

const props = withDefaults(defineProps<CollapseItemProps>(), {
  title: '',
  icon: () => ChevronRight,
})
defineSlots<{
  default?: () => unknown
  title?: (state: { isActive: boolean }) => unknown
  icon?: (state: { isActive: boolean }) => unknown
}>()

const ns = useNamespace('collapse-item')
const collapse = inject(collapseKey)
if (!collapse)
  throw new Error('CollapseItem 需要放在 Collapse 中')

const { activeNames, props: group, toggle, navigate } = collapse
const id = useId()
const header = useTemplateRef<HTMLButtonElement>('header')
const panel = useTemplateRef<HTMLElement>('panel')
const name = computed(() => props.name ?? id)
const isActive = computed(() => activeNames.value.includes(name.value))
const pending = shallowRef(false)

async function activate() {
  if (props.disabled || pending.value)
    return
  const current = name.value
  if (group.beforeCollapse) {
    const previous = activeNames.value
    pending.value = true
    try {
      const result = group.beforeCollapse(current)
      if (!(typeof result === 'boolean'
        ? result
        : await result)) {
        return
      }
    }
    catch {
      return
    }
    finally {
      pending.value = false
    }
    // 异步确认期间可能已切换面板，或原来的项已被移除。
    if (!header.value || props.disabled || current !== name.value || previous !== activeNames.value)
      return
  }
  toggle(current)
}

watch(isActive, (expanded) => {
  if (!expanded && panel.value?.contains(document.activeElement))
    header.value?.focus()
})

defineExpose({ isActive })
</script>

<template>
  <div
    class="min-w-0 rounded-z bg-z-fill-quaternary"
    :class="[ns.b(), ns.is('active', isActive), ns.is('disabled', disabled), ns.is('pending', pending)]"
  >
    <button
      :id="`collapse-header-${id}`"
      ref="header"
      data-collapse-header
      type="button"
      :disabled="disabled"
      :aria-expanded="isActive"
      :aria-controls="`collapse-panel-${id}`"
      :aria-busy="pending || undefined"
      :class="ns.e('header')"
      class="flex min-h-z-control w-full min-w-0 cursor-pointer items-center gap-2 rounded-z border-0 bg-transparent px-3 py-1.5 text-start text-z-text outline-none transition-colors duration-z-fast ease-z-standard enabled:hover:bg-z-fill-tertiary enabled:aria-expanded:text-z-primary-text focus-visible:ring-2 focus-visible:ring-z-control-outline disabled:cursor-not-allowed disabled:text-z-text-disabled motion-reduce:transition-none"
      @click="activate"
      @keydown="navigate"
    >
      <span class="min-w-0 flex-1 font-emphasis wrap-anywhere" :class="ns.e('title')">
        <slot name="title" :is-active="isActive">
          {{ title }}
        </slot>
      </span>
      <span class="inline-flex shrink-0 items-center" :class="[ns.e('icon'), group.expandIconPosition === 'left' && 'order-first']">
        <slot name="icon" :is-active="isActive">
          <component
            :is="icon"
            aria-hidden="true"
            class="size-4 transition-transform duration-z-base motion-reduce:transition-none"
            :class="isActive ? 'rotate-90 ease-z-enter' : 'ease-z-leave'"
          />
        </slot>
      </span>
    </button>
    <div
      :id="`collapse-panel-${id}`"
      ref="panel"
      role="region"
      :aria-labelledby="`collapse-header-${id}`"
      :inert="!isActive"
      :aria-hidden="!isActive || undefined"
      class="grid transition-[grid-template-rows] duration-z-base motion-reduce:transition-none"
      :class="[ns.e('panel'), isActive ? 'grid-rows-[1fr] ease-z-enter' : 'grid-rows-[0fr] ease-z-leave']"
    >
      <div class="min-h-0 min-w-0 overflow-y-clip">
        <div class="pe-3 pb-3 wrap-anywhere text-z-text-secondary" :class="[ns.e('content'), group.expandIconPosition === 'left' ? 'ps-9' : 'ps-3']">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>
