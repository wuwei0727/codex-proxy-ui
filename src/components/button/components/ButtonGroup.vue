<script setup lang="ts">
import type { ButtonGroupProps } from '../types'
import { provide } from 'vue'
import { buttonGroupKey } from '../context'

const props = withDefaults(defineProps<ButtonGroupProps>(), { direction: 'horizontal' })
provide(buttonGroupKey, props)
</script>

<template>
  <div
    role="group"
    class="inline-flex max-w-full gap-px align-middle [&>*:focus-visible]:relative [&>*:focus-visible]:z-1"
    :class="direction === 'vertical'
      ? 'flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none'
      : '[&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none'"
  >
    <slot />
  </div>
</template>
