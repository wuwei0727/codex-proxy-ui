import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Card from '../Card.vue'

it('renders semantic content, named actions and the default body', () => {
  const card = mount(Card, { props: { as: 'article', header: 'Usage', description: 'Today' }, slots: { actions: '<button>Export</button>', default: '42 requests' } })
  expect(card.element.tagName).toBe('ARTICLE')
  expect(card.get('header').text()).toContain('Usage')
  expect(card.get('header').text()).toContain('Today')
  expect(card.get('header button').text()).toBe('Export')
  expect(card.text()).toContain('42 requests')
})

it('allows complete header and body replacement or a headerless card', () => {
  const custom = mount(Card, { props: { header: 'Fallback' }, slots: { header: 'Custom', body: 'Details', default: 'Fallback body' } })
  expect(custom.get('header').text()).toBe('Custom')
  expect(custom.text()).toContain('Details')
  expect(custom.text()).not.toContain('Fallback')
  expect(mount(Card, { slots: { default: 'Only body' } }).find('header').exists()).toBe(false)
})

it('updates the header and uses the footer slot in place of footer text', async () => {
  const card = mount(Card, { props: { header: 'Usage', footer: 'Updated' }, slots: { default: 'Contents', footer: 'Actions' } })
  expect(card.get('h2').text()).toBe('Usage')
  expect(card.get('footer').text()).toBe('Actions')
  await card.setProps({ header: '' })
  expect(card.find('header').exists()).toBe(false)
  expect(card.text()).toContain('Contents')
})
