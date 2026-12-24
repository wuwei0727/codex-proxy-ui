<script setup lang="ts">
import type { Panel } from './context'
import type { SplitterEmits, SplitterProps } from './types'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from '@lucide/vue'
import { useElementSize, useEventListener } from '@vueuse/core'
import { clamp } from 'es-toolkit'
import { computed, nextTick, onBeforeUnmount, onUpdated, provide, shallowReactive, shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useNamespace } from '../../shared/composables/useNamespace'
import IconButton from '../icon-button/IconButton.vue'
import { splitterKey } from './context'
import { distribute, range } from './utils/sizes'

const props = withDefaults(defineProps<SplitterProps>(), { layout: 'horizontal' })
const emit = defineEmits<SplitterEmits>()
defineSlots<{ default?: () => unknown }>()
const ns = useNamespace('splitter')
const locale = useLocale()
const root = useTemplateRef('root')
const { width, height } = useElementSize(root)
const vertical = computed(() => props.layout === 'vertical')
const length = computed(() => vertical.value ? height.value : width.value)
const panels = shallowRef<Panel[]>([])
const manual = shallowReactive(new Map<Panel, number>())
const previous = new WeakMap<Panel, number>()
const drag = shallowRef<{ index: number, id: number, origin: number, initial: number, pending: number }>()
const sizes = computed(() => distribute(panels.value.map(panel => ({
  ...panel.props,
  size: manual.get(panel) ?? panel.props.size,
})), length.value))

provide(splitterKey, {
  register(panel) {
    panels.value = [...panels.value, panel]
    watch(() => panel.props.size, (size) => {
      if (size === manual.get(panel))
        return
      manual.delete(panel)
      releaseAutoSizes()
    })
    onBeforeUnmount(() => {
      panels.value = panels.value.filter(p => p !== panel)
      manual.delete(panel)
    })
    return computed(() => length.value
      ? sizes.value[panels.value.indexOf(panel)]
      : undefined)
  },
})
onUpdated(() => {
  const elements = Array.from(root.value?.children ?? [])
  const order = [...panels.value].sort((a, b) => elements.indexOf(a.element.value!) - elements.indexOf(b.element.value!))
  if (order.some((p, i) => panels.value[i] !== p))
    panels.value = order
})
watch([panels, length, vertical], () => {
  drag.value = undefined
  if (panels.value.some(panel => panel.props.size != null))
    releaseAutoSizes()
})

// 外部调整绑定值或容器尺寸后，自动面板重新分配余量，已收起的面板继续保持关闭。
function releaseAutoSizes() {
  for (const [panel, size] of manual) {
    if (panel.props.size == null && size > 0)
      manual.delete(panel)
  }
}

const bars = computed(() => {
  let offset = 0
  return panels.value.slice(0, -1).map((panel, index) => {
    const next = panels.value[index + 1]!
    const a = sizes.value[index]!
    const b = sizes.value[index + 1]!
    offset += a
    const limits = range(panel.props, next.props, length.value, a + b)
    const resizable = panel.props.resizable && next.props.resizable && limits.max > limits.min && (a > 0 || !panel.props.min) && (b > 0 || !next.props.min)
    return {
      panel,
      next,
      a,
      b,
      offset,
      index,
      limits,
      resizable,
      start: a > 0 && (panel.props.collapsible || (b === 0 && next.props.collapsible)),
      end: b > 0 && (next.props.collapsible || (a === 0 && panel.props.collapsible)),
    }
  })
})
type Bar = typeof bars.value[number]

