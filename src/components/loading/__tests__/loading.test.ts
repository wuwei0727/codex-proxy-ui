import type { LoadingBinding } from '../types'
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { defineComponent, h, nextTick, shallowRef, withDirectives } from 'vue'
import { loading } from '../directive'

it('updates a single overlay and restores the preexisting busy and overflow states', async () => {
  const value = shallowRef<LoadingBinding>(false)
  const host = mount(defineComponent({
    setup: () => () => withDirectives(h('section', { 'aria-busy': 'false', 'class': 'overflow-hidden' }, 'Content'), [
      [loading, value.value],
    ]),
  }))
  value.value = true
  await nextTick()
  const overlay = host.get('[role=status]').element
  expect(overlay.matches('.z-loading')).toBe(true)
  expect(overlay.querySelector('.z-loading__panel .z-loading__spinner')).not.toBeNull()
  expect(overlay.classList.contains('z-loading--preserve-content')).toBe(false)
  expect(host.attributes('aria-busy')).toBe('true')
  value.value = { loading: true, text: 'Fetching', preserveContent: true }
  await nextTick()
  expect(host.get('[role=status]').element).toBe(overlay)
  expect(host.get('.z-loading--preserve-content .z-loading__text').text()).toBe('Fetching')
  value.value = false
  await nextTick()
  expect(host.find('[role=status]').exists()).toBe(false)
  expect(host.attributes('aria-busy')).toBe('false')
  expect(host.classes()).toContain('overflow-hidden')
  expect(host.text()).toBe('Content')
})
