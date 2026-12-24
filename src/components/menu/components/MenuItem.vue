<script setup lang="ts">
import type { MenuItemRegistered } from '../types'
import { LoaderCircle } from '@lucide/vue'
import { computed, inject } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { dropdownSelectKey } from '../../dropdown/context'
import Popover from '../../popover/Popover.vue'
import { useMenuEntry } from '../composables/useMenuEntry'

const props = withDefaults(defineProps<{
  index?: string
  type?: 'default' | 'danger'
  disabled?: boolean
  loading?: boolean
}>(), { type: 'default' })
const emit = defineEmits<{ click: [event: MouseEvent] | [item: MenuItemRegistered] }>()
defineSlots<{
  title?: () => unknown
  icon?: () => unknown
  loading?: () => unknown
  default: () => unknown
}>()
const ns = useNamespace('menu-item')
const nav = useNamespace('menu')
const { menu, entry, active, current, nested, collapsed } = useMenuEntry(props)
const select = inject(dropdownSelectKey, undefined)
const blocked = computed(() => entry.value.disabled || props.loading)
const classes = computed(() => [
  ns.b(),
  ns.m(props.type),
  ns.is('disabled', props.disabled),
  ns.is('loading', props.loading),
])

function handleClick(event: MouseEvent) {
  if (blocked.value)
    return
  if (menu && props.index !== undefined) {
    const item = {
      index: props.index,
      indexPath: [...entry.value.path],
    }
    menu.select(item)
    emit('click', { ...item, active: !!active.value })
    return
  }
  emit('click', event)
  if (!event.defaultPrevented)
    select?.()
}
</script>

<template>
  <Popover
    v-if="menu && index !== undefined"
    :class="nav.e('entry')"
    trigger="hover" role="tooltip" placement="right" :disabled="!collapsed || blocked"
    :popper-class="menu.props.popperClass" :popper-style="menu.props.popperStyle"
    :offset="menu.props.popperOffset" :show-after="menu.props.showTimeout" :hide-after="menu.props.hideTimeout"
    :enterable="false"
  >
    <template #reference="{ close }">
      <button
        type="button" :disabled="blocked"
        :aria-current="active ? 'page' : undefined"
        :class="[ns.b(), nav.e('item'), nav.is('active', active), nav.is('current', current), nav.is('nested', nested)]"
        @click="close(); handleClick($event)"
      >
        <slot />
        <span v-if="$slots.title"><slot name="title" /></span>
      </button>
    </template>
    <span :class="nav.e('tooltip')"><slot name="title"><slot /></slot></span>
  </Popover>
  <button
    v-else
    type="button" :role="select ? 'menuitem' : undefined" :tabindex="select ? -1 : undefined"
    :class="classes" :disabled="blocked" :aria-busy="loading || undefined"
    @click="handleClick"
  >
    <span v-if="loading" :class="ns.e('loading')">
      <slot name="loading">
        <LoaderCircle class="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      </slot>
    </span>
    <span v-else-if="$slots.icon" :class="ns.e('icon')">
      <slot name="icon" />
    </span>
    <span :class="ns.e('label')"><slot /></span>
  </button>
</template>
