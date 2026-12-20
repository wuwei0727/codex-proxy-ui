<script setup lang="ts">
import { ZInput } from '@codex-proxy/ui/input'
import { shallowRef } from 'vue'

const order = shallowRef('001234567890')

function parseOrder(text: string) {
  return text.replace(/\D/g, '').slice(0, 12)
}

function formatOrder(value: string) {
  return value.replace(/(\d{4})(?=\d)/g, '$1 ')
}
</script>

<template>
  <ZInput v-model="order" :formatter="formatOrder" :parser="parseOrder" inputmode="numeric" aria-label="订单编号" placeholder="输入订单编号" clearable />
  <output aria-label="订单编号原值" class="text-z-text-secondary">提交值 {{ order || '为空' }}</output>
</template>
