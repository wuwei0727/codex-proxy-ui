import type { InjectionKey } from 'vue'
import type { TourProps, TourStepProps } from './types'

export const tourKey: InjectionKey<{
  props: Readonly<TourProps>
  titleId: string
  descriptionId: string
  register: (step: Readonly<TourStepProps>, close: () => void) => () => void
  close: () => void
}> = Symbol('tour')
