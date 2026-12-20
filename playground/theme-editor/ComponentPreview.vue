<script setup lang="ts">
import type { ThemeTokens } from '@codex-proxy/ui/theme'
import { defineTableColumns, ZButton, ZCard, ZCheckbox, ZIconButton, ZInput, ZPagination, ZProgress, ZSelect, ZSlider, ZSwitch, ZTable, ZTag } from '@codex-proxy/ui'
import { Bell, BookOpen, CodeXml, GitPullRequest, Plus, Search, Star } from '@lucide/vue'
import QuotaScene from './QuotaScene.vue'

defineProps<{ tokens: ThemeTokens }>()

const colors = [
  { name: '主色', key: 'color-primary', tone: 'bg-z-primary-container text-z-primary-on-container' },
  { name: '成功', key: 'color-success', tone: 'bg-z-success-container text-z-success-on-container' },
  { name: '警告', key: 'color-warning', tone: 'bg-z-warning-container text-z-warning-on-container' },
  { name: '错误', key: 'color-error', tone: 'bg-z-error-container text-z-error-on-container' },
] as const
const rows = [
  {
    name: '代码助手',
    icon: CodeXml,
    state: '运行中',
    type: 'success' as const,
    usage: 72,
  },
  {
    name: '文档问答',
    icon: BookOpen,
    state: '待审核',
    type: 'warning' as const,
    usage: 45,
  },
  {
    name: '代码审查',
    icon: GitPullRequest,
    state: '已暂停',
    type: 'danger' as const,
    usage: 26,
  },
]
const options = [
  { label: '全部状态', value: 'all' },
  ...rows.map(({ state }) => ({ label: state, value: state })),
]
const columns = defineTableColumns<typeof rows[number]>([
  { key: 'name', label: '项目' },
  { key: 'usage', label: '额度使用率' },
  { key: 'state', label: '状态', align: 'right' },
])
</script>

<template>
  <main class="grid min-w-0 flex-1 content-start gap-5 px-9 py-8">
    <h1 class="text-2xl font-extrabold">
      组件概览
    </h1>
    <section aria-label="主题颜色" class="grid grid-cols-4 gap-3">
      <div v-for="color in colors" :key="color.key" class="flex items-center justify-center gap-2 rounded-z py-3 text-z font-semibold" :class="color.tone">
        <span class="size-4 rounded-full" :style="{ backgroundColor: tokens[color.key] }" />
        {{ color.name }}
        <span class="font-mono text-z-xs">{{ tokens[color.key] }}</span>
      </div>
    </section>
    <div class="grid min-w-0 grid-cols-2 gap-4">
      <ZCard header="操作与反馈">
        <div class="flex flex-wrap items-center gap-2.5">
          <ZButton type="primary" :icon="Plus">
            新建项目
          </ZButton>
          <ZButton :icon="Bell">
            用量提醒
          </ZButton>
          <ZIconButton variant="solid" aria-label="收藏" :icon="Star" />
        </div>
        <div class="mt-5 flex flex-wrap items-center gap-2.5">
          <ZTag type="primary">
            默认项目
          </ZTag>
          <ZTag v-for="row in rows" :key="row.state" :type="row.type">
            {{ row.state }}
          </ZTag>
        </div>
      </ZCard>
      <ZCard header="表单控件">
        <div class="grid grid-cols-[minmax(0,1fr)_140px] gap-3">
          <ZInput placeholder="搜索项目" aria-label="搜索项目">
            <template #prefix>
              <Search :size="16" />
            </template>
          </ZInput>
          <ZSelect model-value="all" :options="options" aria-label="项目状态" />
        </div>
        <div class="mt-5 flex items-center gap-5">
          <ZSwitch :model-value="true" label="创建通知" />
          <ZCheckbox :model-value="false" label="隐藏已暂停" />
        </div>
      </ZCard>
    </div>
    <div class="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-4">
      <ZCard header="项目列表">
        <div class="h-[calc(var(--z-table-row-height)*3+40px)]">
          <ZTable :columns="columns" :data="rows" stripe>
            <template #name="{ row }">
              <div class="flex items-center gap-3">
                <span class="grid size-8 place-items-center rounded-z bg-z-primary-container text-z-primary-on-container">
                  <component :is="row.icon" :size="18" />
                </span>
                {{ row.name }}
              </div>
            </template>
            <template #usage="{ row }">
              <ZProgress :percentage="row.usage" class="max-w-40" />
            </template>
            <template #state="{ row }">
              <ZTag :type="row.type">
                {{ row.state }}
              </ZTag>
            </template>
          </ZTable>
        </div>
        <template #footer>
          <ZPagination :current-page="1" :page-size="3" :page-sizes="[3, 6, 9]" :total="9" />
        </template>
      </ZCard>
      <ZCard padding="none" class="flex flex-col self-stretch">
        <div class="relative isolate flex min-h-[144px] flex-1 flex-col justify-center gap-1 overflow-hidden px-5 text-white">
          <QuotaScene />
          <h2 class="relative font-semibold">
            周额度使用率
          </h2>
          <strong class="relative text-3xl font-extrabold">61.4%</strong>
        </div>
        <div class="grid gap-5 p-6">
          <ZSwitch :model-value="true" label="每日用量提醒" />
          <div class="flex items-center gap-4">
            <ZSlider class="min-w-0 flex-1" :model-value="75" aria-label="提醒阈值" unit="%" />
            <strong class="text-z-primary-text">75%</strong>
          </div>
          <ZButton type="primary" :icon="Bell">
            设置提醒
          </ZButton>
        </div>
      </ZCard>
    </div>
  </main>
</template>
