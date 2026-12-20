import type { Ref } from 'vue'
import type { ImageProps } from '../types'
import { useIntersectionObserver } from '@vueuse/core'
import { computed, shallowRef, watch } from 'vue'

export function useImageSource(container: Readonly<Ref<HTMLElement | null>>, props: ImageProps) {
  const deferred = computed(() => props.loading !== 'eager' && (props.lazy
    || (props.loading === 'lazy' && typeof HTMLImageElement !== 'undefined' && !('loading' in HTMLImageElement.prototype))))
  const visible = shallowRef(false)
  const root = computed(() => {
    if (!deferred.value || !container.value || !props.scrollContainer)
      return undefined
    return typeof props.scrollContainer === 'string'
      ? document.querySelector<HTMLElement>(props.scrollContainer) ?? undefined
      : props.scrollContainer
  })

  watch([
    () => props.src,
    deferred,
  ], () => {
    visible.value = false
  })
  const target = computed(() => deferred.value && !visible.value
    ? container.value
    : null)
  const { isSupported } = useIntersectionObserver(target, ([entry]) => {
    if (entry?.isIntersecting)
      visible.value = true
  }, { root })

  return computed(() => !deferred.value || visible.value || (container.value !== null && !isSupported.value))
}
