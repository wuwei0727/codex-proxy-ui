<script setup lang="ts">
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from '@lucide/vue'
import { shallowRef } from 'vue'
import { useLocale } from '../../locale/context'
import { useNamespace } from '../../shared/composables/useNamespace'
import { statusSurface } from '../../shared/styles/status'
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
const ns = useNamespace('alert')
const icons = {
  primary: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info,
}
const locale = useLocale()
const visible = shallowRef(true)
function close(event: MouseEvent) {
  visible.value = false
  emit('close', event)
}
</script>

<template>
  <div
    v-if="visible" role="alert" class="flex min-w-0 items-center gap-2.5 rounded-z px-3.5 py-3 text-z-sm"
    :class="[ns.b(), ns.m(type), ns.is('center', center), ns.is('closable', closable), statusSurface[type === 'error' ? 'danger' : type]]"
  >
    <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2.5" :class="{ 'justify-center': center }">
      <div class="flex min-w-0 items-start gap-2" :class="{ 'flex-1': !center }">
        <span v-if="showIcon" class="mt-0.5 shrink-0" :class="ns.e('icon')" aria-hidden="true">
          <slot name="icon">
            <component :is="icons[type]" :size="16" />
          </slot>
        </span>
        <div class="grid min-w-0 gap-1 leading-5 wrap-anywhere" :class="ns.e('content')">
          <div v-if="title || $slots.title" class="font-bold" :class="ns.e('title')">
            <slot name="title">
              {{ title }}
            </slot>
          </div>
          <div v-if="description || $slots.default" :class="ns.e('description')">
            <slot>{{ description }}</slot>
          </div>
        </div>
      </div>
      <slot name="action" />
    </div>
    <template v-if="closable">
      <Button v-if="closeText" size="small" link :class="ns.e('close')" @click="close">
        {{ closeText }}
      </Button>
      <IconButton v-else text size="small" :class="ns.e('close')" :aria-label="locale.common.close" :icon="X" @click="close" />
    </template>
  </div>
</template>
