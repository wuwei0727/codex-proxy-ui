import type { Ref } from 'vue'
import type { AutocompleteProps } from '../types'
import { watchDebounced } from '@vueuse/core'
import { computed, onScopeDispose, shallowRef, watch } from 'vue'
import { onModalClose } from '../../../shared/composables/useModal'

export function useSuggestions<T extends object>(props: Readonly<AutocompleteProps<T>>, blocked: Ref<boolean>) {
  const activated = shallowRef(false)
  const loading = shallowRef(false)
  const suggestions = shallowRef<T[]>([])
  const highlightedIndex = shallowRef(-1)
  const visible = computed(() => activated.value && (suggestions.value.length > 0 || (loading.value && !props.hideLoading)))
  let version = 0
  const pending = shallowRef<{ query: string }>()
  watchDebounced(pending, (request) => {
    if (request && request === pending.value)
      return getData(request.query)
  }, {
    debounce: () => props.debounce ?? 300,
  })

  // 输入变化就作废上一批结果，防抖等待期间也不能用回车提交旧选项。
  function reset() {
    version++
    pending.value = undefined
    loading.value = false
    suggestions.value = []
    highlightedIndex.value = -1
  }

  function close() {
    reset()
    activated.value = false
  }

  function request(value: string) {
    if (blocked.value || (!value && !props.triggerOnFocus))
      return close()
    reset()
    activated.value = true
    pending.value = { query: value }
  }

  async function getData(value: string) {
    if (blocked.value)
      return
    reset()
    const id = version
    loading.value = true
    const done = (items: T[]) => {
      if (version !== id)
        return
      loading.value = false
      suggestions.value = items
      highlightedIndex.value = props.highlightFirstItem && items.length
        ? 0
        : -1
    }
    const source = props.fetchSuggestions
    if (typeof source !== 'function')
      return done(source ?? [])
    try {
      const result = await source(value, done)
      if (Array.isArray(result))
        done(result)
    }
    catch (error) {
      if (id === version) {
        close()
        throw error
      }
    }
  }

  function highlight(index: number) {
    const count = suggestions.value.length
    if (!visible.value || !count)
      return
    if (index < 0) {
      highlightedIndex.value = props.loopNavigation
        ? count - 1
        : -1
    }
    else if (index >= count) {
      highlightedIndex.value = props.loopNavigation
        ? 0
        : count - 1
    }
    else {
      highlightedIndex.value = index
    }
  }

  watch(blocked, (value) => {
    if (value)
      close()
  })
  onModalClose(close)
  onScopeDispose(close)
  return {
    activated,
    visible,
    loading,
    suggestions,
    highlightedIndex,
    highlight,
    close,
    request,
    getData,
  }
}
