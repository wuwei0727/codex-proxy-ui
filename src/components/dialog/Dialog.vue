<script setup lang="ts">
import type { Component } from 'vue'
import type { ModalEmits } from '../../shared/types'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from '@lucide/vue'
import { computed, useId, useTemplateRef } from 'vue'
import { useLocale } from '../../locale/context'
import { useModal } from '../../shared/composables/useModal'
import { useNamespace } from '../../shared/composables/useNamespace'
import IconButton from '../icon-button/IconButton.vue'
import Scrollbar from '../scrollbar/Scrollbar.vue'
import { useDialogDrag } from './composables/useDialogDrag'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    title: string
    description?: string
    width?: string | number
    fullscreen?: boolean
    bodyScrollable?: boolean
    destroyOnClose?: boolean
    type?: DialogType
    showClose?: boolean
    closeIcon?: string | Component
    appendTo?: string | HTMLElement
    zIndex?: number
    headerClass?: string
    bodyClass?: string
    footerClass?: string
    modalClass?: string
    closeOnClickModal?: boolean
    closeOnPressEscape?: boolean
    beforeClose?: () => boolean | void | Promise<boolean | void>
    draggable?: boolean
    role?: 'dialog' | 'alertdialog'
  }>(),
  {
    description: undefined,
    width: '36rem',
    bodyScrollable: true,
    type: 'default',
    showClose: true,
    appendTo: 'body',
    closeOnClickModal: true,
    closeOnPressEscape: true,
    draggable: true,
    role: 'dialog',
  },
)
const emit = defineEmits<ModalEmits>()
defineSlots<{ default?: () => unknown, footer?: (props: { close: () => Promise<void> }) => unknown, icon?: () => unknown, description?: () => unknown, header?: (props: { titleId: string, close: () => Promise<void> }) => unknown }>()
const ns = useNamespace('dialog')
const locale = useLocale()

type DialogType = 'default' | 'info' | 'warning' | 'danger' | 'success'

const open = defineModel<boolean>({ default: false })
const panel = useTemplateRef<HTMLElement>('panel')
const titleId = useId()
const descriptionId = useId()
const { cancelDrag, handlePointerDown, isDragging, resetPosition } = useDialogDrag(
  panel,
  () => props.draggable && !props.fullscreen,
)
const { visible, rendered, closing, close: closeDialog, handleKeydown, transition, zIndex } = useModal(panel, open, props, emit, {
  async requestClose(done) {
    done(props.beforeClose && await props.beforeClose() === false)
  },
  onClose: cancelDrag,
  onClosed: resetPosition,
})

const panelStyle = computed(() => ({
  width: props.fullscreen
    ? '100%'
    : typeof props.width === 'number'
      ? `${props.width}px`
      : props.width,
  maxWidth: '100%',
}))

const iconMap = {
  default: Info,
  info: Info,
  warning: AlertTriangle,
  danger: AlertCircle,
  success: CheckCircle2,
}

const typeClasses: Record<DialogType, { iconBg: string, icon: string }> = {
  default: {
    iconBg: 'bg-z-fill-quaternary',
    icon: 'text-z-text-secondary',
  },
  info: {
    iconBg: 'bg-z-info-container',
    icon: 'text-z-info',
  },
  warning: {
    iconBg: 'bg-z-warning-container',
    icon: 'text-z-warning',
  },
  danger: {
    iconBg: 'bg-z-error-container',
    icon: 'text-z-error',
  },
  success: {
    iconBg: 'bg-z-success-container',
    icon: 'text-z-success',
  },
}

defineExpose({
  focus: () => panel.value?.focus(),
  close: closeDialog,
})
</script>

