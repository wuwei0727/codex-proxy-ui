import type { Ref } from 'vue'
import type { TimePickerEmits, TimePickerProps, TimePickerValue } from '../types'
import type { TimeUnit } from '../utils/time'
import dayjs from 'dayjs'
import { computed, shallowRef, watch } from 'vue'
import { useFormDisabled } from '../../../shared/composables/useFormDisabled'
import { availableTime, disabledValues, parseTime, readTime } from '../utils/time'

type PickerEmit = <Event extends keyof TimePickerEmits>(event: Event, ...args: TimePickerEmits[Event]) => void

export function useTimePicker(props: Readonly<TimePickerProps> & { format: string }, model: Ref<TimePickerValue>, emit: PickerEmit, validate: () => void) {
  const disabled = useFormDisabled(props)
  const blocked = computed(() => disabled.value || props.readonly)
  const open = shallowRef(false)
  const draft = shallowRef<string>()
  const initial = shallowRef(dayjs())
  const selected = computed(() => props.emptyValues?.includes(model.value)
    ? undefined
    : readTime(model.value, props.valueFormat))
  const displayed = computed(() => selected.value?.format(props.format) ?? (open.value && props.saveOnBlur
    ? initial.value.format(props.format)
    : ''))
  const canClear = computed(() => props.clearable && Boolean(selected.value) && !blocked.value)
  const seconds = computed(() => props.format.replace(/\[[^\]]*\]/g, '').includes('ss'))
  const units = computed<TimeUnit[]>(() => seconds.value
    ? ['hour', 'minute', 'second']
    : ['hour', 'minute'])
  const parsed = computed(() => draft.value === undefined
    ? selected.value ?? initial.value
    : parseTime(draft.value.trim(), props.format, selected.value ?? initial.value))
  const columns = computed(() => {
    const date = parsed.value ?? selected.value ?? initial.value
    return units.value.map(unit => ({
      unit,
      count: unit === 'hour'
        ? 24
        : 60,
      value: date[unit](),
      disabled: disabledValues(props, date, unit),
    }))
  })
  const canConfirm = computed(() => Boolean(parsed.value && columns.value.every(column => !column.disabled.includes(column.value))))

  function handleOpen() {
    if (blocked.value || open.value)
      return
    const date = dayjs(props.defaultValue)
    initial.value = availableTime(props, seconds.value
      ? date
      : date.second(0), units.value)
    open.value = true
  }

  function handleClose() {
    open.value = false
    draft.value = undefined
  }

  function edit(text: string) {
    if (!blocked.value && props.editable)
      draft.value = text
  }

  function select(unit: TimeUnit, value: number) {
    if (!open.value || blocked.value)
      return
    const date = parsed.value ?? selected.value ?? initial.value
    draft.value = availableTime(props, date.set(unit, value), units.value).format(props.format)
  }

  function publish(value: TimePickerValue) {
    handleClose()
    if (model.value === value || (model.value instanceof Date && value instanceof Date && model.value.getTime() === value.getTime()))
      return
    model.value = value
    emit('change', value)
    validate()
  }

  function clearValue() {
    publish(typeof props.valueOnClear === 'function'
      ? props.valueOnClear()
      : props.valueOnClear ?? null)
  }

  function clear() {
    if (blocked.value || !props.clearable)
      return
    clearValue()
    emit('clear')
  }

  function apply(onBlur = false) {
    const untouched = draft.value === undefined && (!open.value || selected.value)
    if (blocked.value || (onBlur && (!props.saveOnBlur || untouched))) {
      handleClose()
      return
    }
    if (draft.value?.trim() === '' && props.clearable) {
      clearValue()
      return
    }
    const date = parsed.value
    if (!date || !canConfirm.value) {
      handleClose()
      return
    }
    publish(props.valueFormat === 'x'
      ? date.valueOf()
      : props.valueFormat
        ? date.format(props.valueFormat)
        : date.toDate())
  }

  watch(open, visible => emit('visibleChange', visible))
  watch(blocked, value => value && handleClose())
  watch([
    model,
    () => props.format,
    () => props.valueFormat,
  ], () => {
    draft.value = undefined
  })

  return {
    disabled,
    blocked,
    open,
    displayed,
    draft,
    columns,
    canConfirm,
    canClear,
    handleOpen,
    handleClose,
    edit,
    select,
    apply,
    clear,
  }
}
