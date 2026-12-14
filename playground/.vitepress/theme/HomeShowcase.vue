<script setup lang="ts">
import type { TableSort } from '@codex-proxy/ui'
import type { ThemeColorPresetId, ThemePresetId } from '@codex-proxy/ui/theme'
import { createNotification, defineTableColumns, ZButton, ZCard, ZInput, ZProgress, ZSegmented, ZSlider, ZSwitch, ZTable, ZTag } from '@codex-proxy/ui'
import { zhHans } from '@codex-proxy/ui/locale'
import { createTheme, createThemeVars, defaultThemeColorId, isThemePresetId, resolveThemeProfile } from '@codex-proxy/ui/theme'
import { Bell, BookOpen, CodeXml, GitPullRequest, PanelsTopLeft, Search, Sparkles } from '@lucide/vue'
import { useMediaQuery, useMounted } from '@vueuse/core'
import { useData } from 'vitepress'
import { computed, onBeforeUnmount, shallowRef, useTemplateRef } from 'vue'
import HomeScenes from './HomeScenes.vue'

const { isDark } = useData()
const mounted = useMounted()
const stacked = useMediaQuery('(max-width: 899px)')
const color = shallowRef<ThemeColorPresetId>(defaultThemeColorId)
const preset = shallowRef<ThemePresetId>('soft')
const materials = [
  { label: '默认', value: 'default', icon: PanelsTopLeft },
  { label: '柔光', value: 'soft', icon: Sparkles },
]
const preview = computed(() => createTheme({
  scheme: mounted.value && isDark.value ? 'dark' : 'light',
  colorId: color.value,
  customization: resolveThemeProfile(color.value).customization,
  preset: preset.value,
}))
const previewVars = computed(() => createThemeVars(preview.value.tokens))

function changeMaterial(value: string) {
  if (isThemePresetId(value))
    preset.value = value
}

const alerts = shallowRef(true)
const threshold = shallowRef(75)
const period = shallowRef('current')
const periods = [{ label: '上周', value: 'last' }, { label: '本周', value: 'current' }]
const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
// 每个数值代表一万 Token。图上的每日占比和分项表格都从这三组数据计算。
const apps = [
  { name: '代码助手', icon: CodeXml, tone: 'text-z-primary bg-z-primary-container', current: [11, 29, 20, 41, 23, 38, 51], last: [32, 16, 21, 35, 55, 22, 26] },
  { name: '文档问答', icon: BookOpen, tone: 'text-z-success bg-z-success-container', current: [8, 16, 15, 29, 19, 22, 26], last: [18, 9, 18, 24, 24, 18, 22] },
  { name: '代码审查', icon: GitPullRequest, tone: 'text-z-warning bg-z-warning-container', current: [5, 12, 7, 15, 14, 12, 17], last: [16, 7, 8, 15, 13, 14, 15] },
]
const series = computed(() => apps.map(app => ({
  ...app,
  values: period.value === 'current' ? app.current : app.last,
})))
const usage = computed(() => days.map((_, i) => series.value.reduce((sum, app) => sum + app.values[i]!, 0)))
const selectedDay = shallowRef<number>()
const search = shallowRef('')
const sort = shallowRef<TableSort>()

function amount(values: number[]) {
  if (selectedDay.value !== undefined)
    return values[selectedDay.value]!
  return values.reduce((sum, value) => sum + value, 0)
}

const rows = computed(() => {
  const total = amount(usage.value)
  const result = series.value.filter(app => app.name.includes(search.value.trim())).map((app) => {
    const value = amount(app.values)
    return { ...app, tokens: value * 10000, share: value / total * 100 }
  })
  if (sort.value) {
    const order = sort.value.direction === 'asc' ? 1 : -1
    result.sort((a, b) => order * (a.tokens - b.tokens))
  }
  return result
})
const columns = defineTableColumns<typeof rows.value[number]>([
  { key: 'name', label: '应用', minWidth: 92 },
  { key: 'share', label: '占比', minWidth: 68 },
  { key: 'tokens', label: 'Token', kind: 'numeric', minWidth: 102, sortable: true, formatter: value => Number(value).toLocaleString('zh-CN') },
])

