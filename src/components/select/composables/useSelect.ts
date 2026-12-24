import type { Ref } from 'vue'
import type Scrollbar from '../../scrollbar/Scrollbar.vue'
import type { SelectOption, SelectOptionValue, SelectProps, SelectValue } from '../types'
import type { SelectPositionElements } from './useSelectPosition'
import { onClickOutside } from '@vueuse/core'
import { computed, nextTick, ref, useId, watch } from 'vue'
import { useLocale } from '../../../locale/context'
import { useComponentSize } from '../../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../../shared/composables/useFormDisabled'
import { onModalClose } from '../../../shared/composables/useModal'
import { focusableElements } from '../../../shared/utils/focusable'
import { getListJumpIndex, isComposingKey } from '../../../shared/utils/keyboard'
import { scrollOptionIntoView } from '../../../shared/utils/scrollOptionIntoView'
import { useSelectOptions } from './useSelectOptions'
import { useSelectPosition } from './useSelectPosition'

interface SelectElements extends SelectPositionElements {
  rootRef: Ref<HTMLElement | null>
  popoverRef: Ref<HTMLElement | null>
  triggerRef: Ref<HTMLButtonElement | HTMLInputElement | null>
  scrollbarRef: Ref<InstanceType<typeof Scrollbar> | null>
}

