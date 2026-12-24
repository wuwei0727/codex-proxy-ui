import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import PageHeader from '../PageHeader.vue'

it('exposes a single page heading and optional contextual actions', () => {
  const plain = mount(PageHeader, {
    props: { title: 'Accounts' },
  })
  expect(plain.get('h1.z-page-header__title').text()).toBe('Accounts')
  expect(plain.find('p').exists()).toBe(false)
  const rich = mount(PageHeader, {
    props: { title: 'Accounts', description: 'Fallback' },
    slots: { description: 'Active only', actions: '<button>Add</button>' },
  })
  expect(rich.get('p.z-page-header__description').text()).toBe('Active only')
  expect(rich.get('.z-page-header__actions button').text()).toBe('Add')
})
