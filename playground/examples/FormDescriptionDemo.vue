<script setup lang="ts">
import { ZConfigProvider, ZForm, ZFormItem, ZInput, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const enabled = shallowRef(true)
const wrap = shallowRef(false)
const timeout = shallowRef('30')
</script>

<template>
  <div class="grid w-full max-w-60 gap-4">
    <ZSwitch v-model="enabled" label="标签和说明单行显示" />
    <ZSwitch v-model="wrap" label="此表单始终换行" />
    <ZConfigProvider :form="{ showOverflowTooltip: enabled }">
      <ZForm :show-overflow-tooltip="wrap ? false : undefined">
        <ZFormItem label="单次请求在账号队列中累计等待的最长时间" description="从请求第一次进入队列时开始计时，重试时不会重置已等待的时间">
          <ZInput v-model="timeout" type="number">
            <template #suffix>
              秒
            </template>
          </ZInput>
        </ZFormItem>
      </ZForm>
    </ZConfigProvider>
  </div>
</template>
