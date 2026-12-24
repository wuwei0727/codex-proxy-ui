<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZTour, ZTourStep } from '@codex-proxy/ui/tour'
import { FilePlus2, FolderOpen, Share2 } from '@lucide/vue'
import { shallowRef, useTemplateRef } from 'vue'

const open = shallowRef(false)
const create = useTemplateRef('create')
const share = useTemplateRef('share')
const result = shallowRef('选择一项操作')
</script>

<template>
  <div class="grid justify-items-start gap-4">
    <ZButton type="primary" @click="open = true">
      开始引导
    </ZButton>
    <div class="flex flex-wrap items-center gap-3">
      <span ref="create" class="inline-flex">
        <ZButton :icon="FilePlus2" @click="result = '已新建草稿'">新建</ZButton>
      </span>
      <ZButton id="tour-open-file" :icon="FolderOpen" @click="result = '已打开最近文档'">
        打开
      </ZButton>
      <span ref="share" class="inline-flex">
        <ZButton :icon="Share2" @click="result = '已生成分享链接'">分享</ZButton>
      </span>
    </div>
    <span class="text-z-sm text-z-text-secondary" role="status">{{ result }}</span>
    <ZTour v-model="open" :gap="{ offset: 5, radius: 10 }">
      <ZTourStep :target="create" title="新建文档" description="从空白草稿开始。试着点击高亮的「新建」按钮。" />
      <ZTourStep target="#tour-open-file" title="继续编辑" description="从最近打开的文档中恢复进度。" placement="top" />
      <ZTourStep :target="() => share" title="邀请协作者" description="生成一个链接，邀请同事一起审阅文档。" />
    </ZTour>
  </div>
</template>
