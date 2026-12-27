import { openZip } from '../../src/core/files/zip'

/** 测试用：整包解开成 名字 → 字节（正式代码逐份读）。 */
export async function readZip(input: Blob | Uint8Array): Promise<Record<string, Uint8Array>> {
  const zip = await openZip(input)
  return Object.fromEntries(await Promise.all(zip.names.map(async (n) => [n, await zip.read(n)] as const)))
}
