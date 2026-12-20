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
  expect(alert.get('[role=alert]').text()).toContain('Retry later')
  expect(alert.text()).toContain('Unavailable')
  expect(alert.text()).not.toContain('Offline')
  await alert.get('button').trigger('click')
  expect(alert.emitted('close')).toBeUndefined()
  await alert.findAll('button')[1]!.trigger('click')
  expect(alert.emitted('close')).toHaveLength(1)
  expect(alert.find('[role=alert]').exists()).toBe(false)
})

it('labels the close button and respects a persistent notice', async () => {
  const alert = mount(Alert, {
    props: { title: 'Saved' },
  })
  expect(alert.get('button').attributes('aria-label')).toBe('Close')
  await alert.setProps({ closable: false })
  expect(alert.find('button').exists()).toBe(false)
})
