<script setup lang="ts" generic="T extends object = AutocompleteDataItem">
import type { AutocompleteDataItem, AutocompleteEmits, AutocompleteInstance, AutocompleteProps, AutocompleteSlots } from './types'
import { useElementSize } from '@vueuse/core'
import { computed, nextTick, useAttrs, useId, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useNamespace } from '../../shared/composables/useNamespace'
import { getSelectOptionClasses } from '../../shared/styles/selectOption'
import { getListJumpIndex, isComposingKey } from '../../shared/utils/keyboard'
import { scrollOptionIntoView } from '../../shared/utils/scrollOptionIntoView'
import Input from '../input/Input.vue'
import Popover from '../popover/Popover.vue'
import Scrollbar from '../scrollbar/Scrollbar.vue'
import { useSuggestions } from './composables/useSuggestions'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<AutocompleteProps<T>>(), {
  valueKey: 'value',
  debounce: 300,
  triggerOnFocus: true,
  loopNavigation: true,
  placement: 'bottom-start',
  teleported: true,
  appendTo: 'body',
  showArrow: false,
  disabled: undefined,
})
const emit = defineEmits<AutocompleteEmits<T>>()
defineSlots<AutocompleteSlots<T>>()
const model = defineModel<string | number>({ default: '' })
const ns = useNamespace('autocomplete')
const locale = useLocale()
const size = useComponentSize(() => props.size)
const disabled = useFormDisabled(props)
const blocked = computed(() => disabled.value || props.readonly)
const attrs = useAttrs()
const inputAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style')))
const inputRef = useTemplateRef<InstanceType<typeof Input>>('inputRef')
const popperRef = useTemplateRef<InstanceType<typeof Popover>>('popperRef')
const scrollbar = useTemplateRef<InstanceType<typeof Scrollbar>>('scrollbar')
const list = useTemplateRef('list')
const root = useTemplateRef('root')
const { width } = useElementSize(root)
const listId = `z-autocomplete-${useId()}`
const { activated, visible, loading, suggestions, highlightedIndex, highlight, close, request, getData } = useSuggestions<T>(props, blocked)
const activeId = computed(() => highlightedIndex.value < 0
  ? undefined
  : `${listId}-${highlightedIndex.value}`)

watch([highlightedIndex, suggestions], () => {
  const wrap = scrollbar.value?.wrapRef
  if (wrap)
    scrollOptionIntoView(wrap, list.value?.children[highlightedIndex.value])
}, { flush: 'post' })

function valueOf(item: T) {
  const value = item[props.valueKey as keyof T]
  return typeof value === 'number'
    ? value
    : String(value ?? '')
}

let lastInput: string | number = model.value
function update(value: string | number) {
  lastInput = value
  emit('input', value)
  model.value = value
}
watch(model, (value) => {
  if (lastInput !== value)
    close()
  lastInput = value
})

function handleFocus(event: FocusEvent) {
  emit('focus', event)
  if (blocked.value)
    return
  activated.value = true
  if (props.triggerOnFocus)
    request(String(model.value))
}

function handleBlur(event: FocusEvent) {
  close()
  emit('blur', event)
}

async function handleSelect(item: T) {
  if (blocked.value)
    return
  update(valueOf(item))
  emit('select', item)
  close()
  await nextTick()
}

async function handleKeyEnter() {
  if (blocked.value || inputRef.value?.isComposing)
    return
  const item = suggestions.value[highlightedIndex.value]
  if (visible.value && item)
    return handleSelect(item)
  if (props.selectWhenUnmatched)
    emit('select', { value: model.value })
  request(String(model.value))
}

function keydown(event: KeyboardEvent) {
  if (blocked.value || event.defaultPrevented || isComposingKey(event))
    return
  const jump = visible.value
    ? getListJumpIndex(event.key, highlightedIndex.value, suggestions.value.length)
    : undefined
  if (jump !== undefined) {
    event.preventDefault()
    highlight(jump)
  }
  else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!visible.value) {
      request(String(model.value))
    }
    else {
      highlight(highlightedIndex.value + (event.key === 'ArrowDown'
        ? 1
        : -1))
    }
  }
  else if (event.key === 'Enter') {
    event.preventDefault()
    void handleKeyEnter()
  }
  else if (event.key === 'Escape' && activated.value) {
    if (visible.value || loading.value) {
      event.stopPropagation()
      event.preventDefault()
    }
    close()
  }
}

defineExpose<AutocompleteInstance<T>>({
  get inputRef() { return inputRef.value },
  get popperRef() { return popperRef.value },
  get activated() { return activated.value },
  get suggestions() { return suggestions.value },
  get loading() { return loading.value },
  get highlightedIndex() { return highlightedIndex.value },
  getData,
  handleSelect,
  handleKeyEnter,
  highlight,
  close,
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
})
</script>

<template>
  <Popover
    ref="popperRef"
    :class="[ns.b(), attrs.class]"
    :style="attrs.style"
    :model-value="visible"
    :trigger="[]"
    :placement="placement"
    :fallback-placements="['bottom-start', 'top-start']"
    :show-arrow="showArrow"
    :teleported="teleported"
    :append-to="appendTo"
    :popper-class="[ns.e('popper'), popperClass]"
    :popper-style="[{ [fitInputWidth ? 'width' : 'minWidth']: `${width}px` }, popperStyle]"
    @update:model-value="!$event && close()"
  >
    <template #reference>
      <div ref="root" :class="ns.e('wrapper')">
        <slot name="prepend" />
        <Input
          ref="inputRef"
          v-bind="inputAttrs"
          :class="ns.e('input')"
          :model-value="String(model ?? '')"
          :size="size"
          :disabled="disabled"
          :readonly="readonly"
          :clearable="clearable"
          :placeholder="placeholder"
          role="combobox"
          aria-autocomplete="list"
          :aria-expanded="visible"
          :aria-controls="visible ? listId : undefined"
          :aria-activedescendant="activeId"
          @input="update($event); request($event)"
          @change="emit('change', $event)"
          @clear="close(); emit('clear')"
          @focus="handleFocus"
          @click="!activated && triggerOnFocus && request(String(model))"
          @blur="handleBlur"
          @keydown="keydown"
        >
          <template v-if="$slots.prefix" #prefix>
            <slot name="prefix" />
          </template>
          <template v-if="$slots.suffix" #suffix>
            <slot name="suffix" />
          </template>
        </Input>
        <slot name="append" />
      </div>
    </template>
    <div @mousedown.prevent>
      <div v-if="$slots.header" :class="ns.e('header')">
        <slot name="header" />
      </div>
      <Scrollbar ref="scrollbar" max-height="min(244px, 40dvh)">
        <div :id="listId" ref="list" :class="ns.e('list')" role="listbox" :aria-busy="loading">
          <div v-if="loading" role="status" :class="ns.e('loading')">
            <slot name="loading">
              {{ locale.common.loading }}
            </slot>
          </div>
          <button
            v-for="(item, index) in suggestions"
            :id="`${listId}-${index}`"
            :key="index"
            type="button"
            tabindex="-1"
            role="option"
            :aria-selected="highlightedIndex === index"
            :class="[ns.e('item'), getSelectOptionClasses(size, false, false, highlightedIndex === index)]"
            @mousemove="highlightedIndex = index"
            @click="handleSelect(item)"
          >
            <slot :item="item">
              {{ valueOf(item) }}
            </slot>
          </button>
        </div>
      </Scrollbar>
      <div v-if="$slots.footer" :class="ns.e('footer')">
        <slot name="footer" />
      </div>
    </div>
  </Popover>
</template>
