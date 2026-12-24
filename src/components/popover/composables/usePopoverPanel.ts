import type { AppContext } from 'vue'
import type { PopoverOwner, PopoverPanelState } from '../context'
import { computed, getCurrentInstance, h, render, shallowReactive, shallowRef, watch } from 'vue'
import PopoverPanel from '../components/PopoverPanel.vue'

interface SharedPanel {
  container: HTMLElement
  state: PopoverPanelState
}

// 每个 Vue 应用只保留一个空闲面板，嵌套或退场重叠时按需增加实例。
const idle = new WeakMap<AppContext, SharedPanel>()

function createState(owner?: PopoverOwner) {
  const state = shallowReactive<PopoverPanelState>({
    owner,
    element: null,
    connect(element, updatePosition) {
      state.element = element
      state.updatePosition = updatePosition
    },
  })
  return state
}

function acquire(context: AppContext, initial?: PopoverOwner) {
  const cached = idle.get(context)
  if (cached) {
    idle.delete(context)
    return cached
  }
  const container = document.createElement('div')
  const state = createState(initial)
  const vnode = h(PopoverPanel, { state, container })
  vnode.appContext = context
  render(vnode, container)
  return { container, state }
}

export function usePopoverPanel(owner: PopoverOwner, needed: () => boolean) {
  const context = getCurrentInstance()!.appContext
  const state = shallowRef<PopoverPanelState>()
  const shared = computed(() => typeof document !== 'undefined' && owner.options.teleported && !owner.options.persistent)
  watch(() => needed() && (shared.value ? 'shared' : 'local'), (mode, previous, onCleanup) => {
    if (!mode) {
      state.value = undefined
      return
    }
    if (mode === 'local') {
      state.value = createState(owner)
      return
    }

    // 初始受控展开要同步渲染。交互打开时先准备空面板，让内容和入场动画在同一轮更新中挂载。
    const panel = acquire(context, previous === undefined
      ? owner
      : undefined)
    panel.state.owner = owner
    state.value = panel.state
    onCleanup(() => {
      // 展示或退场中途被直接卸载时仍可能有过渡回调，销毁实例避免影响下一位使用者。
      if (needed() || idle.has(context)) {
        render(null, panel.container)
        return
      }
      panel.state.owner = undefined
      idle.set(context, panel)
    })
  }, { immediate: true })
  return {
    state,
    shared,
    popoverRef: computed(() => state.value?.element ?? null),
    updatePopoverPosition: () => state.value?.updatePosition?.(),
  }
}
