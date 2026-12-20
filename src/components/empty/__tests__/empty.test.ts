import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Empty from '../Empty.vue'

it('renders the fallback state and supports a contextual title, icon and action', () => {
  const plain = mount(Empty)
  expect(plain.get('p').text()).not.toBe('')
  expect(plain.find('svg').exists()).toBe(true)
  const custom = mount(Empty, {
    props: { title: 'No results', description: 'Try another query' },
    slots: { icon: '<i>search</i>', action: '<button>Reset</button>' },
  })
  expect(custom.text()).toContain('No results')
  expect(custom.text()).toContain('Try another query')
  expect(custom.find('svg').exists()).toBe(false)
  expect(custom.get('button').text()).toBe('Reset')
})
