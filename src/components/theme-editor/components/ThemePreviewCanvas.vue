<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { ThemeScheme } from '../../../theme'
import { Maximize2, Minus, Plus } from '@lucide/vue'
import { computed, toRef, useTemplateRef } from 'vue'
import Button from '../../button/Button.vue'
import Card from '../../card/Card.vue'
import IconButton from '../../icon-button/IconButton.vue'
import { useThemePreviewCanvas } from '../composables/useThemePreviewCanvas'
import { useEditorLocale } from '../locale'
import ThemePreviewScope from './ThemePreviewScope.vue'

const props = defineProps<{
  theme: ThemeScheme
  style: CSSProperties
  stylesRevision: number
  boardWidth: number
  boardHeight: number
}>()

const messages = useEditorLocale()

const viewport = useTemplateRef<HTMLElement>('viewport')
const stage = useTemplateRef<HTMLElement>('stage')
const { canZoomIn, canZoomOut, dragging, fitToViewport, resetScale, scale, scalePercent, zoomIn, zoomOut }
  = useThemePreviewCanvas({
    viewport,
    stage,
    boardWidth: toRef(props, 'boardWidth'),
    boardHeight: toRef(props, 'boardHeight'),
  })

const stageStyle = computed<CSSProperties>(() => ({
  width: `${props.boardWidth * scale.value}px`,
  height: `${props.boardHeight * scale.value}px`,
}))
const boardStyle = computed<CSSProperties>(() => ({
  width: `${props.boardWidth}px`,
  height: `${props.boardHeight}px`,
  zoom: scale.value,
}))
</script>

<template>
  <section class="@container/preview h-full grid-rows-[auto_minmax(0,1fr)] gap-3" :aria-label="messages.themeRealTimePreview">
    <Card as="header" padding="none" class="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
      <div class="mr-auto hidden @min-[540px]/preview:block">
        <strong class="block text-z-sm font-heavy text-z-text">{{ messages.livePreview }}</strong>
        <span class="block text-[11px] text-z-text-tertiary">{{ messages.canvasGestures }}</span>
      </div>
      <slot name="actions" />
      <div class="flex items-center gap-1 @min-[540px]/preview:ml-3" data-canvas-control>
        <IconButton :aria-label="messages.reduceArtboard" size="small" :disabled="!canZoomOut" @click="zoomOut">
          <Minus class="size-3.5" />
        </IconButton>
        <Button
          size="small" variant="text"
          class="min-w-14 px-2! font-mono tabular-nums"
          :aria-label="messages.recovery"
          @click="resetScale"
        >
          {{ scalePercent }}%
        </Button>
        <IconButton :aria-label="messages.enlargeArtboard" size="small" :disabled="!canZoomIn" @click="zoomIn">
          <Plus class="size-3.5" />
        </IconButton>
        <IconButton :aria-label="messages.adaptToArtboard" size="small" @click="fitToViewport()">
          <Maximize2 class="size-3.5" />
        </IconButton>
      </div>
    </Card>

    <div
      ref="viewport"
      class="relative min-h-0 overflow-clip rounded-z-lg bg-z-bg-layout bg-[radial-gradient(circle,color-mix(in_srgb,var(--z-color-text-quaternary)_24%,transparent)_1px,transparent_1px)] bg-size-[18px_18px] select-none"
      :class="dragging ? 'cursor-grabbing' : 'cursor-grab'"
      role="application"
      tabindex="0"
      :aria-label="messages.previewArtboard"
    >
      <div
        ref="stage"
        class="pointer-events-none absolute top-0 left-0 z-0 overflow-clip shadow-z-secondary"
        inert
        data-theme-preview-stage
        :data-scale="scalePercent"
        :style="stageStyle"
      >
        <ThemePreviewScope :theme="theme" :style="style" :styles-revision="stylesRevision">
          <div
            class="relative isolate overflow-hidden bg-z-bg-layout p-6 empty:invisible"
            data-theme-preview-board
            :style="boardStyle"
          >
            <slot />
          </div>
        </ThemePreviewScope>
      </div>
    </div>
  </section>
</template>
