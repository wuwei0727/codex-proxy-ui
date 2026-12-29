<script setup lang="ts">
import TableDemo from '../examples/TableDemo.vue'
import TableSelectionDemo from '../examples/TableSelectionDemo.vue'
import TableSortDemo from '../examples/TableSortDemo.vue'
import TableToolsDemo from '../examples/TableToolsDemo.vue'
</script>

# Table 表格

按行列展示数据，支持选择、排序和调整列宽。

## 基础用法 {#basic}

用 `columns` 定义列，`data` 提供当前页的行。筛选、排序和分页由调用方处理。

列的 `key` 对应行数据的字段名。示例将插件列设为 236px，版本列占用剩余宽度。悬停第二行被截断的插件名，可以查看完整内容

<DemoExample wide>

<ClientOnly>
  <TableDemo />
</ClientOnly>

<template #source>

<<< @/examples/TableDemo.vue

</template>

</DemoExample>

## 跨页选择与合计 {#selection}

点击第一页的表头复选框，只会选中“晨间汇总”。“任务巡检”不可选，但它的 15 条记录仍计入本页合计。翻到第二页再全选，已选数变为 3，合计从 53 变为 38。切换为每页 4 条后，已选数不变，合计变为 91。点击“清空”会取消全部选择

此示例未使用列设置。任务列和记录数列设置了 `resizable: true`，悬停时两条短竖线标出列宽。拖动表头右边缘时，虚线标出目标位置。松开后列宽平滑调整，拖动时按 Esc 可以取消

调宽时优先由右侧弹性列分配余量。调整末列或右侧固定列前的最后一列时，左侧弹性列会参与分配，让表格铺满容器。滚到最右再缩窄时，横向滚动范围随表格一起收缩

双击表头留白或调宽手柄可恢复当前列的默认宽度，其他列手动设置的宽度保持不变。弹性列恢复后会重新分配剩余空间。也可以用 Tab 聚焦手柄，按左右方向键每次调整 8px，按回车恢复默认宽度。调整后的列宽只在当前表格实例中生效

<DemoExample wide>

<ClientOnly>
  <TableSelectionDemo />
</ClientOnly>

<template #source>

<<< @/examples/TableSelectionDemo.vue

</template>

</DemoExample>

用 `type: 'selection'` 启用选择列。需要跨页保留时，设置 `reserveSelection: true` 并提供跨页唯一的 `row-key`。用 `v-model:selected-row-keys` 将选择交给外层管理。没有绑定时表格自行维护选中行，默认在数据更新时移除已离开的行。仅有外部键而未加载过的记录保留键值，行事件和实例方法只返回已加载的记录

加载期间若暂时清空 `data`，表格保留上一页的数据、勾选状态和合计，暂停交互。加载结束后如果没有数据，只显示空状态和可选的表头

自定义合计时，`summary-method` 接收可见列和当前页数据，按列顺序返回文字、数字或 Vue 节点。返回 `null` 或 `undefined` 可留空

## 多列排序 {#multi-sort}

点击一次“组号”，再点击两次“调用次数”，任务顺序变为 C、B、A。组号相同时，调用次数多的排在前面。再次点击“调用次数”只取消该列排序，任务顺序变为 B、C、A

<DemoExample wide>

<ClientOnly>
  <TableSortDemo />
</ClientOnly>

<template #source>

<<< @/examples/TableSortDemo.vue

</template>

</DemoExample>

用 `v-model:sort-state` 绑定排序状态，初始值为空对象。每列按升序、降序、取消循环。新列追加到已有条件之后，改变方向保留顺序。调用方按 `Object.entries(sortState)` 的顺序处理数据，排序键请使用非整数形式的字符串以保留插入顺序

## 分页与列设置 {#configuration}

点击“序号”列名或排序箭头，依次切换升序、降序和原始顺序。点击表头留白不会触发排序。用键盘聚焦排序按钮后，可按回车或空格切换。示例先对整份数据排序，再截取当前页。选中降序后，第一页从 26 开始

打开列设置，取消勾选状态列，其他列会平滑补上空位。重新勾选时，状态列展开并淡入。名称列始终保留。拖动列名旁的手柄，或聚焦手柄后按上下方向键调整顺序。列表较长时，拖到上边缘或下边缘可自动滚动。刷新后保留列偏好，点击重置恢复初始布局

