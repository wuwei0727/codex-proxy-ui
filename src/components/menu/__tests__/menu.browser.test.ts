import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import { Menu, MenuItem, SubMenu } from '..'
import { applyTheme, createTheme } from '../../../theme'
import '../../../styles/index.css'

function item(index: string) {
  return h(MenuItem, { index }, {
    default: () => h('svg'),
    title: () => index,
  })
}

function submenu() {
  return h(SubMenu, { index: 'tools' }, {
    title: () => [
      h('svg'),
      h('span', 'Tools'),
    ],
    default: () => [
      item('Editor'),
      item('Logs'),
    ],
  })
}

it('折叠菜单等待导航确认和选中背景滑入时保留悬停底色', async () => {
  applyTheme(document.documentElement, createTheme())
  const menu = mount(Menu, {
    attachTo: document.body,
    props: {
      collapse: true,
      popperClass: 'nav-tips',
      defaultActive: 'Accounts',
      onSelect: () => menu.vm.updateActiveIndex('Accounts'),
    },
    slots: {
      default: () => [
        item('Accounts'),
        item('Groups'),
      ],
    },
  })
  const nav = page.getByRole('navigation')
  const groups = nav.getByRole('button', { name: 'Groups' })
  const background = () => getComputedStyle(groups.element()).backgroundColor
  const idle = background()
  await groups.hover()
  await Promise.all(groups.element().getAnimations().map(animation => animation.finished))
  const hovered = background()
  expect(hovered).not.toBe(idle)
  await expect.poll(() => document.querySelector('.nav-tips .z-menu__tooltip')?.textContent).toBe('Groups')
  await groups.click()
  expect(background()).toBe(hovered)
  await menu.setProps({ defaultActive: 'Groups' })
  const transitions = nav.element().getAnimations({ subtree: true })
  const [slide] = menu.get('.z-menu__indicator').element.getAnimations()
  const duration = Number(slide?.effect?.getTiming().duration)
  expect(duration).toBeGreaterThan(0)
  for (const animation of transitions)
    animation.currentTime = duration / 2
  expect(background()).toBe(hovered)
  for (const animation of transitions)
    animation.currentTime = duration
  expect(background()).toBe(idle)
  await expect.poll(background).toBe(idle)
})

it('收起和展开时首层菜单和子菜单图标只在起点与终点之间移动', async () => {
  applyTheme(document.documentElement, createTheme())
  const menu = mount(Menu, {
    attachTo: document.body,
    slots: {
      default: () => [
        item('Home'),
        submenu(),
      ],
    },
  })
  const icons = menu.findAll('.z-menu__item:not(.is-nested) > svg:first-child')
  expect(icons).toHaveLength(2)
  expect(menu.get('.z-menu-item').element.getBoundingClientRect().width)
    .toBe(menu.get('.z-sub-menu__title').element.getBoundingClientRect().width)
  function centers() {
    return icons.map(({ element }) => {
      const rect = element.getBoundingClientRect()
      return rect.left + rect.width / 2 - menu.element.getBoundingClientRect().left
    })
  }
  for (const collapse of [true, false]) {
    const start = centers()
    await menu.setProps({ collapse })
    const transitions = menu.element.getAnimations({ subtree: true })
    for (const a of transitions)
      a.pause()
    const frames = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      for (const a of transitions)
        a.currentTime = Number(a.effect?.getTiming().duration) * t
      return centers()
    })
    for (const [i, x] of start.entries()) {
      const positions = frames.map(frame => frame[i]!)
      expect(positions[0]).toBeCloseTo(x, 1)
      const delta = collapse
        ? 2
        : -2
      expect(positions.at(-1)).toBeCloseTo(x + delta, 1)
      expect(positions[2]).not.toBe(x)
      expect(positions[2]).not.toBe(positions.at(-1))
      expect(positions).toEqual([...positions].sort((a, b) => (a - b) * delta))
    }
    for (const a of transitions)
      a.finish()
  }
})

