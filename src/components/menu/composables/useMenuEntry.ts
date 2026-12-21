import { computed, inject, provide, watchEffect } from 'vue'
import { menuKey, parentMenuKey } from '../context'

export function useMenuEntry(props: { index?: string, disabled?: boolean }, submenu = false) {
  const menu = inject(menuKey, null)
  const parent = inject(parentMenuKey, null)
  const entry = computed(() => ({
    path: [
      ...(parent?.value.path ?? []),
      props.index ?? '',
    ],
    disabled: !!(parent?.value.disabled || props.disabled),
    submenu,
  }))
  if (submenu)
    provide(parentMenuKey, entry)
  watchEffect((onCleanup) => {
    if (menu && props.index !== undefined)
      onCleanup(menu.register(entry.value))
  })
  const active = computed(() => props.index !== undefined && menu?.active.value.includes(props.index))
  const current = computed(() => props.index !== undefined && menu?.current.value === props.index)
  const collapsed = computed(() => !parent && menu?.collapsed.value)
  return {
    menu,
    entry,
    active,
    current,
    nested: !!parent,
    collapsed,
  }
}
