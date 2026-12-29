<script setup lang="ts">
import type { ConfigProviderProps } from './types'
import { computed, inject, provide } from 'vue'
import { localeKey, useLocale } from '../../locale/context'
import { provideComponentSize } from '../../shared/composables/useComponentSize'
import { configProviderKey, tableConfigKey } from './context'

const props = defineProps<ConfigProviderProps>()
defineSlots<{ default: (scope: { config: ConfigProviderProps }) => unknown }>()
const parent = inject(configProviderKey, null)

// 表格沿用原有的逐项覆盖规则，其余配置按顶层属性继承。
const table = computed(() => {
  const previous = parent?.value.table
  if (!previous || !props.table)
    return props.table ?? previous
  return {
    ...previous,
    ...props.table,
    tooltipOptions: {
      ...previous.tooltipOptions,
      ...props.table.tooltipOptions,
    },
  }
})
const config = computed<ConfigProviderProps>(() => ({
  size: props.size ?? parent?.value.size,
  locale: props.locale ?? parent?.value.locale,
  zIndex: props.zIndex ?? parent?.value.zIndex,
  button: props.button ?? parent?.value.button,
  card: props.card ?? parent?.value.card,
  form: props.form ?? parent?.value.form,
  link: props.link ?? parent?.value.link,
  table: table.value,
}))

provide(configProviderKey, config)
provide(tableConfigKey, computed(() => table.value ?? {}))
provideComponentSize(() => props.size, 'config')
provide(localeKey, useLocale(() => props.locale))
</script>

<template>
  <slot :config="config" />
</template>
