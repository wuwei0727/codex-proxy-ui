import type { UiLocale } from '../types'

const locale: UiLocale = {
  theme: {
    'relay-blue': {
      label: 'Starlit passage',
      description: 'A lone sail on a star-lit sea',
    },
    'deep-teal': {
      label: 'Ink-wash river',
      description: 'A lone skiff beneath ink-wash hills',
    },
    'signal-violet': {
      label: 'Pink courtyard',
      description: 'Pink walls, long bands of light',
    },
    'graphite': {
      label: 'Vermilion court',
      description: 'Golden eaves above vermilion columns',
    },
  },
  name: 'en',
  common: {
    confirm: 'Confirm',
    cancel: 'Cancel',
    close: 'Close',
    remove: 'Remove',
    loading: 'Loading',
    empty: 'No data',
    value: 'Value',
  },
  backtop: {
    label: 'Back to top',
  },
  splitter: {
    resize: 'Resize panels',
    start: 'Collapse previous panel',
    end: 'Collapse next panel',
    restore: 'Restore panel',
  },
  image: {
    preview: 'Preview image',
    error: 'Image failed to load',
    previous: 'Previous image',
    next: 'Next image',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    clockwise: 'Rotate clockwise',
    anticlockwise: 'Rotate counterclockwise',
    original: 'Actual size',
    fit: 'Fit to window',
  },
  markdown: {
    copy: 'Copy code',
    copied: 'Copied',
    copyFailed: 'Copy failed',
  },
  tabs: {
    add: 'Add tab',
  },
  tour: {
    previous: 'Previous',
    next: 'Next',
    finish: 'Finish',
  },
  steps: {
    wait: 'Waiting',
    process: 'In progress',
    finish: 'Finished',
    error: 'Error',
    success: 'Success',
  },
  pagination: {
    total: count => `${count} ${count === 1
      ? 'item'
      : 'items'}`,
    pageSize: count => `${count} / page`,
    sizeLabel: 'Items per page',
    label: 'Pagination',
    previous: 'Previous page',
    next: 'Next page',
    previousPages: count => `Jump back ${count} pages`,
    nextPages: count => `Jump forward ${count} pages`,
  },
  iconPicker: {
    label: 'Icon',
    placeholder: 'Select an icon',
    search: 'Search icons',
    clear: 'Clear icon',
  },
  select: {
    placeholder: 'Select',
    empty: 'No options',
    clear: 'Clear selection',
    search: 'Search options',
    searchPlaceholder: 'Filter by name',
    noMatches: 'No matches',
    remove: label => `Remove ${label}`,
    more: count => `Show ${count} more selected ${count === 1
      ? 'option'
      : 'options'}`,
    remaining: 'More selected options',
  },
  upload: {
    choose: 'Choose files',
    drop: 'Drop files here or click to select',
    limit: count => `Select up to ${count} ${count === 1
      ? 'file'
      : 'files'}`,
    success: 'Uploaded',
    fail: 'Upload failed',
    failedFile: name => `Failed to upload ${name}`,
    cancel: name => `Cancel upload of ${name}`,
    remove: name => `Remove ${name}`,
  },
  inputNumber: {
    decrease: label => `Decrease ${label}`,
    increase: label => `Increase ${label}`,
  },
  input: {
    moreTags: count => `Show ${count} more ${count === 1
      ? 'tag'
      : 'tags'}`,
    remainingTags: 'More tags',
    clear: 'Clear input',
    content: 'content',
    show: label => `Show ${label}`,
    hide: label => `Hide ${label}`,
  },
  form: {
    required: 'Required',
    requiredMessage: 'This field is required',
    invalidMessage: 'Validation failed',
  },
  dialog: {
    close: 'Close dialog',
  },
  notification: {
    success: 'Success',
    error: 'Error',
    warning: 'Warning',
    info: 'Information',
    close: title => `Close ${title} notification`,
  },
  datePicker: {
    label: 'Choose a date',
    placeholder: '',
    startPlaceholder: '',
    endPlaceholder: '',
    startLabel: label => `${label} · Start`,
    endLabel: label => `${label} · End`,
    clear: 'Clear date',
    time: 'Select time',
    startTime: 'Start time',
    endTime: 'End time',
    previousYear: 'Previous year',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    nextYear: 'Next year',
    chooseYear: 'Choose year',
    chooseMonth: 'Choose month',
    week: 'Week',
    weekFormat: 'gggg [Week] ww',
  },
  colorPicker: {
    label: 'Choose a color',
    rgbaError: 'Enter rgba(r, g, b, a)',
    hexError: 'Enter a six-digit HEX color, such as #2563EB',
    saturationBrightness: 'Saturation and brightness',
    saturationBrightnessValue: (saturation, brightness) => `Saturation ${saturation}%, brightness ${brightness}%`,
    hue: 'Hue',
    opacity: 'Opacity',
    opacityValue: value => `Opacity ${value}%`,
    presets: 'Preset colors',
    rgba: 'RGBA color',
    hex: 'HEX color',
  },
  table: {
    selectAll: 'Select all rows on this page',
    selectRow: index => `Select row ${index}`,
    resize: label => `Resize column ${label}`,
    sum: 'Sum',
    ascending: label => `${label}: sort ascending`,
    descending: label => `${label}: sort descending`,
    clearSort: label => `${label}: clear sorting`,
    sortPriority: (priority, order) => `Sort priority ${priority}, ${order === 'asc'
      ? 'ascending'
      : 'descending'}`,
    columns: 'Visible columns',
    adjustWidths: 'Adjust widths',
    finishResize: 'Finish adjusting column widths',
    rulerHelp: 'Drag a mark or use the arrow keys to resize. Double-click or press Enter to reset a column. Press Escape to cancel all changes.',
    columnList: 'Table columns',
    fixedColumn: 'Fixed column position',
    columnInstructions: 'Drag a handle to reorder columns, or focus it and press Up or Down',
    moveColumn: label => `Reorder ${label}`,
    movedColumn: (label, position) => `${label} moved to position ${position}`,
    reset: 'Reset to default',
  },
}

export default locale
