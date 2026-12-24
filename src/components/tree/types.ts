import type { Component, ComponentInternalInstance } from 'vue'
import type Tree from './Tree.vue'

export type TreeKey = string | number
export type TreeNodeData = Record<string, any>
export interface TreeFields {
  label?: string | ((data: TreeNodeData, node: TreeNode) => string)
  children?: string
  disabled?: string | ((data: TreeNodeData, node: TreeNode) => boolean)
  class?: string | ((data: TreeNodeData, node: TreeNode) => string | Record<string, boolean>)
}
export interface TreeNode {
  readonly key: TreeKey
  readonly data: TreeNodeData
  readonly label: string
  readonly level: number
  readonly parent: TreeNode | null
  readonly childNodes: readonly TreeNode[]
  readonly isLeaf: boolean
  readonly disabled: boolean
  readonly expanded: boolean
  readonly checked: boolean
  readonly indeterminate: boolean
  readonly isCurrent: boolean
}
export interface TreeCheckState {
  checkedKeys: TreeKey[]
  checkedNodes: TreeNodeData[]
  halfCheckedKeys: TreeKey[]
  halfCheckedNodes: TreeNodeData[]
}
export interface TreeProps {
  data?: readonly TreeNodeData[]
  nodeKey?: string
  props?: TreeFields
  icon?: string | Component
  indent?: number
  defaultExpandAll?: boolean
  defaultExpandedKeys?: readonly TreeKey[]
  autoExpandParent?: boolean
  accordion?: boolean
  expandOnClickNode?: boolean
  highlightCurrent?: boolean
  currentNodeKey?: TreeKey
  showCheckbox?: boolean
  checkStrictly?: boolean
  checkOnClickNode?: boolean
  checkOnClickLeaf?: boolean
  defaultCheckedKeys?: readonly TreeKey[]
  filterNodeMethod?: (query: any, data: TreeNodeData, node: TreeNode) => boolean
  emptyText?: string
}
export interface TreeEmits {
  nodeClick: [data: TreeNodeData, node: TreeNode, instance: ComponentInternalInstance | null, originalEvent: MouseEvent | KeyboardEvent]
  nodeExpand: [data: TreeNodeData, node: TreeNode, instance: ComponentInternalInstance | null]
  nodeCollapse: [data: TreeNodeData, node: TreeNode, instance: ComponentInternalInstance | null]
  currentChange: [data: TreeNodeData, node: TreeNode]
  checkChange: [data: TreeNodeData, checked: boolean, indeterminate: boolean]
  check: [data: TreeNodeData, state: TreeCheckState]
}
export interface TreeSlots {
  default?: (props: { node: TreeNode, data: TreeNodeData }) => unknown
  empty?: () => unknown
}
export type TreeInstance = InstanceType<typeof Tree>
