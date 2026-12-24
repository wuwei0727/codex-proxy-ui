<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZMessage } from '@codex-proxy/ui/message'
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <ZButton type="primary" plain @click="ZMessage.primary('已切换工作区')">
      主要
    </ZButton>
    <ZButton type="success" plain @click="ZMessage.success('设置已保存')">
      成功
    </ZButton>
    <ZButton type="info" plain @click="ZMessage('没有新的更改')">
      信息
    </ZButton>
    <ZButton type="warning" plain @click="ZMessage.warning('请先选择文件')">
      警告
    </ZButton>
    <ZButton type="danger" plain @click="ZMessage.error('文件格式不受支持')">
      错误
    </ZButton>
  </div>
</template>
