<script setup lang="ts">
import type { CascaderComponentProps, CascaderEmits, CascaderNode, CascaderSlots, CascaderTag } from './types'
import { ChevronDown, CircleX } from '@lucide/vue'
import { useElementSize, useEventListener } from '@vueuse/core'
import { computed, nextTick, provide, shallowRef, useAttrs, useId, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import TagOverflow from '../../shared/components/TagOverflow.vue'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { clearButtonClass, getInputClasses, getInputTagClass, inputFieldClass } from '../../shared/styles/input'
import { isComposingKey } from '../../shared/utils/keyboard'
import { formFieldKey } from '../form/context'
import Popover from '../popover/Popover.vue'
import Tag from '../tag/Tag.vue'
import CascaderMenus from './components/CascaderMenus.vue'
import { useCascader } from './composables/useCascader'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<CascaderComponentProps>(), {
  disabled: undefined,
  showAllLevels: true,
  separator: ' / ',
  maxCollapseTags: 1,
  debounce: 300,
  placement: 'bottom-start',
  teleported: true,
  persistent: true,
  fitInputWidth: false,
  fallbackPlacements: () => [
    'bottom-start',
    'bottom',
    'top-start',
    'top',
    'right',
    'left',
  ],
  effect: 'light',
  showCheckedStrategy: 'child',
  validateEvent: true,
  showPrefix: true,
})
const emit = defineEmits<CascaderEmits>()
defineSlots<CascaderSlots>()
const locale = useLocale()
const ns = useNamespace('cascader')
const size = useComponentSize(() => props.size)
const disabled = useFormDisabled(props)
const { controlId, invalid, describedBy, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(useAttrs(), () => props.validateEvent)
provide(formFieldKey, null)
const popover = useTemplateRef('popover')
const control = useTemplateRef('control')
const input = useTemplateRef('input')
const contentRef = useTemplateRef('content')
const cascaderPanelRef = useTemplateRef('panel')
const menuId = `cascader-${useId()}`
const { width } = useElementSize(control, undefined, { box: 'border-box' })
const open = shallowRef(false)
const query = shallowRef('')
const state = useCascader(props, {
  change(value) {
    emit('change', value)
    query.value = ''
    void validate('change')
  },
  expand: path => emit('expandChange', path),
  close: () => { open.value = false },
})
const { checkedNodes, active, config, suggestions, getCheckedNodes } = state
const multiple = computed(() => config.value.multiple)
const presentText = computed(() => multiple.value
  ? ''
  : checkedNodes.value[0]?.text ?? '')
const tagSize = computed(() => size.value === 'small'
  ? 'small'
  : 'default')
const tagClass = computed(() => getInputTagClass(props.tagType, props.tagEffect))
const tags = computed<CascaderTag[]>(() => {
  if (!multiple.value)
    return []
  const nodes = props.showCheckedStrategy === 'parent'
    ? getCheckedNodes().filter(node => !node.parent?.checked)
    : checkedNodes.value
  return nodes.map(node => ({
    key: node.uid,
    node,
    text: node.text,
    closable: !disabled.value && !node.isDisabled,
  }))
})
const shown = computed(() => props.collapseTags
  ? tags.value.slice(0, props.maxCollapseTags)
  : tags.value)
const hidden = computed(() => tags.value.slice(shown.value.length).map(tag => ({ value: tag.key, label: tag.text, disabled: !tag.closable })))
const canClear = computed(() => props.clearable && !disabled.value && !open.value && checkedNodes.value.length > 0)
// 普通菜单按列自然展开。只有搜索建议面板使用 fitInputWidth。
const suggestionStyle = computed(() => {
  if (!suggestions.value)
    return
  if (typeof props.fitInputWidth === 'number')
    return { width: `${props.fitInputWidth}px` }
  const measured = width.value || control.value?.getBoundingClientRect().width || 0
  return props.fitInputWidth
    ? { width: `${measured}px` }
    : { minWidth: `min(${measured}px, 100vw - 1.5rem)` }
})

function togglePopperVisible(visible = !open.value) {
  open.value = !!visible && !disabled.value
}
function focus() {
  input.value?.focus({ preventScroll: true })
}
useEventListener(control, 'click', openControl)
function openControl(event: MouseEvent) {
  if (disabled.value || (event.target instanceof Element && event.target.closest('button')))
    return
  focus()
  togglePopperVisible(props.filterable && event.target === input.value
    ? true
    : !open.value)
}
function clear() {
  if (!canClear.value)
    return
  state.clearCheckedNodes()
  emit('clear')
  focus()
}
function deleteTag(tag?: CascaderTag) {
  if (!tag?.closable || disabled.value)
    return
  state.check(tag.node, false)
  emit('removeTag', tag.node.valueByOption)
  focus()
}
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
  if (key === 'Backspace' && !query.value && multiple.value) {
    deleteTag(tags.value.at(-1))
    return
  }
  if (props.filterable && (key === ' ' || (query.value && [
    'ArrowRight',
    'ArrowLeft',
    'Home',
    'End',
  ].includes(key)))) {
    return
  }
  if (!open.value && ['Enter', ' ', 'ArrowUp', 'ArrowDown'].includes(key)) {
    event.preventDefault()
    togglePopperVisible(true)
  }
  else if (open.value) {
    state.handleKeyDown(event)
  }
}

