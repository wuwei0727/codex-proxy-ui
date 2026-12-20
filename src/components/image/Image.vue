<script setup lang="ts">
import type { ImageViewerSlots } from '../image-viewer/types'
import type { ImageProps } from './types'
import { omit } from 'es-toolkit'
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useNamespace } from '../../shared/composables/useNamespace'
import ImageViewer from '../image-viewer/ImageViewer.vue'
import Skeleton from '../skeleton/Skeleton.vue'
import { useImageSource } from './composables/useImageSource'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ImageProps>(), {
  src: '',
  alt: '',
  fit: '',
  previewSrcList: () => [],
  initialIndex: 0,
  infinite: true,
  closeOnPressEscape: true,
  zoomRate: 1.2,
  scale: 1,
  minScale: 0.2,
  maxScale: 7,
})
const emit = defineEmits<{
  load: [event: Event]
  error: [event: Event]
  show: []
  close: []
  switch: [index: number]
}>()
defineSlots<Omit<ImageViewerSlots, 'default'> & {
  placeholder?: () => unknown
  error?: () => unknown
  viewer?: () => unknown
}>()
const ns = useNamespace('image')
const locale = useLocale()
const container = useTemplateRef<HTMLElement>('container')
const image = useTemplateRef<HTMLImageElement>('image')
const shouldLoad = useImageSource(container, props)
const status = shallowRef<'loading' | 'loaded' | 'error'>('loading')
const preview = shallowRef(false)
const canPreview = computed(() => props.previewSrcList.length > 0)

watch(() => props.src, () => {
  status.value = 'loading'
})

function handleImageEvent(event: Event) {
  if (event.currentTarget !== image.value)
    return
  if (event.type === 'load') {
    status.value = 'loaded'
    emit('load', event)
  }
  else {
    status.value = 'error'
    emit('error', event)
  }
}

function showPreview() {
  if (!canPreview.value || preview.value)
    return
  preview.value = true
  emit('show')
}

function closePreview() {
  preview.value = false
  emit('close')
}

watch(canPreview, (available) => {
  if (!available && preview.value)
    closePreview()
})

defineExpose({ showPreview })
</script>

<template>
  <div
    ref="container"
    v-bind="{ class: $attrs.class, style: $attrs.style }"
    :class="[
      ns.b(),
      ns.m(fit),
      ns.is('loading', status === 'loading'),
      ns.is('error', status === 'error'),
      ns.is('previewable', canPreview),
    ]"
    class="relative inline-block overflow-hidden align-middle"
    :aria-busy="status === 'loading' || undefined"
  >
    <slot v-if="status === 'error'" name="error">
      <span :class="ns.e('error')" class="flex size-full items-center justify-center gap-1 rounded-z bg-z-fill-alter p-2 text-z-xs text-z-text-secondary" role="img" :aria-label="alt || locale.image.error">{{ locale.image.error }}</span>
    </slot>
    <template v-else>
      <component
        :is="canPreview ? 'button' : 'span'"
        v-if="shouldLoad"
        class="block size-full rounded-[inherit]"
        :class="[ns.e('wrapper'), canPreview && 'cursor-zoom-in border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-z-control-outline']"
        :type="canPreview ? 'button' : undefined"
        :disabled="canPreview ? status !== 'loaded' : undefined"
        :aria-haspopup="canPreview ? 'dialog' : undefined"
        :aria-label="canPreview ? (alt ? `${locale.image.preview} · ${alt}` : locale.image.preview) : undefined"
        @click="showPreview"
      >
        <img
          :key="src"
          ref="image"
          v-bind="omit($attrs, ['class', 'style'])"
          :loading="loading"
          :crossorigin="crossorigin"
          :src="src"
          :alt="alt"
          class="size-full"
          :class="[ns.e('img'), { invisible: status === 'loading' }]"
          :style="{ objectFit: fit || undefined }"
          @load="handleImageEvent"
          @error="handleImageEvent"
        >
      </component>
      <div v-if="status === 'loading'" :class="ns.e('placeholder')" class="absolute inset-0 grid place-items-center">
        <slot name="placeholder">
          <Skeleton class="size-full" aria-hidden="true" />
        </slot>
      </div>
    </template>
  </div>
  <ImageViewer
    v-if="preview"
    :class="ns.e('viewer')"
    :url-list="previewSrcList"
    :initial-index="initialIndex"
    :infinite="infinite"
    :z-index="zIndex"
    :teleported="previewTeleported"
    :hide-on-click-modal="hideOnClickModal"
    :close-on-press-escape="closeOnPressEscape"
    :zoom-rate="zoomRate"
    :scale="scale"
    :min-scale="minScale"
    :max-scale="maxScale"
    :show-progress="showProgress"
    :crossorigin="crossorigin"
    @switch="emit('switch', $event)"
    @close="closePreview"
  >
    <template v-if="$slots.viewer" #default>
      <slot name="viewer" />
    </template>
    <template v-if="$slots.progress" #progress="state">
      <slot name="progress" v-bind="state" />
    </template>
    <template v-if="$slots.toolbar" #toolbar="state">
      <slot name="toolbar" v-bind="state" />
    </template>
    <template v-if="$slots['viewer-error']" #viewer-error="state">
      <slot name="viewer-error" v-bind="state" />
    </template>
    <template v-if="$slots['viewer-placeholder']" #viewer-placeholder="state">
      <slot name="viewer-placeholder" v-bind="state" />
    </template>
  </ImageViewer>
</template>
