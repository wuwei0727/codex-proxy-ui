import type { InjectionKey, Ref } from 'vue'
import type { ComponentSize } from '../../shared/types'
import type { TableTooltipConfig } from '../table/types'
import type { ConfigProviderProps } from './types'

type ConfigKey<T> = InjectionKey<Readonly<Ref<T>>>

export const configSizeKey: ConfigKey<ComponentSize | undefined> = Symbol('config-size')
export const configProviderKey: ConfigKey<ConfigProviderProps> = Symbol('config-provider')
export const tableConfigKey: ConfigKey<TableTooltipConfig> = Symbol('table-config')