export function useSelect<Multiple extends boolean, Value extends SelectOptionValue>(
  props: Readonly<SelectProps<Multiple, Value>>,
  model: Ref<SelectValue<Multiple, Value>>,
  elements: SelectElements,
  callbacks: { change: (value: SelectValue<Multiple, Value>, created?: boolean) => void, removeTag: (value: Value) => void },
) {
  const { rootRef, triggerRef, popoverRef, listboxRef, scrollbarRef } = elements
  const disabled = useFormDisabled(props)
  const componentSize = useComponentSize(() => props.size)
  const search = ref('')
  const open = ref(false)
  const activeIndex = ref(-1)
  const selectId = `z-select-${useId()}`
  const {
    popoverStyle,
    popoverMaxHeight,
    popoverPlacement,
    updatePopoverPosition,
  } = useSelectPosition(open, selectId, elements)

  const { selectedValues, selectedSet, selectedOptions, selectedOption, displayed, sections, isOptionDisabled } = useSelectOptions(props, model, search)
  const locale = useLocale()
  const selectionLabel = computed(() => new Intl.ListFormat(locale.value.name).format(selectedOptions.value.map(option => option.label)))

  function optionId(index: number) {
    return `${selectId}-option-${index}`
  }

  function setActiveToSelected() {
    const first = props.defaultFirstOption && (props.filterable || props.remote)
    if (!first && displayed.value[0]?.created) {
      activeIndex.value = -1
      return
    }
    const selected = first
      ? -1
      : displayed.value.findIndex(({ option }) => selectedSet.value.has(option.value) && !isOptionDisabled(option))
    activeIndex.value = selected >= 0
      ? selected
      : displayed.value.findIndex(({ option }) => !isOptionDisabled(option))
  }

  function scrollActiveIntoView() {
    const wrap = scrollbarRef.value?.wrapRef
    if (!open.value || !wrap)
      return
    const option = listboxRef.value?.querySelector(`[id="${optionId(activeIndex.value)}"]`)
    scrollOptionIntoView(wrap, option)
  }

  async function openMenu() {
    if (disabled.value || open.value)
      return

    open.value = true
    if (props.filterable)
      triggerRef.value?.focus()
    setActiveToSelected()
    await nextTick()
    updatePopoverPosition()
    await nextTick()
    scrollActiveIntoView()
  }

  function closeMenu() {
    open.value = false
    if (search.value && props.filterable)
      props.filterMethod?.('')
    search.value = ''
  }
  onModalClose(closeMenu)

  function toggleMenu() {
    if (open.value) {
      closeMenu()
      return
    }

    void openMenu()
  }

  function moveActive(delta: number) {
    const items = displayed.value
    let index = activeIndex.value < 0 && delta < 0
      ? 0
      : activeIndex.value
    for (let step = 0; step < items.length; step++) {
      index = (index + delta + items.length) % items.length
      if (!isOptionDisabled(items[index]!.option)) {
        activeIndex.value = index
        scrollActiveIntoView()
        return
      }
    }
  }

  function handleOptionFocus(index: number) {
    const option = displayed.value[index]?.option
    if (!option || isOptionDisabled(option))
      return

    activeIndex.value = index
    scrollActiveIntoView()
  }

  function chooseOption(option: SelectOption<Value>, index: number) {
    if (disabled.value || isOptionDisabled(option))
      return

    const value = (props.multiple
      ? selectedSet.value.has(option.value)
        ? selectedValues.value.filter(value => value !== option.value)
        : [...selectedValues.value, option.value]
      : option.value) as SelectValue<Multiple, Value>
    const created = displayed.value[index]?.created
    model.value = value
    callbacks.change(value, created)
    activeIndex.value = index
    if (!props.multiple) {
      closeMenu()
      triggerRef.value?.focus()
    }
  }

  function chooseActive() {
    const option = displayed.value[activeIndex.value]?.option
    if (!option)
      return

    chooseOption(option, activeIndex.value)
  }

  function removeOption(value: Value) {
    const option = selectedOptions.value.find(option => option.value === value)
    if (disabled.value || !option || option.disabled)
      return
    const next = selectedValues.value.filter(item => item !== value) as SelectValue<Multiple, Value>
    model.value = next
    callbacks.change(next)
    callbacks.removeTag(value)
  }

  function handleEscape(event: KeyboardEvent) {
    if (!open.value || event.defaultPrevented || isComposingKey(event))
      return

    // 先关闭下拉层，避免同一次按键继续关闭外层弹窗。
    event.preventDefault()
    event.stopPropagation()
    closeMenu()
    triggerRef.value?.focus()
  }

  function handleTab(event: KeyboardEvent) {
    const panel = popoverRef.value
    if (!open.value || !panel || event.defaultPrevented)
      return
    // Tab 可进入面板里的重试等操作，避免跳到 Teleport 挂载点之后的页面控件。
    const actions = focusableElements(panel).filter(el => el !== scrollbarRef.value?.wrapRef)
    const trigger = triggerRef.value
    const fromTrigger = event.target === trigger
    const index = actions.indexOf(event.target as HTMLElement)
    const next = actions[index + (event.shiftKey
      ? -1
      : 1)]
    if (next) {
      event.preventDefault()
      next.focus()
      return
    }
    if (!fromTrigger) {
      event.preventDefault()
      trigger?.focus()
    }
    if (fromTrigger || !event.shiftKey)
      closeMenu()
  }

  function handleTriggerKeydown(event: KeyboardEvent) {
    if (disabled.value || isComposingKey(event))
      return

    if (open.value) {
      const items = displayed.value
      const index = getListJumpIndex(event.key, activeIndex.value, items.length, i => isOptionDisabled(items[i]!.option))
      if (index !== undefined) {
        event.preventDefault()
        event.stopPropagation()
        handleOptionFocus(index)
        return
      }
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open.value) {
        void openMenu()
        return
      }
      moveActive(1)
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open.value) {
        void openMenu()
        return
      }
      moveActive(-1)
      return
    }

    const searching = event.target instanceof HTMLInputElement
    if (event.key === 'Enter' || (event.key === ' ' && !searching)) {
      event.preventDefault()
      if (!open.value) {
        void openMenu()
        return
      }
      chooseActive()
      return
    }

    if (event.key === 'Escape')
      handleEscape(event)
    if (event.key === 'Tab')
      handleTab(event)
  }

  watch(
    [
      displayed,
      componentSize,
      () => props.multipleLimit,
      () => props.defaultFirstOption,
    ],
    async ([items, size, limit, first], [previous, oldSize, oldLimit, oldFirst]) => {
      if (!open.value)
        return
      // 远程结果只在末尾追加时，保留当前滚动位置和键盘定位的选项。
      const active = items[activeIndex.value]?.option
      const appended = props.remote && size === oldSize && limit === oldLimit && first === oldFirst
        && active && !isOptionDisabled(active) && previous.length < items.length
        && previous.every(({ option }, index) => option.value === items[index]?.option.value)
      if (!appended)
        setActiveToSelected()
      await nextTick()
      updatePopoverPosition()
      if (!appended) {
        await nextTick()
        scrollActiveIntoView()
      }
    },
  )

  watch(model, async () => {
    const active = displayed.value[activeIndex.value]?.option
    if (open.value && (!active || isOptionDisabled(active))) {
      setActiveToSelected()
      scrollActiveIntoView()
    }
    await nextTick()
    updatePopoverPosition()
  })
  watch(() => props.loading, async (loading) => {
    if (loading || !open.value)
      return
    await nextTick()
    // 重试操作结束后其按钮会卸载，将键盘焦点交还给仍存在的选择控件。
    if (open.value && (document.activeElement === document.body || popoverRef.value?.contains(document.activeElement)))
      triggerRef.value?.focus()
  })
  watch(disabled, (value) => {
    if (value)
      closeMenu()
  })

  watch(open, (visible, _, onCleanup) => {
    if (visible) {
      onCleanup(onClickOutside(rootRef, closeMenu, {
        ignore: [popoverRef],
      }))
    }
  })

  return {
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
    selectedSet,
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
    handleTab,
    chooseOption,
    handleEscape,
  }
}
