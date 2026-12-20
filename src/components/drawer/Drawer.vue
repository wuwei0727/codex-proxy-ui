<script setup lang="ts">
import type { ModalEmits } from '../../shared/types'
import type { DrawerDirection, DrawerProps, DrawerSlots } from './types'
import { X } from '@lucide/vue'
import { computed, useId, useTemplateRef } from 'vue'
import { useLocale } from '../../locale/context'
import { useModal } from '../../shared/composables/useModal'
import { useNamespace } from '../../shared/composables/useNamespace'
import IconButton from '../icon-button/IconButton.vue'
import Scrollbar from '../scrollbar/Scrollbar.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<DrawerProps>(), {
  title: '',
  direction: 'rtl',
  size: '30%',
  withHeader: true,
  headerAriaLevel: '2',
  showClose: true,
  modal: true,
  lockScroll: true,
  closeOnClickModal: true,
  closeOnPressEscape: true,
  appendTo: 'body',
  modalClass: undefined,
  headerClass: undefined,
  bodyClass: undefined,
  footerClass: undefined,
})
const emit = defineEmits<ModalEmits>()
defineSlots<DrawerSlots>()
const ns = useNamespace('drawer')
const open = defineModel<boolean>({ default: false })
const panel = useTemplateRef<HTMLElement>('panel')
const locale = useLocale()
const titleId = useId()
const bodyId = useId()
const titleClass = `${ns.e('title')} m-0 text-lg leading-6 font-heavy text-z-text`
const { visible, rendered, closing, close: handleClose, handleKeydown, transition, zIndex } = useModal(panel, open, props, emit, {
  requestClose(done) {
    if (props.beforeClose)
      return props.beforeClose(done)
    done()
  },
})

const placement: Record<DrawerDirection, string> = {
  rtl: 'inset-y-0 right-0 h-full rounded-l-z-modal [--drawer-offset:100%_0]',
  ltr: 'inset-y-0 left-0 h-full rounded-r-z-modal [--drawer-offset:-100%_0]',
  ttb: 'inset-x-0 top-0 w-full rounded-b-z-modal [--drawer-offset:0_-100%]',
  btt: 'inset-x-0 bottom-0 w-full rounded-t-z-modal [--drawer-offset:0_100%]',
}
const panelStyle = computed(() => {
  const size = typeof props.size === 'number' || /^\d+(?:\.\d+)?$/.test(props.size)
    ? `${props.size}px`
    : props.size
  return props.direction === 'rtl' || props.direction === 'ltr'
    ? { width: size }
    : { height: size }
})

defineExpose({ handleClose })
</script>

<template>
  <Teleport :to="appendTo" :disabled="appendTo === 'body' && !appendToBody">
    <Transition name="z-fade" persisted v-bind="transition">
      <div
        v-if="rendered"
        v-show="visible"
        :inert="!visible"
        role="presentation"
        class="fixed inset-x-0 top-(--z-modal-inset-top,0px) bottom-0 overflow-clip"
        :class="[
          ns.e('overlay'),
          modalClass,
          modal && 'bg-z-bg-mask backdrop-filter-(--z-modal-mask-filter) [@media(prefers-reduced-transparency:reduce)]:backdrop-filter-none',
          !modal && modalPenetrable && 'pointer-events-none',
        ]"
        :style="{ zIndex }"
        @keydown="handleKeydown"
      >
        <button
          v-if="modal"
          type="button"
          tabindex="-1"
          :aria-label="locale.dialog.close"
          :disabled="!closeOnClickModal || closing"
          class="absolute inset-0 cursor-default border-0 bg-transparent p-0"
          @click="handleClose"
        />
        <section
          ref="panel"
          v-bind="$attrs"
          class="z-drawer-panel pointer-events-auto absolute grid max-h-full max-w-full min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-z-modal-bg shadow-z-modal"
          :class="[ns.b(), ns.m(direction), ns.is('open', visible), placement[direction]]"
          :style="panelStyle"
          role="dialog"
          aria-modal="true"
          :aria-label="title || undefined"
          :aria-labelledby="!title && withHeader ? titleId : undefined"
          :aria-describedby="bodyId"
          tabindex="-1"
        >
          <header v-if="withHeader" class="flex min-w-0 items-start gap-3 px-4 pt-4 sm:px-6 sm:pt-6" :class="[ns.e('header'), headerClass]">
            <div class="min-w-0 flex-1">
              <slot name="header" :title-id="titleId" :title-class="titleClass" :close="handleClose">
                <span :id="titleId" role="heading" :aria-level="Number(headerAriaLevel)" :class="titleClass">{{ title }}</span>
              </slot>
            </div>
            <IconButton v-if="showClose" text :class="ns.e('close')" size="small" :aria-label="locale.common.close" :disabled="closing" @click="handleClose">
              <component :is="closeIcon ?? X" :size="16" aria-hidden="true" />
            </IconButton>
          </header>
          <div :id="bodyId" class="row-start-2 min-h-0 min-w-0 overflow-hidden p-3.25 sm:p-5.25" :class="[ns.e('body'), bodyClass]">
            <Scrollbar class="h-full -mr-2 pr-2 sm:-mr-3 sm:pr-3">
              <div class="p-0.75">
                <slot />
              </div>
            </Scrollbar>
          </div>
          <footer v-if="$slots.footer" class="row-start-3 flex flex-wrap justify-end gap-2 px-4 pb-4 sm:gap-3 sm:px-6 sm:pb-6" :class="[ns.e('footer'), footerClass]">
            <slot name="footer" />
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.z-fade-enter-active .z-drawer-panel,
.z-fade-leave-active .z-drawer-panel {
  transition-property: translate;
  transition-duration: inherit;
  transition-timing-function: inherit;
}

.z-fade-enter-from .z-drawer-panel,
.z-fade-leave-to .z-drawer-panel {
  translate: var(--drawer-offset);
}
</style>
