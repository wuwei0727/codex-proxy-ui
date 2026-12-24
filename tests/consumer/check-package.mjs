import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { readdirSync, statSync } from 'node:fs'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { build, normalizePath } from 'vite'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

const dist = new URL('../../dist/', import.meta.url)
const components = new URL('../../src/components/', import.meta.url)

// 从消费方按包名解析，防止源文件或别名掩盖发布包缺少入口的问题。
async function loadEntry(specifier, entry) {
  const options = { moduleResolution: ts.ModuleResolutionKind.Bundler }
  const { resolvedModule } = ts.resolveModuleName(specifier, import.meta.filename, options, ts.sys)
  assert.equal(resolvedModule?.resolvedFileName, normalizePath(fileURLToPath(new URL(`types/${entry}.d.ts`, dist))), specifier)
  assert.equal(import.meta.resolve(specifier), new URL(`${entry}.js`, dist).href)
  return import(specifier)
}

async function checkComponents() {
  const root = await loadEntry('@codex-proxy/ui', 'index')
  const { UIResolver } = await loadEntry('@codex-proxy/ui/vite', 'vite')
  const resolve = UIResolver()
  const custom = UIResolver({ prefix: 'acme-ui' })
  const plain = UIResolver({ prefix: '' })
  assert.throws(() => UIResolver({ prefix: '1bad' }), /组件前缀/)
  for (const tag of [
    'ZEmpty',
    'AcmeUi',
    'AcmeUiMessage',
    'AcmeUiNotification',
    'AcmeUiLoading',
    'AcmeUiTourFooter',
    'AcmeUiUnknown',
  ])
    assert.equal(custom(tag), undefined, tag)

  for (const { name } of readdirSync(components, { withFileTypes: true }).filter(entry => entry.isDirectory())) {
    const module = await loadEntry(`@codex-proxy/ui/${name}`, `components/${name}/index`)
    const main = name === 'loading'
      ? 'vLoading'
      : `Z${name.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('')}`
    assert.ok(module[main], main)
    for (const [key, value] of Object.entries(module)) {
      if (name === 'theme-editor')
        assert.ok(!(key in root), key)
      else
        assert.equal(root[key], value, key)
      if (/^Z[A-Z]/.test(key) && !['message', 'notification'].includes(name)) {
        const component = key.slice(1)
        const target = { name: component, from: `@codex-proxy/ui/${name}` }
        assert.equal(module[component], value, key)
        assert.deepEqual(resolve(key), target)
        assert.deepEqual(custom(`AcmeUi${component}`), target)
        assert.deepEqual(plain(component), target)
      }
    }
  }
}

async function checkServerRendering() {
  const { ZAnchor, ZAnchorLink, ZAutocomplete, ZBacktop, ZUpload } = await import('@codex-proxy/ui')
  const { ZMenu, ZMenuItem, ZSubMenu } = await import('@codex-proxy/ui/menu')
  const app = createSSRApp(() => h('main', [
    h(ZMenu, {}, () => h(ZSubMenu, { index: 'settings' }, {
      title: () => '设置',
      default: () => h(ZMenuItem, { index: 'city' }, () => '城市'),
    })),
    h(ZAnchor, { container: '#content' }, () => h(ZAnchorLink, { href: '#city', title: '城市' })),
    h(ZAutocomplete, { modelValue: '南京' }),
    h(ZBacktop, { target: '#content' }),
    h(ZUpload, {
      listType: 'picture',
      fileList: [
        {
          name: 'local.png',
          raw: new File([], 'local.png'),
        },
        { name: 'remote.png', url: '/remote.png' },
      ],
    }),
  ]))
  const html = await renderToString(app)
  assert.match(html, /href="#city"/)
  assert.match(html, /value="南京"/)
  assert.doesNotMatch(html, /z-backtop/)
  assert.doesNotMatch(html, /blob:/)
  assert.match(html, /src="\/remote.png"/)
  assert.match(html, /z-menu--vertical/)
  assert.match(html, /z-sub-menu__title/)
  assert.match(html, /z-menu__item/)
}

async function checkTools() {
  assert.equal(typeof (await loadEntry('@codex-proxy/ui/theme', 'theme/index')).createTheme, 'function')
  assert.ok((await loadEntry('@codex-proxy/ui/locale', 'locale/index')).zhHans)
  assert.equal(typeof (await loadEntry('@codex-proxy/ui/vite', 'vite')).default, 'function')
  const styles = new URL(import.meta.resolve('@codex-proxy/ui/styles.css'))
  assert.equal(styles.href, new URL('styles.css', dist).href)
  assert.ok(statSync(styles).size > 0)
}

async function checkThemePrefix() {
  const { default: ui } = await import('@codex-proxy/ui/vite')
  const { output } = await build({
    root: fileURLToPath(new URL('../../', import.meta.url)),
    configFile: false,
    logLevel: 'silent',
    plugins: [
      ui({ themePrefix: 'acme' }),
    ],
    build: {
      write: false,
      rolldownOptions: {
        input: fileURLToPath(import.meta.resolve('@codex-proxy/ui/styles.css')),
      },
    },
  })
  // 工具类选择器保留原名，声明中的变量引用应跟随消费方配置。
  const css = output.find(file => file.type === 'asset' && file.fileName.endsWith('.css'))?.source
  assert.ok(css?.includes('var(--acme-scrollbar-thumb-hover-bg)'))
  assert.ok(!css.includes('var(--z-scrollbar-thumb-hover-bg)'))
  assert.ok(css.includes('.z-scrollbar'))
  assert.ok(css.includes('.z-text{'))
  assert.ok(css.includes('var(--acme-button-primary-bg)'))
  assert.ok(!css.includes('var(--z-button-primary-bg)'))
}

