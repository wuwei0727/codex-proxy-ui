<script setup lang="ts">
import { defineTableColumns, ZButton, ZCard, ZInput, ZProgress, ZSegmented, ZTable } from '@codex-proxy/ui'
import { ArrowUpRight, CalendarDays, ChevronDown, Download, Search } from '@lucide/vue'
import { apps, chartPath, days, dayTotals } from '../examples/useSampleUsage'

const periods = [
  { label: '按日', value: 'day' },
  { label: '按周', value: 'week' },
]
const monday = new Date()
monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7)
const dates = days.map((_, index) => {
  const day = new Date(monday)
  day.setDate(monday.getDate() + index)
  return `${day.getMonth() + 1}/${day.getDate()}`
})

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

const current = dayTotals('current')
const previous = dayTotals('last')
const total = sum(current)
const change = ((total / sum(previous) - 1) * 100).toFixed(1)
const peak = Math.max(...current)
const weeklyLimit = 700
const quota = Math.round(total / weeklyLimit * 1000) / 10
const currentLine = chartPath(current)
const previousLine = chartPath(previous)
const rows = apps.map((app) => {
  const amount = sum(app.current)
  return {
    ...app,
    tokens: amount * 10000,
    share: Math.round(amount / total * 1000) / 10,
    change: (amount / sum(app.last) - 1) * 100,
    points: app.current.map((value, i) => [i * 16 + 2, 35 - value * 0.58].join(',')).join(' '),
  }
})
const columns = defineTableColumns<typeof rows[number]>([
  { key: 'name', label: '应用' },
  { key: 'points', label: '七日趋势' },
  { key: 'share', label: '用量占比' },
  {
    key: 'tokens',
    label: 'Token 用量',
    kind: 'numeric',
    sortable: true,
    formatter: value => Number(value).toLocaleString('zh-CN'),
  },
  { key: 'change', label: '较上周', align: 'right' },
])
</script>

