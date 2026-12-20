<script setup lang="ts">
import type { ComponentSize } from '../../shared/types'
import type { TabPaneName, TabsPaneContext, TabsProps } from './types'
import { Plus, X } from '@lucide/vue'
import { omit, pick } from 'es-toolkit'
import { computed, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'
import IconButton from '../icon-button/IconButton.vue'
import { useTabIndicator } from './composables/useTabIndicator'
import { useTabs } from './composables/useTabs'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<TabsProps>(), {
  type: '',
  tabPosition: 'top',
  tabindex: 0,
  beforeLeave: () => true,
})
const emit = defineEmits<{
  'update:modelValue': [name: TabPaneName]
  'tabClick': [pane: TabsPaneContext, event: MouseEvent]
  'tabChange': [name: TabPaneName]
  'tabAdd': []
  'tabRemove': [name: TabPaneName]
  'edit': [name: TabPaneName | undefined, action: 'add' | 'remove']
}>()
defineSlots<{ 'default': () => unknown, 'actions'?: () => unknown, 'add-icon'?: () => unknown }>()

const ns = useNamespace('tabs')
const locale = useLocale()
const { items, current, select } = useTabs(props, (name) => {
  emit('update:modelValue', name)
  emit('tabChange', name)
})
const size = useComponentSize(() => undefined)
const labelAttrs = ['aria-label', 'aria-labelledby']
const vertical = computed(() => props.tabPosition === 'left' || props.tabPosition === 'right')
const position = {
  top: 'flex-col',
  bottom: 'flex-col-reverse',
  left: 'flex-row',
  right: 'flex-row-reverse',
}
const height: Record<ComponentSize, string> = {
  small: 'h-z-control-sm',
  default: 'h-z-control',
  large: 'h-z-control-lg',
}
const padding: Record<ComponentSize, string> = {
  small: 'px-2 text-z-xs',
  default: 'px-3 text-z-sm',
  large: 'px-4 text-z',
}
const track = useTemplateRef('track')
const list = useTemplateRef('list')
const tabItems = useTemplateRef<HTMLElement[]>('tabItems')
const { indicator, activeTab } = useTabIndicator(track, list, tabItems, computed(() => current.value?.id))
function focus() {
  activeTab()?.focus({ preventScroll: true })
}
let restoreFocus = false
watch(current, (next, previous) => {
  restoreFocus = next?.id !== previous?.id && Boolean(previous?.element.value?.contains(document.activeElement) || list.value?.contains(document.activeElement))
})
watch(current, () => {
  if (restoreFocus)
    focus()
}, { flush: 'post' })

function click({ props, index, paneName }: TabsPaneContext, event: MouseEvent) {
  if (props.disabled)
    return
  const pane = { props, index, paneName }
  emit('tabClick', pane, event)
  void select(paneName, pane)
}

function add() {
  emit('edit', undefined, 'add')
  emit('tabAdd')
}

function remove(name: TabPaneName) {
  emit('edit', name, 'remove')
  emit('tabRemove', name)
}

function navigate(event: KeyboardEvent, id: string) {
  const enabled = items.value.filter(pane => !pane.props.disabled)
  const index = enabled.findIndex(pane => pane.id === id)
  if (index < 0 || event.altKey || event.ctrlKey || event.metaKey)
    return
  let next: number
  switch (event.key) {
    case 'Delete':
    case 'Backspace':
      if (enabled[index]?.closable) {
        event.preventDefault()
        remove(enabled[index]!.paneName)
      }
      return
    case 'Home':
      next = 0
      break
    case 'End':
      next = enabled.length - 1
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      next = (index + enabled.length - 1) % enabled.length
      break
    case 'ArrowRight':
    case 'ArrowDown':
      next = (index + 1) % enabled.length
      break
    default: return
  }
  event.preventDefault()
  const button = list.value?.querySelectorAll<HTMLButtonElement>('[role=tab]')[Number(enabled[next]!.index)]
  button?.focus({ preventScroll: true })
  button?.click()
}

