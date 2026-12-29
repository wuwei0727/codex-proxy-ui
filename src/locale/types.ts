import type { ThemeColorPresetId } from '../theme/types'

export interface UiLocale {
  theme: Record<ThemeColorPresetId, { label: string, description: string }>
  name: 'en' | 'ja' | 'zh-Hans' | 'zh-Hant'
  common: {
    confirm: string
    cancel: string
    close: string
    remove: string
    loading: string
    empty: string
    value: string
  }
  backtop: {
    label: string
  }
  splitter: {
    resize: string
    start: string
    end: string
    restore: string
  }
  image: {
    preview: string
    error: string
    previous: string
    next: string
    zoomIn: string
    zoomOut: string
    clockwise: string
    anticlockwise: string
    original: string
    fit: string
  }
  markdown: {
    copy: string
    copied: string
    copyFailed: string
  }
  tabs: {
    add: string
  }
  tour: {
    previous: string
    next: string
    finish: string
  }
  steps: {
    wait: string
    process: string
    finish: string
    error: string
    success: string
  }
  pagination: {
    total: (count: number) => string
    pageSize: (count: number) => string
    sizeLabel: string
    label: string
    previous: string
    next: string
    previousPages: (count: number) => string
    nextPages: (count: number) => string
  }
  select: {
    placeholder: string
    empty: string
    clear: string
    search: string
    searchPlaceholder: string
    noMatches: string
    remove: (label: string) => string
    more: (count: number) => string
    remaining: string
  }
  iconPicker: {
    label: string
    placeholder: string
    search: string
    clear: string
  }
  upload: {
    choose: string
    drop: string
    limit: (count: number) => string
    success: string
    fail: string
    failedFile: (name: string) => string
    cancel: (name: string) => string
    remove: (name: string) => string
  }
  inputNumber: {
    decrease: (label: string) => string
    increase: (label: string) => string
  }
  input: {
    moreTags?: (count: number) => string
    remainingTags?: string
    clear: string
    content: string
    show: (label: string) => string
    hide: (label: string) => string
  }
  form: {
    required: string
    requiredMessage: string
    invalidMessage: string
  }
  dialog: {
    close: string
  }
  notification: {
    success: string
    error: string
    warning: string
    info: string
    close: (title: string) => string
  }
  datePicker: {
    label: string
    placeholder: string
    startPlaceholder: string
    endPlaceholder: string
    startLabel: (label: string) => string
    endLabel: (label: string) => string
    clear: string
    time: string
    startTime: string
    endTime: string
    previousYear: string
    previousMonth: string
    nextMonth: string
    nextYear: string
    chooseYear: string
    chooseMonth: string
    week: string
    weekFormat: string
  }
  colorPicker: {
    label: string
    rgbaError: string
    hexError: string
    saturationBrightness: string
    saturationBrightnessValue: (saturation: number, brightness: number) => string
    hue: string
    opacity: string
    opacityValue: (value: number) => string
    presets: string
    rgba: string
    hex: string
  }
  table: {
    selectAll: string
    selectRow: (index: number) => string
    resize: (label: string) => string
    sum: string
    ascending: (label: string) => string
    descending: (label: string) => string
    clearSort: (label: string) => string
    sortPriority?: (priority: number, order: 'asc' | 'desc') => string
    columns: string
    adjustWidths: string
    finishResize: string
    rulerHelp: string
    columnList: string
    fixedColumn: string
    columnInstructions: string
    moveColumn: (label: string) => string
    movedColumn: (label: string, position: number) => string
    reset: string
  }
}
