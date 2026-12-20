<script setup lang="ts">
import type { DropdownItemProps } from '../types'
import { inject, provide } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { isComposingKey } from '../../../shared/utils/keyboard'
import Divider from '../../divider/Divider.vue'
import MenuItem from '../../menu-item/MenuItem.vue'
import { dropdownSelectKey } from '../context'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DropdownItemProps>(), {
  command: () => ({}),
})
const emit = defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{
  default: () => unknown
  icon?: () => unknown
}>()
const ns = useNamespace('dropdown-item')
const select = inject(dropdownSelectKey, undefined)
if (select)
  provide(dropdownSelectKey, () => select(props.command))

function activate(event: KeyboardEvent) {
  if (props.disabled || event.defaultPrevented || isComposingKey(event))
    return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    event.stopPropagation()
    const button = event.currentTarget as HTMLButtonElement
    button.click()
  }
}
</script>

<template>
  <Divider v-if="divided" :class="ns.e('divider')" class="my-1! px-2" />
  <MenuItem
    v-bind="$attrs" :class="[ns.b(), ns.is('divided', divided)]"
    :disabled="disabled" :aria-disabled="disabled"
    @click="emit('click', $event)" @keydown.self="activate"
  >
    <template v-if="$slots.icon || icon" #icon>
      <slot name="icon">
        <component :is="icon" class="size-3.5" aria-hidden="true" />
      </slot>
    </template>
    <slot />
  </MenuItem>
</template>
