import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { Fragment, h, nextTick, shallowRef } from 'vue'
import { ZDescriptions as Descriptions, ZDescriptionsItem as Item } from '../index'

it('按列组织循环和条件项，内联标签宽度可覆盖整组，尾项填满余列', async () => {
  const show = shallowRef(true)
  const description = mount(Descriptions, {
    props: { title: '详情', extra: '只读', labelWidth: 70 },
    slots: {
      default: () => [
        h(Item, {
          label: '名称',
          class: 'name',
          labelClassName: 'title',
          className: 'value',
        }, () => '生产'),
        h(Fragment, [
          h(Item, { label: '范围', labelWidth: '6rem', align: 'right' }, () => '本地'),
        ]),
        show.value && h(Item, { label: '模型' }, () => '全部'),
        show.value && h(Item, { label: '备注' }, () => '内部'),
      ],
    },
  })
  const table = description.get('table')
  expect(description.get(`#${table.attributes('aria-labelledby')}`).text()).toBe('详情')
  expect(description.text()).toContain('只读')
  const rows = description.findAll('tr')
  expect(rows).toHaveLength(2)
  expect(rows[1]!.get('td').element.colSpan).toBe(3)
  const name = description.get('td.z-descriptions-item.name')
  expect(name.get<HTMLElement>('span.z-descriptions-item__label.title').element.style.width).toBe('70px')
  expect(name.get('span.z-descriptions-item__content.value').text()).toBe('生产')
  const scope = rows[0]!.findAll('td')[1]!
  expect(scope.element.style.textAlign).toBe('right')
  expect(scope.get('span').element.style.width).toBe('6rem')
  show.value = false
  await nextTick()
  expect(description.findAll('tr')).toHaveLength(1)
  expect(description.findAll('td')[1]!.element.colSpan).toBe(2)
})

it('有边框时标签和内容独立对齐，切换为纵向后跨行项保留正确的表头关联', async () => {
  const description = mount(Descriptions, {
    props: { border: true, column: 3, title: '默认标题' },
    slots: {
      title: () => '请求详情',
      extra: () => h('button', '刷新'),
      default: () => [
        h(Item, {
          rowspan: 2,
          label: '名称',
          align: 'right',
          labelAlign: 'center',
          width: '20%',
          minWidth: 90,
        }, {
          label: () => h('strong', '请求方'),
          default: () => '客户端',
        }),
        h(Item, { span: 2, label: '范围' }, () => '本地'),
        h(Item, { label: '备注' }, () => '仅供开发'),
      ],
    },
  })
  expect(description.text()).toContain('请求详情')
  expect(description.get('button').text()).toBe('刷新')
  expect(description.get('th strong').text()).toBe('请求方')
  expect(description.get('th').element.style.textAlign).toBe('center')
  expect(description.get('td').element.style.textAlign).toBe('right')
  expect(description.get('td').element.style.width).toBe('20%')
  expect(description.get('td').element.style.minWidth).toBe('90px')
  expect(description.get('td').element.rowSpan).toBe(2)
  expect(description.findAll('td').map(item => item.element.colSpan)).toEqual([1, 3, 3])
  await description.setProps({ direction: 'vertical' })
  expect(description.get('.z-descriptions--vertical th.z-descriptions-item__label').text()).toBe('请求方')
  expect(description.get('td.z-descriptions-item.z-descriptions-item__content').text()).toBe('客户端')
  expect(description.findAll('tr')).toHaveLength(4)
  expect(description.get('td').element.rowSpan).toBe(3)
  expect(description.findAll('td').map(item => item.element.colSpan)).toEqual([1, 2, 2])
  for (const item of description.findAll('td')) {
    const header = description.get(`#${item.attributes('headers')}`)
    expect(header.element.tagName).toBe('TH')
    expect(header.text()).toBeTruthy()
  }
})
