import type { InjectionKey, Ref, VNodeChild } from 'vue'
import type { TabPaneProps } from './types'

export interface Pane {
  id: string
  props: Readonly<TabPaneProps>
  label: () => VNodeChild
  element: Readonly<Ref<HTMLElement | null>>
}

export const tabsKey: InjectionKey<{
  activeId: Readonly<Ref<string | undefined>>
  register: (pane: Pane) => () => void
}> = Symbol('tabs')
