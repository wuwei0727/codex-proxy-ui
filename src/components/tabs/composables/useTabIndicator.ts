import type { Ref, TemplateRef } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import { shallowRef, watch } from 'vue'

export function useTabIndicator(
  track: TemplateRef<HTMLElement>,
  list: TemplateRef<HTMLElement>,
  tabs: TemplateRef<HTMLElement[]>,
  currentId: Readonly<Ref<string | undefined>>,
) {
  const indicator = shallowRef<{ width: string, height: string, transform: string, transitionProperty?: 'none' }>()
  const activeTab = () => list.value?.querySelector<HTMLButtonElement>('[aria-selected=true]')

  function update(animate = false) {
    const viewport = track.value
    const tab = activeTab()?.parentElement
    if (!viewport || !tab?.offsetWidth) {
      indicator.value = undefined
      return
    }
    const { offsetTop: top, offsetLeft: left, offsetWidth, offsetHeight } = tab
    viewport.scrollTop = Math.min(top, Math.max(viewport.scrollTop, top + offsetHeight - viewport.clientHeight))
    viewport.scrollLeft = Math.min(left, Math.max(viewport.scrollLeft, left + offsetWidth - viewport.clientWidth))

    const width = `${offsetWidth}px`
    const height = `${offsetHeight}px`
    const transform = `translate3d(${left}px, ${top}px, 0)`
    const previous = indicator.value
    // 布局通知不能打断正在进行的切换，首次渲染和尺寸变化直接定位。
    if (previous?.width === width && previous.height === height && previous.transform === transform)
      return
    indicator.value = {
      width,
      height,
      transform,
      transitionProperty: animate && previous
        ? undefined
        : 'none',
    }
  }

  watch(currentId, () => update(true), { flush: 'post' })
  useResizeObserver(() => [
    track.value,
    list.value,
    ...(tabs.value ?? []),
  ], () => update())
  return { indicator, activeTab }
}
