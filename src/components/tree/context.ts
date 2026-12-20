import type { ComputedRef, InjectionKey } from 'vue'
import type { TreeKey, TreeProps } from './types'
import { provide } from 'vue'
import { useTree } from './composables/useTree'

export const treeDefaults = {
  data: () => [],
  props: () => ({ children: 'children', label: 'label', disabled: 'disabled' }),
  indent: 18,
  expandOnClickNode: true,
  autoExpandParent: true,
  checkOnClickLeaf: true,
}

interface TreeContext {
  tree: ReturnType<typeof useTree>
  selection: ComputedRef<ReadonlySet<TreeKey>>
  multiple: ComputedRef<boolean>
}
export const treeContextKey: InjectionKey<TreeContext | null> = Symbol('tree')

// 下拉面板卸载后仍需通过同一份节点索引回显标签，并保留用户的展开状态。
export function provideTree(props: TreeProps, selection: TreeContext['selection'], multiple: TreeContext['multiple']) {
  const tree = useTree(props)
  provide(treeContextKey, { tree, selection, multiple })
  return tree
}
