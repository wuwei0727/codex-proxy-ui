import type { ComponentClass, ComponentSize } from '../../shared/types'
import type Pagination from './Pagination.vue'

export interface PaginationState {
  currentPage: number
  pageSize: number
  total: number
  pageSizes?: number[]
}

export interface PaginationProps {
  size?: ComponentSize
  popperClass?: ComponentClass
  hideOnSinglePage?: boolean
  total: number
  currentPage?: number
  pageSize?: number
  pageSizes?: number[]
  disabled?: boolean
}
export type PaginationEmits = InstanceType<typeof Pagination>['$emit']
export type PaginationSlots = InstanceType<typeof Pagination>['$slots']
