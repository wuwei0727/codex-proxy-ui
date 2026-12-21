import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import Anchor from '../Anchor.vue'
import AnchorLink from '../components/AnchorLink.vue'
import '../../../styles/index.css'

let container: HTMLElement
beforeEach(() => {
  container = document.createElement('main')
  container.style.cssText = 'height: 120px; overflow: auto; border: 3px solid'
  container.id = 'content'
  for (const id of ['overview', 'details', 'more']) {
    const section = document.createElement('section')
    section.id = id
    section.tabIndex = -1
    section.style.height = '200px'
    container.append(section)
  }
  document.body.append(container)
})
afterEach(() => container.remove())

it('从正文位置计算当前项，应用偏移和触发范围，动态更新子链接', async () => {
  const href = ref('#details')
  const nav = mount(Anchor, {
    attachTo: document.body,
    props: {
      container: '#content',
      duration: 0,
      offset: 20,
      bound: 5,
      onClick: event => event.preventDefault(),
    },
    slots: {
      default: () => h(AnchorLink, { href: '#overview', title: '概览' }, {
        'sub-link': () => h(AnchorLink, { href: href.value }, () => '详情'),
      }),
    },
  })
  const current = () => nav.find('[aria-current=location]').attributes('href')
  expect(nav.find('[aria-current]').exists()).toBe(false)
  await nav.setProps({ selectScrollTop: true })
  await expect.poll(current).toBe('#overview')
  container.scrollTop = 174
  await new Promise(requestAnimationFrame)
  expect(current()).toBe('#overview')
  container.scrollTop = 175
  await expect.poll(current).toBe('#details')
  await page.getByRole('link', { name: '详情' }).click()
  expect(container.scrollTop).toBe(180)
  expect(nav.emitted('click')?.[0]?.[1]).toBe('#details')
  expect(nav.emitted('change')).toEqual([
    ['#overview'],
    ['#details'],
  ])
  href.value = '#more'
  await expect.poll(current).toBe('#overview')
  nav.vm.scrollTo('#more')
  expect(container.scrollTop).toBe(380)
  await nav.setProps({ direction: 'horizontal', marker: false, type: 'underline' })
  expect(nav.findAll('a')).toHaveLength(1)
  expect(nav.classes()).not.toContain('is-marker')
})

it('更换容器后重新计算位置，连续跳转只保留最后一次滚动', async () => {
  const nav = mount(Anchor, {
    props: { container, duration: 80 },
    slots: {
      default: () => ['more', 'details'].map(id => h(AnchorLink, { href: `#${id}`, title: id })),
    },
  })
  await nav.setProps({ selectScrollTop: true })
  await expect.poll(() => nav.get('[aria-current]').text()).toBe('details')
  nav.vm.scrollTo('#more')
  nav.vm.scrollTo('#details')
  await expect.poll(() => container.scrollTop).toBe(200)
  await nav.setProps({ container: window, duration: 0, selectScrollTop: false })
  await expect.poll(() => nav.find('[aria-current]').exists()).toBe(false)
  container.scrollTop = 400
  await new Promise(requestAnimationFrame)
  expect(nav.find('[aria-current]').exists()).toBe(false)
})

it('挂载时按地址栏锚点定位，未注册的目标不触发滚动', async () => {
  const previous = window.location.href
  try {
    history.replaceState(null, '', '#details')
    const nav = mount(Anchor, {
      props: { container, duration: 0, offset: 10 },
      slots: {
        default: () => h(AnchorLink, { href: '#details', title: '详情' }),
      },
    })
    await expect.poll(() => container.scrollTop).toBe(190)
    expect(nav.get('a').attributes('aria-current')).toBe('location')
    nav.vm.scrollTo('#missing')
    expect(container.scrollTop).toBe(190)
  }
  finally {
    history.replaceState(null, '', previous)
  }
})

it.each([
  ['vertical', 'default', 'top'],
  ['horizontal', 'default', 'left'],
  ['horizontal', 'underline', 'left'],
] as const)('%s 目录切换 %s 标记时，文字平稳淡出，短线移到当前链接', async (direction, type, axis) => {
  applyTheme(document.documentElement, createTheme())
  const nav = mount(Anchor, {
    attachTo: document.body,
    props: {
      container,
      duration: 0,
      selectScrollTop: true,
      direction,
      type,
    },
    slots: {
      default: () => ['overview', 'details'].map(id => h(AnchorLink, { href: `#${id}`, title: id })),
    },
  })
  const root = nav.get('nav').element
  const link = nav.get('a').element
  await expect.poll(() => link.getAttribute('aria-current')).toBe('location')
  const active = getComputedStyle(link)
  const weight = active.fontWeight
  expect(active.backgroundColor).toBe('rgba(0, 0, 0, 0)')
  const marker = getComputedStyle(root, '::after')
  const start = Number.parseFloat(marker[axis])
  for (const animation of root.getAnimations({ subtree: true }))
    animation.finish()

  nav.vm.scrollTo('#details')
  await nextTick()
  expect(link.hasAttribute('aria-current')).toBe(false)
  expect(getComputedStyle(link).fontWeight).toBe(weight)
  const transitions = link.getAnimations().filter(t => t instanceof CSSTransition)
  expect(transitions.map(t => t.transitionProperty)).toContain('color')

  // 直接定位到过渡中间帧，确认是同一个标记滑动，而非两端闪现。
  const slide = root.getAnimations({ subtree: true }).find(t => t instanceof CSSTransition && t.transitionProperty === axis)!
  expect(slide).toBeDefined()
  slide.pause()
  slide.currentTime = Number(slide.effect!.getTiming().duration) / 2
  const midway = Number.parseFloat(marker[axis])
  expect(midway).toBeGreaterThan(start)
  for (const animation of root.getAnimations({ subtree: true }))
    animation.finish()
  expect(midway).toBeLessThan(Number.parseFloat(marker[axis]))
  const current = nav.get('[aria-current]').element.getBoundingClientRect()
  const bounds = root.getBoundingClientRect()
  if (direction === 'vertical') {
    expect(marker.width).toBe('4px')
    expect(marker.height).toBe('14px')
    expect(Number.parseFloat(marker.top)).toBeCloseTo(current.top - bounds.top + current.height / 2)
  }
  else {
    const width = Number.parseFloat(marker.width)
    const left = Number.parseFloat(marker.left) + Number.parseFloat(marker.marginLeft)
    expect(width).toBeCloseTo(type === 'underline'
      ? current.width - 6
      : 14)
    expect(left + width / 2).toBeCloseTo(current.left - bounds.left + current.width / 2, 1)
  }
  await nav.setProps({ marker: false })
  expect(marker.content).toBe('none')
})
