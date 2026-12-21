<script setup lang="ts">
import type { TourStepProps } from '../types'
import { X } from '@lucide/vue'
import { computed, inject, onBeforeUnmount } from 'vue'
import { useLocale } from '../../../locale/context'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { IconButton } from '../../icon-button'
import { tourKey } from '../context'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TourStepProps>(), {
  showArrow: undefined,
  showClose: undefined,
  mask: undefined,
  scrollIntoViewOptions: undefined,
})
const emit = defineEmits<{ close: [] }>()
defineSlots<{ header?: () => unknown, default?: () => unknown }>()
const ns = useNamespace('tour-step')
const tour = inject(tourKey)!
const locale = useLocale()
const primary = computed(() => (props.type ?? tour.props.type) === 'primary')
onBeforeUnmount(tour.register(props, () => emit('close')))
</script>

<template>
  <header :class="ns.e('header')">
    <div :id="tour.titleId" :class="ns.e('title')">
      <slot name="header">
        {{ title }}
      </slot>
    </div>
    <IconButton
      v-if="showClose ?? tour.props.showClose" text size="small" :class="[ns.e('close'), { 'text-current! hover:bg-current/10!': primary }]"
      :icon="closeIcon ?? tour.props.closeIcon ?? X" :aria-label="locale.common.close" @click="tour.close"
    />
  </header>
  <div :id="tour.descriptionId" :class="[ns.e('description'), { 'text-z-text-secondary': !primary }]">
    <slot>{{ description }}</slot>
  </div>
</template>
