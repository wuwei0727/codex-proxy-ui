import { globSync, readdirSync, readFileSync } from 'node:fs'
import { basename, posix } from 'node:path'
import { expect, it } from 'vitest'
import { babelParse, parse } from 'vue/compiler-sfc'
import { componentEntries } from '../src/build/component-entries'

const folders = [
  'components',
  'composables',
  'styles',
  'utils',
  '__tests__',
]
const entities = readdirSync('src/components', { withFileTypes: true }).filter(entry => entry.isDirectory())

it('组件目录只包含公开入口、类型、主实现和按职责划分的辅助文件', () => {
  for (const { name } of entities) {
    const root = `src/components/${name}`
    expect(name).toMatch(/^[a-z][a-z\d]*(?:-[a-z\d]+)*$/)
    const component = name.split('-').map(word => word[0]!.toUpperCase() + word.slice(1)).join('')
    const implementation = name === 'loading'
      ? 'directive.ts'
      : ['notification', 'message'].includes(name)
          ? 'service.ts'
          : `${component}.vue`
    const required = ['index.ts', 'types.ts', implementation]
    const allowed = [
      ...required,
      'context.ts',
      ...folders,
    ]
    const files = readdirSync(root)
    const exports = statements(`${root}/index.ts`).flatMap(node => (node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration') && node.source
      ? [node.source.value]
      : [])
    const source = implementation.replace(/\.ts$/, '')
    expect(exports, root).toEqual(expect.arrayContaining([`./${source}`, './types']))
    expect(files, root).toEqual(expect.arrayContaining(required))
    expect(files.filter(file => !allowed.includes(file)), root).toEqual([])
  }
  expect(readdirSync('src/shared').filter(file => ![...folders, 'types.ts'].includes(file))).toEqual([])
})

function statements(file: string) {
  const source = readFileSync(file, 'utf8')
  const { script, scriptSetup } = file.endsWith('.vue')
    ? parse(source, { filename: file }).descriptor
    : {}
  const code = file.endsWith('.vue')
    ? [script?.content, scriptSetup?.content].join('\n')
    : source
  return babelParse(code, {
    sourceType: 'module',
    plugins: ['typescript'],
  }).program.body
}

it('自动导入只覆盖入口公开的 Vue 组件，关联组件沿用所属入口', () => {
  const expected = new Map<string, string>()
  for (const { name } of entities) {
    for (const node of statements(`src/components/${name}/index.ts`)) {
      if (node.type !== 'ExportNamedDeclaration' || node.exportKind === 'type' || !node.source?.value.endsWith('.vue'))
        continue
      const component = basename(node.source.value, '.vue')
      expect(expected.has(component), component).toBe(false)
      const names = node.specifiers.flatMap(specifier => specifier.exported.type === 'Identifier'
        ? [specifier.exported.name]
        : [])
      expect(names, node.source.value).toEqual(expect.arrayContaining([component, `Z${component}`]))
      expected.set(component, name)
    }
  }
  expect(componentEntries, '请运行 pnpm generate:components').toEqual(expected)
})

it('组件入口只做导出，跨组件依赖不穿透私有目录或绕回库根入口', () => {
  const violations: string[] = []
  for (const path of globSync('src/{components,shared}/**/*.{ts,vue}')) {
    const file = path.replaceAll('\\', '/')
    if (file.includes('/__tests__/'))
      continue
    const owner = file.split('/').slice(0, 3).join('/')
    for (const node of statements(file)) {
      if (file === `${owner}/index.ts` && !(node.type === 'ExportAllDeclaration' || (node.type === 'ExportNamedDeclaration' && node.source)))
        violations.push(file)
      if (node.type !== 'ImportDeclaration' && node.type !== 'ExportNamedDeclaration' && node.type !== 'ExportAllDeclaration')
        continue
      const source = node.source?.value
      if (!source)
        continue
      const target = posix.join(posix.dirname(file), source)
      const privateFile = /^src\/components\/[^/]+\//.test(target) && target.split('/').length > 4
      if (source === '@codex-proxy/ui' || /^src(?:\/index(?:\.ts)?)?$/.test(target) || (privateFile && !target.startsWith(`${owner}/`)))
        violations.push(`${file} → ${source}`)
    }
  }
  expect(violations).toEqual([])
})