打开“显示列”，点击“调整列宽”。表体底部的标尺按像素显示各列实际宽度。悬停在蓝色刻度上约一秒可查看操作说明。拖动时数字预览目标宽度，松开后生效。双击刻度或数字还原单列。键盘聚焦刻度后可以按左右方向键微调，按回车还原

点击原来“显示列”位置的勾号，在当前浏览器中保存手动调整的列宽。双击还原单列后也需要点击勾号确认。按 Esc 放弃本次调整，回到进入标尺前的布局

系统开启减少动态效果时，调整列宽、还原宽度、显隐和换列都会直接完成

<DemoExample wide>

<ClientOnly>
  <TableToolsDemo />
</ClientOnly>

<template #source>

<<< @/examples/TableToolsDemo.vue

</template>

</DemoExample>

### 分页

使用 [ZPagination](./pagination.md) 绑定当前页码和每页条数。远程分页时，请监听 `current-change` 和 `size-change` 加载数据

### 列设置 {#columns}

`ZTableColumnSettings` 的 `options` 描述列，`change`、`reorder`、`reset` 处理显隐、顺序与恢复默认

与 `useTableColumns` 配合，按 `tableId` 在本地分别保存显隐、顺序和手动调整的列宽。列宽跟随列的 `key`，换序或隐藏后再显示仍会保留。点击“恢复默认”同时重置这三项偏好

设置 `hideable: false` 可保留必要列。选择列不出现在设置列表中。列名右侧的锁图标表示位置固定，不能拖动

将同一次 `useTableColumns` 返回的 `visibleColumns` 传入表格，`columnOptions` 传入列设置。存在可调宽的可见列时，列设置面板会提供标尺入口，表头不再显示调宽手柄。标尺位于表格最下方，与表格同步横向滚动。有合计时，合计显示在标尺上方。表格总高度和分页位置保持不变

存在数据列时，至少保留一个可见数据列。选择、展开、序号和操作列不计入数据列。有拖动手柄的列仍可调整顺序

## Table API {#api}

### 属性

| 属性                                           | 说明                                                                     | 类型                                           | 默认值       |
| ---------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------- | ------------ |
| `border`                                       | 用圆角底色和留白区分表体单元格，默认允许调整列宽                         | boolean                                        | false        |
| `allow-drag-last-column`                       | 允许调整最后一列                                                         | boolean                                        | true         |
| `select-on-indeterminate`                      | 点击半选的表头时全选本页可选行，关闭后取消本页选择                       | boolean                                        | true         |
| `cell-class-name`                              | 单元格类名或接收单元格上下文的函数                                       | string 或函数                                  | —            |
| `cell-style`                                   | 单元格样式对象或接收单元格上下文的函数                                   | CSSProperties 或函数                           | —            |
| `span-method`                                  | 按单元格返回 `[rowspan, colspan]` 或同名对象。设为零时隐藏被合并的单元格 | 函数                                           | —            |
| `show-summary`                                 | 在底部显示合计                                                           | boolean                                        | false        |
| `sum-text`                                     | 默认合计行首列文字                                                       | string                                         | 按语言包     |
| `summary-method`                               | 接收 `{ columns, data }`，按列顺序返回合计内容                           | 函数                                           | 自动累加数值 |
| `stripe`                                       | 显示交替行底色                                                           | `boolean`                                      | `true`       |
| `row-class-name`                               | 数据行样式类                                                             | `string \| (({ row, rowIndex }) => string)`    | —            |
| `columns`                                      | 列定义                                                                   | `TableColumn<Row>[]`                           | 必填         |
| `data`                                         | 当前页数据                                                               | `Row[]`                                        | 必填         |
| `row-key`                                      | 稳定行标识                                                               | `string \| ((row, index) => string \| number)` | `'id'`       |
| `selected-row-keys / expanded-row-keys`        | 选中行键与展开行键                                                       | `(string \| number)[]`                         | `[]`         |
| `size`                                         | 表格密度                                                                 | `'small' \| 'default' \| 'large'`              | `'default'`  |
| `loading`                                      | 加载状态，刷新时保留已有行                                               | `boolean`                                      | `false`      |
| `empty-text`                                   | 空状态文字                                                               | `string`                                       | `'暂无数据'` |
| `show-header-when-empty / scrollbar-always-on` | 空数据表头与滚动条可见性                                                 | `boolean`                                      | `false`      |
| `sort`                                         | 排序状态，包含 key 与 direction                                          | `TableSort`                                    | —            |
| `sort-state` / `v-model:sort-state`            | 多列排序，键为排序字段，值为 `'asc'` 或 `'desc'`。传入时优先于 `sort`    | `TableSortState`                               | —            |
| `show-overflow-tooltip`                        | 为截断文本显示完整内容                                                   | `boolean \| TableTooltipOptions`               | 按列预设     |
| `tooltip-options`                              | 通用溢出提示选项                                                         | `TableTooltipOptions`                          | —            |

