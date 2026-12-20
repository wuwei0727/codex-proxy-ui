import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, shallowRef } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import Tooltip from '../Tooltip.vue'
import '../../../styles/index.css'

it('键盘聚焦控件显示描述，Esc 关闭后仍可操作原按钮', async () => {
  mount(Tooltip, {
    attachTo: document.body,
    props: { content: 'Keyboard help' },
    slots: {
      default: () => h('button', { 'aria-describedby': 'extra' }, 'Help'),
    },
  })
  const trigger = page.getByRole('button', { name: 'Help' })
  const panel = page.getByRole('tooltip')
  await userEvent.tab()
  await expect.element(trigger).toHaveFocus()
  await expect.element(panel).toHaveTextContent('Keyboard help')
  await expect.element(trigger).toHaveAttribute('aria-describedby', `extra ${panel.element().id}`)
  await userEvent.keyboard('{Escape}')
  await expect.element(panel).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  await expect.element(trigger).toHaveAttribute('aria-describedby', 'extra')
})

it('单个提示随外部锚点移动并在滚动时请求关闭', async () => {
  const anchor = shallowRef<HTMLElement>()
  const host = mount({
    render: () => h('section', { style: 'height: 200px; overflow: auto;' }, [
      h('div', { style: 'height: 600px; padding: 70px 80px; display: flex; gap: 100px; align-items: start' }, [
        ...['Input', 'Output'].map(label => h('button', {
          onClick: (event: MouseEvent) => { anchor.value = event.currentTarget as HTMLElement },
        }, label)),
        h(Tooltip, {
          'visible': !!anchor.value,
          'virtualTriggering': true,
          'trigger': [],
          'virtualRef': anchor.value,
          'content': anchor.value?.textContent ?? '',
          'onUpdate:visible': (value: boolean) => {
            if (!value)
              anchor.value = undefined
          },
        }),
      ]),
    ]),
  }, { attachTo: document.body })
  const panel = page.getByRole('tooltip')
  for (const label of ['Input', 'Output']) {
    const trigger = page.getByRole('button', { name: label })
    await trigger.click()
    await nextTick()
    await expect.element(panel).toHaveTextContent(label)
    const rect = trigger.element().getBoundingClientRect()
    await expect.poll(() => {
      const tip = panel.element().getBoundingClientRect()
      return tip.left + tip.width / 2
    }).toBeCloseTo(rect.left + rect.width / 2, 0)
  }
  host.element.scrollTop = 200
  await expect.element(panel).not.toBeInTheDocument()
})

it.each(['light', 'dark'] as const)('%s 主题默认使用浮层底色，显式 dark 时箭头和内容一起切换', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const host = mount(Tooltip, {
    attachTo: document.body,
    props: { visible: true, content: 'Help' },
    slots: {
      default: () => h('button', 'Show'),
    },
  })
  const panel = page.getByRole('tooltip').element()
  const background = (el: Element) => getComputedStyle(el).backgroundColor
  const arrow = panel.firstElementChild!
  const content = panel.lastElementChild!
  expect(background(arrow)).toBe(background(panel))
  expect(background(content)).toBe('rgba(0, 0, 0, 0)')
  await host.setProps({ effect: 'dark' })
  expect(background(arrow)).toBe(background(content))
  expect(background(arrow)).not.toBe(background(panel))
})
