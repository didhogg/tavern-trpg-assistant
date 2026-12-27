// 导入时「不是地图资料、默认跳过」的原因（P8-5B0，设计 §1 跳过区）：只管这一句话怎么写，不管能不能导入。
//   能不能导入由读取器登记（sources/registry.ts）认不认得决定；这里只给「没有读取器」的文件挑一句人话。
//   声明式清单：加一类只在这里加一行；都对不上 = 「不认识的格式」。
export const SKIP_REASONS: ReadonlyArray<{ test: RegExp; reason: string }> = [
  { test: /\.uvtt2z$/i, reason: 'UVTT 第 2 版暂不支持（原样不动）' },
  { test: /(^|\/)(\.ds_store|thumbs\.db|desktop\.ini|\._[^/]*)$|(^|\/)__macosx\//i, reason: '系统文件' },
  { test: /(^|\/)(readme|license|licence|copying|changelog|notice)[^/]*$/i, reason: '说明文档' },
  { test: /\.(md|markdown|txt|rtf|docx?|odt|html?|url|lnk)$/i, reason: '说明文档' },
]

/** 没有读取器的文件为什么跳过（路径用批内的完整相对路径）。 */
export function skipReasonOf(path: string): string {
  return SKIP_REASONS.find((r) => r.test.test(path))?.reason ?? '不认识的格式，不是地图资料'
}