<template>
  <main class="flex min-w-0 flex-1 flex-col gap-5 px-9 py-8">
    <div class="flex items-center gap-3">
      <h1 class="mr-auto text-2xl font-extrabold">
        用量概览
      </h1>
      <ZButton size="small" :icon="CalendarDays">
        本周 {{ dates[0] }} – {{ dates[6] }}
        <ChevronDown :size="14" />
      </ZButton>
      <ZButton size="small" type="primary" :icon="Download">
        导出报表
      </ZButton>
    </div>

    <ZCard padding="none" class="flex min-h-0 flex-1 flex-col">
      <div class="grid grid-cols-4 gap-6 px-7 pt-6 pb-3">
        <div class="min-w-0">
          <div class="font-medium text-z-text-secondary">
            Token 总用量
          </div>
          <div class="mt-1.5 flex items-baseline gap-1.5">
            <strong class="text-[25px] leading-tight tabular-nums">{{ total }}</strong>万
            <span class="ml-2 inline-flex items-center gap-0.5 text-z-sm font-semibold text-z-success-text">
              <ArrowUpRight :size="14" />{{ change }}%
            </span>
          </div>
        </div>
        <div class="min-w-0">
          <div class="font-medium text-z-text-secondary">
            日均用量
          </div>
          <div class="mt-1.5 flex items-baseline gap-1.5">
            <strong class="text-[25px] leading-tight tabular-nums">{{ (total / days.length).toFixed(1) }}</strong>万
          </div>
        </div>
        <div class="min-w-0">
          <div class="font-medium text-z-text-secondary">
            单日峰值
          </div>
          <div class="mt-1.5 flex items-baseline gap-1.5">
            <strong class="text-[25px] leading-tight tabular-nums">{{ peak }}</strong>万
            <span class="ml-2 text-z-sm text-z-text-tertiary">{{ dates[current.indexOf(peak)] }}</span>
          </div>
        </div>
        <div class="flex flex-col justify-center gap-1.5">
          <div class="flex justify-between font-medium text-z-text-secondary">
            周额度 <strong class="text-z-text">{{ quota }}%</strong>
          </div>
          <ZProgress :percentage="quota" :stroke-width="5" :show-text="false" />
          <div class="text-z-sm text-z-text-tertiary">
            剩余 {{ weeklyLimit - total }} 万 Token
          </div>
        </div>
      </div>

      <div class="flex items-center gap-6 px-7 pt-6">
        <h2 class="text-base font-bold">
          用量趋势
        </h2>
        <div class="flex items-center gap-5 text-z-sm text-z-text-secondary">
          <span class="flex items-center gap-1.5"><i class="h-0.5 w-4 bg-z-primary-text" />本周</span>
          <span class="flex items-center gap-1.5"><i class="w-4 border-t-2 border-dashed border-z-text-quaternary" />上周</span>
        </div>
        <ZSegmented class="ml-auto" model-value="day" size="small" :options="periods" aria-label="统计周期" />
      </div>
      <div class="relative mt-[25px] mr-[48px] mb-[50px] ml-[76px] min-h-0 flex-1">
        <div
          v-for="tick in [0, 25, 50, 75, 100]" :key="tick"
          class="absolute inset-x-0 border-t border-dashed border-z-border-secondary" :style="{ bottom: `${tick}%` }"
        >
          <span class="absolute -left-12 w-10 -translate-y-1/2 text-right text-z-xs tabular-nums text-z-text-tertiary">{{ tick ? `${tick}万` : 0 }}</span>
        </div>
        <svg class="absolute inset-0 size-full overflow-visible text-z-primary-text" viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="usage-area" x2="0" y2="1">
              <stop stop-color="currentColor" stop-opacity=".23" />
              <stop offset="1" stop-color="currentColor" stop-opacity=".015" />
            </linearGradient>
          </defs>
          <path :d="`${currentLine}V100H0Z`" fill="url(#usage-area)" />
          <path :d="previousLine" fill="none" stroke="var(--z-color-text-quaternary)" stroke-opacity=".7" stroke-dasharray="5 5" stroke-width="1.5" vector-effect="non-scaling-stroke" />
          <path :d="currentLine" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke" />
        </svg>
        <div v-for="(date, i) in dates" :key="date" class="absolute inset-y-0" :style="{ left: `${i / (dates.length - 1) * 100}%` }">
          <i class="absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-z-primary-text ring-2 ring-z-bg-container" :style="{ bottom: `${current[i]}%` }" />
          <span class="absolute -bottom-7 -translate-x-1/2 text-z-xs tabular-nums text-z-text-tertiary">{{ date }}</span>
        </div>
      </div>
    </ZCard>

    <ZCard class="shrink-0 px-7 py-5" padding="none">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-base font-bold">
          应用明细
        </h2>
        <ZInput class="max-w-52" size="small" placeholder="搜索应用" aria-label="搜索应用">
          <template #prefix>
            <Search :size="16" />
          </template>
        </ZInput>
      </div>
      <div class="h-[calc(3*var(--z-table-row-height-sm)+38px)]">
        <ZTable size="small" :columns="columns" :data="rows" :stripe="false" row-key="name">
          <template #name="{ row }">
            <div class="flex items-center gap-2.5 font-semibold">
              <span :class="row.tone" class="grid size-7 place-items-center rounded-z">
                <component :is="row.icon" :size="16" />
              </span>
              {{ row.name }}
            </div>
          </template>
          <template #points="{ row }">
            <svg class="h-6 w-20" viewBox="0 0 100 36" aria-hidden="true">
              <polyline :points="row.points" fill="none" :stroke="row.color" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
            </svg>
          </template>
          <template #share="{ row }">
            <ZProgress class="max-w-36" :percentage="row.share" :color="row.color" />
          </template>
          <template #change="{ row }">
            <span class="font-semibold tabular-nums" :class="row.change > 0 ? 'text-z-success-text' : 'text-z-error-text'">{{ row.change > 0 ? '+' : '' }}{{ row.change.toFixed(1) }}%</span>
          </template>
        </ZTable>
      </div>
    </ZCard>
  </main>
</template>
