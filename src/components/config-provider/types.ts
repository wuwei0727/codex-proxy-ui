import type { UiLocale } from '../../locale/types'
import type { ComponentSize } from '../../shared/types'
import type { ButtonConfigContext } from '../button/types'
import type { CardConfigContext } from '../card/types'
import type { FormConfigContext } from '../form/types'
import type { LinkConfigContext } from '../link/types'
import type { TableTooltipConfig } from '../table/types'
import type ConfigProvider from './ConfigProvider.vue'

export interface ConfigProviderProps {
  size?: ComponentSize
  locale?: UiLocale
  zIndex?: number
  button?: ButtonConfigContext
  card?: CardConfigContext
  form?: FormConfigContext
  link?: LinkConfigContext
  table?: TableTooltipConfig
}

export type ConfigProviderEmits = InstanceType<typeof ConfigProvider>['$emit']
export type ConfigProviderSlots = InstanceType<typeof ConfigProvider>['$slots']
export type ConfigProviderInstance = InstanceType<typeof ConfigProvider>
