<script setup lang="ts">
import { ZAutocomplete, ZFormItem } from '@codex-proxy/ui'
import { ref } from 'vue'

const city = ref('')
const cities = ['南京', '南宁', '济南', '广州'].map(value => ({ value }))

function search(query: string, done: (items: typeof cities) => void) {
  done(cities.filter(item => item.value.includes(query.trim())))
}
</script>

<template>
  <ZFormItem label="所在城市" class="w-64 max-w-full">
    <ZAutocomplete v-model="city" :fetch-suggestions="search" placeholder="输入城市名称" clearable />
  </ZFormItem>
</template>
