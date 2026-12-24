import type { InjectionKey, Ref } from 'vue'
import type { ChoiceGroupContext } from '../../shared/composables/useChoiceGroup'
import type { RadioValue } from './types'

interface RadioGroupContext extends ChoiceGroupContext {
  name: Readonly<Ref<string>>
  model: Readonly<Ref<RadioValue | undefined>>
  select: (value: RadioValue) => void
}

export const radioGroupKey: InjectionKey<RadioGroupContext> = Symbol('radio-group')
