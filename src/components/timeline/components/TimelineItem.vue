<script setup lang="ts">
import type { TimelineItemProps } from '../types'
import { computed, inject } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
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
const ns = useNamespace('timeline-item')
const timeline = inject(timelineKey)
if (!timeline)
  throw new Error('TimelineItem requires Timeline')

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
  <li
    :class="[ns.b(), ns.m(size), ns.m(type), ns.is('hollow', hollow), ns.is('center', center), columns[timeline.mode]]"
    class="group/item"
  >
    <div
      :class="[ns.e('axis'), timeline.mode === 'start' ? 'col-start-1' : 'col-start-2']"
    >
      <span :class="[ns.e('line'), center && 'flex-1']" class="group-first/item:invisible" />
      <div :class="[ns.e('dot'), icon || $slots.dot ? 'min-h-9' : 'min-h-5']">
        <slot name="dot">
          <span
            aria-hidden="true"
            :class="[
              ns.e('node'),
              icon ? ['rounded-z', size === 'large' ? 'size-7' : 'size-6'] : ['rounded-full', size === 'large' ? 'size-3.5' : 'size-2.5'],
              hollow ? [colors[type], 'inset-ring-2 inset-ring-current'] : icon ? statusSurface[type || 'default'] : [colors[type], 'bg-current'],
            ]"
            :style="color ? (hollow ? { color } : { backgroundColor: color }) : undefined"
          >
            <component :is="icon" v-if="icon" :size="size === 'large' ? 16 : 14" :class="color && !hollow && 'text-z-text-light-solid'" />
          </span>
        </slot>
      </div>
      <span :class="ns.e('line')" class="flex-1 group-last/item:invisible" />
      <span :class="ns.e('line')" class="h-5 group-last/item:hidden" />
    </div>
    <div
      :class="[ns.e('wrapper'), content[timeline.mode], !center && (icon || $slots.dot) && 'pt-2']"
    >
      <div v-if="showTime && placement === 'top'" :class="ns.e('timestamp')">
        {{ timestamp }}
      </div>
      <div :class="ns.e('content')">
        <slot />
      </div>
      <div v-if="showTime && placement === 'bottom'" :class="ns.e('timestamp')">
        {{ timestamp }}
      </div>
    </div>
  </li>
</template>
