import { computed, shallowRef, watchPostEffect } from 'vue'

export function useScrollTarget(source: () => Window | HTMLElement | string | null | undefined) {
  const target = shallowRef<HTMLElement | Window>()
  // 模板引用和选择器都要等 DOM 更新后再解析，避免首次挂载时读到空节点。
  watchPostEffect(() => {
    const value = source()
    target.value = !value
      ? window
      : typeof value === 'string'
        ? document.querySelector<HTMLElement>(value) ?? undefined
        : value
  })
  const element = computed(() => target.value && 'document' in target.value
    ? target.value.document.documentElement
    : target.value)
  return { target, element }
}