it.each(['vertical', 'horizontal'] as const)('%s 浮层支持键盘展开、退出和选择', async (mode) => {
  const menu = mount(Menu, {
    attachTo: document.body,
    props: { mode, collapse: true, menuTrigger: 'click' },
    slots: { default: submenu },
  })
  const button = page.getByRole('button', { name: 'Tools' })
  const child = page.getByRole('button', { name: 'Editor' })
  button.element().focus()
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(child).toHaveFocus()
  const popup = menu.get('.z-sub-menu__panel').element
  expect(popup.matches(':popover-open')).toBe(true)
  const rect = popup.getBoundingClientRect()
  const trigger = button.element().getBoundingClientRect()
  if (mode === 'horizontal')
    expect(rect.top).toBeGreaterThan(trigger.bottom)
  else
    expect(rect.left).toBeGreaterThan(trigger.right)
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(page.getByRole('button', { name: 'Logs' })).toHaveFocus()
  await userEvent.keyboard('{ArrowUp}')
  await expect.element(child).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await expect.element(button).toHaveFocus()
  await expect.element(button).toHaveAttribute('aria-expanded', 'false')
  await button.click()
  await child.click()
  expect(menu.emitted('select')?.[0]?.[1]).toEqual(['tools', 'Editor'])
  expect(popup.matches(':popover-open')).toBe(false)
})

it('横向悬停可以进入子菜单，点击外部恢复关闭状态', async () => {
  const menu = mount(Menu, {
    attachTo: document.body,
    props: { mode: 'horizontal', showTimeout: 0, hideTimeout: 0 },
    slots: {
      default: () => [
        submenu(),
        item('Home'),
      ],
    },
  })
  const title = page.getByRole('button', { name: 'Tools' })
  await title.hover()
  await expect.element(title).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('button', { name: 'Editor' }).hover()
  expect(menu.get('.z-sub-menu__panel').element.matches(':popover-open')).toBe(true)
  await page.getByRole('button', { name: 'Home' }).click()
  await expect.element(title).toHaveAttribute('aria-expanded', 'false')
})

it('键盘逐层进入和退出浮层，子菜单标题不会触发选择', async () => {
  const menu = mount(Menu, {
    attachTo: document.body,
    props: { mode: 'horizontal', menuTrigger: 'click' },
    slots: {
      default: () => h(SubMenu, { index: 'work' }, {
        title: () => 'Work',
        default: submenu,
      }),
    },
  })
  const trigger = page.getByRole('button', { name: 'Work' })
  const tools = page.getByRole('button', { name: 'Tools' })
  trigger.element().focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(tools).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(page.getByRole('button', { name: 'Editor' })).toHaveFocus()
  await userEvent.keyboard('{ArrowLeft}')
  await expect.element(tools).toHaveFocus()
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'true')
  await userEvent.keyboard('{Escape}')
  await expect.element(trigger).toHaveFocus()
  expect(menu.emitted('select')).toBeUndefined()
})

