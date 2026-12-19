// 从官方 foundry.mjs 里读出文件格式登记表（IMAGE / VIDEO / AUDIO / TEXT / FONT / GRAPHICS 各自的 扩展名 → mime）。
// 素材库的格式登记表读它，不手抄（设计 §9.3.2：格式照 Foundry FILE_CATEGORIES，扩展名读它的登记表）。
// 只做「按名字找到那几个 Object.freeze({...}) 字面量、求值」；官方改了写法找不到就抛错，不静默留旧表。
export const CATEGORIES = ['IMAGE', 'VIDEO', 'AUDIO', 'TEXT', 'FONT', 'GRAPHICS']

/** 找到 `const NAME = Object.freeze(` 后面配平括号的内容。 */
function literalOf(source, name) {
  const head = `const ${name} = Object.freeze(`
  const at = source.indexOf(head)
  if (at < 0) throw new Error(`foundry.mjs 里找不到 ${name}`)
  let depth = 1, i = at + head.length
  for (; i < source.length && depth > 0; i++) { const c = source[i]; if (c === '(') depth++; else if (c === ')') depth-- }
  return source.slice(at + head.length, i - 1)
}

export function extractFileFormats(source) {
  const scope = {}
  for (const c of CATEGORIES) {
    const name = `${c}_FILE_EXTENSIONS`
    const names = Object.keys(scope)
    scope[name] = Object.freeze(new Function(...names, `return (${literalOf(source, name)})`)(...names.map((n) => scope[n])))
  }
  return Object.fromEntries(CATEGORIES.map((c) => [c, { ...scope[`${c}_FILE_EXTENSIONS`] }]))
}

export function renderFileFormats(formats) {
  const lines = ['// 由 tools/build-file-formats.mjs 从 vendor/foundry/scripts/foundry.mjs 生成，不要手改（tests/unit/asset-formats.test.ts 会核对它和官方一致）。', 'export const FOUNDRY_FILE_EXTENSIONS = {']
  for (const [cat, map] of Object.entries(formats)) {
    lines.push(`  ${cat}: {`)
    for (const [ext, mime] of Object.entries(map)) lines.push(`    ${/^[a-z_$][\w$]*$/i.test(ext) ? ext : JSON.stringify(ext)}: '${mime}',`)
    lines.push('  },')
  }
  lines.push('} as const', '', 'export type FoundryFileCategory = keyof typeof FOUNDRY_FILE_EXTENSIONS', '')
  return lines.join('\n')
}
