import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { applyTheme, createTheme } from '../../../theme'
import Tree from '../Tree.vue'
import '../../../styles/index.css'

it.each(['light', 'dark'] as const)('%s 切换当前节点不改变字重或文字区域，键盘定位和选择使用不同背景', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const tree = mount(Tree, {
    attachTo: document.body,
    props: {
      data: [
        { id: 1, label: '输入框' },
        { id: 2, label: '选择器' },
      ],
      nodeKey: 'id',
      currentNodeKey: 1,
      highlightCurrent: true,
    },
  })
  const [first, second] = tree.findAll('[role=treeitem]').map(row => row.element)
  function typography() {
    return [first!, second!].map((row) => {
      const label = row.lastElementChild!
      const { x, width } = label.getBoundingClientRect()
      return [getComputedStyle(label).fontWeight, x, width]
    })
  }
  const before = typography()
  await page.getByText('选择器').click()
  expect(second!.getAttribute('aria-selected')).toBe('true')
  expect(typography()).toEqual(before)
  await userEvent.keyboard('{ArrowUp}')
  expect(tree.attributes('aria-activedescendant')).toBe(first!.id)
  expect(second!.getAttribute('aria-selected')).toBe('true')
  await expect.poll(() => getComputedStyle(first!).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  expect(getComputedStyle(first!).backgroundColor).not.toBe(getComputedStyle(second!).backgroundColor)
  await userEvent.keyboard('{Enter}')
  expect(first!.getAttribute('aria-selected')).toBe('true')
  expect(typography()).toEqual(before)
  expect(first!.querySelector('svg')).toBeNull()
  expect(getComputedStyle(first!).boxShadow).toBe('none')
})

it('鼠标展开整组节点时推开相邻行，折叠中不复用退出节点的焦点，方向键展开无需等待', async () => {
  applyTheme(document.documentElement, createTheme())
  const tree = mount(Tree, {
    attachTo: document.body,
    props: {
      nodeKey: 'id',
      data: [
        {
          id: 1,
          label: '江苏',
          children: [
            { id: 2, label: '南京' },
            { id: 3, label: '苏州' },
          ],
        },
        { id: 4, label: '浙江' },
      ],
    },
    global: {
      stubs: { transition: false },
    },
  })
  const next = tree.findAll('[role=treeitem]')[1]!.element
  const top = () => next.getBoundingClientRect().top
  const initial = top()
  const root = tree.get('[role=tree]').element
  const motion = () => root.getAnimations({ subtree: true }).find(animation =>
    animation instanceof CSSTransition && animation.transitionProperty === 'grid-template-rows')
  await tree.get('button').trigger('click')
  await expect.poll(() => !!motion()).toBe(true)
  const animation = motion()!
  animation.pause()
  animation.currentTime = Number(animation.effect!.getTiming().duration) / 2
  const middle = top()
  expect(middle).toBeGreaterThan(initial)
  animation.finish()
  await expect.poll(top).toBeGreaterThan(middle)
  const expanded = top()
  await tree.get('button').trigger('click')
  expect(document.getElementById(next.id)).toBe(next)
  expect(tree.get('[inert]').text()).toContain('苏州')
  await expect.poll(top).toBe(initial)
  await tree.trigger('keydown', { key: 'ArrowRight' })
  expect(top()).toBe(expanded)
  expect(motion()).toBeUndefined()
})