watch(disabled, (value) => {
  if (value)
    open.value = false
})
watch(open, (visible) => {
  if (visible) {
    // 快速重开会中断上次退场，此时不会触发 closed。
    suggestions.value = undefined
    state.loadLazyRootNodes()
    state.reveal()
    void nextTick(() => cascaderPanelRef.value?.scrollToExpandingNode())
  }
  else {
    query.value = ''
  }
  emit('visibleChange', visible)
})
watch(state.menus, () => popover.value?.updatePosition(), { flush: 'post' })
const inputText = computed({
  get: () => open.value && props.filterable
    ? query.value
    : presentText.value,
  set: (value: string) => {
    if (!props.filterable || disabled.value)
      return
    open.value = true
    query.value = value
  },
})
watch([
  query,
  () => props.filterable,
], ([keyword, filterable], _, onCleanup) => {
  // 关闭时立即取消筛选，保留搜索结果和宽度直到浮层退场结束。
  if (!open.value)
    return
  if (suggestions.value)
    state.reveal()
  suggestions.value = undefined
  if (!keyword || !filterable)
    return
  let cancelled = false
  const timer = setTimeout(async () => {
    try {
      if (await props.beforeFilter?.(keyword) === false || cancelled)
        return
    }
    catch { return }
    const matches = state.getFlattedNodes(!config.value.checkStrictly).filter((node: CascaderNode) =>
      !node.isDisabled && (props.filterMethod
        ? props.filterMethod(node, keyword)
        : node.text.includes(keyword)))
    suggestions.value = matches
    active.value = matches[0]
  }, props.debounce)
  onCleanup(() => {
    cancelled = true
    clearTimeout(timer)
  })
})
defineExpose({
  focus,
  blur: () => input.value?.blur(),
  togglePopperVisible,
  getCheckedNodes,
  cascaderPanelRef,
  contentRef,
  presentText,
})
</script>

<template>
  <Popover
    ref="popover"
    v-model="open"
    :class="[
      ns.b(), ns.m(size), ns.is('open', open), ns.is('disabled', disabled), ns.is('invalid', invalid),
      ns.is('multiple', multiple), ns.is('filterable', filterable), ns.is('selected', !!presentText),
    ]"
    v-bind="rootAttrs"
    :placement="placement"
    :fallback-placements="fallbackPlacements"
    :teleported="teleported"
    :persistent="persistent"
    :popper-class="popperClass"
    :popper-style="popperStyle"
    :trigger="[]"
    :disabled="disabled"
    :show-arrow="false"
    @closed="suggestions = undefined"
  >
    <template #reference>
      <div ref="control" class="group/field" :class="[ns.e('wrapper'), getInputClasses(size, disabled, invalid, { open, inset: tags.length ? 'item' : 'text', trailing: true })]">
        <span v-if="$slots.prefix" :class="ns.e('prefix')"><slot name="prefix" /></span>
        <div :class="ns.e('selection')">
          <slot v-if="tags.length" name="tag" :data="tags" :delete-tag="deleteTag">
            <Tag
              v-for="tag in shown"
              :key="tag.key"
              :size="tagSize"
              :type="tagType"
              :effect="tagEffect"
              :disabled="disabled"
              :closable="tag.closable"
              :class="[ns.e('tag'), tagClass]"
              :close-label="locale.select.remove(tag.text)"
              @close="deleteTag(tag)"
            >
              <span :class="ns.e('tag-text')">{{ tag.text }}</span>
            </Tag>
            <TagOverflow
              v-if="hidden.length"
              :items="hidden"
              :tag-type="tagType"
              :tag-effect="tagEffect"
              :size="tagSize"
              :tooltip="collapseTagsTooltip"
              :max-height="maxCollapseTagsTooltipHeight"
              :disabled="disabled"
              :blocked="open"
              :teleported="teleported"
              :more-label="locale.select.more(hidden.length)"
              :panel-label="locale.select.remaining"
              :close-label="locale.select.remove"
              @remove="key => deleteTag(tags.find(tag => tag.key === key))"
              @focus-control="focus"
            />
          </slot>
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
            :aria-controls="open ? menuId : undefined"
            :aria-activedescendant="open && active ? `${menuId}-${active.uid}` : undefined"
            :aria-required="ariaRequired"
            :aria-invalid="invalid || undefined"
            :aria-describedby="describedBy"
            :disabled="disabled"
            :readonly="!filterable"
            :placeholder="tags.length ? undefined : presentText || placeholder || locale.select.placeholder"
            :class="[ns.e('input'), inputFieldClass]"
            @keydown="handleKeydown"
            @focus="emit('focus', $event)"
            @blur="emit('blur', $event); validate('blur')"
          >
        </div>
        <span :class="ns.e('indicator')">
          <ChevronDown :class="ns.e('icon')" :size="16" aria-hidden="true" />
          <button
            v-if="canClear"
            type="button"
            :aria-label="locale.select.clear"
            :class="[ns.e('clear'), clearButtonClass]"
            @mousedown.prevent
            @click.stop="clear"
          >
            <component :is="clearIcon ?? CircleX" :size="14" aria-hidden="true" />
          </button>
        </span>
      </div>
    </template>
    <div ref="content" :class="[ns.e('dropdown'), ns.em('dropdown', effect)]" :style="suggestionStyle">
      <div v-if="$slots.header" :class="ns.e('header')">
        <slot name="header" />
      </div>
      <CascaderMenus
        ref="panel"
        :state="state"
        :menu-id="menuId"
        :height="height"
        :virtual-scroll="virtualScroll"
        :item-size="itemSize"
      >
        <template v-if="$slots.default" #default="scope">
          <slot v-bind="scope" />
        </template>
        <template v-if="$slots['suggestion-item']" #suggestion-item="scope">
          <slot name="suggestion-item" v-bind="scope" />
        </template>
        <template v-if="$slots.empty" #empty>
          <slot name="empty" />
        </template>
      </CascaderMenus>
      <div v-if="$slots.footer" :class="ns.e('footer')">
        <slot name="footer" />
      </div>
    </div>
  </Popover>
</template>
