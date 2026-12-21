# 组件架构与目录

实现文件与库内引用使用不带前缀的实体名。`@codex-proxy/ui/button` 同时导出 `button/Button.vue` 的原名 `Button` 和别名 `ZButton`。应用可以[自行指定模板标签前缀](../playground/guide/installation.md#component-prefix)，示例采用默认的 PascalCase 标签 `ZButton`

## 目录归属

```text
src/
├── index.ts                       # 公开根入口
├── components/
│   ├── button/
│   │   ├── Button.vue             # 主组件
│   │   ├── index.ts               # 公开导出
│   │   ├── types.ts               # 公开类型
│   │   ├── context.ts             # 按钮组注入合同
│   │   ├── components/ButtonGroup.vue
│   │   ├── styles/button.css
│   │   └── __tests__/
│   ├── table/
│   │   ├── Table.vue
│   │   ├── index.ts
│   │   ├── types.ts
│   │   ├── components/TableColumnSettings.vue
│   │   ├── composables/           # 选择、调宽、列偏好、溢出提示与动画
│   │   ├── styles/                # table.css 和 table.ts
│   │   ├── utils/                 # 列定义解析、动画工具
│   │   └── __tests__/
│   ├── link/                      # Link.vue、index.ts、types.ts 和测试
│   ├── config-provider/           # 全局配置与注入合同
│   ├── form/                      # Form、FormItem 与字段上下文
│   ├── pagination/                # 独立分页合同
│   ├── menu/                      # 横向及纵向导航、子菜单、菜单项和分组
│   ├── theme-editor/              # 独立按需入口，编辑字段、草稿与预览画板
│   ├── loading/                   # 加载指令、值类型与蒙层生命周期
│   ├── message/                   # 命令式服务与轻量消息
│   └── notification/              # 命令式服务、内部列表与通知生命周期
├── shared/
│   ├── components/                # 内部共享组件
│   ├── composables/               # 共享响应式逻辑
│   ├── styles/                    # 共享样式定义
│   ├── utils/                     # 纯函数和 DOM 工具
│   └── types.ts                   # 公共类型
├── theme/                         # 主题算法与运行时
├── locale/                        # 语言包、全局配置与组件文案
├── styles/                        # 全局基线、令牌、Tailwind 入口
├── build/                         # 组件入口映射、类名与主题变量前缀转换
└── vite.ts                        # Vite 接入与源码联调

playground/
├── components/                    # 按实体组织的 API 文档
├── examples/                      # 对应交互示例
├── theme-editor/                  # 在线编辑、示例预览与代码导出
├── guide/                         # 接入、主题与联调
└── .vitepress/                    # 文档站点配置和主题
```

`index.ts` 只组织公开导出。关联组件由同一实体入口提供，例如 FormItem 属于 form，TableColumnSettings 属于 table，CheckboxGroup 属于 checkbox。分页有自己的入口

新增公开 API 时遵循[组件规范](../playground/guide/conventions.md)，在对应组件页说明参数和用法。目录与依赖在 `tests/architecture.test.ts` 检查，声明文件、子路径和按需打包在构建后通过 `tests/consumer/` 验证

`@codex-proxy/ui/theme-editor` 独立导出 `ZThemeEditor` 与草稿类型和创建函数。编辑器跟随 `ZConfigProvider` 选择语言，字段文案放在 `src/locale/theme-editor/`，随编辑器加载。应用通过插槽提供预览内容和保存或导出操作，组件库无需访问应用的路由、网络或持久化状态

浏览器入口不依赖 `build/` 或 Node API，Vite 适配器由独立的 `/vite` 入口提供。组件、主题与语言包的导入路径见[API 参考](../playground/guide/api.md)

```ts
// button/index.ts
export { default as Button, default as ZButton } from './Button.vue'
// notification/index.ts
export { notification as ZNotification } from './service'
```

新增公开组件时，在所属 `index.ts` 中按文件名写 `export { default as Button } from './Button.vue'`，运行 `pnpm generate:components` 补齐静态别名。新增、移动或移除公开组件后，用同一命令同步 `src/build/component-entries.ts`，将结果随入口一起提交。脚本只读取各入口明确导出的 Vue 文件，关联组件和主组件共用导入路径

`UIResolver` 依据这份映射将模板名转换成组件原名和子路径，应用更换前缀时无需重新生成库入口。只有 `/vite` 使用映射，浏览器按需导入组件。服务、指令和工具函数沿用各自的静态导出名

组件、指令和命令式服务共用 `src/shared/composables/useNamespace.ts` 生成公开 CSS 类名。Vite 插件通过 [`classPrefix`](../playground/guide/installation.md#class-prefix) 同步设置组件类名和库内 CSS 选择器的前缀，默认为 `z`。模板解析和主题变量前缀各自独立。类名与实际节点的约定见[组件开发规范](../playground/guide/conventions.md#组件类名)，使用示例见[覆盖组件样式](../playground/guide/installation.md#component-styles)

主组件使用 PascalCase 文件名，直接放在小写连字符命名的组件目录下。辅助目录按需创建，不建空目录或转发层

| 文件或目录 | 职责 |
| --- | --- |
| `index.ts` | 只导出对外可用的组件、函数和类型 |
| `types.ts` | Props、Emits、Slots、Instance 等公开类型 |
| `context.ts` | 由该组件提供的注入键与内部上下文 |
| `Xxx.vue` | 主组件模板与逻辑组装 |
| `components/` | 同一模块的子组件，公开子组件由所属入口导出 |
| `composables/` | 响应式状态、生命周期和交互逻辑，文件名使用 `useXxx.ts` |
| `utils/` | 纯计算和 DOM 工具 |
| `styles/` | 样式映射、样式计算和独立 CSS |
| `__tests__/` | 单元测试与浏览器测试 |

`ZConfigProvider` 负责全局配置。表格读取最近一层的表格配置，按钮组则通过 `button/context.ts` 给内部按钮提供尺寸和类型。跨组件复用的通用实现放在 `shared/`，库内引用其他组件的主实现、类型或上下文，避免跨目录访问私有子组件、工具、样式及组合式函数

`pnpm test` 包含[目录和静态依赖检查](../tests/architecture.test.ts)，也可单独运行 `pnpm exec vitest run tests/architecture.test.ts`

组件属性、事件、插槽和实例以实际声明为准。独立合同放在 types.ts 并由组件使用，简单合同从 SFC 派生，避免维护第二份属性定义。跨组件尺寸使用 ComponentSize；表格列宽预设属于列合同

表单拥有字段上下文，通知服务拥有通知状态与计时器。消费方通过公开入口导入，库内避免引用根入口形成循环依赖

DOM 指令由对应实体拥有，例如 loading/ 的 directive.ts 与 types.ts。入口导出 `vLoading`，供 `<script setup>` 局部使用或注册为全局 `v-loading`；应用只负责注册，蒙层和 DOM 状态的清理由组件库负责

文档站通过 VitePress 默认主题的插槽和样式扩展组织导航与阅读布局。`DemoExample` 按功能展示独立示例，展开可查看对应 Vue 文件的源码；`DemoPlayground` 提供预览布局；文档排版避开 `vp-raw` 示例区域，组件示例使用库内真实实现

`DocsSidebar` 在 VitePress 原侧栏外组合 `ZScrollbar`，菜单和移动端控制仍由默认主题持有。页面滚动条使用 `ZScrollbar` 的文档目标模式，保持原生页面滚动源

## 合同与职责

- 属性使用 camelCase，模板使用 kebab-case；事件声明遵循 Vue 的 camelCase，模板监听使用 kebab-case
- 值使用默认或具名 v-model；用户事件表达意图，程序更新不伪造用户操作
- label 表示可见文本，隐藏名称使用 aria-label，可访问名称不自动生成 title 提示；原生属性传给实际控件，class/style 放在文档约定的根节点
- 按钮通过 `type` 设置语义，`plain`、`text`、`link` 选择外观，`native-type` 设置原生行为
- 表单执行调用方规则；数据请求、业务草稿和保存生命周期由应用拥有
- 表格不排序业务数据，分页不请求数据，远程选择器只通知查询词，通知容器不公开可变消息列表
