<script setup lang="ts">
import type { MaybeRefOrGetter, ShallowRef } from 'vue'
import type { UiLocale } from '../../../locale/types'
import type { NotificationOptions, NotificationPosition } from '../types'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from '@lucide/vue'
import { useElementHover, useEventListener, useFocusWithin, usePreferredReducedMotion, useRafFn, useResizeObserver } from '@vueuse/core'
import { computed, onBeforeUnmount, onMounted, provide, ref, toValue, useTemplateRef, watch } from 'vue'
import { localeKey, useLocale } from '../../../locale/context'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { getThemeVarName } from '../../../theme/namespace'
import IconButton from '../../icon-button/IconButton.vue'
import ProgressBar from '../../progress/Progress.vue'

const props = defineProps<{
  id: string
  options: NotificationOptions
  position: NotificationPosition
  offset: ShallowRef<number>
  visible: ShallowRef<boolean>
  locale?: MaybeRefOrGetter<UiLocale>
}>()
const emit = defineEmits<{ dismiss: [], resize: [], leaving: [], destroy: [] }>()
const ns = useNamespace('notification')
const locale = useLocale(() => toValue(props.locale))
provide(localeKey, locale)
const icons = {
  primary: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info,
}
const tones = {
  primary: 'bg-z-primary-container text-z-primary',
  success: 'bg-z-success-container text-z-success',
  error: 'bg-z-error-container text-z-error',
  warning: 'bg-z-warning-container text-z-warning',
  info: 'bg-z-info-container text-z-info',
}
const type = computed(() => props.options.type ?? 'info')
const title = computed(() => props.options.title ?? (type.value && locale.value.notification[type.value === 'primary'
  ? 'info'
  : type.value]))
const icon = computed(() => props.options.icon ?? (type.value && icons[type.value]))
const style = computed(() => ({
  [props.position.startsWith('top')
    ? 'top'
    : 'bottom']: `${props.offset.value}px`,
  zIndex: props.options.zIndex ?? 9999,
}))
const root = useTemplateRef<HTMLElement>('root')
useResizeObserver(root, () => emit('resize'))

function MessageContent() {
  const message = props.options.message
  return typeof message === 'function'
    ? message()
    : message
}

const duration = props.options.duration ?? 4500
const progress = typeof props.options.progress === 'object'
  ? props.options.progress
  : {}
const showProgress = duration > 0 && !!props.options.progress
const iconCountdown = computed(() => showProgress && props.options.progress === true && !!icon.value)
const percentage = ref(100)
const progressColor = computed(() => {
  if (progress.color || progress.status)
    return progress.color
  return `var(${getThemeVarName(`color-${type.value || 'primary'}`)})`
})
function formatRemaining(value: number) {
  const rounded = Math.ceil(value)
  return progress.format?.(rounded) ?? `${rounded}%`
}

let remaining = duration
let startedAt = 0
let timer: number | undefined
const hovered = useElementHover(root)
const { focused } = useFocusWithin(root)
const holding = computed(() => props.options.pauseOnHover !== false && (hovered.value || focused.value))
const motion = usePreferredReducedMotion()
function timeLeft() {
  return Math.max(0, remaining - (performance.now() - startedAt))
}
function updateProgress(ms: number) {
  const value = ms / duration * 100
  percentage.value = motion.value === 'reduce'
    ? Math.ceil(value / 10) * 10
    : value
}
const { pause, resume } = useRafFn(() => updateProgress(timeLeft()), { immediate: false })

function pauseTimer() {
  if (timer === undefined)
    return
  remaining = timeLeft()
  if (showProgress)
    updateProgress(remaining)
  window.clearTimeout(timer)
  timer = undefined
  pause()
}

function startTimer() {
  if (duration <= 0 || timer !== undefined || !props.visible.value)
    return
  startedAt = performance.now()
  timer = window.setTimeout(emit, remaining, 'dismiss')
  if (showProgress)
    resume()
}

watch(holding, (held) => {
  if (held)
    pauseTimer()
  else
    startTimer()
})

