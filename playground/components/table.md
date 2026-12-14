<script setup lang="ts">
import TableDemo from '../examples/TableDemo.vue'
import TableToolsDemo from '../examples/TableToolsDemo.vue'
</script>

# Table 表格

展示多行结构相似的数据

## 基础用法

通过 `columns` 定义表格列，将数据数组传给 `data`。单元格中的文本过长时，悬停即可查看完整内容

<DemoExample wide>

<ClientOnly>
  <TableDemo />
</ClientOnly>

<template #source>

<<< @/examples/TableDemo.vue

</template>

</DemoExample>

## 分页与列设置 {#configuration}

切换页码可以查看其他数据。打开列设置，可以隐藏列或调整列的顺序

<ClientOnly>
  <TableToolsDemo />
</ClientOnly>

::: details 查看组合用法

```vue
<script setup lang="ts">
import { defineTableColumns, useTableColumns, ZPagination, ZTable, ZTableColumnSettings } from '@codex-proxy/ui'
import { computed, ref } from 'vue'

const currentPage = ref(1)
const pageSize = ref(5)
const rows = Array.from({ length: 26 }, (_, index) => ({ id: index + 1, name: `配置 ${index + 1}` }))
const columns = defineTableColumns<typeof rows[number]>([
  { key: 'id', label: '序号', kind: 'mono', size: 'xs' },
  { key: 'name', label: '名称', kind: 'identity', hideable: false },
])
const { visibleColumns, columnOptions, setColumnVisible, setColumnOrder, resetColumns } = useTableColumns(columns, 'configuration-list')
const pageRows = computed(() => rows.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value))
const pagination = computed(() => ({ currentPage: currentPage.value, pageSize: pageSize.value, total: rows.length, pageSizes: [5, 10, 20] }))

function changePageSize(value: number) {
  pageSize.value = value
  currentPage.value = 1
}
</script>

<template>
  <ZTableColumnSettings :options="columnOptions" @change="setColumnVisible" @reorder="setColumnOrder" @reset="resetColumns" />
  <div style="height: 320px">
    <ZTable :columns="visibleColumns" :data="pageRows" row-key="id" />
  </div>
  <ZPagination v-bind="pagination" @current-change="currentPage = $event" @size-change="changePageSize" />
</template>
```

:::

### 分页

使用 [ZPagination](./pagination.md) 绑定当前页码和每页条数。远程分页时，请监听 `current-change` 和 `size-change` 加载数据

### 列设置 {#columns}

`ZTableColumnSettings` 的 `options` 描述列，`change`、`reorder`、`reset` 处理显隐、顺序与恢复默认

与 `useTableColumns` 配合，可按独立的 `tableId` 在本地保留列偏好，设置 `hideable: false` 保留必要列

## Table API {#api}

### 属性

| 属性                                           | 说明                            | 类型                                           | 默认值       |
| ---------------------------------------------- | ------------------------------- | ---------------------------------------------- | ------------ |
| `stripe`                                       | 显示交替行底色                  | `boolean`                                      | `true`       |
| `row-class-name`                               | 数据行样式类                    | `string \| (({ row, rowIndex }) => string)`    | —            |
| `columns`                                      | 列定义                          | `TableColumn<Row>[]`                           | 必填         |
| `data`                                         | 当前页数据                      | `Row[]`                                        | 必填         |
| `row-key`                                      | 稳定行标识                      | `string \| ((row, index) => string \| number)` | `'id'`       |
| `selected-row-keys / expanded-row-keys`        | 选中行样式与展开行              | `(string \| number)[]`                         | `[]`         |
| `size`                                         | 表格密度                        | `'small' \| 'default' \| 'large'`              | `'default'`  |
| `loading`                                      | 加载状态，刷新时保留已有行      | `boolean`                                      | `false`      |
| `empty-text`                                   | 空状态文字                      | `string`                                       | `'暂无数据'` |
| `show-header-when-empty / scrollbar-always-on` | 空数据表头与滚动条可见性        | `boolean`                                      | `false`      |
| `sort`                                         | 排序状态，包含 key 与 direction | `TableSort`                                    | —            |

### 列配置 {#列合同}

通过 `TableColumn` 设置每一列的宽度、位置和内容

- `width` 和 `minWidth` 分别设置列宽和最小列宽，单位为像素
- `fixed` 设为 `true` 或 `'left'` 时固定在左侧，设为 `'right'` 时固定在右侧，设为 `false` 时取消固定
- `formatter(value, row)` 返回单元格显示的内容
- `kind` 和列的 `size` 用于选择列样式，和表格整体的 `size` 分开设置

同一列的表头和单元格使用相同的内边距。小尺寸表格默认左右各 12px，默认和大尺寸各 16px。选择列、展开列和操作列使用各自的预设

### 事件

| 事件          | 说明                                                       |
| ------------- | ---------------------------------------------------------- |
| `sort-change` | TableSort 或 undefined，只通知排序状态，调用方负责排序数据 |

### 插槽

| 插槽            | 说明                                                     |
| --------------- | -------------------------------------------------------- |
| `列 key`        | 自定义单元格，接收 `{ row, value, displayValue, index }` |
| `header-列 key` | 自定义表头，接收 `{ column }`                            |
| `expanded`      | 展开内容，接收 `{ row, index }`                          |
| `empty`         | 空状态内容                                               |

展开行使用 200ms 的高度与透明度过渡，完成后恢复自然高度；系统启用 `prefers-reduced-motion: reduce` 时直接切换

### 列设置属性与事件

| 属性      | 说明                                            | 类型                  | 默认值 |
| --------- | ----------------------------------------------- | --------------------- | ------ |
| `options` | 包含 key、label、visible、disabled、reorderable | `TableColumnOption[]` | 必填   |

| 事件      | 参数                            | 说明           |
| --------- | ------------------------------- | -------------- |
| `change`  | `key: string, visible: boolean` | 更新列显隐     |
| `reorder` | `keys: string[]`                | 更新列顺序     |
| `reset`   | 无                              | 恢复默认列设置 |

列设置组件不提供自定义插槽，和同一个表格的数据及列定义联动
