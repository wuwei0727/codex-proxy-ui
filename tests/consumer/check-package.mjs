import assert from 'node:assert/strict'
import { readdirSync, statSync } from 'node:fs'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { build, normalizePath } from 'vite'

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
    }
  }
}

async function checkTools() {
  assert.equal(typeof (await loadEntry('@codex-proxy/ui/theme', 'theme/index')).createTheme, 'function')
  assert.ok((await loadEntry('@codex-proxy/ui/locale', 'locale/index')).zhHans)
  assert.equal(typeof (await loadEntry('@codex-proxy/ui/vite', 'vite')).default, 'function')
  const styles = new URL(import.meta.resolve('@codex-proxy/ui/styles.css'))
  assert.equal(styles.href, new URL('styles.css', dist).href)
  assert.ok(statSync(styles).size > 0)
}

async function checkButtonBundle(source) {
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
          ? `export { ZButton } from '${source}'`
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
  assert.deepEqual(entry?.exports, ['ZButton'], source)
  assert.ok(modules.includes('button/Button.vue.js'), source)
  // 按钮可读取表单和全局配置的注入上下文，无需加载提供方的组件实现。
  assert.deepEqual(modules.filter(id => !id.startsWith('button/') && !id.endsWith('/context.js')), [])
}

async function main() {
  await checkTools()
  await checkButtonBundle('@codex-proxy/ui/button')
  await checkButtonBundle('@codex-proxy/ui')
  await checkComponents()
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
