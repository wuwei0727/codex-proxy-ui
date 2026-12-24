import type { ComponentSize } from '../../shared/types'
import type DescriptionsItem from './components/DescriptionsItem.vue'
import type Descriptions from './Descriptions.vue'

export interface DescriptionsProps {
  border?: boolean
  column?: number
  direction?: 'horizontal' | 'vertical'
  size?: ComponentSize | ''
  title?: string
  extra?: string
  labelWidth?: number | string
}

export interface DescriptionsItemProps {
  label?: string
  span?: number
  rowspan?: number
  width?: number | string
  minWidth?: number | string
  labelWidth?: number | string
  align?: 'left' | 'center' | 'right'
  labelAlign?: 'left' | 'center' | 'right'
  className?: string
  labelClassName?: string
}

export type DescriptionsInstance = InstanceType<typeof Descriptions>
export type DescriptionsSlots = DescriptionsInstance['$slots']
export type DescriptionsItemInstance = InstanceType<typeof DescriptionsItem>
export type DescriptionsItemSlots = DescriptionsItemInstance['$slots']
