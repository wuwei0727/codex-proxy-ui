import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick, ref } from 'vue'
import Button from '../Button.vue'
import ButtonGroup from '../components/ButtonGroup.vue'

it('dispatches native clicks and exposes focus on the form button', async () => {
  const button = mount(Button, {
    attachTo: document.body,
    props: { nativeType: 'submit' },
    slots: { default: 'Save', icon: 'plus' },
  })
  expect(button.attributes('type')).toBe('submit')
  expect(button.element.classList[0]).toBe('z-button')
  expect(button.get('.z-button__text').element.classList[0]).toBe('z-button__text')
  expect(button.text()).toContain('plus')
  button.vm.focus()
  expect(document.activeElement).toBe(button.element)
  await button.trigger('click')
  expect(button.emitted('click')).toHaveLength(1)
  button.vm.blur()
  expect(document.activeElement).not.toBe(button.element)
})

it('replaces the icon while loading and blocks activation until enabled', async () => {
  const button = mount(Button, {
    props: { loading: true },
    slots: { loading: 'waiting', icon: 'plus', default: 'Save' },
  })
  expect(button.text()).toContain('waiting')
  expect(button.get('.z-button__loading').text()).toBe('waiting')
  expect(button.classes()).toContain('is-loading')
  expect(button.get('.z-button__text').text()).toBe('Save')
  expect(button.text()).not.toContain('plus')
  expect(button.attributes('aria-busy')).toBe('true')
  await button.trigger('click')
  await button.setProps({ disabled: true, loading: false })
  await button.trigger('click')
  expect(button.emitted('click')).toBeUndefined()
  expect(button.classes()).not.toContain('is-loading')
  expect(button.classes()).toContain('is-disabled')
  expect(button.get('.z-button__icon').text()).toBe('plus')
})

it('accepts icon components as defaults for both slots', async () => {
  const button = mount(Button, {
    props: {
      icon: () => 'icon',
      loadingIcon: () => 'pending',
      round: true,
    },
    slots: { default: 'Save' },
  })
  expect(button.text()).toBe('iconSave')
  await button.setProps({ loading: true })
  expect(button.text()).toBe('pendingSave')
  const custom = mount(Button, {
    props: {
      icon: () => 'icon',
    },
    slots: { icon: 'custom', default: 'Save' },
  })
  expect(custom.text()).toBe('customSave')
})

it('按钮组支持覆盖类型和大小，文字按钮与链接按钮保持不同尺寸', async () => {
  const group = mount(ButtonGroup, {
    props: { size: 'small', type: 'primary' },
    slots: {
      default: () => [
        h(Button, { text: true, bg: true }),
        h(Button, { link: true, size: 'large', type: 'danger' }),
      ],
    },
  })
  const [text, link] = group.findAllComponents(Button)
  expect(group.get('.z-button.z-button--text.z-button--primary.z-button--small').element).toBe(text!.element)
  expect(group.get('.z-button--link.z-button--danger.z-button--large').element).toBe(link!.element)
  expect(text!.vm.size).toBe('small')
  expect(text!.vm.type).toBe('primary')
  expect(text!.classes()).toContain('is-bg')
  expect(link!.vm.type).toBe('danger')
  expect(link!.vm.size).toBe('large')
  await group.setProps({ size: 'large' })
  expect(text!.vm.size).toBe('large')
  expect(text!.classes()).toContain('z-button--large')
  expect(text!.classes()).not.toContain('z-button--small')
})

it('自定义标签在加载和禁用时阻止跳转并跳过焦点', async () => {
  const button = mount(Button, {
    props: {
      tag: 'a',
      disabled: true,
      square: true,
      dashed: true,
    },
    attrs: { href: '#docs' },
  })
  expect(button.attributes('tabindex')).toBe('-1')
  expect(button.attributes('type')).toBeUndefined()
  expect(button.classes()).toContain('is-dashed')
  expect(button.classes()).toContain('is-square')
  for (const loading of [false, true]) {
    await button.setProps({ disabled: !loading, loading })
    const click = new MouseEvent('click', { cancelable: true })
    expect(button.element.dispatchEvent(click)).toBe(false)
  }
  expect(button.emitted('click')).toBeUndefined()
  await button.setProps({ loading: false })
  expect(button.attributes('tabindex')).toBeUndefined()
})

it('只对两个汉字启用自动字间距', async () => {
  const label = ref('确定')
  const button = mount(Button, {
    props: { autoInsertSpace: true },
    slots: {
      default: () => label.value,
    },
  })
  expect(button.vm.shouldAddSpace).toBe(true)
  label.value = '确认删除'
  await nextTick()
  expect(button.vm.shouldAddSpace).toBe(false)
})
