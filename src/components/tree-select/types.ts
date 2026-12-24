import type { ComponentClass, ComponentSize } from '../../shared/types'
import type { TreeEmits, TreeInstance, TreeKey, TreeProps, TreeSlots } from '../tree/types'

export type TreeSelectValue = TreeKey | TreeKey[] | null | undefined

export interface TreeSelectProps extends TreeProps {
  size?: ComponentSize
  popperClass?: ComponentClass
  valueKey?: string
  placeholder?: string
  multiple?: boolean
  clearable?: boolean
  disabled?: boolean
  filterable?: boolean
  filterMethod?: (query: string) => void
  reserveKeyword?: boolean
  collapseTags?: boolean
  collapseTagsTooltip?: boolean
  maxCollapseTags?: number
  noDataText?: string
  noMatchText?: string
  validateEvent?: boolean
  teleported?: boolean
}
export interface TreeSelectEmits extends TreeEmits {
  change: [value: TreeSelectValue]
  clear: []
  removeTag: [value: TreeKey]
  visibleChange: [visible: boolean]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}
export interface TreeSelectSlots extends TreeSlots {
  prefix?: () => unknown
}
export interface TreeSelectInstance {
  treeRef: TreeInstance | null
  focus: () => void
  blur: () => void
}
