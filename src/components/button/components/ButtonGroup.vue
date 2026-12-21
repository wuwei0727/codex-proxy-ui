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
    :class="[ns.b(), ns.m(direction)]"
  >
    <slot />
  </div>
</template>
