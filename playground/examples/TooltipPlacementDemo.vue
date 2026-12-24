<script setup lang="ts">
import { ZButton, ZSwitch, ZTooltip } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const spotlight = shallowRef(false)
const sides = [
  { placement: 'top', label: '上方' },
  { placement: 'left', label: '左侧' },
  { placement: 'right', label: '右侧' },
  { placement: 'bottom', label: '下方' },
] as const
</script>

<template>
  <div class="grid justify-items-center gap-5">
    <ZSwitch v-model="spotlight" label="使用深色提示" />
    <div class="flex flex-wrap justify-center gap-2">
      <ZTooltip
        v-for="side in sides"
        :key="side.placement"
        :placement="side.placement"
        :effect="spotlight ? 'dark' : 'light'"
        :content="`首选${side.label}`"
      >
        <ZButton>{{ side.label }}</ZButton>
      </ZTooltip>
    </div>
  </div>
</template>
