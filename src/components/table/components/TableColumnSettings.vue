<script setup lang="ts">
import type { TableColumnOption } from '../types'
import { Check, Columns3, GripVertical, LockKeyhole } from '@lucide/vue'
import { useEventListener, useRafFn } from '@vueuse/core'
import { computed, nextTick, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../../locale/context'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { useSortableList } from '../../../shared/composables/useSortableList'
import Button from '../../button/Button.vue'
import Checkbox from '../../checkbox/Checkbox.vue'
import IconButton from '../../icon-button/IconButton.vue'
import Popover from '../../popover/Popover.vue'
import Scrollbar from '../../scrollbar/Scrollbar.vue'
import Tooltip from '../../tooltip/Tooltip.vue'
import { columnHintDelay, columnRuler } from '../context'

const props = defineProps<{
  options: TableColumnOption[]
}>()

const emit = defineEmits<{
  change: [key: string, visible: boolean]
  reorder: [keys: string[]]
  reset: []
}>()

const ns = useNamespace('table-column-settings')
const locale = useLocale()

const open = shallowRef(false)
const panelId = useId()
const triggerRef = useTemplateRef<InstanceType<typeof IconButton>>('trigger')
const panelRef = useTemplateRef<HTMLDivElement>('panel')
const scrollbarRef = useTemplateRef<InstanceType<typeof Scrollbar>>('scrollbar')
const listRef = useTemplateRef<HTMLDivElement>('list')
const visibleCount = computed(() => props.options.filter(option => option.visible).length)
const ruler = computed(() => columnRuler(props.options[0]))
const editing = computed(() => !!ruler.value?.finish)

watch(ruler, (editor, _, onCleanup) => {
  if (!editor)
    return
  editor.connected = true
  onCleanup(() => {
    editor.finish?.(false)
    editor.connected = false
  })
}, { immediate: true })

async function toggleRuler(save = true) {
  open.value = false
  if (!editing.value) {
    ruler.value?.start?.()
    return
  }
  ruler.value?.finish?.(save)
  await nextTick()
  triggerRef.value?.$el.focus({ preventScroll: true })
}

useEventListener(() => editing.value ? triggerRef.value?.$el.ownerDocument as Document : null, 'keydown', (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || event.defaultPrevented)
    return
  event.preventDefault()
  event.stopPropagation()
  void toggleRuler(false)
}, { capture: true })

const dragging = shallowRef(false)
const dragDocument = computed(() => dragging.value ? panelRef.value?.ownerDocument : null)
const hoveredColumnKey = shallowRef<string>()
const announcement = shallowRef('')
const reorderable = computed(() => props.options.filter(option => option.reorderable))
function sortableTarget() {
  return open.value && reorderable.value.length > 1
    ? listRef.value
    : null
}

const { move, sortable } = useSortableList(sortableTarget, () => props.options, {
  onReorder: (options) => {
    const moved = options.filter(option => option.reorderable)
    let index = 0
    emit('reorder', props.options.map(option => option.reorderable
      ? moved[index++]!.key
      : option.key))
  },
  handle: '[data-column-handle]',
  draggable: '[data-reorderable="true"]',
  ghostClass: 'opacity-40',
  scroll: false,
  onMove: event => event.related.dataset.reorderable !== 'false',
  onChoose: (event) => {
    dragging.value = true
    hoveredColumnKey.value = event.item.dataset.columnKey
  },
  onUnchoose: () => { dragging.value = false },
  onEnd: (event) => {
    const key = event.item.dataset.columnKey
    hoveredColumnKey.value = key
    if (key && event.oldIndex !== event.newIndex)
      void focusMovedColumn(key)
  },
})

// 原生拖拽越过列表后不会滚动它，停住指针时也未必有下一次 dragover。
// 用最后一次指针位置控制滚动，标题和底部按钮区也能触发。
let scrollSpeed = 0
const autoScroll = useRafFn(({ delta }) => {
  const wrap = scrollbarRef.value?.wrapRef
  if (!dragging.value || !wrap || (scrollSpeed < 0
    ? wrap.scrollTop <= 0
    : wrap.scrollTop + wrap.clientHeight >= wrap.scrollHeight)) {
    autoScroll.pause()
    return
  }
  wrap.scrollTop += scrollSpeed * Math.min(delta, 32)
}, { immediate: false })

