<script setup lang="ts">
import { ZIconPicker, ZSwitch } from '@codex-proxy/ui'
import { Calendar, Clock, ListChecks } from '@lucide/vue'
import { computed, shallowRef } from 'vue'

const locked = shallowRef(false)
const value = shallowRef<string | undefined>('calendar')
const options = [
  { value: 'calendar', label: '日历', icon: Calendar },
  { value: 'clock', label: '时钟', icon: Clock },
]
const icon = computed(() => options.find(item => item.value === value.value)?.icon ?? ListChecks)
</script>

<template>
  <div class="demo-row">
    <ZIconPicker v-model="value" class="w-56" :options="options" :disabled="locked" clearable aria-label="任务图标" placeholder="使用默认图标" />
    <ZSwitch v-model="locked" label="锁定图标" />
  </div>
  <output aria-label="任务图标预览" class="flex items-center gap-2">
    <component :is="icon" :size="16" aria-hidden="true" />
    今日任务
  </output>
</template>
