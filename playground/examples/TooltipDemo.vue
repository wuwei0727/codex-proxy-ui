<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZTooltip } from '@codex-proxy/ui/tooltip'
import { Info } from '@lucide/vue'
</script>

<template>
  <ZTooltip content="价格以每百万 token 计" placement="top" :show-after="300">
    <ZButton link :icon="Info" icon-position="right">
      计价说明
    </ZButton>
  </ZTooltip>
</template>