<template>
  <Teleport :to="appendTo">
    <Transition name="z-modal" persisted v-bind="transition">
      <div
        v-if="rendered"
        v-show="visible"
        :inert="!visible"
        class="fixed inset-x-0 top-(--z-modal-inset-top,0px) bottom-0 grid grid-cols-1 grid-rows-1 place-items-center overflow-hidden bg-z-bg-mask p-3 backdrop-filter-(--z-modal-mask-filter) sm:p-6 [@media(prefers-reduced-transparency:reduce)]:backdrop-filter-none"
        role="presentation"
        :class="[ns.e('overlay'), modalClass, fullscreen && 'p-0!']"
        :style="{ zIndex }"
        @keydown="handleKeydown"
      >
        <button
          type="button"
          tabindex="-1"
          :aria-label="locale.dialog.close"
          :disabled="!closeOnClickModal || closing"
          class="absolute inset-0 cursor-default border-0 bg-transparent p-0"
          @click="closeDialog"
        />
        <section
          ref="panel"
          class="z-modal-panel relative grid max-h-full w-full min-w-0 overflow-hidden rounded-z-modal bg-z-modal-bg shadow-z-modal"
          :class="[
            ns.b(),
            ns.m(type),
            ns.is('open', visible),
            ns.is('fullscreen', fullscreen),
            ns.is('draggable', draggable && !fullscreen),
            ns.is('dragging', isDragging),
            $attrs.class,
            fullscreen ? 'h-full rounded-none!' : undefined,
            $slots.default ? 'grid-rows-[auto_minmax(0,1fr)_auto]' : 'grid-rows-[auto_auto]',
            isDragging ? 'z-modal-panel--dragging' : undefined,
          ]"
          :style="panelStyle"
          :role="role"
          aria-modal="true"
          :aria-labelledby="titleId"
          :aria-describedby="description || $slots.description ? descriptionId : undefined"
          tabindex="-1"
        >
          <header
            class="z-modal-header relative grid shrink-0 gap-3 p-4 sm:gap-4 sm:p-6"
            :class="[
              ns.e('header'),
              headerClass,
              type === 'default'
                ? 'grid-cols-[minmax(0,1fr)_28px]'
                : 'grid-cols-[auto_minmax(0,1fr)_28px]',
              description || $slots.description ? 'items-start' : 'items-center',
              draggable ? 'z-modal-header--draggable' : undefined,
              $slots.default || $slots.footer ? 'pb-0 sm:pb-0' : undefined,
            ]"
            @pointerdown="handlePointerDown"
          >
            <span
              v-if="type !== 'default'"
              class="inline-flex size-11 items-center justify-center rounded-z"
              :class="[ns.e('icon'), $slots.icon ? 'bg-z-fill-quaternary' : typeClasses[type].iconBg]"
            >
              <slot name="icon">
                <component :is="iconMap[type]" :size="18" :class="typeClasses[type].icon" />
              </slot>
            </span>
            <div class="min-w-0">
              <slot name="header" :title-id="titleId" :close="closeDialog">
                <h2 :id="titleId" :class="ns.e('title')" class="m-0 text-lg leading-6 font-heavy text-z-text">
                  {{ title }}
                </h2>
                <p
                  v-if="description || $slots.description"
                  :id="descriptionId"
                  :class="ns.e('description')"
                  class="mt-1 mb-0 text-z leading-[1.45] font-semibold text-z-text-secondary"
                >
                  <slot name="description">
                    {{ description }}
                  </slot>
                </p>
              </slot>
            </div>
            <IconButton
              v-if="showClose"
              text
              :class="ns.e('close')"
              class="absolute top-7 right-7 translate-x-1/2 -translate-y-1/2 sm:top-9 sm:right-9"
              :aria-label="locale.common.close"
              size="small"
              :disabled="closing"
              @click="closeDialog"
            >
              <component :is="closeIcon ?? X" :size="16" aria-hidden="true" />
            </IconButton>
          </header>
          <div v-if="$slots.default" class="min-h-0 overflow-hidden px-3.25 py-3.25 sm:px-5.25 sm:py-5.25" :class="[ns.e('body'), bodyClass, !bodyScrollable && 'flex flex-col']">
            <Scrollbar
              v-if="bodyScrollable"
              class="h-full -mr-2 pr-2 sm:-mr-3 sm:pr-3"
            >
              <div class="p-0.75">
                <slot />
              </div>
            </Scrollbar>
            <div v-else class="flex min-h-0 flex-col p-0.75">
              <slot />
            </div>
          </div>
          <footer
            v-if="$slots.footer"
            class="flex shrink-0 flex-wrap justify-end gap-2 px-4 pb-4 sm:gap-3 sm:px-6 sm:pb-6"
            :class="[ns.e('footer'), footerClass, !$slots.default && 'pt-4 sm:pt-6']"
          >
            <slot name="footer" :close="closeDialog" />
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 遮罩在外层采样页面，与面板整体淡入淡出，避免分层过渡时底色透过面板闪动 */
.z-modal-enter-active,
.z-modal-leave-active {
  transition: opacity var(--z-motion-base) var(--z-ease-enter);
}

.z-modal-leave-active {
  transition-timing-function: var(--z-ease-leave);
}

.z-modal-enter-active .z-modal-panel,
.z-modal-leave-active .z-modal-panel {
  transition-property: transform;
  transition-duration: inherit;
  transition-timing-function: inherit;
}

.z-modal-enter-from,
.z-modal-leave-to {
  opacity: 0;
}

.z-modal-enter-from .z-modal-panel {
  transform: translate3d(0, 8px, 0) scale(0.985);
}

.z-modal-leave-to .z-modal-panel {
  transform: translate3d(0, 4px, 0) scale(0.99);
}

.z-modal-header--draggable {
  cursor: move;
  touch-action: none;
  user-select: none;
}

.z-modal-panel--dragging .z-modal-header {
  cursor: grabbing;
}
</style>
