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
  head: [['link', {
    rel: 'icon',
    type: 'image/svg+xml',
    href: `data:image/svg+xml;base64,${readFileSync(new URL('../public/logo.svg', import.meta.url), 'base64')}`,
  }]],
  themeConfig: {
    siteTitle: 'Codex Proxy',
    logo: { src: '/logo.svg', alt: '' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/zyycn/codex-proxy-ui', ariaLabel: 'UI 源码仓库' }],
    nav: [
      { text: '首页', link: '/' },
      { text: '指南', link: '/guide/installation', activeMatch: '/guide/(?!theme)' },
      { text: '组件', link: '/components/', activeMatch: '/components/' },
      { text: '主题', link: '/guide/theme' },
      { text: '主仓库', link: 'https://github.com/zyycn/codex-proxy-rs', noIcon: true },
    ],
    sidebar: {
      '/components/': [
        { text: '组件总览', link: '/components/' },
        { text: '基础', collapsed: false, items: [
          { text: 'Button 按钮', link: '/components/button' },
          { text: 'Tag 标签', link: '/components/tag' },
          { text: 'MotionIcon 动效图标', link: '/components/motion-icon' },
        ] },
        { text: '布局与导航', collapsed: false, items: [
          { text: 'Card 卡片', link: '/components/card' },
          { text: 'PageHeader 页头', link: '/components/page-header' },
          { text: 'Sidebar 侧边栏', link: '/components/sidebar' },
          { text: 'Segmented 分段选择', link: '/components/segmented' },
          { text: 'MenuItem 菜单项', link: '/components/menu-item' },
          { text: 'Scrollbar 滚动容器', link: '/components/scrollbar' },
        ] },
        { text: '表单', collapsed: false, items: [
          { text: 'Form 表单', link: '/components/form' },
          { text: 'Input 输入框', link: '/components/input' },
          { text: 'InputTag 标签输入', link: '/components/input-tag' },
          { text: 'InputNumber 数字输入', link: '/components/input-number' },
          { text: 'Textarea 文本域', link: '/components/textarea' },
          { text: 'Select 选择器', link: '/components/select' },
          { text: 'IconPicker 图标选择器', link: '/components/icon-picker' },
          { text: 'DatePicker 日期选择器', link: '/components/date-picker' },
          { text: 'Checkbox 复选框', link: '/components/checkbox' },
          { text: 'Radio 单选框', link: '/components/radio' },
          { text: 'Switch 开关', link: '/components/switch' },
          { text: 'ColorPicker 颜色选择', link: '/components/color-picker' },
          { text: 'Slider 滑块', link: '/components/slider' },
        ] },
        { text: '数据展示', collapsed: false, items: [
          { text: 'Avatar 头像', link: '/components/avatar' },
          { text: 'Badge 徽标', link: '/components/badge' },
          { text: 'Progress 进度条', link: '/components/progress' },
          { text: 'Table 表格', link: '/components/table', items: [

            { text: '列设置', link: '/components/table#columns' },
          ] },
          { text: 'Pagination 分页', link: '/components/pagination' },
          { text: 'Markdown 内容', link: '/components/markdown' },
        ] },
        { text: '反馈与浮层', collapsed: false, items: [
          { text: 'Alert 提示', link: '/components/alert' },
          { text: 'Dialog 弹窗', link: '/components/dialog' },
          { text: 'ConfirmDialog 确认弹窗', link: '/components/confirm-dialog' },
          { text: 'Popover 气泡', link: '/components/popover' },
          { text: 'Notification 消息提示', link: '/components/notification' },
          { text: 'Loading 加载', link: '/components/loading' },
          { text: 'Empty 空状态', link: '/components/empty' },
          { text: 'Skeleton 骨架屏', link: '/components/skeleton' },
        ] },
      ],
      '/guide/': [
        { text: '基础', items: [
          { text: '快速开始', link: '/guide/installation' },
          { text: '主题定制', link: '/guide/theme' },
          { text: '国际化', link: '/guide/i18n' },
        ] },
        { text: '开发', items: [
          { text: 'API 参考', link: '/guide/api' },
          { text: '源码联调', link: '/guide/development' },
        ] },
      ],
    },
    outline: { label: '本页内容', level: [2, 3] },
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
      alias: [{
        // 只替换默认 Layout 的相对引用，包装组件仍可导入原始侧栏。
        find: /^\.\/components\/VPSidebar\.vue$/u,
        replacement: fileURLToPath(new URL('./theme/DocsSidebar.vue', import.meta.url)),
      }, {
        find: '#vitepress-sidebar',
        replacement: fileURLToPath(import.meta.resolve('vitepress/dist/client/theme-default/components/VPSidebar.vue')),
      }],
    },
    // VitePress 稳定版与库构建使用不同主版本的 Vite，使用官方 PostCSS 集成避免耦合插件类型。
    css: { postcss: { plugins: [
      tailwindcss(),
      postcssIsolateStyles({
        includeFiles: [/vitepress\/dist\/client\/theme-default\/styles\/(?:base|components\/vp-doc)\.css/u],
        // 浮层被 Teleport 到 body，仍需避开文档基线，而不是给示例组件加覆盖样式。
        prefix: ':not(:where(.vp-raw, .vp-raw *, [data-z-overlay], [data-z-overlay] *, [role="presentation"], [role="presentation"] *, [role="status"], [role="status"] *, [role="alert"], [role="alert"] *))',
      }),
    ] } },
    server: { watch: { ignored: ['**/.vitepress/dist/**'] } },
    plugins: [CodexProxyUI({ source: new URL('../../', import.meta.url) })],
  },
})
