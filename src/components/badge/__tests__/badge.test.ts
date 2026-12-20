import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Badge from '../Badge.vue'

it('keeps the trigger while switching between numeric, text, dot and hidden states', async () => {
  const badge = mount(Badge, {
    props: { value: 128 },
    slots: { default: '<button>Inbox</button>' },
  })
  expect(badge.text()).toBe('Inbox99+')
  await badge.setProps({ value: '128' })
  expect(badge.text()).toBe('Inbox128')
  await badge.setProps({ value: 0 })
  expect(badge.text()).toBe('Inbox0')
  await badge.setProps({ showZero: false })
  expect(badge.text()).toBe('Inbox')
  await badge.setProps({ isDot: true })
  expect(badge.element.children).toHaveLength(2)
  expect(badge.classes()).toContain('is-dot')
  expect(badge.get('.z-badge__content').text()).toBe('')
  await badge.setProps({ hidden: true })
  expect(badge.element.children).toHaveLength(1)
  expect(badge.get('button').text()).toBe('Inbox')
})

it('只改变数字角标的样式，保持触发器布局', () => {
  const badge = mount(Badge, {
    props: {
      value: 2,
      badgeClass: 'count',
      badgeStyle: { fontWeight: 600 },
    },
    slots: { default: 'Trigger' },
  })
  expect(badge.classes()).not.toContain('count')
  expect(badge.get('.z-badge__content.count').text()).toBe('2')
  expect(badge.get('.count').attributes('style')).toContain('font-weight: 600')
})
