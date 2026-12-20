import type { InjectionKey } from 'vue'
import type { ChoiceGroupContext } from '../../shared/composables/useChoiceGroup'
import type { CheckboxValue } from './types'

interface CheckboxGroupContext extends ChoiceGroupContext {
  isChecked: (value: CheckboxValue) => boolean
  isLimited: (checked: boolean) => boolean
  toggle: (value: CheckboxValue, checked: boolean) => void
}

export const checkboxGroupKey: InjectionKey<CheckboxGroupContext> = Symbol('checkbox-group')
