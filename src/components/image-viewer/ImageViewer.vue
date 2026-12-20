<script setup lang="ts">
import type { ImageViewerAction, ImageViewerActionOptions, ImageViewerProps, ImageViewerSlots } from './types'
import { ChevronLeft, ChevronRight, Expand, Maximize, RotateCcw, RotateCw, X, ZoomIn, ZoomOut } from '@lucide/vue'
import { useEventListener } from '@vueuse/core'
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useModalFocus } from '../../shared/composables/useModalFocus'
import { useNamespace } from '../../shared/composables/useNamespace'
import { useZIndex } from '../../shared/composables/useZIndex'
import { lockBodyScroll, unlockBodyScroll } from '../../shared/utils/bodyScrollLock'
import { isComposingKey } from '../../shared/utils/keyboard'
import IconButton from '../icon-button/IconButton.vue'
import { useImageTransform } from './composables/useImageTransform'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ImageViewerProps>(), {
  urlList: () => [],
  initialIndex: 0,
  infinite: true,
  closeOnPressEscape: true,
  zoomRate: 1.2,
  scale: 1,
  minScale: 0.2,
  maxScale: 7,
})
const emit = defineEmits<{
  close: []
  error: [event: Event]
  switch: [index: number]
  rotate: [degrees: number]
}>()
defineSlots<ImageViewerSlots>()
const ns = useNamespace('image-viewer')
const locale = useLocale()
const panel = useTemplateRef<HTMLElement>('panel')
const image = useTemplateRef<HTMLImageElement>('image')
const phase = shallowRef<'open' | 'leaving' | 'closed'>('open')
const zIndex = useZIndex(() => phase.value !== 'closed', () => props.zIndex)
const activeIndex = shallowRef(0)
const total = computed(() => props.urlList.length)
const src = computed(() => props.urlList[activeIndex.value] ?? '')
const status = shallowRef<'loading' | 'loaded' | 'error'>('loading')
const ready = computed(() => Boolean(src.value) && status.value === 'loaded')
const {
  scale,
  minimum,
  maximum,
  originalSize,
  transform,
  animated,
  actions: transformImage,
  reset,
  toggleMode,
  startDrag,
  move,
  endDrag,
} = useImageTransform(props, degrees => emit('rotate', degrees))

watch(() => props.initialIndex, (index) => {
  activeIndex.value = Number.isInteger(index) && index >= 0 && index < total.value
    ? index
    : 0
}, { immediate: true })
watch(total, (length) => {
  if (activeIndex.value >= length)
    activeIndex.value = 0
})
watch([src, activeIndex], ([value], [previous]) => {
  reset()
  if (value !== previous)
    status.value = 'loading'
})

function setActiveItem(index: number) {
  const count = total.value
  if (!count || !Number.isInteger(index) || (!props.infinite && (index < 0 || index >= count)))
    return
  const nextIndex = ((index % count) + count) % count
  if (nextIndex === activeIndex.value)
    return
  activeIndex.value = nextIndex
  emit('switch', nextIndex)
}

function prev() {
  setActiveItem(activeIndex.value - 1)
}

function next() {
  setActiveItem(activeIndex.value + 1)
}

function actions(action: ImageViewerAction, options?: ImageViewerActionOptions) {
  if (ready.value)
    transformImage(action, options)
}

function handleImageEvent(event: Event) {
  if (event.currentTarget !== image.value)
    return
  if (event.type === 'load') {
    status.value = 'loaded'
  }
  else {
    status.value = 'error'
    emit('error', event)
  }
}

const { rememberFocus, focusInitial, restoreFocus, handleKeydown } = useModalFocus(panel, {
  isOpen: () => phase.value !== 'closed',
  onEscape: () => {
    if (!props.closeOnPressEscape)
      return false
    close()
  },
})

function close() {
  if (phase.value === 'open')
    phase.value = 'leaving'
}

// 调用方会在收到 close 后立即卸载查看器，退场期间仍由当前层持有焦点和滚动锁。
function finishLeave() {
  if (phase.value !== 'leaving')
    return
  phase.value = 'closed'
  unlockBodyScroll()
  restoreFocus()
  emit('close')
}

onMounted(() => {
  rememberFocus()
  lockBodyScroll()
  focusInitial()
})
onBeforeUnmount(() => {
  if (phase.value !== 'closed') {
    phase.value = 'closed'
    unlockBodyScroll()
  }
})

function onKeydown(event: KeyboardEvent) {
  handleKeydown(event)
  if (phase.value !== 'open' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || isComposingKey(event))
    return
  if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]'))
    return
  switch (event.key) {
    case 'ArrowLeft':
      prev()
      break
    case 'ArrowRight':
      next()
      break
    case 'ArrowUp':
    case '+':
      actions('zoomIn')
      break
    case 'ArrowDown':
    case '-':
      actions('zoomOut')
      break
    case '0':
      reset()
      break
    default: return
  }
  event.preventDefault()
}

function onWheel(event: WheelEvent) {
  if (phase.value === 'open' && !event.ctrlKey && !event.metaKey && event.deltaY) {
    event.preventDefault()
    actions(event.deltaY < 0
      ? 'zoomIn'
      : 'zoomOut', { enableTransition: false })
  }
}

useEventListener(panel, 'keydown', onKeydown)

defineExpose({ setActiveItem })
</script>

