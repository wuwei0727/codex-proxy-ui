<script setup lang="ts">
import type { Reaction } from './utils/reactions'
import { usePreferredReducedMotion } from '@vueuse/core'
import { onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { brand, createTrack, reactions, rest } from './utils/reactions'

const props = withDefaults(defineProps<{
  as?: keyof HTMLElementTagNameMap
  variant?: 'random' | 'brand'
}>(), {
  as: 'span',
  variant: 'random',
})

const ns = useNamespace('motion-icon')
const preferredMotion = usePreferredReducedMotion()
const icon = useTemplateRef<HTMLElement>('icon')
const glyph = useTemplateRef<HTMLElement>('glyph')
let previousIndex = -1
let active: Reaction | undefined
let frame: number | undefined
let iconPose = rest
let glyphPose = rest

function nextReaction() {
  if (props.variant === 'brand')
    return brand
  const count = previousIndex < 0
    ? reactions.length
    : reactions.length - 1
  previousIndex = (previousIndex + 1 + Math.floor(Math.random() * count)) % reactions.length
  return reactions[previousIndex]!
}

function transform({ x, y, rotation, scale }: typeof rest) {
  return `translate(${x}px, ${y}px) rotate(${rotation}deg) scale(${scale})`
}

function resetMotion() {
  if (frame !== undefined)
    cancelAnimationFrame(frame)
  frame = undefined
  active = undefined
  iconPose = glyphPose = rest
  for (const target of [icon.value, glyph.value]) {
    if (target) {
      target.style.transform = ''
      target.style.willChange = ''
    }
  }
}

function play(phase: 'enter' | 'leave') {
  const root = icon.value
  const inner = glyph.value
  if (preferredMotion.value === 'reduce' || !root || !inner)
    return
  if (phase === 'enter')
    active = nextReaction()
  if (!active)
    return

  // 快速移出或重新进入时，从上一帧的实际位置继续。
  if (frame !== undefined)
    cancelAnimationFrame(frame)
  const trackIcon = createTrack(active[phase].root, iconPose)
  const trackGlyph = createTrack(active[phase].glyph, glyphPose)
  const start = performance.now()
  root.style.willChange = inner.style.willChange = 'transform'
  const tick = (time: number) => {
    const elapsed = Math.max(0, time - start)
    const outerFrame = trackIcon(elapsed)
    const innerFrame = trackGlyph(elapsed)
    iconPose = outerFrame.pose
    glyphPose = innerFrame.pose
    root.style.transform = transform(iconPose)
    inner.style.transform = transform(glyphPose)
    if (!outerFrame.done || !innerFrame.done) {
      frame = requestAnimationFrame(tick)
      return
    }
    frame = undefined
    root.style.willChange = inner.style.willChange = ''
    if (phase === 'leave')
      resetMotion()
  }
  frame = requestAnimationFrame(tick)
}

watch([
  preferredMotion,
  () => props.as,
  () => props.variant,
], resetMotion)
onBeforeUnmount(resetMotion)
</script>

<template>
  <component
    :is="props.as"
    ref="icon"
    :class="[ns.b(), ns.m(variant)]"
    @pointerenter="play('enter')"
    @pointerleave="play('leave')"
  >
    <span ref="glyph" class="inline-flex items-center justify-center" :class="ns.e('glyph')">
      <slot />
    </span>
  </component>
</template>
