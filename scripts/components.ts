import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { babelParse } from 'vue/compiler-sfc'

// 只处理入口明确公开的 Vue 文件，私有子组件、指令和服务不参与自动导入。
const defaultPrefix = 'Z'
const entries = new Map<string, string>()
const updates = new Map<string, string>()
for (const file of globSync('src/components/*/index.ts').sort()) {
  const source = readFileSync(file, 'utf8')
  const { program } = babelParse(source, {
    sourceType: 'module',
    plugins: ['typescript'],
  })
  let output = source
  // 从后往前补别名，前面各条导出的位置保持不变。
  for (const node of program.body.toReversed()) {
    if (node.type !== 'ExportNamedDeclaration' || node.exportKind === 'type' || !node.source?.value.endsWith('.vue'))
      continue
    const name = basename(node.source.value, '.vue')
    const aliases = [name, `${defaultPrefix}${name}`]
    if (!node.specifiers.length || !node.specifiers.every(specifier =>
      specifier.type === 'ExportSpecifier' && specifier.exportKind !== 'type' && specifier.local.name === 'default'
      && specifier.exported.type === 'Identifier' && aliases.includes(specifier.exported.name))) {
      throw new Error(`${file} 中的 ${name} 导出不符合组件命名约定`)
    }
    if (entries.has(name))
      throw new Error(`重复的公开组件名：${name}`)
    entries.set(name, basename(dirname(file)))
    if (node.specifiers.length === 1) {
      const { start, end } = node.specifiers[0]!
      const bindings = aliases.map(alias => `default as ${alias}`).join(', ')
      output = output.slice(0, start!) + bindings + output.slice(end!)
    }
  }
  if (output !== source)
    updates.set(file, output)
}

const paths = [...entries].sort(([a], [b]) => a.localeCompare(b, 'en'))
updates.set('src/build/component-entries.ts', [
  '// 由 pnpm generate:components 根据组件公开入口生成',
  `export const defaultComponentPrefix = '${defaultPrefix}'`,
  'export const componentEntries = new Map<string, string>([',
  ...paths.map(([name, path]) => `  ['${name}', '${path}'],`),
  '])',
  '',
].join('\n'))
for (const [file, content] of updates)
  writeFileSync(file, content)
