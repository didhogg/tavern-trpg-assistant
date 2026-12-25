// 登记过的关系指着哪一张表（P8-rendering 支线 2）：同一份文件里的列表直接对上；分开的几份表，要登记里这一列的编号在那张表里全部找得到才算。
//   好几张都装得下时，用文件名开头最像的那一张；还分不开就不连，不猜。导入时判断谁跟着谁、打开以后查关系，用的是同一个。
export interface BindTable { key: string; file: string; /** 登记里的哪个列表（认得出来的才有）。 */ list?: string; ids: ReadonlySet<string>; /** 有名字列。 */ named: boolean }
export function bindTarget(own: { key: string; file: string }, to: string, values: ReadonlySet<string>, tables: readonly BindTable[]): string | null {
  if (!values.size) return null
  const fits = tables.filter((t) => t.key !== own.key && (t.list === to || (t.list === undefined && t.named)) && [...values].every((v) => t.ids.has(v)))
  const best = fits.some((t) => t.list === to) ? fits.filter((t) => t.list === to) : fits
  if (best.length < 2) return best[0]?.key ?? null
  const like = (f: string): number => { let n = 0; while (n < f.length && f[n] === own.file[n]) n++; return n }
  const most = Math.max(...best.map((t) => like(t.file))), top = best.filter((t) => like(t.file) === most)
  return most > 0 && top.length === 1 ? top[0]!.key : null
}
