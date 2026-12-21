<script setup lang="ts">
import type { ColProps, ColSizeObject } from './types'
import { computed, inject } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { rowGutterKey } from '../row/context'

const props = withDefaults(defineProps<ColProps>(), {
  tag: 'div',
  span: 24,
  offset: 0,
  pull: 0,
  push: 0,
})
defineSlots<{ default?: () => unknown }>()
const ns = useNamespace('col')
const gutter = inject(rowGutterKey, null)
const points = ['xs', 'sm', 'md', 'lg', 'xl'] as const
const active = computed(() => points.filter(point => props[point] != null))

function dimensions(key: string, { span = 24, offset = 0, push = 0, pull = 0 }: ColSizeObject) {
  return {
    [`--${key}-width`]: `${span / 24 * 100}%`,
    [`--${key}-offset`]: `${offset / 24 * 100}%`,
    [`--${key}-shift`]: `${(push - pull) / 24 * 100}%`,
    [`--${key}-display`]: span === 0
      ? 'none'
      : 'block',
  }
}

const style = computed(() => {
  const { span, offset, push, pull } = props
  const base = { span, offset, push, pull }
  let current: ColSizeObject = base
  const vars = dimensions('col', base)
  // xs 只在窄屏内生效，sm 及以上按最小宽度逐级继承。
  for (const point of active.value) {
    const size = props[point]
    const next = {
      ...current,
      ...typeof size === 'number'
        ? { span: size }
        : size,
    }
    Object.assign(vars, dimensions(`col-${point}`, next))
    if (point !== 'xs')
      current = next
  }
  if (gutter?.value)
    vars.paddingInline = `${gutter.value / 2}px`
  return vars
})
</script>

<template>
  <component :is="tag" :class="[ns.b(), ns.m(String(span)), active.map(ns.m)]" :style="style">
    <slot />
  </component>
</template>
