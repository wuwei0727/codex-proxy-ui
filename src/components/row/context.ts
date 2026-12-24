import type { InjectionKey, Ref } from 'vue'

export const rowGutterKey: InjectionKey<Readonly<Ref<number>>> = Symbol('rowGutter')
