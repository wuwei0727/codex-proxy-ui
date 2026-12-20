import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Card from '../Card.vue'

it('renders semantic content, named actions and the default body', () => {
  const card = mount(Card, {
    props: { as: 'article', header: 'Usage', description: 'Today' },
    slots: { actions: '<button>Export</button>', default: '42 requests' },
  })
  expect(card.element.tagName).toBe('ARTICLE')
  expect(card.get('header.z-card__header .z-card__title').text()).toBe('Usage')
  expect(card.get('.z-card__description').text()).toBe('Today')
  expect(card.get('header .z-card__actions button').text()).toBe('Export')
  expect(card.get('.z-card__body').text()).toBe('42 requests')
})

it('allows complete header and body replacement or a headerless card', () => {
  const custom = mount(Card, {
    props: { header: 'Fallback' },
    slots: { header: 'Custom', body: 'Details', default: 'Fallback body' },
  })
  expect(custom.get('header.z-card__header').text()).toBe('Custom')
  expect(custom.find('.z-card__title').exists()).toBe(false)
  expect(custom.text()).toContain('Details')
  expect(custom.text()).not.toContain('Fallback')
  expect(mount(Card, {
    slots: { default: 'Only body' },
  }).find('header').exists()).toBe(false)
})

it('updates the header and uses the footer slot in place of footer text', async () => {
  const card = mount(Card, {
    attrs: { class: 'report' },
    props: {
      header: 'Usage',
      footer: 'Updated',
      headerClass: 'heading',
      footerClass: 'summary',
    },
    slots: { default: 'Contents', footer: 'Actions' },
  })
  expect(card.classes()).toEqual(expect.arrayContaining(['z-card', 'report']))
  expect(card.get('.z-card__header.heading h2').text()).toBe('Usage')
  expect(card.get('footer.z-card__footer.summary').text()).toBe('Actions')
  expect(card.get('.z-card__body').text()).toBe('Contents')
  await card.setProps({ header: '' })
  expect(card.find('header').exists()).toBe(false)
  expect(card.find('.z-card__body').exists()).toBe(false)
  expect(card.element.childElementCount).toBe(1)
  expect(card.text()).toContain('Contents')
})

it('无标题卡片可单独设置内容区和悬停阴影', () => {
  const card = mount(Card, {
    props: {
      shadow: 'hover',
      bodyClass: 'content',
      bodyStyle: { padding: '8px' },
    },
    slots: { default: 'Value' },
  })
  expect(card.classes()).toEqual(expect.arrayContaining(['z-card--shadow-hover', 'hover:shadow-z-card']))
  expect(card.get('.z-card__body.content').attributes('style')).toContain('padding: 8px')
  expect(card.get('.content').text()).toBe('Value')
})
