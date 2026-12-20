import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Alert from '../Alert.vue'

it('keeps page actions separate from dismissing the alert', async () => {
  const alert = mount(Alert, {
    props: {
      title: 'Offline',
      description: 'Unavailable',
      closeText: 'Dismiss',
      showIcon: true,
    },
    slots: { title: 'Retry later', action: '<button>Retry</button>' },
  })
  expect(alert.get('[role=alert]').classes()).toContain('z-alert')
  expect(alert.get('.z-alert__title').text()).toBe('Retry later')
  expect(alert.get('.z-alert__description').text()).toBe('Unavailable')
  expect(alert.text()).not.toContain('Offline')
  await alert.get('button').trigger('click')
  expect(alert.emitted('close')).toBeUndefined()
  await alert.get('button.z-alert__close').trigger('click')
  expect(alert.emitted('close')).toHaveLength(1)
  expect(alert.find('[role=alert]').exists()).toBe(false)
})

it('labels the close button and respects a persistent notice', async () => {
  const alert = mount(Alert, {
    props: { title: 'Saved' },
  })
  expect(alert.get('button.z-alert__close').attributes('aria-label')).toBe('Close')
  await alert.setProps({ closable: false })
  expect(alert.classes()).not.toContain('is-closable')
  expect(alert.find('button').exists()).toBe(false)
})
