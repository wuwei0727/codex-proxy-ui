<script setup lang="ts">
import type { DividerProps } from './types'

withDefaults(defineProps<DividerProps>(), {
  direction: 'horizontal',
  contentPosition: 'center',
})
</script>

<template>
  <div
    role="separator"
    :aria-orientation="direction"
    :class="direction === 'vertical'
      ? 'mx-2 inline-block h-[1em] shrink-0 border-l-2 border-z-split align-middle'
      : 'my-4 flex w-full min-w-0 items-center gap-3 text-z-sm text-z-text-secondary'"
    :style="direction === 'vertical' ? { borderLeftStyle: borderStyle ?? 'solid' } : undefined"
  >
    <template v-if="direction === 'horizontal'">
      <span
        aria-hidden="true"
        class="border-t-2 border-z-split"
        :class="$slots.default && contentPosition === 'left' ? 'w-5' : 'flex-1'"
        :style="{ borderTopStyle: borderStyle ?? 'solid' }"
      />
      <template v-if="$slots.default">
        <span class="min-w-0 wrap-anywhere">
          <slot />
        </span>
        <span
          aria-hidden="true"
          class="border-t-2 border-z-split"
          :class="contentPosition === 'right' ? 'w-5' : 'flex-1'"
          :style="{ borderTopStyle: borderStyle ?? 'solid' }"
        />
      </template>
    </template>
  </div>
</template>
