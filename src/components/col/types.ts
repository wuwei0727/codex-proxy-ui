import type Col from './Col.vue'

export interface ColSizeObject {
  span?: number
  offset?: number
  pull?: number
  push?: number
}
export type ColSize = number | ColSizeObject
export interface ColProps extends ColSizeObject {
  tag?: string
  xs?: ColSize
  sm?: ColSize
  md?: ColSize
  lg?: ColSize
  xl?: ColSize
}
export type ColInstance = InstanceType<typeof Col>
export type ColSlots = ColInstance['$slots']
