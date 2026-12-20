import type { ComputedRef } from 'vue'
import type { TreeCheckState, TreeKey, TreeNode, TreeProps } from '../types'
import { computed, shallowRef, watch } from 'vue'

export function useTreeChecks(props: TreeProps, nodes: ComputedRef<TreeNode[]>) {
  const keys = shallowRef<{ values: readonly TreeKey[], cascade: boolean }>({ values: [], cascade: false })
  function setCheckedKeys(value: readonly TreeKey[] = []) {
    keys.value = { values: value, cascade: true }
  }
  watch(() => props.defaultCheckedKeys, setCheckedKeys, { immediate: true })
  const state = computed(() => {
    const checked = new Set(keys.value.values)
    const half = new Set<TreeKey>()
    const effective = new Set<TreeKey>()
    if (!props.checkStrictly) {
      if (keys.value.cascade) {
        for (const node of nodes.value) {
          if (node.parent && checked.has(node.parent.key) && !(node.disabled && node.isLeaf))
            checked.add(node.key)
        }
      }
      // 禁用的叶子保留勾选状态。判断下一次点击是取消还是全选时，忽略这些叶子。
      for (let index = nodes.value.length - 1; index >= 0; index--) {
        const node = nodes.value[index]!
        if (node.isLeaf) {
          if (node.disabled || checked.has(node.key))
            effective.add(node.key)
          continue
        }
        if (node.childNodes.every(child => effective.has(child.key)))
          effective.add(node.key)
        if (node.childNodes.every(child => checked.has(child.key))) {
          checked.add(node.key)
        }
        else {
          checked.delete(node.key)
          if (node.childNodes.some(child => checked.has(child.key) || half.has(child.key)))
            half.add(node.key)
        }
      }
    }
    return { checked, half, effective }
  })

  function update(node: TreeNode, checked: boolean, deep = false) {
    const next = new Set(state.value.checked)
    function visit(item: TreeNode) {
      if (checked)
        next.add(item.key)
      else
        next.delete(item.key)
      if (deep) {
        for (const child of item.childNodes) {
          if (!(child.disabled && child.isLeaf))
            visit(child)
        }
      }
    }
    visit(node)
    // 单节点操作已经按 deep 处理过子节点，不能再用旧的父键覆盖子节点。
    keys.value = {
      values: [...next],
      cascade: false,
    }
  }

  function toggle(node: TreeNode): TreeCheckState {
    const { effective, checked } = state.value
    update(node, !(props.checkStrictly ? checked : effective).has(node.key), !props.checkStrictly)
    const selected = nodes.value.filter(item => item.checked)
    const partial = nodes.value.filter(item => item.indeterminate)
    return {
      checkedKeys: selected.map(item => item.key),
      checkedNodes: selected.map(item => item.data),
      halfCheckedKeys: partial.map(item => item.key),
      halfCheckedNodes: partial.map(item => item.data),
    }
  }

  const selected = (leafOnly = false, includeHalf = false) => nodes.value.filter(node =>
    (!leafOnly || node.isLeaf) && (node.checked || (includeHalf && node.indeterminate)),
  )

  return {
    state,
    update,
    toggle,
    methods: {
      getCheckedKeys: (leafOnly?: boolean) => selected(leafOnly).map(node => node.key),
      getCheckedNodes: (leafOnly?: boolean, includeHalf?: boolean) => selected(leafOnly, includeHalf).map(node => node.data),
      getHalfCheckedKeys: () => nodes.value.filter(node => node.indeterminate).map(node => node.key),
      getHalfCheckedNodes: () => nodes.value.filter(node => node.indeterminate).map(node => node.data),
      setCheckedKeys,
    },
  }
}
