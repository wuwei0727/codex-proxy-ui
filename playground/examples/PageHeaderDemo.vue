<script setup lang="ts">
import { ZButton, ZPageHeader } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const onlyFailed = shallowRef(false)
</script>

<template>
  <ZPageHeader title="请求记录" :description="onlyFailed ? '失败 4 次' : '共 100 次，失败 4 次'">
    <template #actions>
      <ZButton size="small" :type="onlyFailed ? 'primary' : 'default'" :aria-pressed="onlyFailed" @click="onlyFailed = !onlyFailed">
        只看失败
      </ZButton>
    </template>
  </ZPageHeader>
</template>
