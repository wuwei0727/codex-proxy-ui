<script setup lang="ts" generic="Value extends string | number">
import type { StyleValue } from 'vue'
import type { TagProps } from '../../components/tag/types'
import type { ComponentClass } from '../types'
import { useEventListener } from '@vueuse/core'
import { computed, nextTick, ref, useId, watch } from 'vue'
import Popover from '../../components/popover/Popover.vue'
import Scrollbar from '../../components/scrollbar/Scrollbar.vue'
import Tag from '../../components/tag/Tag.vue'
import { useNamespace } from '../composables/useNamespace'
import { getInputTagClass } from '../styles/input'

const props = withDefaults(defineProps<{
  items: { value: Value, label: string, disabled?: boolean }[]
  size: 'small' | 'default'
  tooltip: boolean
  tagType?: TagProps['type']
  tagEffect?: TagProps['effect']
  maxHeight?: string | number
  moreLabel: string
  panelLabel: string
  closeLabel?: (label: string) => string
  disabled?: boolean
  readonly?: boolean
  blocked?: boolean
  teleported?: boolean
  appendTo?: string | HTMLElement
  popperClass?: ComponentClass
  popperStyle?: StyleValue
}>(), { teleported: true })

const emit = defineEmits<{ remove: [value: Value], focusControl: [] }>()
const tagProps = computed(() => ({
  type: props.tagType,
  effect: props.tagEffect,
  size: props.size,
  disabled: props.disabled,
  class: getInputTagClass(props.tagType, props.tagEffect),
}))
const ns = useNamespace('tag-overflow')
const open = ref(false)
const trigger = ref<HTMLButtonElement | null>(null)
const panelId = useId()
const panel = ref<HTMLElement | null>(null)
async function remove(value: Value, event: MouseEvent) {
  const returnFocus = props.items.length === 1
  emit('remove', value)
  // 键盘移除后将焦点交还仍存在的控件，鼠标连续移除保持浮层。
  if (returnFocus || event.detail === 0) {
    await nextTick()
    if (open.value && props.items.length)
      trigger.value?.focus()
    else emit('focusControl')
  }
}
async function focusHidden() {
  if (props.disabled || props.blocked)
    return
  open.value = true
  await nextTick()
  const target = panel.value?.querySelector<HTMLButtonElement>('button') ?? panel.value
  target?.focus()
}
function close(event: KeyboardEvent) {
  if (!open.value)
    return
  event.preventDefault()
  event.stopPropagation()
  open.value = false
  emit('focusControl')
}
useEventListener(panel, 'keydown', (event) => {
  if (event.key === 'Escape')
    close(event)
})
watch(() => [
  props.blocked,
  props.disabled,
  props.tooltip,
  props.items.length,
], () => {
  if (props.blocked || props.disabled || !props.tooltip || !props.items.length)
    open.value = false
})
</script>

<template>
  <Popover
    v-if="items.length && tooltip"
    v-model="open"
    :trigger="['hover', 'click']"
    placement="bottom"
    :disabled="disabled || blocked"
    :teleported="teleported"
    :append-to="appendTo"
    :popper-class="popperClass"
    :popper-style="popperStyle"
    :class="[ns.b(), ns.is('open', open)]"
    class="pointer-events-auto shrink-0"
  >
    <template #reference>
      <button
        ref="trigger"
        :class="ns.e('trigger')"
        type="button"
        :disabled="disabled"
        :aria-label="moreLabel"
        :aria-expanded="open"
        :aria-controls="open ? panelId : undefined"
        aria-haspopup="dialog"
        @keydown.esc="close"
        @keydown.enter.prevent="focusHidden"
        @keydown.space.prevent="focusHidden"
        @keydown.down.prevent="focusHidden"
      >
        <Tag v-bind="tagProps" class="tabular-nums">
          +{{ items.length }}
        </Tag>
      </button>
    </template>
    <div :id="panelId" ref="panel" role="dialog" tabindex="-1" :aria-label="panelLabel" :class="ns.e('panel')">
      <Scrollbar :max-height="maxHeight ?? '12rem'">
        <div class="flex flex-wrap gap-1">
          <Tag
            v-for="option in items"
            :key="option.value"
            v-bind="tagProps"
            :class="ns.e('tag')"
            :closable="!disabled && !readonly && !option.disabled"
            :close-label="closeLabel?.(option.label)"
            @close="remove(option.value, $event)"
          >
            <span class="block max-w-56 wrap-anywhere">{{ option.label }}</span>
          </Tag>
        </div>
      </Scrollbar>
    </div>
  </Popover>
  <Tag v-else-if="items.length" v-bind="tagProps" :class="ns.b()" class="shrink-0 tabular-nums">
    +{{ items.length }}
  </Tag>
</template>
