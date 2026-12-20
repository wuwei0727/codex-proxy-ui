<script setup lang="ts">
import type { ButtonInstance } from '../../button'
import type { TourBtnProps, TourStepProps } from '../types'
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../../locale/context'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { Button } from '../../button'

const props = defineProps<{ step: TourStepProps, current: number, total: number, primary: boolean }>()
const emit = defineEmits<{ advance: [direction: -1 | 1] }>()
defineSlots<{ default?: () => unknown }>()
const ns = useNamespace('tour')
const locale = useLocale()
const last = computed(() => props.current === props.total - 1)
const next = useTemplateRef<ButtonInstance>('next')
const motion = usePreferredReducedMotion()

watch([
  () => props.current,
  motion,
], async (_, __, onCleanup) => {
  const element = next.value?.element
  if (!element || motion.value === 'reduce' || !element.animate)
    return
  const width = element.offsetWidth
  await nextTick()
  if (!element.isConnected || width === element.offsetWidth)
    return
  const animation = element.animate([
    { width: `${width}px` },
    { width: `${element.offsetWidth}px` },
  ], {
    duration: 200,
    easing: 'cubic-bezier(0.2, 0, 0, 1)',
  })
  onCleanup(() => animation.cancel())
})

function buttonAttrs(button?: TourBtnProps) {
  const { children: _children, onClick: _click, ...attrs } = button ?? {}
  return attrs
}
function PreviousLabel() {
  return props.step.prevButtonProps?.children ?? locale.value.tour.previous
}
function NextLabel() {
  return props.step.nextButtonProps?.children ?? (last.value ? locale.value.tour.finish : locale.value.tour.next)
}
</script>

<template>
  <footer :class="ns.e('footer')" class="mt-4 flex flex-wrap items-center justify-between gap-3">
    <div :class="ns.e('indicators')" class="flex min-w-0 flex-wrap items-center gap-1.5">
      <slot>
        <span
          v-for="n in total" :key="n" aria-hidden="true" class="h-1.5 rounded-full transition-[width,opacity] duration-z-base ease-z-enter motion-reduce:transition-none"
          :class="[ns.e('indicator'), ns.is('active', n === current + 1), n === current + 1 ? 'w-4' : 'w-1.5 opacity-30', primary ? 'bg-current' : 'bg-z-primary']"
        />
      </slot>
    </div>
    <div
      class="ms-auto flex flex-wrap items-center gap-2"
      :class="[ns.e('actions'), { '[--z-button-secondary-bg:var(--z-color-bg-elevated)] [--z-button-secondary-hover-bg:var(--z-color-bg-container)] [--z-button-secondary-active-bg:var(--z-color-bg-layout)]': primary }]"
    >
      <Button v-if="current > 0" :class="ns.e('prev')" size="small" :type="primary ? 'primary' : 'default'" v-bind="buttonAttrs(step.prevButtonProps)" @click="emit('advance', -1)">
        <PreviousLabel />
      </Button>
      <Button ref="next" :class="ns.e('next')" size="small" class="overflow-clip whitespace-nowrap" :type="primary ? 'default' : 'primary'" v-bind="buttonAttrs(step.nextButtonProps)" @click="emit('advance', 1)">
        <NextLabel />
      </Button>
    </div>
  </footer>
</template>
