import type { Ref } from 'vue'
import type { TreeCheckState, TreeKey, TreeNode, TreeNodeData } from '../../tree/types'
import type { TreeSelectProps, TreeSelectValue } from '../types'
import { computed, nextTick, proxyRefs, toRefs, watch } from 'vue'
import { provideTree } from '../../tree/context'

function firstLeaf(node: TreeNode): TreeNode | undefined {
  if (node.isLeaf)
    return node.disabled ? undefined : node
  for (const child of node.childNodes) {
    const leaf = firstLeaf(child)
    if (leaf)
      return leaf
  }
}

export function useTreeSelect(
  props: TreeSelectProps,
  model: Ref<TreeSelectValue>,
  change: (value: TreeSelectValue) => void,
) {
  const keys = computed(() => {
    const value = model.value
    return Array.isArray(value)
      ? value
      : value == null
        ? []
        : [value]
  })
  const selection = computed(() => new Set(keys.value))
  const tree = provideTree(proxyRefs({
    ...toRefs(props),
    nodeKey: computed(() => props.nodeKey || props.valueKey),
    filterNodeMethod(query: string, data: TreeNodeData, node: TreeNode) {
      return props.filterNodeMethod
        ? props.filterNodeMethod(query, data, node)
        : !query || node.label.toLowerCase().includes(query.toLowerCase())
    },
  }), selection, computed(() => Boolean(props.multiple)))
  const { getNode, setCheckedKeys } = tree.methods
  const options = computed(() => keys.value.map((value) => {
    const node = getNode(value)
    return { value, label: node?.label ?? String(value), disabled: node?.disabled }
  }))
  watch([
    selection,
    () => props.showCheckbox,
  ], () => {
    if (props.showCheckbox)
      setCheckedKeys(keys.value)
  }, { immediate: true })

  function update(value: TreeSelectValue) {
    if (value !== model.value) {
      model.value = value
      change(value)
    }
  }

  function select(node: TreeNode) {
    if (props.showCheckbox || node.disabled || (!props.checkStrictly && !node.isLeaf))
      return false
    if (!props.multiple)
      update(node.key)
    else if (selection.value.has(node.key))
      remove(node.key)
    else
      update([...keys.value, node.key])
    return true
  }
  function remove(key: TreeKey) {
    update(keys.value.filter(item => item !== key))
  }

  function onCheck(data: TreeNodeData, state: TreeCheckState) {
    const node = getNode(data)
    if (!node || !props.showCheckbox)
      return
    if (props.multiple) {
      // 外部更新可选数据后，仍保留当前列表以外的模型值。
      const retained = keys.value.filter(key => !getNode(key))
      const checked = props.checkStrictly
        ? state.checkedKeys
        : tree.methods.getCheckedKeys(true)
      update([
        ...retained,
        ...checked,
      ])
    }
    else if (props.checkStrictly) {
      update(node.checked ? node.key : undefined)
    }
    else {
      const leaf = firstLeaf(node)
      if (leaf) {
        let selected = keys.value[0] == null
          ? null
          : getNode(keys.value[0])
        while (selected && selected !== node)
          selected = selected.parent
        update(selected ? undefined : leaf.key)
      }
    }
    // 单选勾选父节点只提交一个叶子，同步后以回传值恢复勾选状态。
    void nextTick(() => setCheckedKeys(keys.value))
  }

  function revealSelection() {
    for (const key of keys.value)
      tree.expandParents(key)
    const enabled = tree.visible.value.filter(node => !node.disabled)
    tree.activeKey.value = (enabled.find(node => selection.value.has(node.key)) ?? enabled[0])?.key
  }

  return {
    activeId: tree.activeId,
    options,
    select,
    onCheck,
    remove,
    update,
    revealSelection,
    filter: tree.methods.filter,
  }
}
