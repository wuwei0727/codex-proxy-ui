<script setup lang="ts">
import type { TreeEmits, TreeKey } from '../tree/types'
import type { TreeSelectEmits, TreeSelectProps, TreeSelectSlots, TreeSelectValue } from './types'
import { ChevronDown, X } from '@lucide/vue'
import { useElementSize, useEventListener } from '@vueuse/core'
import { computed, provide, shallowRef, useAttrs, useId, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import TagOverflow from '../../shared/components/TagOverflow.vue'
import { provideComponentSize, useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { clearButtonClass, getInputClasses, inputFieldClass, inputTagClass } from '../../shared/styles/input'
import { isComposingKey } from '../../shared/utils/keyboard'
import { formFieldKey } from '../form/context'
import Popover from '../popover/Popover.vue'
import Scrollbar from '../scrollbar/Scrollbar.vue'
import Tag from '../tag/Tag.vue'
import { treeDefaults } from '../tree/context'
import Tree from '../tree/Tree.vue'
import { useTreeSelect } from './composables/useTreeSelect'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<TreeSelectProps>(), {
  ...treeDefaults,
  disabled: undefined,
  valueKey: 'value',
  validateEvent: true,
  teleported: true,
  popperClass: '',
  reserveKeyword: true,
  maxCollapseTags: 1,
})
const emit = defineEmits<TreeSelectEmits>()
defineSlots<TreeSelectSlots>()
const ns = useNamespace('tree-select')
const model = defineModel<TreeSelectValue>()
const locale = useLocale()
const size = useComponentSize(() => props.size)
provideComponentSize(() => props.size, 'form')
const disabled = useFormDisabled(props)
const { controlId, invalid, describedBy, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(useAttrs(), () => props.validateEvent)
provide(formFieldKey, null)

const open = shallowRef(false)
const query = shallowRef('')
const treeId = `z-tree-select-${useId()}`
const treeRef = useTemplateRef<InstanceType<typeof Tree>>('tree')
const input = useTemplateRef<HTMLInputElement>('input')
const control = useTemplateRef<HTMLElement>('control')
const { width } = useElementSize(control, undefined, { box: 'border-box' })
const { activeId, select, onCheck, options, remove, update, filter, revealSelection } = useTreeSelect(props, model, (value) => {
  emit('change', value)
  if (!props.multiple)
    open.value = false
  else if (!props.reserveKeyword)
    query.value = ''
  void validate('change')
})
const hasTags = computed(() => props.multiple && options.value.length > 0)
const tagSize = computed(() => size.value === 'small'
  ? 'small'
  : 'default')
const shown = computed(() => props.collapseTags
  ? options.value.slice(0, Math.max(1, props.maxCollapseTags))
  : options.value)
const hidden = computed(() => options.value.slice(shown.value.length))
const canClear = computed(() => props.clearable && !disabled.value && options.value.some(item => !props.multiple || !item.disabled))
const label = computed(() => props.multiple
  ? ''
  : options.value[0]?.label ?? '')
const inputText = computed({
  get: () => props.filterable ? query.value : label.value,
  set: (value: string) => {
    if (props.filterable && !disabled.value) {
      open.value = true
      query.value = value
    }
  },
})

watch(open, (visible) => {
  if (visible)
    revealSelection()
  else
    query.value = ''
  emit('visibleChange', visible)
})
watch(query, (text) => {
  if (props.filterMethod)
    props.filterMethod(text)
  else
    filter(text)
})
watch(disabled, (value) => {
  if (value)
    open.value = false
})

function focus() {
  input.value?.focus({ preventScroll: true })
}
function clear() {
  update(props.multiple
    ? options.value.filter(item => item.disabled).map(item => item.value)
    : undefined)
  emit('clear')
  focus()
}
function removeTag(value: TreeKey) {
  remove(value)
  emit('removeTag', value)
  focus()
}
useEventListener(control, 'click', (event) => {
  if (disabled.value || !(event.target instanceof Element) || event.target.closest('button'))
    return
  focus()
  open.value = props.filterable && event.target === input.value
    ? true
    : !open.value
})
function handleKeydown(event: KeyboardEvent) {
  if (disabled.value || isComposingKey(event))
    return
  const key = event.key
  if (key === 'Tab' || key === 'Escape') {
    if (open.value && key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
    }
    open.value = false
    return
  }
  if (key === 'Backspace' && props.multiple && !query.value) {
    const option = [...options.value].reverse().find(item => !item.disabled)
    if (option)
      removeTag(option.value)
    return
  }
  if (props.filterable && (key === ' ' || (query.value && [
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
  ].includes(key)))) {
    return
  }
  if (open.value) {
    treeRef.value?.handleKeydown(event)
    if (key === 'Enter')
      event.preventDefault()
  }
  else if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
    event.preventDefault()
    open.value = true
  }
}

function nodeClick(...args: TreeEmits['nodeClick']) {
  emit('nodeClick', ...args)
  if (select(args[1]) && !props.multiple)
    open.value = false
}
function check(...args: TreeEmits['check']) {
  onCheck(...args)
  emit('check', ...args)
}
defineExpose({
  treeRef,
  focus,
  blur: () => input.value?.blur(),
})
</script>

<template>
  <Popover
    v-model="open"
    v-bind="rootAttrs"
    class="min-w-0"
    :class="[
      ns.b(), ns.m(size), ns.is('disabled', disabled), ns.is('invalid', invalid),
      ns.is('open', open), ns.is('multiple', multiple), ns.is('filterable', filterable),
    ]"
    placement="bottom-start"
    :trigger="[]"
    :show-arrow="false"
    :disabled="disabled"
    :teleported="teleported"
    :popper-class="popperClass"
  >
    <template #reference>
      <div
        ref="control"
        class="group/field relative flex w-full items-center gap-2 text-left font-emphasis leading-none"
        :class="[ns.e('wrapper'), getInputClasses(size, disabled, invalid, { open, inset: hasTags ? 'item' : 'text', trailing: true })]"
      >
        <span v-if="$slots.prefix" :class="ns.e('prefix')" class="inline-flex shrink-0 text-(--field-affix)">
          <slot name="prefix" />
        </span>
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1" :class="ns.e('selection')">
          <template v-if="hasTags">
            <Tag
              v-for="item in shown"
              :key="item.value"
              :size="tagSize"
              :closable="!disabled && !item.disabled"
              :disabled="disabled"
              :close-label="locale.select.remove(item.label)"
              :class="[ns.e('tag'), inputTagClass]"
              @close="removeTag(item.value)"
            >
              <span class="block max-w-48 truncate">{{ item.label }}</span>
            </Tag>
            <TagOverflow
              v-if="hidden.length"
              :items="hidden"
              :size="tagSize"
              :tooltip="collapseTagsTooltip"
              :disabled="disabled"
              :blocked="open"
              :more-label="locale.select.more(hidden.length)"
              :panel-label="locale.select.remaining"
              :close-label="locale.select.remove"
              @remove="removeTag"
              @focus-control="focus"
            />
          </template>
          <input
            v-bind="controlAttrs"
            :id="controlId"
            ref="input"
            v-model="inputText"
            type="text"
            role="combobox"
            aria-haspopup="tree"
            autocomplete="off"
            :aria-autocomplete="filterable ? 'list' : 'none'"
            :aria-expanded="open"
            :aria-controls="open ? treeId : undefined"
            :aria-activedescendant="open ? activeId : undefined"
            :aria-invalid="invalid || undefined"
            :aria-required="ariaRequired"
            :aria-describedby="describedBy"
            :disabled="disabled"
            :readonly="!filterable"
            :placeholder="hasTags ? undefined : label || (placeholder ?? locale.select.placeholder)"
            class="w-0 min-w-[3ch] flex-[1_1_3ch] truncate p-0"
            :class="[ns.e('trigger'), inputFieldClass, !filterable && !disabled && 'cursor-pointer', label && !open && !disabled && 'placeholder:font-emphasis! placeholder:text-z-text!']"
            @keydown="handleKeydown"
            @focus="emit('focus', $event)"
            @blur="emit('blur', $event); validate('blur')"
          >
        </div>
        <span class="relative inline-grid size-(--field-row) shrink-0 place-items-center" :class="[ns.e('indicator'), !disabled && 'cursor-pointer']">
          <ChevronDown
            :size="16"
            aria-hidden="true"
            class="transition-transform duration-z-base ease-z-enter motion-reduce:transition-none"
            :class="[ns.e('icon'), open ? 'rotate-180 text-(--field-affix-state,var(--z-color-primary-text))' : 'text-(--field-affix)', canClear && !open && 'group-focus-within/field:opacity-0 group-hover/field:opacity-0']"
          />
          <button
            v-if="canClear && !open"
            type="button"
            :aria-label="locale.select.clear"
            class="pointer-events-none absolute inset-0 opacity-0 group-focus-within/field:pointer-events-auto group-focus-within/field:opacity-100 group-hover/field:pointer-events-auto group-hover/field:opacity-100"
            :class="[ns.e('clear'), clearButtonClass]"
            @mousedown.prevent
            @click.stop="clear"
          >
            <X :size="14" aria-hidden="true" />
          </button>
        </span>
      </div>
    </template>
    <Scrollbar
      max-height="min(18rem, 50dvh)"
      class="max-w-[calc(100vw-1.5rem)] rounded-z-lg"
      :class="ns.e('dropdown')"
      :style="{ width: width ? `${width}px` : undefined }"
    >
      <Tree
        :id="treeId"
        ref="tree"
        :aria-labelledby="controlId"
        tabindex="-1"
        class="p-1"
        :class="ns.e('tree')"
        :props="props.props"
        :icon="icon"
        :indent="indent"
        :expand-on-click-node="expandOnClickNode && !checkStrictly"
        :check-on-click-node="checkOnClickNode"
        :check-on-click-leaf="checkOnClickLeaf"
        :show-checkbox="showCheckbox"
        :empty-text="query ? noMatchText ?? locale.select.noMatches : noDataText ?? emptyText ?? locale.select.empty"
        @node-click="nodeClick"
        @check="check"
        @node-expand="(...args) => emit('nodeExpand', ...args)"
        @node-collapse="(...args) => emit('nodeCollapse', ...args)"
        @current-change="(...args) => emit('currentChange', ...args)"
        @check-change="(...args) => emit('checkChange', ...args)"
      >
        <template v-if="$slots.default" #default="scope">
          <slot v-bind="scope" />
        </template>
        <template v-if="$slots.empty" #empty>
          <slot name="empty" />
        </template>
      </Tree>
    </Scrollbar>
  </Popover>
</template>
