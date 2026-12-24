<script setup lang="ts">
import type { BacktopProps } from './types'
import { ArrowUp } from '@lucide/vue'
import { useEventListener, usePreferredReducedMotion } from '@vueuse/core'
import { shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useNamespace } from '../../shared/composables/useNamespace'
import { useScrollTarget } from '../../shared/composables/useScrollTarget'

const props = withDefaults(defineProps<BacktopProps>(), {
  target: '',
  visibilityHeight: 200,
  right: 40,
  bottom: 40,
})
const emit = defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{ default?: () => unknown }>()
const ns = useNamespace('backtop')
const locale = useLocale()
const motion = usePreferredReducedMotion()
const { target, element } = useScrollTarget(() => props.target)
const button = useTemplateRef('button')
const visible = shallowRef(false)

function update() {
  const container = element.value
  visible.value = !!container && container.scrollTop >= props.visibilityHeight
  if (!visible.value && button.value === document.activeElement)
    container?.focus({ preventScroll: true })
}

watch([
  element,
  () => props.visibilityHeight,
], update, { flush: 'post' })
useEventListener(target, 'scroll', update, { passive: true })

function backToTop(event: MouseEvent) {
  target.value?.scrollTo({
    top: 0,
    behavior: motion.value === 'reduce'
      ? 'instant'
      : 'smooth',
  })
  emit('click', event)
}
</script>

<template>
  <Transition name="z-fade">
    <button
      v-if="visible"
      ref="button"
      type="button"
      :class="ns.b()"
      :aria-label="$slots.default ? undefined : locale.backtop.label"
      :style="{ right: `${right}px`, bottom: `${bottom}px` }"
      @click.stop="backToTop"
    >
      <slot>
        <ArrowUp :size="16" aria-hidden="true" />
      </slot>
    </button>
  </Transition>
</template>
