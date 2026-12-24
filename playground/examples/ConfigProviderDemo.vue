<script setup lang="ts">
import { ZButton, ZCard, ZConfigProvider, ZLink, ZPopover, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const round = shallowRef(true)
</script>

<template>
  <ZConfigProvider
    size="small"
    :z-index="3000"
    :button="{ type: 'primary', round, autoInsertSpace: true }"
    :card="{ shadow: 'hover' }"
    :link="{ type: 'primary', underline: 'never' }"
  >
    <div class="rounded-z-lg bg-z-bg-layout p-4">
      <ZCard padding="compact">
        <div class="flex flex-wrap items-center gap-3">
          <ZSwitch v-model="round" label="圆角按钮" />
          <ZPopover placement="bottom-start" role="dialog" aria-label="按钮预览">
            <template #reference>
              <ZButton>
                预览
              </ZButton>
            </template>
            <template #default="{ close }">
              <div class="flex items-center gap-3 p-3">
                <span>弹层内沿用外层按钮配置</span>
                <ZButton @click="close">
                  关闭
                </ZButton>
              </div>
            </template>
          </ZPopover>
          <ZConfigProvider :button="{ type: 'default' }">
            <ZButton :disabled="round" @click="round = true">
              重置
            </ZButton>
            <ZLink href="#api">
              查看属性
            </ZLink>
          </ZConfigProvider>
        </div>
      </ZCard>
    </div>
  </ZConfigProvider>
</template>