### 溢出提示 {#overflow}

`show-overflow-tooltip` 可以是布尔值或选项对象。列的 `showOverflowTooltip` 优先，其次是表格属性和 `ZConfigProvider` 的 `table` 配置。均未设置时沿用列类型的截断预设。可用 `false` 单独关闭提示

`tooltip-options` 支持 `placement`、`offset`、`showArrow`、`showAfter`、`hideAfter`、`enterable` 和 `teleported`。默认在上方显示，延迟以毫秒计。选项按全局、表格和列的顺序合并

普通单元格显示格式化后的文本。自定义插槽由调用方控制布局，使用 `ZText truncated` 或 CSS 省略后，悬停只提示实际被截断的那一行。按钮、链接、已有浮层及选择、展开、操作列跳过检测

### 列配置 {#列合同}

表格的单元格样式和合并函数接收 `{ row, rowIndex, column, columnIndex }`，下标从 0 开始。合并时给起始格返回跨度，覆盖范围内的其他格返回 `[0, 0]`

通过 `TableColumn` 设置每一列的宽度、位置和内容

- `sortable` 默认为 `false`。传入 `true` 时用列的 `key` 排序，传入字符串时用该字符串作为排序字段
- `type` 支持 `default`、`index` 和 `selection`。选择列的 `label` 与 `formatter` 可设置表头与每行复选框的无障碍名称
- `selectable(row, index)` 返回 `false` 时禁选该行。选择列的 `reserveSelection` 默认关闭
- `resizable` 默认跟随表格的 `border`。设为 `true` 可单独开启该列调宽，设为 `false` 可禁用该列调宽。`allow-drag-last-column` 为 `false` 时，最后一列始终不可调宽
- 未使用 `useTableColumns` 时，调整后的列宽只在当前表格实例中生效。可调宽的列会裁剪超出单元格边界的内容
- `width` 和 `minWidth` 分别设置列宽和最小列宽，单位为像素。需要让弹性列可以缩窄时，用 `size` 指定初始尺寸，用 `minWidth` 限制最小宽度
- `fixed` 设为 `true` 或 `'left'` 时固定在左侧，设为 `'right'` 时固定在右侧，设为 `false` 时取消固定
- `formatter(value, row)` 返回单元格显示的内容
- `kind` 和列的 `size` 用于选择列样式，和表格整体的 `size` 分开设置

同一列的表头、数据和合计使用相同的内边距。小尺寸和默认尺寸左右各 12px，大尺寸各 16px。选择列、展开列和操作列使用各自的预设，首列左侧和末列右侧各留 14px

### 事件

| 事件                              | 参数                                | 说明                                           |
| --------------------------------- | ----------------------------------- | ---------------------------------------------- |
| `sort-change`                     | `sort: TableSort \| undefined`      | 单列模式下点击表头排序按钮时触发               |
| `update:sortState`                | `state: TableSortState`             | 多列模式下点击排序按钮时传出新的完整状态       |
| `column-sort`                     | `{ column, key, order }`            | 多列更新后触发，取消时 `order` 为 `undefined`  |
| `update:selectedRowKeys`          | `keys`                              | 请求更新选中行键数组                           |
| `select`                          | `selection, row`                    | 用户切换单行选中状态                           |
| `select-all` / `selection-change` | `selection`                         | 表头切换全选或所选集合变化                     |
| `cell-click` / `cell-dblclick`    | `row, column, cell, event`          | 单击或双击单元格                               |
| `row-click` / `row-dblclick`      | `row, column, event`                | 单击或双击行                                   |
| `header-dragend`                  | `newWidth, oldWidth, column, event` | 列宽调整结束，传出新旧宽度、列和指针或键盘事件 |

### 插槽

| 名称            | 说明                                                     |
| --------------- | -------------------------------------------------------- |
| `列 key`        | 自定义单元格，接收 `{ row, value, displayValue, index }` |
| `header-列 key` | 自定义表头，接收 `{ column }`                            |
| `expanded`      | 展开内容，接收 `{ row, index }`                          |
| `empty`         | 空状态内容                                               |

