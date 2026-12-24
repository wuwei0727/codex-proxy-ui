import { mount } from '@vue/test-utils'
import { afterEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { createTheme, createThemeVars } from '../../../theme'
import Backtop from '../Backtop.vue'
import '../../../styles/index.css'

const targets: HTMLElement[] = []
function scroller(id: string) {
  const el = document.createElement('div')
  el.id = id
  el.tabIndex = 0
  el.style.cssText = 'height: 80px; overflow: auto'
  el.append(document.createElement('div'))
  el.firstElementChild!.setAttribute('style', 'height: 600px')
  document.body.append(el)
  targets.push(el)
  return el
}
afterEach(() => targets.splice(0).forEach(el => el.remove()))

it('默认箭头按钮跟随主题的控件尺寸和圆角', async () => {
  const theme = createTheme({
    customization: {
      seed: { controlHeight: 42, borderRadius: 6 },
    },
  })
  mount(Backtop, {
    attachTo: document.body,
    props: { visibilityHeight: 0 },
    attrs: {
      style: createThemeVars(theme.tokens),
    },
  })
  const button = page.getByRole('button', { name: 'Back to top' })
  await expect.element(button).toBeVisible()
  const style = getComputedStyle(button.element())
  expect(style.borderRadius).toBe('6px')
  expect(style.width).toBe('42px')
  expect(style.height).toBe(style.width)
})

it('初始位置达到阈值即显示，回车滚动到顶部并将焦点交还滚动区域', async () => {
  const target = scroller('list')
  target.scrollTop = 200
  const top = mount(Backtop, {
    attachTo: document.body,
    props: { target: '#list' },
  })
  const button = page.getByRole('button', { name: 'Back to top' })
  await expect.element(button).toBeVisible()
  expect(getComputedStyle(top.get('button').element).right).toBe('40px')
  target.focus()
  await userEvent.keyboard('{Tab}{Enter}')
  await expect.poll(() => target.scrollTop).toBe(0)
  expect(document.activeElement).toBe(target)
  expect(top.emitted('click')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  await expect.element(button).not.toBeInTheDocument()
})

it('切换目标和阈值后只响应新容器，支持自定义位置与内容', async () => {
  const first = scroller('first')
  const second = scroller('second')
  first.scrollTop = 300
  second.scrollTop = 100
  const top = mount(Backtop, {
    attachTo: document.body,
    props: { target: first, right: 10, bottom: 20 },
    slots: { default: '顶部' },
  })
  const button = page.getByRole('button', { name: '顶部' })
  await expect.element(button).toBeVisible()
  expect(getComputedStyle(top.get('button').element).bottom).toBe('20px')
  await top.setProps({ target: second })
  await expect.element(button).not.toBeInTheDocument()
  await top.setProps({ visibilityHeight: 100 })
  await button.click()
  await expect.poll(() => second.scrollTop).toBe(0)
  expect(first.scrollTop).toBe(300)
})
