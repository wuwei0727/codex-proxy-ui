<script setup lang="ts">
import type { VNode } from 'vue'
import type { SpaceProps } from './types'
import { cloneVNode, computed, h, isVNode } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { flattenSlotNodes } from '../../shared/utils/slotNodes'

const props = withDefaults(defineProps<SpaceProps>(), {
  direction: 'horizontal',
  size: 'small',
  fillRatio: 100,
})
const slots = defineSlots<{ default?: () => VNode[] }>()
const ns = useNamespace('space')
const layout = computed(() => {
  const { size, direction, fill, wrap, alignment } = props
  const horizontal = direction === 'horizontal'
  const gap = typeof size === 'string'
    ? { small: 8, default: 12, large: 16 }[size || 'small']
    : size
  const [x, y] = Array.isArray(gap)
    ? gap
    : [
        horizontal ? gap : 0,
        !horizontal || fill || wrap
          ? gap
          : 0,
      ]
  return {
    alignItems: alignment ?? 'center',
    columnGap: `${x}px`,
    rowGap: `${y}px`,
    flexWrap: fill || wrap
      ? 'wrap'
      : undefined,
  } as const
})

function Items() {
  const nodes = flattenSlotNodes(slots.default?.() ?? [])
  const itemStyle = props.fill
    ? { flexGrow: 1, minWidth: `${props.fillRatio}%` }
    : undefined
  const parts: VNode[] = []
  nodes.forEach((node, index) => {
    const key = node.key ?? `item-${index}`
    if (index && props.spacer !== undefined) {
      const spacer = isVNode(props.spacer)
        ? cloneVNode(props.spacer)
        : String(props.spacer)
      parts.push(h('span', {
        key: `spacer-${index}`,
        class: ns.e('spacer'),
        style: [itemStyle, props.direction === 'vertical' && { width: '100%' }],
      }, [spacer]))
    }
    parts.push(h('div', {
      key,
      class: [
        props.prefixCls
          ? `${props.prefixCls}__item`
          : ns.e('item'),
        'flex min-w-0 items-center',
      ],
      style: itemStyle,
    }, [node]))
  })
  return parts
}
</script>

<template>
  <div class="inline-flex max-w-full align-top empty:hidden" :class="[ns.b(), ns.m(direction), { 'flex-col': direction === 'vertical' }]" :style="layout">
    <Items />
  </div>
</template>
