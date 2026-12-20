import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { applyTheme, createTheme } from '../../../theme'
import Sidebar from '../Sidebar.vue'
import '../../../styles/index.css'

it('折叠菜单等待导航确认和选中背景滑入时保留悬停底色', async () => {
  applyTheme(document.documentElement, createTheme())
  const sidebar = mount(Sidebar, {
    attachTo: document.body,
    props: {
      collapse: true,
      popperClass: 'nav-tips',
      items: [
        { index: 'accounts', label: 'Accounts' },
        { index: 'groups', label: 'Groups' },
      ],
      defaultActive: 'accounts',
      onSelect: () => sidebar.vm.updateActiveIndex('accounts'),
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

  await expect.poll(() => document.querySelector('.nav-tips .z-sidebar__tooltip')?.textContent).toBe('Groups')
  await groups.click()
  expect(background()).toBe(hovered)
  await sidebar.setProps({ defaultActive: 'groups' })
  const transitions = nav.element().getAnimations({ subtree: true })
  const slide = transitions.find(a => a instanceof CSSTransition && a.transitionProperty === 'transform')
  const duration = Number(slide?.effect?.getTiming().duration)
  expect(duration).toBeGreaterThan(0)
  for (const animation of transitions)
    animation.currentTime = duration / 2
  expect(background()).toBe(hovered)
  await expect.poll(background).toBe(idle)
})
