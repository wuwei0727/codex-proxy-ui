import type Sortable from 'sortablejs'
import { usePreferredReducedMotion } from '@vueuse/core'
import { nextTick, shallowRef, watch } from 'vue'
import { baseMotion } from '../utils/motion'

interface ListOptions<T> extends Omit<Sortable.Options, 'onUpdate'> {
  onReorder: (items: T[], from: number, to: number) => void
}

// 快速松手时 Vue 移动节点会中断让位动画。只保留同级列表项正在进行的位移。
function siblingTransitions(list: HTMLElement, item: HTMLElement) {
  return list.getAnimations({ subtree: true }).flatMap((animation) => {
    if (!(animation instanceof CSSTransition) || animation.transitionProperty !== 'transform')
      return []
    const target = animation.effect instanceof KeyframeEffect && animation.effect.target
    if (!target || target === item || target.parentElement !== list)
      return []
    return [
      { animation, target, time: animation.currentTime },
    ]
  })
}

export function useSortableList<T>(target: () => HTMLElement | null, items: () => T[], options: ListOptions<T>) {
  const sortable = shallowRef<Sortable>()
  const preferredMotion = usePreferredReducedMotion()
  const { onReorder, animation = baseMotion.duration, ...config } = options

  watch([sortable, preferredMotion], ([list, motion]) => {
    list?.option('animation', motion === 'reduce'
      ? 0
      : animation)
  })

  function move(from: number, to: number) {
    const current = items()
    if (from === to || from < 0 || to < 0 || from >= current.length || to >= current.length)
      return
    const next = [...current]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item!)
    onReorder(next, from, to)
  }

  watch(target, async (element, _, onCleanup) => {
    if (!element)
      return
    let disposed = false
    onCleanup(() => {
      disposed = true
      sortable.value?.destroy()
      sortable.value = undefined
    })

    const { default: SortableList } = await import('sortablejs')
    if (disposed)
      return
    sortable.value = new SortableList(element, {
      easing: baseMotion.easing,
      ...config,
      async onUpdate({ item, oldIndex, newIndex }) {
        if (oldIndex === undefined || newIndex === undefined)
          return
        const transitions = siblingTransitions(element, item)
        // 先恢复拖拽前的 DOM 顺序，交给 Vue 根据新数据更新列表。
        item.remove()
        element.insertBefore(item, element.children.item(oldIndex))
        move(oldIndex, newIndex)
        await nextTick()
        if (disposed || preferredMotion.value === 'reduce')
          return
        for (const { animation, target, time } of transitions) {
          if (target.parentElement === element && animation.playState === 'idle') {
            animation.currentTime = time
            animation.play()
          }
        }
      },
    })
  }, { immediate: true, flush: 'post' })

  return { move, sortable }
}
