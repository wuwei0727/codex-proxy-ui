import { computed, inject, shallowRef, watch } from 'vue'
import { configProviderKey } from '../../components/config-provider/context'

let sequence = 0

export function useZIndex(isOpen: () => boolean, override?: () => number | undefined) {
  const config = inject(configProviderKey, null)
  const order = shallowRef(0)
  // 跨 Teleport 的浮层按打开顺序叠放。退场时保留原层级，服务端不修改共享计数。
  watch(() => isOpen() && override?.() === undefined, (automatic) => {
    if (automatic && typeof window !== 'undefined')
      order.value = ++sequence
  }, { immediate: true, flush: 'sync' })
  return computed(() => override?.() ?? (config?.value.zIndex ?? 2000) + order.value)
}
