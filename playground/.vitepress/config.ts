import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/postcss'
import { defineConfig, postcssIsolateStyles } from 'vitepress'
import CodexProxyUI from '../../src/vite'

export default defineConfig({
  title: 'Codex Proxy UI',
  description: '为插件与管理工具构建一致的界面',
  lang: 'zh-CN',
  cleanUrls: true,
  markdown: {
    codeCopyButtonTitle: '复制代码',
    config(md) {
      // 保留 VitePress 的复制行为，用无障碍名称代替浏览器原生提示。
      const fence = md.renderer.rules.fence!
      md.renderer.rules.fence = (...args) => fence(...args).replace('<button title="复制代码"', '<button aria-label="复制代码"')
    },
  },
  // 图标与导航复用同一 SVG，内联后不受部署子路径和 404 页面地址影响。
  head: [
    [
      'link',
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: `data:image/svg+xml;base64,${readFileSync(new URL('../public/logo.svg', import.meta.url), 'base64')}`,
      },
    ],
  ],
  themeConfig: {
    siteTitle: 'Codex Proxy',
    logo: { src: '/logo.svg', alt: '' },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/zyycn/codex-proxy-ui', ariaLabel: 'UI 源码仓库' },
    ],
    nav: [
      { text: '首页', link: '/' },
      { text: '指南', link: '/guide/installation', activeMatch: '/guide/' },
      { text: '组件', link: '/components/', activeMatch: '/components/' },
      { text: '主题编辑器', link: '/theme-editor/' },
      { text: '主仓库', link: 'https://github.com/zyycn/codex-proxy-rs', noIcon: true },
    ],
    sidebar: {
      '/components/': [
        {
          text: '快速开始',
          collapsed: false,
          items: [
            { text: '组件总览', link: '/components/' },
          ],
        },
        {
          text: '基础组件',
          collapsed: false,
          items: [
            {
              text: 'Button 按钮',
              link: '/components/button',
              items: [
                { text: '基础用法', link: '/components/button#basic' },
                { text: 'IconButton 图标按钮', link: '/components/button#icon-button' },
                { text: 'ButtonGroup 按钮组', link: '/components/button#button-group' },
              ],
            },
            { text: 'MotionIcon 动效图标', link: '/components/motion-icon' },
            { text: 'Link 链接', link: '/components/link' },
            { text: 'Text 文本', link: '/components/text' },
            { text: 'Scrollbar 滚动容器', link: '/components/scrollbar' },
            { text: 'Layout 布局', link: '/components/layout' },
            { text: 'Container 布局容器', link: '/components/container' },
            { text: 'Splitter 分隔面板', link: '/components/splitter' },
            { text: 'Space 间距', link: '/components/space' },
          ],
        },
        {
          text: '配置组件',
          collapsed: false,
          items: [
            { text: 'ConfigProvider 全局配置', link: '/components/config-provider' },
          ],
        },
        {
          text: '表单组件',
          collapsed: false,
          items: [
            {
              text: 'Autocomplete 自动补全',
              link: '/components/autocomplete',
              items: [
                { text: '基础用法', link: '/components/autocomplete#basic' },
                { text: '异步建议', link: '/components/autocomplete#remote' },
              ],
            },
            {
              text: 'Cascader 级联选择器',
              link: '/components/cascader',
              items: [
                { text: '基础用法', link: '/components/cascader#basic' },
                { text: 'CascaderPanel 级联面板', link: '/components/cascader#cascader-panel' },
              ],
            },
            {
              text: 'Checkbox 复选框',
              link: '/components/checkbox',
              items: [
                { text: '基础用法', link: '/components/checkbox#basic' },
                { text: 'CheckboxGroup 复选框组', link: '/components/checkbox#checkbox-group' },
              ],
            },
            { text: 'ColorPicker 颜色选择', link: '/components/color-picker' },
            { text: 'DatePicker 日期选择器', link: '/components/date-picker' },
            { text: 'Form 表单', link: '/components/form' },
            { text: 'IconPicker 图标选择器', link: '/components/icon-picker' },
            { text: 'Input 输入框', link: '/components/input' },
            { text: 'InputNumber 数字输入', link: '/components/input-number' },
            { text: 'InputTag 标签输入', link: '/components/input-tag' },
            { text: 'Textarea 文本域', link: '/components/textarea' },
            {
              text: 'Radio 单选框',
              link: '/components/radio',
              items: [
                { text: '基础用法', link: '/components/radio#basic' },
                { text: 'RadioGroup 单选框组', link: '/components/radio#radio-group' },
              ],
            },
            { text: 'Select 选择器', link: '/components/select' },
            { text: 'Slider 滑块', link: '/components/slider' },
            { text: 'Switch 开关', link: '/components/switch' },
            { text: 'TimePicker 时间选择器', link: '/components/time-picker' },
            { text: 'TreeSelect 树形选择', link: '/components/tree-select' },
            { text: 'Upload 上传', link: '/components/upload' },
          ],
        },
        {
          text: '数据展示',
          collapsed: false,
          items: [
            { text: 'Avatar 头像', link: '/components/avatar' },
            { text: 'Badge 徽标', link: '/components/badge' },
            { text: 'Card 卡片', link: '/components/card' },
            { text: 'Collapse 折叠面板', link: '/components/collapse' },
            { text: 'Descriptions 描述列表', link: '/components/descriptions' },
            { text: 'Empty 空状态', link: '/components/empty' },
            { text: 'Image 图片', link: '/components/image' },
            { text: 'ImageViewer 图片查看器', link: '/components/image-viewer' },
            { text: 'Markdown 内容', link: '/components/markdown' },
            { text: 'Pagination 分页', link: '/components/pagination' },
            { text: 'Progress 进度条', link: '/components/progress' },
            { text: 'Skeleton 骨架屏', link: '/components/skeleton' },
            {
              text: 'Table 表格',
              link: '/components/table',
              items: [
                { text: '基础用法', link: '/components/table#basic' },
                { text: '跨页选择与合计', link: '/components/table#selection' },
                { text: '列设置', link: '/components/table#columns' },
              ],
            },
            { text: 'Tag 标签', link: '/components/tag' },
            { text: 'Timeline 时间线', link: '/components/timeline' },
            { text: 'Tour 漫游式引导', link: '/components/tour' },
            { text: 'Tree 树形控件', link: '/components/tree' },
            { text: 'Segmented 分段选择', link: '/components/segmented' },
          ],
        },
        {
          text: '导航',
          collapsed: false,
          items: [
            {
              text: 'Anchor 锚点',
              link: '/components/anchor',
              items: [
                { text: '基础用法', link: '/components/anchor#basic' },
                { text: '横向导航', link: '/components/anchor#horizontal' },
              ],
            },
            {
              text: 'Backtop 回到顶部',
              link: '/components/backtop',
              items: [
                { text: '基础用法', link: '/components/backtop#basic' },
                { text: '自定义内容', link: '/components/backtop#custom' },
              ],
            },
            { text: 'Dropdown 下拉菜单', link: '/components/dropdown' },
            { text: 'MenuItem 菜单项', link: '/components/menu-item' },
            {
              text: 'Menu 导航菜单',
              link: '/components/menu',
              items: [
                { text: '基础用法', link: '/components/menu#basic' },
                { text: '分组与收起', link: '/components/menu#collapse' },
                { text: '横向导航与分组', link: '/components/menu#horizontal' },
              ],
            },
            { text: 'PageHeader 页头', link: '/components/page-header' },
            { text: 'Steps 步骤条', link: '/components/steps' },
            { text: 'Tabs 标签页', link: '/components/tabs' },
          ],
        },
        {
          text: '反馈组件',
          collapsed: false,
          items: [
            { text: 'Alert 提示', link: '/components/alert' },
            { text: 'Dialog 弹窗', link: '/components/dialog' },
            { text: 'Drawer 抽屉', link: '/components/drawer' },
            { text: 'Loading 加载', link: '/components/loading' },
            { text: 'Message 消息提示', link: '/components/message' },
            { text: 'ConfirmDialog 确认弹窗', link: '/components/confirm-dialog' },
            { text: 'Notification 通知', link: '/components/notification' },
            { text: 'Popconfirm 气泡确认', link: '/components/popconfirm' },
            { text: 'Popover 气泡', link: '/components/popover' },
            { text: 'Tooltip 文字提示', link: '/components/tooltip' },
          ],
        },
        {
          text: '其他',
          collapsed: false,
          items: [
            { text: 'Divider 分割线', link: '/components/divider' },
            { text: 'Watermark 水印', link: '/components/watermark' },
          ],
        },
      ],
      '/guide/': [
        {
          text: '基础',
          items: [
            { text: '快速开始', link: '/guide/installation' },
            { text: '主题定制', link: '/guide/theme' },
            { text: '国际化', link: '/guide/i18n' },
          ],
        },
        {
          text: '开发',
          items: [
            { text: 'API 参考', link: '/guide/api' },
            { text: '组件开发规范', link: '/guide/conventions' },
            { text: '源码联调', link: '/guide/development' },
          ],
        },
      ],
    },
    outline: {
      label: '本页内容',
      level: [2, 3],
    },
    docFooter: { prev: '上一页', next: '下一页' },
    sidebarMenuLabel: '目录',
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色',
    darkModeSwitchTitle: '切换到深色',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详细内容',
            resetButtonTitle: '清空搜索',
            backButtonTitle: '返回',
            noResultsText: '没有找到相关内容',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
  },
  vite: {
    resolve: {
      alias: [
        {
        // 只替换默认 Layout 的相对引用，包装组件仍可导入原始侧栏。
          find: /^\.\/components\/VPSidebar\.vue$/u,
          replacement: fileURLToPath(new URL('./theme/DocsSidebar.vue', import.meta.url)),
        },
        {
          find: '#vitepress-sidebar',
          replacement: fileURLToPath(import.meta.resolve('vitepress/dist/client/theme-default/components/VPSidebar.vue')),
        },
      ],
    },
    // VitePress 稳定版与库构建使用不同主版本的 Vite，使用官方 PostCSS 集成避免耦合插件类型。
    css: {
      postcss: {
        plugins: [
          tailwindcss(),
          postcssIsolateStyles({
            includeFiles: [/vitepress\/dist\/client\/theme-default\/styles\/(?:base|components\/vp-doc)\.css/u],
            // 浮层被 Teleport 到 body，仍需避开文档基线，而不是给示例组件加覆盖样式。
            prefix: ':not(:where(.vp-raw, .vp-raw *, [data-z-overlay], [data-z-overlay] *, [role="presentation"], [role="presentation"] *, [role="status"], [role="status"] *, [role="alert"], [role="alert"] *))',
          }),
        ],
      },
    },
    server: {
      watch: {
        ignored: ['**/.vitepress/dist/**'],
      },
    },
    plugins: [
      CodexProxyUI({
        source: new URL('../../', import.meta.url),
      }),
      {
        name: 'docs:accessible-control-labels',
        enforce: 'pre',
        transform(code, id) {
          // 默认主题用 title 标记开关、目录和搜索操作。仅替换这三处模板，保留业务组件的标题属性。
          if (/\/vitepress\/dist\/client\/theme-default\/components\/(?:VPSwitchAppearance|VPDocOutlineItem|VPLocalSearchBox)\.vue$/u.test(id))
            return code.replaceAll(':title=', ':aria-label=')
        },
      },
    ],
  },
})
