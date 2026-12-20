<script setup lang="ts">
import type { MessageConfig, MessageState } from '../types'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from '@lucide/vue'
import { useElementHover, useEventListener, useFocusWithin, useResizeObserver } from '@vueuse/core'
import { computed, provide, toValue, useTemplateRef, watch } from 'vue'
import { localeKey, useLocale } from '../../../locale/context'
import { useEscapeLayer } from '../../../shared/composables/useEscapeLayer'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { useZIndex } from '../../../shared/composables/useZIndex'
import { textColors } from '../../../shared/styles/text'
import Badge from '../../badge/Badge.vue'
import IconButton from '../../icon-button/IconButton.vue'

const props = defineProps<{
  id: string
  state: MessageState
  locale?: MessageConfig['locale']
}>()
const emit = defineEmits<{ dismiss: [], escape: [], resize: [], leaving: [], destroy: [] }>()
const ns = useNamespace('message')
const locale = useLocale(() => toValue(props.locale))
provide(localeKey, locale)

const icons = {
  primary: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info,
}
const tone = computed(() => props.state.type === 'error'
  ? 'danger'
  : props.state.type)
const horizontal = computed(() => {
  if (props.state.placement.endsWith('left'))
    return 'left-4'
  if (props.state.placement.endsWith('right'))
    return 'right-4'
  return 'left-1/2 -translate-x-1/2'
})
const zIndex = useZIndex(() => props.state.visible)
const style = computed(() => ({
  [props.state.placement.startsWith('top')
    ? 'top'
    : 'bottom']: `${props.state.offset}px`,
  zIndex: zIndex.value,
}))

function MessageContent() {
  const message = props.state.message
  return typeof message === 'function'
    ? message()
    : message
}

const root = useTemplateRef<HTMLElement>('root')
useResizeObserver(root, () => emit('resize'))
const handleEscape = useEscapeLayer(() => props.state.visible, () => emit('escape'))
useEventListener(document, 'keydown', handleEscape)

const hovered = useElementHover(root)
const { focused } = useFocusWithin(root)
const duration = props.state.duration ?? 3000
watch([
  () => props.state.visible,
  hovered,
  focused,
  () => props.state.repeatNum,
], ([visible, hover, focus], _, onCleanup) => {
  if (!visible || hover || focus || duration === 0)
    return
  const timer = window.setTimeout(emit, duration, 'dismiss')
  onCleanup(() => window.clearTimeout(timer))
}, { immediate: true, flush: 'sync' })
</script>

<template>
  <Transition name="z-message" appear @before-leave="emit('leaving')" @after-leave="emit('destroy')">
    <div
      v-show="state.visible"
      :id="id"
      ref="root"
      role="alert"
      aria-atomic="true"
      :data-z-placement="state.placement"
      class="fixed flex w-max max-w-[min(36rem,calc(100vw-2rem))] items-center rounded-z bg-z-bg-elevated py-1 ps-3.5 text-z text-z-text shadow-z-popover transition-[top,bottom,transform,opacity] duration-z-base ease-z-enter"
      :class="[ns.b(), ns.m(state.type), horizontal, state.showClose ? 'pe-1' : 'pe-3.5', state.customClass]"
      :style="style"
    >
      <span aria-hidden="true" :class="[ns.e('icon'), textColors[tone]]" class="inline-flex shrink-0">
        <component :is="state.icon ?? icons[state.type]" :size="16" />
      </span>
      <div :id="`${id}-content`" :class="ns.e('content')" class="ms-2 min-w-0 py-1.5 leading-5 font-medium whitespace-pre-line wrap-anywhere">
        <!-- eslint-disable-next-line vue/no-v-html -- 仅用于调用方明确指定的可信 HTML -->
        <div v-if="state.dangerouslyUseHTMLString && typeof state.message === 'string'" v-html="state.message" />
        <MessageContent v-else />
      </div>
      <Badge v-if="state.repeatNum > 1" :value="state.repeatNum" :type="tone" :class="ns.e('badge')" class="ms-2 shrink-0" />
      <IconButton
        v-if="state.showClose" :icon="X" size="small" link :aria-label="locale.common.close"
        :class="ns.e('close')" class="ms-1"
        :aria-describedby="`${id}-content`" @click.stop="emit('dismiss')"
      />
    </div>
  </Transition>
</template>

<style scoped>
/* 水平居中由 translate 负责，进场位移独立于堆叠时更新的 top 和 bottom。 */
.z-message-enter-from {
  opacity: 0;
  transform: translateY(-100%);
}

.z-message-enter-from[data-z-placement^='bottom'] {
  transform: translateY(100%);
}

.z-message-leave-active {
  transition-timing-function: var(--z-ease-leave);
}

.z-message-leave-to {
  opacity: 0;
}
</style>
