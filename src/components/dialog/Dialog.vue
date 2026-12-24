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
        role="presentation"
        :class="[ns.e('overlay'), ns.is('fullscreen', fullscreen), modalClass]"
        :style="{ zIndex }"
        @keydown="handleKeydown"
      >
        <button
          type="button"
          tabindex="-1"
          :aria-label="locale.dialog.close"
          :disabled="!closeOnClickModal || closing"
          :class="ns.e('backdrop')"
          @click="closeDialog"
        />
        <section
          ref="panel"
          :class="[
            ns.b(),
            ns.m(type),
            ns.is('open', visible),
            ns.is('fullscreen', fullscreen),
            ns.is('draggable', draggable && !fullscreen),
            ns.is('dragging', isDragging),
            $attrs.class,
          ]"
          :style="panelStyle"
          :role="role"
          aria-modal="true"
          :aria-labelledby="titleId"
          :aria-describedby="description || $slots.description ? descriptionId : undefined"
          tabindex="-1"
        >
          <header
            :class="[ns.e('header'), ns.is('described', !!(description || $slots.description)), headerClass]"
            @pointerdown="handlePointerDown"
          >
            <span
              v-if="type !== 'default'"
              :class="[ns.e('icon'), !$slots.icon && ns.em('icon', type)]"
            >
              <slot name="icon">
                <component :is="iconMap[type]" :size="18" />
              </slot>
            </span>
            <div :class="ns.e('heading')">
              <slot name="header" :title-id="titleId" :close="closeDialog">
                <h2 :id="titleId" :class="ns.e('title')">
                  {{ title }}
                </h2>
                <p
                  v-if="description || $slots.description"
                  :id="descriptionId"
                  :class="ns.e('description')"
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
              :aria-label="locale.common.close"
              size="small"
              :disabled="closing"
              @click="closeDialog"
            >
              <component :is="closeIcon ?? X" :size="16" aria-hidden="true" />
            </IconButton>
          </header>
          <div v-if="$slots.default" :class="[ns.e('body'), ns.is('scrollable', bodyScrollable), bodyClass]">
            <Scrollbar
              v-if="bodyScrollable"
              :class="ns.e('scrollbar')"
            >
              <div :class="ns.e('content')">
                <slot />
              </div>
            </Scrollbar>
            <div v-else :class="ns.e('content')">
              <slot />
            </div>
          </div>
          <footer
            v-if="$slots.footer"
            :class="[ns.e('footer'), footerClass]"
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

.z-modal-enter-active > .z-dialog,
.z-modal-leave-active > .z-dialog {
  transition-property: transform;
  transition-duration: inherit;
  transition-timing-function: inherit;
}

.z-modal-enter-from,
.z-modal-leave-to {
  opacity: 0;
}

.z-modal-enter-from > .z-dialog {
  transform: translate3d(0, 8px, 0) scale(0.985);
}

.z-modal-leave-to > .z-dialog {
  transform: translate3d(0, 4px, 0) scale(0.99);
}
</style>
