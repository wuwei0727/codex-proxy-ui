import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Empty from '../Empty.vue'

it('renders the fallback state and supports a contextual title, icon and action', () => {
  const plain = mount(Empty)
  expect(plain.get('p.z-empty__title').text()).not.toBe('')
  expect(plain.find('.z-empty__icon svg').exists()).toBe(true)
  const custom = mount(Empty, {
    props: { title: 'No results', description: 'Try another query' },
    slots: { icon: '<i>search</i>', action: '<button>Reset</button>' },
  })
  expect(custom.get('.z-empty__title').text()).toBe('No results')
  expect(custom.get('.z-empty__description').text()).toBe('Try another query')
  expect(custom.get('.z-empty > i').text()).toBe('search')
  expect(custom.find('.z-empty__icon').exists()).toBe(false)
  expect(custom.find('svg').exists()).toBe(false)
  expect(custom.get('.z-empty__action button').text()).toBe('Reset')
})
