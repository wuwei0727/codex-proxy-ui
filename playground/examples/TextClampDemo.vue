<script setup lang="ts">
import { ZButton, ZText } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const expanded = shallowRef(false)
</script>

<template>
  <div class="max-w-72">
    <ZText tag="p" class="m-0" :line-clamp="expanded ? undefined : 2">
      每周一生成上一周的用量报告，按环境汇总请求数、成功率和平均响应时间。查看单个分组时，可以继续按日期筛选，并将当前结果导出为 CSV 文件。
    </ZText>
    <ZButton type="primary" link class="mt-2" :aria-expanded="expanded" @click="expanded = !expanded">
      {{ expanded ? '收起' : '展开全文' }}
    </ZButton>
  </div>
</template>
