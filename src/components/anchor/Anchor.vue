<script setup lang="ts">
import type { AnchorProps } from './types'
import { useEventListener, usePreferredReducedMotion, useResizeObserver } from '@vueuse/core'
import { onMounted, onScopeDispose, provide, shallowReactive, shallowRef, watch } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { useScrollTarget } from '../../shared/composables/useScrollTarget'
import { anchorKey } from './context'

const props = withDefaults(defineProps<AnchorProps>(), {
  offset: 0,
  bound: 15,
  duration: 300,
  marker: true,
  type: 'default',
  direction: 'vertical',
})
const emit = defineEmits<{ change: [href: string], click: [event: MouseEvent, href?: string] }>()
defineSlots<{ default?: () => unknown }>()
const ns = useNamespace('anchor')
const { target, element } = useScrollTarget(() => props.container)
const motion = usePreferredReducedMotion()
const current = shallowRef('')
const links = shallowReactive(new Map<symbol, string>())
let frame: number | undefined

function setCurrent(href: string) {
  if (current.value !== href) {
    current.value = href
    emit('change', href)
  }
}

function resolve(href: string) {
  const section = href.startsWith('#')
    ? document.getElementById(href.slice(1))
    : null
  return section && element.value?.contains(section)
    ? section
    : null
}

function containerTop(container: HTMLElement) {
  return target.value === window
    ? 0
    : container.getBoundingClientRect().top + container.clientTop
}

function update() {
  const container = element.value
  if (!container || frame !== undefined)
    return
  const atTop = container.scrollTop === 0
  if (atTop && !props.selectScrollTop)
    return setCurrent('')

  // 按正文位置定位，链接的声明顺序和嵌套层级可以与正文不同。
  const limit = containerTop(container) + props.bound + props.offset
  let closest = atTop
    ? Infinity
    : -Infinity
  let active = ''
  for (const href of links.values()) {
    const top = resolve(href)?.getBoundingClientRect().top
    if (top !== undefined && (atTop
      ? top < closest
      : top <= limit && top > closest)) {
      closest = top
      active = href
    }
  }
  setCurrent(active)
}

function cancel() {
  if (frame !== undefined) {
    cancelAnimationFrame(frame)
    frame = undefined
  }
}

function scrollTo(href?: string) {
  const container = element.value
  const section = href && resolve(href)
  if (!container || !section)
    return

  cancel()
  setCurrent(href)
  const start = container.scrollTop
  const distance = section.getBoundingClientRect().top - containerTop(container) - props.offset
  const end = Math.max(0, Math.min(start + distance, container.scrollHeight - container.clientHeight))
  const duration = motion.value === 'reduce'
    ? 0
    : props.duration
  const started = performance.now()
  const move = (now: number) => {
    const progress = duration > 0
      ? Math.min(1, (now - started) / duration)
      : 1
    const top = end + (start - end) * (1 - progress) ** 3
    container.scrollTo({ top, behavior: 'instant' })
    // 忽略程序滚动产生的最后一次 scroll，避免短章节在容器末尾被误切换。
    frame = requestAnimationFrame(progress < 1
      ? move
      : cancel)
  }
  move(started)
}

function register(href: string) {
  const key = Symbol(href)
  links.set(key, href)
  return () => links.delete(key)
}

provide(anchorKey, {
  props,
  current,
  register,
  click(event, href) {
    emit('click', event, href)
    scrollTo(href)
  },
})
watch(target, cancel)
watch([
  links,
  target,
  () => props.offset,
  () => props.bound,
  () => props.selectScrollTop,
], update, { flush: 'post' })
useEventListener(target, 'scroll', update, { passive: true })
useEventListener(target, ['wheel', 'touchstart'], cancel, { passive: true })
useResizeObserver(element, update)
onMounted(() => {
  const hash = window.location.hash
  if (hash && Array.from(links.values()).includes(hash))
    scrollTo(hash)
})
onScopeDispose(cancel)
defineExpose({ scrollTo })
</script>

<template>
  <nav :class="[ns.b(), ns.m(direction), ns.m(type), ns.is('marker', marker)]">
    <slot />
  </nav>
</template>
