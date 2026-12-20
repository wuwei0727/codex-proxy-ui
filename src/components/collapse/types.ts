import type { Component } from 'vue'
import type Collapse from './Collapse.vue'
import type CollapseItem from './components/CollapseItem.vue'

export type CollapseActiveName = string | number
export type CollapseModelValue = CollapseActiveName | CollapseActiveName[]

export interface CollapseProps {
  modelValue?: CollapseModelValue
  accordion?: boolean
  expandIconPosition?: 'left' | 'right'
  beforeCollapse?: (name: CollapseActiveName) => boolean | Promise<boolean>
}

export interface CollapseItemProps {
  name?: CollapseActiveName
  title?: string
  icon?: string | Component
  disabled?: boolean
}

export type CollapseInstance = InstanceType<typeof Collapse>
export type CollapseEmits = CollapseInstance['$emit']
export type CollapseSlots = CollapseInstance['$slots']
export type CollapseItemInstance = InstanceType<typeof CollapseItem>
export type CollapseItemSlots = CollapseItemInstance['$slots']
