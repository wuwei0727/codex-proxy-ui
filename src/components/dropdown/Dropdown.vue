<script setup lang="ts">
import type { VNode } from 'vue'
import type { DropdownCommand, DropdownProps } from './types'
import { cloneVNode, Comment, provide, shallowRef, useTemplateRef, watch } from 'vue'
import Popover from '../popover/Popover.vue'
import DropdownMenu from './components/DropdownMenu.vue'
import { useDropdownMenu } from './composables/useDropdownMenu'
import { dropdownSelectKey } from './context'

const props = withDefaults(defineProps<DropdownProps>(), {
  hideOnClick: true,
  loop: true,
  showArrow: true,
  showTimeout: 150,
  hideTimeout: 150,
  teleported: true,
  popperClass: undefined,
})
const emit = defineEmits<{
  command: [command: DropdownCommand]
  visibleChange: [visible: boolean]
}>()
const slots = defineSlots<{
  reference?: (props: { trigger: typeof trigger.value }) => unknown
  default: () => VNode[]
  dropdown?: () => unknown
}>()

const open = shallowRef(false)
const popover = useTemplateRef('popover')
const { ns, trigger, closeAndFocus } = useDropdownMenu(props, open, popover)

// 默认插槽直接接收触发器属性，避免在按钮外增加第二个焦点。
function DefaultTrigger() {
  const child = slots.default().find(node => node.type !== Comment)
  return child && cloneVNode(child, {
    role: 'button',
    tabindex: props.disabled
      ? -1
      : 0,
    ...trigger.value,
  })
}

provide(dropdownSelectKey, (command) => {
  if (!open.value || props.disabled)
    return
  if (props.hideOnClick)
    closeAndFocus()
  if (command !== undefined)
    emit('command', command)
})

watch(() => props.disabled, (disabled) => {
  if (disabled)
    popover.value?.close()
})
watch(open, visible => emit('visibleChange', visible))

defineExpose({
  handleOpen: () => popover.value?.open(),
  handleClose: () => popover.value?.close(),
})
</script>

<template>
  <Popover
    ref="popover" v-model="open"
    :class="[ns.b(), ns.is('open', open), ns.is('disabled', disabled)]"
    :popper-class="[ns.e('panel'), popperClass]"
    :placement="placement ?? (slots.reference ? 'bottom-end' : 'bottom')"
    :trigger="props.trigger ?? (slots.reference ? 'click' : 'hover')"
    :disabled="disabled" :show-arrow="showArrow" :teleported="teleported"
    :show-after="Array.isArray(props.trigger) ? 0 : showTimeout"
    :hide-after="Array.isArray(props.trigger) ? 0 : hideTimeout"
  >
    <template #reference>
      <slot v-if="slots.reference" name="reference" :trigger="trigger" />
      <DefaultTrigger v-else />
    </template>
    <slot v-if="slots.dropdown" name="dropdown" />
    <DropdownMenu v-else :class="menuClass">
      <slot />
    </DropdownMenu>
  </Popover>
</template>
