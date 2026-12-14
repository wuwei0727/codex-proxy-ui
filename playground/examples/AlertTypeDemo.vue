<script setup lang="ts">
import { ZAlert } from '@codex-proxy/ui'
</script>

<template>
  <ZAlert type="info" title="每天零点更新用量" show-icon />
  <ZAlert type="success" title="配置已保存" show-icon />
  <ZAlert type="warning" title="剩余额度不足 10%" show-icon />
  <ZAlert type="error" title="文件格式不正确" show-icon />
</template>
