import type { ComponentSize } from '../types'
import { computed, inject, provide } from 'vue'
import { configSizeKey } from '../../components/config-provider/context'
import { formSizeKey } from '../../components/form/context'

type SizeSource = () => ComponentSize | undefined

export function provideComponentSize(source: SizeSource, scope: 'config' | 'form') {
  const key = scope === 'config'
    ? configSizeKey
    : formSizeKey
  const parent = inject(key, null)
  // 未配置的作用域保持透明，分页等组件可以保留自己的默认尺寸
  provide(key, computed(() => source() ?? parent?.value))
}

export function useComponentSize(source: SizeSource, fallback: ComponentSize = 'default') {
  const form = inject(formSizeKey, null)
  const config = inject(configSizeKey, null)
  return computed(() => source() ?? form?.value ?? config?.value ?? fallback)
}
