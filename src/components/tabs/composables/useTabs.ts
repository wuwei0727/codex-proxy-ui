import type { Pane } from '../context'
import type { TabPaneName, TabsPaneContext, TabsProps } from '../types'
import { computed, onMounted, onUpdated, provide, shallowReactive, shallowRef, watch } from 'vue'
import { tabsKey } from '../context'

export function useTabs(props: TabsProps, change: (name: TabPaneName) => void) {
  const panes = shallowReactive<Pane[]>([])
  const activeName = shallowRef(props.modelValue ?? props.defaultValue)
  const mounted = shallowRef(false)
  const items = computed(() => panes.map((pane, index) => ({
    ...pane,
    index: String(index),
    paneName: pane.props.name ?? String(index),
    closable: pane.props.name !== undefined && !pane.props.disabled && (pane.props.closable ?? (props.closable || props.editable)),
  })))
  const current = computed(() => {
    const name = activeName.value
    const enabled = items.value.filter(pane => !pane.props.disabled)
    // 子面板依次注册，初次挂载结束前不要提前加载第一个懒面板。
    return enabled.find(item => item.paneName === name) ?? (mounted.value || name === undefined
      ? enabled[0]
      : undefined)
  })
  const activeId = computed(() => current.value?.id)
  provide(tabsKey, {
    activeId,
    register(pane) {
      panes.push(pane)
      return () => panes.splice(panes.indexOf(pane), 1)
    },
  })
  onMounted(() => {
    mounted.value = true
  })
  onUpdated(() => {
    // v-for 调整顺序时保留面板实例，按面板位置同步标签与键盘顺序。
    panes.sort((a, b) => {
      const first = a.element.value
      const second = b.element.value
      if (!first || !second)
        return 0
      return first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1
    })
  })

  let request = 0
  async function select(name: TabPaneName, target?: TabsPaneContext) {
    const token = ++request
    const previous = current.value?.paneName
    if (name === previous)
      return
    if (props.beforeLeave && previous !== undefined) {
      try {
        const result = props.beforeLeave(name, previous)
        const allowed = result instanceof Promise
          ? await result
          : result
        if (allowed === false || token !== request || previous !== current.value?.paneName)
          return
      }
      catch {
        return
      }
    }
    if (target && !items.value.some(item => item.props === target.props && !item.props.disabled && item.paneName === name))
      return

    activeName.value = name
    if (target)
      change(name)
  }

  watch(() => props.modelValue, (name) => {
    if (name !== undefined)
      void select(name)
  })

  return { items, current, select }
}
