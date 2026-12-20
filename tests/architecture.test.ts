import { globSync, readdirSync, readFileSync } from 'node:fs'
import { posix } from 'node:path'
import { expect, it } from 'vitest'
import { babelParse, parse } from 'vue/compiler-sfc'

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