it.each(['top', 'bottom', 'right'] as const)('浮层在 %s 方向从按钮一侧淡入滑出，快速重开不闪烁', async (placement) => {
  const menu = mount(Menu, {
    attachTo: document.body,
    attrs: {
      style: placement === 'top'
        ? 'position: fixed; bottom: 0'
        : 'position: fixed; top: 0',
    },
    props: {
      mode: placement === 'right'
        ? 'vertical'
        : 'horizontal',
      collapse: true,
      menuTrigger: 'click',
    },
    slots: { default: submenu },
  })
  const popup = menu.get('.z-sub-menu__panel').element
  const content = menu.get('.z-sub-menu__content').element
  const trigger = menu.get('button[aria-expanded]').element
  trigger.getBoundingClientRect()
  menu.vm.open('tools')
  await menu.vm.$nextTick()
  const entering = content.getAnimations()
  expect(entering.map(a => (a as CSSTransition).transitionProperty).sort()).toEqual(['--z-menu-slide', 'opacity'])
  for (const a of entering) {
    a.pause()
    a.currentTime = 0
  }
  const start = content.getBoundingClientRect()
  const target = popup.getBoundingClientRect()
  expect(Number(getComputedStyle(content).opacity)).toBe(0)
  if (placement === 'right')
    expect(start.x).toBeLessThan(target.x)
  else if (placement === 'top')
    expect(start.y).toBeGreaterThan(target.y)
  else
    expect(start.y).toBeLessThan(target.y)
  for (const a of entering)
    a.finish()
  expect(Number(getComputedStyle(content).opacity)).toBe(1)
  menu.vm.close('tools')
  await menu.vm.$nextTick()
  const leaving = popup.getAnimations({ subtree: true })
  expect(leaving.map(a => (a as CSSTransition).transitionProperty)).toEqual(expect.arrayContaining([
    'display',
    'overlay',
    '--z-menu-slide',
    'opacity',
  ]))
  for (const a of leaving) {
    a.pause()
    a.currentTime = Number(a.effect?.getTiming().duration) / 2
  }
  const halfway = Number(getComputedStyle(content).opacity)
  expect(halfway).toBeGreaterThan(0)
  expect(halfway).toBeLessThan(1)
  menu.vm.open('tools')
  await menu.vm.$nextTick()
  expect(Number(getComputedStyle(content).opacity)).toBeCloseTo(halfway, 1)
  await expect.poll(() => getComputedStyle(content).opacity).toBe('1')
})

it('收起已展开的分组时，列表原地收拢，不会短暂显示在侧栏旁边', async () => {
  applyTheme(document.documentElement, createTheme())
  const menu = mount(Menu, {
    attachTo: document.body,
    props: {
      defaultOpeneds: ['tools'],
    },
    slots: {
      default: () => [
        submenu(),
        item('Home'),
      ],
    },
  })
  const panel = menu.get('.z-sub-menu__panel').element
  const row = menu.get('.z-sub-menu__transition').element
  const height = row.getBoundingClientRect().height
  expect(height).toBeGreaterThan(0)
  for (let turn = 0; turn < 2; turn++) {
    await menu.setProps({ collapse: true })
    const animations = menu.element.getAnimations({ subtree: true })
    for (const a of animations)
      a.pause()
    const frames = [0, 0.25, 0.5, 0.75, 1].map((time) => {
      for (const a of animations)
        a.currentTime = Number(a.effect?.getTiming().duration) * time
      expect(panel.matches(':popover-open')).toBe(false)
      expect(getComputedStyle(panel).position).not.toBe('fixed')
      expect(panel.getBoundingClientRect().right).toBeLessThanOrEqual(menu.element.getBoundingClientRect().right)
      return row.getBoundingClientRect().height
    })
    expect(frames[0]).toBe(height)
    expect(frames[2]).toBeLessThan(height)
    expect(frames[2]).toBeGreaterThan(0)
    expect(frames.at(-1)).toBe(0)
    for (const a of animations)
      a.finish()
    menu.vm.open('tools')
    await menu.vm.$nextTick()
    expect(panel.matches(':popover-open')).toBe(true)
    await menu.setProps({ collapse: false })
    for (const a of menu.element.getAnimations({ subtree: true }))
      a.finish()
    expect(row.getBoundingClientRect().height).toBe(height)
  }
})

it('展开或收起前面的分组时背景逐帧贴合选中项，切换选中项仍然滑动', async () => {
  applyTheme(document.documentElement, createTheme())
  const menu = mount(Menu, {
    attachTo: document.body,
    props: { defaultActive: 'Settings' },
    slots: {
      default: () => [
        submenu(),
        item('Theme'),
        item('Settings'),
      ],
    },
  })
  await menu.vm.$nextTick()
  const indicator = menu.get('.z-menu__indicator').element
  const current = menu.get('.is-current').element
  const group = menu.get('.z-sub-menu__transition').element
  const top = () => indicator.getBoundingClientRect().top
  const start = top()
  for (const action of [menu.vm.open, menu.vm.close]) {
    action('tools')
    await menu.vm.$nextTick()
    const animation = group.getAnimations().find(a => a instanceof CSSTransition && a.transitionProperty === 'grid-template-rows')!
    animation.pause()
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      animation.currentTime = Number(animation.effect?.getTiming().duration) * t
      expect(top()).toBeCloseTo(current.getBoundingClientRect().top, 1)
      if (t === 0.5)
        expect(top()).toBeGreaterThan(start)
    }
    animation.finish()
  }
  expect(top()).toBeCloseTo(start, 1)
  menu.vm.updateActiveIndex('Theme')
  await menu.vm.$nextTick()
  const [slide] = indicator.getAnimations()
  expect((slide?.effect as KeyframeEffect).getKeyframes()[0]!.transform).toContain('translate')
})

