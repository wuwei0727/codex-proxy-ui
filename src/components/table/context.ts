import type { Ref } from 'vue'
import { shallowReactive } from 'vue'

export const columnHintDelay = 1000

// 同一次 useTableColumns 生成的列和设置项共用一个标尺。随列浅拷贝传递，
// 不依赖页面结构或 tableId，也不写入显隐和顺序偏好。
const rulerKey = Symbol('table-column-ruler')

interface ColumnRuler {
  connected: boolean
  widths: Ref<Map<string, number>>
  start?: () => void
  finish?: (save: boolean) => void
}

export function createColumnRuler(widths: ColumnRuler['widths']) {
  const ruler = shallowReactive<ColumnRuler>({ connected: false, widths })
  return <T extends object>(item: T): T => Object.assign(item, { [rulerKey]: ruler })
}

export function columnRuler(item?: object) {
  return (item as { [rulerKey]?: ColumnRuler } | undefined)?.[rulerKey]
}
