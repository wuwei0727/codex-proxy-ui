<script setup lang="ts">
import type { TreeNode } from '../types'
import type { TreeBranch } from '../utils/branches'
import { useNamespace } from '../../../shared/composables/useNamespace'

defineProps<{ branches: TreeBranch[], animate: boolean }>()
defineSlots<{ default: (scope: { node: TreeNode, index: number }) => unknown }>()
const ns = useNamespace('tree')
function deactivate(branch: Element) {
  // 折叠时后续行会立即复用可见索引，退场节点不能再参与焦点定位。
  branch.setAttribute('inert', '')
  for (const row of branch.querySelectorAll('[role="treeitem"]'))
    row.removeAttribute('id')
}
</script>

<template>
  <template v-for="{ node, index, children } in branches" :key="node.key">
    <slot :node="node" :index="index" />
    <Transition
      v-if="!node.isLeaf"
      :css="animate"
      enter-active-class="transition-[grid-template-rows,opacity] duration-z-base ease-z-enter motion-reduce:transition-none"
      leave-active-class="transition-[grid-template-rows,opacity] duration-z-base ease-z-leave motion-reduce:transition-none"
      enter-from-class="grid-rows-[0fr]! opacity-0"
      leave-to-class="grid-rows-[0fr]! opacity-0"
      @before-leave="deactivate"
    >
      <div v-if="children.length" class="grid min-w-0 grid-rows-[1fr]" :class="ns.e('children')">
        <div class="flex min-h-0 min-w-0 flex-col overflow-clip">
          <TreeBranches v-slot="row" :branches="children" :animate="animate">
            <slot v-bind="row" />
          </TreeBranches>
        </div>
      </div>
    </Transition>
  </template>
</template>
