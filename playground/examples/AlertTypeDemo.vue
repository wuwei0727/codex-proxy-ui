<script setup lang="ts">
import { ZAlert } from '@codex-proxy/ui'
</script>

<template>
  <div class="grid gap-3">
    <ZAlert title="用量每天零点更新" show-icon :closable="false" />
    <ZAlert type="primary" title="有新版本可用" show-icon :closable="false" />
    <ZAlert type="success" title="配置已保存" show-icon :closable="false" />
    <ZAlert type="warning" title="剩余额度不足 10%" show-icon :closable="false" />
    <ZAlert type="error" title="文件格式不正确" description="请选择 CSV 文件" show-icon :closable="false" />
  </div>
</template>
