import type { Component } from 'vue'
import type { ComponentClass } from '../../shared/types'
import type { PopoverPlacement } from '../popover/types'
import type DropdownItem from './components/DropdownItem.vue'
import type DropdownMenu from './components/DropdownMenu.vue'
import type Dropdown from './Dropdown.vue'

export type DropdownCommand = string | number | object
type Trigger = 'hover' | 'click' | 'contextmenu'

export interface DropdownProps {
  placement?: PopoverPlacement
  menuClass?: string
  popperClass?: ComponentClass
  trigger?: Trigger | Trigger[]
  triggerKeys?: string[]
  disabled?: boolean
  hideOnClick?: boolean
  loop?: boolean
  showArrow?: boolean
  showTimeout?: number
  hideTimeout?: number
  teleported?: boolean
}

export interface DropdownItemProps {
  command?: DropdownCommand
  icon?: string | Component
  disabled?: boolean
  divided?: boolean
}

export type DropdownEmits = InstanceType<typeof Dropdown>['$emit']
export type DropdownSlots = InstanceType<typeof Dropdown>['$slots']
export type DropdownInstance = InstanceType<typeof Dropdown>
export type DropdownItemEmits = InstanceType<typeof DropdownItem>['$emit']
export type DropdownItemSlots = InstanceType<typeof DropdownItem>['$slots']
export type DropdownItemInstance = InstanceType<typeof DropdownItem>
export type DropdownMenuProps = InstanceType<typeof DropdownMenu>['$props']
export type DropdownMenuSlots = InstanceType<typeof DropdownMenu>['$slots']
export type DropdownMenuInstance = InstanceType<typeof DropdownMenu>
