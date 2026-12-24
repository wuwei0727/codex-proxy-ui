import type { Component, StyleValue } from 'vue'
import type { ComponentClass, ComponentSize } from '../../shared/types'
import type { ScrollbarDirection, ScrollbarPosition } from '../scrollbar/types'

export type SelectSize = ComponentSize
export type SelectOptionValue = string | number
export interface SelectOption<Value extends SelectOptionValue = string> {
  label: string
  value: Value
  description?: string
  disabled?: boolean
}
export interface SelectOptionGroup<Value extends SelectOptionValue = string> {
  label: string
  disabled?: boolean
  options: readonly SelectOption<Value>[]
}
export interface SelectTag<Value extends SelectOptionValue = string> extends SelectOption<Value> {
  currentLabel: string
  isDisabled: boolean
  index: number
}
export type SelectValue<Multiple extends boolean, Value extends SelectOptionValue = string> = Multiple extends true ? Value[] : Value | undefined

export interface SelectProps<Multiple extends boolean = false, Value extends SelectOptionValue = string> {
  options: readonly (SelectOption<Value> | SelectOptionGroup<Value>)[]
  validateEvent?: boolean
  size?: ComponentSize
  popperClass?: ComponentClass
  popperStyle?: StyleValue
  teleported?: boolean
  appendTo?: string | HTMLElement
  disabled?: boolean
  placeholder?: string
  loadingText?: string
  noMatchText?: string
  multipleLimit?: number
  noDataText?: string
  multiple?: Multiple & boolean
  filterable?: boolean
  allowCreate?: boolean
  defaultFirstOption?: boolean
  filterMethod?: (query: string) => void
  reserveKeyword?: boolean
  suffixIcon?: string | Component
  clearIcon?: string | Component
  clearable?: boolean
  remote?: boolean
  remoteMethod?: (query: string) => void
  debounce?: number
  collapseTags?: boolean
  collapseTagsTooltip?: boolean
  maxCollapseTags?: number
  loading?: boolean
}
export interface SelectInstance {
  focus: () => void
  blur: () => void
  clear: () => void
  open: () => Promise<void>
  close: () => void
}

export interface SelectEmits<Multiple extends boolean = false, Value extends SelectOptionValue = string> {
  change: [value: SelectValue<Multiple, Value>]
  clear: []
  removeTag: [value: Value]
  visibleChange: [visible: boolean]
  queryChange: [query: string]
  popupScroll: [position: ScrollbarPosition]
  endReached: [direction: ScrollbarDirection]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}

export interface SelectSlots<Value extends SelectOptionValue = string> {
  header?: () => unknown
  footer?: () => unknown
  loading?: () => unknown
  prefix?: () => unknown
  option?: (props: { option: SelectOption<Value>, index: number, selected: boolean, disabled: boolean }) => unknown
  label?: (props: { label: string, value: Value, index: number }) => unknown
  tag?: (props: {
    data: readonly SelectTag<Value>[]
    selectDisabled: boolean
    deleteTag: (event: MouseEvent, option: SelectTag<Value>) => void
  }) => unknown
  empty?: (props: { search: string }) => unknown
}
