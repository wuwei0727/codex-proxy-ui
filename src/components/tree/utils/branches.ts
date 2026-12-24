import type { TreeNode } from '../types'

export interface TreeBranch {
  node: TreeNode
  index: number
  children: TreeBranch[]
}

// 按可见节点的先序遍历结果划分分支，保留键盘导航使用的扁平索引。
export function treeBranches(visible: readonly TreeNode[]) {
  const roots: TreeBranch[] = []
  const levels = [roots]
  visible.forEach((node, index) => {
    const children: TreeBranch[] = []
    levels[node.level - 1]!.push({ node, index, children })
    levels[node.level] = children
  })
  return roots
}
