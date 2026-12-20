import type { Ref } from 'vue'
import type { PopoverInstance } from '../../popover/types'
import type { DropdownProps } from '../types'
import { computed, nextTick, provide, shallowRef, useId, useSlots } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { isComposingKey } from '../../../shared/utils/keyboard'
import { dropdownMenuKey } from '../context'

const triggerKeys = [
  'Enter',
  'NumpadEnter',
  'Space',
  'ArrowDown',
]

export function useDropdownMenu(props: Readonly<DropdownProps>, open: Ref<boolean>, popover: Readonly<Ref<PopoverInstance | null>>) {
  const ns = useNamespace('dropdown')
  const slots = useSlots()
  const menu = shallowRef<HTMLElement | null>(null)
  const triggerId = useId()
  const menuId = useId()

  function items() {
    return Array.from(menu.value?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled, [aria-disabled="true"])') ?? [])
  }

  async function openAndFocus(last = false) {
    void popover.value?.open()
    await nextTick()
    if (!open.value)
      return
    const target = items().at(last
      ? -1
      : 0) ?? menu.value
    target?.focus()
  }

  function closeAndFocus() {
    if (!open.value)
      return
    popover.value?.close()
    popover.value?.focus()
  }

  function blocked(event: Event) {
    return props.disabled || (event.currentTarget instanceof HTMLElement && event.currentTarget.matches(':disabled, [aria-disabled="true"]'))
  }

  const trigger = computed(() => ({
    ...(props.disabled
      ? { 'disabled': true, 'aria-disabled': true }
      : {}),
    'id': triggerId,
    'class': ns.e('trigger'),
    'aria-haspopup': 'menu' as const,
    'aria-expanded': open.value,
    'aria-controls': open.value ? menuId : undefined,
    onKeydown(event: KeyboardEvent) {
      if (blocked(event) || isComposingKey(event) || event.defaultPrevented)
        return
      if (event.key === 'Tab') {
        popover.value?.close()
        return
      }
      const code = event.code || (event.key === ' '
        ? 'Space'
        : event.key)
      const keys = props.triggerKeys ?? triggerKeys
      // reference 插槽沿用向上打开并聚焦末项的操作。
      if (!keys.includes(code) && !(slots.reference && !props.triggerKeys && code === 'ArrowUp'))
        return
      event.preventDefault()
      if (open.value && !slots.reference)
        closeAndFocus()
      else
        void openAndFocus(code === 'ArrowUp')
    },
    onClick(event: MouseEvent) {
      if (blocked(event)) {
        event.stopPropagation()
        return
      }
      // 辅助技术和原生按钮的键盘激活会产生 detail 为零的 click，鼠标打开时保留原焦点
      if (event.detail === 0 && slots.reference) {
        event.stopPropagation()
        if (open.value)
          closeAndFocus()
        else
          void openAndFocus()
      }
    },
  }))

  function navigate(event: KeyboardEvent) {
    if (event.defaultPrevented || isComposingKey(event))
      return
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
      }
      closeAndFocus()
      return
    }

    const choices = items()
    if (!choices.length)
      return
    const current = choices.indexOf(document.activeElement as HTMLElement)
    const last = choices.length - 1
    let index: number
    switch (event.key) {
      case 'Home':
        index = 0
        break
      case 'End':
        index = last
        break
      case 'ArrowDown':
        index = props.loop
          ? (current + 1) % choices.length
          : Math.min(current + 1, last)
        break
      case 'ArrowUp':
        index = current < 0 || (props.loop && current === 0)
          ? last
          : Math.max(0, current - 1)
        break
      default: return
    }
    event.preventDefault()
    choices[index]?.focus()
  }

  provide(dropdownMenuKey, {
    id: menuId,
    triggerId,
    menu,
    navigate,
  })
  return { ns, trigger, closeAndFocus }
}
