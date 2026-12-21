import type { ButtonProps, Empty, FormRules, SelectSlots, ZButton, ZSelect } from '@codex-proxy/ui'
import type { ButtonEmits, ButtonInstance, ButtonSlots } from '@codex-proxy/ui/button'
import type { ZEmpty } from '@codex-proxy/ui/empty'
import type { ZForm } from '@codex-proxy/ui/form'
import type { Select, SelectEmits, SelectProps } from '@codex-proxy/ui/select'
import type { TabsProps, ZTabs } from '@codex-proxy/ui/tabs'
import type { UploadInstance, UploadProps, ZUpload } from '@codex-proxy/ui/upload'
import { defineTableColumns } from '@codex-proxy/ui/table'
import CodexProxyUI, { UIResolver } from '@codex-proxy/ui/vite'

// 使用发布包的声明。每个反例只改变一处输入，类型被意外放宽时编译也应失败。
export const ui = CodexProxyUI({ classPrefix: 'desk-ui', themePrefix: 'brand' })
export const resolveComponent: (tag: string) => { name: string, from: string } | undefined = UIResolver({ prefix: 'X' })
export const empty: InstanceType<typeof ZEmpty>['$props'] = { surface: 'none' } satisfies InstanceType<typeof Empty>['$props']
// @ts-expect-error 原名导出保留组件属性约束
export const invalidEmpty: InstanceType<typeof Empty>['$props'] = { surface: 'card' }

const submit = { type: 'primary', nativeType: 'submit', size: 'small' } satisfies ButtonProps
export const props: InstanceType<typeof ZButton>['$props'] = submit
// @ts-expect-error 原生按钮类型不能使用语义类型
export const invalidButton: ButtonProps = { ...submit, nativeType: 'primary' }

declare const button: ButtonInstance
const emit: ButtonEmits = button.$emit
const slots: ButtonSlots = button.$slots
slots.loading?.()
button.focus()
emit('click', new MouseEvent('click'))
// @ts-expect-error 点击事件必须携带鼠标事件
emit('click', 'click')

interface Account {
  id: number
  profile: { name: string }
}

const required = { required: true, trigger: 'blur' }
const rules = { 'profile.name': required } satisfies FormRules<Account>
export const form: InstanceType<typeof ZForm>['$props'] = { rules }
// @ts-expect-error 嵌套字段路径必须来自表单模型
export const invalidRules: FormRules<Account> = { 'profile.unknown': required }

const multiple = {
  multiple: true,
  options: [
    { label: 'Team', value: 1 },
  ],
} satisfies SelectProps<true, number>
type Selection = Parameters<typeof ZSelect<true, number>>[0]
export const selection: Selection = {
  ...multiple,
  modelValue: [1],
} satisfies Parameters<typeof Select<true, number>>[0]
// @ts-expect-error 多选不能绑定标量
export const invalidSelection: Selection = { ...multiple, modelValue: 1 }
declare const change: NonNullable<Selection['onChange']>
declare const values: SelectEmits<true, number>['change']
change(...values)
// @ts-expect-error 选择值类型应保留到事件参数
change(['1'])

export const renderOption: SelectSlots<number>['option'] = ({ option }) => option.value.toFixed()
export const columns = defineTableColumns<Account>([
  {
    key: 'name',
    formatter: (_, row) => row.profile.name,
  },
  {
    key: 'id',
    // @ts-expect-error 单元格回调必须保留行模型
    formatter: (_, row) => row.id.toUpperCase(),
  },
])

const tabs = {
  tabPosition: 'left',
  beforeLeave: async name => name !== 'locked',
} satisfies TabsProps
export const navigation: InstanceType<typeof ZTabs>['$props'] = tabs
// @ts-expect-error 标签栏位置只支持四个方向
export const invalidTabs: TabsProps = { ...tabs, tabPosition: 'center' }

const files = {
  autoUpload: false,
  listType: 'picture-card',
  beforeUpload: file => file.size > 0,
} satisfies UploadProps
export const upload: InstanceType<typeof ZUpload>['$props'] = files
declare const uploader: UploadInstance
uploader.submit()
export const invalidUpload: UploadProps = {
  ...files,
  // @ts-expect-error 上传前回调不能用文件名代替文件对象
  beforeUpload: file => file.name,
}

export const column: import('@codex-proxy/ui/col').ColProps = {
  xs: 24,
  md: { span: 8, offset: 2 },
}
export const row: import('@codex-proxy/ui/row').RowProps = { justify: 'space-evenly', align: 'middle' }
export const container: import('@codex-proxy/ui/container').ContainerProps = { direction: 'vertical' }
export const pane: import('@codex-proxy/ui/splitter').SplitterPanelProps = { size: '30%', min: 80, collapsible: true }
export const cascade: import('@codex-proxy/ui/cascader').CascaderComponentProps = {
  props: {
    multiple: true,
    emitPath: false,
    label: 'name',
    lazyLoad(node, resolve) {
      resolve([
        { value: node.level, leaf: true },
      ])
    },
  },
  filterMethod: (node, query) => node.text.includes(query),
}
