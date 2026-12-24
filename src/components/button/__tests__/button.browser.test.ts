import { Pin } from '@lucide/vue'
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import IconButton from '../../icon-button/IconButton.vue'
import Button from '../Button.vue'
import '../../../styles/index.css'

it('普通按钮和图标按钮默认实心，text 外观只在悬停时显示底色', async () => {
  applyTheme(document.documentElement, createTheme())
  for (const component of [Button, IconButton] as const) {
    const button = mount(component, {
      attachTo: document.body,
      props: { icon: Pin },
      attrs: { 'aria-label': 'Pin' },
    })
    // 浏览器复用页面时指针可能停在左上角的按钮内，先明确非悬停状态。
    const pin = page.getByRole('button', { name: 'Pin' })
    await pin.unhover()
    const background = () => getComputedStyle(button.element).backgroundColor
    const transparent = 'rgba(0, 0, 0, 0)'
    expect(background()).not.toBe(transparent)
    await button.setProps({ text: true })
    await expect.poll(background).toBe(transparent)
    await pin.hover()
    await expect.poll(background).not.toBe(transparent)
    await pin.unhover()
    button.unmount()
  }
})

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

it('通过实例类和文字类只覆盖指定按钮的文字间距', () => {
  const style = document.createElement('style')
  style.textContent = '.account-action .z-button__text { letter-spacing: 3px }'
  document.head.append(style)
  try {
    const options = {
      attachTo: document.body,
      slots: { default: 'Save' },
    }
    const save = mount(Button, {
      ...options,
      attrs: { class: 'account-action' },
    })
    const other = mount(Button, options)
    expect(getComputedStyle(save.get('.z-button__text').element).letterSpacing).toBe('3px')
    expect(getComputedStyle(other.get('.z-button__text').element).letterSpacing).not.toBe('3px')
  }
  finally {
    style.remove()
  }
})

it('尺寸和外观随状态更新，调用方的工具类可以覆盖组件默认值', async () => {
  applyTheme(document.documentElement, createTheme())
  const button = mount(Button, {
    attachTo: document.body,
    props: {
      type: 'primary',
      text: true,
      bg: true,
      dashed: true,
      square: true,
    },
    slots: { default: 'OK' },
  })
  const style = getComputedStyle(button.element)
  expect(style.borderStyle).toBe('dashed')
  expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  expect(button.element.clientHeight).toBe(button.element.clientWidth)
  const height = button.element.clientHeight
  await button.setProps({ link: true, square: false, dashed: false })
  await expect.poll(() => style.backgroundColor).toBe('rgba(0, 0, 0, 0)')
  expect(style.borderWidth).toBe('0px')
  expect(button.element.clientHeight).toBeLessThan(height)
  const custom = mount(Button, {
    attachTo: document.body,
    attrs: { class: 'px-0 rounded-none' },
    props: { round: true },
  })
  expect(custom.element.classList[0]).toBe('z-button')
  expect(getComputedStyle(custom.element).paddingLeft).toBe('0px')
  expect(getComputedStyle(custom.element).borderRadius).toBe('0px')
})
