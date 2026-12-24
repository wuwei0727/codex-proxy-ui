import type { InjectionKey, Ref } from 'vue'
import type { AnchorProps } from './types'

export const anchorKey: InjectionKey<{
  props: Readonly<AnchorProps>
  current: Readonly<Ref<string>>
  register: (href: string) => () => void
  click: (event: MouseEvent, href?: string) => void
}> = Symbol('anchor')
