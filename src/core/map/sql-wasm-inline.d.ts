// sql.js 的 wasm 内嵌版（dist/sql-wasm-inline.js）：和主入口同一个 initSqlJs。
declare module 'sql.js/dist/sql-wasm-inline.js' {
  import type initSqlJs from 'sql.js'
  const init: typeof initSqlJs
  export default init
}
