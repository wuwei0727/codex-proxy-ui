<script setup lang="ts">
import { ZCheckbox, ZCheckboxGroup } from '@codex-proxy/ui/checkbox'
import { ref } from 'vue'

const selected = ref(['errors'])
</script>

<template>
  <ZCheckboxGroup v-model="selected" aria-label="通知类型" :min="1" :max="2">
    <ZCheckbox value="errors" label="请求失败" />
    <ZCheckbox value="quota" label="额度不足" />
    <ZCheckbox value="updates">
      版本更新
    </ZCheckbox>
    <ZCheckbox value="summary" label="每周摘要" disabled />
  </ZCheckboxGroup>
</template>
