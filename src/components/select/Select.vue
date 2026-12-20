<script setup lang="ts" generic="Multiple extends boolean = false, Value extends string | number = string">
import type { SelectEmits, SelectOption, SelectProps, SelectSize, SelectSlots, SelectValue } from './types'
import { ChevronDown, X } from '@lucide/vue'
import { useEventListener, useTimeoutFn } from '@vueuse/core'
import { computed, provide, useAttrs, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { useZIndex } from '../../shared/composables/useZIndex'
import { clearButtonClass, getInputClasses, inputFieldClass } from '../../shared/styles/input'
import { getSelectOptionClasses } from '../../shared/styles/selectOption'
import Empty from '../empty/Empty.vue'
import { formFieldKey } from '../form/context'
import Scrollbar from '../scrollbar/Scrollbar.vue'
import SelectTags from './components/SelectTags.vue'
import { useSelect } from './composables/useSelect'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<SelectProps<Multiple, Value>>(),
  {
    validateEvent: true,
    disabled: undefined,
    debounce: 300,
    popperClass: '',
    reserveKeyword: true,
    maxCollapseTags: 1,
  },
)
const emit = defineEmits<SelectEmits<Multiple, Value>>()
defineSlots<SelectSlots<Value>>()
const ns = useNamespace('select')
const locale = useLocale()

