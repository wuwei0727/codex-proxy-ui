import { Pin } from '@lucide/vue'
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import IconButton from '../../icon-button/IconButton.vue'
import Button from '../Button.vue'
import '../../../styles/index.css'

it('按下时过渡覆盖按钮实际使用的独立缩放和位移属性', async () => {
  applyTheme(document.documentElement, createTheme())
  mount(Button, {
    attachTo: document.body,
    slots: {
      default: () => 'Save',
    },
  })
  mount(IconButton, {
    attachTo: document.body,
    props: { ariaLabel: 'Pin' },
    slots: {
      default: () => h(Pin),
    },
  })

  for (const name of ['Save', 'Pin']) {
    const button = page.getByRole('button', { name })
    const element = button.element()
    const pressed = new Map<string, EffectTiming['duration']>()
    element.addEventListener('mousedown', () => {
      for (const animation of element.getAnimations()) {
        if (animation instanceof CSSTransition)
          pressed.set(animation.transitionProperty, animation.effect?.getTiming().duration)
      }
    }, { once: true })
    await button.click()
    expect(pressed.get('scale')).toBe(150)
    if (name === 'Save')
      expect(pressed.get('translate')).toBe(150)
  }
})

it('图标在文字右侧，链接悬停无下划线，圆形按钮等宽高', async () => {
  applyTheme(document.documentElement, createTheme())
  const button = mount(Button, {
    attachTo: document.body,
    props: {
      link: true,
      icon: Pin,
      iconPosition: 'right',
      color: '#3475db',
    },
    slots: { default: 'Details' },
  })
  await page.getByRole('button', { name: 'Details' }).hover()
  const element = button.element
  expect(getComputedStyle(element).textDecorationLine).toBe('none')
  expect(getComputedStyle(element).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  const [icon, label] = element.children
  expect(icon!.getBoundingClientRect().left).toBeGreaterThan(label!.getBoundingClientRect().right)
  await button.setProps({ circle: true, link: false })
  expect(element.clientWidth).toBe(element.clientHeight)
  expect(getComputedStyle(element).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
})
