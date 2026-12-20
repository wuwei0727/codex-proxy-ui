import type { ComputedRef, InjectionKey } from 'vue'
import type { CollapseActiveName, CollapseProps } from './types'

interface CollapseContext {
  props: Readonly<CollapseProps>
  activeNames: ComputedRef<readonly CollapseActiveName[]>
  toggle: (name: CollapseActiveName) => void
  navigate: (event: KeyboardEvent) => void
}

export const collapseKey: InjectionKey<CollapseContext> = Symbol('collapse')
