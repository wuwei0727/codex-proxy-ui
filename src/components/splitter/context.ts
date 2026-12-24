import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { SplitterPanelProps, SplitterPanelSlots } from './types'

export interface Panel {
  element: Readonly<Ref<HTMLElement | null>>
  props: SplitterPanelProps
  slots: SplitterPanelSlots
  resize: (size: number) => void
}

export const splitterKey: InjectionKey<{
  register: (panel: Panel) => ComputedRef<number | undefined>
}> = Symbol('splitter')
