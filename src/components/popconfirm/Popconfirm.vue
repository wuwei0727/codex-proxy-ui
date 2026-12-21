<script setup lang="ts">
import type { PopoverExpose } from '../popover/types'
import type { PopconfirmProps } from './types'
import { CircleHelp } from '@lucide/vue'
import { useTimeoutFn } from '@vueuse/core'
import { computed, nextTick, useTemplateRef } from 'vue'
import { useLocale } from '../../locale/context'
import { useNamespace } from '../../shared/composables/useNamespace'
import Button from '../button/Button.vue'
import Tooltip from '../tooltip/Tooltip.vue'

const {
  title,
  confirmButtonText,
  cancelButtonText,
  confirmButtonType = 'primary',
  cancelButtonType = 'default',
  icon = CircleHelp,
  iconColor = '#f90',
  hideIcon,
  width = 150,
  hideAfter = 200,
  trigger = 'click',
  effect = 'light',
  teleported = true,
  visible = null,
  showArrow = true,
  enterable = true,
  ...options
} = defineProps<PopconfirmProps>()
const emit = defineEmits<{ confirm: [event: MouseEvent], cancel: [event: MouseEvent] }>()
defineSlots<{
  reference?: () => unknown
  actions?: (props: { confirm: (event: MouseEvent) => void, cancel: (event: MouseEvent) => void }) => unknown
}>()
const ns = useNamespace('popconfirm')
const locale = useLocale()
const tooltip = useTemplateRef('tooltip')
const content = useTemplateRef<HTMLElement>('content')
const popperRef = computed<PopoverExpose | null | undefined>(() => tooltip.value?.popperRef)
const panelWidth = computed(() => typeof width === 'number' || /^\d+(?:\.\d+)?$/.test(width)
  ? `${width}px`
  : width)
const { start, stop, isPending } = useTimeoutFn(() => tooltip.value?.hide(), () => hideAfter, { immediate: false })
let active = false

async function handleOpen() {
  active = true
  await nextTick()
  if (active)
    content.value?.focus({ preventScroll: true })
}

function handleClose() {
  active = false
  stop()
}

function hide() {
  if (hideAfter > 0)
    start()
  else
    tooltip.value?.hide()
}

function confirm(event: MouseEvent) {
  if (!active || isPending.value || options.disabled)
    return
  emit('confirm', event)
  hide()
}

function cancel(event: MouseEvent) {
  if (!active || isPending.value || options.disabled)
    return
  emit('cancel', event)
  hide()
}

defineExpose({ popperRef, hide })
</script>

<template>
  <Tooltip
    ref="tooltip" v-bind="options" role="dialog"
    :class="ns.b()"
    :aria-label="options.ariaLabel ?? title" :visible="visible"
    :trigger="trigger" :effect="effect" :teleported="teleported" :show-arrow="showArrow" :enterable="enterable"
    :hide-after="hideAfter" :popper-style="{ width: panelWidth }"
    popper-class="min-w-[min(150px,calc(100vw-2rem))] max-w-[calc(100vw-2rem)]! p-3! text-z-sm!"
    @before-show="handleOpen" @before-hide="handleClose"
  >
    <slot name="reference" />
    <template #content>
      <div ref="content" tabindex="-1" :class="ns.e('content')" class="grid gap-3 rounded-z-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-z-control-outline">
        <div class="flex items-start gap-2">
          <component :is="icon" v-if="!hideIcon && icon" :class="ns.e('icon')" class="mt-0.5 size-4 shrink-0" :style="{ color: iconColor }" aria-hidden="true" />
          <span :class="ns.e('title')">{{ title }}</span>
        </div>
        <div :class="ns.e('actions')" class="flex flex-wrap justify-end gap-1.5">
          <slot name="actions" :confirm="confirm" :cancel="cancel">
            <Button :class="ns.e('cancel')" size="small" :type="cancelButtonType" text @click="cancel">
              {{ cancelButtonText || locale.common.cancel }}
            </Button>
            <Button :class="ns.e('confirm')" size="small" :type="confirmButtonType" @click="confirm">
              {{ confirmButtonText || locale.common.confirm }}
            </Button>
          </slot>
        </div>
      </div>
    </template>
  </Tooltip>
</template>
