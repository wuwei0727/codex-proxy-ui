import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { MenuItemClicked, MenuProps } from './types'

export interface MenuEntry {
  path: string[]
  disabled: boolean
  submenu: boolean
}

export interface MenuContext {
  props: Readonly<MenuProps>
  collapsed: ComputedRef<boolean>
  floating: ComputedRef<boolean>
  current: ComputedRef<string | undefined>
  active: ComputedRef<string[]>
  opened: ComputedRef<string[]>
  register: (entry: MenuEntry) => () => void
  select: (item: MenuItemClicked) => void
  open: (index: string) => void
  close: (index: string) => void
}

export const menuKey: InjectionKey<MenuContext> = Symbol('menu')

export const parentMenuKey: InjectionKey<Readonly<Ref<MenuEntry>>> = Symbol('parentMenu')