useEventListener(dragDocument, [
  'dragenter',
  'dragover',
  'pointermove',
  'touchmove',
], (event: MouseEvent | TouchEvent) => {
  if ('pointerType' in event && event.pointerType === 'mouse')
    return
  const point = 'touches' in event
    ? event.touches[0]
    : event
  const wrap = scrollbarRef.value?.wrapRef
  if (!point || !wrap || wrap.scrollHeight <= wrap.clientHeight)
    return

  const { left, right, top, bottom, height } = wrap.getBoundingClientRect()
  const edge = Math.min(36, height / 3)
  const distance = Math.min(point.clientY - top, bottom - point.clientY)
  if (point.clientX < left || point.clientX > right || distance >= edge || distance < -64) {
    autoScroll.pause()
    return
  }
  const direction = point.clientY < top + edge
    ? -1
    : 1
  scrollSpeed = direction * (0.1 + 0.3 * (1 - Math.max(0, distance) / edge))
  autoScroll.resume()
}, { capture: true, passive: true })

function updateHoveredColumn(event: PointerEvent) {
  if (dragging.value || !(event.target instanceof Element))
    return

  const item = event.target.closest<HTMLElement>('[role="listitem"][data-column-key]')
  const option = props.options.find(option => option.key === item?.dataset.columnKey)
  // 原生拖拽结束后 :hover 可能仍停在旧位置，只在真实指针移动时更新高亮。
  hoveredColumnKey.value = option && (!option.disabled || option.reorderable)
    ? option.key
    : undefined
}

function clearHoveredColumn() {
  if (!dragging.value)
    hoveredColumnKey.value = undefined
}

async function focusMovedColumn(key: string) {
  await nextTick()
  if (!open.value)
    return

  const handles = panelRef.value?.querySelectorAll<HTMLButtonElement>('[data-column-handle]')
  const handle = Array.from(handles ?? []).find(handle => handle.dataset.columnKey === key)
  handle?.focus({ preventScroll: true })
  handle?.scrollIntoView({ block: 'nearest' })
  const index = props.options.findIndex(option => option.key === key)
  const option = props.options[index]
  if (option)
    announcement.value = locale.value.table.movedColumn(option.label, index + 1)
}

function moveWithKeyboard(key: string, direction: -1 | 1) {
  const options = reorderable.value
  const index = options.findIndex(option => option.key === key)
  const target = options[index + direction]
  if (index < 0 || !target)
    return

  move(props.options.indexOf(options[index]!), props.options.indexOf(target))
  void focusMovedColumn(key)
}

function closeAndFocus() {
  open.value = false
  triggerRef.value?.$el.focus()
}

function handleTab(event: KeyboardEvent) {
  const controls = panelRef.value?.querySelectorAll<HTMLElement>('input:not(:disabled), button:not(:disabled)')
  if (!controls?.length)
    return

  const edge = event.shiftKey
    ? controls[0]
    : controls[controls.length - 1]
  if (document.activeElement !== edge)
    return

  // 浮层挂在 body 下；边界处回到触发按钮，继续工具栏原有的 Tab 顺序。
  if (event.shiftKey)
    event.preventDefault()
  closeAndFocus()
}

function handleFocusOut(event: FocusEvent) {
  if (!dragging.value && event.relatedTarget instanceof Node
    && !panelRef.value?.contains(event.relatedTarget)
    && !triggerRef.value?.$el.contains(event.relatedTarget)) {
    open.value = false
  }
}

watch(open, async (value) => {
  if (!value) {
    dragging.value = false
    hoveredColumnKey.value = undefined
    announcement.value = ''
    return
  }
  await nextTick()
  panelRef.value?.querySelector<HTMLElement>('input:not(:disabled), button:not(:disabled)')?.focus({ preventScroll: true })
})
</script>

