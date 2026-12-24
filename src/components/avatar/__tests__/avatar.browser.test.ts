import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Avatar from '../Avatar.vue'
import '../../../styles/index.css'

it('切换损坏的图片时只展示已加载的头像或回退文字', async () => {
  const src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"/>'
  const avatar = mount(Avatar, {
    attachTo: document.body,
    props: { src, size: 64, alt: '青苗工作室' },
    slots: { default: '青' },
  })
  const visible = () => avatar.findAll('img').filter(image => image.isVisible())
  await expect.poll(() => visible()[0]?.element.naturalWidth).toBe(64)

  for (let count = 1; count <= 2; count++) {
    const loaded = visible()[0]!.element
    await avatar.setProps({ src: 'data:image/png;base64,AA==' })
    expect(visible().map(image => image.element)).toEqual([loaded])
    expect(loaded.getAttribute('src')).toBe(src)
    await expect.poll(() => avatar.emitted('error')?.length).toBe(count)
    expect(avatar.find('img').exists()).toBe(false)
    expect(avatar.text()).toBe('青')
    expect(avatar.element.getBoundingClientRect()).toMatchObject({ width: 64, height: 64 })

    await avatar.setProps({ src })
    expect(avatar.text()).toBe('青')
    expect(visible()).toHaveLength(0)
    await expect.poll(() => visible()[0]?.element.naturalWidth).toBe(64)
    expect(avatar.text()).toBe('')
  }
})
