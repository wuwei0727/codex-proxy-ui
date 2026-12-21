import type Backtop from './Backtop.vue'

export interface BacktopProps {
  target?: string | HTMLElement
  visibilityHeight?: number
  right?: number
  bottom?: number
}

export type BacktopEmits = InstanceType<typeof Backtop>['$emit']
export type BacktopSlots = InstanceType<typeof Backtop>['$slots']
export type BacktopInstance = InstanceType<typeof Backtop>