async function checkClassPrefix() {
  const { default: ui } = await import('@codex-proxy/ui/vite')
  for (const classPrefix of [
    '',
    '2ui',
    'Ui',
    'ui-',
    'my--ui',
    'ui_test',
  ])
    assert.throws(() => ui({ classPrefix }), /组件类名前缀/)

  const input = 'virtual:class-consumer'
  const pageStyles = 'virtual:page.css'
  const { output } = await build({
    root: fileURLToPath(new URL('../../', import.meta.url)),
    configFile: false,
    logLevel: 'silent',
    plugins: [
      ui({ classPrefix: 'desk-ui' }),
      {
        name: 'class-consumer',
        resolveId: id => id === input || id === pageStyles
          ? id
          : undefined,
        load(id) {
          if (id === input)
            return `import '@codex-proxy/ui/styles.css'; import '${pageStyles}'; export { ZText } from '@codex-proxy/ui/text'`
          if (id === pageStyles)
            return '.z-dialog__title { opacity: 0.9 }'
        },
      },
    ],
    build: {
      write: false,
      rolldownOptions: {
        input,
        preserveEntrySignatures: 'strict',
        external: ['vue'],
        output: {
          paths: {
            vue: import.meta.resolve('vue'),
          },
        },
      },
    },
  })
  // 直接渲染构建后的组件，避免只检查 Vite 配置而漏掉 DOM 与样式不一致的问题。
  const entry = output.find(file => file.type === 'chunk' && file.isEntry)
  const { ZText } = await import(`data:text/javascript;base64,${Buffer.from(entry.code).toString('base64')}`)
  const html = await renderToString(createSSRApp(() => h(ZText, { type: 'primary', truncated: true })))
  assert.match(html, /class="desk-ui-text desk-ui-text--primary is-truncated"/)

  const css = output.find(file => file.type === 'asset' && file.fileName.endsWith('.css'))?.source
  for (const selector of [
    'desk-ui-anchor__link',
    'desk-ui-autocomplete__item',
    'desk-ui-backtop',
    'desk-ui-menu__item',
    'desk-ui-sub-menu__title',
    'desk-ui-menu-item-group__title',
    'desk-ui-row',
    'desk-ui-col--md',
    'desk-ui-container',
    'desk-ui-splitter__handle',
    'desk-ui-cascader-panel__menu',
    'desk-ui-text--primary',
    'desk-ui-dialog__title',
    'desk-ui-loading',
    'desk-ui-message',
    'desk-ui-notification',
    'desk-ui-scrollbar--custom',
    'z-scrollbar',
    'z-20',
  ])
    assert.ok(css.includes(`.${selector}{`) || css.includes(`.${selector}:`), selector)
  assert.ok(!css.includes('.z-text{'))
  assert.ok(css.includes('var(--z-button-primary-bg)'))
  assert.ok(css.includes('.z-dialog__title{opacity:'))
}

async function checkButtonBundle(source, name = 'ZButton') {
  const input = 'virtual:button-consumer'
  const { output } = await build({
    root: fileURLToPath(new URL('../../', import.meta.url)),
    configFile: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'button-consumer',
        resolveId: id => id === input
          ? input
          : undefined,
        load: id => id === input
          ? `export { ${name} } from '${source}'`
          : undefined,
      },
    ],
    build: {
      write: false,
      rolldownOptions: { input, preserveEntrySignatures: 'strict' },
    },
  })
  const prefix = normalizePath(fileURLToPath(new URL('components/', dist)))
  const modules = output.flatMap(chunk => chunk.type === 'chunk'
    ? chunk.moduleIds
    : [])
    .map(normalizePath)
    .filter(id => id.startsWith(prefix))
    .map(id => id.slice(prefix.length))
  const entry = output.find(chunk => chunk.type === 'chunk' && chunk.isEntry)
  assert.deepEqual(entry?.exports, [name], source)
  assert.ok(modules.includes('button/Button.vue.js'), source)
  // 按钮可读取表单和全局配置的注入上下文，无需加载提供方的组件实现。
  assert.deepEqual(modules.filter(id => !id.startsWith('button/') && !id.endsWith('/context.js')), [])
}

function checkTemplateRefs() {
  const compiler = fileURLToPath(import.meta.resolve('vue-tsc/bin/vue-tsc.js'))
  const config = fileURLToPath(new URL('./tsconfig.vue.json', import.meta.url))
  execFileSync(process.execPath, [compiler, '-p', config], { stdio: 'inherit' })
}

async function main() {
  checkTemplateRefs()
  await checkTools()
  await checkThemePrefix()
  await checkClassPrefix()
  await checkButtonBundle('@codex-proxy/ui/button')
  await checkButtonBundle('@codex-proxy/ui')
  await checkButtonBundle('@codex-proxy/ui/button', 'Button')
  await checkComponents()
  await checkServerRendering()
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
