<script setup lang="ts">
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from '@lucide/vue'
import { shallowRef } from 'vue'
import { useLocale } from '../../locale/context'
import Button from '../button/Button.vue'
import IconButton from '../icon-button/IconButton.vue'

withDefaults(defineProps<{
  type?: 'primary' | 'success' | 'info' | 'warning' | 'error'
  title?: string
  description?: string
  closable?: boolean
  closeText?: string
  showIcon?: boolean
  center?: boolean
}>(), { type: 'info', closable: true })
const emit = defineEmits<{ close: [event: MouseEvent] }>()
defineSlots<{
  title?: () => unknown
  default?: () => unknown
  icon?: () => unknown
  action?: () => unknown
}>()
const icons = { primary: Info, success: CheckCircle2, warning: AlertTriangle, error: AlertCircle, info: Info }
const tones = {
  primary: 'bg-z-primary-container text-z-primary-on-container',
  success: 'bg-z-success-container text-z-success-on-container',
  info: 'bg-z-info-container text-z-info-on-container',
  warning: 'bg-z-warning-container text-z-warning-on-container',
  error: 'bg-z-error-container text-z-error-on-container',
}
const locale = useLocale()
const visible = shallowRef(true)
function close(event: MouseEvent) {
  visible.value = false
  emit('close', event)
}
</script>

<template>
  <div v-if="visible" role="alert" class="flex min-w-0 items-center gap-2.5 rounded-z px-3.5 py-3 text-z-sm" :class="tones[type]">
    <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2.5" :class="{ 'justify-center': center }">
      <div class="flex min-w-0 items-start gap-2" :class="{ 'flex-1': !center }">
        <span v-if="showIcon" class="mt-0.5 shrink-0" aria-hidden="true">
          <slot name="icon">
            <component :is="icons[type]" :size="16" />
          </slot>
        </span>
        <div class="grid min-w-0 gap-1 leading-5 wrap-anywhere">
          <div v-if="title || $slots.title" class="font-bold">
            <slot name="title">
              {{ title }}
            </slot>
          </div>
          <div v-if="description || $slots.default">
            <slot>{{ description }}</slot>
          </div>
        </div>
      </div>
      <slot name="action" />
    </div>
    <template v-if="closable">
      <Button v-if="closeText" size="small" variant="link" @click="close">
        {{ closeText }}
      </Button>
      <IconButton v-else size="small" :aria-label="locale.common.close" :icon="X" @click="close" />
    </template>
  </div>
</template>
