<script setup lang="ts">
import type { ButtonTarget } from '../../shared/composables/useButtonControl'
import type { ComponentSize } from '../../shared/types'
import type { ButtonProps } from './types'
import { LoaderCircle } from '@lucide/vue'
import { computed, Text, useTemplateRef } from 'vue'
import { useButtonControl } from '../../shared/composables/useButtonControl'

const props = withDefaults(defineProps<ButtonProps>(), {
  disabled: undefined,
  autoInsertSpace: undefined,
  plain: undefined,
  text: undefined,
  round: undefined,
  dashed: undefined,
  type: '',
  tag: 'button',
  nativeType: 'button',
  iconPosition: 'left',
})
const emit = defineEmits<{ click: [event: MouseEvent] }>()
const slots = defineSlots<{
  icon?: () => unknown
  loading?: () => unknown
  default?: () => unknown
}>()
const { ns, size: componentSize, attributes, surface, style, exposed, buttonConfig } = useButtonControl(props, emit, useTemplateRef<ButtonTarget>('button'))

const iconSizes: Record<ComponentSize, number> = {
  small: 14,
  default: 15,
  large: 17,
}

const shouldAddSpace = computed(() => {
  if (!(props.autoInsertSpace ?? buttonConfig.value?.autoInsertSpace))
    return false
  const nodes = slots.default?.()
  if (!Array.isArray(nodes) || nodes.length !== 1 || nodes[0].type !== Text)
    return false
  return /^\p{Unified_Ideograph}{2}$/u.test(nodes[0].children.trim())
})
defineExpose({ ...exposed, shouldAddSpace })
</script>

<template>
  <component
    :is="tag" ref="button" v-bind="attributes"
    :class="[surface, ns.is('square', square), ns.is('icon-right', iconPosition === 'right')]"
    :style="style"
  >
    <span v-if="loading" :class="ns.e('loading')">
      <slot name="loading">
        <component :is="loadingIcon ?? LoaderCircle" class="animate-spin motion-reduce:animate-none" :size="iconSizes[componentSize]" aria-hidden="true" />
      </slot>
    </span>
    <span v-else-if="slots.icon || icon" :class="ns.e('icon')">
      <slot name="icon">
        <component :is="icon" :size="iconSizes[componentSize]" aria-hidden="true" />
      </slot>
    </span>
    <span v-if="slots.default" :class="[ns.e('text'), ns.is('spaced', shouldAddSpace)]">
      <slot />
    </span>
  </component>
</template>
