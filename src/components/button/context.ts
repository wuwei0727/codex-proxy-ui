import type { InjectionKey } from 'vue'
import type { ButtonGroupProps } from './types'

export const buttonGroupKey: InjectionKey<Readonly<ButtonGroupProps>> = Symbol('button-group')