defineExpose({
  focus,
  currentName: computed(() => current.value?.paneName),
})
</script>

<template>
  <div
    v-bind="omit($attrs, labelAttrs)"
    class="flex min-h-0 min-w-0 gap-3"
    :class="[
      ns.b(), ns.m(tabPosition), ns.m(type), ns.m(size),
      position[tabPosition], type === 'border-card' && 'rounded-z-card bg-(--z-card-bg) p-3 shadow-z-card',
    ]"
  >
    <div class="flex min-h-0 min-w-0 items-start gap-3" :class="[ns.e('header'), vertical ? 'max-w-full flex-col' : 'shrink-0']">
      <div
        ref="track"
        class="min-h-0 min-w-0 max-w-full overflow-auto rounded-z scrollbar-none [&::-webkit-scrollbar]:hidden"
        :class="[ns.e('track'), type && 'bg-(--z-segmented-track-bg)', stretch && !vertical && 'flex-1']"
      >
        <div
          ref="list"
          role="tablist"
          v-bind="pick($attrs, labelAttrs)"
          :aria-orientation="vertical ? 'vertical' : 'horizontal'"
          class="relative grid min-w-full w-max p-0.75"
          :class="[
            ns.e('nav'),
            !type && 'gap-1',
            vertical ? 'grid-flow-row auto-rows-fr' : ['grid-flow-col', stretch ? 'auto-cols-fr' : 'auto-cols-max', height[size]],
          ]"
        >
          <span
            v-if="indicator && current"
            aria-hidden="true"
            class="pointer-events-none absolute top-0 left-0 rounded-z transition-[transform,width,height] duration-z-base ease-z-enter motion-reduce:transition-none"
            :class="[ns.e('indicator'), type ? 'bg-z-segmented-selected shadow-z-segmented-selected' : 'bg-z-menu-item-selected-bg bg-(image:--z-menu-item-selected-bg-image) shadow-z-menu-item-selected']"
            :style="indicator"
          />
          <div v-for="pane in items" :key="pane.id" ref="tabItems" class="relative flex items-stretch">
            <button
              :id="`tab-${pane.id}`"
              type="button"
              role="tab"
              :aria-controls="`panel-${pane.id}`"
              :aria-selected="current?.id === pane.id"
              :tabindex="current?.id === pane.id ? tabindex : -1"
              :disabled="pane.props.disabled"
              class="relative inline-flex flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-z border-0 bg-transparent leading-none font-emphasis whitespace-nowrap outline-none transition-colors duration-z-fast ease-z-standard focus-visible:ring-2 focus-visible:ring-z-control-outline"
              :class="[
                ns.e('item'),
                ns.is('active', current?.id === pane.id),
                ns.is('disabled', pane.props.disabled),
                padding[size],
                vertical && height[size],
                pane.props.disabled ? 'cursor-not-allowed text-z-text-disabled' : current?.id === pane.id
                  ? 'text-z-text'
                  : ['text-z-text-secondary hover:text-z-text', !type && 'hover:bg-z-menu-item-hover-bg'],
              ]"
              @click="click(pane, $event)"
              @keydown="navigate($event, pane.id)"
            >
              <component :is="pane.label" />
            </button>
            <button
              v-if="pane.closable"
              :id="`close-${pane.id}`"
              type="button"
              :aria-label="locale.common.close"
              :aria-labelledby="`close-${pane.id} tab-${pane.id}`"
              tabindex="-1"
              :class="ns.e('close')"
              class="me-1 grid size-5 self-center place-items-center rounded-full text-z-text-secondary hover:bg-z-bg-text-hover hover:text-z-text"
              @click.stop="remove(pane.paneName)"
            >
              <X class="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      <IconButton v-if="addable || editable" text :class="ns.e('add')" :aria-label="locale.tabs.add" :tabindex="tabindex" @click="add">
        <slot name="add-icon">
          <Plus aria-hidden="true" />
        </slot>
      </IconButton>
      <slot name="actions" />
    </div>
    <slot />
  </div>
</template>
