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
const titleClass = ns.e('title')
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
          :class="ns.e('backdrop')"
          @click="handleClose"
        />
        <section
          ref="panel"
          :class="[ns.b(), ns.m(direction), ns.is('open', visible), placement[direction]]"
          v-bind="$attrs"
          :style="panelStyle"
          role="dialog"
          aria-modal="true"
          :aria-label="title || undefined"
          :aria-labelledby="!title && withHeader ? titleId : undefined"
          :aria-describedby="bodyId"
          tabindex="-1"
        >
          <header v-if="withHeader" :class="[ns.e('header'), headerClass]">
            <div class="min-w-0 flex-1">
              <slot name="header" :title-id="titleId" :title-class="titleClass" :close="handleClose">
                <span :id="titleId" role="heading" :aria-level="Number(headerAriaLevel)" :class="titleClass">{{ title }}</span>
              </slot>
            </div>
            <IconButton v-if="showClose" text :class="ns.e('close')" size="small" :aria-label="locale.common.close" :disabled="closing" @click="handleClose">
              <component :is="closeIcon ?? X" :size="16" aria-hidden="true" />
            </IconButton>
          </header>
          <div :id="bodyId" :class="[ns.e('body'), bodyClass]">
            <Scrollbar :class="ns.e('scrollbar')">
              <div class="p-0.75">
                <slot />
              </div>
            </Scrollbar>
          </div>
          <footer v-if="$slots.footer" :class="[ns.e('footer'), footerClass]">
            <slot name="footer" />
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.z-fade-enter-active > .z-drawer,
.z-fade-leave-active > .z-drawer {
  transition-property: translate;
  transition-duration: inherit;
  transition-timing-function: inherit;
}

.z-fade-enter-from > .z-drawer,
.z-fade-leave-to > .z-drawer {
  translate: var(--drawer-offset);
}
</style>
