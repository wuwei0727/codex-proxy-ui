<script setup lang="ts">
import type { ProgressProps } from './types'
import { Check, TriangleAlert, X } from '@lucide/vue'
import { clamp } from 'es-toolkit'
import { computed } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'

const props = withDefaults(defineProps<ProgressProps>(), {
  type: 'line',
  width: 126,
  strokeWidth: 6,
  strokeLinecap: 'round',
  showText: true,
})
defineSlots<{ default?: (props: { percentage: number }) => unknown }>()

const ns = useNamespace('progress')
const percent = computed(() => Number.isFinite(props.percentage)
  ? clamp(props.percentage, 0, 100)
  : 0)
const text = computed(() => props.format?.(percent.value) ?? `${percent.value}%`)
const rounded = computed(() => props.strokeLinecap !== 'butt' && props.strokeLinecap !== 'square')
const stops = computed(() => Array.isArray(props.color)
  ? [...props.color].sort((a, b) => a.percentage - b.percentage)
  : [])
const fill = computed(() => {
  if (typeof props.color === 'function')
    return props.color(percent.value)
  if (typeof props.color === 'string')
    return props.color
  return (stops.value.find(stop => percent.value <= stop.percentage) ?? stops.value.at(-1))?.color
})
const tones = { success: 'bg-z-success', warning: 'bg-z-warning', exception: 'bg-z-error' }
const ringTones = { success: 'text-z-success', warning: 'text-z-warning', exception: 'text-z-error' }
const icons = { success: Check, warning: TriangleAlert, exception: X }
const diameter = computed(() => Number.isFinite(props.width) && props.width > 0
  ? props.width
  : 126)
const center = computed(() => diameter.value / 2)
const thickness = computed(() => clamp(props.strokeWidth, 0, center.value))
const radius = computed(() => center.value - thickness.value / 2)
// SVG 路径归一到 100。仪表盘从左下角开始，底部留出四分之一圆周。
const arc = computed(() => props.type === 'dashboard'
  ? 75
  : 100)
</script>

<template>
  <div
    class="min-w-0 items-center text-z-xs tabular-nums text-z-text-secondary"
    :class="[
      ns.b(), ns.m(type), ns.m(status), ns.is('text-inside', type === 'line' && showText && textInside),
      type === 'line' ? 'flex' : 'relative inline-grid shrink-0 place-items-center align-middle',
    ]"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="percent"
    :aria-valuetext="showText && format ? text : undefined"
  >
    <svg
      v-if="type !== 'line'"
      aria-hidden="true" fill="none" :width="diameter" :height="diameter"
      :viewBox="`0 0 ${diameter} ${diameter}`"
      :stroke-width="thickness" :stroke-linecap="strokeLinecap"
      :class="[ns.e('ring'), status ? ringTones[status] : 'text-z-primary']"
    >
      <g :transform="`rotate(${type === 'dashboard' ? 135 : -90} ${center} ${center})`" stroke-dasharray="100">
        <circle
          :cx="center" :cy="center" :r="radius" pathLength="100"
          class="stroke-z-progress-remaining" :class="ns.e('track')" :stroke-dashoffset="100 - arc"
        />
        <circle
          :cx="center" :cy="center" :r="radius" pathLength="100"
          :stroke="fill || 'currentColor'" :stroke-dashoffset="100 - arc * percent / 100" :opacity="percent ? 1 : 0"
          class="transition-[stroke-dashoffset,stroke,opacity] duration-z-fast ease-linear motion-reduce:transition-none"
          :class="ns.e('fill')"
        />
      </g>
    </svg>
    <div v-else class="relative min-w-0 flex-1 overflow-hidden bg-z-progress-remaining" :class="[ns.e('track'), { 'rounded-full': rounded }]" :style="{ height: `${strokeWidth}px` }">
      <div
        class="@container h-full transition-[width,background-color] duration-z-fast ease-linear motion-reduce:transition-none"
        :class="[
          ns.e('fill'), status ? tones[status] : 'bg-z-primary',
          { 'rounded-full': rounded, 'min-w-(--z-progress-min-width)': percent > 0, 'z-progress-striped': striped, 'z-progress-flow': striped && stripedFlow },
        ]"
        :style="{ width: `${percent}%`, backgroundColor: fill }"
      >
        <span
          v-if="showText && textInside" :class="ns.e('text')"
          class="flex h-full min-w-max items-center justify-end px-2 whitespace-nowrap text-z-text-light-solid @max-[calc(5ch+1rem)]:relative @max-[calc(5ch+1rem)]:inset-s-full @max-[calc(5ch+1rem)]:text-z-text"
        >
          <slot :percentage="percent">
            {{ text }}
          </slot>
        </span>
      </div>
    </div>
    <span v-if="showText && type !== 'line'" class="absolute inset-0 grid place-items-center font-emphasis" :class="ns.e('text')" :style="{ fontSize: `${diameter * 0.16}px` }">
      <slot :percentage="percent">
        <component :is="icons[status]" v-if="status && !format" aria-hidden="true" :class="[ns.e('icon'), ringTones[status]]" :size="diameter * 0.28" />
        <template v-else>
          {{ text }}
        </template>
      </slot>
    </span>
    <span v-else-if="showText && !textInside" class="ps-2" :class="ns.e('text')">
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