展开内容跟随表格可视区域，左右滚动时仍可从头阅读。展开行使用 200ms 的高度与透明度过渡，完成后恢复自然高度。系统启用 `prefers-reduced-motion: reduce` 时直接切换

### 实例

| 方法                                                    | 说明                                                                               |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `getSelectionRows()`                                    | 返回选中的已加载行                                                                 |
| `clearSelection()`                                      | 清空全部选择，包含其他页                                                           |
| `toggleAllSelection()`                                  | 按表头规则切换当前页可选行                                                         |
| `toggleRowSelection(row, selected?, ignoreSelectable?)` | 切换当前页某行，传入布尔值可指定选中状态。第三项默认为 true，传 false 遵守禁选规则 |

## TableColumnSettings API {#table-column-settings-api}

### 属性

| 属性      | 说明                                            | 类型                  | 默认值 |
| --------- | ----------------------------------------------- | --------------------- | ------ |
| `options` | 包含 key、label、visible、disabled、reorderable | `TableColumnOption[]` | 必填   |

### 事件

| 事件      | 参数                            | 说明           |
| --------- | ------------------------------- | -------------- |
| `change`  | `key: string, visible: boolean` | 更新列显隐     |
| `reorder` | `keys: string[]`                | 更新列顺序     |
| `reset`   | 无                              | 恢复默认列设置 |

列设置组件不提供自定义插槽，和同一个表格的数据及列定义联动。

## CSS 类名

| 选择器                                                                                    | 位置                                                       |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `.z-table`                                                                                | 表格根容器，合并传入的 `class`                             |
| `.z-table--small`、`.z-table--default`、`.z-table--large`                                 | 根容器的实际尺寸                                           |
| `.z-table.is-bordered`、`.z-table.is-striped`                                             | 开启底色分格、斑马纹的根容器                               |
| `.z-table.is-loading`、`.z-table.is-empty`                                                | 加载中的表格、加载结束且没有数据的表格                     |
| `.z-table__table`、`.z-table__header`、`.z-table__body`                                   | 原生 `table`、表头 `thead`、表体 `tbody`                   |
| `.z-table__body.is-expandable`                                                            | 提供 `expanded` 插槽时的表体                               |
| `.z-table__header-cell`                                                                   | 表头单元格 `th`                                            |
| `.z-table__header-cell.is-sortable`、`.z-table__header-cell.is-sorted`                    | 可排序的表头、当前排序列的表头                             |
| `.z-table__sort`、`.z-table__resize-handle`                                               | 排序按钮、列宽调节手柄                                     |
| `.z-table__resize-guide`                                                                  | 拖动列宽时显示的参考线                                     |
| `.z-table__ruler`、`.z-table__ruler-cell`、`.z-table__ruler-value`                        | 底部标尺、刻度所在单元格和宽度读数                         |
| `.z-table__row`、`.z-table__row.is-selected`                                              | 数据行 `tr`、已选中的数据行。保留 `row-class-name`         |
| `.z-table__cell`、`.z-table__cell-content`                                                | 数据单元格 `td` 和内容容器。`cell-class-name` 加到 `td` 上 |
| `.z-table__expanded-row`、`.z-table__expanded-content`                                    | 展开行及其内容容器                                         |
| `.z-table__footer`、`.z-table__footer-cell`                                               | 合计区 `tfoot`、合计单元格                                 |
| `.z-table__empty`、`.z-table__loading`                                                    | 无数据时的占位区、加载遮罩。加载期间隐藏空状态内容         |
| `.z-table__tooltip`                                                                       | 单元格溢出提示的内容容器                                   |
| `.z-table-column-settings`、`.z-table-column-settings.is-open`                            | 列设置根容器及其展开状态                                   |
| `.z-table-column-settings__trigger`                                                       | 列设置按钮                                                 |
| `.z-table-column-settings__resize`                                                        | 调整列宽入口                                               |
| `.z-table-column-settings__panel`、`.z-table-column-settings__panel.is-dragging`          | 列设置面板及其拖动状态。面板默认挂载到 `body`              |
| `.z-table-column-settings__header`、`.z-table-column-settings__list`                      | 面板标题栏、列选项列表                                     |
| `.z-table-column-settings__item`                                                          | 单个列选项                                                 |
| `.z-table-column-settings__item.is-checked`、`.z-table-column-settings__item.is-disabled` | 当前显示的列、禁止切换显隐的列                             |
| `.z-table-column-settings__handle`、`.z-table-column-settings__reset`                     | 列排序手柄、重置按钮                                       |
