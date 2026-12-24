import type { UploadFiles } from '../types'
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import Upload from '../Upload.vue'
import '../../../styles/index.css'

it.each([
  { mode: '普通按钮', drag: false, listType: 'text' },
  { mode: '拖放区', drag: true, listType: 'text' },
  { mode: '图片卡片', drag: false, listType: 'picture-card' },
] as const)('$mode 鼠标操作后不保留焦点环，Tab 返回仍有提示', async ({ drag, listType }) => {
  applyTheme(document.documentElement, createTheme())
  const host = mount({
    render: () => h('div', [
      h('button', 'Before'),
      h(Upload, { drag, listType }),
    ]),
  }, { attachTo: document.body })
  const before = host.get('button').element
  const input = host.get('input').element
  const trigger = host.get('label').element
  const frame = trigger.parentElement!
  const shadow = () => getComputedStyle(frame).boxShadow
  await userEvent.hover(before)
  const initial = shadow()
  // 只阻止系统文件窗口，让浏览器自行处理指针聚焦和键盘导航。
  input.addEventListener('click', event => event.preventDefault(), { once: true })
  const { x, y, width, height } = trigger.getBoundingClientRect()
  expect(document.elementFromPoint(x + width / 2, y + height / 2)).toBe(trigger)
  expect(trigger.control).toBe(input)
  await userEvent.click(trigger)
  await userEvent.hover(before)
  expect(document.activeElement).toBe(input)
  await expect.poll(shadow).toBe(initial)
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  expect(document.activeElement).toBe(before)
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(input)
  await expect.poll(shadow).not.toBe(initial)
})

it('窄屏下图片入口和预览等大，长文件名不挤出移除按钮', async () => {
  applyTheme(document.documentElement, createTheme({ scheme: 'dark' }))
  const group = mount(Upload, {
    attachTo: document.body,
    attrs: { style: 'width: 240px' },
    props: {
      listType: 'picture-card',
      fileList: [
        {
          name: 'very-long-name-for-the-uploaded-image.svg',
          url: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="600"/>',
        },
      ],
    },
  })
  await group.get('img').element.decode()
  const trigger = group.get('label').element.getBoundingClientRect()
  const preview = group.get('li').element.getBoundingClientRect()
  const image = group.get('img').element.getBoundingClientRect()
  const button = group.get('li button').element
  const remove = button.getBoundingClientRect()
  expect(image.width).toBe(image.height)
  expect(image.width).toBe(preview.width)
  expect(preview.top).toBe(trigger.top)
  expect(preview.width).toBe(trigger.width)
  expect(preview.height).toBe(trigger.height)
  expect(remove.right).toBeLessThanOrEqual(preview.right)
  expect(group.element.scrollWidth).toBe(group.element.clientWidth)

  const actions = button.parentElement!
  const opacity = () => getComputedStyle(actions).opacity
  await userEvent.hover(group.get('label').element)
  await expect.poll(opacity).toBe('0')
  await userEvent.hover(group.get('li').element)
  await expect.poll(opacity).toBe('1')
  await userEvent.hover(group.get('label').element)
  await expect.poll(opacity).toBe('0')
  group.get('input').element.focus()
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(button)
  await expect.poll(opacity).toBe('1')
  await userEvent.keyboard('{Enter}')
  expect(group.find('li').exists()).toBe(false)
})

it.each(['text', 'picture', 'picture-card'] as const)('%s 上传进度变化时，文件和后续内容保持原位', async (listType) => {
  applyTheme(document.documentElement, createTheme())
  const files = [
    { name: 'a-file-with-a-very-long-name.json', uid: 1 },
    { name: 'next.json', uid: 2 },
  ]
  const list = mount(Upload, {
    attachTo: document.body,
    attrs: { style: 'width: 240px' },
    props: { listType, fileList: files },
  })
  const layout = () => list.findAll('li').map(({ element }) => {
    const { top, height } = element.getBoundingClientRect()
    return [top, height]
  })
  const before = layout()
  for (const status of [
    'ready',
    'uploading',
    'ready',
    'uploading',
    'success',
  ] as const) {
    await list.setProps({
      fileList: [
        { ...files[0]!, status, percentage: 70 },
        files[1]!,
      ],
    })
    expect(layout()).toEqual(before)
    expect(list.find('[role=progressbar]').exists()).toBe(status === 'uploading')
    if (status === 'uploading') {
      const ring = list.get('[role=progressbar]')
      expect(ring.attributes('aria-valuenow')).toBe('70')
      expect(ring.findAll('circle')).toHaveLength(2)
      const button = list.get('li button').element
      const { x, y, width, height } = ring.element.getBoundingClientRect()
      expect([width, height]).toEqual([18, 18])
      expect(document.elementFromPoint(x + width / 2, y + height / 2)?.closest('button')).toBe(button)
      await expect.poll(() => getComputedStyle(button.parentElement!.parentElement!).opacity).toBe('1')
    }
    expect(list.element.scrollWidth).toBe(list.element.clientWidth)
  }
})

it('保留文件列表重新挂载时重建本地图片预览，保留外部地址', async () => {
  const visible = ref(true)
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>'
  const url = `data:image/svg+xml,${encodeURIComponent(svg)}`
  const files = ref<UploadFiles>([
    {
      name: 'existing.svg',
      uid: 1,
      url,
      status: 'success',
    },
  ])
  const host = mount({
    render: () => visible.value
      ? h(Upload, {
          'listType': 'picture-card',
          'autoUpload': false,
          'fileList': files.value,
          'onUpdate:fileList': (next: UploadFiles) => { files.value = next },
        })
      : null,
  }, { attachTo: document.body })
  host.getComponent(Upload).vm.handleStart(Object.assign(new File([svg], 'local.svg', { type: 'image/svg+xml' }), { uid: 2 }))
  await nextTick()
  const preview = () => host.findAll('img')[1]!.element
  await preview().decode()
  const first = preview().src
  visible.value = false
  await nextTick()
  visible.value = true
  await nextTick()
  await preview().decode()
  expect(preview().src).not.toBe(first)
  expect(files.value[1]!.url).toBe(preview().src)
  expect(files.value[0]!.url).toBe(url)
})
