<script setup lang="ts">
import type { ProgressProps } from './types'
import { clamp } from 'es-toolkit'
import { computed } from 'vue'

const props = withDefaults(defineProps<ProgressProps>(), {
  strokeWidth: 6,
  strokeLinecap: 'round',
  showText: true,
})
defineSlots<{ default?: (props: { percentage: number }) => unknown }>()

const percent = computed(() => Number.isFinite(props.percentage) ? clamp(props.percentage, 0, 100) : 0)
const text = computed(() => props.format?.(percent.value) ?? `${percent.value}%`)
const rounded = computed(() => props.strokeLinecap !== 'butt' && props.strokeLinecap !== 'square')
const stops = computed(() => Array.isArray(props.color) ? [...props.color].sort((a, b) => a.percentage - b.percentage) : [])
const fill = computed(() => {
  if (typeof props.color === 'function')
    return props.color(percent.value)
  if (typeof props.color === 'string')
    return props.color
  return (stops.value.find(stop => percent.value <= stop.percentage) ?? stops.value.at(-1))?.color
})
const tones = { success: 'bg-z-success', warning: 'bg-z-warning', exception: 'bg-z-error' }
</script>

<template>
  <div
    class="flex min-w-0 items-center text-z-xs tabular-nums text-z-text-secondary"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="percent"
    :aria-valuetext="showText && format ? text : undefined"
  >
    <div class="relative min-w-0 flex-1 overflow-hidden bg-z-progress-remaining" :class="{ 'rounded-full': rounded }" :style="{ height: `${strokeWidth}px` }">
      <div
        class="@container h-full transition-[width,background-color] duration-z-fast ease-linear motion-reduce:transition-none"
        :class="[status ? tones[status] : 'bg-z-primary', { 'rounded-full': rounded, 'z-progress-striped': striped, 'z-progress-flow': striped && stripedFlow }]"
        :style="{ width: `${percent}%`, backgroundColor: fill }"
      >
        <span v-if="showText && textInside" class="flex h-full min-w-max items-center justify-end px-2 whitespace-nowrap text-z-text-light-solid @max-[calc(5ch+1rem)]:relative @max-[calc(5ch+1rem)]:inset-s-full @max-[calc(5ch+1rem)]:text-z-text">
          <slot :percentage="percent">
            {{ text }}
          </slot>
        </span>
      </div>
    </div>
    <span v-if="showText && !textInside" class="ps-2">
      <slot :percentage="percent">
        {{ text }}
      </slot>
    </span>
  </div>
</template>

<style scoped>
.z-progress-striped {
  background-image: repeating-linear-gradient(
    45deg,
    transparent 0 4px,
    color-mix(in srgb, var(--z-color-white) 25%, transparent) 4px 8px
  );
  background-size: 24px 24px;
}

@media (prefers-reduced-motion: no-preference) {
  .z-progress-flow {
    animation: z-progress-stripes 1s linear infinite;
  }
}

@keyframes z-progress-stripes {
  to {
    background-position: 24px 0;
  }
}
</style>
