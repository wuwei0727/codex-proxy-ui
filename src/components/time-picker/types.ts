import type { Dayjs } from 'dayjs'
import type { Component, CSSProperties } from 'vue'
import type { ComponentSize } from '../../shared/types'
import type { PopoverPlacement } from '../popover/types'

export type TimePickerValue = Date | string | number | boolean | null | undefined

export interface TimePickerProps {
  size?: ComponentSize
  disabled?: boolean
  readonly?: boolean
  editable?: boolean
  clearable?: boolean
  placeholder?: string
  format?: string
  valueFormat?: string
  defaultValue?: Date
  disabledHours?: (role: string, comparingDate?: Dayjs) => number[]
  disabledMinutes?: (hour: number, role: string, comparingDate?: Dayjs) => number[]
  disabledSeconds?: (hour: number, minute: number, role: string, comparingDate?: Dayjs) => number[]
  automaticDropdown?: boolean
  saveOnBlur?: boolean
  validateEvent?: boolean
  teleported?: boolean
  placement?: PopoverPlacement
  popperClass?: string
  popperStyle?: string | CSSProperties
  prefixIcon?: Component | string
  clearIcon?: Component | string
  emptyValues?: unknown[]
  valueOnClear?: string | number | boolean | null | (() => TimePickerValue)
}

export interface TimePickerEmits {
  change: [value: TimePickerValue]
  clear: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  visibleChange: [visible: boolean]
}

export interface TimePickerInstance {
  focus: () => void
  blur: () => void
  handleOpen: () => void
  handleClose: () => void
}