const hits = computed(() => days.filter((_, index) => usage.value[index]! >= threshold.value))
// 横轴每格 100，纵轴直接对应百分比。曲线和阈值线共用坐标系。
const curve = computed(() => usage.value.map((value, index, values) => {
  if (!index)
    return `M0 ${100 - value}`
  const x = index * 100
  return `C${x - 50} ${100 - values[index - 1]!} ${x - 50} ${100 - value} ${x} ${100 - value}`
}).join(' '))

const notifications = useTemplateRef<HTMLDivElement>('notifications')
const notify = createNotification({ locale: zhHans })
onBeforeUnmount(() => notify.closeAll())

function previewNotice() {
  notify({
    type: hits.value.length ? 'warning' : 'success',
    title: '用量提醒示例',
    message: hits.value.length ? `${hits.value.join('、')}的用量达到 ${threshold.value}% 提醒阈值` : `每日用量均低于 ${threshold.value}%`,
    deduplicate: true,
    appendTo: notifications.value ?? undefined,
  })
}
</script>

<template>
  <section class="showcase home-width" aria-labelledby="themes-title">
    <header class="section-heading">
      <h2 id="themes-title">
        主题画廊
      </h2>
      <HomeScenes v-model="color" />
      <ZSegmented :model-value="preset" :options="materials" aria-label="预览材质" @update:model-value="changeMaterial" />
    </header>
    <div class="examples" :style="previewVars" :data-theme="preview.scheme">
      <div ref="notifications" class="absolute" />
      <ZCard as="article" padding="none" class="dashboard">
        <div class="analysis">
          <section class="trend">
            <div class="bar">
              <h3>用量趋势</h3>
              <ZSegmented v-model="period" :options="periods" aria-label="示例周期" size="small" />
            </div>
            <div class="legend">
              <span>每日额度使用率</span>
              <span v-if="alerts">提醒阈值 {{ threshold }}%</span>
            </div>
            <div class="chart">
              <svg viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="area" x2="0" y2="1">
                    <stop stop-color="currentColor" stop-opacity=".28" />
                    <stop offset="1" stop-color="currentColor" stop-opacity=".015" />
                  </linearGradient>
                </defs>
                <path :d="`${curve}V100H0Z`" fill="url(#area)" />
                <path :d="curve" stroke="currentColor" stroke-width="3" fill="none" vector-effect="non-scaling-stroke" />
                <path v-if="alerts" :d="`M0 ${100 - threshold}h600`" stroke="var(--z-color-warning)" stroke-width="1.5" stroke-dasharray="5 6" vector-effect="non-scaling-stroke" />
              </svg>
              <button
                v-for="(day, i) in days" :key="day" class="point" type="button"
                :style="{ left: `${i / 6 * 100}%` }"
                :aria-label="`查看${day}用量，${usage[i]}%`" :aria-pressed="selectedDay === i"
                @click="selectedDay = selectedDay === i ? undefined : i"
              >
                <span class="reading" :style="{ bottom: `${usage[i]}%` }" :class="{ hit: alerts && usage[i]! >= threshold }"><b>{{ usage[i] }}%</b></span>
                <span class="weekday">{{ day }}</span>
              </button>
            </div>
          </section>
          <section class="breakdown">
            <header class="bar">
              <div class="flex items-center gap-2">
                <h3>应用明细</h3>
                <ZTag v-if="selectedDay !== undefined" type="primary" closable close-label="查看整周" @close="selectedDay = undefined">
                  {{ days[selectedDay] }}
                </ZTag>
              </div>
              <ZInput v-model="search" class="search" size="small" clearable placeholder="搜索应用" aria-label="搜索应用">
                <template #prefix>
                  <Search :size="17" aria-hidden="true" />
                </template>
              </ZInput>
            </header>
            <div class="usage-table">
              <ZTable
                :columns="columns" :data="rows" row-key="name" :size="stacked ? 'small' : 'default'" :sort="sort" :stripe="false"
                empty-text="未找到应用" show-header-when-empty @sort-change="sort = $event"
              >
                <template #name="{ row }">
                  <div class="flex items-center gap-3">
                    <span :class="row.tone" class="app-icon grid size-8 place-items-center rounded-z">
                      <component :is="row.icon" :size="18" aria-hidden="true" />
                    </span>
                    {{ row.name }}
                  </div>
                </template>
                <template #share="{ row }">
                  <div class="flex items-center gap-3 tabular-nums">
                    <ZProgress class="track flex-1" :aria-label="`${row.name}用量占比`" :percentage="Number(row.share.toFixed(1))" :show-text="false" />
                    <span class="shrink-0 text-right">{{ row.share.toFixed(1) }}%</span>
                  </div>
                </template>
              </ZTable>
            </div>
          </section>
        </div>
        <div class="reminder">
          <div class="flex items-center gap-3">
            <h3>用量提醒</h3>
            <ZSwitch v-model="alerts" aria-label="开启用量提醒" />
          </div>
          <div class="threshold">
            <span>阈值</span>
            <ZSlider v-model="threshold" aria-label="提醒阈值" :min="5" :step="5" unit="%" :disabled="!alerts" />
            <output aria-label="当前提醒阈值">{{ threshold }}%</output>
          </div>
          <p class="status" aria-live="polite">
            {{ !alerts ? '已关闭提醒' : hits.length ? `有 ${hits.length} 天达到提醒阈值` : '所有日期均低于提醒阈值' }}
          </p>
          <div class="preview-action">
            <ZButton type="primary" class="w-full" :size="stacked ? 'small' : 'default'" :disabled="!alerts" @click="previewNotice">
              <template #icon>
                <Bell :size="16" aria-hidden="true" />
              </template>
              预览通知
            </ZButton>
          </div>
        </div>
      </ZCard>
    </div>
  </section>
