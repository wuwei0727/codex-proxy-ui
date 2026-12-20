<script setup lang="ts">
import { ZButton, ZEmpty, ZTag } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const created = shallowRef(false)
</script>

<template>
  <ZEmpty v-if="!created" title="暂无分组" description="创建分组后可以按环境管理账号">
    <template #action>
      <ZButton type="primary" @click="created = true">
        创建默认分组
      </ZButton>
    </template>
  </ZEmpty>
  <div v-else class="flex flex-wrap items-center justify-between gap-3">
    <ZTag type="primary">
      默认分组
    </ZTag>
    <ZButton text @click="created = false">
      撤销创建
    </ZButton>
  </div>
</template>
