<script setup lang="ts">
import type { ButtonTarget } from '../../shared/composables/useButtonControl'
import type { ButtonProps } from './types'
import { LoaderCircle } from '@lucide/vue'
import { computed, Text, useTemplateRef } from 'vue'
import { useButton } from './composables/useButton'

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
const { ns, dimensions, shape, variant, attributes, surface, style, exposed, buttonConfig } = useButton(props, emit, useTemplateRef<ButtonTarget>('button'))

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
    class="inline-flex shrink-0 items-center justify-center font-bold no-underline transition-[background-color,box-shadow,color,opacity,scale,translate] motion-safe:enabled:active:translate-y-px motion-safe:enabled:active:scale-[0.985]"
    :class="[surface, dimensions.font, shape, variant === 'link' ? 'gap-1' : dimensions.gap, { 'flex-row-reverse': iconPosition === 'right' }]"
    :style="style"
  >
    <span v-if="loading" :class="ns.e('loading')" class="inline-grid shrink-0 place-items-center">
      <slot name="loading">
        <component :is="loadingIcon ?? LoaderCircle" class="animate-spin motion-reduce:animate-none" :size="dimensions.icon" aria-hidden="true" />
      </slot>
    </span>
    <span v-else-if="slots.icon || icon" :class="ns.e('icon')" class="inline-grid shrink-0 place-items-center">
      <slot name="icon">
        <component :is="icon" :size="dimensions.icon" aria-hidden="true" />
      </slot>
    </span>
    <span v-if="slots.default" class="inline-flex min-w-0 items-center justify-center gap-2" :class="[ns.e('text'), { 'me-[-0.3em] tracking-[0.3em]': shouldAddSpace }]">
      <slot />
    </span>
  </component>
</template>