</template>

<style scoped>
.showcase {
  --space: clamp(20px, 3.5svh, 36px);
  padding-block: clamp(24px, 5svh, 64px) clamp(36px, 7svh, 84px);
  scroll-margin-top: var(--vp-nav-height);
}

.showcase .section-heading {
  margin-bottom: var(--space);
  gap: 16px 28px;
}

.examples {
  color: var(--z-color-text);
}

.dashboard {
  --gutter: clamp(20px, 2.4vw, 36px);
  padding: 0 var(--gutter);
}

.analysis {
  display: grid;
  grid-template-columns: minmax(0, 1.33fr) minmax(352px, 1fr);
  gap: clamp(28px, 4vw, 64px);
  padding-block: var(--gutter) 16px;
}

.trend {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.bar,
.legend,
.reminder {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bar {
  justify-content: space-between;
  height: 36px;
  margin-bottom: 14px;
}

h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 650;
  line-height: 1.3;
}

.breakdown {
  container-type: inline-size;
}

.search {
  width: min(46%, 168px);
}

.usage-table {
  /* 保持搜索前后的高度一致，预留三行中最高的主题尺寸。 */
  height: 248px;
}

@container (max-width: 414px) {
  .app-icon {
    display: none;
  }
}

@container (max-width: 380px) {
  .track {
    display: none;
  }

  .search {
    width: 114px;
  }
}

.reminder {
  background: color-mix(in srgb, var(--z-color-primary) 5%, var(--z-card-bg));
  margin-inline: calc(-1 * var(--gutter));
  padding: 20px var(--gutter);
  justify-content: space-between;
  gap: clamp(20px, 3vw, 52px);
}

.preview-action {
  display: grid;
  align-items: center;
  width: 116px;
  min-height: 42px;
}

.reminder h3 {
  font-size: 16px;
}

.threshold {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) 3em;
  align-items: center;
  flex: 1;
  gap: 16px;
  font-size: 14px;
}

