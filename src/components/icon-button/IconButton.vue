<script setup lang="ts">
import type { ButtonTarget } from '../../shared/composables/useButtonControl'
import type { ComponentSize } from '../../shared/types'
import type { ButtonBaseProps } from '../button/types'
import { LoaderCircle, setLucideProps, useLucideProps } from '@lucide/vue'
import { useTemplateRef } from 'vue'
import { useButtonControl } from '../../shared/composables/useButtonControl'

const props = withDefaults(
  defineProps<ButtonBaseProps & { ariaLabel?: string, pressed?: boolean }>(),
  {
    tag: 'button',
    loading: false,
    disabled: undefined,
    pressed: undefined,
    type: '',
    nativeType: 'button',
  },
)
const emit = defineEmits<{ click: [event: MouseEvent] }>()

defineSlots<{
  loading?: () => unknown
  default?: () => unknown
}>()

const { ns, size: componentSize, attributes, surface, style, exposed } = useButtonControl(props, emit, useTemplateRef<ButtonTarget>('button'), true)

const iconSizes: Record<ComponentSize, number> = {
  small: 14,
  default: 16,
  large: 18,
}

// 只提供默认值，保留图标自身的 size 和尺寸类，避免 CSS 覆盖调用方设置。
setLucideProps({
  ...useLucideProps(),
  get size() {
    return iconSizes[componentSize.value]
  },
})

defineExpose(exposed)
</script>

<template>
  <component
    :is="tag" ref="button" v-bind="attributes"
    :class="[surface, ns.is('pressed', pressed)]"
    :style="style"
    :aria-label="ariaLabel"
    :aria-pressed="pressed"
  >
    <span
      v-if="loading"
      :class="ns.e('loading')"
    >
      <slot name="loading">
        <component :is="loadingIcon ?? LoaderCircle" class="animate-spin motion-reduce:animate-none" aria-hidden="true" />
      </slot>
    </span>
    <span v-else :class="ns.e('icon')">
      <slot>
        <component :is="icon" v-if="icon" aria-hidden="true" />
      </slot>
    </span>
  </component>
</template>
