<script setup lang="ts">
import type { WatermarkProps } from './types'
import { useDevicePixelRatio } from '@vueuse/core'
import { onMounted, shallowRef, useTemplateRef, watch, watchEffect } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { defaultWatermarkContent, watermarkTile } from './utils/tile'

const props = withDefaults(defineProps<WatermarkProps>(), {
  content: defaultWatermarkContent,
  gap: () => [100, 100],
  rotate: -22,
  zIndex: 9,
})
defineSlots<{ default?: () => unknown }>()

const ns = useNamespace('watermark')
const container = useTemplateRef('container')
const image = shallowRef<HTMLImageElement | null>()
const { pixelRatio } = useDevicePixelRatio()

onMounted(() => {
  const root = container.value!
  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  watch(() => props.image, (src, _, onCleanup) => {
    image.value = undefined
    if (!src)
      return
    // 加载完成前不闪现默认文字。只有图片请求失败时才使用 content。
    image.value = null
    const next = new Image()
    next.crossOrigin = 'anonymous'
    next.onload = () => {
      image.value = next
    }
    next.onerror = () => {
      image.value = undefined
    }
    next.src = src
    onCleanup(() => {
      next.onload = null
      next.onerror = null
    })
  }, { immediate: true })

  watchEffect((onCleanup) => {
    const tile = image.value !== null && watermarkTile(props, image.value, pixelRatio.value)
    if (!tile) {
      layer.remove()
      return
    }
    const [gapX, gapY] = props.gap
    const x = (props.offset?.[0] ?? gapX / 2) - gapX / 2
    const y = (props.offset?.[1] ?? gapY / 2) - gapY / 2
    layer.className = ns.e('layer')
    if (!image.value && !props.font?.color)
      layer.classList.add('[[data-theme=dark]_&]:invert')
    Object.assign(layer.style, {
      position: 'absolute',
      pointerEvents: 'none',
      inset: `${Math.max(y, 0)}px 0 0 ${Math.max(x, 0)}px`,
      zIndex: String(props.zIndex),
      backgroundImage: `url("${tile.url}")`,
      backgroundPosition: `${Math.min(x, 0)}px ${Math.min(y, 0)}px`,
      backgroundRepeat: 'repeat',
      backgroundSize: tile.size,
    })
    if (layer.parentNode !== root)
      root.append(layer)

    // 仅修复水印层本身的外部改动，不监听插槽内的表单或列表变化。
    const style = layer.style.cssText
    const className = layer.className
    const observer = new MutationObserver(() => {
      if (layer.parentNode !== root)
        root.append(layer)
      if (layer.style.cssText !== style)
        layer.style.cssText = style
      if (layer.className !== className)
        layer.className = className
    })
    observer.observe(root, { childList: true })
    observer.observe(layer, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    })
    onCleanup(() => observer.disconnect())
  })
})
</script>

<template>
  <div ref="container" class="relative" :class="ns.b()">
    <slot />
  </div>
</template>
