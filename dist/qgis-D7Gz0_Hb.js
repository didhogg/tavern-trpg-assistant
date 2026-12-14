// src/core/map/qgis.ts
var e = (e) => Object.keys(e).find((e) => e !== ":@") ?? "", t = (t) => t[e(t)] ?? [], n = (e) => e[":@"] ?? {}, r = (n, r) => t(n).find((t) => e(t) === r), i = (n, r) => t(n).filter((t) => e(t) === r), a = (e) => e ? t(e).map((e) => String(e["#text"] ?? "")).join("") : "";
function o(e) {
	let [t = "", ...n] = e.split("|"), r = { path: t };
	for (let e of n) {
		let t = e.indexOf("="), n = e.slice(0, t), i = e.slice(t + 1);
		n === "layername" ? r.table = i : n === "subset" && (r.subset = i);
	}
	return r;
}
function s(e) {
	let t = e ? /^(\d+),(\d+),(\d+),(\d+)/.exec(e) : null;
	if (!t) return null;
	let n = (e) => Number(e).toString(16).padStart(2, "0");
	return {
		color: `#${n(t[1])}${n(t[2])}${n(t[3])}`,
		opacity: Math.round(Number(t[4]) / 255 * 100) / 100
	};
}
function c(i) {
	if (!i) return null;
	let a = r(i, "layer");
	if (!a) return null;
	let o = (r) => {
		for (let i of t(r)) {
			let t = n(i);
			if (e(i) === "Option" && (t.name === "color" || t.name === "line_color") || e(i) === "prop" && (t.k === "color" || t.k === "line_color")) return t.value ?? t.v;
			let r = o(i);
			if (r) return r;
		}
	};
	return s(o(a));
}
var l = (e) => /^"?[A-Za-z_][A-Za-z0-9_]*"?$/.test(e.trim()), u = (e) => e.trim().replace(/^"|"$/g, ""), d = {
	Point: "place",
	Polygon: "region",
	Line: "custom"
};
function f(e) {
	let a = {}, o = {}, s = r(e, "renderer-v2");
	if (s) {
		let e = n(s), t = new Map(i(r(s, "symbols") ?? {}, "symbol").map((e) => [n(e).name ?? "", e]));
		if (e.type === "singleSymbol") {
			let e = c([...t.values()][0]);
			e && (o.color = e.color, o.opacity = e.opacity);
		} else e.type === "categorizedSymbol" && e.attr && l(e.attr) && (a.category = u(e.attr), o.categories = i(r(s, "categories") ?? {}, "category").flatMap((e) => {
			let r = n(e), i = c(t.get(r.symbol ?? ""));
			return i ? [{
				id: r.value ?? "",
				name: r.label || r.value || "",
				color: i.color
			}] : [];
		}));
		o.qgis = { renderer: s };
	}
	let d = r(e, "labeling");
	if (d) {
		let r = (e) => {
			for (let i of t(e)) {
				let e = n(i).fieldName;
				if (e !== void 0) return e;
				let t = r(i);
				if (t) return t;
			}
		}, i = r(d);
		i && l(i) && n(e).labelsEnabled !== "0" && (a.name = u(i)), o.qgis = {
			...o.qgis,
			labeling: d
		};
	}
	return {
		fields: a,
		style: o
	};
}
async function p(s) {
	let { XMLParser: c } = await import("./fxp-BkI0pwt7.js"), l = new c({
		ignoreAttributes: !1,
		attributeNamePrefix: "",
		preserveOrder: !0,
		parseAttributeValue: !1,
		parseTagValue: !1,
		htmlEntities: !0
	}).parse(s).find((t) => e(t) === "qgis");
	if (!l) throw Error("不是 QGIS 工程（没有 <qgis> 根节点）");
	let u = new Map(i(r(l, "projectlayers") ?? {}, "maplayer").map((e) => [a(r(e, "id")), e])), p = [], m = [], h = [], g = (i, s, c) => {
		let l = [], _ = [];
		for (let m of t(i)) {
			let t = n(m), i = c && t.checked === "Qt::Checked";
			if (e(m) === "layer-tree-group") {
				let e = g(m, [...s, t.name ?? ""], i);
				l.push(...e), _.push({
					name: t.name ?? "",
					layers: e
				});
			} else if (e(m) === "layer-tree-layer") {
				let e = t.id ?? "", c = u.get(e), m = t.name ?? e;
				if (_.push({
					name: m,
					layers: [e]
				}), l.push(e), !c) {
					h.push({
						name: m,
						reason: "工程里找不到这层的设置"
					});
					continue;
				}
				let g = n(c);
				if (g.type !== "vector") {
					h.push({
						name: m,
						reason: `${t.providerKey === "gdal" ? "栅格图层（高度图等）" : "非矢量图层"}，下一阶段（高度 / 3D）导入`
					});
					continue;
				}
				let v = o(a(r(c, "datasource")) || (t.source ?? "")), y = g.geometry;
				if (!y || y === "No geometry") {
					h.push({
						name: m,
						reason: "没有几何的说明表"
					});
					continue;
				}
				let { fields: b, style: x } = f(c);
				p.push({
					id: e,
					name: m,
					group: s,
					checked: i,
					provider: t.providerKey ?? "",
					...v,
					geometry: y,
					...d[y] ? { kind: d[y] } : {},
					fields: b,
					style: {
						...x,
						qgis: {
							...x.qgis,
							group: s
						}
					}
				});
			}
		}
		return n(i)["mutually-exclusive"] === "1" && _.length > 1 && m.push({
			name: n(i).name ?? "",
			group: s,
			options: _
		}), l;
	}, _ = r(l, "layer-tree-group");
	return _ && g(_, [], !0), {
		title: a(r(l, "title")) || n(l).projectname || "",
		layers: p,
		exclusive: m,
		skipped: h
	};
}
async function m(e) {
	if (!/\.qgz$/i.test(e.name)) return e.text();
	let { unzipSync: t, strFromU8: n } = await import("./browser-tU2fiENB.js").then((e) => e.t), r = t(new Uint8Array(await e.arrayBuffer()), { filter: (e) => /\.qgs$/i.test(e.name) }), i = Object.values(r)[0];
	if (!i) throw Error(`${e.name} 里没有 .qgs`);
	return n(i);
}
export { m as qgsTextOf, p as readQgisProject };