.threshold output {
  font-size: 17px;
  color: var(--z-color-primary-text);
  font-variant-numeric: tabular-nums;
  font-weight: 650;
}

.status {
  margin: 0;
  min-width: 10em;
  font-size: 14px;
  color: var(--z-color-text-secondary);
}

.legend {
  justify-content: flex-start;
  gap: 20px;
  font-size: 13px;
  color: var(--z-color-text-secondary);
}

.legend span::before {
  content: '';
  display: inline-block;
  margin: 0 7px 2px 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--z-color-primary);
}

.legend span + span::before {
  background: var(--z-color-warning);
}

.chart {
  position: relative;
  flex: 1;
  min-height: 130px;
  margin: 34px 16px 52px;
  font-size: 13px;
  color: var(--z-color-text-secondary);
}

.chart svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: var(--z-color-primary);
}

.point {
  position: absolute;
  inset-block: 0;
  display: flex;
  justify-content: center;
  width: min(14%, 56px);
  transform: translateX(-50%);
  white-space: nowrap;
  background: transparent;
  border: 0;
  padding: 0;
  color: inherit;
  cursor: pointer;
}

.weekday {
  position: absolute;
  top: calc(100% + 6px);
  padding: 5px 6px;
  border-radius: var(--z-border-radius);
  line-height: 1.3;
}

.point:is(:hover, :focus-visible, [aria-pressed='true']) .weekday {
  color: var(--z-color-primary-text);
  background: var(--z-color-primary-container);
}

.point:is(:focus-visible, [aria-pressed='true']) .reading::after {
  box-shadow: 0 0 0 5px var(--z-color-primary-container);
}

.reading {
  position: absolute;
  display: grid;
  justify-items: center;
  gap: 8px;
  line-height: 1.2;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--z-color-text);
  transform: translateY(5px);
}

.reading b {
  padding: 1px 3px;
  background: var(--z-card-bg);
  border-radius: 4px;
}

.reading::after {
  content: '';
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--z-color-primary);
  box-shadow: 0 0 0 2px var(--z-color-bg-container);
}

.point .hit::after {
  background-color: var(--z-color-warning);
}

@media (max-height: 780px) and (min-width: 900px) {
  .showcase {
    --space: 20px;
    padding-block: 24px 32px;
  }

  .analysis {
    padding-top: 22px;
  }

  .reminder {
    padding-block: 14px;
  }
}

@media (max-width: 899px) {
  .showcase {
    --space: 16px;
    padding-block: 20px 32px;
  }

  .showcase .section-heading {
    gap: 14px;
  }

  .bar {
    height: 32px;
    margin-bottom: 8px;
  }

  .usage-table {
    height: 182px;
  }

  .analysis {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    padding-bottom: 4px;
  }

  .chart {
    margin-block: 28px 36px;
  }

  .reminder {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 12px 20px;
  }

  .threshold {
    grid-column: 1 / 3;
  }

  .preview-action {
    min-height: 36px;
    width: 104px;
    justify-self: end;
  }

  .status {
    min-width: 0;
    grid-area: 1 / 2 / 2 / 4;
    text-align: right;
  }
}

@media (max-width: 540px) {
  .dashboard {
    --gutter: 16px;
    margin-inline: -10px;
  }

  .showcase .section-heading {
    gap: 8px;
  }

  .showcase .section-heading h2 {
    font-size: 24px;
  }

  .bar h3 {
    font-size: 16px;
  }

  .chart {
    min-height: 108px;
    font-size: 12px;
  }

  .legend {
    gap: 12px;
    font-size: 12px;
  }

  .reminder {
    padding-block: 14px;
    gap: 10px 12px;
  }

  .status {
    font-size: 12px;
  }

  .threshold {
    grid-template-columns: 1fr 3em;
    gap: 12px;
  }

  .threshold span {
    display: none;
  }
}
</style>
