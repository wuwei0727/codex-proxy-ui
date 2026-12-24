import type { AppContext } from 'vue'
import type { MessageConfig, MessageHandle, MessageOptions, MessageParams, MessagePlacement, MessageService, MessageState, MessageType } from './types'
import { h, isVNode, render, shallowReactive } from 'vue'
import MessageItem from './components/MessageItem.vue'

const gap = 16
const placements = new Set<MessagePlacement>([
  'top',
  'top-left',
  'top-right',
  'bottom',
  'bottom-left',
  'bottom-right',
])
let nextId = 0

interface Entry {
  target: HTMLElement
  container: HTMLElement
  offset: number
  state: MessageState
  handle: MessageHandle
}

function normalize(input: MessageParams = {}): MessageOptions {
  return typeof input === 'string' || typeof input === 'function' || isVNode(input)
    ? { message: input }
    : input
}

export function createMessage(config: MessageConfig = {}): MessageService {
  const entries = new Set<Entry>()

  function updateOffsets(target: HTMLElement, placement: MessagePlacement) {
    let next: number | undefined
    for (const entry of entries) {
      if (entry.target !== target || entry.state.placement !== placement)
        continue
      entry.state.offset = next === undefined
        ? entry.offset
        : Math.max(next, entry.offset)
      const element = entry.container.firstElementChild as HTMLElement | null
      next = entry.state.offset + (element?.offsetHeight ?? 0) + gap
    }
  }

  function closeAll(type?: MessageType) {
    for (const entry of entries) {
      if (!type || entry.state.type === type)
        entry.handle.close()
    }
  }

  function showMessage(input: MessageParams = {}, context?: AppContext | null) {
    if (typeof document === 'undefined') {
      return {
        close() {},
      }
    }

    const options = normalize(input)
    const { appendTo, type = 'info', message = '', offset = gap } = options
    const placement = options.placement && placements.has(options.placement)
      ? options.placement
      : 'top'
    const target = (typeof appendTo === 'string'
      ? document.querySelector<HTMLElement>(appendTo || 'body')
      : appendTo) ?? document.body
    if (options.grouping) {
      for (const { target: host, state, handle } of entries) {
        if (host === target && state.placement === placement && state.message === message) {
          state.type = type
          state.repeatNum++
          return handle
        }
      }
    }

    const container = document.createElement('div')
    const state = shallowReactive<MessageState>({
      ...options,
      visible: true,
      message,
      type,
      placement,
      offset,
      repeatNum: options.repeatNum ?? 1,
    })
    const entry: Entry = {
      target,
      container,
      offset,
      state,
      handle: {
        close() {
          if (!entries.delete(entry))
            return
          state.visible = false
          updateOffsets(target, placement)
        },
      },
    }
    const vnode = h(MessageItem, {
      id: `z-message-${++nextId}`,
      state,
      locale: config.locale,
      onDismiss: entry.handle.close,
      onEscape: closeAll,
      onResize: () => updateOffsets(target, placement),
      onLeaving: options.onClose,
      onDestroy: () => {
        render(null, container)
        container.remove()
      },
    })
    vnode.appContext = context ?? null
    entries.add(entry)
    updateOffsets(target, placement)
    target.append(container)
    render(vnode, container)
    return entry.handle
  }

  function typed(type: MessageType) {
    return (input: MessageParams = {}, context?: AppContext | null) => showMessage({
      ...normalize(input),
      type,
    }, context)
  }

  return Object.assign(showMessage, {
    primary: typed('primary'),
    success: typed('success'),
    info: typed('info'),
    warning: typed('warning'),
    error: typed('error'),
    closeAll,
    closeAllByPlacement(placement: MessagePlacement) {
      for (const entry of entries) {
        if (entry.state.placement === placement)
          entry.handle.close()
      }
    },
  })
}

export const message = createMessage()
