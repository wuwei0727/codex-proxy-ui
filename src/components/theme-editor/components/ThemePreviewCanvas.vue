<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { ThemeScheme } from '../../../theme'
import { Maximize2, Minus, Plus } from '@lucide/vue'
import { computed, toRef, useTemplateRef } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import Button from '../../button/Button.vue'
import Card from '../../card/Card.vue'
import IconButton from '../../icon-button/IconButton.vue'
import { useEditorLocale } from '../composables/useEditorLocale'
import { useThemePreviewCanvas } from '../composables/useThemePreviewCanvas'
import ThemePreviewScope from './ThemePreviewScope.vue'

const props = defineProps<{
  theme: ThemeScheme
  style: CSSProperties
  stylesRevision: number
  boardWidth: number
  boardHeight: number
}>()

const ns = useNamespace('theme-editor')
const messages = useEditorLocale()

const viewport = useTemplateRef<HTMLElement>('viewport')
const { canZoomIn, canZoomOut, dragging, fitToViewport, resetScale, scale, scalePercent, x, y, zoomIn, zoomOut }
  = useThemePreviewCanvas({
    viewport,
    boardWidth: toRef(props, 'boardWidth'),
    boardHeight: toRef(props, 'boardHeight'),
  })

const stageStyle = computed<CSSProperties>(() => ({
  left: `${x.value}px`,
  top: `${y.value}px`,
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
  <section :class="ns.e('preview')" class="@container/preview h-full grid-rows-[auto_minmax(0,1fr)] gap-3" :aria-label="messages.themeRealTimePreview">
    <Card as="header" :class="ns.e('toolbar')" padding="none" class="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
      <div class="mr-auto hidden @min-[540px]/preview:block">
        <strong class="block text-z-sm font-heavy text-z-text">{{ messages.livePreview }}</strong>
        <span class="block text-[11px] text-z-text-tertiary">{{ messages.canvasGestures }}</span>
      </div>
      <slot name="actions" />
      <div class="flex items-center gap-1 @min-[540px]/preview:ml-3" data-canvas-control :class="ns.e('controls')">
        <IconButton text :aria-label="messages.reduceArtboard" size="small" :disabled="!canZoomOut" @click="zoomOut">
          <Minus class="size-3.5" />
        </IconButton>
        <Button
          size="small" text
          class="min-w-14 px-2! font-mono tabular-nums"
          :aria-label="messages.recovery"
          @click="resetScale"
        >
          {{ scalePercent }}%
        </Button>
        <IconButton text :aria-label="messages.enlargeArtboard" size="small" :disabled="!canZoomIn" @click="zoomIn">
          <Plus class="size-3.5" />
        </IconButton>
        <IconButton text :aria-label="messages.adaptToArtboard" size="small" @click="fitToViewport()">
          <Maximize2 class="size-3.5" />
        </IconButton>
      </div>
    </Card>

    <div
      ref="viewport"
      class="relative min-h-0 touch-none overflow-clip rounded-z-lg bg-z-bg-layout bg-[radial-gradient(circle,color-mix(in_srgb,var(--z-color-text-quaternary)_24%,transparent)_1px,transparent_1px)] bg-size-[18px_18px] select-none"
      :class="[ns.e('viewport'), ns.is('dragging', dragging), dragging ? 'cursor-grabbing' : 'cursor-grab']"
      role="application"
      tabindex="0"
      :aria-label="messages.previewArtboard"
    >
      <div
        class="pointer-events-none absolute z-0 overflow-clip shadow-z-secondary"
        inert
        data-theme-preview-stage
        :class="ns.e('stage')"
        :data-scale="scalePercent"
        :style="stageStyle"
      >
        <ThemePreviewScope :theme="theme" :style="style" :styles-revision="stylesRevision">
          <div
            class="relative isolate overflow-hidden bg-z-bg-layout p-6 empty:invisible"
            data-theme-preview-board
            :class="ns.e('board')"
            :style="boardStyle"
          >
            <slot />
          </div>
        </ThemePreviewScope>
      </div>
    </div>
  </section>
</template>
