import type { InjectionKey, Ref } from 'vue'
import type { StepsProps } from './types'

export const stepsKey: InjectionKey<{
  props: Readonly<Required<StepsProps>>
  register: (element: Readonly<Ref<HTMLElement | null>>) => Readonly<Ref<number>>
}> = Symbol('steps')
