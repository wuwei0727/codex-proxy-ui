import type { Component, StyleValue, VNode } from 'vue'
import type { ComponentClass, ComponentSize } from '../../shared/types'
import type { PopoverPlacement } from '../popover/types'
import type { TagProps } from '../tag/types'

export type CascaderNodeValue = string | number | Record<string, unknown>
export type CascaderNodePathValue = CascaderNodeValue[]
export type CascaderValue = CascaderNodeValue | (CascaderNodeValue | CascaderNodePathValue)[]
export interface CascaderOption extends Record<string, unknown> {
  label?: string
  value?: CascaderNodeValue
  children?: CascaderOption[]
  disabled?: boolean
  leaf?: boolean
}
export type Resolve = (dataList?: CascaderOption[]) => void
export type LazyLoad = (node: CascaderNode, resolve: Resolve, reject: () => void) => void
export type ExpandTrigger = 'click' | 'hover'
type NodeFlag = string | ((data: CascaderOption, node: CascaderNode) => boolean)
export interface CascaderProps {
  expandTrigger?: ExpandTrigger
  multiple?: boolean
  checkStrictly?: boolean
  emitPath?: boolean
  lazy?: boolean
  lazyLoad?: LazyLoad
  value?: string
  label?: string
  children?: string
  disabled?: NodeFlag
  leaf?: NodeFlag
  hoverThreshold?: number
  checkOnClickNode?: boolean
  checkOnClickLeaf?: boolean
  showPrefix?: boolean
}
export type CascaderConfig = Required<CascaderProps>
export interface CascaderNode {
  uid: number
  data: CascaderOption
  config: CascaderConfig
  parent?: CascaderNode
  root: boolean
  level: number
  label: string
  text: string
  value: CascaderNodeValue
  valueByOption: CascaderNodeValue | CascaderNodePathValue
  pathLabels: string[]
  pathValues: CascaderNodePathValue
  pathNodes: CascaderNode[]
  children: CascaderNode[]
  childrenData?: CascaderOption[]
  loaded: boolean
  loading: boolean
  isLeaf: boolean
  isDisabled: boolean
  checked: boolean
  indeterminate: boolean
  calcText: (allLevels: boolean, separator: string) => string
}
export interface CascaderCommonProps {
  modelValue?: CascaderValue | null
  options?: CascaderOption[]
  props?: CascaderProps
  virtualScroll?: boolean
  itemSize?: number
  height?: number
}
export interface RenderLabelProps { node: CascaderNode, data: CascaderOption }
export type RenderLabel = (scope: RenderLabelProps) => VNode | VNode[]
export interface CascaderPanelProps extends CascaderCommonProps {
  border?: boolean
  renderLabel?: RenderLabel
}
export interface CascaderComponentProps extends CascaderCommonProps {
  size?: ComponentSize
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  clearIcon?: Component | string
  filterable?: boolean
  filterMethod?: (node: CascaderNode, keyword: string) => boolean
  separator?: string
  showAllLevels?: boolean
  collapseTags?: boolean
  maxCollapseTags?: number
  collapseTagsTooltip?: boolean
  maxCollapseTagsTooltipHeight?: number | string
  debounce?: number
  beforeFilter?: (value: string) => boolean | Promise<unknown>
  placement?: PopoverPlacement
  fallbackPlacements?: PopoverPlacement[]
  popperClass?: ComponentClass
  popperStyle?: StyleValue
  teleported?: boolean
  effect?: 'dark' | 'light'
  tagType?: TagProps['type']
  tagEffect?: TagProps['effect']
  validateEvent?: boolean
  persistent?: boolean
  showCheckedStrategy?: 'parent' | 'child'
  checkOnClickNode?: boolean
  showPrefix?: boolean
  fitInputWidth?: boolean | number
  emptyValues?: unknown[]
  valueOnClear?: CascaderNodeValue | (() => CascaderNodeValue | null | undefined)
}
export interface CascaderTag { node: CascaderNode, key: number, text: string, closable: boolean }
export interface CascaderPanelSlots {
  default?: (scope: RenderLabelProps) => unknown
  empty?: () => unknown
}
export interface CascaderSlots extends CascaderPanelSlots {
  'prefix'?: () => unknown
  'tag'?: (scope: { data: CascaderTag[], deleteTag: (tag: CascaderTag) => void }) => unknown
  'suggestion-item'?: (scope: { item: CascaderNode }) => unknown
  'header'?: () => unknown
  'footer'?: () => unknown
}
type Selection = CascaderValue | null | undefined
interface SelectionEvents {
  'update:modelValue': [value: Selection]
  'change': [value: Selection]
  'expandChange': [value: CascaderNodePathValue]
}
export interface CascaderPanelEmits extends SelectionEvents { close: [] }
export interface CascaderEmits extends SelectionEvents {
  clear: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  visibleChange: [visible: boolean]
  removeTag: [value: CascaderNodeValue | CascaderNodePathValue]
}
export interface CascaderPanelInstance {
  getCheckedNodes: (leafOnly?: boolean) => CascaderNode[]
  getFlattedNodes: (leafOnly?: boolean) => CascaderNode[]
  clearCheckedNodes: () => void
  handleKeyDown: (event: KeyboardEvent) => void
  scrollToExpandingNode: () => void
  loadLazyRootNodes: () => void
  checkedNodes: CascaderNode[]
  menus: CascaderNode[][]
}
export interface CascaderInstance {
  focus: () => void
  blur: () => void
  togglePopperVisible: (visible?: boolean) => void
  getCheckedNodes: CascaderPanelInstance['getCheckedNodes']
  presentText: string
  cascaderPanelRef: CascaderPanelInstance | null
  contentRef: HTMLElement | null
}
