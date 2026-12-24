<script setup lang="ts">
import type { SubMenuProps } from '../types'
import { ChevronDown } from '@lucide/vue'
import { useEventListener } from '@vueuse/core'
import { computed, nextTick, useId, useTemplateRef } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { useMenuEntry } from '../composables/useMenuEntry'
import { useSubMenuPopup } from '../composables/useSubMenuPopup'

const props = defineProps<SubMenuProps>()
defineSlots<{ title: () => unknown, default: () => unknown }>()
const ns = useNamespace('sub-menu')
const nav = useNamespace('menu')
const { menu, entry, nested, active, current } = useMenuEntry(props, true)
if (!menu)
  throw new Error('SubMenu 需要放在 Menu 内')
const id = useId()
const root = useTemplateRef('root')
const trigger = useTemplateRef('trigger')
const panel = useTemplateRef('panel')
const { floating, open, close } = menu
const expanded = computed(() => menu.opened.value.includes(props.index) && !entry.value.disabled)
const { enter, leave, cancel, dismiss } = useSubMenuPopup(menu, props, trigger, panel, expanded)
const below = computed(() => !nested && menu.props.mode === 'horizontal')

function panelButtons() {
  return Array.from(panel.value?.querySelectorAll<HTMLButtonElement>('button:enabled') ?? [])
    .filter(button => button.closest('[popover]') === panel.value && !button.closest('[inert]'))
}

async function activate(event: MouseEvent | KeyboardEvent) {
  if (entry.value.disabled)
    return
  cancel()
  if (expanded.value && event.type === 'click') {
    close(props.index)
    return
  }
  open(props.index)
  if (floating.value && !event.detail) {
    await nextTick()
    panelButtons().at(event instanceof KeyboardEvent && event.key === 'ArrowUp'
      ? -1
      : 0)?.focus()
  }
}

useEventListener(root, 'mouseenter', enter)
useEventListener(root, 'mouseleave', leave)
useEventListener(root, 'focusout', (event) => {
  if (floating.value && event.relatedTarget instanceof Node && !root.value?.contains(event.relatedTarget))
    close(props.index)
})
useEventListener(root, 'keydown', (event) => {
  if (floating.value && expanded.value && panel.value?.contains(event.target as Node)
    && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
    const buttons = panelButtons()
    const current = buttons.indexOf(event.target as HTMLButtonElement)
    if (current < 0)
      return
    event.preventDefault()
    event.stopPropagation()
    const direction = event.key === 'ArrowDown'
      ? 1
      : -1
    buttons[(current + buttons.length + direction) % buttons.length]?.focus()
    return
  }
  if (event.key !== 'Escape' && !(floating.value && event.key === 'ArrowLeft'))
    return
  if (!expanded.value)
    return
  event.stopPropagation()
  event.preventDefault()
  trigger.value?.focus({ preventScroll: true })
  close(props.index)
})
</script>

<template>
  <div ref="root" :class="[ns.b(), ns.is('nested', nested)]">
    <button
      :id="`${id}-label`" ref="trigger" type="button"
      :disabled="entry.disabled" :aria-controls="id" :aria-expanded="expanded"
      :class="[nav.e('item'), ns.e('title'), ns.is('nested', nested), ns.is('active', active), ns.is('current', current), ns.is('expanded', expanded)]"
      @click="activate"
      @keydown.down.prevent="!nested && activate($event)"
      @keydown.up.prevent="!nested && floating && activate($event)"
      @keydown.right="floating && !below && activate($event)"
    >
      <slot name="title" />
      <ChevronDown :class="ns.e('arrow')" aria-hidden="true" />
    </button>
    <div :class="[ns.e('transition'), ns.is('expanded', expanded && !floating)]">
      <div
        :id="id" ref="panel" role="group" :aria-labelledby="`${id}-label`"
        :inert="!expanded"
        :class="[ns.e('panel'), ns.is('below', below)]"
        :style="{ '--z-menu-offset': `${popperOffset ?? menu.props.popperOffset}px` }"
        @beforetoggle="dismiss"
      >
        <div
          :class="[ns.e('content'), floating && (popperClass ?? menu.props.popperClass)]"
          :style="floating ? popperStyle ?? menu.props.popperStyle : undefined"
        >
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>
