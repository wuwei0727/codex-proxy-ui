import type { Ref } from 'vue'
import type { SelectOption, SelectOptionGroup, SelectOptionValue, SelectProps, SelectTag, SelectValue } from '../types'
import { computed } from 'vue'

interface SelectItem<Value extends SelectOptionValue> {
  option: SelectOption<Value>
  group?: SelectOptionGroup<Value>
  index: number
  created?: boolean
}

export function useSelectOptions<Multiple extends boolean, Value extends SelectOptionValue>(
  props: Readonly<SelectProps<Multiple, Value>>,
  model: Ref<SelectValue<Multiple, Value>>,
  search: Ref<string>,
) {
  const source = computed(() => {
    const items: SelectItem<Value>[] = []
    const byValue = new Map<Value, SelectItem<Value>>()
    function add(item: SelectOption<Value>, group?: SelectOptionGroup<Value>) {
      const option = group?.disabled
        ? { ...item, disabled: true }
        : item
      const entry = { option, group, index: items.length }
      items.push(entry)
      byValue.set(option.value, entry)
    }
    for (const item of props.options) {
      if ('options' in item) {
        for (const option of item.options)
          add(option, item)
      }
      else {
        add(item)
      }
    }
    return { items, byValue }
  })

  const selectedValues = computed<Value[]>(() => Array.isArray(model.value)
    ? model.value as Value[]
    : model.value === undefined || model.value === ''
      ? []
      : [model.value as Value])
  const selectedSet = computed(() => new Set(selectedValues.value))
  const selectedOptions = computed<SelectTag<Value>[]>((previous) => {
    // 搜索结果可能只包含当前页，保留仍选中项的名称与禁用状态。
    const cached = props.remote || props.filterMethod
      ? new Map(previous?.map(option => [option.value, option]))
      : undefined
    return selectedValues.value.map((value) => {
      const item = source.value.byValue.get(value)
      const option = item?.option ?? cached?.get(value) ?? {
        value,
        label: String(value),
      }
      return {
        ...option,
        index: item?.index ?? -1,
        currentLabel: option.label,
        isDisabled: Boolean(option.disabled),
      }
    })
  })
  const selectedOption = computed(() => {
    const option = selectedOptions.value[0]
    if (!props.multiple && option && (option.index >= 0 || props.allowCreate || props.remote || props.filterMethod))
      return option
  })

  const displayed = computed<SelectItem<Value>[]>(() => {
    if (props.loading)
      return []
    const { items } = source.value
    const keyword = search.value
    const filter = props.filterable && !props.remote && !props.filterMethod && keyword.toLocaleLowerCase()
    const results = filter
      ? items.filter(({ option }) => `${option.label} ${option.description ?? ''}`.toLocaleLowerCase().includes(filter))
      : items
    if (!props.allowCreate || !props.filterable || !keyword.trim())
      return results
    // 原值与展示名称都参与去重，避免通过创建同值选项绕开禁用状态。
    const matches = (option: SelectOption<Value>) => option.label === keyword || String(option.value) === keyword
    if (items.some(({ option }) => matches(option)) || selectedOptions.value.some(matches))
      return results
    return [
      {
        option: { label: keyword, value: keyword as Value },
        index: -1,
        created: true,
      },
      ...results,
    ]
  })
  const sections = computed(() => {
    const result: { group?: SelectOptionGroup<Value>, items: { option: SelectOption<Value>, index: number }[] }[] = []
    // 仅有匹配选项的组参与渲染，标题不占用键盘导航和插槽索引。
    displayed.value.forEach(({ group, option }, index) => {
      let section = result.at(-1)
      if (!section || section.group !== group) {
        section = { group, items: [] }
        result.push(section)
      }
      section.items.push({ option, index })
    })
    return result
  })

  function isOptionDisabled(option: SelectOption<Value>) {
    const limit = props.multipleLimit ?? 0
    return Boolean(option.disabled || (props.multiple && limit > 0
      && selectedValues.value.length >= limit && !selectedSet.value.has(option.value)))
  }

  return {
    selectedValues,
    selectedSet,
    selectedOptions,
    selectedOption,
    displayed,
    sections,
    isOptionDisabled,
  }
}
