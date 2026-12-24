<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZStep, ZSteps } from '@codex-proxy/ui/steps'
import { FileCheck, Upload } from '@lucide/vue'
import { shallowRef } from 'vue'

const active = shallowRef(1)
const vertical = shallowRef(false)
</script>

<template>
  <div class="grid gap-5">
    <ZSteps
      :active="active"
      :direction="vertical ? 'vertical' : 'horizontal'"
      :align-center="!vertical"
      finish-status="success"
      aria-label="文件导入"
    >
      <ZStep title="选择文件" description="选择数据来源" />
      <ZStep title="校验" :icon="FileCheck">
        <template #description>
          确认字段与格式
        </template>
      </ZStep>
      <ZStep title="导入" description="写入数据">
        <template #icon>
          <Upload :size="16" />
        </template>
      </ZStep>
    </ZSteps>
    <div class="flex flex-wrap gap-2">
      <ZButton :disabled="active === 0" @click="active--">
        上一步
      </ZButton>
      <ZButton type="primary" @click="active = (active + 1) % 4">
        {{ active === 3 ? '重新开始' : '下一步' }}
      </ZButton>
      <ZButton @click="vertical = !vertical">
        {{ vertical ? '水平排列' : '垂直排列' }}
      </ZButton>
    </div>
  </div>
</template>
