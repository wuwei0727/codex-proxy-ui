import type { Dayjs } from 'dayjs'
import type { TimePickerProps, TimePickerValue } from '../types'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat.js'

dayjs.extend(customParseFormat)

export type TimeUnit = 'hour' | 'minute' | 'second'

export function readTime(value: TimePickerValue, format?: string) {
  if (value == null || value === '' || typeof value === 'boolean')
    return
  if (typeof value === 'string' && format && format !== 'x') {
    // 纯时间没有日历日期，避免按今天解析时受夏令时跳时影响
    const hasDate = /[YMD]/.test(format.replace(/\[[^\]]*\]/g, ''))
    const date = hasDate
      ? dayjs(value, format, true)
      : parseTime(value, format, dayjs('2000-01-01'))
    return date?.isValid()
      ? date
      : undefined
  }
  const date = dayjs(format === 'x'
    ? Number(value)
    : value)
  return date.isValid()
    ? date
    : undefined
}

export function parseTime(text: string, format: string, base: Dayjs) {
  const date = dayjs(`${base.format('YYYY-MM-DD')} ${text}`, `YYYY-MM-DD ${format}`, true)
  return date.isValid()
    ? date
    : undefined
}

export function disabledValues(props: TimePickerProps, date: Dayjs, unit: TimeUnit) {
  if (unit === 'hour')
    return props.disabledHours?.('start') ?? []
  if (unit === 'minute')
    return props.disabledMinutes?.(date.hour(), 'start') ?? []
  return props.disabledSeconds?.(date.hour(), date.minute(), 'start') ?? []
}

// 调整上一级时，依次为受影响的下级选取可用值。整列禁用时保留草稿并禁止提交
export function availableTime(props: TimePickerProps, date: Dayjs, units: TimeUnit[]) {
  let next = date.millisecond(0)
  for (const unit of units) {
    const disabled = disabledValues(props, next, unit)
    if (!disabled.includes(next[unit]()))
      continue
    const count = unit === 'hour'
      ? 24
      : 60
    for (let value = 0; value < count; value++) {
      if (!disabled.includes(value)) {
        next = next.set(unit, value)
        break
      }
    }
  }
  return next
}
