import type Progress from './Progress.vue'

export interface ProgressProps {
  type?: 'line' | 'circle' | 'dashboard'
  percentage: number
  width?: number
  color?: string | { color: string, percentage: number }[] | ((percentage: number) => string)
  strokeWidth?: number
  strokeLinecap?: 'butt' | 'round' | 'square' | 'inherit'
  status?: '' | 'success' | 'warning' | 'exception'
  striped?: boolean
  stripedFlow?: boolean
  showText?: boolean
  textInside?: boolean
  format?: (percentage: number) => string
}

export type ProgressEmits = InstanceType<typeof Progress>['$emit']
export type ProgressSlots = InstanceType<typeof Progress>['$slots']
export type ProgressInstance = InstanceType<typeof Progress>
