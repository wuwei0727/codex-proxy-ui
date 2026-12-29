<script setup lang="ts">
import { ZConfigProvider, ZForm, ZFormItem, ZInput, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const enabled = shallowRef(true)
const wrap = shallowRef(false)
const timeout = shallowRef('30')
</script>

<template>
  <div class="grid w-full max-w-80 gap-4">
    <ZSwitch v-model="enabled" label="区域内单行显示说明" />
    <ZSwitch v-model="wrap" label="此表单始终换行" />
    <ZConfigProvider :form="{ showDescriptionOverflowTooltip: enabled }">
      <ZForm :show-description-overflow-tooltip="wrap ? false : undefined">
        <ZFormItem label="等待超时" description="从请求第一次进入队列时开始计时，重试时不会重置已等待的时间">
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