<template>
  <Teleport to="body" :disabled="!teleported">
    <Transition name="z-fade" appear persisted @after-leave="finishLeave">
      <section
        v-show="phase === 'open'"
        ref="panel"
        role="dialog"
        aria-modal="true"
        :aria-label="locale.image.preview"
        tabindex="-1"
        class="fixed inset-0 grid place-items-center overflow-hidden overscroll-none bg-z-bg-mask text-z-text outline-none backdrop-filter-(--z-modal-mask-filter) [@media(prefers-reduced-transparency:reduce)]:backdrop-filter-none"
        :class="[
          ns.b(),
          ns.is('loading', !!src && status === 'loading'),
          ns.is('error', !!total && (!src || status === 'error')),
          ns.is('empty', !total),
          ns.is('original', originalSize),
          $attrs.class,
        ]"
        :style="{ zIndex }"
        @wheel="onWheel"
      >
        <button
          v-if="hideOnClickModal"
          :class="ns.e('mask')"
          type="button"
          tabindex="-1"
          :aria-label="locale.dialog.close"
          class="absolute inset-0 cursor-default border-0 bg-transparent"
          @click="close"
        />
        <div :class="ns.e('canvas')" class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <img
            v-if="src && status !== 'error'"
            :key="src"
            ref="image"
            :crossorigin="crossorigin"
            :src="src"
            :alt="`${locale.image.preview} ${activeIndex + 1} / ${total}`"
            draggable="false"
            class="pointer-events-auto shrink-0 cursor-grab touch-none select-none active:cursor-grabbing"
            :class="[
              ns.e('img'),
              originalSize ? 'max-w-none' : 'max-h-full max-w-full',
              !ready && 'invisible',
              animated && 'transition-transform duration-z-base ease-z-enter motion-reduce:transition-none',
            ]"
            :style="{ transform }"
            @load="handleImageEvent"
            @error="handleImageEvent"
            @pointerdown="startDrag"
            @pointermove="move"
            @lostpointercapture="endDrag"
          >
          <div v-if="!ready" role="status" :class="ns.e('status')" class="pointer-events-auto absolute text-z-sm">
            <slot v-if="src && status === 'loading'" name="viewer-placeholder" :active-index="activeIndex" :src="src">
              <span class="block rounded-z bg-z-bg-elevated px-3 py-2 shadow-z-popover">{{ locale.common.loading }}</span>
            </slot>
            <slot v-else name="viewer-error" :active-index="activeIndex" :src="src">
              <span class="block rounded-z bg-z-bg-elevated px-3 py-2 shadow-z-popover">{{ total ? locale.image.error : locale.common.empty }}</span>
            </slot>
          </div>
        </div>
        <div class="absolute inset-e-4 top-4 rounded-full bg-z-bg-elevated shadow-z-popover">
          <IconButton text circle :class="ns.e('close')" :disabled="false" :aria-label="locale.common.close" @click="close">
            <X />
          </IconButton>
        </div>
        <template v-if="total > 1">
          <div class="absolute left-3 rounded-full bg-z-bg-elevated shadow-z-popover sm:left-6">
            <IconButton text circle size="large" :class="ns.e('prev')" :aria-label="locale.image.previous" :disabled="!infinite && activeIndex === 0" @click="prev">
              <ChevronLeft />
            </IconButton>
          </div>
          <div class="absolute right-3 rounded-full bg-z-bg-elevated shadow-z-popover sm:right-6">
            <IconButton text circle size="large" :class="ns.e('next')" :aria-label="locale.image.next" :disabled="!infinite && activeIndex === total - 1" @click="next">
              <ChevronRight />
            </IconButton>
          </div>
        </template>
        <div v-if="total && (showProgress || $slots.progress)" :class="ns.e('progress')" aria-live="polite" class="absolute top-4 rounded-full bg-z-bg-elevated px-3 py-1.5 text-z-sm tabular-nums shadow-z-popover">
          <slot name="progress" :active-index="activeIndex" :total="total">
            {{ activeIndex + 1 }} / {{ total }}
          </slot>
        </div>
        <div v-if="total" :class="ns.e('toolbar')" class="absolute bottom-5 flex max-w-full flex-wrap items-center justify-center gap-1 rounded-z-lg bg-z-bg-elevated p-1.5 shadow-z-popover">
          <slot name="toolbar" :actions="actions" :prev="prev" :next="next" :reset="toggleMode" :active-index="activeIndex" :set-active-item="setActiveItem">
            <IconButton text :aria-label="locale.image.zoomOut" :disabled="!ready || scale <= minimum" @click="actions('zoomOut')">
              <ZoomOut />
            </IconButton>
            <span :class="ns.e('scale')" class="min-w-12 text-center text-z-sm tabular-nums" aria-live="polite">{{ Math.round(scale * 100) }}%</span>
            <IconButton text :aria-label="locale.image.zoomIn" :disabled="!ready || scale >= maximum" @click="actions('zoomIn')">
              <ZoomIn />
            </IconButton>
            <IconButton text :aria-label="originalSize ? locale.image.fit : locale.image.original" :disabled="!ready" @click="toggleMode">
              <component :is="originalSize ? Maximize : Expand" />
            </IconButton>
            <IconButton text :aria-label="locale.image.anticlockwise" :disabled="!ready" @click="actions('anticlockwise')">
              <RotateCcw />
            </IconButton>
            <IconButton text :aria-label="locale.image.clockwise" :disabled="!ready" @click="actions('clockwise')">
              <RotateCw />
            </IconButton>
          </slot>
        </div>
        <slot />
      </section>
    </Transition>
  </Teleport>
</template>
