<script setup lang="ts">
import { useNamespace } from '../../shared/composables/useNamespace'

defineProps<{
  title: string
  description?: string
}>()
const ns = useNamespace('page-header')
</script>

<template>
  <header
    :class="ns.b()"
  >
    <div :class="ns.e('content')">
      <h1 :class="ns.e('title')">
        {{ title }}
      </h1>
      <p
        v-if="description || $slots.description"
        :class="ns.e('description')"
      >
        <slot name="description">
          {{ description }}
        </slot>
      </p>
    </div>
    <div
      v-if="$slots.actions"
      :class="ns.e('actions')"
    >
      <slot name="actions" />
    </div>
  </header>
</template>
