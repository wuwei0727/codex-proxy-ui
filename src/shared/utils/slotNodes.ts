import type { VNode } from 'vue'
import { Comment, Fragment, isVNode, Text } from 'vue'

// v-for 会生成多层片段，v-if 的占位注释和空白文本不占布局位置。
export function flattenSlotNodes(nodes: VNode[]): VNode[] {
  return nodes.flatMap((node) => {
    if (node.type === Fragment && Array.isArray(node.children))
      return flattenSlotNodes(node.children.filter(isVNode))
    if (node.type === Comment || (node.type === Text && !String(node.children ?? '').trim()))
      return []
    return [node]
  })
}
