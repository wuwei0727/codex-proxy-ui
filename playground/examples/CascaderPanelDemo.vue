<script setup lang="ts">
import type { CascaderProps, CascaderValue } from '@codex-proxy/ui/cascader'
import { ZCascaderPanel } from '@codex-proxy/ui/cascader'
import { ref } from 'vue'

const value = ref<CascaderValue | null>()
const props: CascaderProps = {
  checkStrictly: true,
  lazy: true,
  lazyLoad(node, resolve) {
    const items = node.root
      ? ['设计组', '开发组']
      : ['成员一', '成员二', '成员三']
    setTimeout(() => resolve(items.map((label, value) => ({ label, value, leaf: node.level === 1 }))), 250)
  },
}
</script>

<template>
  <ZCascaderPanel v-model="value" :props="props" aria-label="团队与成员" />
</template>
