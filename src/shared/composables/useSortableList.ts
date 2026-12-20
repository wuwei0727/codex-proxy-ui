import type Sortable from 'sortablejs'
import { shallowRef, watch } from 'vue'

interface ListOptions<T> extends Omit<Sortable.Options, 'onUpdate'> {
  onReorder: (items: T[], from: number, to: number) => void
}

export function useSortableList<T>(target: () => HTMLElement | null, items: () => T[], options: ListOptions<T>) {
  const sortable = shallowRef<Sortable>()
  const { onReorder, ...config } = options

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
      ...config,
      onUpdate({ item, oldIndex, newIndex }) {
        if (oldIndex === undefined || newIndex === undefined)
          return
        // 先恢复拖拽前的 DOM 顺序，交给 Vue 根据新数据更新列表。
        item.remove()
        element.insertBefore(item, element.children.item(oldIndex))
        move(oldIndex, newIndex)
      },
    })
  }, { immediate: true, flush: 'post' })

  return { move, sortable }
}
