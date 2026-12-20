<script setup lang="ts">
import { ZTag } from '@codex-proxy/ui'
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <ZTag>草稿</ZTag>
    <ZTag type="primary">
      待审核
    </ZTag>
    <ZTag type="info">
      已排队
    </ZTag>
    <ZTag type="success">
      已完成
    </ZTag>
    <ZTag type="warning">
      部分完成
    </ZTag>
    <ZTag type="danger">
      失败
    </ZTag>
  </div>
</template>
