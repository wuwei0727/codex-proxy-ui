import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Link from '../Link.vue'

it('保留链接原生属性，禁用时移除地址并拒绝点击', async () => {
  const link = mount(Link, {
    props: { href: '#docs', target: '_blank', underline: 'never' },
    attrs: { rel: 'noopener' },
    slots: { default: 'Docs' },
  })
  expect(link.attributes()).toMatchObject({ href: '#docs', target: '_blank', rel: 'noopener' })
  expect(link.classes()).toContain('no-underline')
  await link.setProps({ disabled: true })
  expect(link.attributes('href')).toBeUndefined()
  expect(link.attributes('aria-disabled')).toBe('true')
  await link.trigger('click')
  expect(link.emitted('click')).toBeUndefined()
})
