<script setup lang="ts">
import type { ButtonGroupProps } from '../types'
import { provide } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { buttonGroupKey } from '../context'

const props = withDefaults(defineProps<ButtonGroupProps>(), { direction: 'horizontal' })
const ns = useNamespace('button-group')
provide(buttonGroupKey, props)
</script>

<template>
  <div
    role="group"
    class="inline-flex max-w-full gap-px align-middle [&>*:focus-visible]:relative [&>*:focus-visible]:z-1"
    :class="[
      ns.b(), ns.m(direction),
      direction === 'vertical'
        ? 'flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none'
        : '[&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none',
    ]"
  >
    <slot />
  </div>
</template>
