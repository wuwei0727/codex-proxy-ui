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
      @click="activate"
      @keydown="navigate"
    >
      <span :class="ns.e('title')">
        <slot name="title" :is-active="isActive">
          {{ title }}
        </slot>
      </span>
      <span :class="[ns.e('icon'), group.expandIconPosition === 'left' && 'order-first']">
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
      :class="[ns.e('panel'), isActive ? 'grid-rows-[1fr] ease-z-enter' : 'grid-rows-[0fr] ease-z-leave']"
    >
      <div class="min-h-0 min-w-0 overflow-y-clip">
        <div :class="[ns.e('content'), group.expandIconPosition === 'left' ? 'ps-9' : 'ps-3']">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>
