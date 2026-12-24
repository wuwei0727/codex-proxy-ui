import type { InjectionKey, ShallowRef } from 'vue'
import type { DropdownCommand } from './types'

interface DropdownMenuContext {
  id: string
  triggerId: string
  menu: ShallowRef<HTMLElement | null>
  navigate: (event: KeyboardEvent) => void
}

export const dropdownMenuKey: InjectionKey<DropdownMenuContext> = Symbol('dropdownMenu')
export const dropdownSelectKey: InjectionKey<(command?: DropdownCommand) => void> = Symbol('dropdownSelect')
