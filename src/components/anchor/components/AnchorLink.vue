<script setup lang="ts">
import type { AnchorLinkProps } from '../types'
import { computed, inject, watchPostEffect } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { anchorKey } from '../context'

const props = defineProps<AnchorLinkProps>()
defineSlots<{ 'default'?: () => unknown, 'sub-link'?: () => unknown }>()
const ns = useNamespace('anchor')
const anchor = inject(anchorKey, null)
const active = computed(() => !!props.href && anchor?.current.value === props.href)
watchPostEffect((onCleanup) => {
  if (anchor && props.href)
    onCleanup(anchor.register(props.href))
})
</script>

<template>
  <div :class="ns.e('item')">
    <a
      :href="href"
      :class="[ns.e('link'), ns.is('active', active)]"
      :aria-current="active ? 'location' : undefined"
      @click="anchor?.click($event, href)"
    >
      <slot>{{ title }}</slot>
    </a>
    <div v-if="$slots['sub-link'] && anchor?.props.direction === 'vertical'" :class="ns.e('list')">
      <slot name="sub-link" />
    </div>
  </div>
</template>
