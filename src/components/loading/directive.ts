import type { DirectiveBinding, ObjectDirective } from 'vue'
import type { LoadingBinding } from './types'
import en from '../../locale/lang/en'
import { useNamespace } from '../../shared/composables/useNamespace'

interface LoadingState {
  overlay: HTMLDivElement
  label: HTMLSpanElement
  previousPosition: string | null
  previousBusy: string | null
  hadOverflowHidden: boolean
}

const ns = useNamespace('loading')
const states = new WeakMap<HTMLElement, LoadingState>()

function hideLoading(element: HTMLElement) {
  const state = states.get(element)
  if (!state)
    return

  state.overlay.remove()
  if (state.previousBusy === null)
    element.removeAttribute('aria-busy')
  else
    element.setAttribute('aria-busy', state.previousBusy)
  if (!state.hadOverflowHidden)
    element.classList.remove('overflow-hidden')
  if (state.previousPosition !== null)
    element.style.position = state.previousPosition
  states.delete(element)
}

function createLoading(element: HTMLElement): LoadingState {
  const overlay = document.createElement('div')
  overlay.setAttribute('role', 'status')
  overlay.setAttribute('aria-live', 'polite')

  const panel = document.createElement('div')
  panel.className = ns.e('panel')
  const mark = document.createElement('span')
  mark.className = ns.e('spinner')
  mark.setAttribute('aria-hidden', 'true')
  const label = document.createElement('span')
  label.className = ns.e('text')
  panel.append(mark, label)
  overlay.append(panel)

  const state = {
    overlay,
    label,
    previousPosition: getComputedStyle(element).position === 'static'
      ? element.style.position
      : null,
    previousBusy: element.getAttribute('aria-busy'),
    hadOverflowHidden: element.classList.contains('overflow-hidden'),
  }
  states.set(element, state)
  return state
}

function syncLoading(element: HTMLElement, { value }: DirectiveBinding<LoadingBinding>) {
  const options = typeof value === 'object' && value !== null
    ? value
    : { loading: value }
  if (!options.loading) {
    hideLoading(element)
    return
  }

  const state = states.get(element) ?? createLoading(element)
  if (state.previousPosition !== null)
    element.style.position = 'relative'
  element.classList.add('overflow-hidden')
  element.setAttribute('aria-busy', 'true')
  state.label.textContent = options.text ?? en.common.loading
  state.overlay.className = options.preserveContent
    ? `${ns.b()} ${ns.m('preserve-content')}`
    : ns.b()
  // Vue 更新纯文本子节点时会移除蒙层，复用原节点补回容器。
  if (state.overlay.parentElement !== element)
    element.append(state.overlay)
}

export const loading: ObjectDirective<HTMLElement, LoadingBinding> = {
  mounted: syncLoading,
  updated: syncLoading,
  beforeUnmount: hideLoading,
}

declare module 'vue' {
  interface GlobalDirectives {
    vLoading: typeof loading
  }
}