const model = defineModel<SelectValue<Multiple, Value>>({ required: true })
const attrs = useAttrs()
const rootRef = useTemplateRef<HTMLElement>('rootRef')
const triggerRef = useTemplateRef<HTMLButtonElement | HTMLInputElement>('triggerRef')
const controlRef = useTemplateRef<HTMLElement>('controlRef')
const popoverRef = useTemplateRef<HTMLElement>('popoverRef')
const listboxRef = useTemplateRef<HTMLElement>('listboxRef')
const scrollbarRef = useTemplateRef<InstanceType<typeof Scrollbar>>('scrollbarRef')
const { controlId, invalid, describedBy, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(attrs, () => props.validateEvent)
const {
  disabled,
  selectId,
  componentSize,
  isOptionDisabled,
  open,
  search,
  activeIndex,
  popoverStyle,
  popoverMaxHeight,
  popoverPlacement,
  selectedValues,
  selectedOptions,
  selectionLabel,
  sections,
  selectedOption,
  optionId,
  toggleMenu,
  openMenu,
  closeMenu,
  handleTriggerKeydown,
  removeOption,
  handleOptionFocus,
  chooseOption,
  handleEscape,
} = useSelect(props, model, {
  rootRef,
  triggerRef,
  controlRef,
  popoverRef,
  listboxRef,
  scrollbarRef,
}, {
  change(value, created) {
    emit('change', value)
    if (props.filterable && props.multiple && (created || !props.reserveKeyword) && search.value)
      setQuery('')
    validate('change')
  },
  removeTag(value) {
    emit('removeTag', value)
  },
})
// 下拉面板和标签操作属于内部辅助控件，不继承选择字段的身份与校验状态
provide(formFieldKey, null)
const zIndex = useZIndex(() => open.value)
const hasTags = computed(() => props.multiple && selectedOptions.value.length > 0)
const canClear = computed(() => props.clearable && !disabled.value && selectedOptions.value.some(option => !props.multiple || !option.disabled))
const fieldAttrs = computed(() => ({
  ...controlAttrs.value,
  'disabled': disabled.value,
  'role': 'combobox',
  'aria-expanded': open.value,
  'aria-controls': open.value
    ? `${selectId}-listbox`
    : undefined,
  'aria-activedescendant': open.value && activeIndex.value >= 0
    ? optionId(activeIndex.value)
    : undefined,
  'aria-describedby': describedBy.value,
  'aria-invalid': invalid.value || undefined,
  'aria-required': ariaRequired.value,
}) as const)
const { start: scheduleSearch, stop: cancelSearch } = useTimeoutFn(
  (value: string) => props.remoteMethod?.(value),
  () => props.debounce,
  { immediate: false },
)
watch(() => open.value && props.filterable && props.remote && !disabled.value, (searchable) => {
  if (!searchable)
    cancelSearch()
}, { flush: 'sync' })
function setQuery(value: string) {
  void openMenu()
  search.value = value
  emit('queryChange', value)
  if (props.filterMethod) {
    props.filterMethod(value)
  }
  else if (props.remote && props.remoteMethod) {
    if (props.debounce > 0) {
      scheduleSearch(value)
    }
    else {
      cancelSearch()
      props.remoteMethod(value)
    }
  }
}
const query = computed({
  get: () => search.value,
  set: setQuery,
})
useEventListener(controlRef, 'click', (event) => {
  if (!props.filterable || disabled.value || !(event.target instanceof Element) || event.target.closest('button, [data-z-popover-trigger]'))
    return
  triggerRef.value?.focus()
  if (event.target.closest('[data-select-indicator]'))
    toggleMenu()
  else void openMenu()
})
const iconSizes: Record<SelectSize, number> = { small: 14, default: 16, large: 17 }

function optionClasses(option: SelectOption<Value>, index: number) {
  const optionDisabled = isOptionDisabled(option)
  const selected = selectedValues.value.includes(option.value)
  const active = activeIndex.value === index
  return [
    ns.e('option'),
    ns.is('disabled', optionDisabled),
    ns.is('selected', selected),
    ns.is('active', active),
    getSelectOptionClasses(componentSize.value, optionDisabled, selected, active),
  ]
}
watch(open, visible => emit('visibleChange', visible))
function clear() {
  if (disabled.value)
    return
  const value = (props.multiple
    ? selectedOptions.value.filter(option => option.disabled).map(option => option.value)
    : undefined) as SelectValue<Multiple, Value>
  model.value = value
  emit('change', value)
  emit('clear')
  validate('change')
  triggerRef.value?.focus()
}
defineExpose({
  focus: () => triggerRef.value?.focus(),
  blur: () => triggerRef.value?.blur(),
  clear,
  open: openMenu,
  close: closeMenu,
})
</script>

<template>
  <div
    ref="rootRef"
    class="relative inline-block min-w-0 text-left"
    :class="[
      ns.b(), ns.m(componentSize), ns.is('disabled', disabled), ns.is('invalid', invalid),
      ns.is('open', open), ns.is('multiple', multiple), ns.is('filterable', filterable), ns.is('loading', loading),
    ]"
    v-bind="rootAttrs"
  >
    <div
      ref="controlRef"
      class="group/select relative flex w-full items-center gap-2 text-left font-emphasis leading-none"
      :class="[ns.e('wrapper'), getInputClasses(componentSize, disabled, invalid, { open, inset: hasTags ? 'item' : 'text', trailing: true })]"
      :style="{ anchorName: `--${selectId}` }"
    >
      <button
        v-if="!filterable"
        v-bind="fieldAttrs"
        :id="controlId"
        ref="triggerRef"
        type="button"
        class="absolute inset-0 size-full cursor-pointer rounded-z border-0 bg-transparent p-0 text-inherit outline-none disabled:cursor-not-allowed"
        :class="ns.e('trigger')"
        @click="toggleMenu"
        @focus="emit('focus', $event)"
        @blur="emit('blur', $event); validate('blur')"
        @keydown="handleTriggerKeydown"
      >
        <span class="sr-only">{{ selectionLabel || (placeholder ?? locale.select.placeholder) }}</span>
      </button>
      <span v-if="$slots.prefix" :class="ns.e('prefix')" class="pointer-events-none inline-flex shrink-0 text-(--field-affix)">
        <slot name="prefix" />
      </span>
      <div class="pointer-events-none relative flex min-w-0 flex-1 flex-wrap items-center gap-1" :class="ns.e('selection')">
        <SelectTags
          v-if="hasTags"
          :options="selectedOptions"
          :size="componentSize === 'small' ? 'small' : 'default'"
          :disabled="disabled"
          :collapse="collapseTags"
          :tooltip="collapseTagsTooltip"
          :limit="maxCollapseTags"
          :menu-open="open"
          @remove="removeOption"
          @focus-control="triggerRef?.focus()"
        >
          <template v-if="$slots.tag" #tag="scope">
            <slot name="tag" v-bind="scope" />
          </template>
          <template v-if="$slots.label" #label="scope">
            <slot name="label" v-bind="scope" />
          </template>
        </SelectTags>
        <span v-if="$slots.label && selectedOption && !query" class="min-w-0 truncate" :class="[ns.e('label'), filterable ? 'absolute inset-x-0' : 'flex-1']">
          <slot name="label" :label="selectedOption.label" :value="selectedOption.value" :index="selectedOption.index" />
        </span>
        <input
          v-if="filterable"
          v-bind="fieldAttrs"
          :id="controlId"
          ref="triggerRef"
          v-model="query"
          type="text"
          autocomplete="off"
          aria-autocomplete="list"
          :placeholder="hasTags || ($slots.label && selectedOption) ? undefined : selectedOption?.label ?? placeholder ?? locale.select.placeholder"
          class="pointer-events-auto w-0 min-w-[3ch] flex-[1_1_3ch] truncate p-0"
          :class="[ns.e('trigger'), inputFieldClass, selectedOption && 'placeholder:font-emphasis!', selectedOption && !open && !disabled && 'placeholder:text-z-text!']"
          @focus="emit('focus', $event)"
          @blur="emit('blur', $event); validate('blur')"
          @keydown="handleTriggerKeydown"
        >
        <span
          v-else-if="!hasTags && !($slots.label && selectedOption)"
          aria-hidden="true"
          class="min-w-0 truncate"
          :class="[
            selectedOption ? ns.e('label') : ns.e('placeholder'),
            selectedOption?.description ? 'max-w-1/2 shrink-0' : 'flex-1',
            !disabled && !selectedOption && 'text-z-text-quaternary',
          ]"
        >
          {{ selectedOption?.label ?? placeholder ?? locale.select.placeholder }}
        </span>
        <span
          v-if="!filterable && !$slots.label && selectedOption?.description"
          class="min-w-0 flex-1 truncate font-normal"
          :class="[ns.e('description'), disabled ? 'text-z-text-disabled' : 'text-z-text-tertiary']"
        >
          {{ selectedOption.description }}
        </span>
      </div>
      <span
        data-select-indicator
        class="relative inline-grid size-(--field-row) shrink-0 place-items-center"
        :class="[ns.e('indicator'), filterable && !disabled ? 'cursor-pointer' : 'pointer-events-none']"
      >
        <component
          :is="suffixIcon ?? ChevronDown"
          aria-hidden="true"
          class="pointer-events-none transition-transform duration-z-base ease-z-enter"
          :class="[ns.e('icon'), open ? 'rotate-180 text-(--field-affix-state,var(--z-color-primary-text))' : 'text-(--field-affix)', canClear && !open && 'group-focus-within/select:opacity-0 group-hover/select:opacity-0']"
          :size="iconSizes[componentSize]"
        />
        <button
          v-if="canClear && !open"
          type="button"
          :aria-label="locale.select.clear"
          :class="[ns.e('clear'), clearButtonClass]"
          class="pointer-events-none absolute inset-0 opacity-0 group-focus-within/select:pointer-events-auto group-focus-within/select:opacity-100 group-hover/select:pointer-events-auto group-hover/select:opacity-100"
          @mousedown.prevent
          @click.stop="clear"
        >
          <component :is="clearIcon ?? X" :size="14" aria-hidden="true" />
        </button>
      </span>
    </div>

    <Teleport to="body">
      <Transition name="z-slide-fade">
        <div
          v-if="open"
          ref="popoverRef"
          data-z-overlay
          :data-z-placement="popoverPlacement"
          :class="[ns.e('dropdown'), popperClass]"
          class="fixed z-50 rounded-z-lg border-0 bg-z-bg-elevated shadow-z-popover"
          :style="[popoverStyle, { zIndex }]"
        >
          <Scrollbar ref="scrollbarRef" :max-height="popoverMaxHeight" class="rounded-z-lg" @scroll="emit('popupScroll', $event)" @end-reached="emit('endReached', $event)">
            <div
              :id="`${selectId}-listbox`"
              ref="listboxRef"
              class="flex flex-col gap-1 p-1"
              :class="ns.e('list')"
              role="listbox"
              :aria-labelledby="controlId"
              :aria-multiselectable="multiple || undefined"
              :aria-busy="loading || undefined"
            >
              <div v-if="sections.length === 0" class="shrink-0" :class="ns.e('empty')">
                <slot name="empty" :search="search">
                  <p v-if="loading" role="status" class="m-0 px-3 py-2 text-center text-z text-z-text-secondary" :class="ns.e('loading')">
                    {{ loadingText ?? locale.common.loading }}
                  </p>
                  <Empty v-else :title="search ? noMatchText ?? locale.select.noMatches : noDataText ?? locale.select.empty" size="small" surface="none" role="status" />
                </slot>
              </div>

              <div
                v-for="(section, sectionIndex) in sections"
                :key="sectionIndex"
                :class="section.group ? [ns.e('group'), 'flex shrink-0 flex-col gap-1'] : 'contents'"
                :role="section.group ? 'group' : undefined"
                :aria-label="section.group?.label"
                :aria-disabled="section.group?.disabled || undefined"
              >
                <span v-if="section.group" aria-hidden="true" class="truncate px-3 pt-1.5 pb-1 text-z-xs font-emphasis text-z-text-tertiary" :class="ns.e('group-label')">
                  {{ section.group.label }}
                </span>
                <button
                  v-for="{ option, index } in section.items"
                  :id="optionId(index)"
                  :key="option.value"
                  type="button"
                  role="option"
                  :aria-selected="selectedValues.includes(option.value)"
                  tabindex="-1"
                  :disabled="isOptionDisabled(option)"
                  :class="optionClasses(option, index)"
                  @mouseenter="activeIndex = isOptionDisabled(option) ? activeIndex : index"
                  @focus="handleOptionFocus(index)"
                  @mousedown.prevent
                  @click="chooseOption(option, index)"
                  @keydown.esc="handleEscape"
                >
                  <slot name="option" :option="option" :index="index" :selected="selectedValues.includes(option.value)" :disabled="isOptionDisabled(option)">
                    <span class="min-w-0 wrap-anywhere" :class="[ns.e('option-label'), option.description ? 'max-w-1/2 shrink-0' : 'flex-1']">{{ option.label }}</span>
                    <span
                      v-if="option.description"
                      class="min-w-0 flex-1 font-normal wrap-anywhere"
                      :class="[ns.e('option-description'), isOptionDisabled(option) ? 'text-z-text-disabled' : 'text-z-text-tertiary']"
                    >
                      {{ option.description }}
                    </span>
                  </slot>
                </button>
              </div>
            </div>
          </Scrollbar>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