<template>
  <Tooltip v-if="editing" placement="top" :offset="6" :show-after="columnHintDelay" :content="locale.table.finishResize">
    <IconButton
      ref="trigger"
      type="primary"
      :class="ns.e('trigger')"
      :aria-label="locale.table.finishResize"
      @click="toggleRuler()"
    >
      <Check class="size-4.5" aria-hidden="true" />
    </IconButton>
  </Tooltip>
  <Popover
    v-else
    v-model="open"
    :class="[ns.b(), ns.is('open', open)]"
    placement="bottom-end"
    :arrow-surface-class="{ top: 'bg-(--z-popover-header-bg)' }"
  >
    <template #reference>
      <IconButton
        ref="trigger"
        :class="ns.e('trigger')"
        :aria-label="locale.table.columns" plain
        :pressed="open"
        aria-haspopup="dialog"
        :aria-expanded="open"
        :aria-controls="open ? panelId : undefined"
      >
        <Columns3 class="size-4.5" aria-hidden="true" />
      </IconButton>
    </template>

    <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- dialog 统一处理内部控件冒泡的键盘事件 -->
    <div
      :id="panelId"
      ref="panel"
      :class="[ns.e('panel'), ns.is('dragging', dragging)]"
      role="dialog"
      :aria-label="locale.table.columns"
      @keydown.esc.stop.prevent="closeAndFocus"
      @keydown.tab="handleTab"
      @focusout="handleFocusOut"
    >
      <div :class="ns.e('header')">
        <span class="text-z-sm font-bold text-z-text">{{ locale.table.columns }}</span>
        <span class="text-z-xs text-z-text-secondary">{{ visibleCount }} / {{ options.length }}</span>
      </div>
      <p :id="`${panelId}-reorder-help`" class="sr-only">
        {{ locale.table.columnInstructions }}
      </p>
      <p class="sr-only" role="status" aria-live="polite">
        {{ announcement }}
      </p>
      <Scrollbar ref="scrollbar" max-height="min(20rem, calc(100dvh - 10rem))">
        <div
          ref="list"
          :class="ns.e('list')"
          role="list"
          :aria-label="locale.table.columnList"
          @pointermove="updateHoveredColumn"
          @pointerleave="clearHoveredColumn"
        >
          <div
            v-for="option in options"
            :key="option.key"
            role="listitem"
            :class="[ns.e('item'), ns.is('checked', option.visible), ns.is('disabled', option.disabled)]"
            :data-column-key="option.key"
            :data-reorderable="option.reorderable"
            :data-highlighted="hoveredColumnKey === option.key"
          >
            <Checkbox
              :model-value="option.visible"
              :label="option.label"
              :disabled="option.disabled"
              class="min-h-9 min-w-0 flex-1 px-2 py-2"
              @update:model-value="emit('change', option.key, $event)"
            />
            <IconButton
              v-if="option.reorderable && reorderable.length > 1"
              link
              :aria-label="locale.table.moveColumn(option.label)"
              :aria-describedby="`${panelId}-reorder-help`"
              :data-column-key="option.key"
              data-column-handle
              size="small"
              :class="[ns.e('handle'), sortable && 'touch-none! cursor-grab! active:cursor-grabbing!']"
              @keydown.up.stop.prevent="moveWithKeyboard(option.key, -1)"
              @keydown.down.stop.prevent="moveWithKeyboard(option.key, 1)"
            >
              <GripVertical class="size-3.5" aria-hidden="true" />
            </IconButton>
            <span v-else-if="!option.reorderable" class="grid size-z-control-sm shrink-0 place-items-center text-z-text-tertiary">
              <LockKeyhole class="size-3.5" role="img" :aria-label="locale.table.fixedColumn" />
            </span>
          </div>
        </div>
      </Scrollbar>
      <div class="flex items-center justify-end px-2 pb-2">
        <Button v-if="ruler?.start" text type="primary" size="small" class="me-auto" :class="ns.e('resize')" @click="toggleRuler()">
          {{ locale.table.adjustWidths }}
        </Button>
        <Button text size="small" :class="ns.e('reset')" @click="emit('reset')">
          {{ locale.table.reset }}
        </Button>
      </div>
    </div>
  </Popover>
</template>