function resize(bar: Bar, first: number) {
  const second = bar.a + bar.b - first
  manual.set(bar.panel, first)
  manual.set(bar.next, second)
  bar.panel.resize(first)
  bar.next.resize(second)
}
function collapse(bar: Bar, side: 'start' | 'end') {
  const { a, b, panel, next, index, limits } = bar
  const pair = a + b
  if (a === 0 || b === 0) {
    const restore = a === 0
      ? previous.get(panel)
      : pair - (previous.get(next) ?? pair / 2)
    resize(bar, clamp(restore ?? pair / 2, limits.min, limits.max))
  }
  else {
    previous.set(panel, a)
    previous.set(next, b)
    resize(bar, side === 'start'
      ? 0
      : pair)
  }
  emit('collapse', index, side, [...sizes.value])
}
function start(bar: Bar, event: PointerEvent) {
  if (!bar.resizable || event.button !== 0 || drag.value)
    return
  event.preventDefault()
  const element = event.currentTarget as HTMLElement
  element.setPointerCapture(event.pointerId)
  drag.value = {
    index: bar.index,
    id: event.pointerId,
    origin: vertical.value ? event.clientY : event.clientX,
    initial: bar.a,
    pending: bar.a,
  }
  emit('resizeStart', bar.index, [...sizes.value])
}
function move(event: PointerEvent) {
  const state = drag.value
  if (!state || state.id !== event.pointerId)
    return
  const bar = bars.value[state.index]!
  const delta = (vertical.value ? event.clientY : event.clientX) - state.origin
  const pending = clamp(state.initial + delta, bar.limits.min, bar.limits.max)
  drag.value = { ...state, pending }
  if (!props.lazy) {
    resize(bar, pending)
    emit('resize', bar.index, [...sizes.value])
  }
}
async function end(event: PointerEvent) {
  const state = drag.value
  if (!state || state.id !== event.pointerId)
    return
  drag.value = undefined
  if (props.lazy && event.type !== 'pointercancel')
    resize(bars.value[state.index]!, state.pending)
  await nextTick()
  emit('resizeEnd', state.index, [...sizes.value])
}

function keydown(bar: Bar, event: KeyboardEvent) {
  if (!bar.resizable)
    return
  const keys = vertical.value
    ? ['ArrowUp', 'ArrowDown']
    : ['ArrowLeft', 'ArrowRight']
  const { min, max } = bar.limits
  const target = event.key === 'Home'
    ? min
    : event.key === 'End'
      ? max
      : event.key === keys[0]
        ? bar.a - 10
        : event.key === keys[1]
          ? bar.a + 10
          : undefined
  if (target == null)
    return
  event.preventDefault()
  emit('resizeStart', bar.index, [...sizes.value])
  resize(bar, clamp(target, min, max))
  emit('resize', bar.index, [...sizes.value])
  emit('resizeEnd', bar.index, [...sizes.value])
}
useEventListener(root, 'keydown', (event) => {
  if (!(event.target instanceof HTMLElement) || event.target.parentElement?.parentElement !== root.value)
    return
  const bar = bars.value[Number(event.target.dataset.splitIndex)]
  if (bar)
    keydown(bar, event)
})
function position(bar: Bar) {
  const preview = props.lazy && drag.value?.index === bar.index
    ? drag.value.pending - bar.a
    : 0
  const offset = bar.offset + preview
  const inset = bar.a === 0 || bar.b === 0
    ? clamp(offset, 12, Math.max(12, length.value - 12))
    : offset
  return { [vertical.value ? 'top' : 'left']: `${inset}px` }
}
</script>

<template>
  <div ref="root" :class="[ns.b(), ns.m(layout), ns.is('dragging', !!drag)]">
    <slot />
    <div v-for="bar in bars" :key="bar.index" :class="[ns.e('bar'), ns.is('active', drag?.index === bar.index), ns.is('preview', lazy && drag?.index === bar.index)]" :style="position(bar)">
      <div
        :class="[ns.e('handle'), ns.is('disabled', !bar.resizable)]"
        role="separator"
        :tabindex="bar.resizable ? 0 : undefined"
        :aria-disabled="!bar.resizable"
        :aria-orientation="vertical ? 'horizontal' : 'vertical'"
        :aria-label="locale.splitter.resize"
        :aria-valuemin="Math.round(bar.limits.min)"
        :aria-valuemax="Math.round(bar.limits.max)"
        :aria-valuenow="Math.round(bar.a)"
        :data-split-index="bar.index"
        @pointerdown="start(bar, $event)"
        @pointermove="move"
        @pointerup="end"
        @pointercancel="end"
        @lostpointercapture="end"
      />
      <IconButton
        v-if="bar.start"
        size="small"
        plain
        :aria-label="bar.b === 0 ? locale.splitter.restore : locale.splitter.start"
        :class="ns.e('collapse')"
        @click="collapse(bar, 'start')"
      >
        <component :is="bar.panel.slots['start-collapsible'] ?? (vertical ? ChevronUp : ChevronLeft)" :size="12" />
      </IconButton>
      <IconButton
        v-if="bar.end"
        size="small"
        plain
        :aria-label="bar.a === 0 ? locale.splitter.restore : locale.splitter.end"
        :class="ns.e('collapse')"
        @click="collapse(bar, 'end')"
      >
        <component :is="bar.panel.slots['end-collapsible'] ?? (vertical ? ChevronDown : ChevronRight)" :size="12" />
      </IconButton>
    </div>
  </div>
</template>
