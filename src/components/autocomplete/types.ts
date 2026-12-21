import type { StyleValue } from 'vue'
import type { ComponentClass, ComponentSize } from '../../shared/types'
import type { InputInstance } from '../input/types'
import type { PopoverInstance } from '../popover/types'

export type AutocompleteDataItem = Record<string, unknown>
export type AutocompleteData<T extends object = AutocompleteDataItem> = T[]
export type AutocompleteFetchSuggestionsCallback<T extends object = AutocompleteDataItem> = (data: T[]) => void
export type AutocompleteFetchSuggestions<T extends object = AutocompleteDataItem> = T[] | ((
  query: string,
  callback: AutocompleteFetchSuggestionsCallback<T>,
) => T[] | void | Promise<T[] | void>)
export type AutocompletePlacement = 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end'

export interface AutocompleteProps<T extends object = AutocompleteDataItem> {
  valueKey?: string
  debounce?: number
  fetchSuggestions?: AutocompleteFetchSuggestions<T>
  triggerOnFocus?: boolean
  selectWhenUnmatched?: boolean
  highlightFirstItem?: boolean
  loopNavigation?: boolean
  hideLoading?: boolean
  fitInputWidth?: boolean
  placement?: AutocompletePlacement
  popperClass?: ComponentClass
  popperStyle?: StyleValue
  showArrow?: boolean
  teleported?: boolean
  appendTo?: string | HTMLElement
  size?: ComponentSize
  disabled?: boolean
  readonly?: boolean
  placeholder?: string
  clearable?: boolean
}

export interface AutocompleteEmits<T extends object = AutocompleteDataItem> {
  input: [value: string | number]
  change: [value: string | number]
  select: [item: T | { value: string | number }]
  clear: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}

export interface AutocompleteSlots<T extends object = AutocompleteDataItem> {
  default?: (props: { item: T }) => unknown
  header?: () => unknown
  footer?: () => unknown
  loading?: () => unknown
  prefix?: () => unknown
  suffix?: () => unknown
  prepend?: () => unknown
  append?: () => unknown
}

export interface AutocompleteInstance<T extends object = AutocompleteDataItem> {
  activated: boolean
  highlightedIndex: number
  loading: boolean
  inputRef: InputInstance | null
  popperRef: PopoverInstance | null
  suggestions: T[]
  focus: () => void
  blur: () => void
  close: () => void
  highlight: (index: number) => void
  handleSelect: (item: T) => Promise<void>
  handleKeyEnter: () => Promise<void>
  getData: (query: string) => Promise<void>
}
