<script setup lang="ts">
import { ZButton, ZEmpty, ZInput, ZTag } from '@codex-proxy/ui'
import { Search } from '@lucide/vue'
import { computed, shallowRef } from 'vue'

const groups = ['开发组', '测试组', '生产组']
const keyword = shallowRef('预发布')
const matches = computed(() => groups.filter(group => group.includes(keyword.value.trim())))
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZInput v-model="keyword" aria-label="查找分组" placeholder="查找分组" clearable :prefix-icon="Search" />
    <div v-if="matches.length" class="flex flex-wrap gap-2">
      <ZTag v-for="group in matches" :key="group">
        {{ group }}
      </ZTag>
    </div>
    <ZEmpty v-else size="small" surface="none" title="没有匹配的分组" :icon="Search">
      <template #action>
        <ZButton link type="primary" @click="keyword = ''">
          清除筛选
        </ZButton>
      </template>
    </ZEmpty>
  </div>
</template>
