// src/library/item-property-template.ts
var e = /* @__PURE__ */ new WeakSet();
function t(t) {
	let { item: n } = t;
	if (e.has(n)) return;
	let r = n._addProperty;
	n._addProperty = function(e) {
		let t = e.template;
		return r.call(this, typeof t == "string" && t.includes("\\xa0") ? {
			...e,
			template: t.replaceAll("\\xa0", "\xA0")
		} : e);
	}, e.add(n);
}
export { t };