const action = useTemplateRef<HTMLElement>('action')
useEventListener(root, 'click', () => {
  if (props.visible.value)
    props.options.onClick?.()
})
useEventListener(action, 'keydown', (event) => {
  if (props.options.onClick && event.target === action.value && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault()
    props.options.onClick()
  }
})

function beforeLeave() {
  pauseTimer()
  emit('leaving')
}
useEventListener(document, 'keydown', (event) => {
  if (!props.visible.value)
    return
  if (event.key === 'Escape')
    emit('dismiss')
  else if (event.key === 'Delete' || event.key === 'Backspace')
    pauseTimer()
  else if (!holding.value)
    startTimer()
})
onMounted(startTimer)
onBeforeUnmount(pauseTimer)
</script>

<template>
  <Transition name="z-notification" appear @before-leave="beforeLeave" @after-leave="emit('destroy')">
    <article
      v-show="visible.value"
      :id="id"
      ref="root"
      role="alert"
      aria-atomic="true"
      class="z-notice fixed flex w-90 max-w-[calc(100vw-2rem)] flex-wrap items-start gap-x-3 gap-y-2.5 rounded-z-notification bg-z-bg-elevated px-3.5 py-3 shadow-z"
      :class="[ns.b(), ns.m(type), ns.m(position), position.endsWith('left') ? 'z-notice-left left-4' : 'right-4', options.customClass]"
      :style="style"
    >
      <div
        ref="action"
        :class="ns.e('body')"
        class="flex min-w-0 flex-1 items-start gap-3"
        :role="options.onClick ? 'button' : undefined" :tabindex="options.onClick ? 0 : undefined"
      >
        <span v-if="icon" class="relative grid size-8.5 shrink-0 place-items-center rounded-z" :class="[ns.e('icon'), tones[type || 'info']]">
          <component :is="icon" :size="18" aria-hidden="true" />
          <svg v-if="iconCountdown" :class="ns.e('countdown')" aria-hidden="true" class="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none">
            <rect
              width="100%" height="100%" class="[rx:var(--z-border-radius)]"
              stroke="currentColor" stroke-width="2" stroke-linecap="round"
              pathLength="100" stroke-dasharray="100" :stroke-dashoffset="percentage - 100"
            />
          </svg>
        </span>
        <div class="grid min-w-0 flex-1 gap-1 wrap-anywhere">
          <p v-if="title" :class="ns.e('title')" class="m-0 text-z leading-[1.15] font-bold text-z-text">
            {{ title }}
          </p>
          <div v-if="options.message" :class="ns.e('content')" class="text-xs leading-tight font-semibold whitespace-pre-line text-z-text-secondary">
            <!-- eslint-disable-next-line vue/no-v-html -- 仅由调用方显式开启，普通消息按文本渲染 -->
            <div v-if="options.dangerouslyUseHTMLString && typeof options.message === 'string'" v-html="options.message" />
            <MessageContent v-else />
          </div>
        </div>
      </div>
      <IconButton v-if="options.showClose !== false" text :class="ns.e('close')" size="small" :aria-label="locale.notification.close(title)" @click.stop="emit('dismiss')">
        <component :is="options.closeIcon ?? X" :size="16" class="text-z-text-quaternary" />
      </IconButton>
      <div v-if="showProgress && !iconCountdown" :class="ns.e('progress')" aria-hidden="true" class="min-w-0 basis-full [--z-motion-fast:0ms]">
        <ProgressBar
          v-bind="progress"
          :percentage="percentage"
          :color="progressColor"
          :format="formatRemaining"
          :stroke-width="progress.strokeWidth ?? (progress.showText && progress.textInside ? 18 : 3)"
          :show-text="progress.showText ?? false"
        />
      </div>
    </article>
  </Transition>
</template>

<style scoped>
.z-notice {
  transition-property: top, bottom, transform, opacity;
  transition-duration: var(--z-motion-base);
  transition-timing-function: var(--z-ease-enter);
}

.z-notification-leave-active {
  transition-timing-function: var(--z-ease-leave);
}

.z-notification-enter-from {
  transform: translateX(calc(100% + 1rem));
}

.z-notice-left.z-notification-enter-from {
  transform: translateX(calc(-100% - 1rem));
}

.z-notification-leave-to {
  opacity: 0;
}
</style>
