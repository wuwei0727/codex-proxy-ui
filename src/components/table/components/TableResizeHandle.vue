<script setup lang="ts" generic="Row extends object">
import type { useTableResize } from '../composables/useTableResize'
import type { TableColumn } from '../types'
import { computed, useTemplateRef } from 'vue'
import { useLocale } from '../../../locale/context'
import { useNamespace } from '../../../shared/composables/useNamespace'
import Popover from '../../popover/Popover.vue'
import { columnHintDelay } from '../context'

const props = defineProps<{
  resize: ReturnType<typeof useTableResize<Row>>
  column: TableColumn<Row>
  width: number
  raised: boolean
}>()
const emit = defineEmits<{ reset: [] }>()
const ns = useNamespace('table')
const locale = useLocale()
const handle = useTemplateRef<HTMLElement>('handle')
const preview = computed(() => props.resize.preview.value?.key === props.column.key
  ? props.resize.preview.value.width
  : undefined)
</script>

<template>
  <span v-if="resize.editing.value" :class="[ns.e('ruler-value'), ns.is('active', preview !== undefined)]" aria-hidden="true">
    {{ preview ?? width }}<span v-if="width >= 64" class="ms-0.5 text-z-xs font-normal opacity-70 @max-sm/table:hidden">px</span>
  </span>
  <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 可聚焦的纵向分隔符 -->
  <span
    ref="handle"
    :class="[ns.e('resize-handle'), raised && 'z-50', width <= (column.minWidth ?? 30) && 'cursor-e-resize']"
    role="separator"
    aria-orientation="vertical"
    :aria-label="locale.table.resize(column.label ?? column.key)"
    :aria-description="resize.editing.value ? locale.table.rulerHelp : undefined"
    :aria-valuenow="preview ?? width"
    :aria-valuemin="column.minWidth ?? 30"
    tabindex="0"
    @pointerdown="resize.start($event, column)"
    @pointermove="resize.move"
    @pointerup="resize.finish"
    @pointercancel="resize.cancel"
    @lostpointercapture="resize.cancel"
    @vue:before-unmount="resize.cancel"
    @dblclick.stop.prevent="emit('reset')"
    @keydown.enter.stop.prevent="emit('reset')"
    @keydown="resize.keydown($event, column)"
  />
  <Popover
    v-if="resize.editing.value && preview === undefined"
    virtual-triggering
    :virtual-ref="handle"
    trigger="hover"
    role="tooltip"
    placement="bottom-start"
    :fallback-placements="['bottom-end', 'top-start', 'top-end']"
    :show-after="columnHintDelay"
    :hide-after="0"
    :enterable="false"
  >
    <div :class="ns.e('tooltip')">
      {{ locale.table.rulerHelp }}
    </div>
  </Popover>
</template>
