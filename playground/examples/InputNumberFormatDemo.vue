<script setup lang="ts">
import { ZInputNumber } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const budget = shallowRef<number | null>(12000)
const currency = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 })
</script>

<template>
  <ZInputNumber
    v-model="budget"
    aria-label="每月预算"
    align="right"
    :controls="false"
    placeholder="不限"
    :min="0"
    :precision="2"
    :value-on-clear="null"
    :formatter="value => currency.format(Number(value))"
    :parser="value => value.replaceAll(',', '')"
  >
    <template #prefix>
      ¥
    </template>
    <template #suffix>
      / 月
    </template>
  </ZInputNumber>
  <output aria-label="每月预算" class="text-z-text-secondary">{{ budget === null ? '不限预算' : `每月预算 ${budget} 元` }}</output>
</template>
