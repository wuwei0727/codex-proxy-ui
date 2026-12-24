import type { TreeKey, TreeNode, TreeNodeData, TreeProps } from '../types'
import { computed, reactive, shallowRef, useId, watch } from 'vue'
import { useTreeChecks } from './useTreeChecks'

export function useTree(props: TreeProps) {
  const expanded = reactive(new Set<TreeKey>())
  const collapsedMatches = reactive(new Set<TreeKey>())
  const current = shallowRef<TreeKey | null>(null)
  const query = shallowRef<unknown>()
  const nodes = computed<TreeNode[]>(createNodes)
  const checks = useTreeChecks(props, nodes)

  function createNodes(): TreeNode[] {
    const rows: TreeNode[] = []
    const fields = props.props
    function visit(data: TreeNodeData, parent: TreeNode | null): TreeNode {
      const value = props.nodeKey ? data[props.nodeKey] : undefined
      const key = typeof value === 'number' || typeof value === 'string'
        ? value
        : `tree-node-${rows.length}`
      const childNodes: TreeNode[] = []
      const node: TreeNode = {
        data,
        key,
        parent,
        childNodes,
        level: (parent?.level ?? 0) + 1,
        get label() {
          return typeof fields?.label === 'function'
            ? fields.label(data, this)
            : String(data[fields?.label ?? 'label'] ?? '')
        },
        get disabled() {
          return typeof fields?.disabled === 'function'
            ? fields.disabled(data, this)
            : Boolean(data[fields?.disabled ?? 'disabled'])
        },
        get isLeaf() { return !childNodes.length },
        get expanded() {
          return !this.isLeaf && (query.value
            ? !collapsedMatches.has(key)
            : expanded.has(key))
        },
        get checked() { return checks.state.value.checked.has(key) },
        get indeterminate() { return checks.state.value.half.has(key) },
        get isCurrent() { return current.value === key },
      }
      rows.push(node)
      const children = data[fields?.children ?? 'children']
      if (Array.isArray(children)) {
        for (const child of children)
          childNodes.push(visit(child, node))
      }
      return node
    }
    for (const item of props.data ?? [])
      visit(item, null)
    return rows
  }
  const byKey = computed(() => new Map(nodes.value.map(node => [node.key, node])))

  function getNode(value: TreeKey | TreeNodeData) {
    return typeof value === 'object'
      ? nodes.value.find(node => node.data === value || (props.nodeKey && node.key === value[props.nodeKey]))
      : byKey.value.get(value)
  }
  function expandParents(key: TreeKey) {
    for (let parent = getNode(key)?.parent; parent; parent = parent.parent)
      expanded.add(parent.key)
  }
  function setCurrentKey(key: TreeKey | null, autoExpand = true) {
    current.value = key
    if (key != null && autoExpand)
      expandParents(key)
  }
  watch([
    () => props.defaultExpandAll,
    () => props.defaultExpandedKeys,
    () => props.autoExpandParent,
    byKey,
  ], ([all, keys, auto, map], previous) => {
    const preserve = previous[3] && all === previous[0] && keys === previous[1] && auto === previous[2]
    if (preserve) {
      for (const key of expanded) {
        if (!map.has(key))
          expanded.delete(key)
      }
    }
    else {
      expanded.clear()
    }
    if (all) {
      for (const node of nodes.value) {
        if (!node.isLeaf && (!preserve || !previous[3]?.has(node.key)))
          expanded.add(node.key)
      }
    }
    for (const key of keys ?? []) {
      if (preserve && previous[3]?.has(key))
        continue
      expanded.add(key)
      if (auto)
        expandParents(key)
    }
    if (current.value != null && !previous[3]?.has(current.value))
      expandParents(current.value)
  }, { immediate: true })

  watch(() => props.currentNodeKey, key => setCurrentKey(key ?? null), { immediate: true })

  function toggleExpand(node: TreeNode) {
    if (node.isLeaf)
      return
    if (query.value) {
      if (node.expanded)
        collapsedMatches.add(node.key)
      else
        collapsedMatches.delete(node.key)
      return
    }
    if (node.expanded) {
      expanded.delete(node.key)
      return
    }
    if (props.accordion) {
      for (const key of expanded) {
        if (byKey.value.get(key)?.parent === node.parent)
          expanded.delete(key)
      }
    }
    expanded.add(node.key)
  }
  function filter(value: unknown) {
    if (!props.filterNodeMethod)
      throw new Error('[Tree] filterNodeMethod is required when filtering')
    query.value = value
    collapsedMatches.clear()
  }

  const matches = computed(() => {
    const method = props.filterNodeMethod
    if (query.value === undefined || !method)
      return null
    const included = new Set<TreeNode>()
    const direct = nodes.value.filter(node => method(query.value, node.data, node))
    for (const item of direct) {
      for (let node: TreeNode | null = item; node && !included.has(node); node = node.parent)
        included.add(node)
    }
    return { included, direct }
  })
  const visible = computed(() => {
    const open = new Set<TreeNode>()
    return nodes.value.filter((node) => {
      if ((node.parent && !open.has(node.parent)) || (matches.value && !matches.value.included.has(node)))
        return false
      if (node.expanded)
        open.add(node)
      return true
    })
  })
  const id = useId()
  const activeKey = shallowRef<TreeKey>()
  const activeIndex = computed(() => {
    const index = visible.value.findIndex(node => node.key === activeKey.value)
    if (index >= 0)
      return index
    return Math.max(0, visible.value.findIndex(node => node.isCurrent))
  })
  function itemId(index: number) {
    return `z-tree-${id}-item-${index}`
  }
  const activeId = computed(() => visible.value.length
    ? itemId(activeIndex.value)
    : undefined)
  watch(query, () => {
    activeKey.value = matches.value?.direct.find(node => !node.disabled)?.key
  }, { immediate: true })

  function setChecked(value: TreeKey | TreeNodeData, checked: boolean, deep?: boolean) {
    const node = getNode(value)
    if (node)
      checks.update(node, checked, deep)
  }
  const currentNode = computed(() => current.value != null
    ? getNode(current.value)
    : undefined)
  return {
    visible,
    query,
    activeKey,
    activeIndex,
    itemId,
    activeId,
    currentNode,
    toggleExpand,
    expandParents,
    setCurrentKey,
    checkNode: checks.toggle,
    nodes,
    checkState: checks.state,
    methods: {
      ...checks.methods,
      filter,
      getNode,
      setChecked,
      setCheckedNodes: (items: TreeNodeData[]) => checks.methods.setCheckedKeys(items.flatMap(item => getNode(item)?.key ?? [])),
      setCurrentNode: (item: TreeNodeData | null, autoExpand?: boolean) => setCurrentKey(item
        ? getNode(item)?.key ?? null
        : null, autoExpand),
      getCurrentNode: () => currentNode.value?.data ?? null,
      getCurrentKey: () => currentNode.value?.key ?? null,
      setCurrentKey,
    },
  }
}
