import type { StyleValue } from 'vue'
import type MenuItem from './components/MenuItem.vue'
import type MenuItemGroup from './components/MenuItemGroup.vue'
import type SubMenu from './components/SubMenu.vue'
import type Menu from './Menu.vue'

interface MenuPopupProps {
  popperClass?: string
  popperStyle?: StyleValue
  popperOffset?: number
  showTimeout?: number
  hideTimeout?: number
}

export interface MenuProps extends MenuPopupProps {
  mode?: 'vertical' | 'horizontal'
  collapse?: boolean
  collapseTransition?: boolean
  defaultActive?: string
  defaultOpeneds?: string[]
  uniqueOpened?: boolean
  menuTrigger?: 'click' | 'hover'
  closeOnClickOutside?: boolean
}

export interface SubMenuProps extends MenuPopupProps {
  index: string
  disabled?: boolean
}

export interface MenuItemClicked {
  index: string
  indexPath: string[]
}

export interface MenuItemRegistered extends MenuItemClicked {
  active: boolean
}

export type MenuEmits = InstanceType<typeof Menu>['$emit']
export type MenuSlots = InstanceType<typeof Menu>['$slots']
export type MenuInstance = InstanceType<typeof Menu>
export type SubMenuSlots = InstanceType<typeof SubMenu>['$slots']
export type SubMenuInstance = InstanceType<typeof SubMenu>
export type MenuItemGroupProps = InstanceType<typeof MenuItemGroup>['$props']
export type MenuItemGroupSlots = InstanceType<typeof MenuItemGroup>['$slots']
export type MenuItemGroupInstance = InstanceType<typeof MenuItemGroup>
export type MenuItemProps = InstanceType<typeof MenuItem>['$props']
export type MenuItemEmits = InstanceType<typeof MenuItem>['$emit']
export type MenuItemSlots = InstanceType<typeof MenuItem>['$slots']
export type MenuItemInstance = InstanceType<typeof MenuItem>
