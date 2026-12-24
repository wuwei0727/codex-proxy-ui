<script setup lang="ts">
import { ZButton, ZStep, ZSteps } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const step = shallowRef(0)
</script>

<template>
  <ZSteps :active="step" simple aria-label="创建流程">
    <ZStep title="填写" />
    <ZStep title="核对" />
    <ZStep title="完成" />
  </ZSteps>
  <div class="demo-row">
    <ZButton :disabled="step === 0" @click="step--">
      上一步
    </ZButton>
    <ZButton :disabled="step === 2" @click="step++">
      下一步
    </ZButton>
  </div>
</template>
