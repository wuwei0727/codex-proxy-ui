import type { TableSort } from '@codex-proxy/ui'
import { BookOpen, CodeXml, GitPullRequest } from '@lucide/vue'
import { computed, shallowRef } from 'vue'

const periods = [
  { label: '上周', value: 'last' },
  { label: '本周', value: 'current' },
]
export const days = [
  '周一',
  '周二',
  '周三',
  '周四',
  '周五',
  '周六',
  '周日',
]
// 每个数值代表一万 Token，示例每日额度为一百万 Token。
export const apps = [
  {
    name: '代码助手',
    icon: CodeXml,
    color: 'var(--z-color-primary-text)',
    tone: 'text-z-primary bg-z-primary-container',
    current: [11, 29, 20, 41, 23, 38, 51],
    last: [32, 16, 21, 35, 55, 22, 26],
  },
  {
    name: '文档问答',
    icon: BookOpen,
    color: 'var(--z-color-success-text)',
    tone: 'text-z-success bg-z-success-container',
    current: [8, 16, 15, 29, 19, 22, 26],
    last: [18, 9, 18, 24, 24, 18, 22],
  },
  {
    name: '代码审查',
    icon: GitPullRequest,
    color: 'var(--z-color-warning-text)',
    tone: 'text-z-warning bg-z-warning-container',
    current: [5, 12, 7, 15, 14, 12, 17],
    last: [16, 7, 8, 15, 13, 14, 15],
  },
]

export function dayTotals(period: 'current' | 'last') {
  return days.map((_, i) => apps.reduce((sum, app) => sum + app[period][i]!, 0))
}

// 横轴每天占 100 个单位，纵轴从下往上对应 0 到 100。
export function chartPath(values: number[]) {
  return values.map((value, index) => {
    if (!index)
      return `M0 ${100 - value}`
    const x = index * 100
    return `C${x - 50} ${100 - values[index - 1]!} ${x - 50} ${100 - value} ${x} ${100 - value}`
  }).join(' ')
}

export function useSampleUsage() {
  const alerts = shallowRef(true)
  const threshold = shallowRef(75)
  const period = shallowRef<'current' | 'last'>('current')
  const usage = computed(() => dayTotals(period.value))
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
    const result = apps.filter(app => app.name.includes(search.value.trim())).map((app) => {
      const value = amount(app[period.value])
      return { ...app, tokens: value * 10000, share: value / total * 100 }
    })
    if (sort.value) {
      const order = sort.value.direction === 'asc'
        ? 1
        : -1
      result.sort((a, b) => order * (a.tokens - b.tokens))
    }
    return result
  })
  const hits = computed(() => days.filter((_, index) => usage.value[index]! >= threshold.value))
  return {
    alerts,
    threshold,
    period,
    periods,
    days,
    usage,
    selectedDay,
    search,
    sort,
    rows,
    hits,
  }
}
