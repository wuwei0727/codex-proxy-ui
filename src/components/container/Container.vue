<script setup lang="ts">
import type { ContainerProps } from './types'
import { h } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { flattenSlotNodes } from '../../shared/utils/slotNodes'
import Footer from './components/Footer.vue'
import Header from './components/Header.vue'

const props = defineProps<ContainerProps>()
const slots = defineSlots<{ default?: () => import('vue').VNode[] }>()
const ns = useNamespace('container')

function Layout() {
  const children = slots.default?.() ?? []
  const vertical = props.direction
    ? props.direction === 'vertical'
    : flattenSlotNodes(children).some(node => node.type === Header || node.type === Footer)
  return h('section', {
    class: [
      ns.b(),
      ns.is('vertical', vertical),
    ],
  }, children)
}
</script>

<template>
  <Layout />
</template>
