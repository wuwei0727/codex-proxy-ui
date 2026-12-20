<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZTooltip } from '@codex-proxy/ui/tooltip'
import { shallowRef } from 'vue'

const anchor = shallowRef<HTMLElement>()
const visible = shallowRef(false)
function toggle(event: MouseEvent) {
  const target = event.currentTarget as HTMLElement
  visible.value = !visible.value || anchor.value !== target
  anchor.value = target
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <ZButton v-for="field in ['输入', '输出']" :key="field" @click="toggle">
      {{ field }}
    </ZButton>
    <ZTooltip v-model:visible="visible" virtual-triggering :trigger="[]" :virtual-ref="anchor" placement="top">
      <template #content>
        {{ anchor?.textContent?.trim() }}价格按每百万 token 计算
      </template>
    </ZTooltip>
  </div>
</template>