it('先展开分组再由路由确认子项时，背景同步滑动和缩进', async () => {
  applyTheme(document.documentElement, createTheme())
  const menu = mount(Menu, {
    attachTo: document.body,
    attrs: { style: '--z-motion-slow: .3s' },
    props: {
      defaultActive: 'Home',
      onSelect: () => menu.vm.updateActiveIndex('Home'),
    },
    slots: {
      default: () => [
        item('Home'),
        submenu(),
      ],
    },
  })
  await menu.get('.z-sub-menu__title').trigger('click')
  for (const animation of menu.element.getAnimations({ subtree: true }))
    animation.finish()
  const indicator = menu.get('.z-menu__indicator').element
  const start = indicator.getBoundingClientRect()
  await menu.get('.z-menu__item.is-nested').trigger('click')
  expect(menu.get('.is-current').text()).toBe('Home')
  await menu.setProps({ defaultActive: 'Editor' })
  const target = menu.get('.is-current').element.getBoundingClientRect()
  expect(indicator.getAnimations()[0]?.effect?.getTiming().duration).toBe(300)
  for (const animation of indicator.getAnimations()) {
    animation.pause()
    animation.currentTime = Number(animation.effect?.getTiming().duration) / 2
  }
  const middle = indicator.getBoundingClientRect()
  const progress = (key: 'left' | 'top' | 'height') => (middle[key] - start[key]) / (target[key] - start[key])
  expect(progress('top')).toBeGreaterThan(0)
  expect(progress('top')).toBeLessThan(1)
  expect(progress('left')).toBeCloseTo(progress('top'), 2)
  expect(progress('height')).toBeCloseTo(progress('top'), 2)
})

it('父子项间切换与折叠分组时，选中背景连续移动和缩放，末端始终与菜单对齐', async () => {
  applyTheme(document.documentElement, createTheme())
  const menu = mount(Menu, {
    attachTo: document.body,
    props: {
      defaultActive: 'Home',
      defaultOpeneds: ['tools'],
    },
    slots: {
      default: () => [
        item('Home'),
        submenu(),
      ],
    },
  })
  await menu.vm.$nextTick()
  const indicator = menu.get('.z-menu__indicator').element
  const rect = () => indicator.getBoundingClientRect()
  for (const action of [
    () => menu.vm.updateActiveIndex('Editor'),
    () => menu.vm.close('tools'),
    () => menu.vm.open('tools'),
  ]) {
    const start = rect()
    action()
    await menu.vm.$nextTick()
    const animations = menu.element.getAnimations({ subtree: true })
    for (const a of animations)
      a.pause()
    const frames = [0, 0.25, 0.5, 0.75, 1].map((time) => {
      for (const a of animations)
        a.currentTime = Number(a.effect?.getTiming().duration) * time
      const frame = rect()
      expect(frame.right).toBeCloseTo(start.right, 1)
      return frame
    })
    const target = menu.get('.is-current').element.getBoundingClientRect()
    for (const key of ['left', 'top', 'width', 'height'] as const) {
      expect(frames[0]![key]).toBeCloseTo(start[key], 1)
      expect(frames[2]![key]).toBeGreaterThan(Math.min(start[key], target[key]))
      expect(frames[2]![key]).toBeLessThan(Math.max(start[key], target[key]))
      expect(frames.at(-1)![key]).toBeCloseTo(target[key], 1)
    }
    for (const a of animations)
      a.finish()
  }
})
