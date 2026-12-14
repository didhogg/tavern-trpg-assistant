// 读 SQLite 文件（GeoPackage、MBTiles；P8-F B3 / B5）：sql.js 1.17（MIT）的 wasm 内嵌版，导入时才加载（不进开机包、不联网）。
import type { Database, SqlJsStatic } from 'sql.js'

let ready: Promise<SqlJsStatic> | null = null

/** 打开一份 SQLite（只在内存里，不写回）。 */
export async function openSqlite(bytes: Uint8Array): Promise<Database> {
  ready ??= import('sql.js/dist/sql-wasm-inline.js').then((m) => ((m as { default?: unknown }).default ?? m) as (c?: object) => Promise<SqlJsStatic>).then((init) => init())
  const SQL = await ready
  return new SQL.Database(bytes)
}
