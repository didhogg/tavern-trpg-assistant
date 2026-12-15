import { r as e } from "./rolldown-runtime-QGRDbDUS.js";
// src/core/map/sqlite.ts
var t = null;
async function n(n) {
	return t ??= import("./sql-wasm-inline-CvzR5LQ3.js").then((t) => /* @__PURE__ */ e(t.default, 1)).then((e) => e.default ?? e).then((e) => e()), new (await t).Database(n);
}
export { n as openSqlite };
