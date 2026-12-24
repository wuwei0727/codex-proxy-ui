import type { InjectionKey } from 'vue'
import type { TimelineProps } from './types'

export const timelineKey: InjectionKey<Readonly<Required<TimelineProps>>> = Symbol('timeline')
