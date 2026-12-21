<script setup lang="ts">
import type { Component } from 'vue'
import type { ComponentSize } from '../../shared/types'
import { UserRound } from '@lucide/vue'
import { computed, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'

interface AvatarImage {
  key: symbol
  src?: string
  srcSet?: string
}

const props = withDefaults(defineProps<{
  size?: ComponentSize | number
  shape?: 'circle' | 'square'
  icon?: Component
  src?: string
  srcSet?: string
  alt?: string
  fit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
}>(), { shape: 'circle', fit: 'cover', alt: '' })
const emit = defineEmits<{ error: [event: Event] }>()
defineSlots<{ default?: () => unknown }>()

const ns = useNamespace('avatar')
const componentSize = useComponentSize(() => typeof props.size === 'number'
  ? undefined
  : props.size)
const sizes = { small: 'size-z-control-sm text-z-xs', default: 'size-z-control text-z', large: 'size-z-control-lg text-z-lg' }
const dimensions = computed(() => typeof props.size === 'number'
  ? { width: `${props.size}px`, height: `${props.size}px` }
  : undefined)

// 新图在独立节点加载，成功后直接显示该节点，避免浏览器绘制坏图或替代文字。
const displayed = shallowRef<AvatarImage>()
const pending = shallowRef<AvatarImage>()
const images = computed(() => [displayed.value, pending.value].filter(image => image !== undefined))
const elements = useTemplateRef<HTMLImageElement[]>('elements')

watch([
  () => props.src,
  () => props.srcSet,
], ([src, srcSet]) => {
  if (!src && !srcSet) {
    displayed.value = undefined
    pending.value = undefined
    return
  }
  pending.value = {
    key: Symbol('avatar'),
    src,
    srcSet,
  }
}, { immediate: true })

onMounted(() => {
  // 服务端输出的图片可能在水合前已加载完毕。
  const image = elements.value?.[0]
  if (image?.complete && image.naturalWidth) {
    displayed.value = pending.value
    pending.value = undefined
  }
})

function handleImageEvent(image: AvatarImage, event: Event) {
  if (image !== (pending.value ?? displayed.value))
    return
  pending.value = undefined
  if (event.type === 'load') {
    displayed.value = image
  }
  else {
    displayed.value = undefined
    emit('error', event)
  }
}
</script>

<template>
  <span
    :class="[
      ns.b(), ns.m(shape), typeof size !== 'number' && ns.m(componentSize),
      sizes[componentSize], shape === 'square' ? 'rounded-z' : 'rounded-full',
    ]"
    :style="dimensions"
    :role="!displayed && alt ? 'img' : undefined"
    :aria-label="!displayed && alt ? alt : undefined"
  >
    <img
      v-for="image in images"
      v-show="image === displayed"
      :key="image.key"
      ref="elements"
      :src="image.src"
      :srcset="image.srcSet"
      :alt="alt"
      :class="ns.e('image')"
      :style="{ objectFit: fit }"
      @load="handleImageEvent(image, $event)"
      @error="handleImageEvent(image, $event)"
    >
    <slot v-if="!displayed">
      <component :is="icon ?? UserRound" :class="ns.e('icon')" aria-hidden="true" />
    </slot>
  </span>
</template>
