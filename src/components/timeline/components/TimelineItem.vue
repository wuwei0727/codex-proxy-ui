<script setup lang="ts">
import type { TimelineItemProps } from '../types'
import { computed, inject } from 'vue'
import { statusSurface } from '../../../shared/styles/status'
import { timelineKey } from '../context'

const props = withDefaults(defineProps<TimelineItemProps>(), {
  timestamp: '',
  placement: 'bottom',
  type: '',
  color: '',
  size: 'normal',
})
defineSlots<{ default?: () => unknown, dot?: () => unknown }>()
const timeline = inject(timelineKey)
if (!timeline)
  throw new Error('ZTimelineItem requires ZTimeline')

const columns = {
  'start': 'grid-cols-[2rem_minmax(0,1fr)]',
  'end': 'grid-cols-[minmax(0,1fr)_2rem]',
  'alternate': 'grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)]',
  'alternate-reverse': 'grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)]',
}
const content = {
  'start': 'col-start-2',
  'end': 'col-start-1 text-end',
  'alternate': 'group-odd/item:col-start-3 group-even/item:col-start-1 group-even/item:text-end',
  'alternate-reverse': 'group-odd/item:col-start-1 group-odd/item:text-end group-even/item:col-start-3',
}
const colors = {
  '': 'text-z-text-tertiary',
  'primary': 'text-z-primary',
  'success': 'text-z-success',
  'warning': 'text-z-warning',
  'danger': 'text-z-error',
  'info': 'text-z-info',
}
const showTime = computed(() => !props.hideTimestamp && Boolean(props.timestamp))
</script>

<template>
  <li class="group/item grid min-w-0 gap-x-2" :class="columns[timeline.mode]">
    <div
      class="row-start-1 flex flex-col items-center"
      :class="timeline.mode === 'start' ? 'col-start-1' : 'col-start-2'"
    >
      <span class="border-l-2 border-z-split group-first/item:invisible" :class="center && 'flex-1'" />
      <div class="grid place-items-center" :class="icon || $slots.dot ? 'min-h-9' : 'min-h-5'">
        <slot name="dot">
          <span
            aria-hidden="true"
            class="grid place-items-center"
            :class="[
              icon ? ['rounded-z', size === 'large' ? 'size-7' : 'size-6'] : ['rounded-full', size === 'large' ? 'size-3.5' : 'size-2.5'],
              hollow ? [colors[type], 'inset-ring-2 inset-ring-current'] : icon ? statusSurface[type || 'default'] : [colors[type], 'bg-current'],
            ]"
            :style="color ? (hollow ? { color } : { backgroundColor: color }) : undefined"
          >
            <component :is="icon" v-if="icon" :size="size === 'large' ? 16 : 14" :class="color && !hollow && 'text-z-text-light-solid'" />
          </span>
        </slot>
      </div>
      <span class="flex-1 border-l-2 border-z-split group-last/item:invisible" />
      <span class="h-5 border-l-2 border-z-split group-last/item:hidden" />
    </div>
    <div
      class="row-start-1 flex min-w-0 flex-col pb-5 text-z leading-5 text-z-text wrap-anywhere group-last/item:pb-0"
      :class="[content[timeline.mode], !center && (icon || $slots.dot) && 'pt-2']"
    >
      <div v-if="showTime && placement === 'top'" class="text-z-sm tabular-nums text-z-text-tertiary">
        {{ timestamp }}
      </div>
      <div>
        <slot />
      </div>
      <div v-if="showTime && placement === 'bottom'" class="text-z-sm tabular-nums text-z-text-tertiary">
        {{ timestamp }}
      </div>
    </div>
  </li>
</template>
