import { $o as e, $r as t, $s as n, Ar as r, As as i, Br as a, Cr as o, Cs as s, D as c, Dr as l, Fr as u, Gi as d, Gr as f, Gs as p, Hr as m, Hs as h, Ir as g, Is as _, J as v, K as y, Ko as b, Kr as x, Ks as S, Lr as C, Lu as w, Mr as T, Mu as E, Nr as D, Or as O, Pr as ee, Qo as te, Qr as k, Qt as ne, R as re, Rr as A, Sr as j, Ss as ie, Tr as ae, Tu as oe, Ul as se, Ur as ce, Us as le, Vr as ue, Wc as de, Wr as fe, Xc as pe, Xr as me, Zr as he, Zs as ge, _l as _e, aa as ve, ac as ye, ai as M, an as be, br as N, cd as P, cl as F, cr as I, cs as xe, dd as L, ds as Se, ei as Ce, fs as we, gl as Te, gt as Ee, i as De, ic as Oe, ii as ke, ir as Ae, iu as je, jr as Me, kr as Ne, ks as Pe, li as Fe, ll as Ie, lr as Le, ls as Re, md as ze, n as Be, nc as Ve, nd as He, ni as Ue, nr as R, ns as We, o as Ge, od as Ke, oi as qe, ol as z, on as Je, or as Ye, ps as Xe, pt as Ze, qo as Qe, qr as $e, qs as B, ra as et, rc as V, rr as tt, si as nt, sl as rt, ss as it, t as at, ti as ot, tr as st, ul as ct, us as lt, uu as ut, vd as dt, vn as ft, wd as pt, wo as mt, wr as ht, xs as gt, yl as _t, yr as vt, zr as yt } from "./Checkbox-Bf1NJmnk.js";
import { P as bt } from "./home-DeOFzppD.js";
import { $ as xt, At as St, Bt as Ct, C as wt, Ct as Tt, D as Et, Dt, Et as Ot, F as kt, Ft as At, Gt as jt, H as Mt, Ht as H, I as Nt, It as Pt, J as Ft, K as It, Kt as Lt, L as Rt, Mt as zt, N as Bt, O as Vt, Ot as Ht, Q as Ut, Rt as Wt, St as Gt, T as Kt, Tt as qt, U as Jt, Ut as Yt, V as Xt, Vt as U, Wt as Zt, X as Qt, Z as $t, _t as en, a as tn, at as nn, bt as rn, c as an, d as on, ft as sn, g as cn, gt as ln, h as un, ht as dn, it as fn, j as pn, jt as W, kt as mn, l as hn, lt as gn, m as _n, mt as vn, nt as yn, o as bn, p as xn, pt as Sn, q as Cn, r as wn, rt as Tn, s as En, st as Dn, t as On, tt as kn, u as An, ut as jn, v as Mn, vt as Nn, w as Pn, x as G, xt as Fn, yt as In, z as Ln } from "./Image-BcYup0Pn.js";
import { C as Rn, D as zn, E as Bn, F as Vn, H as Hn, I as Un, M as Wn, N as Gn, O as Kn, V as K, a as qn, c as Jn, f as Yn, h as Xn, i as Zn, m as Qn, p as $n, s as er, u as tr } from "./extent-D4JpcwEn.js";
// src/stores/pick.ts
function nr(e) {
	if (e.to.kind === "note" || e.to.kind === "spot" || e.to.kind === "quick") throw Error(`「${e.name}」不能关联`);
	return e.to;
}
var rr = (e, t) => new Promise((n) => {
	let r = null;
	e({
		...t,
		many: !1,
		finish: (e) => {
			r = e[0] ?? null;
		},
		ended: () => n(r)
	});
});
function ir(e) {
	let t = L(null), n = L([]), r = P(!1), i = P(""), a = P(""), o = P(!1), s = null;
	function c() {
		let e = t.value;
		t.value = null, n.value = [], r.value = !1, i.value = "", a.value = "", s = null, o.value = !1, e?.ended?.();
	}
	function l(e, n, r = "page") {
		u(), t.value = e, s = n, o.value = r === "map";
	}
	function u() {
		let e = s;
		c(), e?.();
	}
	function d(e) {
		t.value === e && c();
	}
	function f(e) {
		let n = t.value?.state(e) ?? null;
		return n === null ? "" : n === "here" ? "已经在这里" : n === "self" ? "就是它自己" : n.no;
	}
	let p = z(() => new Set(n.value.map((e) => e.key))), m = z(() => t.value?.lost() ?? null), h = z(() => !!t.value && n.value.length > 0 && !r.value && !m.value);
	function g(e) {
		n.value = n.value.filter((t) => t.key !== e), i.value = "";
	}
	function _(e) {
		let o = t.value;
		o && !r.value && (a.value = "", p.value.has(e.key) ? g(e.key) : f(e.key) || (n.value = o.many ? [...n.value, e] : [e], i.value = ""));
	}
	function v(e) {
		return !t.value || r.value || f(e.key) ? !1 : (n.value = [e], i.value = "", !0);
	}
	async function y() {
		let a = t.value, o = e.version.value;
		if (!a || !h.value) return !1;
		r.value = !0, i.value = "";
		try {
			await a.finish(n.value);
		} catch (e) {
			return t.value === a && (r.value = !1, i.value = `没存上：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		return t.value === a && e.version.value === o && u(), !0;
	}
	return E([e.version, e.page], () => {
		t.value && u();
	}, { flush: "sync" }), E(() => t.value?.has ? n.value.filter((e) => !t.value.has(e.key)) : [], (e) => {
		if (!e.length) return;
		let t = new Set(e.map((e) => e.key));
		n.value = n.value.filter((e) => !t.has(e.key)), a.value = `${e.map((e) => `「${e.name}」`).join("")}已经不在了，去掉了`;
	}), {
		job: t,
		onMap: o,
		picked: n,
		keys: p,
		busy: r,
		error: i,
		note: a,
		lost: m,
		ready: h,
		start: l,
		cancel: u,
		left: d,
		why: f,
		toggle: _,
		only: v,
		drop: g,
		finish: y
	};
}
var ar = Fe("pick", () => ir({
	version: ze(De(), "contextVersion"),
	page: ze(v(), "page")
})), or = (e) => Array.isArray(e) && typeof e[0] == "number", sr = (e) => e.type === "Polygon" || e.type === "MultiPolygon", cr = (e) => JSON.parse(JSON.stringify(e));
function lr(e, t) {
	if (e.type === "GeometryCollection") return;
	let n = (r, i, a, o) => {
		or(r) ? t(r, i, sr(e) && a >= 4 && o === a - 1) : Array.isArray(r) && r.forEach((e, t) => n(e, [...i, t], r.length, t));
	};
	n(e.coordinates, [], 0, 0);
}
function ur(e, t) {
	let n = [];
	return lr(e, (e, r, i) => {
		if (i) return;
		let [a, o] = t(e[0], e[1]);
		n.push({
			ref: r,
			pt: {
				x: a,
				y: o
			}
		});
	}), n;
}
function dr(e, t, n) {
	if (!t.length) return n;
	let r = e;
	for (let e = 0; e < t.length - 1; e++) r = r[t[e]];
	return r[t[t.length - 1]] = n, e;
}
var fr = (e, t) => t.reduce((e, t) => e[t], e);
function pr(e, t, n) {
	if (e.type === "GeometryCollection") return e;
	let r = cr(e), i = [...n], a = dr(r.coordinates, t, i);
	if (sr(e) && t.length && t[t.length - 1] === 0) {
		let e = fr(a, t.slice(0, -1));
		e.length >= 4 && (e[e.length - 1] = [...n]);
	}
	return {
		...r,
		coordinates: a
	};
}
function mr(e, t, n, r, i) {
	if (e.type === "GeometryCollection") return {
		...e,
		geometries: e.geometries.map((e) => mr(e, t, n, r, i))
	};
	let a = cr(e), o = a.coordinates, s = [];
	lr(e, (e, a) => {
		let [o, c] = r(e[0], e[1]), [l, u] = i(o + t, c + n);
		s.push([a, [
			l,
			u,
			...e.slice(2)
		]]);
	});
	let c = o;
	for (let [e, t] of s) c = dr(c, e, t);
	return {
		...a,
		coordinates: c
	};
}
function hr(e, t) {
	let n = (e) => {
		let [n, r] = t(e[0], e[1]);
		return {
			x: n,
			y: r
		};
	};
	switch (e.type) {
		case "Point": return {
			kind: "point",
			parts: [[n(e.coordinates)]]
		};
		case "MultiPoint": return {
			kind: "point",
			parts: e.coordinates.map((e) => [n(e)])
		};
		case "LineString": return {
			kind: "line",
			parts: [e.coordinates.map(n)]
		};
		case "MultiLineString": return {
			kind: "line",
			parts: e.coordinates.map((e) => e.map(n))
		};
		case "Polygon": return {
			kind: "area",
			parts: e.coordinates.map((e) => e.map(n))
		};
		case "MultiPolygon": return {
			kind: "area",
			parts: e.coordinates.flatMap((e) => e.map((e) => e.map(n)))
		};
		default: return {
			kind: "point",
			parts: []
		};
	}
}
var gr = (e, t, n) => {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((e.x - t[0]) * r + (e.y - t[1]) * i) / a)) : 0;
	return Math.hypot(e.x - (t[0] + o * r), e.y - (t[1] + o * i));
}, _r = (e, t) => {
	let n = !1;
	for (let r of t) for (let t = 0, i = r.length - 1; t < r.length; i = t++) {
		let [a, o] = r[t], [s, c] = r[i];
		o > e.y != c > e.y && e.x < (s - a) * (e.y - o) / (c - o) + a && (n = !n);
	}
	return n;
}, vr = (e) => {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return Math.abs(t / 2);
};
function yr(e, t, n, r = !1) {
	let i = (r ? 20 : 12) / (n || 1), a = null;
	for (let r of e.markers) {
		let e = Math.hypot(r.x - t.x, r.y - t.y);
		e <= (r.icon ? Math.max(i, (gt(ie(r.style, r.iconLevel)) + 3) / (n || 1)) : i) && (!a || e < a.d) && (a = {
			m: r,
			d: e
		});
	}
	return a ? {
		key: a.m.key,
		x: a.m.x,
		y: a.m.y
	} : null;
}
function br(e, t, n, r = !1) {
	let i = n || 1, a = (r ? 20 : 12) / i, o = (r ? 14 : 8) / i, s = e.markers.flatMap((e) => {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		return n <= (e.icon ? Math.max(a, (gt(ie(e.style, e.iconLevel)) + 3) / i) : a) ? [{
			key: e.key,
			d: n
		}] : [];
	}).sort((e, t) => e.d - t.d).map((e) => e.key), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set();
	for (let n of e.streets) for (let e = 1; e < n.points.length; e++) {
		let r = gr(t, n.points[e - 1], n.points[e]);
		r <= o && r < (c.get(n.key) ?? Infinity) && (c.set(n.key, r), n.name.trim() && l.add(n.key));
	}
	let u = [...c].sort((e, t) => e[1] - t[1]).map(([e]) => e), d = [];
	for (let n of e.regions) {
		if (!_r(t, n.geometry.type === "Polygon" ? n.geometry.coordinates : n.geometry.coordinates.flat())) continue;
		n.named !== !1 && l.add(n.key);
		let e = n.polygons.filter((e) => _r(t, [e])).map(vr).filter((e) => e > 0);
		d.push({
			key: n.key,
			a: Math.min(...e.length ? e : n.polygons.map(vr).filter((e) => e > 0), Infinity)
		});
	}
	d.sort((e, t) => e.a - t.a);
	let f = d.map((e) => e.key), p = (e) => l.has(e), m = (e) => !l.has(e);
	return {
		markers: s,
		lines: u,
		regions: f,
		order: [.../* @__PURE__ */ new Set([
			...s,
			...u.filter(p),
			...f.filter(p),
			...u.filter(m),
			...f.filter(m)
		])],
		first: u.some(p) ? u.filter(p) : f.some(p) ? [] : u
	};
}
var xr = (e) => e.markers.length ? e.markers.length >= 2 ? e.markers : null : e.first.length >= 2 ? e.first : null, Sr = (e, t, n, r = !1) => br(e, t, n, r).order[0] ?? null;
function Cr(e, t, n, r = !1) {
	let i = (r ? 18 : 12) / (n || 1), a = null;
	for (let n of e) {
		let e = Math.hypot(n.pt.x - t.x, n.pt.y - t.y);
		e <= i && (!a || e < a.d) && (a = {
			v: n,
			d: e
		});
	}
	return a?.v ?? null;
}
function wr(e) {
	if (e.type === "GeometryCollection" || e.type === "Point" || e.type === "MultiPoint") return [];
	let t = [], n = (r, i) => {
		Array.isArray(r) && (r.length && or(r[0]) ? t.push({
			path: i,
			pos: r,
			ring: sr(e)
		}) : r.forEach((e, t) => n(e, [...i, t])));
	};
	return n(e.coordinates, []), t;
}
function Tr(e, t) {
	let n = [];
	for (let r of wr(e)) for (let e = 0; e + 1 < r.pos.length; e++) {
		let i = t(r.pos[e][0], r.pos[e][1]), a = t(r.pos[e + 1][0], r.pos[e + 1][1]);
		n.push({
			ref: [...r.path, e],
			pt: {
				x: (i[0] + a[0]) / 2,
				y: (i[1] + a[1]) / 2
			}
		});
	}
	return n;
}
function Er(e, t, n, r = !1) {
	let i = (r ? 18 : 10) / (n || 1), a = null;
	for (let n of e) {
		let e = Math.hypot(n.pt.x - t.x, n.pt.y - t.y);
		e <= i && (!a || e < a.d) && (a = {
			m: n,
			d: e
		});
	}
	return a?.m ?? null;
}
function Dr(e, t, n) {
	if (e.type === "GeometryCollection" || !t.length) return {
		geometry: e,
		ref: t
	};
	let r = cr(e), i = fr(r.coordinates, t.slice(0, -1)), a = t[t.length - 1] + 1;
	return i.splice(a, 0, [...n]), {
		geometry: r,
		ref: [...t.slice(0, -1), a]
	};
}
function Or(e, t) {
	if (e.type === "GeometryCollection") return { refused: "这个形状比较复杂，只能整体移动" };
	if (e.type === "Point") return { refused: "点没有顶点可删，要删整个点请用「删除」" };
	let n = cr(e);
	if (e.type === "MultiPoint") {
		let e = n.coordinates;
		return e.length < 2 ? { refused: "多点至少要留 1 个，要删整个请用「删除」" } : (e.splice(t[0], 1), { geometry: n });
	}
	let r = fr(n.coordinates, t.slice(0, -1)), i = t[t.length - 1];
	if (sr(e)) {
		if (r.length <= 4) return { refused: "面至少要 3 个点，不能再删了" };
		r.splice(i, 1), i === 0 && (r[r.length - 1] = [...r[0]]);
	} else {
		if (r.length <= 2) return { refused: "线至少要 2 个点，不能再删了" };
		r.splice(i, 1);
	}
	return { geometry: n };
}
// src/core/map/vendor/atlas-lighting/app/utils/guards.ts
function kr(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var Ar = 4096, jr = 1 << 17, Mr = .3, Nr = 2.4;
function Pr(e, t, n) {
	let r = Math.min(e, t * .7), i = Math.min(1, Math.max(0, (t - n) / Math.max(t - r, .001)));
	return (i * (2 - i)) ** (1.5 * Nr);
}
var Fr = .4, Ir = {
	bright: 1.25,
	dim: .4
}, Lr = .9, Rr = { reach: .35 }, zr = .5, Br = .12, Vr = .55;
function Hr(e) {
	return Mr * e;
}
var Ur = .25, Wr = {
	rim: 6,
	rimShare: .08,
	veil: [
		.003,
		.0026,
		.011
	],
	gmVeil: [
		.03,
		.022,
		.085
	]
}, Gr = {
	share: .4,
	cells: 3,
	level: .4,
	fade: .6,
	blur: .1
}, Kr = {
	probe: 16,
	interval: 16,
	cell: 70,
	cascades: 4,
	emitTexel: 4,
	spread: 250,
	floorGain: .001,
	wallGain: .6,
	gain: 1,
	throttleMs: 100,
	movingTexels: 1 << 18
}, qr = {
	gain: .8,
	size: .25
};
function Jr(e, t = Ar) {
	return Math.max(2, Math.max(e.width, e.height) / t);
}
function Yr(e) {
	return Math.max(3, e * Math.SQRT2 + .01);
}
function Xr(e) {
	return e * .75;
}
function Zr(e) {
	return 1.5 * e;
}
function Qr(e) {
	return Yr(e) + Xr(e);
}
function $r(e) {
	return Yr(e) + Xr(e) + e;
}
function ei(e) {
	return Yr(e) + Xr(e) + 5 * e;
}
function ti(e) {
	return 2 * (Yr(e) + Xr(e)) + 2 * e;
}
var ni = ti(2), ri = {
	together: () => !1,
	points: []
};
function ii(e) {
	if (e.length < 2) return ri;
	let t = /* @__PURE__ */ new Map(), n = [], r = (e, r, i) => {
		let a = t.get(e);
		a || t.set(e, a = /* @__PURE__ */ new Map()), a.set(r, i);
		for (let t of i) t > 1e-9 && t < 1 - 1e-9 && n.push({
			x: e.p1.x + (e.p2.x - e.p1.x) * t,
			y: e.p1.y + (e.p2.y - e.p1.y) * t
		});
	}, i = e.map((e) => ({
		wall: e,
		minX: Math.min(e.p1.x, e.p2.x),
		maxX: Math.max(e.p1.x, e.p2.x),
		minY: Math.min(e.p1.y, e.p2.y),
		maxY: Math.max(e.p1.y, e.p2.y)
	}));
	i.sort((e, t) => e.minX - t.minX);
	for (let e = 0; e < i.length; e++) {
		let t = i[e];
		for (let n = e + 1; n < i.length && i[n].minX <= t.maxX + ni; n++) {
			let e = i[n];
			if (e.minY > t.maxY + ni || e.maxY < t.minY - ni) continue;
			let a = ai(t.wall, e.wall), o = a && ai(e.wall, t.wall);
			a && o && !si(t.wall, e.wall) && (r(t.wall, e.wall, a), r(e.wall, t.wall, o));
		}
	}
	let a = (e, t) => !!e && t >= e[0] - 1e-9 && t <= e[1] + 1e-9;
	return {
		together: (e, n, r, i) => a(t.get(e)?.get(r), n) && a(t.get(r)?.get(e), i),
		points: n
	};
}
function ai(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(i, a), s = Infinity, c = -Infinity, l = (e, t) => {
		e > t || t < 0 || e > 1 || (s = Math.min(s, Math.max(0, e)), c = Math.max(c, Math.min(1, t)));
	};
	for (let i of [t.p1, t.p2]) {
		let t = n * n + r * r, a = 2 * ((e.p1.x - i.x) * n + (e.p1.y - i.y) * r), o = (e.p1.x - i.x) ** 2 + (e.p1.y - i.y) ** 2 - ni ** 2, s = a * a - 4 * t * o;
		t > 0 && s >= 0 && l((-a - Math.sqrt(s)) / (2 * t), (-a + Math.sqrt(s)) / (2 * t));
	}
	if (o > 0) {
		let s = oi(((e.p1.x - t.p1.x) * -a + (e.p1.y - t.p1.y) * i) / o, (n * -a + r * i) / o, -ni, ni), c = oi(((e.p1.x - t.p1.x) * i + (e.p1.y - t.p1.y) * a) / o, (n * i + r * a) / o, 0, o);
		s && c && l(Math.max(s[0], c[0]), Math.min(s[1], c[1]));
	}
	return s <= c ? [s, c] : null;
}
function oi(e, t, n, r) {
	if (Math.abs(t) < 1e-12) return e >= n && e <= r ? [-Infinity, Infinity] : null;
	let i = (n - e) / t, a = (r - e) / t;
	return [Math.min(i, a), Math.max(i, a)];
}
function si(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < 1e-10) return !1;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 && [e.p1, e.p2].every((e) => ci(e, t)) && [t.p1, t.p2].every((t) => ci(t, e));
}
function ci(e, t) {
	let n = t.p2.x - t.p1.x, r = t.p2.y - t.p1.y, i = Math.max(0, Math.min(1, ((e.x - t.p1.x) * n + (e.y - t.p1.y) * r) / (n * n + r * r || 1)));
	return Math.hypot(e.x - t.p1.x - n * i, e.y - t.p1.y - r * i) > ni;
}
// src/core/map/vendor/atlas-lighting/app/vision/limitedRays.ts
var li = 1e-10;
function ui(e, t, n, r) {
	let { p1: i, p2: a } = r, o = a.x - i.x, s = a.y - i.y, c = t * s - n * o;
	if (Math.abs(c) < li) return null;
	let l = ((i.x - e.x) * s - (i.y - e.y) * o) / c, u = ((i.x - e.x) * n - (i.y - e.y) * t) / c;
	return l < li || u < -1e-10 || u > 1.0000000001 ? null : {
		t: l,
		wall: r,
		u
	};
}
function di(e, t) {
	if (e.length < 2) return null;
	e.sort((e, t) => e.t - t.t);
	let n = e[0];
	for (let r = 1; r < e.length; r++) {
		let i = e[r];
		if (t.together(n.wall, n.u, i.wall, i.u)) continue;
		let a = [i.wall];
		for (let n = r + 1; n < e.length && t.together(i.wall, i.u, e[n].wall, e[n].u); n++) a.push(e[n].wall);
		return {
			t: i.t,
			walls: a
		};
	}
	return null;
}
function fi(e) {
	let t = e.map((e) => ({
		wall: e,
		minX: Math.min(e.p1.x, e.p2.x),
		maxX: Math.max(e.p1.x, e.p2.x),
		minY: Math.min(e.p1.y, e.p2.y),
		maxY: Math.max(e.p1.y, e.p2.y)
	}));
	t.sort((e, t) => e.minX - t.minX);
	let n = [];
	for (let e = 0; e < t.length; e++) {
		let r = t[e];
		for (let i = e + 1; i < t.length && t[i].minX <= r.maxX; i++) {
			let e = t[i];
			if (!(r.wall.limited || e.wall.limited) || e.minY > r.maxY || e.maxY < r.minY) continue;
			let a = pi(r.wall, e.wall);
			a && n.push(a);
		}
	}
	return n;
}
function pi(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < li) return null;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 ? {
		x: e.p1.x + n * s,
		y: e.p1.y + r * s
	} : null;
}
// src/core/map/vendor/atlas-lighting/app/utils/numberInput.ts
function mi(e) {
	return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : void 0;
}
// src/core/map/vendor/atlas-lighting/app/vision/outlineIndex.ts
var hi = 2 * Math.PI, gi = 4096, _i = 1e-6, vi = .001, yi = 2e-4, bi = Math.PI - .001;
function xi(e) {
	return Math.min(4095, Math.max(0, Math.floor((e + Math.PI) / hi * gi)));
}
function Si(e, t, n = Float64Array.from(t, (t) => Math.atan2(t.y - e.y, t.x - e.x))) {
	let r = t.length, i = new Float64Array(r);
	for (let n = 0; n < r; n++) {
		let r = t[n];
		if (i[n] = (r.x - e.x) ** 2 + (r.y - e.y) ** 2, i[n] < vi * vi) return null;
	}
	let a = new Int32Array(r), o = new Int32Array(r), s = /* @__PURE__ */ new Int32Array(4097);
	for (let e = 0; e < r; e++) {
		let c = (e + 1) % r, l = yi * yi * ((t[c].x - t[e].x) ** 2 + (t[c].y - t[e].y) ** 2);
		if (i[e] < l || i[c] < l) return null;
		let u = n[e], d = n[c] - u;
		if (d > Math.PI && (d -= hi), d < -Math.PI && (d += hi), d < 0 && (u = n[c], d = -d), d > bi) return null;
		let f = Math.floor((u - _i + Math.PI) / hi * gi), p = Math.floor((u + d + _i + Math.PI) / hi * gi);
		a[e] = f, o[e] = Math.min(gi, p - f + 1);
		for (let t = 0; t < o[e]; t++) s[((f + t) % gi + gi) % gi + 1]++;
	}
	for (let e = 0; e < gi; e++) s[e + 1] += s[e];
	let c = new Int32Array(s[gi]), l = s.slice(0, gi);
	for (let e = 0; e < r; e++) for (let t = 0; t < o[e]; t++) c[l[((a[e] + t) % gi + gi) % gi]++] = e;
	return {
		starts: s,
		edges: c
	};
}
function Ci(e, t, n, r) {
	let i = Math.cos(n), a = Math.sin(n), o = t.length, s = Math.atan2(a, i), c = Infinity;
	if (!r || Number.isNaN(s)) for (let n = 0; n < o; n++) c = Math.min(c, A(e, i, a, t[n], t[(n + 1) % o]));
	else {
		let n = xi(s);
		for (let s = r.starts[n]; s < r.starts[n + 1]; s++) {
			let n = r.edges[s];
			c = Math.min(c, A(e, i, a, t[n], t[(n + 1) % o]));
		}
	}
	return Number.isFinite(c) ? {
		x: e.x + i * c,
		y: e.y + a * c
	} : { ...e };
}
// src/core/map/vendor/atlas-lighting/app/vision/visionCone.ts
var wi = 2 * Math.PI, Ti = Math.PI / 180, Ei = 360, Di = 1e-9, Oi = 2 * Math.PI / 64;
function ki(e) {
	return ((e ?? 0) + 180) % 360;
}
function Ai(e, t, n = 0) {
	let r = Mi(t);
	if (r !== void 0) return {
		facing: ((e ?? 0) - 90) * Ti,
		angle: r * Ti,
		...n > 0 && { apex: n }
	};
}
function ji(e, t) {
	return e === t || !!e && !!t && e.facing === t.facing && e.angle === t.angle && (e.apex ?? 0) === (t.apex ?? 0);
}
function Mi(e) {
	let t = mi(e);
	return t !== void 0 && t < Ei ? Math.max(1, t) : void 0;
}
function Ni(e, t, n) {
	let r = n.facing - n.angle / 2, i = r + n.angle, a = Float64Array.from(t, (t) => u(e, t)), o = Si(e, t, a), s = [
		Ci(e, t, r, o),
		...Pi(e, t, r, n.angle, a),
		Ci(e, t, i, o)
	], c = n.apex ?? 0;
	return c > 0 ? Ri([...s, ...Fi(e, t, a, i, wi - n.angle, c, o)]) : [{ ...e }, ...s];
}
function Pi(e, t, n, r, i) {
	return t.map((t, r) => ({
		point: t,
		rel: Bi((Number.isNaN(i[r]) ? u(e, t) : i[r]) - n)
	})).filter(({ rel: e }) => e > Di && e < r - Di).sort((e, t) => e.rel - t.rel).map(({ point: e }) => e);
}
function Fi(e, t, n, r, i, a, o) {
	let s = [], c = [];
	t.forEach((r, i) => {
		let o = Ii(e, r, a);
		s.push(o), c.push(o === r ? n[i] : NaN);
		for (let n of Li(e, r, t[(i + 1) % t.length], a)) s.push(n), c.push(NaN);
	});
	let l = Math.ceil(i / Oi);
	for (let n = 1; n < l; n++) s.push(Ii(e, Ci(e, t, r + i * n / l, o), a)), c.push(NaN);
	return [
		Ii(e, Ci(e, t, r, o), a),
		...Pi(e, s, r, i, Float64Array.from(c)),
		Ii(e, Ci(e, t, r + i, o), a)
	];
}
function Ii(e, t, n) {
	let r = Math.hypot(t.x - e.x, t.y - e.y);
	return r <= n ? t : {
		x: e.x + (t.x - e.x) * n / r,
		y: e.y + (t.y - e.y) * n / r
	};
}
function Li(e, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y, o = t.x - e.x, s = t.y - e.y, c = i * i + a * a;
	if (c === 0) return [];
	let l = 2 * (o * i + s * a), u = l * l - 4 * c * (o * o + s * s - r * r);
	if (u <= 0) return [];
	let d = Math.sqrt(u);
	return [(-l - d) / (2 * c), (-l + d) / (2 * c)].filter((e) => e > 0 && e < 1).map((e) => ({
		x: t.x + e * i,
		y: t.y + e * a
	}));
}
function Ri(e) {
	let t = e.filter((t, n) => n === 0 || !zi(t, e[n - 1]));
	return t.length > 1 && zi(t[t.length - 1], t[0]) ? t.slice(0, -1) : t;
}
function zi(e, t) {
	return Math.abs(e.x - t.x) < 1e-9 && Math.abs(e.y - t.y) < 1e-9;
}
function Bi(e) {
	let t = (e % wi + wi) % wi;
	return t > wi - Di ? 0 : t;
}
// src/core/map/vendor/atlas-lighting/app/vision/angularSpans.ts
var Vi = 1e-4;
function Hi(e, t) {
	let [n, r] = e < t ? [e, t] : [t, e], i = r - n > Math.PI;
	return {
		from: i ? r : n,
		to: i ? n : r,
		wraps: i
	};
}
function Ui(e, t) {
	return t.map((t) => ({
		wall: t,
		...Hi(u(e, t.p1), u(e, t.p2))
	}));
}
function Wi(e, t, n, r) {
	return n ? r >= e - 1e-4 || r <= t + 1e-4 : e <= r + 1e-4 && t >= r - 1e-4;
}
function Gi(e, t) {
	return Wi(e.from, e.to, e.wraps, t);
}
// src/core/map/vendor/atlas-lighting/app/lighting/segments.ts
function Ki(e) {
	return [
		e.p1.x,
		e.p1.y,
		e.p2.x,
		e.p2.y
	];
}
function qi(e, t, [n, r, i, a]) {
	let o = i - n, s = a - r, c = Math.max(0, Math.min(1, ((e - n) * o + (t - r) * s) / Math.max(o * o + s * s, 1e-9)));
	return Math.hypot(e - n - o * c, t - r - s * c);
}
function Ji(e, t, n, r, [i, a, o, s]) {
	let c = n - e, l = r - t, u = o - i, d = s - a, f = c * d - l * u;
	if (Math.abs(f) < 1e-12) return !1;
	let p = ((i - e) * d - (a - t) * u) / f, m = ((i - e) * l - (a - t) * c) / f;
	return p > 1e-6 && p <= 1 && m >= 0 && m <= 1;
}
function Yi(e, t) {
	return e.blocks === void 0 || e.blocks === t;
}
function Xi(e) {
	return (e.type === "door" || e.type === "secret-door") && !(e.closed ?? !0) || e.p1.x === e.p2.x && e.p1.y === e.p2.y;
}
function Zi(e) {
	return e.blocks === "movement" || Xi(e);
}
function Qi(e, t) {
	let n = [], r = [], i = [];
	for (let a of e) Zi(a) || t && !Yi(a, t) || (a.limited ? i.push(a) : a.direction || a.seeThrough ? r.push(a) : n.push(Ki(a)));
	return {
		twoWay: n,
		oneWay: r,
		limited: i
	};
}
function $i({ twoWay: e, oneWay: t }) {
	return [...e, ...t.map(Ki)];
}
function ea(e) {
	return [...$i(e), ...e.limited.map(Ki)];
}
// src/core/map/vendor/atlas-lighting/app/vision/wallReach.ts
function ta(e, t, n) {
	if (Zi(e) || n && !Yi(e, n)) return !1;
	let r = e.seeThrough;
	if (r) {
		let n = Math.sqrt(g(t, e.p1, e.p2));
		if (r.near ? n < r.distance : n > r.distance) return !1;
	}
	return !e.direction || C(t, e.p1, e.p2, e.direction);
}
function na(e, t, n, r) {
	return ta(e, t, r) && g(t, e.p1, e.p2) <= n;
}
// src/core/map/vendor/atlas-lighting/app/vision/edgeOn.ts
var ra = 1e-5;
function ia(e, t) {
	let { p1: n, p2: r } = e, i = r.x - n.x, a = r.y - n.y, o = (n.x - t.x) * a - (n.y - t.y) * i;
	if (o === 0) return !1;
	let s = Math.max((n.x - t.x) ** 2 + (n.y - t.y) ** 2, (r.x - t.x) ** 2 + (r.y - t.y) ** 2);
	return o * o < ra * ra * s * (i * i + a * a);
}
function aa(e, t, n, r, i) {
	let { scratch: a, walls: o } = e.grid;
	for (let s of e.edgeOn) {
		if (!Wi(a.from[s], a.to[s], a.wraps[s] === 1, t)) continue;
		let c = A(e.origin, n, r, o[s].p1, o[s].p2);
		c < i.t && (i.t = c, i.wall = s);
	}
}
// src/core/map/vendor/atlas-lighting/app/vision/distinctEnds.ts
var oa = /* @__PURE__ */ new Float64Array(2), sa = new Uint32Array(oa.buffer);
function ca(e, t) {
	oa[0] = e, oa[1] = t;
	let n = Math.imul(sa[0] ^ 2654435769, 2246822507);
	return n = Math.imul(n ^ sa[1] ^ n >>> 13, 3266489909), n = Math.imul(n ^ sa[2] ^ n >>> 16, 2246822507), n = Math.imul(n ^ sa[3] ^ n >>> 13, 3266489909), (n ^ n >>> 16) >>> 0;
}
function la(e) {
	let t = e.length / 2, n = 16;
	for (; n < t * 2;) n *= 2;
	let r = new Int32Array(n).fill(-1), i = new Int32Array(t), a = new Int32Array(t), o = 0;
	for (let s = 0; s < t; s++) {
		let t = e[s * 2], c = e[s * 2 + 1], l = ca(t, c) & n - 1;
		for (;;) {
			let u = r[l];
			if (u < 0) {
				r[l] = o, i[o] = s, a[s] = o++;
				break;
			}
			let d = i[u];
			if (Object.is(e[d * 2], t) && Object.is(e[d * 2 + 1], c)) {
				a[s] = u;
				break;
			}
			l = l + 1 & n - 1;
		}
	}
	return {
		ends: a,
		count: o
	};
}
// src/core/map/vendor/atlas-lighting/app/vision/wallGrid.ts
var ua = .001, da = 512, fa = 8, pa = 4, ma = 1e6, ha = 0x38d7ea4c68000;
function ga(e, t, n, r, i, a, o) {
	let { minX: s, minY: c, cell: l, cols: u, rows: d } = e, f = Math.min(n, i), p = Math.max(n, i), m = _a(Math.floor((f - a - c) / l), d), h = _a(Math.floor((p + a - c) / l), d);
	for (let e = m; e <= h; e++) {
		let d = c + e * l, m = Math.min(p, Math.max(f, d - a)), h = Math.max(f, Math.min(p, d + l + a)), g, _;
		n === i ? (g = t, _ = r) : (g = t + (r - t) * Math.min(1, Math.max(0, (m - n) / (i - n))), _ = t + (r - t) * Math.min(1, Math.max(0, (h - n) / (i - n)))), o(e, _a(Math.floor((Math.min(g, _) - a - s) / l), u), _a(Math.floor((Math.max(g, _) + a - s) / l), u));
	}
}
function _a(e, t) {
	return e < 0 ? 0 : e >= t ? t - 1 : e;
}
function va(e, t, n, r) {
	let i = 0;
	for (let a = 0; a < e.length && i <= r; a += 4) ga(t, e[a], e[a + 1], e[a + 2], e[a + 3], n, (e, t, n) => {
		i += n - t + 1;
	});
	return i;
}
function ya(e, t) {
	let n = Infinity, r = Infinity, i = -Infinity, a = -Infinity, o = 0;
	for (let t = 0; t < e.length; t += 4) n = Math.min(n, e[t], e[t + 2]), i = Math.max(i, e[t], e[t + 2]), r = Math.min(r, e[t + 1], e[t + 3]), a = Math.max(a, e[t + 1], e[t + 3]), o += Math.hypot(e[t + 2] - e[t], e[t + 3] - e[t + 1]);
	let s = e.length / 4;
	if (s === 0) return {
		minX: 0,
		minY: 0,
		cell: 1,
		cols: 1,
		rows: 1
	};
	let c = 2 * t;
	n -= c, r -= c, i += c, a += c;
	let l = i - n, u = a - r, d = Math.max(l, u), f = Math.max(o / s, d / da * (1 + 1e-9), d * 1e-12);
	for (;;) {
		let i = {
			minX: n,
			minY: r,
			cell: f,
			cols: Math.max(1, Math.ceil(l / f)),
			rows: Math.max(1, Math.ceil(u / f))
		};
		if (i.cols === 1 && i.rows === 1 || va(e, i, t, fa * s) <= fa * s) return i;
		f *= 2;
	}
}
function ba(e) {
	let t = new Float64Array(e.length * 4);
	return e.forEach((e, n) => {
		t[n * 4] = e.p1.x, t[n * 4 + 1] = e.p1.y, t[n * 4 + 2] = e.p2.x, t[n * 4 + 3] = e.p2.y;
	}), t;
}
function xa(e, t = ua) {
	let n = ba(e), r = ya(n, t), i = r.cols * r.rows, a = new Int32Array(i + 1), o = (e, i) => ga(r, n[e * 4], n[e * 4 + 1], n[e * 4 + 2], n[e * 4 + 3], t, i);
	for (let t = 0; t < e.length; t++) o(t, (e, t, n) => {
		for (let i = t; i <= n; i++) a[e * r.cols + i + 1]++;
	});
	for (let e = 0; e < i; e++) a[e + 1] += a[e];
	let s = new Int32Array(a[i]), c = a.slice(0, i);
	for (let t = 0; t < e.length; t++) o(t, (e, n, i) => {
		for (let a = n; a <= i; a++) s[c[e * r.cols + a]++] = t;
	});
	let { ends: l, count: u } = la(n), d = e.length;
	return {
		walls: e,
		kept: [...e],
		coords: n,
		ends: l,
		endCount: u,
		...r,
		starts: a,
		items: s,
		scratch: {
			seen: new Uint32Array(d),
			walk: 0,
			inReach: new Uint32Array(d),
			call: 0,
			from: new Float64Array(d),
			to: new Float64Array(d),
			wraps: new Uint8Array(d),
			endCall: new Uint32Array(u),
			endAngle: new Float64Array(u),
			endHidden: new Uint8Array(u),
			reach: new Int32Array(d)
		}
	};
}
function Sa(e, t) {
	if (t.length !== e.kept.length) return !1;
	let { coords: n } = e;
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		if (i !== e.kept[r] || !Object.is(i.p1.x, n[r * 4]) || !Object.is(i.p1.y, n[r * 4 + 1]) || !Object.is(i.p2.x, n[r * 4 + 2]) || !Object.is(i.p2.y, n[r * 4 + 3])) return !1;
	}
	return !0;
}
function Ca(e) {
	return Math.abs(e) <= ma;
}
function wa(e) {
	return e >= 0 && e <= ha;
}
function Ta(e) {
	return e.every((e) => Ca(e.p1.x) && Ca(e.p1.y) && Ca(e.p2.x) && Ca(e.p2.y));
}
var Ea = [];
function Da(e) {
	let t = Ea.findIndex((t) => t.walls === e);
	if (t >= 0) {
		let [n] = Ea.splice(t, 1);
		if (Sa(n, e)) return Ea.unshift(n), n;
	}
	if (!Ta(e)) return null;
	let n = xa(e);
	return Ea.unshift(n), Ea.length = Math.min(Ea.length, pa), n;
}
// src/core/map/vendor/atlas-lighting/app/vision/gridRays.ts
function Oa(e) {
	return e >= 4294967294 ? 1 : e + 1;
}
function ka(e, t, n, r) {
	let { scratch: i, walls: a } = e;
	i.call = Oa(i.call), i.call === 1 && (i.inReach.fill(0), i.endCall.fill(0));
	let o = {
		grid: e,
		origin: t,
		radius: n,
		call: i.call,
		reachCount: 0,
		limited: !1,
		edgeOn: []
	}, s = n * n, { minX: c, minY: l, cell: u, cols: d, rows: f } = e, p = c + d * u, m = l + f * u, h = Math.max(Math.hypot(c - t.x, l - t.y), Math.hypot(p - t.x, l - t.y), Math.hypot(c - t.x, m - t.y), Math.hypot(p - t.x, m - t.y)), g = h + 1e-9 * (h + Math.abs(c) + Math.abs(l) + Math.abs(p) + Math.abs(m)) < n, _ = (e) => {
		let n = a[e];
		if (i.inReach[e] === o.call || !(g ? ta(n, t, r) : na(n, t, s, r))) return;
		i.inReach[e] = o.call, i.reach[o.reachCount++] = e, n.limited && (o.limited = !0), ia(n, t) && o.edgeOn.push(e);
		let c = Hi(Aa(o, e * 2), Aa(o, e * 2 + 1));
		i.from[e] = c.from, i.to[e] = c.to, i.wraps[e] = +!!c.wraps;
	};
	if (t.x - n <= c && t.y - n <= l && t.x + n >= p && t.y + n >= m) for (let e = 0; e < a.length; e++) _(e);
	else ga(e, t.x, t.y, t.x, t.y, n, (t, n, r) => {
		for (let i = t * d + n; i <= t * d + r; i++) for (let t = e.starts[i]; t < e.starts[i + 1]; t++) _(e.items[t]);
	});
	return o;
}
function Aa(e, t) {
	let { scratch: n, ends: r, coords: i } = e.grid, a = r[t];
	return n.endCall[a] !== e.call && (n.endCall[a] = e.call, n.endAngle[a] = u(e.origin, {
		x: i[t * 2],
		y: i[t * 2 + 1]
	}), n.endHidden[a] = 0), n.endAngle[a];
}
var ja = {
	t: 0,
	wall: -1
};
function Ma(e, t, n, r, i, a) {
	ja.t = n, ja.wall = -1, Na(e, t, r, i, a), e.edgeOn.length > 0 && !(r && ja.wall >= 0) && aa(e, t, i, a, ja);
}
function Na(e, t, n, r, i) {
	let { grid: a, origin: o } = e, { scratch: s, walls: c, minX: l, minY: u, cell: d, cols: f, rows: p, starts: m, items: h } = a, g = ja.t, _ = 0, v = Infinity, y = l + f * d, b = u + p * d;
	if (r !== 0) {
		let e = (l - o.x) / r, t = (y - o.x) / r;
		_ = Math.max(_, Math.min(e, t)), v = Math.min(v, Math.max(e, t));
	} else if (o.x < l || o.x > y) return;
	if (i !== 0) {
		let e = (u - o.y) / i, t = (b - o.y) / i;
		_ = Math.max(_, Math.min(e, t)), v = Math.min(v, Math.max(e, t));
	} else if (o.y < u || o.y > b) return;
	if (_ > v || _ > g) return;
	s.walk = Oa(s.walk), s.walk === 1 && s.seen.fill(0);
	let x = s.walk, S = Math.min(f - 1, Math.max(0, Math.floor((o.x + r * _ - l) / d))), C = Math.min(p - 1, Math.max(0, Math.floor((o.y + i * _ - u) / d))), w = r > 0 ? 1 : r < 0 ? -1 : 0, T = i > 0 ? 1 : i < 0 ? -1 : 0;
	for (;;) {
		let a = C * f + S;
		for (let l = m[a]; l < m[a + 1]; l++) {
			let a = h[l];
			if (s.seen[a] === x || (s.seen[a] = x, s.inReach[a] !== e.call || !Wi(s.from[a], s.to[a], s.wraps[a] === 1, t))) continue;
			let u = c[a], d = A(o, r, i, u.p1, u.p2);
			if (d < ja.t && (ja.t = d, ja.wall = a, n)) return;
		}
		let g = w > 0 ? (l + (S + 1) * d - o.x) / r : w < 0 ? (l + S * d - o.x) / r : Infinity, _ = T > 0 ? (u + (C + 1) * d - o.y) / i : T < 0 ? (u + C * d - o.y) / i : Infinity, v = Math.min(g, _);
		if (ja.t < v * .999999999 || (g <= _ ? S += w : C += T, S < 0 || S >= f || C < 0 || C >= p)) return;
	}
}
function Pa(e, t, n, r = Math.cos(t), i = Math.sin(t)) {
	return Ma(e, t, n, !1, r, i), {
		t: ja.t,
		wall: ja.wall
	};
}
function Fa(e, t, n) {
	return Ia(e, t, n, Math.cos(t), Math.sin(t)) >= 0;
}
function Ia(e, t, n, r, i) {
	return Ma(e, t, n, !0, r, i), ja.t < n ? ja.wall : -1;
}
function La(e, t, n, r, i, a) {
	let { scratch: o, walls: s } = e.grid;
	return o.inReach[t] !== e.call || !Wi(o.from[t], o.to[t], o.wraps[t] === 1, n) ? !1 : A(e.origin, r, i, s[t].p1, s[t].p2) < a;
}
function Ra(e, t, n, r) {
	let { grid: i } = e, { scratch: a, walls: o, cols: s, starts: c, items: l } = i;
	a.walk = Oa(a.walk), a.walk === 1 && a.seen.fill(0);
	let u = a.walk, d = [];
	return ga(i, t.x, t.y, n.x, n.y, r, (i, f, p) => {
		for (let m = i * s + f; m <= i * s + p; m++) for (let i = c[m]; i < c[m + 1]; i++) {
			let s = l[i];
			a.seen[s] !== u && (a.seen[s] = u, a.inReach[s] === e.call && za(t, n, o[s], r) && d.push(s));
		}
	}), d;
}
function za(e, t, n, r) {
	let { p1: i, p2: a } = n, o = (e, t, n) => (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x), s = o(e, t, i), c = o(e, t, a), l = o(i, a, e), u = o(i, a, t);
	if ((s > 0 && c < 0 || s < 0 && c > 0) && (l > 0 && u < 0 || l < 0 && u > 0)) return !0;
	let d = r * r;
	return g(i, e, t) <= d || g(a, e, t) <= d || g(e, i, a) <= d || g(t, i, a) <= d;
}
// src/core/map/vendor/atlas-lighting/app/vision/hiddenEnds.ts
var Ba = 64, Va = 2 * Math.PI / Ba;
function Ha(e) {
	return {
		boundary: e,
		last: new Int32Array(Ba).fill(-1)
	};
}
function Ua(e, t, n, r, i) {
	let { origin: a, radius: o } = e, s = Math.min(o, Math.hypot(t - a.x, n - a.y) * .999999999);
	if (!i) return Fa(e, r, s);
	let c = Math.cos(r), l = Math.sin(r), u = Math.min(63, Math.max(0, Math.floor((r + Math.PI) / Va)));
	for (let t of [
		i.boundary[u],
		i.boundary[(u + 1) % Ba],
		i.last[u]
	]) if (t >= 0 && La(e, t, r, c, l, s)) return !0;
	let d = Ia(e, r, s, c, l);
	return d >= 0 && (i.last[u] = d), d >= 0;
}
var Wa = 1e-5;
function Ga(e) {
	return -Math.PI + 2 * Math.PI * e / 64;
}
function Ka(e) {
	let t = e.length, n = new Float64Array(3 * t), r = 0, i = 0, a = 0;
	for (let o = 0; o < n.length; o++) {
		let s = r < t ? e[r] - Wa : Infinity, c = i < t ? e[i] : Infinity, l = a < t ? e[a] + Wa : Infinity;
		s <= c && s <= l ? (n[o] = s, r++) : c <= l ? (n[o] = c, i++) : (n[o] = l, a++);
	}
	return n;
}
function qa(e, t, n, r) {
	let i = Ka(e.subarray(0, t).sort()), a = Ka(n.subarray(0, r).sort()), o = 64 + i.length + a.length, s = new Float64Array(o), c = new Uint32Array(o), l = new Uint8Array(o), u = 0, d = 0, f = 0, p = 0;
	for (let e = 0; e < o; e++) {
		let e = d < 64 ? Ga(d) : Infinity, t = f < i.length ? i[f] : Infinity, n = p < a.length ? a[p] : Infinity, r, o;
		e <= t && e <= n ? (r = e, o = 1, d++) : t <= n ? (r = t, o = 1, f++) : (r = n, o = 0, p++), u > 0 && s[u - 1] === r ? (c[u - 1]++, l[u - 1] |= o) : (s[u] = r, c[u] = 1, l[u++] = o);
	}
	return {
		values: s,
		counts: c,
		cast: l,
		length: u
	};
}
// src/core/map/vendor/atlas-lighting/app/vision/straightRuns.ts
function Ja(e, t, n) {
	return t.wall < 0 || n.wall < 0 || !(t.t < e.radius) || !(n.t < e.radius) ? !1 : e.grid.walls[t.wall] === e.grid.walls[n.wall];
}
function Ya(e, t, n) {
	return !n && e >= -Math.PI && e <= Math.PI && t >= -Math.PI && t <= Math.PI;
}
function Xa(e, t, n) {
	let { scratch: r } = e.grid;
	return e.edgeOn.every((e) => {
		let i = r.from[e] - 2 * Vi, a = r.to[e] + 2 * Vi;
		return r.wraps[e] === 1 ? n < i && t > a : n < i || t > a;
	});
}
function Za(e, t, n, r) {
	let i = Ra(e, t, n, ua);
	return i.includes(r) || i.push(r), i;
}
function Qa(e, t, n, r = Math.cos(n), i = Math.sin(n)) {
	let { origin: a, radius: o, grid: s } = e, { scratch: c, walls: l } = s, u = o;
	for (let e of t) {
		if (!Wi(c.from[e], c.to[e], c.wraps[e] === 1, n)) continue;
		let t = l[e];
		u = Math.min(u, A(a, r, i, t.p1, t.p2));
	}
	return u;
}
// src/core/map/vendor/atlas-lighting/app/vision/culledSweep.ts
function $a(e, t, n, r) {
	if (!Ca(e.x) || !Ca(e.y) || !wa(t)) return null;
	let i = Da(n);
	if (!i) return null;
	let a = ka(i, e, t, r);
	if (a.limited) return null;
	let o = Array.from({ length: 64 }, (e, n) => Pa(a, Ga(n), t)), s = to(a, eo(a, Ha(Int32Array.from(o, (e) => e.wall))), o);
	return no(a, s), io(e, s);
}
function eo(e, t) {
	let { grid: n, origin: r, reachCount: i } = e, { scratch: a, coords: o, ends: s } = n, c = new Float64Array(2 * i), l = new Float64Array(2 * i), u = 0, d = 0;
	for (let n = 0; n < i; n++) {
		let i = a.reach[n];
		for (let n = i * 2; n <= i * 2 + 1; n++) {
			let i = o[n * 2], f = o[n * 2 + 1];
			if (i === r.x && f === r.y) continue;
			let p = Aa(e, n), m = s[n];
			a.endHidden[m] === 0 && (a.endHidden[m] = Ua(e, i, f, p, t) ? 1 : 2), a.endHidden[m] === 1 ? l[d++] = p : c[u++] = p;
		}
	}
	return qa(c, u, l, d);
}
function to(e, t, n) {
	let { values: r, cast: i, length: a } = t, o = {
		plan: t,
		dx: new Float64Array(a),
		dy: new Float64Array(a),
		reach: new Float64Array(a),
		wall: new Int32Array(a).fill(-1)
	}, s = 0;
	for (let t = 0; t < a; t++) {
		let a = r[t], c = Math.cos(a), l = Math.sin(a);
		if (o.dx[t] = c, o.dy[t] = l, !i[t]) continue;
		let u = s < 64 && a === Ga(s) ? n[s++] : Pa(e, a, e.radius, c, l);
		o.reach[t] = u.t, o.wall[t] = u.wall;
	}
	return o;
}
function no(e, t) {
	let { cast: n, length: r } = t.plan, i = 0;
	for (; !n[i];) i++;
	let a = i;
	do {
		let o = a + 1;
		for (; o < r && !n[o];) o++;
		o >= r && (o = i), ro(e, t, a, o), a = o;
	} while (a !== i);
}
function ro(e, t, n, r) {
	let { origin: i, radius: a } = e, { plan: { values: o, length: s }, dx: c, dy: l, reach: u, wall: d } = t, f = [n, r];
	for (; f.length > 0;) {
		let t = f.pop(), n = f.pop(), r = (t - n - 1 + s) % s;
		if (r === 0) continue;
		let p = {
			t: u[n],
			wall: d[n]
		}, m = {
			t: u[t],
			wall: d[t]
		};
		if (Ja(e, p, m) && Ya(o[n], o[t], t < n) && Xa(e, o[n], o[t])) {
			let r = Za(e, {
				x: i.x + c[n] * p.t,
				y: i.y + l[n] * p.t
			}, {
				x: i.x + c[t] * m.t,
				y: i.y + l[t] * m.t
			}, p.wall >= 0 ? p.wall : m.wall);
			for (let i = (n + 1) % s; i !== t; i = (i + 1) % s) u[i] = Qa(e, r, o[i], c[i], l[i]);
			continue;
		}
		let h = (n + 1 + Math.floor((r - 1) / 2)) % s, g = Pa(e, o[h], a, c[h], l[h]);
		u[h] = g.t, d[h] = g.wall, f.push(n, h, h, t);
	}
}
function io(e, { plan: t, dx: n, dy: r, reach: i }) {
	let a = [];
	for (let o = 0; o < t.length; o++) {
		let s = e.x + n[o] * i[o], c = e.y + r[o] * i[o];
		for (let e = 0; e < t.counts[o]; e++) a.push({
			x: s,
			y: c
		});
	}
	return a;
}
// src/core/map/vendor/atlas-lighting/app/vision/visibility.ts
var ao = 64, oo = 1e-5;
function so(e, t, n, r) {
	let i = n * n;
	return e.filter((e) => na(e, t, i, r));
}
function co(e, t, n, r, i) {
	let a = $a(e, t, n, i) ?? uo(e, t, n, i).polygon;
	return r && r.angle < 2 * Math.PI ? Ni(e, a, r) : a;
}
function lo(e, t, n, r) {
	return uo(e, t, n, r, !0);
}
function uo(e, t, n, r, i = !1) {
	let a = so(n, e, t, r), o = a.some((e) => e.limited), s = [], c = [], l = [];
	for (let e = 0; e < ao; e++) l.push(-Math.PI + 2 * Math.PI * e / ao);
	for (let t of a) for (let n of [t.p1, t.p2]) {
		if (n.x === e.x && n.y === e.y) continue;
		let t = u(e, n);
		l.push(t - oo, t, t + oo);
	}
	let d = o ? ii(a.filter((e) => e.limited)) : null;
	if (d) for (let t of [...fi(a), ...d.points]) {
		let n = u(e, t);
		l.push(n - oo, n, n + oo);
	}
	l.sort((e, t) => e - t);
	let f = Ui(e, a), p = f.filter((e) => e.wraps), m = f.filter((e) => !e.wraps).sort((e, t) => e.from - t.from), h = 0, g = [];
	return {
		polygon: l.map((n) => {
			for (; h < m.length && m[h].from <= n + 1e-4;) g.push(m[h++]);
			g = g.filter((e) => e.to >= n - Vi);
			let r = Math.cos(n), a = Math.sin(n), o = t;
			s.length = 0;
			let l = (t) => {
				if (d && t.limited) {
					let n = ui(e, r, a, t);
					n && s.push(n);
				} else o = Math.min(o, yt(e, n, t.p1, t.p2));
			};
			for (let e of g) l(e.wall);
			for (let e of p) Gi(e, n) && l(e.wall);
			let u = d ? di(s, d) : null, f = null;
			if (u !== null && u.t < o && (o = u.t, f = u.walls), i) {
				let e = s.reduce((e, t) => t.t < e.t ? t : e, fo);
				e.t >= t ? (o = t, f = null) : e.t > o && (o = e.t, f = s.filter((t) => t.t === e.t).map((e) => e.wall));
			}
			return c.push(f), {
				x: e.x + r * o,
				y: e.y + a * o
			};
		}),
		stops: c
	};
}
var fo = { t: Infinity };
function po(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let a = t[r], o = t[i];
		a.y > e.y != o.y > e.y && e.x < (o.x - a.x) * (e.y - a.y) / (o.y - a.y) + a.x && (n = !n);
	}
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightArea.ts
function mo(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let { x: a, y: o } of e) t = Math.min(t, a), n = Math.min(n, o), r = Math.max(r, a), i = Math.max(i, o);
	return [
		t,
		n,
		r - t,
		i - n
	];
}
function ho(e, t) {
	let n = 0;
	for (let r of e) n = Math.max(n, Math.hypot(r.x - t.x, r.y - t.y));
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightingObjects.ts
var go = /* @__PURE__ */ new WeakMap(), _o = (e) => typeof e == "number" && Number.isFinite(e);
function vo(e) {
	return kr(e) ? (go.has(e) || go.set(e, yo(e)), go.get(e) ?? null) : null;
}
function yo(e) {
	let t = (e) => kr(e) && _o(e.x) && _o(e.y);
	if (typeof e.id != "string" || !t(e.p1) || !t(e.p2)) return null;
	let { locked: n, blocks: r, limited: i, ...a } = e, o = (e) => e === void 0 || e === !0, s = r === "sight" || r === "light" || r === "movement";
	return o(n) && i === void 0 && (r === void 0 || s) ? e : {
		...a,
		...n === !0 && { locked: n },
		...s && { blocks: r }
	};
}
// src/core/map/vendor/atlas-lighting/app/vision/wallList.ts
var bo = /* @__PURE__ */ new WeakMap();
function xo(e) {
	let t = bo.get(e);
	return t || (t = Object.values(e).flatMap((e) => vo(e) ?? []), bo.set(e, t)), t;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEnds.ts
var So = 10;
function Co(e, t, n, { skip: r, avoid: i = [], also: a = [] } = {}) {
	let o = xo(t).flatMap((e) => r?.has(e.id) ? [] : [e.p1, e.p2]), s = null, c = So / n;
	for (let t of [...o, ...a]) {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		n <= c && !i.some((e) => To(e, t)) && (c = n, s = t);
	}
	return s ? {
		x: s.x,
		y: s.y
	} : null;
}
function wo(e, t) {
	return xo(t).flatMap((t) => [...To(t.p1, e) ? [{
		wallId: t.id,
		end: "p1"
	}] : [], ...To(t.p2, e) ? [{
		wallId: t.id,
		end: "p2"
	}] : []]);
}
function To(e, t) {
	return Math.abs(e.x - t.x) < 2 && Math.abs(e.y - t.y) < 2;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEdits.ts
function Eo(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = n * n + r * r;
	return i === 0 ? null : ((t.x - e.p1.x) * n + (t.y - e.p1.y) * r) / i;
}
function Do(e, t) {
	if (e.length <= 2) return [...e];
	let n = e[0], r = e[e.length - 1], i = 0, a = 0;
	for (let t = 1; t < e.length - 1; t++) {
		let o = Math.sqrt(g(e[t], n, r));
		o > i && (i = o, a = t);
	}
	if (i <= t) return [n, r];
	let o = Do(e.slice(0, a + 1), t), s = Do(e.slice(a), t);
	return [...o.slice(0, -1), ...s];
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallJoints.ts
var Oo = Math.sin(Math.PI / 180);
function ko(e) {
	let { id: t, kind: n, ...r } = e;
	return r;
}
function Ao(e, t, n) {
	let r = To(t.p1, n) ? t.p2 : t.p1;
	return To(e.p2, n) ? {
		...e,
		p2: r
	} : {
		...e,
		p1: r
	};
}
function jo(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(n, r) * Math.hypot(i, a);
	return o > 0 && Math.abs(n * a - r * i) / o < Oo;
}
function Mo(e, t) {
	let n = e[t];
	if (!n || n.type !== "door" && n.type !== "secret-door") return null;
	let { closed: r, locked: i, ...a } = ko(n), o = {
		...a,
		type: "solid"
	}, s = [t];
	for (let r of [n.p1, n.p2]) {
		let n = wo(r, e).filter((e) => e.wallId !== t), i = n.length === 1 ? e[n[0].wallId] : void 0;
		i && i.type === "solid" && jo(i, o) && (o = Ao(ko(i), o, r), s.push(i.id));
	}
	return {
		remove: s,
		add: [o]
	};
}
// src/core/map/wall-edits.ts
var No = () => ({
	create: [],
	update: [],
	remove: []
}), Po = [
	{
		id: "wall",
		label: "实墙"
	},
	{
		id: "door",
		label: "门"
	},
	{
		id: "secret",
		label: "暗门"
	},
	{
		id: "window",
		label: "窗"
	},
	{
		id: "terrain",
		label: "地形墙"
	},
	{
		id: "oneway",
		label: "单向墙"
	},
	{
		id: "ethereal",
		label: "可穿过的墙"
	}
], Fo = {
	door: 0,
	ds: 0,
	move: 20,
	sight: 20,
	light: 20,
	sound: 20,
	dir: 0
};
function Io(e, t) {
	return e === "door" ? {
		...Fo,
		door: 1
	} : e === "secret" ? {
		...Fo,
		door: 2
	} : e === "window" ? {
		...Fo,
		sight: 30,
		light: 30,
		threshold: {
			light: 2 * t,
			sight: 2 * t,
			attenuation: !0
		}
	} : e === "terrain" ? {
		...Fo,
		sight: 10,
		light: 10,
		sound: 10
	} : e === "oneway" ? {
		...Fo,
		dir: 1
	} : e === "ethereal" ? {
		...Fo,
		move: 0,
		sound: 0
	} : { ...Fo };
}
var Lo = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), Ro = (e, t) => [
	e.x,
	e.y,
	t.x,
	t.y
];
function zo(e, t, n, r, i) {
	let a = e.map(Lo);
	return a.slice(1).flatMap((e, o) => {
		let s = a[o];
		return s.x === e.x && s.y === e.y ? [] : [{
			_id: r(),
			c: Ro(s, e),
			...Io(t, n),
			...i ? { levels: [i] } : {}
		}];
	});
}
function Bo(e, t) {
	let n = e.reduce((e, t) => e + t.c[0] * t.c[3] - t.c[2] * t.c[1], 0), r = "line" in t ? t.line : t.area === "out" == n > 0 ? "left" : "right";
	return e.map((e) => {
		let t = e.c[2] - e.c[0], n = e.c[3] - e.c[1], i = r === "left" ? {
			x: n,
			y: -t
		} : {
			x: -n,
			y: t
		}, a = O({
			...e,
			dir: 1
		});
		return {
			...e,
			dir: a && a.x * i.x + a.y * i.y > 0 ? 1 : 2
		};
	});
}
var Vo = (e, t) => Do(e, t), Ho = (e, t = "solid") => {
	let n = D(e);
	return n ? {
		id: e._id,
		kind: "wall",
		type: t,
		p1: {
			x: n[0],
			y: n[1]
		},
		p2: {
			x: n[2],
			y: n[3]
		}
	} : null;
}, Uo = (e, t = () => "solid") => Object.fromEntries(e.flatMap((e) => {
	let n = Ho(e, t(e));
	return n ? [[e._id, n]] : [];
})), Wo = (e, t, n, r = []) => Co(t, Uo(e), n, { also: r });
function Go(e, t, n) {
	let r = null, i = n;
	for (let n of e) {
		let e = Ho(n);
		if (!e) continue;
		let a = Math.max(0, Math.min(1, Eo(e, t) ?? 0)), o = {
			x: e.p1.x + a * (e.p2.x - e.p1.x),
			y: e.p1.y + a * (e.p2.y - e.p1.y)
		}, s = Math.hypot(t.x - o.x, t.y - o.y);
		s <= i && (i = s, r = {
			wall: n,
			at: o
		});
	}
	return r;
}
var Ko = (e, t) => {
	let n = T(e).levels, r = T(t).levels;
	return !n.length || !r.length || n.some((e) => r.includes(e));
};
function qo(e) {
	let { _id: t, c: n, door: r, ds: i, animation: a, doorSound: o, ...s } = e, { door: c, ds: l, levels: u, ...d } = T(e), f = (e) => Array.isArray(e) ? e.map(f) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, f(e[t])])) : e;
	return JSON.stringify(f({
		...s,
		...d,
		levels: [...u].sort()
	}));
}
var Jo = (e) => ({
	x: e.c[2] - e.c[0],
	y: e.c[3] - e.c[1]
}), Yo = (e, t) => {
	let n = Jo(e), r = Jo(t), i = Math.hypot(n.x, n.y) * Math.hypot(r.x, r.y);
	return i > 0 && Math.abs(n.x * r.y - n.y * r.x) / i < Math.sin(Math.PI / 180);
};
function Xo(e, t, n) {
	let r = e.find((e) => e._id === t), i = No();
	if (!r || !Ho(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || Ko(e, r)), o = Uo(a), s = o[t], c = [s.p1, s.p2].flatMap((e) => {
		let n = wo(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)).filter((e) => Yo(e, r));
		return n.length ? [n] : [];
	});
	if (!c.length) return {
		...i,
		remove: [t]
	};
	let l = (e) => !T(e).door && !n.has(e._id) && qo(e) === qo(r) && (!T(r).dir || Jo(e).x * Jo(r).x + Jo(e).y * Jo(r).y > 0), { animation: u, doorSound: d, ...f } = r, p = {
		...f,
		door: 0,
		ds: 0
	};
	if (n.has(t) || !c.every((e) => e.length === 1 && l(e[0]))) return {
		...i,
		update: [p]
	};
	let m = new Set(c.map((e) => e[0]._id)), h = Mo(Uo(a, (e) => m.has(e._id) ? "solid" : "door"), t), g = a.find((e) => e._id === h.remove.find((e) => e !== t)), _ = h.add[0];
	return {
		create: [],
		update: [{
			...g,
			c: Ro(_.p1, _.p2)
		}],
		remove: h.remove.filter((e) => e !== g._id)
	};
}
function Zo(e, t, n) {
	let r = Lo(n), i = No();
	for (let { wallId: n, end: a } of wo(t, Uo(e))) {
		let t = e.find((e) => e._id === n), o = [...t.c];
		if (o.splice(a === "p1" ? 0 : 2, 2, r.x, r.y), To({
			x: o[0],
			y: o[1]
		}, {
			x: o[2],
			y: o[3]
		})) return null;
		i.update.push({
			...t,
			c: o
		});
	}
	return i;
}
var Qo = (e) => ({
	...e,
	dir: T(e).dir === 1 ? 2 : 1
}), $o = (e) => Math.hypot(e.c[2] - e.c[0], e.c[3] - e.c[1]);
function es(e, t, n) {
	let r = Ho(e);
	if (!r) return null;
	let i = r.p2.x - r.p1.x, a = r.p2.y - r.p1.y, o = (e) => Lo({
		x: r.p1.x + e * i,
		y: r.p1.y + e * a
	}), s = Math.max(0, Math.min(1, Eo(r, t) ?? 0));
	if (!n || n.type !== 1 || !(n.size > 0)) return o(s);
	let c = [];
	for (let [e, t, o] of [[
		r.p1.x,
		i,
		n.x ?? 0
	], [
		r.p1.y,
		a,
		n.y ?? 0
	]]) {
		if (!t) continue;
		let r = Math.min(e, e + t), i = Math.max(e, e + t);
		for (let a = o + Math.ceil((r - o) / n.size) * n.size; a <= i; a += n.size) c.push((a - e) / t);
	}
	let l = c.filter((e) => e > 0 && e < 1);
	return o(l.length ? l.reduce((e, t) => Math.abs(t - s) < Math.abs(e - s) ? t : e) : s);
}
function ts(e, t, n) {
	let r = es(e, t, null);
	if (!r) return { error: "end" };
	let [i, a, o, s] = e.c;
	if (r.x === i && r.y === a || r.x === o && r.y === s) return { error: "end" };
	let c = [
		i,
		a,
		r.x,
		r.y
	], l = [
		r.x,
		r.y,
		o,
		s
	], [u, d] = Math.hypot(o - r.x, s - r.y) > Math.hypot(r.x - i, r.y - a) ? [l, c] : [c, l];
	return {
		create: [{
			...structuredClone(e),
			_id: n(),
			c: d
		}],
		update: [{
			...structuredClone(e),
			c: u
		}],
		remove: []
	};
}
function ns(e, t, n) {
	let r = wo(t, Uo(e));
	if (r.length !== 2) return { error: "junction" };
	let [i, a] = r.map((t) => e.find((e) => e._id === t.wallId));
	if (n.has(i._id) && n.has(a._id)) return { error: "noted" };
	let o = n.has(i._id) ? i : n.has(a._id) ? a : $o(i) >= $o(a) ? i : a, s = o === i ? a : i, c = (e) => r.find((t) => t.wallId === e._id).end, l = (e) => c(e) === "p1" ? [e.c[2], e.c[3]] : [e.c[0], e.c[1]], u = c(o) === "p1" ? [...l(s), ...l(o)] : [...l(o), ...l(s)], d = (e, t) => {
		let n = T(e).dir;
		return !n || t ? n : 3 - n;
	}, f = qo(i) === qo(a) && T(i).door === T(a).door && T(i).ds === T(a).ds, p = (e, t) => ({
		...e,
		dir: d(e, t)
	}), m = p(o, !0), h = p(s, c(s) !== c(o));
	return (qo(m) !== qo(h) || T(m).door !== T(h).door || T(m).ds !== T(h).ds) && (!f || T(i).dir) || u[0] === u[2] && u[1] === u[3] ? { error: "differs" } : {
		create: [],
		update: [{
			...o,
			c: u
		}],
		remove: [s._id]
	};
}
function rs(e, t, n) {
	let r = e.find((e) => e._id === t), i = No();
	if (!r || !Ho(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || Ko(e, r)), o = Uo(a), s = o[t], c = [s.p1, s.p2].map((e) => wo(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)));
	if (!c[0].length && !c[1].length) return {
		...i,
		remove: [t]
	};
	let [l, u] = c.map((e) => e.length === 1 && Yo(e[0], r) ? e[0] : null), { threshold: d, ...f } = r, p = {
		...f,
		...Io("wall", 0)
	};
	if (n.has(t) || !l || !u || T(l).door || T(u).door || qo(l) !== qo(u) || n.has(l._id) && n.has(u._id)) return {
		...i,
		update: [p]
	};
	let m = n.has(l._id) ? l : n.has(u._id) ? u : $o(l) >= $o(u) ? l : u, h = m === l ? u : l, g = (e, t) => Math.hypot(e.c[0] - t.x, e.c[1] - t.y) > Math.hypot(e.c[2] - t.x, e.c[3] - t.y) ? [e.c[0], e.c[1]] : [e.c[2], e.c[3]], _ = m === l ? s.p1 : s.p2, v = m === l ? s.p2 : s.p1, y = g(m, _), b = g(h, v), x = y[0] === m.c[0] && y[1] === m.c[1];
	return {
		create: [],
		update: [{
			...m,
			c: x ? [...y, ...b] : [...b, ...y]
		}],
		remove: [t, h._id]
	};
}
function is(e) {
	let t = T(e), n = (e) => [
		e.door,
		e.move,
		e.sight,
		e.light,
		e.sound,
		+!!e.dir
	].join();
	return Po.find((e) => n(T(Io(e.id, 0))) === n(t))?.id ?? null;
}
function as(e, t) {
	let n = e.find((e) => e._id === t), r = Uo(e);
	if (!n || !r[t]) return n ? [t] : [];
	let i = (e) => `${Me(e)}|${ee(e)}`, a = [t], o = new Set(a);
	for (let s of [r[t].p1, r[t].p2]) {
		let c = t, l = s;
		for (;;) {
			let t = wo(l, r);
			if (t.length !== 2) break;
			let s = t.find((e) => e.wallId !== c), u = s && e.find((e) => e._id === s.wallId);
			if (!u || o.has(u._id) || i(u) !== i(n)) break;
			o.add(u._id), a.push(u._id), c = u._id, l = s.end === "p1" ? r[u._id].p2 : r[u._id].p1;
		}
	}
	return a;
}
// src/core/map/wall-door.ts
var os = {
	junction: "这里有岔口，门要避开它",
	opening: "这里已经有门窗，用【选择】改",
	noted: "这段墙挂着笔记，先解除或换个地方",
	differs: "这几段墙的设置不一样",
	apart: "两头要在同一串墙上",
	unclear: "这样放会和墙叠在一起，沿着墙拖，或换个地方"
}, ss = (e, t) => Math.hypot(t.x - e.x, t.y - e.y), cs = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
}), ls = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), us = (e) => Object.fromEntries(e.flatMap((e) => {
	let t = D(e);
	return t ? [[e._id, {
		id: e._id,
		kind: "wall",
		type: "solid",
		p1: {
			x: t[0],
			y: t[1]
		},
		p2: {
			x: t[2],
			y: t[3]
		}
	}]] : [];
})), ds = (e, t, n) => {
	let r = t.x - e.x, i = t.y - e.y, a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((n.x - e.x) * r + (n.y - e.y) * i) / a)) : 0;
	return {
		t: o,
		d: Math.hypot(n.x - e.x - o * r, n.y - e.y - o * i)
	};
};
function fs(e, t, n) {
	let r = new Map(e.map((e) => [e._id, e])), i = t[n], a = /* @__PURE__ */ new Set([n]), o = !1, s = (e, n) => {
		let i = [];
		for (;;) {
			let s = wo(e, t);
			if (s.length !== 2) return {
				steps: i,
				junction: s.length > 2
			};
			let c = s.find((e) => e.wallId !== n);
			if (!c) return {
				steps: i,
				junction: !1
			};
			if (a.has(c.wallId)) return o = !0, {
				steps: i,
				junction: !1
			};
			a.add(c.wallId);
			let l = t[c.wallId], u = c.end === "p1" ? l.p1 : l.p2, d = c.end === "p1" ? l.p2 : l.p1;
			i.push({
				w: r.get(c.wallId),
				from: u,
				to: d
			}), n = c.wallId, e = d;
		}
	}, c = s(i.p2, n), l = o ? {
		steps: [],
		junction: !1
	} : s(i.p1, n), u = [
		...l.steps.reverse().map((e) => ({
			w: e.w,
			from: e.to,
			to: e.from
		})),
		{
			w: r.get(n),
			from: i.p1,
			to: i.p2
		},
		...c.steps
	], d = 0;
	return {
		links: u.map((e) => {
			let t = ss(e.from, e.to), n = {
				...e,
				s: d,
				len: t
			};
			return d += t, n;
		}),
		total: d,
		closed: o,
		head: l.junction,
		tail: c.junction
	};
}
var ps = (e, t) => {
	let n = e.closed ? (t % e.total + e.total) % e.total : Math.max(0, Math.min(e.total, t)), r = e.links.find((e) => n <= e.s + e.len) ?? e.links.at(-1);
	return {
		p: cs(r.from, r.to, r.len ? (n - r.s) / r.len : 0),
		link: r
	};
};
function ms(e, t) {
	let n = {
		s: 0,
		d: Infinity
	};
	for (let r of e.links) {
		let e = ds(r.from, r.to, t);
		e.d < n.d && (n = {
			s: r.s + e.t * r.len,
			d: e.d
		});
	}
	return n;
}
var hs = (e, t, n, r) => e.flatMap((e) => {
	let i = t[e._id], a = i ? ds(i.p1, i.p2, n).d : Infinity;
	return a <= r ? [{
		w: e,
		d: a
	}] : [];
}).sort((e, t) => e.d - t.d).map((e) => e.w);
function gs(e, t, n, r, i, a) {
	let o = (n - t) / 10, s = e.closed ? [
		-e.total,
		0,
		e.total
	].flatMap((t) => e.links.map((e) => ({
		...e,
		s: e.s + t
	}))) : e.links, c = 1e-6, l = s.filter((e) => e.s + e.len > t + c && e.s < n - c);
	if (!l.length) return {
		error: "unclear",
		ghost: {
			from: ps(e, t).p,
			to: ps(e, n).p
		}
	};
	if (!a) {
		let e = l[0], r = l.at(-1);
		t - e.s < o && (t = e.s), r.s + r.len - n < o && (n = r.s + r.len);
	}
	l = s.filter((e) => e.s + e.len > t + c && e.s < n - c);
	let u = ls(ps(e, t).p), d = ls(ps(e, n).p), f = {
		from: u,
		to: d
	}, p = (e) => ({
		error: e,
		ghost: f
	});
	if (l.some((e) => T(e.w).door || Me(e.w) === "window")) return p(i.limited && l.some((e) => T(e.w).door === 2) ? "differs" : "opening");
	let m = (e) => {
		let t = e.w.c, n = Math.hypot(t[0] - e.from.x, t[1] - e.from.y) < 1, r = T(e.w).dir;
		return {
			...e.w,
			dir: !r || n ? r : 3 - r
		};
	};
	if (new Set(l.map((e) => qo(m(e)))).size > 1) return p("differs");
	if (u.x === d.x && u.y === d.y) return p("unclear");
	let h = (e) => t <= e.s + .5 && n >= e.s + e.len - .5, g = l.length === 1 && h(l[0]);
	if (!g && l.some((e) => h(e) && i.noted.has(e.w._id))) return p("noted");
	let _ = {
		create: [],
		update: [],
		remove: []
	}, v = l.reduce((e, r) => Math.abs(r.s + r.len / 2 - (t + n) / 2) < Math.abs(e.s + e.len / 2 - (t + n) / 2) ? r : e), y = (e, t, n) => Math.hypot(e.w.c[0] - e.from.x, e.w.c[1] - e.from.y) < 1 ? [
		t.x,
		t.y,
		n.x,
		n.y
	] : [
		n.x,
		n.y,
		t.x,
		t.y
	];
	for (let e of l) {
		let r = [t - e.s > .5 ? [e.from, u] : null, e.s + e.len - n > .5 ? [d, e.to] : null].filter((e) => !!e).filter(([e, t]) => e.x !== t.x || e.y !== t.y).sort((e, t) => ss(t[0], t[1]) - ss(e[0], e[1]));
		r.length ? r.forEach(([t, n], r) => {
			let a = {
				...structuredClone(e.w),
				c: y(e, t, n)
			};
			r === 0 ? _.update.push(a) : _.create.push({
				...a,
				_id: i.newId()
			});
		}) : g || _.remove.push(e.w._id);
	}
	let b = Io(r, i.distance), x = r === "window" ? {
		sight: b.sight,
		light: b.light,
		threshold: b.threshold
	} : {
		door: b.door,
		ds: 0
	}, S = {
		...structuredClone(v.w),
		...x,
		c: y(v, u, d),
		_id: g ? v.w._id : i.newId()
	};
	return (g ? _.update : _.create).push(S), {
		edit: _,
		door: {
			from: u,
			to: d
		},
		path: [
			u,
			...l.slice(1).map((e) => ls(e.from)),
			d
		]
	};
}
function _s(e, t, n, r) {
	let i = us(e);
	if ("run" in t) {
		let a = t.run.filter((e) => i[e]);
		if (!a.length) return null;
		let o = fs(e, i, a[0]), s = new Set(a), c = o.links.flatMap((e, t) => s.has(e.w._id) ? [t] : []), l = o.links[c[0]], u = o.links[c.at(-1)], d = {
			from: ls(l.from),
			to: ls(u.to)
		}, f = c.filter((e, t) => t > 0 && e !== c[t - 1] + 1).length, p = o.closed && f === 1 && c[0] === 0 && c.at(-1) === o.links.length - 1;
		if (c.length !== s.size || f && !p) return {
			error: "apart",
			ghost: d
		};
		if (!p) return gs(o, l.s, u.s + u.len, n, r, !0);
		let m = c.findIndex((e, t) => t > 0 && e !== c[t - 1] + 1), h = o.links[c[m]], g = o.links[c[m - 1]];
		return gs(o, h.s - o.total, g.s + g.len, n, r, !0);
	}
	if ("at" in t) {
		let a = hs(e, i, t.at, r.tolerance)[0];
		if (!a) return null;
		let o = fs(e, i, a._id), s = ms(o, t.at).s, c = r.width, l = s - c / 2, u = s + c / 2;
		if (r.grid) {
			let e = (e) => {
				let { p: t, link: n } = ps(o, e), i = es(n.w, t, r.grid);
				return i ? n.s + ss(n.from, i) : e;
			}, t = e(l), n = e(u), i = (e, t) => ss(ps(o, e).p, ps(o, t).p);
			n - t > 1 && i(t, n) >= Math.min(c, i(l, u) * 1.2) * .75 && ([l, u] = [t, n]);
		}
		if (o.total <= u - l) return gs(o, 0, o.total, n, r, !0);
		if (!o.closed) {
			let e = u - l, t = e / 10;
			if (l < -t && o.head || u > o.total + t && o.tail) return {
				error: "junction",
				ghost: {
					from: ls(ps(o, l).p),
					to: ls(ps(o, u).p)
				}
			};
			l < 0 && ([l, u] = [0, e]), u > o.total && ([l, u] = [o.total - e, o.total]);
		}
		for (let e = 0; e < 12 && ss(ps(o, l).p, ps(o, u).p) < c * .6; e++) {
			let e = l - c * .05, t = u + c * .05;
			if (o.closed ? t - e >= o.total / 2 : e < 0 || t > o.total) break;
			l = e, u = t;
		}
		return gs(o, l, u, n, r, !1);
	}
	return vs(e, i, t.from, t.to, n, r);
}
function vs(e, t, n, r, i, a) {
	let o = ss(n, r), s = {
		from: ls(n),
		to: ls(r)
	};
	if (o < 1) return {
		error: "unclear",
		ghost: s
	};
	let c = (n) => hs(e, t, n, a.tolerance).length > 0, l = a.tolerance * 1.5 / o, u = !1;
	for (let e = l; e <= 1 - l && !u; e += Math.max(l / 4, .001)) u = c(cs(n, r, e));
	let d = hs(e, t, n, a.tolerance), f = hs(e, t, r, a.tolerance), p = Object.values(t).flatMap((e) => [e.p1, e.p2]), m = (e) => p.find((t) => ss(t, e) <= a.tolerance) ?? null;
	for (let s of d) {
		let c = fs(e, t, s._id), l = ms(c, n), d = ms(c, r);
		if (l.d > a.tolerance || d.d > a.tolerance) continue;
		let [f, p] = l.s <= d.s ? [l.s, d.s] : [d.s, l.s];
		if (c.closed && p - f > c.total / 2 && ([f, p] = [p - c.total, f]), !u && (p - f > o * 2 || m(n) && m(r) && wo(m(n), t).length === 1 && wo(m(r), t).length === 1) || p - f < 1) continue;
		let h = (e) => {
			let { link: t } = ps(c, e), n = ((e - t.s) % c.total + c.total) % c.total;
			return n < a.tolerance ? e - n : t.len - n < a.tolerance ? e + t.len - n : e;
		};
		return gs(c, h(f), h(p), i, a, !1);
	}
	if (u) return {
		error: d.length && f.length ? "apart" : "unclear",
		ghost: s
	};
	let h = (e, t) => t.length > 0 && !m(e);
	if (!d.some((n) => ms(fs(e, t, n._id), r).d <= a.tolerance) && h(n, d) && h(r, f)) return {
		error: "apart",
		ghost: s
	};
	let g = m(n) ?? n, _ = m(r) ?? r, v = zo([g, _], i, a.distance, a.newId);
	return v.length ? {
		edit: {
			create: v,
			update: [],
			remove: []
		},
		door: {
			from: ls(g),
			to: ls(_)
		}
	} : {
		error: "unclear",
		ghost: s
	};
}
function ys(e, t, n, r, i) {
	let a = e.find((e) => e._id === t);
	if (!a) return null;
	let [o, s, c, l] = a.c, u = us(e), d = [{
		x: o,
		y: s
	}, {
		x: c,
		y: l
	}].flatMap((n) => wo(n, u).filter((e) => e.wallId !== t).map((t) => e.find((e) => e._id === t.wallId))).find((e) => !T(e).door && Me(e) !== "window");
	if (!d) return null;
	let f = T(a).door === 2 ? "secret" : T(a).door === 1 ? "door" : "window", p = "\0door", m = {
		...structuredClone(d),
		_id: p,
		c: [...a.c]
	}, h = e.map((e) => e._id === t ? m : e), g = us(h);
	if (!hs(h, g, r, i.tolerance).length) return null;
	let _ = fs(h, g, p), v = _.links.find((e) => e.w._id === p), y = ss(v.from, n) <= ss(v.to, n), b = y ? v.s : v.s + v.len, x = y ? _.links.filter((e) => e.s >= v.s - 1e-6) : _.links.filter((e) => e.s <= v.s + 1e-6), S = _.closed ? _.links.filter((e) => !x.includes(e)).map((e) => ({
		...e,
		s: e.s + (y ? _.total : -_.total)
	})) : [], C = ms({
		..._,
		links: [...x, ...S]
	}, r);
	if (C.d > i.tolerance) return null;
	let w = Math.min(b, C.s), E = Math.max(b, C.s);
	if (E - w > Math.max(v.len, ss(n, r)) * 2) return {
		error: "unclear",
		ghost: {
			from: ls(n),
			to: ls(r)
		}
	};
	let D = gs(_, w, E, f, i, !0);
	if ("error" in D) return D;
	let O = (e, t) => e.c[0] === t.x && e.c[1] === t.y || e.c[2] === t.x && e.c[3] === t.y, ee = [...D.edit.create, ...D.edit.update], te = ee.find((e) => O(e, D.door.from) && O(e, D.door.to) && !!(T(e).door || Me(e) === "window")), k = {
		...structuredClone(a),
		c: te.c
	}, ne = new Set(e.map((e) => e._id)), re = new Set(D.edit.remove), A = ee.filter((e) => e !== te).map((e) => e._id === p ? {
		...e,
		_id: i.newId()
	} : e), j = A.find((e) => !ne.has(e._id) && qo(e) === qo(d));
	if (j) {
		let n = [...e.filter((e) => e._id !== t && !re.has(e._id) && !A.some((t) => t._id === e._id)), ...A], r = (e, t) => n.filter((n) => O(n, {
			x: e,
			y: t
		})).length > 2, a = n.find((e) => e !== j && !T(e).door && Me(e) !== "window" && !i.noted.has(e._id) && qo(e) === qo(j) && Yo(e, j) && [0, 2].some((t) => O(j, {
			x: e.c[t],
			y: e.c[t + 1]
		}) && !r(e.c[t], e.c[t + 1])));
		if (a) {
			let e = [0, 2].find((e) => O(j, {
				x: a.c[e],
				y: a.c[e + 1]
			})), t = j.c[0] === a.c[e] && j.c[1] === a.c[e + 1] ? [j.c[2], j.c[3]] : [j.c[0], j.c[1]], n = {
				...a,
				c: e === 0 ? [
					...t,
					a.c[2],
					a.c[3]
				] : [
					a.c[0],
					a.c[1],
					...t
				]
			};
			A = [...A.filter((e) => e !== j && e._id !== a._id), n];
		}
	}
	return {
		door: D.door,
		path: D.path,
		edit: {
			update: [k, ...A.filter((e) => ne.has(e._id))],
			create: A.filter((e) => !ne.has(e._id)),
			remove: D.edit.remove.filter((e) => e !== p && e !== t)
		}
	};
}
// src/core/map/move-cost.ts
var bs = "difficultTerrain", xs = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Ss(e) {
	if (!xs(e) || !Array.isArray(e.behaviors)) return null;
	let t = {};
	for (let n of e.behaviors) if (xs(n) && n.type === "modifyMovementCost" && n.disabled !== !0 && xs(n.system) && xs(n.system.difficulties)) for (let [e, r] of Object.entries(n.system.difficulties)) typeof r == "number" && Number.isFinite(r) && (t[e] = Math.max(t[e] ?? 0, r));
	return Object.values(t).some((e) => e !== 1) ? t : null;
}
function Cs(e, t, n) {
	let r = (e) => {
		let r = !1;
		for (let i = 0, a = e.length - 1; i < e.length; a = i++) {
			let [o, s] = e[i], [c, l] = e[a];
			s > n != l > n && t < (c - o) * (n - s) / (l - s) + o && (r = !r);
		}
		return r;
	};
	return e.some((e) => e.reduce((e, t) => e !== r(t), !1));
}
function ws(e, t, n, r) {
	let i = null;
	for (let a of e) {
		let e = a.by ? a.by[n] : r ? void 0 : 2;
		e !== void 0 && Cs(a.polygons, t.x, t.y) && (i = i === null ? e : Math.max(i, e));
	}
	return i ?? 1;
}
// src/core/map/movement.ts
var Ts = (e) => typeof e == "number" && Number.isFinite(e) && e > 0 ? e : 0;
function Es(e, t) {
	if (!e || !t) return [];
	let n = Ts(t[e.modes[0]?.id ?? ""]);
	return e.modes.flatMap((e) => {
		let r = Ts(t[e.id]), i = r || (e.walkFallback ? n : 0);
		return i ? [{
			id: e.id,
			label: e.label,
			icon: e.icon,
			feet: i,
			surcharge: !r,
			airborne: !!e.airborne
		}] : [];
	});
}
function Ds(e, t, n) {
	return e.find((e) => e.id === n) ?? e.find((e) => e.id === t?.modes[0]?.id) ?? [...e].sort((e, t) => t.feet - e.feet)[0] ?? null;
}
var Os = (e) => [
	"ft",
	"feet",
	"foot",
	"尺",
	"英尺"
].includes(e.trim().toLowerCase()), ks = (e, t) => e <= t + 1e-6 ? "normal" : e <= t * 2 + 1e-6 ? "dash" : "over", As = 1e-6;
function js(e, t) {
	let n = new Float64Array(e.length * 4);
	return e.forEach((e, t) => n.set(e, t * 4)), {
		lines: n,
		gap: t
	};
}
function Ms(e, t, n, r, i, a, o) {
	let s = e - i, c = t - a, l = n * n + r * r, u = s * n + c * r;
	if (u >= 0) return null;
	let d = u * u - l * (s * s + c * c - o * o);
	if (d < 0) return null;
	let f = Math.max(0, (-u - Math.sqrt(d)) / l), p = s + n * f, m = c + r * f, h = Math.hypot(p, m);
	return h > 0 && p * n + m * r < -1e-9 * h * Math.sqrt(l) ? {
		t: f,
		nx: p / h,
		ny: m / h
	} : null;
}
function Ns(e, t, n, r, i, a, o, s, c) {
	let l = o - i, u = s - a, d = l * l + u * u, f = d > 0 ? Math.max(0, Math.min(1, ((e - i) * l + (t - a) * u) / d)) : 0, p = e - (i + l * f), m = t - (a + u * f), h = Math.hypot(p, m);
	if (h < c) return h === 0 || p * n + m * r >= -1e-9 * h * Math.hypot(n, r) ? null : {
		t: 0,
		nx: p / h,
		ny: m / h
	};
	let g = null, _ = (e) => {
		e !== null && e.t <= 1 && (g === null || e.t < g.t) && (g = e);
	};
	if (d > 0) {
		let f = Math.sqrt(d), p = Math.sign((e - i) * -u + (t - a) * l), m = -u / f * p, h = l / f * p, g = (e - i) * m + (t - a) * h, v = n * m + r * h;
		if (v < -1e-9 * Math.hypot(n, r)) {
			let o = Math.max(0, (g - c) / -v), s = ((e + n * o - i) * l + (t + r * o - a) * u) / d;
			s >= 0 && s <= 1 && _({
				t: o,
				nx: m,
				ny: h
			});
		}
		_(Ms(e, t, n, r, o, s, c));
	}
	return _(Ms(e, t, n, r, i, a, c)), g;
}
function Ps({ lines: e }, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y;
	if (!(Math.hypot(i, a) > As)) return null;
	let o = Math.min(t.x, n.x) - r, s = Math.max(t.x, n.x) + r, c = Math.min(t.y, n.y) - r, l = Math.max(t.y, n.y) + r, u = null;
	for (let n = 0; n < e.length; n += 4) {
		let d = e[n], f = e[n + 1], p = e[n + 2], m = e[n + 3];
		if (Math.max(d, p) < o || Math.min(d, p) > s || Math.max(f, m) < c || Math.min(f, m) > l) continue;
		let h = Ns(t.x, t.y, i, a, d, f, p, m, r);
		h !== null && (u === null || h.t < u.t) && (u = h);
	}
	return u;
}
function Fs(e, t, n) {
	return Ps(e, t, n, e.gap) === null;
}
// src/core/map/wall-collision.ts
function Is(e, t, n) {
	return e.flatMap((e) => {
		let i = l(e, n), a = D(i);
		if (!a || !r(i, t) || !Ne(i)) return [];
		let o = T(i);
		return [{
			id: String(e._id),
			seg: a,
			side: O(i),
			door: o.door,
			ds: o.ds
		}];
	});
}
function Ls(e, [t, n, r, i]) {
	let a = r - t, o = i - n, s = a * a + o * o, c = s ? Math.max(0, Math.min(1, ((e.x - t) * a + (e.y - n) * o) / s)) : 0;
	return Math.hypot(e.x - t - a * c, e.y - n - o * c);
}
var Rs = 1, zs = 2, Bs = 256, Vs = /* @__PURE__ */ new WeakMap();
function Hs(e, t, n) {
	if (e.length < 48) return e;
	let r = (e, t) => [Math.floor((Math.min(e, t) - zs) / Bs), Math.floor((Math.max(e, t) + zs) / Bs)], i = Vs.get(e);
	if (!i) {
		i = /* @__PURE__ */ new Map();
		for (let t of e) {
			let [e, n] = r(t.seg[0], t.seg[2]), [a, o] = r(t.seg[1], t.seg[3]);
			for (let r = e; r <= n; r++) for (let e = a; e <= o; e++) {
				let n = `${r},${e}`, a = i.get(n);
				a ? a.push(t) : i.set(n, [t]);
			}
		}
		Vs.set(e, i);
	}
	let [a, o] = r(t.x, n.x), [s, c] = r(t.y, n.y), l = /* @__PURE__ */ new Set();
	for (let e = a; e <= o; e++) for (let t = s; t <= c; t++) for (let n of i.get(`${e},${t}`) ?? []) l.add(n);
	return [...l];
}
function Us(e, t) {
	return e.filter((e) => (!e.side || (t.x - e.seg[0]) * e.side.x + (t.y - e.seg[1]) * e.side.y > 0) && Ls(t, e.seg) >= Rs);
}
var Ws = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
});
function Gs(e, t, n) {
	let r = Us(Hs(e, t, n), t), i = js(r.map((e) => e.seg), zs);
	if (!r.length || Fs(i, t, n)) return {
		at: n,
		by: null
	};
	let a = 0, o = 1;
	for (let e = 0; e < 32; e++) {
		let e = (a + o) / 2;
		Fs(i, t, Ws(t, n, e)) ? a = e : o = e;
	}
	let s = Ws(t, n, o);
	return {
		at: Ws(t, n, a),
		by: r.find((e) => !Fs(js([e.seg], zs), t, s)) ?? r[0]
	};
}
var Ks = (e, t, n) => Fs(js(Us(Hs(e, t, n), t).map((e) => e.seg), zs), t, n);
function qs(e, t, n, r, i = []) {
	let a = r * 3, o = Hs(e, {
		x: n.x - a,
		y: n.y - a
	}, {
		x: n.x + a,
		y: n.y + a
	}), s = (e) => o.reduce((t, n) => Math.min(t, Ls(e, n.seg)), Infinity), c = r * .92, l = (n) => s(n) >= c && Ks(e, t, n);
	if (l(n) && !i.length) return n;
	let u = i.find(l);
	if (u) return u;
	let d = Math.hypot(t.x - n.x, t.y - n.y) || 1, f = [n], p = n;
	for (let e = 0; e < 8; e++) {
		let e = null, r = c;
		for (let t of o) {
			let n = Ls(p, t.seg);
			n < r && (r = n, e = t);
		}
		if (!e) break;
		let [i, a, s, l] = e.seg, u = s - i, m = l - a, h = u * u + m * m, g = h ? Math.max(0, Math.min(1, ((p.x - i) * u + (p.y - a) * m) / h)) : 0, _ = p.x - i - u * g, v = p.y - a - m * g, y = Math.hypot(_, v), b = c - y + .5;
		p = y > .01 ? {
			x: p.x + _ / y * b,
			y: p.y + v / y * b
		} : {
			x: p.x + (t.x - n.x) / d * b,
			y: p.y + (t.y - n.y) / d * b
		}, f.push(p);
	}
	for (let e = r / 4; e <= Math.min(d, a); e += r / 4) f.push({
		x: n.x + (t.x - n.x) * e / d,
		y: n.y + (t.y - n.y) * e / d
	});
	let m = f.filter(l).sort((e, t) => Math.hypot(e.x - n.x, e.y - n.y) - Math.hypot(t.x - n.x, t.y - n.y))[0];
	if (m) return m;
	let h = n, g = s(n);
	for (let n of [...i, ...f]) {
		let r = s(n);
		r > g + .5 && Ks(e, t, n) && (h = n, g = r);
	}
	return h;
}
// src/core/map/vendor/atlas-lighting/app/grid/hexGeometry.ts
var Js = Math.sqrt(3);
function Ys(e) {
	return e === "hex-horizontal" || e === "hex-vertical";
}
function Xs(e) {
	return e === "hex-horizontal" ? "flat" : "pointy";
}
function Zs(e, t, n, r) {
	return {
		orientation: Xs(e),
		size: t,
		originX: n,
		originY: r
	};
}
function Qs(e) {
	return e / Js;
}
function $s(e) {
	let t = 2 * Qs(e.size);
	return e.orientation === "pointy" ? {
		width: e.size,
		height: t
	} : {
		width: t,
		height: e.size
	};
}
function ec(e) {
	let { width: t, height: n } = $s(e);
	return {
		x: e.originX + t / 2,
		y: e.originY + n / 2
	};
}
function tc(e, t) {
	let n = Qs(e.size), r = ec(e), i = t.x - r.x, a = t.y - r.y;
	return e.orientation === "pointy" ? {
		q: (Js / 3 * i - a / 3) / n,
		r: 2 / 3 * a / n
	} : {
		q: 2 / 3 * i / n,
		r: (-i / 3 + Js / 3 * a) / n
	};
}
function nc(e) {
	let t = -e.q - e.r, n = Math.round(e.q), r = Math.round(e.r), i = Math.round(t), a = Math.abs(n - e.q), o = Math.abs(r - e.r), s = Math.abs(i - t);
	return a > o && a > s ? n = -r - i : o > s && (r = -n - i), {
		q: n + 0,
		r: r + 0
	};
}
function rc(e, t) {
	return nc(tc(e, t));
}
function ic(e, t) {
	let n = e.q - t.q, r = e.r - t.r;
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
// src/core/map/vendor/atlas-lighting/app/grid/gridDistance.ts
var ac = 1e-6;
function oc(e, t, n) {
	let r = Math.abs(t - e) / n, i = Math.round(r);
	return Math.abs(r - i) < ac ? i : r;
}
function sc(e, t, n) {
	if (Ys(e.type)) {
		let n = Zs(e.type, e.size, e.offsetX ?? 0, e.offsetY ?? 0), r = t.map((e) => rc(n, e)), i = 0;
		for (let e = 1; e < r.length; e++) i += ic(r[e - 1], r[e]);
		return i;
	}
	let r = 0, i = 0, a = 0;
	for (let n = 1; n < t.length; n++) {
		let o = oc(t[n - 1].x, t[n].x, e.size), s = oc(t[n - 1].y, t[n].y, e.size);
		r += Math.abs(o - s), i += Math.min(o, s), a += Math.hypot(o, s);
	}
	switch (n) {
		case "euclidean": return a;
		case "alternating": return r + i + Math.floor(i / 2);
		case "equidistant": return r + i;
	}
}
// src/core/map/path-cost.ts
var cc = {
	type: "square",
	size: 1
};
function lc(e, t, n, r, i = 0) {
	if (r === "euclidean") return {
		cells: Math.hypot(e, t, n),
		walked: i
	};
	let [a, o, s] = [
		Math.abs(e),
		Math.abs(t),
		Math.abs(n)
	].sort((e, t) => t - e);
	if (r === "equidistant") return {
		cells: a,
		walked: i
	};
	let c = i + o + s / 2;
	return {
		cells: a + Math.floor(c / 2 + 1e-9) - Math.floor(i / 2 + 1e-9),
		walked: c
	};
}
function uc(e, t, n, r, i = !1, o = []) {
	let s = 0, c = 0, l = 0, u = he(e), d = fe(e), f = u && t[0] ? a(e, t[0]) : null;
	for (let i = 1; i < t.length; i++) {
		let p = t[i - 1], h = t[i], g = (o[i] ?? 0) - (o[i - 1] ?? 0), _ = (e) => ({
			x: p.x + (h.x - p.x) * e,
			y: p.y + (h.y - p.y) * e
		}), v = [], y;
		if (u) {
			let t = Math.max(1, Math.ceil(Math.hypot(h.x - p.x, h.y - p.y) / (d / 4)));
			for (let n = 1; n <= t; n++) {
				let i = a(e, _(n / t));
				f && i.i === f.i && i.j === f.j || (f = i, v.push(r(m(e, i))));
			}
			y = [v.length, 0];
		} else {
			let t = a(e, p), n = a(e, h);
			y = [Math.abs(n.j - t.j), Math.abs(n.i - t.i)];
			let i = Math.max(y[0], y[1]);
			for (let e = 1; e <= i; e++) v.push(r(_(e / i)));
		}
		let b = lc(y[0], y[1], g, n, l);
		l = b.walked, s += b.cells, v.length ? c += b.cells * (v.reduce((e, t) => e + t - 1, 0) / v.length) : b.cells && (c += b.cells * (r(h) - 1));
	}
	return {
		cells: s,
		cost: s + c + (i ? s : 0),
		extra: c
	};
}
function dc(e, t) {
	if (he(e)) return Ue(e, t);
	let n = fe(e);
	return sc(cc, t.map((e) => ({
		x: e.x / n,
		y: e.y / n
	})), e.diagonals ?? "equidistant");
}
// src/core/map/vendor/routinglib/pathfinder.ts
var fc = class {
	items = [];
	pushed = 0;
	less(e, t) {
		let n = this.items[e], r = this.items[t];
		return n.value.estimated < r.value.estimated || n.value.estimated === r.value.estimated && n.order < r.order;
	}
	swap(e, t) {
		let n = this.items[e];
		this.items[e] = this.items[t], this.items[t] = n;
	}
	push(e) {
		this.items.push({
			value: e,
			order: this.pushed++
		});
		for (let e = this.items.length - 1; e > 0;) {
			let t = e - 1 >> 1;
			if (!this.less(e, t)) break;
			this.swap(e, t), e = t;
		}
	}
	pop() {
		let e = this.items[0], t = this.items.pop();
		if (e && t && this.items.length) {
			this.items[0] = t;
			for (let e = 0;;) {
				let t = e * 2 + 1, n = t + 1, r = e;
				if (t < this.items.length && this.less(t, r) && (r = t), n < this.items.length && this.less(n, r) && (r = n), r === e) break;
				this.swap(e, r), e = r;
			}
		}
		return e?.value;
	}
}, pc = class {
	nextNodes = new fc();
	previousNodes = /* @__PURE__ */ new Set();
	best = /* @__PURE__ */ new Map();
	expanded = 0;
	space;
	constructor(e, t) {
		this.space = e, this.nextNodes.push({
			node: t,
			cost: 0,
			estimated: e.estimate(t),
			previous: null
		});
	}
	step() {
		let e = this.nextNodes.pop();
		for (; e && this.previousNodes.has(this.space.id(e.node));) e = this.nextNodes.pop();
		if (!e) return null;
		if (this.space.isTarget(e.node)) return e;
		this.previousNodes.add(this.space.id(e.node)), this.expanded++;
		for (let t of this.space.neighbors(e.node, (e) => this.previousNodes.has(e))) {
			let n = e.cost + this.space.cost(e.node, t), r = this.space.id(t);
			(this.best.get(r) ?? Infinity) <= n || (this.best.set(r, n), this.nextNodes.push({
				node: t,
				cost: n,
				estimated: n + this.space.estimate(t),
				previous: e
			}));
		}
	}
	postProcessResult(e) {
		let t = [], n = e;
		for (; n;) t.length >= 2 && this.space.shortcut(n.node, t[t.length - 1], t[t.length - 2]) && t.pop(), t.push(n.node), n = n.previous;
		return t.reverse();
	}
};
function mc(e) {
	let { from: t, to: n, grid: r, rule: i, blockers: o, multiplier: s } = e, c = !!r && he(r), l = r ? fe(r) : e.cell, u = c ? a(r, n) : {
		i: 0,
		j: 0
	}, d = c ? (() => {
		let e = m(r, u);
		return {
			x: n.x - e.x,
			y: n.y - e.y
		};
	})() : {
		x: 0,
		y: 0
	}, f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), h = (e) => {
		let t = `${e.i},${e.j}`, i = f.get(t);
		if (!i) {
			let a = c ? m(r, e) : {
				x: n.x + e.j * l,
				y: n.y + e.i * l
			};
			i = {
				id: t,
				i: e.i,
				j: e.j,
				at: {
					x: a.x + d.x,
					y: a.y + d.y
				}
			}, f.set(t, i);
		}
		return i;
	}, g = {
		id: "start",
		i: 0,
		j: 0,
		at: t
	}, _ = h(u), v = (t) => t.x >= 0 && t.y >= 0 && t.x <= e.width && t.y <= e.height, y = (e) => {
		let t = [];
		for (let n = -1; n <= 1; n++) for (let r = -1; r <= 1; r++) (n || r) && t.push(h({
			i: e.i + n,
			j: e.j + r
		}));
		if (!c) return t;
		let n = h(e).at, r = (e) => Math.hypot(e.at.x - n.x, e.at.y - n.y);
		return t.sort((e, t) => r(e) - r(t)).slice(0, 6);
	}, b = () => {
		if (c) {
			let e = a(r, {
				x: t.x - d.x,
				y: t.y - d.y
			});
			return [h(e), ...y(e)];
		}
		let e = Math.floor((t.y - n.y) / l), i = Math.floor((t.x - n.x) / l), o = [];
		for (let n = -1; n <= 2; n++) for (let r = -1; r <= 2; r++) {
			let a = h({
				i: e + n,
				j: i + r
			});
			Math.max(Math.abs(a.at.x - t.x), Math.abs(a.at.y - t.y)) <= l * 1.5 && o.push(a);
		}
		return o;
	}, x = (e) => {
		let t = p.get(e.id);
		return t === void 0 && p.set(e.id, t = s(e.at)), t;
	}, S = (e) => r ? uc(r, e, i, s).cost : e.reduce((t, n, r) => r ? t + Math.hypot(n.x - e[r - 1].x, n.y - e[r - 1].y) / l : 0, 0), C = i === "euclidean" ? Math.SQRT2 : i === "alternating" ? 1.5 : 1.0001, w = new pc({
		id: (e) => e.id,
		neighbors: (e, t) => (e === g ? b() : y(e)).filter((n) => !t(n.id) && v(n.at) && Ks(o, e.at, n.at)),
		cost: (e, t) => (e === g ? Math.hypot(t.at.x - e.at.x, t.at.y - e.at.y) / l : !c && e.i !== t.i && e.j !== t.j ? C : 1) * x(t),
		estimate: (e) => {
			let t = Math.abs(e.at.x - n.x) / l, r = Math.abs(e.at.y - n.y) / l;
			return (c || i === "euclidean" ? Math.hypot(t, r) : Math.max(t, r) + (i === "alternating" ? Math.min(t, r) * .5 : 0)) * 1.001;
		},
		isTarget: (e) => e === _,
		shortcut: (e, t, n) => Ks(o, e.at, n.at) && S([e.at, n.at]) <= S([
			e.at,
			t.at,
			n.at
		]) + 1e-6
	}, g), T = v(n) && y(u).some((e) => Ks(o, e.at, n)) ? void 0 : null;
	return {
		get expanded() {
			return w.expanded;
		},
		run(e) {
			for (; T === void 0;) {
				for (let e = 0; e < 32 && T === void 0; e++) {
					let e = w.step();
					e === null || w.expanded >= 8e3 ? T = null : e && (T = w.postProcessResult(e).map((e) => e === _ ? n : e.at));
				}
				if (e !== void 0 && performance.now() >= e) break;
			}
			return T;
		}
	};
}
// src/core/map/party-follow.ts
function hc(e, t) {
	let n = e[0] ? [e[0]] : [];
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r], o = Math.max(1, Math.round(Math.hypot(a.x - i.x, a.y - i.y) / t));
		for (let e = 1; e <= o; e++) n.push({
			x: i.x + (a.x - i.x) * e / o,
			y: i.y + (a.y - i.y) * e / o
		});
	}
	return n;
}
function gc(e, t, n = []) {
	let r = e.length - 1, i = r - t;
	if (i >= 0) return e.slice(0, i + 1);
	let a = n[t - r - 1];
	return r > 0 && a ? [a] : null;
}
// src/stores/map-movement.ts
var _c = (e) => e instanceof Error ? e.message : String(e), vc = Fe("map-movement", () => {
	let e = c(), t = ft(), n = (t) => (e.current?.walls ?? []).find((e) => e._id === t) ?? null;
	async function i(r, i) {
		let a = n(r);
		if (!a) return !1;
		let o = T(a);
		if (!o.door || o.ds === i || o.door === 2 && e.local?.sight === "limited") return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能开关门"), !1;
		let s = e.undoMark();
		try {
			await e.editWall(r, { ds: i });
		} catch (e) {
			return t.error(`门没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		it({ kind: "door" });
		let c = i === 1 ? mt.value?.actions.find((e) => e.door === r)?.go : void 0;
		if (c) {
			let t = e.undoMark(), n = await c();
			e.joinSteps(t);
			let r = e.undoMark();
			r && r !== t && n && ot.set(r, n);
		}
		return e.undoToast(i === 2 ? "门锁上了" : i === 1 ? "门开了" : o.ds === 2 ? "门解锁了" : "门关上了", s), !0;
	}
	let a = () => {
		let t = e.current?.grid;
		return {
			size: t?.size || 100,
			distance: t?.distance || 5
		};
	}, s = () => e.local?.sight === "limited", u = (t, n) => {
		let r = _(e.current);
		return {
			...t,
			c: [
				t.c[0] + n * r.x,
				t.c[1] + n * r.y,
				t.c[2] + n * r.x,
				t.c[3] + n * r.y
			]
		};
	}, d = () => (e.current?.walls ?? []).filter((t) => r(t, e.level?._id) && D(t)).map((e) => u(e, -1));
	function f() {
		let t = /* @__PURE__ */ new Set(), n = e.current?._id, r = (e) => {
			if (Array.isArray(e)) {
				e.forEach(r);
				return;
			}
			if (!e || typeof e != "object") return;
			let i = e;
			i.kind === "embedded" && i.field === "walls" && i.scene === n ? t.add(String(i.id)) : Object.values(i).forEach(r);
		};
		return r([e.wholeMap?.noteLinks, e.wholeMap?.relLinks]), t;
	}
	function p(t) {
		let n = e.scenes.find((e) => e._id === t.scene);
		if (!n) return [];
		let i = _(e.asWritten(n));
		return (n.walls ?? []).filter((e) => r(e, t.level) && D(e)).map((e) => ({
			...e,
			c: [
				e.c[0] - i.x,
				e.c[1] - i.y,
				e.c[2] - i.x,
				e.c[3] - i.y
			]
		}));
	}
	async function h(n, r, i) {
		if (e.readOnly) return t.error("这个窗口只能查看，不能改墙"), !1;
		if (!n.create.length && !n.update.length && !n.remove.length) return !1;
		let a = e.undoMark();
		try {
			await e.applyWallBatch(n, {
				canvas: !0,
				...i ? { scene: i } : {}
			});
		} catch (e) {
			return t.error(`墙没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		it({ kind: "walls" }), r && e.undoToast(r, a);
		let o = new Set([...n.create, ...n.update].map((e) => e._id)), s = e.sceneObjects.items.filter((e) => e.collection === "walls" && o.has(e.id) && !e.checked);
		return s.length && e.setHidden(s.reduce((e, t) => be(new Set(e), t, !0), [...e.hiddenKeys])), !0;
	}
	let g = (e = [], t = [], n = []) => ({
		update: e,
		create: t,
		remove: n
	}), v = (t) => ((t ? e.scenes.find((e) => e._id === t.scene) : e.current)?.levels?.length ?? 0) > 1 ? (t ? t.level : e.level?._id) ?? void 0 : void 0, y = (t) => t ? e.scenes.find((e) => e._id === t.scene)?.grid?.distance || 5 : a().distance, b = (e, t, n = {}) => {
		let r = zo(e, t, y(n.at), ye, v(n.at));
		return n.side && (r = Bo(r, n.side)), n.locked && (r = r.map((e) => T(e).door ? {
			...e,
			ds: 2
		} : e)), h(g([], r), null, n.at?.scene);
	};
	function S(t, n) {
		let r = e.scenes.find((e) => e._id === t.at.scene), i = r ? x(r) : null;
		return {
			tolerance: t.tolerance,
			width: i?.size || 100,
			distance: i?.distance || 5,
			noted: f(),
			limited: s(),
			grid: t.grid && i ? i : null,
			newId: n
		};
	}
	let C = (e, t, n) => _s(p(n.at), e, t, S(n, () => "preview"));
	async function w(e, t, n) {
		if (!e) return null;
		if ("error" in e) return { error: e.error };
		let r = v(t.at), { from: i, to: a } = e.door, o = (e) => e.c[0] === i.x && e.c[1] === i.y && e.c[2] === a.x && e.c[3] === a.y, s = (e) => e.c[0] === a.x && e.c[1] === a.y && e.c[2] === i.x && e.c[3] === i.y, c = [...e.edit.create, ...e.edit.update].find((e) => o(e) || s(e)), l = (n) => ({
			...n,
			...t.locked && n === c && T(n).door ? { ds: 2 } : {},
			...r && !n.levels && e.edit.create.includes(n) ? { levels: [r] } : {}
		});
		return await h({
			...e.edit,
			create: e.edit.create.map(l),
			update: e.edit.update.map(l)
		}, n ?? null, t.at.scene) ? { id: c?._id ?? "" } : { error: "failed" };
	}
	let ee = (e, t, n) => w(_s(p(n.at), e, t, S(n, ye)), n), te = (e, t, n, r) => ys(p(r.at), e, t, n, S(r, () => "preview")), k = (e, t, n, r) => w(ys(p(r.at), e, t, n, S(r, ye)), r, "改了门的宽度");
	function ne(e, n) {
		let r = Zo(d(), e, n);
		return r ? h(r, "挪了拐点") : (t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1));
	}
	function A(e) {
		let t = d().find((t) => t._id === e);
		if (!t) return Promise.resolve(!1);
		let n = l(t, s()), r = T(n).door, i = !r && Me(n) === "window";
		return h(r ? Xo(d(), e, f()) : i ? rs(d(), e, f()) : g([], [], [e]), r ? "删掉了门" : i ? "删掉了窗" : "删掉了一段墙");
	}
	let ie = (e) => {
		let t = new Set(e);
		return d().filter((e) => t.has(e._id));
	}, oe = (e, t, n) => h(g(ie(e).flatMap((e) => {
		let n = {
			...e,
			...t(e)
		};
		return JSON.stringify(n) === JSON.stringify(e) ? [] : [n];
	})), e.length > 1 ? `${n}（${e.length} 段）` : n);
	function se(e, n) {
		let r = (e) => oe(e, () => Io(n, a().distance), "换了墙的种类");
		if (e.length < 2 || n !== "door" && n !== "secret" && n !== "window") return r(e);
		let i = ce(ie(e));
		if (i.every((e) => e.length === 1)) return r(e);
		let o = d(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
		for (let e of i) {
			let r = e.length === 1 ? g(o.filter((t) => t._id === e[0]).map((e) => ({
				...e,
				...Io(n, a().distance)
			}))) : (() => {
				let t = _s(o, { run: e }, n, {
					tolerance: 0,
					width: 0,
					distance: a().distance,
					noted: f(),
					limited: s(),
					grid: null,
					newId: ye
				});
				return !t || "error" in t ? t ? t.error : "unclear" : t.edit;
			})();
			if (typeof r == "string") return t.push("info", os[r]), Promise.resolve(!1);
			for (let e of r.create) l.set(e._id, e);
			for (let e of r.update) (l.has(e._id) ? l : c).set(e._id, e);
			for (let e of r.remove) u.add(e), c.delete(e), l.delete(e);
			let i = new Map([...r.update, ...r.create].map((e) => [e._id, e]));
			o = [...o.filter((e) => !r.remove.includes(e._id) && !i.has(e._id)), ...i.values()];
		}
		return h({
			create: [...l.values()],
			update: [...c.values()],
			remove: [...u]
		}, `换了墙的种类（${e.length} 段）`);
	}
	function ce(e) {
		let t = (e) => [`${e.c[0]},${e.c[1]}`, `${e.c[2]},${e.c[3]}`], n = new Set(e), r = [];
		for (let i of e) {
			if (!n.delete(i)) continue;
			let e = [i];
			for (let r = 0; r < e.length; r++) for (let i of [...n]) t(i).some((n) => t(e[r]).includes(n)) && (n.delete(i), e.push(i));
			r.push(e.map((e) => e._id));
		}
		return r;
	}
	let le = (e, t, n) => oe(e, (e) => {
		let r = (n === 30 || n === 40) && (t === "sight" || t === "light"), i = e.threshold ?? {};
		return {
			[t]: n,
			...r && i[t] == null ? { threshold: {
				attenuation: !0,
				...i,
				[t]: 2 * a().distance
			} } : {}
		};
	}, "改了墙的阻挡"), ue = (e) => oe(e, (e) => T(e).dir ? { dir: Qo(e).dir } : {}, "换了挡路的一边"), de = (e, t) => oe(e, (e) => T(l(e, s())).door ? { ds: t } : {}, t === 2 ? "门锁上了" : t === 1 ? "门开了" : "门关上了");
	function fe(e, n, r) {
		let i = d().find((t) => t._id === e);
		if (!i) return Promise.resolve(!1);
		let a = ts(i, n, ye);
		if ("error" in a) return t.push("info", "切口太靠端头了"), Promise.resolve(!1);
		if (!r) return h(a, "断开了墙");
		let o = [...a.update, ...a.create], s = a.create[0], c = Zo(o, s.c[0] === i.c[0] && s.c[1] === i.c[1] ? {
			x: s.c[2],
			y: s.c[3]
		} : {
			x: s.c[0],
			y: s.c[1]
		}, r);
		if (!c) return t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1);
		let l = new Map(c.update.map((e) => [e._id, e]));
		return h({
			create: a.create.map((e) => l.get(e._id) ?? e),
			update: a.update.map((e) => l.get(e._id) ?? e),
			remove: []
		}, "拉出了一个拐点");
	}
	let pe = {
		junction: "这里不是正好两段，并不了",
		differs: "两边设置不一样（种类、阻挡、楼层或朝向），没有并",
		noted: "两边都挂着笔记或关联，没有并"
	};
	function me(e) {
		let n = ns(d(), e, f());
		return "error" in n ? (t.push("info", pe[n.error]), Promise.resolve(!1)) : h(n, "并成了一段");
	}
	function he(e) {
		if (e.length === 1) return A(e[0]);
		let t = d(), n = new Set(e), r = g(), i = /* @__PURE__ */ new Map();
		for (let a of e) {
			let e = t.find((e) => e._id === a);
			if (!e) continue;
			let o = l(e, s()), c = T(o).door, u = !c && Me(o) === "window", d = c || u ? (c ? Xo : rs)(t.filter((e) => e._id === a || !n.has(e._id)), a, f()) : g([], [], [a]), p = d.update.some((e) => n.has(e._id)) ? g([], [], [a]) : d;
			for (let e of p.update) i.set(e._id, e);
			for (let e of p.remove) r.remove.push(e), i.delete(e);
			t = t.filter((e) => !p.remove.includes(e._id)).map((e) => i.get(e._id) ?? e);
		}
		return r.update = [...i.values()], h(r, `删掉了 ${e.length} 段墙`);
	}
	let ge = (e) => {
		let t = a().size;
		return h(g([], ie(e).map((e) => ({
			...structuredClone(e),
			_id: ye(),
			c: e.c.map((e) => e + t)
		}))), "复制了墙");
	}, _e = z(() => {
		let t = e.current;
		if (!t) return [];
		let n = _(t), r = t.grid?.size || 100, i = e.level?._id, a = [];
		for (let e of t.regions ?? []) {
			let t = Ss(e), o = Array.isArray(e.levels) ? e.levels : [];
			if (!t || i && o.length && !o.includes(i)) continue;
			let c;
			try {
				c = Je(Array.isArray(e.shapes) ? e.shapes : [], r, (e, t) => [e - n.x, t - n.y]);
			} catch (t) {
				console.warn("[trpg-assistant] 困难地形区域形状算不出，当没有", e._id, t);
				continue;
			}
			a.push({
				polygons: c,
				by: t,
				shown: !(s() && e.hidden === !0)
			});
		}
		for (let t of e.sceneLayers) {
			let n = t.features.filter((e) => e.properties?.[bs] === !0), r = n.length ? ve(e.base, t) : null;
			if (r) for (let i of n) {
				let n = i.geometry, o = n?.type === "Polygon" ? [n.coordinates] : n?.type === "MultiPolygon" ? n.coordinates : [];
				if (!o.length) continue;
				let s = t.secretField && i.properties?.[t.secretField] === !0 || lt(e.hiddenKeys, t, i);
				a.push({
					polygons: o.map((e) => e.map((e) => e.map((e) => r(e[0], e[1])))),
					by: null,
					shown: !s
				});
			}
		}
		return a;
	}), M = Ge(), P = re(), F = z(() => M.specs?.movement ?? null);
	function xe(e) {
		let t = I(e);
		if (!t.personId) return t.runtime?.moves ?? null;
		let n = P.rows.find((e) => e.id === t.personId);
		return n?.moves ?? (n?.speed == null ? null : { [F.value?.modes[0]?.id ?? ""]: n.speed });
	}
	let Se = (e) => Es(F.value, xe(e)), Ce = (e) => Ds(Se(e), F.value, e.movementAction), we = (t) => e.current ? M.spot(e.current._id, t)?.token ?? null : null;
	function Te(e) {
		let t = e.flatMap((e) => {
			let t = we(e);
			return t ? [Se(t)] : [];
		});
		return (t[0] ?? []).filter((e) => t.every((t) => t.some((t) => t.id === e.id)));
	}
	async function Ee(n, r) {
		let i = e.current?._id, a = n.flatMap((e) => {
			let t = we(e);
			return t && i && Ce(t)?.id !== r ? [{
				scene: i,
				id: e,
				token: {
					...t,
					movementAction: r
				}
			}] : [];
		});
		if (!a.length) return !0;
		try {
			return await e.writeTokens(a), !0;
		} catch (e) {
			return t.error(`没改成：${_c(e)}`), !1;
		}
	}
	let De = z(() => e.local?.moveStyle[e.current?._id ?? ""] ?? (d().length ? "tactical" : "free"));
	function Oe(t) {
		let n = e.current?._id;
		e.local && n && (e.local.moveStyle[n] = t);
	}
	let ke = {
		key: "",
		list: []
	}, je = z(() => {
		let t = e.current ? Is(d(), e.level?._id, s()) : [], n = `${e.current?._id}|${e.level?._id}|${s()}|${JSON.stringify(t)}`;
		return n !== ke.key && (ke = {
			key: n,
			list: t
		}), ke.list;
	}), Ne = z(() => e.gridOn?.diagonals ?? "equidistant"), Pe = (e) => ({
		width: Number(e.width ?? 1),
		height: Number(e.height ?? 1),
		...typeof e.shape == "number" ? { shape: e.shape } : {}
	}), Fe = (e, t, n) => (r) => {
		let i = ae({
			x: 0,
			y: 0,
			...t
		}, e), a = o({
			x: r.x - i.width / 2,
			y: r.y - i.height / 2,
			...t
		}, e).map((t) => ws(_e.value, m(e, t), n?.id ?? F.value?.modes[0]?.id ?? "", n?.airborne ?? !1));
		return a.length ? Math.max(...a) : 1;
	}, Ie = (t) => ae({
		x: 0,
		y: 0,
		...t
	}, x(e.current));
	function Re(t, n, r) {
		let i = e.current, a = _(i), o = M.placeAt(i._id, t, n, r), s = Ie(n);
		return {
			x: o.x - a.x + s.width / 2,
			y: o.y - a.y + s.height / 2
		};
	}
	let ze = z({
		get: () => e.local?.route !== !1,
		set: (t) => {
			e.local && (e.local.route = t);
		}
	}), Be = {
		for: [],
		byKey: /* @__PURE__ */ new Map()
	};
	function Ve(t, n, r, i) {
		let a = [
			je.value,
			_e.value,
			Ne.value,
			e.gridOn,
			e.current?._id
		];
		(a.some((e, t) => e !== Be.for[t]) || Be.byKey.size > 200) && (Be = {
			for: a,
			byKey: /* @__PURE__ */ new Map()
		});
		let o = Ie(r), s = [
			t.x,
			t.y,
			n.x,
			n.y,
			o.width,
			o.height,
			i?.id
		].join(), c = Be.byKey.get(s);
		if (!c) {
			let a = e.gridOn, l = _(e.current);
			c = mc({
				from: t,
				to: n,
				grid: a,
				cell: Math.max(1, Math.min(o.width, o.height)),
				rule: Ne.value,
				blockers: je.value,
				width: l.width,
				height: l.height,
				multiplier: a ? Fe(a, r, i) : () => 1
			}), Be.byKey.set(s, c);
		}
		return c;
	}
	function He(t, n, r, i, a) {
		let o = [t], s = !1;
		for (let t of n) {
			let n = o.at(-1);
			if (Ks(je.value, n, t)) {
				o.push(t);
				continue;
			}
			if (ze.value && a.route !== !1) {
				let e = Ve({
					x: n.x,
					y: n.y
				}, {
					x: t.x,
					y: t.y
				}, r, i).run(a.deadline);
				if (e === void 0) s = !0;
				else if (e) {
					o.push(...e.slice(1, -1).map((e) => ({
						...e,
						...n.up ? { up: n.up } : {}
					})), t);
					continue;
				}
			}
			let c = Gs(je.value, n, t), l = Ie(r), u = e.gridOn?.size ?? 0, d = [];
			if (a.snap && u) {
				for (let e = -2; e <= 2; e++) for (let t = -2; t <= 2; t++) {
					let n = Re({
						x: c.at.x + e * u / 2,
						y: c.at.y + t * u / 2
					}, r, !0);
					d.some((e) => e.x === n.x && e.y === n.y) || d.push(n);
				}
				d.sort((e, t) => Math.hypot(e.x - c.at.x, e.y - c.at.y) - Math.hypot(t.x - c.at.x, t.y - c.at.y));
			}
			let f = qs(je.value, n, c.at, Math.min(l.width, l.height) / 2, d);
			return Math.hypot(f.x - n.x, f.y - n.y) > .5 && o.push({
				x: f.x,
				y: f.y,
				...t.up ? { up: t.up } : {}
			}), {
				path: o,
				by: c.by,
				...s ? { pending: s } : {}
			};
		}
		return {
			path: o,
			by: null
		};
	}
	function Ue(t, n, r) {
		let i = e.gridOn;
		if (!i) return {
			cost: null,
			distance: null,
			units: "",
			band: null
		};
		let a = uc(i, t, Ne.value, Fe(i, n, r), r?.surcharge ?? !1, t.map((e) => (e.up ?? 0) / (i.distance || 5))), o = Math.round(a.cost * i.distance * 10) / 10;
		return {
			cost: a,
			distance: o,
			units: i.units,
			band: r && Os(i.units) ? ks(o, r.feet) : null
		};
	}
	function We(t, n, r) {
		let i = we(t);
		if (!i || !n.length) return null;
		let a = Pe(i), o = R(e.current, i), s = Ce(i), c = n.at(-1).up ?? 0, l = {
			...Re(n.at(-1), a, r.snap),
			...c ? { up: c } : {}
		};
		if (!r.tactical) return {
			subject: Ke(i),
			token: i,
			box: a,
			path: [o, l],
			want: l,
			mode: s,
			cost: null,
			distance: null,
			units: "",
			band: null,
			by: null
		};
		let u = He(o, [...n.slice(0, -1), l], a, s, r);
		return {
			subject: Ke(i),
			token: i,
			box: a,
			path: u.path,
			want: l,
			mode: s,
			...Ue(u.path, a, s),
			by: u.by,
			...u.pending ? { pending: !0 } : {}
		};
	}
	let Ke = (e) => {
		let t = I(e).personId;
		return {
			kind: "token",
			tokenId: e._id,
			...t ? { personId: t } : {}
		};
	}, qe = z({
		get: () => !!e.local?.follow,
		set: (t) => {
			e.local && (e.local.follow = t);
		}
	});
	function Xe() {
		qe.value && (qe.value = !1, t.push("info", "自动跟随已关"));
	}
	let Ze = z(() => new Map(tt(e.wholeMap ?? {}).flatMap((e) => {
		let t = I(e.token).personId;
		return t && !e.folded ? [[t, `${e.scene}|${e.token.level ?? ""}`]] : [];
	}))), Qe = z(() => M.teams.flatMap((t) => {
		let n = /* @__PURE__ */ new Map();
		for (let e of t.ids) {
			let t = Ze.value.get(e);
			t && n.set(t, [...n.get(t) ?? [], e]);
		}
		return [...n].flatMap(([n, r]) => r.length > 1 ? [[st(e.wholeMap, t, (e) => r.includes(e)), n]] : []);
	}));
	E(Qe, (t, n) => {
		!e.stepping && n.some(([e, t]) => {
			let n = Ze.value.get(e);
			return !!n && n !== t;
		}) && Xe();
	}, { flush: "sync" });
	function $e(t) {
		let n = t ? M.teams.find((e) => e.ids.includes(t)) : void 0;
		if (!n) return null;
		let r = M.stateOfTeam(n.who).here, i = n.ids.flatMap((e) => r.find((t) => I(t.token).personId === e)?.token ?? []);
		if (i.length < 2) return null;
		let a = st(e.wholeMap, n, (e) => i.some((t) => I(t).personId === e));
		return {
			leader: a === t,
			followers: i.filter((e) => I(e).personId !== a)
		};
	}
	function B(t, n) {
		let r = $e(I(t.token).personId), i = x(e.current), a = e.current, s = {
			plans: [],
			lagged: []
		};
		if (!r?.leader || !a) return s;
		let c = t.path[0], l = t.path.at(-1);
		if (Math.hypot(l.x - c.x, l.y - c.y) <= .5) return s;
		let u = hc(t.path, i?.size ?? 100), d = r.followers.filter((e) => e.locked !== !0), f = d.map((e) => R(a, e)), p = (e, t) => {
			let n = Ie(t);
			return {
				...t,
				x: e.x - n.width / 2,
				y: e.y - n.height / 2
			};
		}, m = (e, t) => o(p(e, t), i).map((e) => `${e.i},${e.j}`), h = /* @__PURE__ */ new Set([t.token._id, ...d.map((e) => e._id)]), g = ct(), v = (a.tokens ?? []).filter((e) => !h.has(e._id) && (!g || !e.level || e.level === g)), y = /* @__PURE__ */ new Set([...v.flatMap((e) => m(R(a, e), Pe(e))), ...m(t.path.at(-1), t.box)]), b = [...v.map((e) => p(R(a, e), Pe(e))), p(t.path.at(-1), t.box)], S = (e, t) => m(e, t).every((e) => !y.has(e)), C = (e, t) => {
			for (let n of m(e, t)) y.add(n);
			b.push(p(e, t));
		};
		return d.forEach((e, t) => {
			let r = Pe(e), o = R(a, e), c = Ce(e), l = gc(u, t + 1, f), d = (t, i) => {
				let a = n.tactical ? He(o, [...t.slice(0, -1), i], r, c, n) : {
					path: [o, i],
					by: null
				};
				return {
					subject: Ke(e),
					token: e,
					box: r,
					path: a.path,
					want: i,
					mode: c,
					...n.tactical ? Ue(a.path, r, c) : {
						cost: null,
						distance: null,
						units: "",
						band: null
					},
					by: a.by
				};
			}, p = l ? [l, ...Array.from({ length: Math.max(0, Math.min(l.length - 1, u.length - t - 2)) }, (e, n) => u.slice(0, u.length - t - 2 - n))] : [], m = null, h = null, v = (e) => !e.by && S(e.path.at(-1), r) ? (m = e, !0) : (e.by && (h ??= e), !1);
			for (let e of p) {
				let t = Re(e.at(-1), r, n.snap);
				if (S(t, r) && (v(d(e, t)) || n.tactical && e.length > 1 && v(d([t], t)))) break;
			}
			let y = (e) => {
				let t = _(a), n = Ie(r), [o] = j(e, 1, [r], ht(a, g, t), i, t, b);
				return !!o && !o.crowded && v(d([e, o], {
					x: o.x + n.width / 2,
					y: o.y + n.height / 2
				}));
			};
			if (!m && l && y(l.at(-1)), !m) {
				let e = h;
				if (e && S(e.path.at(-1), r) ? m = e : S(o, r) ? e && (m = {
					...e,
					path: [{
						x: o.x,
						y: o.y
					}]
				}) : y(o) || (m = e ?? (l ? d(l, Re(l.at(-1), r, n.snap)) : null)), e && m && !s.lagged.includes(e)) {
					C(m.path.at(-1), r), s.plans.push(m), s.lagged.push({
						...e,
						path: m.path
					});
					return;
				}
			}
			m ? (s.plans.push(m), C(m.path.at(-1), r), m.by && s.lagged.push(m)) : C(o, r);
		}), s;
	}
	async function et(n, r) {
		let i = e.current;
		if (!i || e.readOnly) return 0;
		let a = we(r), o = n.flatMap((e) => {
			let t = e === r ? null : we(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!a || !o.length) return 0;
		let s = x(i), c = _(i), l = ct(), u = new Set(o.map((e) => e._id)), d = (i.tokens ?? []).filter((e) => !u.has(e._id) && (!l || !e.level || e.level === l)).map((e) => ({
			...Pe(e),
			x: Number(e.x) - c.x,
			y: Number(e.y) - c.y
		})), f = j(R(i, a), o.length, o.map(Pe), ht(i, l, c), s, c, d), p = o.flatMap((e, t) => f[t].crowded ? [] : [{
			scene: i._id,
			id: e._id,
			token: {
				...e,
				x: Math.round(f[t].x + c.x),
				y: Math.round(f[t].y + c.y)
			}
		}]), m = o.length - p.length;
		if (p.length) try {
			await e.writeTokens(p);
		} catch (e) {
			return t.error(`没移动成：${_c(e)}`), 0;
		}
		return m && t.info(`${m} 枚周围没有空位，留在原处`), m;
	}
	let V = 0, nt = L(null), rt = /* @__PURE__ */ new Set(), it = (e) => {
		for (let t of rt) t(e);
	}, at = (e) => (rt.add(e), () => rt.delete(e)), ot = /* @__PURE__ */ new WeakMap(), ct = () => e.level?._id ?? null, ut = (t, n) => ({
		sceneId: e.current._id,
		levelId: ct(),
		at: t,
		elevation: n
	});
	function dt(e) {
		let t = e.path.at(-1), n = Number(e.token.elevation ?? 0), r = n + (t.up ?? 0);
		return {
			subject: e.subject,
			from: ut({
				x: e.path[0].x,
				y: e.path[0].y
			}, n),
			to: ut({
				x: t.x,
				y: t.y
			}, r),
			path: e.path.map((e) => ({
				x: e.x,
				y: e.y
			})),
			cells: e.cost?.cells ?? 0,
			cost: e.cost?.cost ?? 0,
			difficultExtra: e.cost?.extra ?? 0,
			...e.mode ? { mode: e.mode.id } : {},
			...e.by ? { blocked: pt(e.by) } : {}
		};
	}
	let pt = (e) => ({
		wallId: e.id,
		kind: e.door ? e.ds === 2 ? "locked-door" : "door" : "wall"
	}), mt = L(null), gt = () => {
		mt.value = null;
	};
	function _t(e, t, n = []) {
		mt.value = {
			text: e,
			moved: n,
			actions: t.map((e) => ({
				...e,
				run: () => {
					gt(), e.run();
				},
				...e.door ? { run: e.run } : {}
			}))
		};
	}
	let yt = (e, t, n, r) => {
		let i = e.path.at(-1);
		return {
			from: {
				x: i.x,
				y: i.y
			},
			to: {
				x: e.want.x,
				y: e.want.y
			},
			...Ie(t),
			name: n,
			looks: r
		};
	}, bt = (e) => e.map((e) => yt(e, e.box, M.nameOf(e.token), [M.lookOf(e.token)])), xt = (e, t) => ({
		label: e.ds === 2 ? "解锁并打开" : "开门",
		door: e.id,
		go: t,
		run: () => void i(e.id, 1)
	});
	function St(e) {
		let t = e[0];
		if (!t?.by) return null;
		let n = e.length > 1 ? `${e.length} 枚棋子` : M.nameOf(t.token), r = t.by, i = r.door ? r.ds === 2 ? "前面的门锁着" : "前面的门关着" : s() ? "前方受阻" : "被墙挡住了", a = () => Ct(e.flatMap((e) => We(e.subject.tokenId, [e.want], {
			tactical: !0,
			snap: !1
		}) ?? []), "move"), o = [{
			label: e.length > 1 ? `${e.length} 枚一起直接过去` : "直接过去",
			ghosts: bt(e),
			run: () => void wt(e.map((e) => ({
				id: e.subject.tokenId,
				at: e.want
			})))
		}];
		for (let [t, n] of e.entries()) n.by?.door && e.findIndex((e) => e.by?.id === n.by.id) === t && o.push(xt(n.by, a));
		return {
			text: `${n}：${i}`,
			actions: o
		};
	}
	async function Ct(n, r, i = []) {
		let a = e.current;
		if (!a) return null;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), null;
		gt();
		let o = _(a), s = n.filter((e) => e.path.length > 1 && (!!e.path.at(-1).up || Math.hypot(e.path.at(-1).x - e.path[0].x, e.path.at(-1).y - e.path[0].y) > .5)), c = i.length ? {
			text: `${i.map((e) => M.nameOf(e.token)).join("、")}没跟上`,
			actions: [{
				label: i.length > 1 ? `叫回 ${i.length} 名队员` : "叫过来",
				ghosts: bt(i),
				run: () => void wt(i.map((e) => ({
					id: e.subject.tokenId,
					at: e.want
				})))
			}]
		} : null, l = St(n.filter((e) => e.by && !i.some((t) => t.token._id === e.token._id))), u = l && c ? {
			text: `${l.text}；${c.text}`,
			actions: [...l.actions, ...c.actions]
		} : l ?? c, d = () => {
			u && _t(u.text, u.actions, n.map((e) => e.token._id));
		};
		if (!s.length) return d(), null;
		let f = s.map((e) => {
			let t = e.path.at(-1), n = Ie(e.box);
			return {
				scene: a._id,
				id: e.token._id,
				token: {
					...e.token,
					x: Math.round(t.x - n.width / 2 + o.x),
					y: Math.round(t.y - n.height / 2 + o.y),
					...t.up ? { elevation: Number(e.token.elevation ?? 0) + t.up } : {}
				}
			};
		}), p = {
			id: ++V,
			intent: r,
			actors: s.map(dt)
		}, m = e.undoMark();
		Bt = !0;
		try {
			await e.writeTokens(f);
		} catch (e) {
			return t.error(`没移动成：${_c(e)}`), null;
		} finally {
			Bt = !1, Vt = Ht();
		}
		let h = e.undoMark();
		return h && h !== m && ot.set(h, p), nt.value = p, it({
			kind: "move",
			move: p
		}), d(), p;
	}
	function wt(e) {
		return Ct(e.flatMap(({ id: e, at: t }) => {
			let n = We(e, [t], {
				tactical: !1,
				snap: !1
			});
			return n ? [{
				...n,
				path: [n.path[0], n.want]
			}] : [];
		}), "teleport");
	}
	function Tt(e, t) {
		let n = e.flatMap((e) => We(e.id, e.points, t) ?? []), r = t.tactical ? "move" : "place";
		if (qe.value && n.length === 1) {
			let e = $e(I(n[0].token).personId);
			if (e?.leader) {
				let e = B(n[0], t);
				return Ct([...n, ...e.plans], r, e.lagged);
			}
			e && Xe();
		}
		return Ct(n, r);
	}
	let Et = {
		width: 1,
		height: 1
	};
	function Dt(e) {
		return M.stateOfTeam(e).folded.flatMap((e) => Se(e.token).filter((e) => e.id === F.value?.modes[0]?.id)).sort((e, t) => e.feet - t.feet)[0] ?? null;
	}
	function Ot(t, n, r) {
		let i = M.stateOfTeam(t).marker;
		if (!i?.point || !e.current || !n.length) return null;
		let a = i.point, o = Re(n.at(-1), Et, r.snap), s = Dt(t);
		if (!r.tactical) return {
			from: a,
			path: [a, o],
			want: o,
			mode: s,
			cost: null,
			distance: null,
			units: "",
			band: null,
			by: null
		};
		let c = He(a, [...n.slice(0, -1), o], Et, s, r);
		return {
			from: a,
			path: c.path,
			want: o,
			mode: s,
			...Ue(c.path, Et, s),
			by: c.by,
			...c.pending ? { pending: !0 } : {}
		};
	}
	let kt = () => N(e.current, ct());
	async function At(t, n, r) {
		let i = Ot(t, n, r);
		if (!i) return;
		let a = i.path.at(-1), o = i.by;
		gt();
		let c = o ? {
			text: `队伍：${o.door ? o.ds === 2 ? "前面的门锁着" : "前面的门关着" : s() ? "前方受阻" : "被墙挡住了"}`,
			actions: [{
				label: "直接过去",
				ghosts: [yt(i, Et, "队伍", M.stateOfTeam(t).folded.slice(0, 1).map((e) => M.lookOf(e.token)))],
				run: () => void At(t, [i.want], {
					tactical: !1,
					snap: r.snap
				})
			}, ...o.door ? [xt(o, () => At(t, [i.want], {
				tactical: !0,
				snap: !1
			}).then(() => nt.value))] : []]
		} : null, l = () => {
			c && _t(c.text, c.actions);
		};
		if (Math.hypot(a.x - i.from.x, a.y - i.from.y) <= .5) {
			l();
			return;
		}
		let u = e.undoMark();
		Bt = !0;
		try {
			await e.dragTeamToken(t, a);
		} finally {
			Bt = !1, Vt = Ht();
		}
		let d = e.undoMark();
		if (!d || d === u) return;
		let f = {
			kind: "party-marker",
			who: t,
			memberIds: M.stateOfTeam(t).folded.flatMap((e) => I(e.token).personId ?? [])
		}, p = {
			id: ++V,
			intent: r.tactical ? "move" : "place",
			actors: [{
				subject: f,
				from: ut(i.from, kt()),
				to: ut(a, kt()),
				path: [...i.path],
				cells: i.cost?.cells ?? 0,
				cost: i.cost?.cost ?? 0,
				difficultExtra: i.cost?.extra ?? 0,
				...i.mode ? { mode: i.mode.id } : {},
				...o ? { blocked: pt(o) } : {}
			}]
		};
		ot.set(d, p), nt.value = p, it({
			kind: "move",
			move: p
		}), l();
	}
	let jt = z(() => e.gridOn?.distance || 5), Mt = (t) => N(e.current, typeof t.level == "string" ? t.level : ct()), H = (e) => Number(e.elevation ?? 0) - Mt(e);
	async function Nt(n, r, i = !0) {
		let a = e.current;
		if (!a || e.readOnly) return !1;
		let o = n.flatMap((e) => {
			let t = we(e);
			return t && t.locked !== !0 ? [t] : [];
		}).flatMap((e) => {
			let t = Math.round(r(e) * 100) / 100;
			return Number.isFinite(t) && t !== Number(e.elevation ?? 0) ? [{
				token: e,
				to: t
			}] : [];
		});
		if (!o.length) return !1;
		let s = e.gridOn, c = o.map(({ token: e, to: t }) => {
			let n = R(a, e), r = Number(e.elevation ?? 0), i = Ce(e), o = s ? lc(0, 0, (t - r) / (s.distance || 5), Ne.value).cells : 0;
			return {
				subject: Ke(e),
				from: ut(n, r),
				to: ut(n, t),
				path: [n],
				cells: o,
				cost: o * (i?.surcharge ? 2 : 1),
				difficultExtra: 0,
				...i ? { mode: i.id } : {}
			};
		}), l = e.undoMark();
		Bt = !0;
		try {
			await e.writeTokens(o.map(({ token: e, to: t }) => ({
				scene: a._id,
				id: e._id,
				token: {
					...e,
					elevation: t
				}
			})));
		} catch (e) {
			return t.error(`没改成：${_c(e)}`), !1;
		} finally {
			Bt = !1, Vt = Ht();
		}
		let u = e.drawHistory.past.length, d = l ? ot.get(l) : void 0;
		i && e.mergeSteps(l, `elevation:${a._id}:${[...n].sort().join()}`);
		let f = {
			id: ++V,
			intent: De.value === "tactical" ? "move" : "place",
			actors: c
		}, p = e.undoMark(), m = e.drawHistory.past.length < u, h = (e) => ({
			...e,
			from: d?.actors.find((t) => JSON.stringify(t.subject) === JSON.stringify(e.subject))?.from ?? e.from
		});
		return p && p !== l && ot.set(p, m ? {
			...f,
			actors: c.map(h)
		} : f), nt.value = f, it({
			kind: "move",
			move: f
		}), !0;
	}
	let Pt = (e, t) => Nt(e, (e) => Number(e.elevation ?? 0) + t), Ft = (e, t) => Nt(e, (e) => Mt(e) + t, !1);
	async function It(n, r) {
		let i = e.current, a = n.flatMap((e) => {
			let t = we(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!i || !a.length || e.readOnly) return !1;
		let o = e.undoMark(), s = ct();
		Bt = !0;
		try {
			await e.writeTokens(a.map((e) => ({
				scene: i._id,
				id: e._id,
				token: {
					...e,
					level: r
				}
			})));
		} catch (e) {
			return t.error(`没移动成：${_c(e)}`), !1;
		} finally {
			Bt = !1, Vt = Ht();
		}
		e.openLevel(r);
		let c = a.map((e) => {
			let t = R(i, e), n = Number(e.elevation ?? 0), a = {
				sceneId: i._id,
				at: t,
				elevation: n
			};
			return {
				subject: Ke(e),
				from: {
					...a,
					levelId: typeof e.level == "string" ? e.level : s
				},
				to: {
					...a,
					levelId: r
				},
				path: [t],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			};
		}), l = {
			id: ++V,
			intent: "teleport",
			actors: c
		}, u = e.undoMark();
		return u && u !== o && ot.set(u, l), nt.value = l, it({
			kind: "move",
			move: l
		}), !0;
	}
	async function Lt(n, r, i = !0) {
		let a = e.current;
		if (!a) return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), !1;
		let o = n.flatMap((e) => {
			let t = M.spot(e.scene, e.id);
			return t && t.token.locked !== !0 ? [{
				from: e.scene,
				token: t.token
			}] : [];
		}), s = o[0];
		if (!s) return t.info(n.length ? "位置锁着，先解开" : "这枚棋子已经不在了"), !1;
		let c = ct(), l = _(a), u = R(e.scenes.find((e) => e._id === s.from), s.token), d = e.wholeMap, f = {
			noteLinks: {
				remove: [],
				add: []
			},
			relLinks: {
				remove: [],
				add: []
			}
		}, p = [], m = [];
		for (let { from: t, token: n } of o) {
			let o = e.scenes.find((e) => e._id === t), s = R(o, n), h = M.placeAt(a._id, {
				x: r.x + s.x - u.x,
				y: r.y + s.y - u.y
			}, Pe(n), i), g = vt(n.elevation, N(o, n.level), N(a, c)), _ = t !== a._id && M.spot(a._id, n._id) ? ye() : n._id, v = {
				...n,
				_id: _,
				...h,
				elevation: g,
				...c ? { level: c } : {}
			};
			if (t !== a._id) {
				p.push({
					scene: t,
					id: n._id,
					token: null
				});
				let e = Ye(d, Le(t, n._id), Le(a._id, _));
				d = Ae(d, e), f.noteLinks.remove.push(...e.noteLinks.remove), f.noteLinks.add.push(...e.noteLinks.add), f.relLinks.remove.push(...e.relLinks.remove), f.relLinks.add.push(...e.relLinks.add);
			}
			p.push({
				scene: a._id,
				id: _,
				token: v
			});
			let y = Ie(Pe(n)), b = {
				x: h.x - l.x + y.width / 2,
				y: h.y - l.y + y.height / 2
			};
			m.push({
				subject: Ke(v),
				from: {
					sceneId: t,
					levelId: typeof n.level == "string" ? n.level : null,
					at: s,
					elevation: Number(n.elevation ?? 0)
				},
				to: ut(b, g),
				path: [b],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			});
		}
		let h = e.undoMark();
		Bt = !0;
		let g = o.some((e) => e.from !== a._id);
		try {
			await e.writeTokens(p, g ? f : void 0);
		} catch (e) {
			return t.error(`没移动成：${_c(e)}`), !1;
		} finally {
			Bt = !1, Vt = Ht();
		}
		let v = {
			id: ++V,
			intent: "teleport",
			actors: m
		}, y = e.undoMark();
		return y && y !== h && ot.set(y, v), nt.value = v, it({
			kind: "move",
			move: v
		}), !0;
	}
	function Rt() {
		let t = e.current;
		if (!t) return [];
		let n = ct(), r = (t.tokens ?? []).filter((e) => !n || !e.level || e.level === n).map((e) => ({
			subject: Ke(e),
			sceneId: t._id,
			levelId: n,
			at: R(t, e),
			elevation: Number(e.elevation ?? 0),
			rotation: Number(e.rotation ?? 0)
		})), i = M.teams.flatMap((e) => {
			let r = M.stateOfTeam(e.who);
			return r.markerHere && r.marker?.point && r.folded.length ? [{
				subject: {
					kind: "party-marker",
					who: e.who,
					memberIds: r.folded.flatMap((e) => I(e.token).personId ?? [])
				},
				sceneId: t._id,
				levelId: n,
				at: r.marker.point,
				elevation: kt(),
				rotation: 0
			}] : [];
		});
		return [...r, ...i];
	}
	let zt = () => d().map((e) => {
		let t = T(e);
		return {
			id: e._id,
			c: e.c,
			sight: t.sight,
			light: t.light,
			side: O(e),
			open: t.door > 0 && t.ds === 1
		};
	}), Bt = !1, Vt = "", Ht = () => JSON.stringify(Rt().map((e) => [
		e.subject.kind === "token" ? e.subject.tokenId : e.subject.who,
		e.sceneId,
		e.levelId,
		Math.round(e.at.x),
		Math.round(e.at.y),
		e.elevation
	]));
	return E(() => `${e.current?._id}|${e.level?._id}`, () => {
		gt(), Vt = Ht(), it({ kind: "level" });
	}, { immediate: !0 }), E(() => e.wholeMap, () => {
		if (Bt || e.stepping) return;
		let t = Ht();
		if (t === Vt) return;
		let n = new Map(JSON.parse(Vt || "[]").map((e) => [e[0], e]));
		Vt = t;
		let r = Rt().flatMap((e) => {
			let t = e.subject.kind === "token" ? e.subject.tokenId : e.subject.who, r = n.get(t);
			if (r && r[3] === Math.round(e.at.x) && r[4] === Math.round(e.at.y) && r[5] === e.elevation) return [];
			let i = {
				sceneId: e.sceneId,
				levelId: e.levelId,
				at: e.at,
				elevation: e.elevation
			};
			return [{
				subject: e.subject,
				from: r ? {
					...i,
					at: {
						x: Number(r[3]),
						y: Number(r[4])
					},
					elevation: Number(r[5])
				} : i,
				to: i,
				path: [e.at],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			}];
		});
		r.length && (nt.value = {
			id: ++V,
			intent: "teleport",
			actors: r
		}, it({
			kind: "move",
			move: nt.value
		}));
	}, { flush: "post" }), E(() => e.drawHistory, (e, t) => {
		let n = t.past.length && e.future.at(-1) === t.past.at(-1) ? t.past.at(-1) : null, r = t.future.length && e.past.at(-1) === t.future.at(-1) ? t.future.at(-1) : null, i = n ?? r;
		i && (Vt = Ht(), it({
			kind: n ? "undo" : "redo",
			move: ot.get(i) ?? null
		}));
	}, { flush: "sync" }), {
		terrain: _e,
		setDoor: i,
		wallById: n,
		walls: d,
		wallsAt: p,
		drawWalls: b,
		previewDoorway: C,
		addDoorway: ee,
		previewResize: te,
		resizeDoor: k,
		moveCorner: ne,
		removeWall: A,
		setPreset: se,
		setSense: le,
		flipWalls: ue,
		setDoors: de,
		split: fe,
		merge: me,
		removeWalls: he,
		copyWalls: ge,
		autoRoute: ze,
		follow: qe,
		leading: $e,
		followPlans: B,
		movesOf: xe,
		optionsOf: Se,
		modeOf: Ce,
		sharedOptions: Te,
		setMode: Ee,
		style: De,
		setStyle: Oe,
		blockers: je,
		diagonals: Ne,
		plan: We,
		planTeam: Ot,
		teamMode: Dt,
		moveTokens: Tt,
		moveTeam: At,
		sendHere: Lt,
		heightStep: jt,
		aboveOf: H,
		setElevations: Nt,
		rise: Pt,
		setAbove: Ft,
		toLevel: It,
		teleport: wt,
		commitPlans: Ct,
		spread: et,
		stuck: mt,
		unstick: gt,
		lastMove: nt,
		onNotice: at,
		observers: Rt,
		sightWalls: zt
	};
}), yc = class {
	constructor(e, t, n) {
		this.decay_ = e, this.minVelocity_ = t, this.delay_ = n, this.points_ = [], this.angle_ = 0, this.initialVelocity_ = 0;
	}
	begin() {
		this.points_.length = 0, this.angle_ = 0, this.initialVelocity_ = 0;
	}
	update(e, t) {
		this.points_.push(e, t, Date.now());
	}
	end() {
		if (this.points_.length < 6) return !1;
		let e = Date.now() - this.delay_, t = this.points_.length - 3;
		if (this.points_[t + 2] < e) return !1;
		let n = t - 3;
		for (; n > 0 && this.points_[n + 2] > e;) n -= 3;
		let r = this.points_[t + 2] - this.points_[n + 2];
		if (r < 1e3 / 60) return !1;
		let i = this.points_[t] - this.points_[n], a = this.points_[t + 1] - this.points_[n + 1];
		return this.angle_ = Math.atan2(a, i), this.initialVelocity_ = Math.sqrt(i * i + a * a) / r, this.initialVelocity_ > this.minVelocity_;
	}
	getDistance() {
		return (this.minVelocity_ - this.initialVelocity_) / this.decay_;
	}
	getAngle() {
		return this.angle_;
	}
}, bc = {
	ADD: "add",
	REMOVE: "remove"
}, xc = { LENGTH: "length" }, Sc = class extends Ot {
	constructor(e, t, n) {
		super(e), this.element = t, this.index = n;
	}
}, Cc = class extends Tt {
	constructor(e, t) {
		if (super(), this.on, this.once, this.un, t ||= {}, this.unique_ = !!t.unique, this.array_ = e ?? [], this.unique_) for (let e = 1, t = this.array_.length; e < t; ++e) this.assertUnique_(this.array_[e], e);
		this.updateLength_();
	}
	clear() {
		for (; this.getLength() > 0;) this.pop();
	}
	extend(e) {
		for (let t = 0, n = e.length; t < n; ++t) this.push(e[t]);
		return this;
	}
	forEach(e) {
		let t = this.array_;
		for (let n = 0, r = t.length; n < r; ++n) e(t[n], n, t);
	}
	getArray() {
		return this.array_;
	}
	item(e) {
		return this.array_[e];
	}
	getLength() {
		return this.get(xc.LENGTH);
	}
	insertAt(e, t) {
		if (e < 0 || e > this.getLength()) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t), this.array_.splice(e, 0, t), this.updateLength_(), this.dispatchEvent(new Sc(bc.ADD, t, e));
	}
	pop() {
		return this.removeAt(this.getLength() - 1);
	}
	push(e) {
		let t = this.getLength();
		return this.insertAt(t, e), this.getLength();
	}
	remove(e) {
		let t = this.array_;
		for (let n = 0, r = t.length; n < r; ++n) if (t[n] === e) return this.removeAt(n);
	}
	removeAt(e) {
		if (e < 0 || e >= this.getLength()) return;
		let t = this.array_[e];
		return this.array_.splice(e, 1), this.updateLength_(), this.dispatchEvent(new Sc(bc.REMOVE, t, e)), t;
	}
	setAt(e, t) {
		if (e >= this.getLength()) {
			this.insertAt(e, t);
			return;
		}
		if (e < 0) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t, e);
		let n = this.array_[e];
		this.array_[e] = t, this.dispatchEvent(new Sc(bc.REMOVE, n, e)), this.dispatchEvent(new Sc(bc.ADD, t, e));
	}
	updateLength_() {
		this.set(xc.LENGTH, this.array_.length);
	}
	assertUnique_(e, t) {
		let n = this.array_;
		for (let r = 0, i = n.length; r < i; ++r) if (n[r] === e && r !== t) throw Error("Duplicate item added to a unique collection");
	}
}, wc = class extends Ot {
	constructor(e, t, n) {
		super(e), this.map = t, this.frameState = n === void 0 ? null : n;
	}
}, Tc = class extends wc {
	constructor(e, t, n, r, i, a) {
		super(e, t, i), this.originalEvent = n, this.pixel_ = null, this.coordinate_ = null, this.dragging = r !== void 0 && r, this.activePointers = a, this.ctrlKey = !1;
	}
	get pixel() {
		return this.pixel_ ||= this.map.getEventPixel(this.originalEvent), this.pixel_;
	}
	set pixel(e) {
		this.pixel_ = e;
	}
	get coordinate() {
		return this.coordinate_ ||= this.map.getCoordinateFromPixel(this.pixel), this.coordinate_;
	}
	set coordinate(e) {
		this.coordinate_ = e;
	}
	preventDefault() {
		super.preventDefault(), "preventDefault" in this.originalEvent && this.originalEvent.preventDefault();
	}
	stopPropagation() {
		super.stopPropagation(), "stopPropagation" in this.originalEvent && this.originalEvent.stopPropagation();
	}
}, Ec = {
	SINGLECLICK: "singleclick",
	CLICK: U.CLICK,
	DBLCLICK: U.DBLCLICK,
	POINTERDRAG: "pointerdrag",
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, Dc = {
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, Oc = class extends qt {
	constructor(e, t) {
		super(e), this.map_ = e, this.clickTimeoutId_, this.emulateClicks_ = !1, this.dragging_ = !1, this.dragListenerKeys_ = [], this.moveTolerance_ = t === void 0 ? 1 : t, this.down_ = null;
		let n = this.map_.getViewport();
		if (!n) throw Error("Map viewport is required");
		this.activePointers_ = [], this.trackedTouches_ = {}, this.element_ = n, this.pointerdownListenerKey_ = H(n, Dc.POINTERDOWN, this.handlePointerDown_, this), this.originalPointerMoveEvent_, this.relayedListenerKey_ = H(n, Dc.POINTERMOVE, this.relayMoveEvent_, this), this.boundHandleTouchMove_ = this.handleTouchMove_.bind(this), this.element_.addEventListener(U.TOUCHMOVE, this.boundHandleTouchMove_, rn ? { passive: !1 } : !1);
	}
	emulateClick_(e) {
		let t = new Tc(Ec.CLICK, this.map_, e);
		this.dispatchEvent(t), this.clickTimeoutId_ === void 0 ? this.clickTimeoutId_ = setTimeout(() => {
			this.clickTimeoutId_ = void 0;
			let t = new Tc(Ec.SINGLECLICK, this.map_, e);
			this.dispatchEvent(t);
		}, 250) : (clearTimeout(this.clickTimeoutId_), this.clickTimeoutId_ = void 0, t = new Tc(Ec.DBLCLICK, this.map_, e), this.dispatchEvent(t));
	}
	updateActivePointers_(e) {
		let t = e, n = t.pointerId;
		if (t.type == Ec.POINTERUP || t.type == Ec.POINTERCANCEL) {
			delete this.trackedTouches_[n];
			for (let e in this.trackedTouches_) if (this.trackedTouches_[e].target !== t.target) {
				delete this.trackedTouches_[e];
				break;
			}
		} else (t.type == Ec.POINTERDOWN || t.type == Ec.POINTERMOVE) && (this.trackedTouches_[n] = t);
		this.activePointers_ = Object.values(this.trackedTouches_);
	}
	handlePointerUp_(e) {
		this.updateActivePointers_(e);
		let t = new Tc(Ec.POINTERUP, this.map_, e, void 0, void 0, this.activePointers_);
		this.dispatchEvent(t), this.emulateClicks_ && !t.defaultPrevented && !this.dragging_ && this.isMouseActionButton_(e) && this.down_ && this.emulateClick_(this.down_), this.activePointers_.length === 0 && (this.dragListenerKeys_.forEach(Yt), this.dragListenerKeys_.length = 0, this.dragging_ = !1, this.down_ = null);
	}
	isMouseActionButton_(e) {
		return e.button === 0;
	}
	handlePointerDown_(e) {
		this.emulateClicks_ = this.activePointers_.length === 0, this.updateActivePointers_(e);
		let t = new Tc(Ec.POINTERDOWN, this.map_, e, void 0, void 0, this.activePointers_);
		if (this.dispatchEvent(t), this.down_ = new PointerEvent(e.type, e), Object.defineProperty(this.down_, "target", {
			writable: !1,
			value: e.target
		}), this.dragListenerKeys_.length === 0) {
			let e = this.map_.getOwnerDocument(), t = this.element_;
			if (!t) return;
			if (this.dragListenerKeys_.push(H(e, Ec.POINTERMOVE, this.handlePointerMove_, this), H(e, Ec.POINTERUP, this.handlePointerUp_, this), H(t, Ec.POINTERCANCEL, this.handlePointerUp_, this)), t.getRootNode && t.getRootNode() !== e) {
				let e = t.getRootNode();
				this.dragListenerKeys_.push(H(e, Ec.POINTERUP, this.handlePointerUp_, this));
			}
		}
	}
	handlePointerMove_(e) {
		if (this.isMoving_(e)) {
			this.updateActivePointers_(e), this.dragging_ = !0;
			let t = new Tc(Ec.POINTERDRAG, this.map_, e, this.dragging_, void 0, this.activePointers_);
			this.dispatchEvent(t);
		}
	}
	relayMoveEvent_(e) {
		this.originalPointerMoveEvent_ = e;
		let t = !!(this.down_ && this.isMoving_(e));
		this.dispatchEvent(new Tc(Ec.POINTERMOVE, this.map_, e, t));
	}
	handleTouchMove_(e) {
		let t = this.originalPointerMoveEvent_;
		t && !t.defaultPrevented || typeof e.cancelable == "boolean" && e.cancelable !== !0 || e.preventDefault();
	}
	isMoving_(e) {
		let t = this.down_;
		return this.dragging_ || t !== null && (Math.abs(e.clientX - t.clientX) > this.moveTolerance_ || Math.abs(e.clientY - t.clientY) > this.moveTolerance_);
	}
	disposeInternal() {
		let e = this.element_;
		this.relayedListenerKey_ &&= (Yt(this.relayedListenerKey_), void 0), e && e.removeEventListener(U.TOUCHMOVE, this.boundHandleTouchMove_), this.pointerdownListenerKey_ &&= (Yt(this.pointerdownListenerKey_), void 0), this.dragListenerKeys_.forEach(Yt), this.dragListenerKeys_.length = 0, this.element_ = void 0, super.disposeInternal();
	}
}, kc = {
	POSTRENDER: "postrender",
	MOVESTART: "movestart",
	MOVEEND: "moveend",
	LOADSTART: "loadstart",
	LOADEND: "loadend"
}, Ac = {
	LAYERGROUP: "layergroup",
	SIZE: "size",
	TARGET: "target",
	VIEW: "view"
}, jc = Infinity, Mc = class {
	constructor(e, t) {
		this.priorityFunction_ = e, this.keyFunction_ = t, this.elements_ = [], this.priorities_ = [], this.queuedElements_ = {};
	}
	clear() {
		this.elements_.length = 0, this.priorities_.length = 0, Zt(this.queuedElements_);
	}
	dequeue() {
		let e = this.elements_, t = this.priorities_, n = e[0];
		e.length == 1 ? (e.length = 0, t.length = 0) : (e[0] = e.pop(), t[0] = t.pop(), this.siftUp_(0));
		let r = this.keyFunction_(n);
		return delete this.queuedElements_[r], n;
	}
	enqueue(e) {
		ln(!(this.keyFunction_(e) in this.queuedElements_), "Tried to enqueue an `element` that was already added to the queue");
		let t = this.priorityFunction_(e);
		return t != Infinity && (this.elements_.push(e), this.priorities_.push(t), this.queuedElements_[this.keyFunction_(e)] = !0, this.siftDown_(0, this.elements_.length - 1), !0);
	}
	getCount() {
		return this.elements_.length;
	}
	getLeftChildIndex_(e) {
		return e * 2 + 1;
	}
	getRightChildIndex_(e) {
		return e * 2 + 2;
	}
	getParentIndex_(e) {
		return e - 1 >> 1;
	}
	heapify_() {
		let e;
		for (e = (this.elements_.length >> 1) - 1; e >= 0; e--) this.siftUp_(e);
	}
	isEmpty() {
		return this.elements_.length === 0;
	}
	isKeyQueued(e) {
		return e in this.queuedElements_;
	}
	isQueued(e) {
		return this.isKeyQueued(this.keyFunction_(e));
	}
	siftUp_(e) {
		let t = this.elements_, n = this.priorities_, r = t.length, i = t[e], a = n[e], o = e;
		for (; e < r >> 1;) {
			let i = this.getLeftChildIndex_(e), a = this.getRightChildIndex_(e), o = a < r && n[a] < n[i] ? a : i;
			t[e] = t[o], n[e] = n[o], e = o;
		}
		t[e] = i, n[e] = a, this.siftDown_(o, e);
	}
	siftDown_(e, t) {
		let n = this.elements_, r = this.priorities_, i = n[t], a = r[t];
		for (; t > e;) {
			let e = this.getParentIndex_(t);
			if (r[e] > a) n[t] = n[e], r[t] = r[e], t = e;
			else break;
		}
		n[t] = i, r[t] = a;
	}
	reprioritize() {
		let e = this.priorityFunction_, t = this.elements_, n = this.priorities_, r = 0, i = t.length, a, o, s;
		for (o = 0; o < i; ++o) a = t[o], s = e(a), s == Infinity ? delete this.queuedElements_[this.keyFunction_(a)] : (n[r] = s, t[r++] = a);
		t.length = r, n.length = r, this.heapify_();
	}
}, Nc = class extends Mc {
	constructor(e, t) {
		super((t) => e.apply(null, t), (e) => e[0].getKey()), this.boundHandleTileChange_ = this.handleTileChange.bind(this), this.tileChangeCallback_ = t, this.tilesLoading_ = 0, this.tilesLoadingKeys_ = {};
	}
	enqueue(e) {
		let t = super.enqueue(e);
		return t && e[0].addEventListener(U.CHANGE, this.boundHandleTileChange_), t;
	}
	getTilesLoading() {
		return this.tilesLoading_;
	}
	handleTileChange(e) {
		let t = e.target, n = t.getState();
		if (n === en.LOADED || n === en.ERROR || n === en.EMPTY) {
			n !== en.ERROR && t.removeEventListener(U.CHANGE, this.boundHandleTileChange_);
			let e = t.getKey();
			e in this.tilesLoadingKeys_ && (delete this.tilesLoadingKeys_[e], --this.tilesLoading_), this.tileChangeCallback_();
		}
	}
	loadMoreTiles(e, t) {
		let n = 0;
		for (; this.tilesLoading_ < e && n < t && this.getCount() > 0;) {
			let e = this.dequeue()[0], t = e.getKey();
			e.getState() === en.IDLE && !(t in this.tilesLoadingKeys_) && (this.tilesLoadingKeys_[t] = !0, ++this.tilesLoading_, ++n, e.load());
		}
	}
};
function Pc(e, t, n, r, i) {
	if (!e || !(n in e.wantedTiles) || !e.wantedTiles[n][t.getKey()]) return jc;
	let a = e.viewState.center, o = r[0] - a[0], s = r[1] - a[1];
	return 65536 * Math.log(i) + Math.sqrt(o * o + s * s) / i;
}
// node_modules/ol/ViewHint.js
var Fc = {
	ANIMATING: 0,
	INTERACTING: 1
}, Ic = {
	CENTER: "center",
	RESOLUTION: "resolution",
	ROTATION: "rotation"
};
// node_modules/ol/centerconstraint.js
function Lc(e, t, n) {
	return (function(r, i, a, o, s) {
		if (!r) return;
		if (!i && !t) return r;
		let c = t ? 0 : a[0] * (i ?? 0), l = t ? 0 : a[1] * (i ?? 0), u = s ? s[0] : 0, d = s ? s[1] : 0, f = e[0] + c / 2 + u, p = e[2] - c / 2 + u, m = e[1] + l / 2 + d, h = e[3] - l / 2 + d;
		f > p && (f = (p + f) / 2, p = f), m > h && (m = (h + m) / 2, h = m);
		let g = Dn(r[0], f, p), _ = Dn(r[1], m, h);
		if (o && n && i) {
			let e = 30 * i;
			g += -e * Math.log(1 + Math.max(0, f - r[0]) / e) + e * Math.log(1 + Math.max(0, r[0] - p) / e), _ += -e * Math.log(1 + Math.max(0, m - r[1]) / e) + e * Math.log(1 + Math.max(0, r[1] - h) / e);
		}
		return [g, _];
	});
}
function Rc(e) {
	return e;
}
// node_modules/ol/geom/flat/transform.js
function zc(e, t, n, r, i, a, o) {
	a ||= [], o ||= 2;
	let s = 0;
	for (let c = t; c < n; c += r) {
		let t = e[c], n = e[c + 1];
		a[s++] = i[0] * t + i[2] * n + i[4], a[s++] = i[1] * t + i[3] * n + i[5];
		for (let t = 2; t < o; t++) a[s++] = e[c + t];
	}
	return a && a.length != s && (a.length = s), a;
}
function Bc(e, t, n, r, i, a, o) {
	o ||= [];
	let s = Math.cos(i), c = Math.sin(i), l = a[0], u = a[1], d = 0;
	for (let i = t; i < n; i += r) {
		let t = e[i] - l, n = e[i + 1] - u;
		o[d++] = l + t * s - n * c, o[d++] = u + t * c + n * s;
		for (let t = i + 2; t < i + r; ++t) o[d++] = e[t];
	}
	return o && o.length != d && (o.length = d), o;
}
function Vc(e, t, n, r, i, a, o, s) {
	s ||= [];
	let c = o[0], l = o[1], u = 0;
	for (let o = t; o < n; o += r) {
		let t = e[o] - c, n = e[o + 1] - l;
		s[u++] = c + i * t, s[u++] = l + a * n;
		for (let t = o + 2; t < o + r; ++t) s[u++] = e[t];
	}
	return s && s.length != u && (s.length = u), s;
}
function Hc(e, t, n, r, i, a, o) {
	o ||= [];
	let s = 0;
	for (let c = t; c < n; c += r) {
		o[s++] = e[c] + i, o[s++] = e[c + 1] + a;
		for (let t = c + 2; t < c + r; ++t) o[s++] = e[t];
	}
	return o && o.length != s && (o.length = s), o;
}
// node_modules/ol/geom/Geometry.js
var Uc = Kt(), Wc = [NaN, NaN], Gc = class extends Tt {
	constructor() {
		super(), this.extent_ = tr(), this.extentRevision_ = -1, this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = 0, this.simplifyTransformedInternal = St((e, t, n) => {
			if (!n) return this.getSimplifiedGeometry(t);
			let r = this.clone();
			return r.applyTransform(n), r.getSimplifiedGeometry(t);
		});
	}
	simplifyTransformed(e, t) {
		return this.simplifyTransformedInternal(this.getRevision(), e, t);
	}
	clone() {
		return K();
	}
	closestPointXY(e, t, n, r) {
		return K();
	}
	containsXY(e, t) {
		return this.closestPointXY(e, t, Wc, Number.MIN_VALUE) === 0;
	}
	getClosestPoint(e, t) {
		return t ||= [NaN, NaN], this.closestPointXY(e[0], e[1], t, Infinity), t;
	}
	intersectsCoordinate(e) {
		return this.containsXY(e[0], e[1]);
	}
	computeExtent(e) {
		return K();
	}
	getExtent(e) {
		if (this.extentRevision_ != this.getRevision()) {
			let e = this.computeExtent(this.extent_);
			(isNaN(e[0]) || isNaN(e[1])) && Yn(e), this.extentRevision_ = this.getRevision();
		}
		return Un(this.extent_, e);
	}
	rotate(e, t) {
		K();
	}
	scale(e, t, n) {
		K();
	}
	simplify(e) {
		return this.getSimplifiedGeometry(e * e);
	}
	getSimplifiedGeometry(e) {
		return K();
	}
	getType() {
		return K();
	}
	applyTransform(e) {
		K();
	}
	intersectsExtent(e) {
		return K();
	}
	translate(e, t) {
		K();
	}
	transform(e, t) {
		let n = Rt(e);
		if (!n) return this;
		let r = n.getUnits() == "tile-pixels" ? function(e, r, i) {
			let a = n.getExtent(), o = n.getWorldExtent(), s = zn(o) / zn(a);
			Pn(Uc, o[0], o[3], s, -s, 0, 0, 0);
			let c = zc(e, 0, e.length, i, Uc, r), l = Ln(n, t);
			return l ? l(c, c, i) : c;
		} : Ln(n, t);
		return r && this.applyTransform(r), this;
	}
}, Kc = class extends Gc {
	constructor() {
		super(), this.layout = "XY", this.stride = 2, this.flatCoordinates;
	}
	computeExtent(e) {
		return Qn(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	getCoordinates() {
		return K();
	}
	getFirstCoordinate() {
		return this.flatCoordinates.slice(0, this.stride);
	}
	getFlatCoordinates() {
		return this.flatCoordinates;
	}
	getLastCoordinate() {
		return this.flatCoordinates.slice(this.flatCoordinates.length - this.stride);
	}
	getLayout() {
		return this.layout;
	}
	getSimplifiedGeometry(e) {
		if (this.simplifiedGeometryRevision !== this.getRevision() && (this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = this.getRevision()), e < 0 || this.simplifiedGeometryMaxMinSquaredTolerance !== 0 && e <= this.simplifiedGeometryMaxMinSquaredTolerance) return this;
		let t = this.getSimplifiedGeometryInternal(e);
		return t.getFlatCoordinates().length < this.flatCoordinates.length ? t : (this.simplifiedGeometryMaxMinSquaredTolerance = e, this);
	}
	getSimplifiedGeometryInternal(e) {
		return this;
	}
	getStride() {
		return this.stride;
	}
	setFlatCoordinates(e, t) {
		this.stride = Jc(e), this.layout = e, this.flatCoordinates = t;
	}
	setCoordinates(e, t) {
		K();
	}
	setLayout(e, t, n) {
		let r;
		if (e) r = Jc(e);
		else {
			for (let e = 0; e < n; ++e) {
				if (t.length === 0) {
					this.layout = "XY", this.stride = 2;
					return;
				}
				t = t[0];
			}
			r = t.length, e = qc(r);
		}
		this.layout = e, this.stride = r;
	}
	applyTransform(e) {
		this.flatCoordinates && (e(this.flatCoordinates, this.flatCoordinates, this.layout.startsWith("XYZ") ? 3 : 2, this.stride), this.changed());
	}
	rotate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			Bc(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
	scale(e, t, n) {
		t === void 0 && (t = e), n ||= Rn(this.getExtent());
		let r = this.getFlatCoordinates();
		if (r) {
			let i = this.getStride();
			Vc(r, 0, r.length, i, e, t, n, r), this.changed();
		}
	}
	translate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			Hc(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
};
function qc(e) {
	let t;
	return e == 2 ? t = "XY" : e == 3 ? t = "XYZ" : e == 4 && (t = "XYZM"), t;
}
function Jc(e) {
	let t;
	return e == "XY" ? t = 2 : e == "XYZ" || e == "XYM" ? t = 3 : e == "XYZM" && (t = 4), t;
}
function Yc(e, t, n) {
	let r = e.getFlatCoordinates();
	if (!r) return null;
	let i = e.getStride();
	return zc(r, 0, r.length, i, t, n);
}
// node_modules/ol/geom/flat/area.js
function Xc(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1], s = 0, c = 0;
	for (; t < n; t += r) {
		let n = e[t] - a, r = e[t + 1] - o;
		i += c * n - s * r, s = n, c = r;
	}
	return i / 2;
}
function Zc(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Xc(e, t, o, r), t = o;
	}
	return i;
}
function Qc(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Zc(e, t, o, r), t = o[o.length - 1];
	}
	return i;
}
// node_modules/ol/geom/flat/closest.js
function $c(e, t, n, r, i, a, o) {
	let s = e[t], c = e[t + 1], l = e[n] - s, u = e[n + 1] - c, d;
	if (l === 0 && u === 0) d = t;
	else {
		let f = ((i - s) * l + (a - c) * u) / (l * l + u * u);
		if (f > 1) d = n;
		else if (f > 0) {
			for (let i = 0; i < r; ++i) o[i] = gn(e[t + i], e[n + i], f);
			o.length = r;
			return;
		} else d = t;
	}
	for (let t = 0; t < r; ++t) o[t] = e[d + t];
	o.length = r;
}
function el(e, t, n, r, i) {
	let a = e[t], o = e[t + 1];
	for (t += r; t < n; t += r) {
		let n = e[t], r = e[t + 1], s = sn(a, o, n, r);
		s > i && (i = s), a = n, o = r;
	}
	return i;
}
function tl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = el(e, t, o, r, i), t = o;
	}
	return i;
}
function nl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = tl(e, t, o, r, i), t = o[o.length - 1];
	}
	return i;
}
function rl(e, t, n, r, i, a, o, s, c, l, u) {
	if (t == n) return l;
	let d, f;
	if (i === 0) {
		if (f = sn(o, s, e[t], e[t + 1]), f < l) {
			for (d = 0; d < r; ++d) c[d] = e[t + d];
			return c.length = r, f;
		}
		return l;
	}
	u ||= [NaN, NaN];
	let p = t + r;
	for (; p < n;) if ($c(e, p - r, p, r, o, s, u), f = sn(o, s, u[0], u[1]), f < l) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r, p += r;
	} else p += r * Math.max((Math.sqrt(f) - Math.sqrt(l)) / i | 0, 1);
	if (a && ($c(e, n - r, t, r, o, s, u), f = sn(o, s, u[0], u[1]), f < l)) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r;
	}
	return l;
}
function il(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = rl(e, t, f, r, i, a, o, s, c, l, u), t = f;
	}
	return l;
}
function al(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = il(e, t, f, r, i, a, o, s, c, l, u), t = f[f.length - 1];
	}
	return l;
}
// node_modules/ol/geom/flat/deflate.js
function ol(e, t, n, r) {
	for (let i = 0; i < r; ++i) e[t++] = n[i];
	return t;
}
function sl(e, t, n, r) {
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (let n = 0; n < r; ++n) e[t++] = a[n];
	}
	return t;
}
function cl(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = sl(e, t, n[o], r);
		i[a++] = s, t = s;
	}
	return i.length = a, i;
}
function ll(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = cl(e, t, n[o], r, i[a]);
		s.length === 0 && (s[0] = t), i[a++] = s, t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/inflate.js
function ul(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = t; o < n; o += r) i[a++] = e.slice(o, o + r);
	return i.length = a, i;
}
function dl(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = ul(e, t, s, r, i[a]), t = s;
	}
	return i.length = a, i;
}
function fl(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = s.length === 1 && s[0] === t ? [] : dl(e, t, s, r, i[a]), t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/simplify.js
function pl(e, t, n, r, i, a, o) {
	let s = (n - t) / r;
	if (s < 3) {
		for (; t < n; t += r) a[o++] = e[t], a[o++] = e[t + 1];
		return o;
	}
	let c = Array(s);
	c[0] = 1, c[s - 1] = 1;
	let l = [t, n - r], u = 0;
	for (; l.length > 0;) {
		let n = l.pop(), a = l.pop(), o = 0, s = e[a], d = e[a + 1], f = e[n], p = e[n + 1];
		for (let t = a + r; t < n; t += r) {
			let n = e[t], r = e[t + 1], i = Sn(n, r, s, d, f, p);
			i > o && (u = t, o = i);
		}
		o > i && (c[(u - t) / r] = 1, a + r < u && l.push(a, u), u + r < n && l.push(u, n));
	}
	for (let n = 0; n < s; ++n) c[n] && (a[o++] = e[t + n * r], a[o++] = e[t + n * r + 1]);
	return o;
}
function ml(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = pl(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function hl(e, t) {
	return t * Math.round(e / t);
}
function gl(e, t, n, r, i, a, o) {
	if (t == n) return o;
	let s = hl(e[t], i), c = hl(e[t + 1], i);
	t += r, a[o++] = s, a[o++] = c;
	let l, u;
	do
		if (l = hl(e[t], i), u = hl(e[t + 1], i), t += r, t == n) return a[o++] = l, a[o++] = u, o;
	while (l == s && u == c);
	for (; t < n;) {
		let n = hl(e[t], i), d = hl(e[t + 1], i);
		if (t += r, n == l && d == u) continue;
		let f = l - s, p = u - c, m = n - s, h = d - c;
		f * h == p * m && (f < 0 && m < f || f == m || f > 0 && m > f) && (p < 0 && h < p || p == h || p > 0 && h > p) ? (l = n, u = d) : (a[o++] = l, a[o++] = u, s = l, c = u, l = n, u = d);
	}
	return a[o++] = l, a[o++] = u, o;
}
function _l(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = gl(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function vl(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c], u = [];
		o = _l(e, t, l, r, i, a, o, u), s.push(u), t = l[l.length - 1];
	}
	return o;
}
// node_modules/ol/geom/LinearRing.js
var yl = class e extends Kc {
	constructor(e, t) {
		super(), this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, t !== void 0 && !Array.isArray(e[0]) ? this.setFlatCoordinates(t, e) : this.setCoordinates(e, t);
	}
	clone() {
		return new e(this.flatCoordinates.slice(), this.layout);
	}
	closestPointXY(e, t, n, r) {
		return r < qn(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(el(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), rl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	getArea() {
		return Xc(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getCoordinates() {
		return ul(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getSimplifiedGeometryInternal(t) {
		let n = [];
		return n.length = pl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, t, n, 0), new e(n, "XY");
	}
	getType() {
		return "LinearRing";
	}
	intersectsExtent(e) {
		return cn(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 1), this.flatCoordinates ||= [], this.flatCoordinates.length = sl(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
}, bl = class e extends Kc {
	constructor(e, t) {
		super(), this.setCoordinates(e, t);
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout);
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		let i = this.flatCoordinates, a = sn(e, t, i[0], i[1]);
		if (a < r) {
			let e = this.stride;
			for (let t = 0; t < e; ++t) n[t] = i[t];
			return n.length = e, a;
		}
		return r;
	}
	getCoordinates() {
		return this.flatCoordinates.slice();
	}
	computeExtent(e) {
		return $n(this.flatCoordinates, e);
	}
	getType() {
		return "Point";
	}
	intersectsExtent(e) {
		return Jn(e, this.flatCoordinates[0], this.flatCoordinates[1]);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 0), this.flatCoordinates ||= [], this.flatCoordinates.length = ol(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
};
// node_modules/ol/geom/flat/interiorpoint.js
function xl(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m = i[a + 1], h = [];
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (u = e[a - r], f = e[a - r + 1], s = t; s < a; s += r) d = e[s], p = e[s + 1], (m <= f && p <= m || f <= m && m <= p) && (l = (m - f) / (p - f) * (d - u) + u, h.push(l)), u = d, f = p;
	}
	let g = NaN, _ = -Infinity;
	for (h.sort(zt), u = h[0], s = 1, c = h.length; s < c; ++s) {
		d = h[s];
		let i = Math.abs(d - u);
		i > _ && (l = (u + d) / 2, G(e, t, n, r, l, m) && (g = l, _ = i)), u = d;
	}
	return isNaN(g) && (g = i[a]), o ? (o.push(g, m, _), o) : [
		g,
		m,
		_
	];
}
function Sl(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		a = xl(e, t, s, r, i, 2 * o, a), t = s[s.length - 1];
	}
	return a;
}
// node_modules/ol/geom/flat/reverse.js
function Cl(e, t, n, r) {
	for (; t < n - r;) {
		for (let i = 0; i < r; ++i) {
			let a = e[t + i];
			e[t + i] = e[n - r + i], e[n - r + i] = a;
		}
		t += r, n -= r;
	}
}
// node_modules/ol/geom/flat/orient.js
function wl(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		i += (n - a) * (r + o), a = n, o = r;
	}
	return i === 0 ? void 0 : i > 0;
}
function Tl(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = wl(e, t, o, r);
		if (a === 0) {
			if (i && s || !i && !s) return !1;
		} else if (i && !s || !i && s) return !1;
		t = o;
	}
	return !0;
}
function El(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (!Tl(e, t, o, r, i)) return !1;
		o.length && (t = o[o.length - 1]);
	}
	return !0;
}
function Dl(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = wl(e, t, o, r);
		(a === 0 ? i && s || !i && !s : i && !s || !i && s) && Cl(e, t, o, r), t = o;
	}
	return t;
}
function Ol(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) t = Dl(e, t, n[a], r, i);
	return t;
}
function kl(e, t) {
	let n = [], r = 0, i = 0, a;
	for (let o = 0, s = t.length; o < s; ++o) {
		let s = t[o], c = wl(e, r, s, 2);
		if (a === void 0 && (a = c), c === a) n.push(t.slice(i, o + 1));
		else {
			if (n.length === 0) continue;
			n[n.length - 1].push(t[i]);
		}
		i = o + 1, r = s;
	}
	return n;
}
// node_modules/ol/geom/Polygon.js
var Al = class e extends Kc {
	constructor(e, t, n) {
		super(), this.ends_ = [], this.flatInteriorPointRevision_ = -1, this.flatInteriorPoint_ = null, this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, this.orientedRevision_ = -1, this.orientedFlatCoordinates_ = null, t !== void 0 && n ? (this.setFlatCoordinates(t, e), this.ends_ = n) : this.setCoordinates(e, t);
	}
	appendLinearRing(e) {
		this.flatCoordinates ? Pt(this.flatCoordinates, e.getFlatCoordinates()) : this.flatCoordinates = e.getFlatCoordinates().slice(), this.ends_.push(this.flatCoordinates.length), this.changed();
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout, this.ends_.slice());
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		return r < qn(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(tl(this.flatCoordinates, 0, this.ends_, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), il(this.flatCoordinates, 0, this.ends_, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	containsXY(e, t) {
		return G(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, t);
	}
	getArea() {
		return Zc(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride);
	}
	getCoordinates(e) {
		let t;
		return e === void 0 ? t = this.flatCoordinates : (t = this.getOrientedFlatCoordinates().slice(), Dl(t, 0, this.ends_, this.stride, e)), dl(t, 0, this.ends_, this.stride);
	}
	getEnds() {
		return this.ends_;
	}
	getFlatInteriorPoint() {
		if (this.flatInteriorPointRevision_ != this.getRevision()) {
			let e = Rn(this.getExtent());
			this.flatInteriorPoint_ = xl(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, 0), this.flatInteriorPointRevision_ = this.getRevision();
		}
		return this.flatInteriorPoint_;
	}
	getInteriorPoint() {
		return new bl(this.getFlatInteriorPoint(), "XYM");
	}
	getLinearRingCount() {
		return this.ends_.length;
	}
	getLinearRing(e) {
		return e < 0 || this.ends_.length <= e ? null : new yl(this.flatCoordinates.slice(e === 0 ? 0 : this.ends_[e - 1], this.ends_[e]), this.layout);
	}
	getLinearRings() {
		let e = this.layout, t = this.flatCoordinates, n = this.ends_, r = [], i = 0;
		for (let a = 0, o = n.length; a < o; ++a) {
			let o = n[a], s = new yl(t.slice(i, o), e);
			r.push(s), i = o;
		}
		return r;
	}
	getOrientedFlatCoordinates() {
		if (this.orientedRevision_ != this.getRevision()) {
			let e = this.flatCoordinates;
			Tl(e, 0, this.ends_, this.stride) ? this.orientedFlatCoordinates_ = e : (this.orientedFlatCoordinates_ = e.slice(), this.orientedFlatCoordinates_.length = Dl(this.orientedFlatCoordinates_, 0, this.ends_, this.stride)), this.orientedRevision_ = this.getRevision();
		}
		return this.orientedFlatCoordinates_;
	}
	getSimplifiedGeometryInternal(t) {
		let n = [], r = [];
		return n.length = _l(this.flatCoordinates, 0, this.ends_, this.stride, Math.sqrt(t), n, 0, r), new e(n, "XY", r);
	}
	getType() {
		return "Polygon";
	}
	intersectsExtent(e) {
		return Mn(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 2), this.flatCoordinates ||= [];
		let n = cl(this.flatCoordinates, 0, e, this.stride, this.ends_);
		this.flatCoordinates.length = n.length === 0 ? 0 : n[n.length - 1], this.changed();
	}
};
function jl(e) {
	if (Vn(e)) throw Error("Cannot create polygon from empty extent");
	let t = e[0], n = e[1], r = e[2], i = e[3], a = [
		t,
		n,
		t,
		i,
		r,
		i,
		r,
		n,
		t,
		n
	];
	return new Al(a, "XY", [a.length]);
}
// node_modules/ol/resolutionconstraint.js
function Ml(e, t, n, r) {
	let i = Wn(t) / n[0], a = zn(t) / n[1];
	return r ? Math.min(e, Math.max(i, a)) : Math.min(e, Math.min(i, a));
}
function Nl(e, t, n) {
	let r = Math.min(e, t);
	return r *= Math.log(1 + 50 * Math.max(0, e / t - 1)) / 50 + 1, n && (r = Math.max(r, n), r /= Math.log(1 + 50 * Math.max(0, n / e - 1)) / 50 + 1), Dn(r, n / 2, t * 2);
}
function Pl(e, t, n, r) {
	return t = t === void 0 || t, (function(i, a, o, s) {
		if (i !== void 0) {
			let c = e[0], l = e[e.length - 1], u = n ? Ml(c, n, o, !!r) : c;
			if (s) return t ? Nl(i, u, l) : Dn(i, l, u);
			let d = Math.floor(Wt(e, Math.min(u, i), a));
			return e[d] > u && d < e.length - 1 ? e[d + 1] : e[d];
		}
	});
}
function Fl(e, t, n, r, i, a) {
	return r = r === void 0 || r, n = n === void 0 ? 0 : n, (function(o, s, c, l) {
		if (o !== void 0) {
			let u = i ? Ml(t, i, c, !!a) : t;
			if (l) return r ? Nl(o, u, n) : Dn(o, n, u);
			let d = Math.ceil(Math.log(t / u) / Math.log(e) - 1e-9), f = -s * .499999999 + .5, p = Math.floor(Math.log(t / Math.min(u, o)) / Math.log(e) + f), m = t / e ** +Math.max(d, p);
			return Dn(m, n, u);
		}
	});
}
function Il(e, t, n, r, i) {
	return n = n === void 0 || n, (function(a, o, s, c) {
		if (a !== void 0) {
			let o = r ? Ml(e, r, s, !!i) : e;
			return !n || !c ? Dn(a, t, o) : Nl(a, o, t);
		}
	});
}
// node_modules/ol/rotationconstraint.js
function Ll(e) {
	if (e !== void 0) return 0;
}
function Rl(e) {
	if (e !== void 0) return e;
}
function zl(e) {
	let t = 2 * Math.PI / e;
	return (function(e, n) {
		if (n) return e;
		if (e !== void 0) return e = Math.floor(e / t + .5) * t, e;
	});
}
function Bl(e) {
	let t = e === void 0 ? dn(5) : e;
	return (function(e, n) {
		return n || e === void 0 ? e : Math.abs(e) <= t ? 0 : e;
	});
}
// node_modules/ol/View.js
var Vl = 0, Hl = class extends Tt {
	constructor(e) {
		super(), this.on, this.once, this.un, e = Object.assign({}, e), this.hints_ = [0, 0], this.animations_ = [], this.updateAnimationKey_, this.projection_ = pn(e.projection, "EPSG:3857"), this.viewportSize_ = [100, 100], this.targetCenter_ = null, this.targetResolution_, this.targetRotation_, this.nextCenter_ = null, this.nextResolution_, this.nextRotation_, this.cancelAnchor_ = void 0, e.projection && Bt(), e.center && (e.center = kt(e.center, this.projection_)), e.extent && (e.extent = Nt(e.extent, this.projection_)), this.applyOptions_(e);
	}
	applyOptions_(e) {
		let t = Object.assign({}, e);
		for (let e in Ic) delete t[e];
		this.setProperties(t, !0);
		let n = Gl(e);
		this.maxResolution_ = n.maxResolution, this.minResolution_ = n.minResolution, this.zoomFactor_ = n.zoomFactor, this.resolutions_ = e.resolutions, this.padding_ = e.padding, this.minZoom_ = n.minZoom;
		let r = Wl(e), i = n.constraint, a = Kl(e);
		this.constraints_ = {
			center: r,
			resolution: i,
			rotation: a
		}, this.setRotation(e.rotation === void 0 ? 0 : e.rotation), this.setCenterInternal(e.center === void 0 ? null : e.center), e.resolution === void 0 ? e.zoom !== void 0 && this.setZoom(e.zoom) : this.setResolution(e.resolution);
	}
	get padding() {
		return this.padding_;
	}
	set padding(e) {
		let t = this.padding_;
		this.padding_ = e;
		let n = this.getCenterInternal();
		if (n) {
			let r = e || [
				0,
				0,
				0,
				0
			];
			t ||= [
				0,
				0,
				0,
				0
			];
			let i = this.getResolution(), a = i / 2 * (r[3] - t[3] + t[1] - r[1]), o = i / 2 * (r[0] - t[0] + t[2] - r[2]);
			this.setCenterInternal([n[0] + a, n[1] - o]);
		}
	}
	getUpdatedOptions_(e) {
		let t = this.getProperties();
		return t.resolution === void 0 ? t.zoom = this.getZoom() : t.resolution = this.getResolution(), t.center = this.getCenterInternal(), t.rotation = this.getRotation(), Object.assign({}, t, e);
	}
	animate(e) {
		this.isDef() && !this.getAnimating() && this.resolveConstraints(0);
		let t = Array(arguments.length);
		for (let e = 0; e < t.length; ++e) {
			let n = arguments[e];
			n.center && (n = Object.assign({}, n), n.center = kt(n.center, this.getProjection())), n.anchor && (n = Object.assign({}, n), n.anchor = kt(n.anchor, this.getProjection())), t[e] = n;
		}
		this.animateInternal.apply(this, t);
	}
	animateInternal(e) {
		let t = arguments.length, n;
		t > 1 && typeof arguments[t - 1] == "function" && (n = arguments[t - 1], --t);
		let r = 0;
		for (; r < t && !this.isDef(); ++r) {
			let e = arguments[r];
			e.center && this.setCenterInternal(e.center), e.zoom === void 0 ? e.resolution && this.setResolution(e.resolution) : this.setZoom(e.zoom), e.rotation !== void 0 && this.setRotation(e.rotation);
		}
		if (r === t) {
			n && Ul(n, !0);
			return;
		}
		let i = Date.now(), a = this.targetCenter_.slice(), o = this.targetResolution_, s = this.targetRotation_, c = [];
		for (; r < t; ++r) {
			let e = arguments[r], t = {
				start: i,
				complete: !1,
				anchor: e.anchor,
				duration: e.duration === void 0 ? 1e3 : e.duration,
				easing: e.easing || $t,
				callback: n
			};
			if (e.center && (t.sourceCenter = a, t.targetCenter = e.center.slice(), a = t.targetCenter), e.zoom === void 0 ? e.resolution && (t.sourceResolution = o, t.targetResolution = e.resolution, o = t.targetResolution) : (t.sourceResolution = o, t.targetResolution = this.getResolutionForZoom(e.zoom), o = t.targetResolution), e.rotation !== void 0) {
				t.sourceRotation = s;
				let n = jn(e.rotation - s + Math.PI, 2 * Math.PI) - Math.PI;
				t.targetRotation = s + n, s = t.targetRotation;
			}
			ql(t) ? t.complete = !0 : i += t.duration, c.push(t);
		}
		this.animations_.push(c), this.setHint(Fc.ANIMATING, 1), this.updateAnimations_();
	}
	getAnimating() {
		return this.hints_[Fc.ANIMATING] > 0;
	}
	getInteracting() {
		return this.hints_[Fc.INTERACTING] > 0;
	}
	cancelAnimations() {
		this.setHint(Fc.ANIMATING, -this.hints_[Fc.ANIMATING]);
		let e;
		for (let t = 0, n = this.animations_.length; t < n; ++t) {
			let n = this.animations_[t];
			if (n[0].callback && Ul(n[0].callback, !1), !e) for (let t = 0, r = n.length; t < r; ++t) {
				let r = n[t];
				if (!r.complete) {
					e = r.anchor;
					break;
				}
			}
		}
		this.animations_.length = 0, this.cancelAnchor_ = e, this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
	}
	updateAnimations_() {
		if (this.updateAnimationKey_ !== void 0 && (cancelAnimationFrame(this.updateAnimationKey_), this.updateAnimationKey_ = void 0), !this.getAnimating()) return;
		let e = Date.now(), t = !1;
		for (let n = this.animations_.length - 1; n >= 0; --n) {
			let r = this.animations_[n], i = !0;
			for (let n = 0, a = r.length; n < a; ++n) {
				let a = r[n];
				if (a.complete) continue;
				let o = e - a.start, s = a.duration > 0 ? o / a.duration : 1;
				s >= 1 ? (a.complete = !0, s = 1) : i = !1;
				let c = a.easing(s);
				if (a.sourceCenter) {
					let e = a.sourceCenter[0], t = a.sourceCenter[1], n = a.targetCenter[0], r = a.targetCenter[1];
					this.nextCenter_ = a.targetCenter;
					let i = e + c * (n - e), o = t + c * (r - t);
					this.targetCenter_ = [i, o];
				}
				if (a.sourceResolution && a.targetResolution) {
					let e = c === 1 ? a.targetResolution : a.sourceResolution + c * (a.targetResolution - a.sourceResolution);
					if (a.anchor) {
						let t = this.getViewportSize_(this.getRotation()), n = this.constraints_.resolution(e, 0, t, !0);
						this.targetCenter_ = this.calculateCenterZoom(n, a.anchor);
					}
					this.nextResolution_ = a.targetResolution, this.targetResolution_ = e, this.applyTargetState_(!0);
				}
				if (a.sourceRotation !== void 0 && a.targetRotation !== void 0) {
					let e = c === 1 ? jn(a.targetRotation + Math.PI, 2 * Math.PI) - Math.PI : a.sourceRotation + c * (a.targetRotation - a.sourceRotation);
					if (a.anchor) {
						let t = this.constraints_.rotation(e, !0);
						this.targetCenter_ = this.calculateCenterRotate(t, a.anchor);
					}
					this.nextRotation_ = a.targetRotation, this.targetRotation_ = e;
				}
				if (this.applyTargetState_(!0), t = !0, !a.complete) break;
			}
			if (i) {
				this.animations_[n] = null, this.setHint(Fc.ANIMATING, -1), this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
				let e = r[0].callback;
				e && Ul(e, !0);
			}
		}
		this.animations_ = this.animations_.filter(Boolean), t && this.updateAnimationKey_ === void 0 && (this.updateAnimationKey_ = requestAnimationFrame(this.updateAnimations_.bind(this)));
	}
	calculateCenterRotate(e, t) {
		let n, r = this.getCenterInternal();
		return r !== void 0 && (n = [r[0] - t[0], r[1] - t[1]], yn(n, e - this.getRotation()), xt(n, t)), n;
	}
	calculateCenterZoom(e, t) {
		let n, r = this.getCenterInternal(), i = this.getResolution();
		return r !== void 0 && i !== void 0 && (n = [t[0] - e * (t[0] - r[0]) / i, t[1] - e * (t[1] - r[1]) / i]), n;
	}
	getViewportSize_(e) {
		let t = this.viewportSize_;
		if (e) {
			let n = t[0], r = t[1];
			return [Math.abs(n * Math.cos(e)) + Math.abs(r * Math.sin(e)), Math.abs(n * Math.sin(e)) + Math.abs(r * Math.cos(e))];
		}
		return t;
	}
	setViewportSize(e) {
		this.viewportSize_ = Array.isArray(e) ? e.slice() : [100, 100], this.getAnimating() || this.resolveConstraints(0);
	}
	getCenter() {
		let e = this.getCenterInternal();
		return e && Mt(e, this.getProjection());
	}
	getCenterInternal() {
		return this.get(Ic.CENTER);
	}
	getConstraints() {
		return this.constraints_;
	}
	getConstrainResolution() {
		return this.get("constrainResolution");
	}
	getHints(e) {
		return e === void 0 ? this.hints_.slice() : (e[0] = this.hints_[0], e[1] = this.hints_[1], e);
	}
	calculateExtent(e) {
		let t = this.calculateExtentInternal(e);
		return Jt(t, this.getProjection());
	}
	calculateExtentInternal(e) {
		e ||= this.getViewportSizeMinusPadding_();
		let t = this.getCenterInternal();
		ln(t, "The view center is not defined");
		let n = this.getResolution();
		ln(n !== void 0, "The view resolution is not defined");
		let r = this.getRotation();
		return ln(r !== void 0, "The view rotation is not defined"), Bn(t, n, r, e);
	}
	getMaxResolution() {
		return this.maxResolution_;
	}
	getMinResolution() {
		return this.minResolution_;
	}
	getMaxZoom() {
		return this.getZoomForResolution(this.minResolution_);
	}
	setMaxZoom(e) {
		this.applyOptions_(this.getUpdatedOptions_({ maxZoom: e }));
	}
	getMinZoom() {
		return this.getZoomForResolution(this.maxResolution_);
	}
	setMinZoom(e) {
		this.applyOptions_(this.getUpdatedOptions_({ minZoom: e }));
	}
	setConstrainResolution(e) {
		this.applyOptions_(this.getUpdatedOptions_({ constrainResolution: e }));
	}
	getProjection() {
		return this.projection_;
	}
	getResolution() {
		return this.get(Ic.RESOLUTION);
	}
	getResolutions() {
		return this.resolutions_;
	}
	getResolutionForExtent(e, t) {
		return this.getResolutionForExtentInternal(Nt(e, this.getProjection()), t);
	}
	getResolutionForExtentInternal(e, t) {
		t ||= this.getViewportSizeMinusPadding_();
		let n = Wn(e) / t[0], r = zn(e) / t[1];
		return Math.max(n, r);
	}
	getResolutionForValueFunction(e) {
		e ||= 2;
		let t = this.getConstrainedResolution(this.maxResolution_), n = this.minResolution_, r = Math.log(t / n) / Math.log(e);
		return (function(n) {
			return t / e ** +(n * r);
		});
	}
	getRotation() {
		return this.get(Ic.ROTATION);
	}
	getValueForResolutionFunction(e) {
		let t = Math.log(e || 2), n = this.getConstrainedResolution(this.maxResolution_), r = this.minResolution_, i = Math.log(n / r) / t;
		return (function(e) {
			return Math.log(n / e) / t / i;
		});
	}
	getViewportSizeMinusPadding_(e) {
		let t = this.getViewportSize_(e), n = this.padding_;
		return n && (t = [t[0] - n[1] - n[3], t[1] - n[0] - n[2]]), t;
	}
	getState() {
		let e = this.getProjection(), t = this.getResolution(), n = this.getRotation(), r = this.getCenterInternal(), i = this.padding_;
		if (i) {
			let e = this.getViewportSizeMinusPadding_();
			r = Jl(r, this.getViewportSize_(), [e[0] / 2 + i[3], e[1] / 2 + i[0]], t, n);
		}
		return {
			center: r.slice(0),
			projection: e === void 0 ? null : e,
			resolution: t,
			nextCenter: this.nextCenter_,
			nextResolution: this.nextResolution_,
			nextRotation: this.nextRotation_,
			rotation: n,
			zoom: this.getZoom()
		};
	}
	getViewStateAndExtent() {
		return {
			viewState: this.getState(),
			extent: this.calculateExtent()
		};
	}
	getZoom() {
		let e, t = this.getResolution();
		return t !== void 0 && (e = this.getZoomForResolution(t)), e;
	}
	getZoomForResolution(e) {
		let t = this.minZoom_ || 0, n, r;
		if (this.resolutions_) {
			let i = Wt(this.resolutions_, e, 1);
			t = i, n = this.resolutions_[i], r = i == this.resolutions_.length - 1 ? 2 : n / this.resolutions_[i + 1];
		} else n = this.maxResolution_, r = this.zoomFactor_;
		return t + Math.log(n / e) / Math.log(r);
	}
	getResolutionForZoom(e) {
		if (this.resolutions_?.length) {
			if (this.resolutions_.length === 1) return this.resolutions_[0];
			let t = Dn(Math.floor(e), 0, this.resolutions_.length - 2), n = this.resolutions_[t] / this.resolutions_[t + 1];
			return this.resolutions_[t] / n ** +Dn(e - t, 0, 1);
		}
		return this.maxResolution_ / this.zoomFactor_ ** +(e - this.minZoom_);
	}
	fit(e, t) {
		let n;
		if (ln(Array.isArray(e) || typeof e.getSimplifiedGeometry == "function", "Invalid extent or geometry provided as `geometry`"), Array.isArray(e)) ln(!Vn(e), "Cannot fit empty extent provided as `geometry`"), n = jl(Nt(e, this.getProjection()));
		else if (e.getType() === "Circle") {
			let t = Nt(e.getExtent(), this.getProjection());
			n = jl(t), n.rotate(this.getRotation(), Rn(t));
		} else {
			let t = Xt();
			n = t ? e.clone().transform(t, this.getProjection()) : e;
		}
		this.fitInternal(n, t);
	}
	rotatedExtentForGeometry(e) {
		let t = this.getRotation(), n = Math.cos(t), r = Math.sin(-t), i = e.getFlatCoordinates(), a = e.getStride(), o = Infinity, s = Infinity, c = -Infinity, l = -Infinity;
		for (let e = 0, t = i.length; e < t; e += a) {
			let t = i[e] * n - i[e + 1] * r, a = i[e] * r + i[e + 1] * n;
			o = Math.min(o, t), s = Math.min(s, a), c = Math.max(c, t), l = Math.max(l, a);
		}
		return [
			o,
			s,
			c,
			l
		];
	}
	fitInternal(e, t) {
		t ||= {};
		let n = t.size;
		n ||= this.getViewportSizeMinusPadding_();
		let r = t.padding === void 0 ? [
			0,
			0,
			0,
			0
		] : t.padding, i = t.nearest !== void 0 && t.nearest, a;
		a = t.minResolution === void 0 ? t.maxZoom === void 0 ? 0 : this.getResolutionForZoom(t.maxZoom) : t.minResolution;
		let o = this.rotatedExtentForGeometry(e), s = this.getResolutionForExtentInternal(o, [n[0] - r[1] - r[3], n[1] - r[0] - r[2]]);
		s = isNaN(s) ? a : Math.max(s, a), s = this.getConstrainedResolution(s, +!i);
		let c = this.getRotation(), l = Math.sin(c), u = Math.cos(c), d = Rn(o);
		d[0] += (r[1] - r[3]) / 2 * s, d[1] += (r[0] - r[2]) / 2 * s;
		let f = d[0] * u - d[1] * l, p = d[1] * u + d[0] * l, m = this.getConstrainedCenter([f, p], s), h = t.callback ? t.callback : mn;
		t.duration === void 0 ? (this.targetResolution_ = s, this.targetCenter_ = m, this.applyTargetState_(!1, !0), Ul(h, !0)) : this.animateInternal({
			resolution: s,
			center: m,
			duration: t.duration,
			easing: t.easing
		}, h);
	}
	centerOn(e, t, n) {
		this.centerOnInternal(kt(e, this.getProjection()), t, n);
	}
	centerOnInternal(e, t, n) {
		this.setCenterInternal(Jl(e, t, n, this.getResolution(), this.getRotation()));
	}
	calculateCenterShift(e, t, n, r) {
		let i, a = this.padding_;
		if (a && e) {
			let o = this.getViewportSizeMinusPadding_(-n), s = Jl(e, r, [o[0] / 2 + a[3], o[1] / 2 + a[0]], t, n);
			i = [e[0] - s[0], e[1] - s[1]];
		}
		return i;
	}
	isDef() {
		return !!this.getCenterInternal() && this.getResolution() !== void 0;
	}
	adjustCenter(e) {
		let t = Mt(this.targetCenter_, this.getProjection());
		this.setCenter([t[0] + e[0], t[1] + e[1]]);
	}
	adjustCenterInternal(e) {
		let t = this.targetCenter_;
		this.setCenterInternal([t[0] + e[0], t[1] + e[1]]);
	}
	adjustResolution(e, t) {
		t &&= kt(t, this.getProjection()), this.adjustResolutionInternal(e, t);
	}
	adjustResolutionInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.getViewportSize_(this.getRotation()), i = this.constraints_.resolution(this.targetResolution_ * e, 0, r, n);
		t && (this.targetCenter_ = this.calculateCenterZoom(i, t)), this.targetResolution_ *= e, this.applyTargetState_();
	}
	adjustZoom(e, t) {
		this.adjustResolution(this.zoomFactor_ ** +-e, t);
	}
	adjustRotation(e, t) {
		t &&= kt(t, this.getProjection()), this.adjustRotationInternal(e, t);
	}
	adjustRotationInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.constraints_.rotation(this.targetRotation_ + e, n);
		t && (this.targetCenter_ = this.calculateCenterRotate(r, t)), this.targetRotation_ += e, this.applyTargetState_();
	}
	setCenter(e) {
		this.setCenterInternal(e && kt(e, this.getProjection()));
	}
	setCenterInternal(e) {
		this.targetCenter_ = e, this.applyTargetState_();
	}
	setHint(e, t) {
		return this.hints_[e] += t, this.changed(), this.hints_[e];
	}
	setResolution(e) {
		this.targetResolution_ = e, this.applyTargetState_();
	}
	setRotation(e) {
		this.targetRotation_ = e, this.applyTargetState_();
	}
	setZoom(e) {
		this.setResolution(this.getResolutionForZoom(e));
	}
	applyTargetState_(e, t) {
		let n = this.getAnimating() || this.getInteracting() || t, r = this.constraints_.rotation(this.targetRotation_, n), i = this.getViewportSize_(r), a = this.constraints_.resolution(this.targetResolution_, 0, i, n), o = this.constraints_.center(this.targetCenter_, a, i, n, this.calculateCenterShift(this.targetCenter_, a, r, i));
		this.get(Ic.ROTATION) !== r && this.set(Ic.ROTATION, r), this.get(Ic.RESOLUTION) !== a && (this.set(Ic.RESOLUTION, a), this.set("zoom", this.getZoom(), !0)), o && this.get(Ic.CENTER) && kn(this.get(Ic.CENTER), o) || this.set(Ic.CENTER, o), this.getAnimating() && !e && this.cancelAnimations(), this.cancelAnchor_ = void 0;
	}
	resolveConstraints(e, t, n) {
		e = e === void 0 ? 200 : e;
		let r = t || 0, i = this.constraints_.rotation(this.targetRotation_), a = this.getViewportSize_(i), o = this.constraints_.resolution(this.targetResolution_, r, a), s = this.constraints_.center(this.targetCenter_, o, a, !1, this.calculateCenterShift(this.targetCenter_, o, i, a));
		e === 0 && !this.cancelAnchor_ ? (this.targetResolution_ = o, this.targetRotation_ = i, this.targetCenter_ = s, this.applyTargetState_()) : (n ||= e === 0 ? this.cancelAnchor_ : void 0, this.cancelAnchor_ = void 0, this.getResolution() === o && this.getRotation() === i && this.getCenterInternal() && kn(this.getCenterInternal(), s) || (this.getAnimating() && this.cancelAnimations(), this.animateInternal({
			rotation: i,
			center: s,
			resolution: o,
			duration: e,
			easing: Qt,
			anchor: n
		})));
	}
	beginInteraction() {
		this.resolveConstraints(0), this.setHint(Fc.INTERACTING, 1);
	}
	endInteraction(e, t, n) {
		n &&= kt(n, this.getProjection()), this.endInteractionInternal(e, t, n);
	}
	endInteractionInternal(e, t, n) {
		this.getInteracting() && (this.setHint(Fc.INTERACTING, -1), this.resolveConstraints(e, t, n));
	}
	getConstrainedCenter(e, t) {
		let n = this.getViewportSize_(this.getRotation());
		return this.constraints_.center(e, t || this.getResolution(), n);
	}
	getConstrainedZoom(e, t) {
		let n = this.getResolutionForZoom(e);
		return this.getZoomForResolution(this.getConstrainedResolution(n, t));
	}
	getConstrainedResolution(e, t) {
		t ||= 0;
		let n = this.getViewportSize_(this.getRotation());
		return this.constraints_.resolution(e, t, n);
	}
};
function Ul(e, t) {
	setTimeout(function() {
		e(t);
	}, 0);
}
function Wl(e) {
	if (e.extent !== void 0) {
		let t = e.smoothExtentConstraint === void 0 || e.smoothExtentConstraint;
		return Lc(e.extent, e.constrainOnlyCenter, t);
	}
	let t = pn(e.projection, "EPSG:3857");
	if (e.multiWorld !== !0 && t.isGlobal()) {
		let e = t.getExtent().slice();
		return e[0] = -Infinity, e[2] = Infinity, Lc(e, !1, !1);
	}
	return Rc;
}
function Gl(e) {
	let t, n, r, i = e.minZoom === void 0 ? Vl : e.minZoom, a = e.maxZoom === void 0 ? 28 : e.maxZoom, o = e.zoomFactor === void 0 ? 2 : e.zoomFactor, s = e.multiWorld !== void 0 && e.multiWorld, c = e.smoothResolutionConstraint === void 0 || e.smoothResolutionConstraint, l = e.showFullExtent !== void 0 && e.showFullExtent, u = pn(e.projection, "EPSG:3857"), d = u.getExtent(), f = e.constrainOnlyCenter, p = e.extent;
	if (!s && !p && u.isGlobal() && (f = !1, p = d), e.resolutions !== void 0) {
		let o = e.resolutions;
		n = o[i], r = o[a] === void 0 ? o[o.length - 1] : o[a], t = e.constrainResolution ? Pl(o, c, !f && p, l) : Il(n, r, c, !f && p, l);
	} else {
		let s = (d ? Math.max(Wn(d), zn(d)) : 360 * Cn.degrees / u.getMetersPerUnit()) / 256 / 2 ** Vl, m = s / 2 ** 28;
		n = e.maxResolution, n === void 0 ? n = s / o ** +i : i = 0, r = e.minResolution, r === void 0 && (r = e.maxZoom === void 0 ? m : e.maxResolution === void 0 ? s / o ** +a : n / o ** +a), a = i + Math.floor(Math.log(n / r) / Math.log(o)), r = n / o ** +(a - i), t = e.constrainResolution ? Fl(o, n, r, c, !f && p, l) : Il(n, r, c, !f && p, l);
	}
	return {
		constraint: t,
		maxResolution: n,
		minResolution: r,
		minZoom: i,
		zoomFactor: o
	};
}
function Kl(e) {
	if (e.enableRotation === void 0 || e.enableRotation) {
		let t = e.constrainRotation;
		return t === void 0 || t === !0 ? Bl() : t === !1 ? Rl : typeof t == "number" ? zl(t) : Rl;
	}
	return Ll;
}
function ql(e) {
	return !(e.sourceCenter && e.targetCenter && !kn(e.sourceCenter, e.targetCenter) || e.sourceResolution !== e.targetResolution || e.sourceRotation !== e.targetRotation);
}
function Jl(e, t, n, r, i) {
	let a = Math.cos(-i), o = Math.sin(-i), s = e[0] * a - e[1] * o, c = e[1] * a + e[0] * o;
	return s += (t[0] / 2 - n[0]) * r, c += (n[1] - t[1] / 2) * r, o = -o, [s * a - c * o, c * a + s * o];
}
// node_modules/ol/css.js
var Yl = "ol-hidden", Xl = "ol-selectable", Zl = "ol-unselectable", Ql = "ol-control", $l = "ol-collapsed", eu = /* @__PURE__ */ RegExp("^\\s*(?=(?:(?:[-a-z]+\\s*){0,2}(italic|oblique))?)(?=(?:(?:[-a-z]+\\s*){0,2}(small-caps))?)(?=(?:(?:[-a-z]+\\s*){0,2}(bold(?:er)?|lighter|[1-9]00 ))?)(?:(?:normal|\\1|\\2|\\3)\\s*){0,3}((?:xx?-)?(?:small|large)|medium|smaller|larger|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx]))(?:\\s*\\/\\s*(normal|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx])?))?\\s*([-,\\\"\\'\\sa-z0-9]+?)\\s*$", "i"), tu = [
	"style",
	"variant",
	"weight",
	"size",
	"lineHeight",
	"family"
], nu = {
	normal: 400,
	bold: 700
}, ru = function(e) {
	let t = e.match(eu);
	if (!t) return null;
	let n = {
		lineHeight: "normal",
		size: "1.2em",
		style: "normal",
		weight: "400",
		variant: "normal"
	};
	for (let e = 0, r = tu.length; e < r; ++e) {
		let r = t[e + 1];
		r !== void 0 && (n[tu[e]] = typeof r == "string" ? r.trim() : r);
	}
	return isNaN(Number(n.weight)) && n.weight in nu && (n.weight = nu[n.weight]), n.families = n.family.split(/,\s?/).map((e) => e.trim().replace(/^['"]|['"]$/g, "")), n;
}, iu = class extends Tt {
	constructor(e) {
		super();
		let t = e.element;
		t && !e.target && !t.style.pointerEvents && (t.style.pointerEvents = "auto"), this.element = t || null, this.target_ = null, this.map_ = null, this.listenerKeys = [], e.render && (this.render = e.render), e.target && this.setTarget(e.target);
	}
	disposeInternal() {
		this.element?.remove(), super.disposeInternal();
	}
	getMap() {
		return this.map_;
	}
	setMap(e) {
		this.map_ && this.element?.remove();
		for (let e = 0, t = this.listenerKeys.length; e < t; ++e) Yt(this.listenerKeys[e]);
		if (this.listenerKeys.length = 0, this.map_ = e, e) {
			let t = this.target_ ?? e.getOverlayContainerStopEvent();
			this.element && t && t.appendChild(this.element), this.render !== mn && this.listenerKeys.push(H(e, kc.POSTRENDER, this.render, this)), e.render();
		}
	}
	render(e) {}
	setTarget(e) {
		this.target_ = typeof e == "string" ? document.getElementById(e) : e;
	}
}, au = class extends iu {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		}), this.ulElement_ = document.createElement("ul"), this.collapsed_ = e.collapsed === void 0 || e.collapsed, this.userCollapsed_ = this.collapsed_, this.overrideCollapsible_ = e.collapsible !== void 0, this.collapsible_ = e.collapsible === void 0 || e.collapsible, this.collapsible_ || (this.collapsed_ = !1), this.attributions_ = e.attributions;
		let t = e.className === void 0 ? "ol-attribution" : e.className, n = e.tipLabel === void 0 ? "Attributions" : e.tipLabel, r = e.expandClassName === void 0 ? t + "-expand" : e.expandClassName, i = e.collapseLabel === void 0 ? "›" : e.collapseLabel, a = e.collapseClassName === void 0 ? t + "-collapse" : e.collapseClassName;
		typeof i == "string" ? (this.collapseLabel_ = document.createElement("span"), this.collapseLabel_.textContent = i, this.collapseLabel_.className = a) : this.collapseLabel_ = i;
		let o = e.label === void 0 ? "i" : e.label;
		typeof o == "string" ? (this.label_ = document.createElement("span"), this.label_.textContent = o, this.label_.className = r) : this.label_ = o;
		let s = this.collapsible_ && !this.collapsed_ ? this.collapseLabel_ : this.label_;
		this.toggleButton_ = document.createElement("button"), this.toggleButton_.setAttribute("type", "button"), this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)), this.toggleButton_.title = n, this.toggleButton_.appendChild(s), this.toggleButton_.addEventListener(U.CLICK, this.handleClick_.bind(this), !1);
		let c = t + " " + Zl + " " + Ql + (this.collapsed_ && this.collapsible_ ? " " + $l : "") + (this.collapsible_ ? "" : " ol-uncollapsible"), l = this.element;
		l.className = c, l.appendChild(this.toggleButton_), l.appendChild(this.ulElement_), this.renderedAttributions_ = [], this.renderedVisible_ = !0;
	}
	collectSourceAttributions_(e) {
		let t = this.getMap();
		if (!t) return [];
		let n = t.getAllLayers(), r = new Set(n.flatMap((t) => t.getAttributions(e)));
		if (this.attributions_ !== void 0 && (Array.isArray(this.attributions_) ? this.attributions_.forEach((e) => r.add(e)) : r.add(this.attributions_)), !this.overrideCollapsible_) {
			let e = !n.some((e) => e.getSource()?.getAttributionsCollapsible() === !1);
			this.setCollapsible(e);
		}
		return Array.from(r);
	}
	async updateElement_(e) {
		let t = this.element;
		if (!t) return;
		if (!e) {
			this.renderedVisible_ &&= (t.style.display = "none", !1);
			return;
		}
		let n = await Promise.all(this.collectSourceAttributions_(e).map((e) => W(() => e))), r = n.length > 0;
		if (this.renderedVisible_ != r && (t.style.display = r ? "" : "none", this.renderedVisible_ = r), !At(n, this.renderedAttributions_)) {
			xn(this.ulElement_);
			for (let e = 0, t = n.length; e < t; ++e) {
				let t = document.createElement("li");
				t.innerHTML = n[e], this.ulElement_.appendChild(t);
			}
			this.renderedAttributions_ = n;
		}
	}
	handleClick_(e) {
		e.preventDefault(), this.handleToggle_(), this.userCollapsed_ = this.collapsed_;
	}
	handleToggle_() {
		let e = this.element;
		e && (e.classList.toggle($l), this.collapsed_ ? un(this.collapseLabel_, this.label_) : un(this.label_, this.collapseLabel_), this.collapsed_ = !this.collapsed_, this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)));
	}
	getCollapsible() {
		return this.collapsible_;
	}
	setCollapsible(e) {
		if (this.collapsible_ === e) return;
		this.collapsible_ = e;
		let t = this.element;
		t && (t.classList.toggle("ol-uncollapsible"), this.userCollapsed_ && this.handleToggle_());
	}
	setCollapsed(e) {
		this.userCollapsed_ = e, this.collapsible_ && this.collapsed_ !== e && this.handleToggle_();
	}
	getCollapsed() {
		return this.collapsed_;
	}
	render(e) {
		this.updateElement_(e.frameState);
	}
}, ou = class extends iu {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		});
		let t = e.className === void 0 ? "ol-rotate" : e.className, n = e.label === void 0 ? "⇧" : e.label, r = e.compassClassName === void 0 ? "ol-compass" : e.compassClassName;
		this.label_, typeof n == "string" ? (this.label_ = document.createElement("span"), this.label_.className = r, this.label_.textContent = n) : (this.label_ = n, this.label_.classList.add(r));
		let i = e.tipLabel ? e.tipLabel : "Reset rotation", a = document.createElement("button");
		a.className = t + "-reset", a.setAttribute("type", "button"), a.title = i, a.appendChild(this.label_), a.addEventListener(U.CLICK, this.handleClick_.bind(this), !1);
		let o = t + " " + Zl + " " + Ql, s = this.element;
		s.className = o, s.appendChild(a), this.callResetNorth_ = e.resetNorth ? e.resetNorth : void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.autoHide_ = e.autoHide === void 0 || e.autoHide, this.rotation_ = void 0, this.autoHide_ && this.element.classList.add(Yl);
	}
	handleClick_(e) {
		e.preventDefault(), this.callResetNorth_ === void 0 ? this.resetNorth_() : this.callResetNorth_();
	}
	resetNorth_() {
		let e = this.getMap();
		if (!e) return;
		let t = e.getView();
		if (!t) return;
		let n = t.getRotation();
		n !== void 0 && (this.duration_ > 0 && n % (2 * Math.PI) != 0 ? t.animate({
			rotation: 0,
			duration: this.duration_,
			easing: Qt
		}) : t.setRotation(0));
	}
	render(e) {
		let t = e.frameState;
		if (!t) return;
		let n = t.viewState.rotation;
		if (n != this.rotation_) {
			let e = "rotate(" + n + "rad)", t = this.element;
			if (this.autoHide_ && t) {
				let e = t.classList.contains(Yl);
				!e && n === 0 ? t.classList.add(Yl) : e && n !== 0 && t.classList.remove(Yl);
			}
			this.label_.style.transform = e;
		}
		this.rotation_ = n;
	}
}, su = class extends iu {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			target: e.target
		});
		let t = e.className === void 0 ? "ol-zoom" : e.className, n = e.delta === void 0 ? 1 : e.delta, r = e.zoomInClassName === void 0 ? t + "-in" : e.zoomInClassName, i = e.zoomOutClassName === void 0 ? t + "-out" : e.zoomOutClassName, a = e.zoomInLabel === void 0 ? "+" : e.zoomInLabel, o = e.zoomOutLabel === void 0 ? "–" : e.zoomOutLabel, s = e.zoomInTipLabel === void 0 ? "Zoom in" : e.zoomInTipLabel, c = e.zoomOutTipLabel === void 0 ? "Zoom out" : e.zoomOutTipLabel, l = document.createElement("button");
		l.className = r, l.setAttribute("type", "button"), l.title = s, l.appendChild(typeof a == "string" ? document.createTextNode(a) : a), l.addEventListener(U.CLICK, this.handleClick_.bind(this, n), !1);
		let u = document.createElement("button");
		u.className = i, u.setAttribute("type", "button"), u.title = c, u.appendChild(typeof o == "string" ? document.createTextNode(o) : o), u.addEventListener(U.CLICK, this.handleClick_.bind(this, -n), !1);
		let d = t + " " + Zl + " " + Ql, f = this.element;
		f.className = d, f.appendChild(l), f.appendChild(u), this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleClick_(e, t) {
		t.preventDefault(), this.zoomByDelta_(e);
	}
	zoomByDelta_(e) {
		let t = this.getMap();
		if (!t) return;
		let n = t.getView();
		if (!n) return;
		let r = n.getZoom();
		if (r !== void 0) {
			let t = n.getConstrainedZoom(r + e);
			if (t === void 0) return;
			this.duration_ > 0 ? (n.getAnimating() && n.cancelAnimations(), n.animate({
				zoom: t,
				duration: this.duration_,
				easing: Qt
			})) : n.setZoom(t);
		}
	}
};
// node_modules/ol/control/defaults.js
function cu(e) {
	e ||= {};
	let t = new Cc();
	return (e.zoom === void 0 || e.zoom) && t.push(new su(e.zoomOptions)), (e.rotate === void 0 || e.rotate) && t.push(new ou(e.rotateOptions)), (e.attribution === void 0 || e.attribution) && t.push(new au(e.attributionOptions)), t;
}
// node_modules/ol/interaction/Property.js
var lu = { ACTIVE: "active" }, uu = class extends Tt {
	constructor(e) {
		super(), this.on, this.once, this.un, e && e.handleEvent && (this.handleEvent = e.handleEvent), this.map_ = null, this.setActive(!0);
	}
	getActive() {
		return this.get(lu.ACTIVE);
	}
	getMap() {
		return this.map_;
	}
	handleEvent(e) {
		return !0;
	}
	setActive(e) {
		this.set(lu.ACTIVE, e);
	}
	setMap(e) {
		this.map_ = e;
	}
};
function du(e, t, n) {
	let r = e.getCenterInternal();
	if (r) {
		let i = [r[0] + t[0], r[1] + t[1]];
		e.animateInternal({
			duration: n === void 0 ? 250 : n,
			easing: Ut,
			center: e.getConstrainedCenter(i)
		});
	}
}
function fu(e, t, n, r) {
	let i = e.getZoom();
	if (i === void 0) return;
	let a = e.getConstrainedZoom(i + t);
	if (a === void 0) return;
	let o = e.getResolutionForZoom(a);
	o !== void 0 && (e.getAnimating() && e.cancelAnimations(), e.animate({
		resolution: o,
		anchor: n,
		duration: r === void 0 ? 250 : r,
		easing: Qt
	}));
}
// node_modules/ol/interaction/DoubleClickZoom.js
var pu = class extends uu {
	constructor(e) {
		super(), e ||= {}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == Ec.DBLCLICK) {
			let n = e.originalEvent, r = e.map, i = e.coordinate, a = n.shiftKey ? -this.delta_ : this.delta_;
			fu(r.getView(), a, i, this.duration_), n.preventDefault(), t = !0;
		}
		return !t;
	}
};
// node_modules/ol/events/condition.js
function mu(e) {
	let t = arguments;
	return function(e) {
		let n = !0;
		for (let r = 0, i = t.length; r < i && (n &&= t[r](e), n); ++r);
		return n;
	};
}
var hu = function(e) {
	let t = e.originalEvent;
	return t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, gu = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !1;
	let n = t.getRootNode(), r = e.map.getOwnerDocument().activeElement;
	return n instanceof ShadowRoot ? n.host.contains(r) : t.contains(r);
}, _u = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !0;
	let n = t.getRootNode();
	return !(n instanceof ShadowRoot ? n.host : t).hasAttribute("tabindex") || gu(e);
}, vu = Ht, yu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.button == 0 && !(Fn && In && t.ctrlKey);
}, bu = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && !t.shiftKey;
}, xu = function(e) {
	let t = e.originalEvent;
	return In ? t.metaKey : t.ctrlKey;
}, Su = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, Cu = function(e) {
	let t = e.originalEvent, n = t.target.tagName;
	return n !== "INPUT" && n !== "SELECT" && n !== "TEXTAREA" && !t.target.isContentEditable;
}, wu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.pointerType == "mouse";
}, Tu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.isPrimary && t.button === 0;
}, Eu = class extends uu {
	constructor(e) {
		e ||= {}, super(e), e.handleDownEvent && (this.handleDownEvent = e.handleDownEvent), e.handleDragEvent && (this.handleDragEvent = e.handleDragEvent), e.handleMoveEvent && (this.handleMoveEvent = e.handleMoveEvent), e.handleUpEvent && (this.handleUpEvent = e.handleUpEvent), e.stopDown && (this.stopDown = e.stopDown), this.handlingDownUpSequence = !1, this.targetPointers = [];
	}
	getPointerCount() {
		return this.targetPointers.length;
	}
	handleDownEvent(e) {
		return !1;
	}
	handleDragEvent(e) {}
	handleEvent(e) {
		if (!e.originalEvent) return !0;
		let t = !1;
		if (this.updateTrackedPointers_(e), this.handlingDownUpSequence) {
			if (e.type == Ec.POINTERDRAG) this.handleDragEvent(e), e.originalEvent.preventDefault();
			else if (e.type == Ec.POINTERUP) {
				let t = this.handleUpEvent(e);
				this.handlingDownUpSequence = t && this.targetPointers.length > 0;
			}
		} else if (e.type == Ec.POINTERDOWN) {
			let n = this.handleDownEvent(e);
			this.handlingDownUpSequence = n, t = this.stopDown(n);
		} else e.type == Ec.POINTERMOVE && this.handleMoveEvent(e);
		return !t;
	}
	handleMoveEvent(e) {}
	handleUpEvent(e) {
		return !1;
	}
	stopDown(e) {
		return e;
	}
	updateTrackedPointers_(e) {
		e.activePointers && (this.targetPointers = e.activePointers);
	}
};
function Du(e) {
	let t = e.length, n = 0, r = 0;
	for (let i = 0; i < t; i++) n += e[i].clientX, r += e[i].clientY;
	return {
		clientX: n / t,
		clientY: r / t
	};
}
// node_modules/ol/interaction/DragPan.js
var Ou = class extends Eu {
	constructor(e) {
		super({ stopDown: Dt }), e ||= {}, this.kinetic_ = e.kinetic, this.lastCentroid = null, this.lastPointersCount_, this.panning_ = !1;
		let t = e.condition ? e.condition : mu(bu, Tu);
		this.condition_ = e.onFocusOnly ? mu(_u, t) : t, this.noKinetic_ = !1;
	}
	handleDragEvent(e) {
		let t = e.map;
		this.panning_ || (this.panning_ = !0, t.getView().beginInteraction());
		let n = this.targetPointers, r = t.getEventPixel(Du(n));
		if (n.length == this.lastPointersCount_) {
			if (this.kinetic_ && this.kinetic_.update(r[0], r[1]), this.lastCentroid) {
				let t = [this.lastCentroid[0] - r[0], r[1] - this.lastCentroid[1]], n = e.map.getView(), i = n.getResolution();
				i !== void 0 && (Tn(t, i), yn(t, n.getRotation()), n.adjustCenterInternal(t));
			}
		} else this.kinetic_ && this.kinetic_.begin();
		this.lastCentroid = r, this.lastPointersCount_ = n.length, e.originalEvent.preventDefault();
	}
	handleUpEvent(e) {
		let t = e.map, n = t.getView();
		if (this.targetPointers.length === 0) {
			if (!this.noKinetic_ && this.kinetic_ && this.kinetic_.end()) {
				let e = this.kinetic_.getDistance(), r = this.kinetic_.getAngle(), i = n.getCenterInternal();
				if (i) {
					let a = t.getPixelFromCoordinateInternal(i), o = t.getCoordinateFromPixelInternal([a[0] - e * Math.cos(r), a[1] - e * Math.sin(r)]);
					n.animateInternal({
						center: n.getConstrainedCenter(o),
						duration: 500,
						easing: Qt
					});
				}
			}
			return this.panning_ && (this.panning_ = !1, n.endInteraction()), !1;
		}
		return this.kinetic_ && this.kinetic_.begin(), this.lastCentroid = null, !0;
	}
	handleDownEvent(e) {
		if (this.targetPointers.length > 0 && this.condition_(e)) {
			let t = e.map.getView();
			return this.lastCentroid = null, t.getAnimating() && t.cancelAnimations(), this.kinetic_ && this.kinetic_.begin(), this.noKinetic_ = this.targetPointers.length > 1, !0;
		}
		return !1;
	}
}, ku = class extends Eu {
	constructor(e) {
		e ||= {}, super({ stopDown: Dt }), this.condition_ = e.condition ? e.condition : hu, this.lastAngle_ = void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		if (!wu(e)) return;
		let t = e.map, n = t.getView();
		if (n.getConstraints().rotation === Ll) return;
		let r = t.getSize();
		if (!r) return;
		let i = e.pixel, a = Math.atan2(r[1] / 2 - i[1], i[0] - r[0] / 2);
		if (this.lastAngle_ !== void 0) {
			let e = a - this.lastAngle_;
			n.adjustRotationInternal(-e);
		}
		this.lastAngle_ = a;
	}
	handleUpEvent(e) {
		return !wu(e) || (e.map.getView().endInteraction(this.duration_), !1);
	}
	handleDownEvent(e) {
		return wu(e) && yu(e) && this.condition_(e) ? (e.map.getView().beginInteraction(), this.lastAngle_ = void 0, !0) : !1;
	}
}, Au = class extends Ct {
	constructor(e) {
		super(), this.geometry_ = null, this.element_ = document.createElement("div"), this.element_.style.position = "absolute", this.element_.style.pointerEvents = "auto", this.element_.className = "ol-box " + e, this.map_ = null, this.startPixel_ = null, this.endPixel_ = null;
	}
	disposeInternal() {
		this.setMap(null);
	}
	render_() {
		let e = this.startPixel_, t = this.endPixel_;
		if (!e || !t) return;
		let n = this.element_.style;
		n.left = Math.min(e[0], t[0]) + "px", n.top = Math.min(e[1], t[1]) + "px", n.width = Math.abs(t[0] - e[0]) + "px", n.height = Math.abs(t[1] - e[1]) + "px";
	}
	setMap(e) {
		if (this.map_) {
			let e = this.map_.getOverlayContainer();
			e && e.removeChild(this.element_);
			let t = this.element_.style;
			t.left = "inherit", t.top = "inherit", t.width = "inherit", t.height = "inherit";
		}
		if (this.map_ = e, this.map_) {
			let e = this.map_.getOverlayContainer();
			e && e.appendChild(this.element_);
		}
	}
	setPixels(e, t) {
		this.startPixel_ = e, this.endPixel_ = t, this.createOrUpdateGeometry(), this.render_();
	}
	createOrUpdateGeometry() {
		if (!this.map_) return;
		let e = this.startPixel_, t = this.endPixel_;
		if (!e || !t) return;
		let n = [
			e,
			[e[0], t[1]],
			t,
			[t[0], e[1]]
		], r = this.map_, i = n.map((e) => r.getCoordinateFromPixelInternal(e)), a = i[0];
		if (!a) return;
		i[4] = a.slice();
		let o = i;
		this.geometry_ ? this.geometry_.setCoordinates([o]) : this.geometry_ = new Al([o]);
	}
	getGeometry() {
		return this.geometry_;
	}
}, ju = {
	BOXSTART: "boxstart",
	BOXDRAG: "boxdrag",
	BOXEND: "boxend",
	BOXCANCEL: "boxcancel"
}, Mu = class extends Ot {
	constructor(e, t, n) {
		super(e), this.coordinate = t, this.mapBrowserEvent = n;
	}
}, Nu = class extends Eu {
	constructor(e) {
		super(), this.on, this.once, this.un, e ??= {}, this.box_ = new Au(e.className || "ol-dragbox"), this.minArea_ = e.minArea ?? 64, e.onBoxEnd && (this.onBoxEnd = e.onBoxEnd), this.startPixel_ = null, this.condition_ = e.condition ?? yu, this.boxEndCondition_ = e.boxEndCondition ?? this.defaultBoxEndCondition;
	}
	defaultBoxEndCondition(e, t, n) {
		let r = n[0] - t[0], i = n[1] - t[1];
		return r * r + i * i >= this.minArea_;
	}
	getGeometry() {
		return this.box_.getGeometry();
	}
	handleDragEvent(e) {
		this.startPixel_ && (this.box_.setPixels(this.startPixel_, e.pixel), this.dispatchEvent(new Mu(ju.BOXDRAG, e.coordinate, e)));
	}
	handleUpEvent(e) {
		if (!this.startPixel_) return !1;
		let t = this.boxEndCondition_(e, this.startPixel_, e.pixel);
		return t && this.onBoxEnd(e), this.dispatchEvent(new Mu(t ? ju.BOXEND : ju.BOXCANCEL, e.coordinate, e)), this.box_.setMap(null), this.startPixel_ = null, !1;
	}
	handleDownEvent(e) {
		return this.condition_(e) ? (this.startPixel_ = e.pixel, this.box_.setMap(e.map), this.box_.setPixels(this.startPixel_, this.startPixel_), this.dispatchEvent(new Mu(ju.BOXSTART, e.coordinate, e)), !0) : !1;
	}
	onBoxEnd(e) {}
	setActive(e) {
		e || (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new Mu(ju.BOXCANCEL, this.startPixel_, null)), null)), super.setActive(e);
	}
	setMap(e) {
		this.getMap() && (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new Mu(ju.BOXCANCEL, this.startPixel_, null)), null)), super.setMap(e);
	}
}, Pu = class extends Nu {
	constructor(e) {
		e ||= {};
		let t = e.condition ? e.condition : Su;
		super({
			condition: t,
			className: e.className || "ol-dragzoom",
			minArea: e.minArea
		}), this.duration_ = e.duration === void 0 ? 200 : e.duration, this.out_ = e.out !== void 0 && e.out;
	}
	onBoxEnd(e) {
		let t = this.getMap();
		if (!t) return;
		let n = t.getView(), r = this.getGeometry();
		if (this.out_) {
			let e = n.rotatedExtentForGeometry(r), t = n.getResolutionForExtentInternal(e), i = n.getResolution();
			if (t === void 0 || i === void 0) return;
			let a = i / t;
			r = r.clone(), r.scale(a * a);
		}
		n.fitInternal(r, {
			duration: this.duration_,
			easing: Qt
		});
	}
}, Fu = {
	LEFT: "ArrowLeft",
	UP: "ArrowUp",
	RIGHT: "ArrowRight",
	DOWN: "ArrowDown"
}, Iu = class extends uu {
	constructor(e) {
		super(), e ||= {}, this.defaultCondition_ = function(e) {
			return bu(e) && Cu(e);
		}, this.condition_ = e.condition === void 0 ? this.defaultCondition_ : e.condition, this.duration_ = e.duration === void 0 ? 100 : e.duration, this.pixelDelta_ = e.pixelDelta === void 0 ? 128 : e.pixelDelta;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == U.KEYDOWN) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r == Fu.DOWN || r == Fu.LEFT || r == Fu.RIGHT || r == Fu.UP)) {
				let i = e.map.getView(), a = i.getResolution();
				if (a === void 0) return !0;
				let o = a * this.pixelDelta_, s = 0, c = 0;
				r == Fu.DOWN ? c = -o : r == Fu.LEFT ? s = -o : r == Fu.RIGHT ? s = o : c = o;
				let l = [s, c];
				yn(l, i.getRotation()), du(i, l, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, Lu = class extends uu {
	constructor(e) {
		super(), e ||= {}, this.condition_ = e.condition ? e.condition : function(e) {
			return !xu(e) && Cu(e);
		}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 100 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == U.KEYDOWN || e.type == U.KEYPRESS) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r === "+" || r === "-")) {
				let i = e.map, a = r === "+" ? this.delta_ : -this.delta_;
				fu(i.getView(), a, void 0, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, Ru = 40, zu = 300, Bu = 3, Vu = class extends uu {
	constructor(e) {
		e ||= {}, super(e), this.totalDelta_ = 0, this.lastDelta_ = 0, this.maxDelta_ = e.maxDelta === void 0 ? 1 : e.maxDelta, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.timeout_ = e.timeout === void 0 ? 80 : e.timeout, this.useAnchor_ = e.useAnchor === void 0 || e.useAnchor, this.constrainResolution_ = e.constrainResolution !== void 0 && e.constrainResolution;
		let t = e.condition ? e.condition : vu;
		this.condition_ = e.onFocusOnly ? mu(_u, t) : t, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_, this.mode_ = void 0, this.trackpadEventGap_ = 400, this.trackpadTimeoutId_, this.deltaPerZoom_ = 300;
	}
	endInteraction_() {
		this.trackpadTimeoutId_ = void 0;
		let e = this.getMap();
		if (!e) return;
		let t = e.getView(), n = this.lastDelta_ ? this.lastDelta_ > 0 ? 1 : -1 : 0;
		t.endInteraction(this.constrainResolution_ || t.getConstrainResolution() ? 100 : void 0, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0);
	}
	handleEvent(e) {
		if (!this.condition_(e) || e.type !== U.WHEEL) return !0;
		let t = e.map, n = e.originalEvent;
		n.preventDefault();
		let r = n.ctrlKey && !e.ctrlKey;
		this.useAnchor_ && (this.lastAnchor_ = e.pixel);
		let i = n.deltaY;
		switch (n.deltaMode) {
			case WheelEvent.DOM_DELTA_LINE:
				i *= Ru;
				break;
			case WheelEvent.DOM_DELTA_PAGE: i *= zu;
		}
		if (i === 0) return !1;
		this.lastDelta_ = i;
		let a = Date.now();
		this.startTime_ === void 0 && (this.startTime_ = a), (!this.mode_ || a - this.startTime_ > this.trackpadEventGap_) && (this.mode_ = Math.abs(i) < 4 ? "trackpad" : "wheel");
		let o = t.getView();
		if (this.mode_ === "trackpad") return this.trackpadTimeoutId_ ? clearTimeout(this.trackpadTimeoutId_) : (o.getAnimating() && o.cancelAnimations(), o.beginInteraction()), this.trackpadTimeoutId_ = setTimeout(this.endInteraction_.bind(this), this.timeout_), r && (i *= Bu), o.adjustZoom(-i / this.deltaPerZoom_, this.lastAnchor_ ? t.getCoordinateFromPixel(this.lastAnchor_) : void 0), this.startTime_ = a, !1;
		this.totalDelta_ += i;
		let s = Math.max(this.timeout_ - (a - this.startTime_), 0);
		return clearTimeout(this.timeoutId_), this.timeoutId_ = setTimeout(this.handleWheelZoom_.bind(this, t), s), !1;
	}
	handleWheelZoom_(e) {
		let t = e.getView();
		t.getAnimating() && t.cancelAnimations();
		let n = -Dn(this.totalDelta_, -this.maxDelta_ * this.deltaPerZoom_, this.maxDelta_ * this.deltaPerZoom_) / this.deltaPerZoom_;
		(t.getConstrainResolution() || this.constrainResolution_) && (n = n ? n > 0 ? 1 : -1 : 0), fu(t, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0, this.duration_), this.mode_ = void 0, this.totalDelta_ = 0, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_ = void 0;
	}
	setMouseAnchor(e) {
		this.useAnchor_ = e, e || (this.lastAnchor_ = null);
	}
}, Hu = class extends Eu {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= Dt, super(t), this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.threshold_ = e.threshold === void 0 ? .3 : e.threshold, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		let t = 0, n = this.targetPointers[0], r = this.targetPointers[1], i = Math.atan2(r.clientY - n.clientY, r.clientX - n.clientX);
		if (this.lastAngle_ !== void 0) {
			let e = i - this.lastAngle_;
			this.rotationDelta_ += e, !this.rotating_ && Math.abs(this.rotationDelta_) > this.threshold_ && (this.rotating_ = !0), t = e;
		}
		this.lastAngle_ = i;
		let a = e.map, o = a.getView();
		o.getConstraints().rotation !== Ll && (this.anchor_ = a.getCoordinateFromPixelInternal(a.getEventPixel(Du(this.targetPointers))) ?? null, this.rotating_ && (a.render(), o.adjustRotationInternal(t, this.anchor_ ?? void 0)));
	}
	handleUpEvent(e) {
		return this.targetPointers.length < 2 ? (e.map.getView().endInteraction(this.duration_), !1) : !0;
	}
	handleDownEvent(e) {
		if (this.targetPointers.length >= 2) {
			let t = e.map;
			return this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.handlingDownUpSequence || t.getView().beginInteraction(), !0;
		}
		return !1;
	}
}, Uu = class extends Eu {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= Dt, super(t), this.anchor_ = null, this.duration_ = e.duration === void 0 ? 400 : e.duration, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1;
	}
	handleDragEvent(e) {
		let t = 1, n = this.targetPointers[0], r = this.targetPointers[1], i = n.clientX - r.clientX, a = n.clientY - r.clientY, o = Math.sqrt(i * i + a * a);
		this.lastDistance_ !== void 0 && (t = this.lastDistance_ / o), this.lastDistance_ = o;
		let s = e.map, c = s.getView();
		t != 1 && (this.lastScaleDelta_ = t), this.anchor_ = s.getCoordinateFromPixelInternal(s.getEventPixel(Du(this.targetPointers))) ?? null, s.render(), c.adjustResolutionInternal(t, this.anchor_ ?? void 0);
	}
	handleUpEvent(e) {
		if (this.targetPointers.length < 2) {
			let t = e.map.getView(), n = this.lastScaleDelta_ > 1 ? 1 : -1;
			return t.endInteraction(this.duration_, n), !1;
		}
		return !0;
	}
	handleDownEvent(e) {
		if (this.targetPointers.length >= 2) {
			let t = e.map;
			return this.anchor_ = null, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1, this.handlingDownUpSequence || t.getView().beginInteraction(), !0;
		}
		return !1;
	}
};
// node_modules/ol/interaction/defaults.js
function Wu(e) {
	e ||= {};
	let t = new Cc(), n = new yc(-.005, .05, 100);
	return (e.altShiftDragRotate === void 0 || e.altShiftDragRotate) && t.push(new ku()), (e.doubleClickZoom === void 0 || e.doubleClickZoom) && t.push(new pu({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	})), (e.dragPan === void 0 || e.dragPan) && t.push(new Ou({
		onFocusOnly: e.onFocusOnly,
		kinetic: n
	})), (e.pinchRotate === void 0 || e.pinchRotate) && t.push(new Hu()), (e.pinchZoom === void 0 || e.pinchZoom) && t.push(new Uu({ duration: e.zoomDuration })), (e.keyboard === void 0 || e.keyboard) && (t.push(new Iu()), t.push(new Lu({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	}))), (e.mouseWheelZoom === void 0 || e.mouseWheelZoom) && t.push(new Vu({
		onFocusOnly: e.onFocusOnly,
		duration: e.zoomDuration
	})), (e.shiftDragZoom === void 0 || e.shiftDragZoom) && t.push(new Pu({ duration: e.zoomDuration })), t;
}
// node_modules/ol/layer/Property.js
var q = {
	OPACITY: "opacity",
	VISIBLE: "visible",
	EXTENT: "extent",
	Z_INDEX: "zIndex",
	MAX_RESOLUTION: "maxResolution",
	MIN_RESOLUTION: "minResolution",
	MAX_ZOOM: "maxZoom",
	MIN_ZOOM: "minZoom",
	SOURCE: "source",
	MAP: "map"
}, Gu = class extends Tt {
	constructor(e) {
		super(), this.on, this.once, this.un, this.background_ = e.background;
		let t = Object.assign({}, e);
		typeof e.properties == "object" && (delete t.properties, Object.assign(t, e.properties)), t[q.OPACITY] = e.opacity === void 0 ? 1 : e.opacity, ln(typeof t[q.OPACITY] == "number", "Layer opacity must be a number"), t[q.VISIBLE] = e.visible === void 0 || e.visible, t[q.Z_INDEX] = e.zIndex, t[q.MAX_RESOLUTION] = e.maxResolution === void 0 ? Infinity : e.maxResolution, t[q.MIN_RESOLUTION] = e.minResolution === void 0 ? 0 : e.minResolution, t[q.MIN_ZOOM] = e.minZoom === void 0 ? -Infinity : e.minZoom, t[q.MAX_ZOOM] = e.maxZoom === void 0 ? Infinity : e.maxZoom, this.className_ = t.className === void 0 ? "ol-layer" : t.className, delete t.className, this.setProperties(t), this.state_ = null;
	}
	getBackground() {
		return this.background_;
	}
	getClassName() {
		return this.className_;
	}
	getLayerState(e) {
		let t = this.state_ || {
			layer: this,
			managed: e === void 0 || e
		}, n = this.getZIndex();
		return t.opacity = Dn(Math.round(this.getOpacity() * 100) / 100, 0, 1), t.visible = this.getVisible(), t.extent = this.getExtent(), t.zIndex = n === void 0 && !t.managed ? Infinity : n, t.maxResolution = this.getMaxResolution(), t.minResolution = Math.max(this.getMinResolution(), 0), t.minZoom = this.getMinZoom(), t.maxZoom = this.getMaxZoom(), this.state_ = t, t;
	}
	getLayersArray(e) {
		return K();
	}
	getLayerStatesArray(e) {
		return K();
	}
	getExtent() {
		return this.get(q.EXTENT);
	}
	getMaxResolution() {
		return this.get(q.MAX_RESOLUTION);
	}
	getMinResolution() {
		return this.get(q.MIN_RESOLUTION);
	}
	getMinZoom() {
		return this.get(q.MIN_ZOOM);
	}
	getMaxZoom() {
		return this.get(q.MAX_ZOOM);
	}
	getOpacity() {
		return this.get(q.OPACITY);
	}
	getSourceState() {
		return K();
	}
	getVisible() {
		return this.get(q.VISIBLE);
	}
	getZIndex() {
		return this.get(q.Z_INDEX);
	}
	setBackground(e) {
		this.background_ = e, this.changed();
	}
	setExtent(e) {
		this.set(q.EXTENT, e);
	}
	setMaxResolution(e) {
		this.set(q.MAX_RESOLUTION, e);
	}
	setMinResolution(e) {
		this.set(q.MIN_RESOLUTION, e);
	}
	setMaxZoom(e) {
		this.set(q.MAX_ZOOM, e);
	}
	setMinZoom(e) {
		this.set(q.MIN_ZOOM, e);
	}
	setOpacity(e) {
		ln(typeof e == "number", "Layer opacity must be a number"), this.set(q.OPACITY, e);
	}
	setVisible(e) {
		this.set(q.VISIBLE, e);
	}
	setZIndex(e) {
		this.set(q.Z_INDEX, e);
	}
	disposeInternal() {
		this.state_ &&= (this.state_.layer = null, null), super.disposeInternal();
	}
}, Ku = {
	ADDLAYER: "addlayer",
	REMOVELAYER: "removelayer"
}, qu = class extends Ot {
	constructor(e, t) {
		super(e), this.layer = t;
	}
}, Ju = { LAYERS: "layers" }, Yu = class e extends Gu {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.layers;
		let n = e.layers;
		super(t), this.on, this.once, this.un, this.layersListenerKeys_ = [], this.listenerKeys_ = {}, this.addChangeListener(Ju.LAYERS, this.handleLayersChanged_), n ? Array.isArray(n) ? n = new Cc(n.slice(), { unique: !0 }) : ln(typeof n.getArray == "function", "Expected `layers` to be an array or a `Collection`") : n = new Cc(void 0, { unique: !0 }), this.setLayers(n);
	}
	handleLayerChange_() {
		this.changed();
	}
	handleLayersChanged_() {
		this.layersListenerKeys_.forEach(Yt), this.layersListenerKeys_.length = 0;
		let e = this.getLayers();
		this.layersListenerKeys_.push(H(e, bc.ADD, this.handleLayersAdd_, this), H(e, bc.REMOVE, this.handleLayersRemove_, this));
		for (let e in this.listenerKeys_) this.listenerKeys_[e].forEach(Yt);
		Zt(this.listenerKeys_);
		let t = e.getArray();
		for (let e = 0, n = t.length; e < n; e++) {
			let n = t[e];
			this.registerLayerListeners_(n), this.dispatchEvent(new qu(Ku.ADDLAYER, n));
		}
		this.changed();
	}
	registerLayerListeners_(t) {
		let n = [H(t, Lt.PROPERTYCHANGE, this.handleLayerChange_, this), H(t, U.CHANGE, this.handleLayerChange_, this)];
		t instanceof e && n.push(H(t, Ku.ADDLAYER, this.handleLayerGroupAdd_, this), H(t, Ku.REMOVELAYER, this.handleLayerGroupRemove_, this)), this.listenerKeys_[Hn(t)] = n;
	}
	handleLayerGroupAdd_(e) {
		this.dispatchEvent(new qu(Ku.ADDLAYER, e.layer));
	}
	handleLayerGroupRemove_(e) {
		this.dispatchEvent(new qu(Ku.REMOVELAYER, e.layer));
	}
	handleLayersAdd_(e) {
		let t = e.element;
		this.registerLayerListeners_(t), this.dispatchEvent(new qu(Ku.ADDLAYER, t)), this.changed();
	}
	handleLayersRemove_(e) {
		let t = e.element, n = Hn(t);
		this.listenerKeys_[n].forEach(Yt), delete this.listenerKeys_[n], this.dispatchEvent(new qu(Ku.REMOVELAYER, t)), this.changed();
	}
	getLayers() {
		return this.get(Ju.LAYERS);
	}
	setLayers(e) {
		let t = this.getLayers();
		if (t) {
			let e = t.getArray();
			for (let t = 0, n = e.length; t < n; ++t) this.dispatchEvent(new qu(Ku.REMOVELAYER, e[t]));
		}
		this.set(Ju.LAYERS, e);
	}
	getLayersArray(e) {
		return e = e === void 0 ? [] : e, this.getLayers().forEach(function(t) {
			t.getLayersArray(e);
		}), e;
	}
	getLayerStatesArray(e) {
		let t = e === void 0 ? [] : e, n = t.length;
		this.getLayers().forEach(function(e) {
			e.getLayerStatesArray(t);
		});
		let r = this.getLayerState(), i = r.zIndex;
		!e && r.zIndex === void 0 && (i = 0);
		for (let e = n, a = t.length; e < a; e++) {
			let n = t[e];
			n.opacity *= r.opacity, n.visible = n.visible && r.visible, n.maxResolution = Math.min(n.maxResolution, r.maxResolution), n.minResolution = Math.max(n.minResolution, r.minResolution), n.minZoom = Math.max(n.minZoom, r.minZoom), n.maxZoom = Math.min(n.maxZoom, r.maxZoom), r.extent !== void 0 && (n.extent = n.extent === void 0 ? r.extent : Kn(n.extent, r.extent)), n.zIndex === void 0 && (n.zIndex = i);
		}
		return t;
	}
	getSourceState() {
		return "ready";
	}
}, Xu = {
	PRERENDER: "prerender",
	POSTRENDER: "postrender",
	PRECOMPOSE: "precompose",
	POSTCOMPOSE: "postcompose",
	RENDERCOMPLETE: "rendercomplete"
}, Zu = class extends Gu {
	constructor(e) {
		let t = Object.assign({}, e);
		delete t.source, super(t), this.on, this.once, this.un, this.mapPrecomposeKey_ = null, this.mapRenderKey_ = null, this.sourceChangeKey_ = null, this.renderer_ = null, this.sourceReady_ = !1, this.rendered = !1, e.render && (this.render = e.render), e.map && this.setMap(e.map), this.addChangeListener(q.SOURCE, this.handleSourcePropertyChange_);
		let n = e.source ? e.source : null;
		this.setSource(n);
	}
	getLayersArray(e) {
		return e ||= [], e.push(this), e;
	}
	getLayerStatesArray(e) {
		return e ||= [], e.push(this.getLayerState()), e;
	}
	getSource() {
		return this.get(q.SOURCE) || null;
	}
	getRenderSource() {
		return this.getSource();
	}
	getSourceState() {
		let e = this.getSource();
		return e ? e.getState() : "undefined";
	}
	handleSourceChange_() {
		this.changed();
		let e = this.getSource();
		e && !this.sourceReady_ && e.getState() === "ready" && (this.sourceReady_ = !0, this.dispatchEvent("sourceready"));
	}
	handleSourcePropertyChange_() {
		this.sourceChangeKey_ &&= (Yt(this.sourceChangeKey_), null), this.sourceReady_ = !1;
		let e = this.getSource();
		e && (this.sourceChangeKey_ = H(e, U.CHANGE, this.handleSourceChange_, this), e.getState() === "ready" && (this.sourceReady_ = !0, setTimeout(() => {
			this.dispatchEvent("sourceready");
		}, 0))), this.changed();
	}
	getFeatures(e) {
		return this.renderer_ ? this.renderer_.getFeatures(e) : Promise.resolve([]);
	}
	getData(e) {
		return !this.renderer_ || !this.rendered ? null : this.renderer_.getData(e);
	}
	isVisible(e) {
		let t, n = this.getMapInternal();
		!e && n && (e = n.getView()), t = e instanceof Hl ? {
			viewState: e.getState(),
			extent: e.calculateExtent()
		} : e;
		let r = t;
		!r.layerStatesArray && n && (r.layerStatesArray = n.getLayerGroup().getLayerStatesArray());
		let i;
		if (r.layerStatesArray) {
			if (i = r.layerStatesArray.find((e) => e.layer === this), !i) return !1;
		} else i = this.getLayerState();
		let a = this.getExtent();
		return Qu(i, r.viewState) && (!a || Gn(a, r.extent));
	}
	getAttributions(e) {
		if (!this.isVisible(e)) return [];
		let t = this.getSource()?.getAttributions();
		if (!t) return [];
		let n = t(e instanceof Hl ? e.getViewStateAndExtent() : e);
		return Array.isArray(n) || (n = [n]), n;
	}
	render(e, t) {
		let n = this.getRenderer();
		return n.prepareFrame(e) ? (this.rendered = !0, n.renderFrame(e, t)) : null;
	}
	unrender() {
		this.rendered = !1;
	}
	getDeclutter() {}
	renderDeclutter(e, t) {}
	renderDeferred(e) {
		let t = this.getRenderer();
		t && t.renderDeferred(e);
	}
	setMapInternal(e) {
		e || this.unrender(), this.set(q.MAP, e);
	}
	getMapInternal() {
		return this.get(q.MAP);
	}
	setMap(e) {
		this.mapPrecomposeKey_ &&= (Yt(this.mapPrecomposeKey_), null), e || this.changed(), this.mapRenderKey_ &&= (Yt(this.mapRenderKey_), null), e && (this.mapPrecomposeKey_ = H(e, Xu.PRECOMPOSE, this.handlePrecompose_, this), this.mapRenderKey_ = H(this, U.CHANGE, e.render, e), this.changed());
	}
	handlePrecompose_(e) {
		let t = e.frameState?.layerStatesArray;
		if (!t) return;
		let n = this.getLayerState(!1);
		ln(!t.some((e) => e.layer === n.layer), "A layer can only be added to the map once. Use either `layer.setMap()` or `map.addLayer()`, not both."), t.push(n);
	}
	setSource(e) {
		this.set(q.SOURCE, e);
	}
	getRenderer() {
		return this.renderer_ ||= this.createRenderer(), this.renderer_;
	}
	hasRenderer() {
		return !!this.renderer_;
	}
	createRenderer() {
		return null;
	}
	clearRenderer() {
		this.renderer_ && (this.renderer_.dispose(), delete this.renderer_);
	}
	disposeInternal() {
		this.clearRenderer(), this.setSource(null), super.disposeInternal();
	}
};
function Qu(e, t) {
	if (!e.visible) return !1;
	let n = t.resolution;
	if (n < e.minResolution || n >= e.maxResolution) return !1;
	let r = t.zoom;
	return r > e.minZoom && r <= e.maxZoom;
}
// node_modules/quickselect/index.js
function $u(e, t, n = 0, r = e.length - 1, i = td) {
	for (; r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1);
			$u(e, t, Math.max(n, Math.floor(t - o * c / a + l)), Math.min(r, Math.floor(t + (a - o) * c / a + l)), i);
		}
		let a = e[t], o = n, s = r;
		for (ed(e, n, t), i(e[r], a) > 0 && ed(e, n, r); o < s;) {
			for (ed(e, o, s), o++, s--; i(e[o], a) < 0;) o++;
			for (; i(e[s], a) > 0;) s--;
		}
		i(e[n], a) === 0 ? ed(e, n, s) : (s++, ed(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
}
function ed(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function td(e, t) {
	return e < t ? -1 : +(e > t);
}
// node_modules/rbush/index.js
var nd = class {
	constructor(e = 9) {
		this._maxEntries = Math.max(4, e), this._minEntries = Math.max(2, Math.ceil(this._maxEntries * .4)), this.clear();
	}
	all() {
		return this._all(this.data, []);
	}
	search(e) {
		let t = this.data, n = [];
		if (!md(e, t)) return n;
		let r = this.toBBox, i = [];
		for (; t;) {
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = t.leaf ? r(o) : o;
				md(e, s) && (t.leaf ? n.push(o) : pd(e, s) ? this._all(o, n) : i.push(o));
			}
			t = i.pop();
		}
		return n;
	}
	collides(e) {
		let t = this.data;
		if (!md(e, t)) return !1;
		let n = [];
		for (; t;) {
			for (let r = 0; r < t.children.length; r++) {
				let i = t.children[r], a = t.leaf ? this.toBBox(i) : i;
				if (md(e, a)) {
					if (t.leaf || pd(e, a)) return !0;
					n.push(i);
				}
			}
			t = n.pop();
		}
		return !1;
	}
	load(e) {
		if (!(e && e.length)) return this;
		if (e.length < this._minEntries) {
			for (let t = 0; t < e.length; t++) this.insert(e[t]);
			return this;
		}
		let t = this._build(e.slice(), 0, e.length - 1, 0);
		if (!this.data.children.length) this.data = t;
		else if (this.data.height === t.height) this._splitRoot(this.data, t);
		else {
			if (this.data.height < t.height) {
				let e = this.data;
				this.data = t, t = e;
			}
			this._insert(t, this.data.height - t.height - 1, !0);
		}
		return this;
	}
	insert(e) {
		return e && this._insert(e, this.data.height - 1), this;
	}
	clear() {
		return this.data = hd([]), this;
	}
	remove(e, t) {
		if (!e) return this;
		let n = this.data, r = this.toBBox(e), i = [], a = [], o, s, c;
		for (; n || i.length;) {
			if (n || (n = i.pop(), s = i[i.length - 1], o = a.pop(), c = !0), n.leaf) {
				let r = rd(e, n.children, t);
				if (r !== -1) return n.children.splice(r, 1), i.push(n), this._condense(i), this;
			}
			!c && !n.leaf && pd(n, r) ? (i.push(n), a.push(o), o = 0, s = n, n = n.children[0]) : s ? (o++, n = s.children[o], c = !1) : n = null;
		}
		return this;
	}
	toBBox(e) {
		return e;
	}
	compareMinX(e, t) {
		return e.minX - t.minX;
	}
	compareMinY(e, t) {
		return e.minY - t.minY;
	}
	toJSON() {
		return this.data;
	}
	fromJSON(e) {
		return this.data = e, this;
	}
	_all(e, t) {
		let n = [];
		for (; e;) e.leaf ? t.push(...e.children) : n.push(...e.children), e = n.pop();
		return t;
	}
	_build(e, t, n, r) {
		let i = n - t + 1, a = this._maxEntries, o;
		if (i <= a) return o = hd(e.slice(t, n + 1)), id(o, this.toBBox), o;
		r || (r = Math.ceil(Math.log(i) / Math.log(a)), a = Math.ceil(i / a ** (r - 1))), o = hd([]), o.leaf = !1, o.height = r;
		let s = Math.ceil(i / a), c = s * Math.ceil(Math.sqrt(a));
		gd(e, t, n, c, this.compareMinX);
		for (let i = t; i <= n; i += c) {
			let t = Math.min(i + c - 1, n);
			gd(e, i, t, s, this.compareMinY);
			for (let n = i; n <= t; n += s) {
				let i = Math.min(n + s - 1, t);
				o.children.push(this._build(e, n, i, r - 1));
			}
		}
		return id(o, this.toBBox), o;
	}
	_chooseSubtree(e, t, n, r) {
		for (; r.push(t), !(t.leaf || r.length - 1 === n);) {
			let n = Infinity, r = Infinity, i;
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = ld(o), c = dd(e, o) - s;
				c < r ? (r = c, n = s < n ? s : n, i = o) : c === r && s < n && (n = s, i = o);
			}
			t = i || t.children[0];
		}
		return t;
	}
	_insert(e, t, n) {
		let r = n ? e : this.toBBox(e), i = [], a = this._chooseSubtree(r, this.data, t, i);
		for (a.children.push(e), od(a, r); t >= 0 && i[t].children.length > this._maxEntries;) this._split(i, t), t--;
		this._adjustParentBBoxes(r, i, t);
	}
	_split(e, t) {
		let n = e[t], r = n.children.length, i = this._minEntries;
		this._chooseSplitAxis(n, i, r);
		let a = this._chooseSplitIndex(n, i, r), o = hd(n.children.splice(a, n.children.length - a));
		o.height = n.height, o.leaf = n.leaf, id(n, this.toBBox), id(o, this.toBBox), t ? e[t - 1].children.push(o) : this._splitRoot(n, o);
	}
	_splitRoot(e, t) {
		this.data = hd([e, t]), this.data.height = e.height + 1, this.data.leaf = !1, id(this.data, this.toBBox);
	}
	_chooseSplitIndex(e, t, n) {
		let r, i = Infinity, a = Infinity;
		for (let o = t; o <= n - t; o++) {
			let t = ad(e, 0, o, this.toBBox), s = ad(e, o, n, this.toBBox), c = fd(t, s), l = ld(t) + ld(s);
			c < i ? (i = c, r = o, a = l < a ? l : a) : c === i && l < a && (a = l, r = o);
		}
		return r || n - t;
	}
	_chooseSplitAxis(e, t, n) {
		let r = e.leaf ? this.compareMinX : sd, i = e.leaf ? this.compareMinY : cd;
		this._allDistMargin(e, t, n, r) < this._allDistMargin(e, t, n, i) && e.children.sort(r);
	}
	_allDistMargin(e, t, n, r) {
		e.children.sort(r);
		let i = this.toBBox, a = ad(e, 0, t, i), o = ad(e, n - t, n, i), s = ud(a) + ud(o);
		for (let r = t; r < n - t; r++) {
			let t = e.children[r];
			od(a, e.leaf ? i(t) : t), s += ud(a);
		}
		for (let r = n - t - 1; r >= t; r--) {
			let t = e.children[r];
			od(o, e.leaf ? i(t) : t), s += ud(o);
		}
		return s;
	}
	_adjustParentBBoxes(e, t, n) {
		for (let r = n; r >= 0; r--) od(t[r], e);
	}
	_condense(e) {
		for (let t = e.length - 1, n; t >= 0; t--) e[t].children.length === 0 ? t > 0 ? (n = e[t - 1].children, n.splice(n.indexOf(e[t]), 1)) : this.clear() : id(e[t], this.toBBox);
	}
};
function rd(e, t, n) {
	if (!n) return t.indexOf(e);
	for (let r = 0; r < t.length; r++) if (n(e, t[r])) return r;
	return -1;
}
function id(e, t) {
	ad(e, 0, e.children.length, t, e);
}
function ad(e, t, n, r, i) {
	i ||= hd(null), i.minX = Infinity, i.minY = Infinity, i.maxX = -Infinity, i.maxY = -Infinity;
	for (let a = t; a < n; a++) {
		let t = e.children[a];
		od(i, e.leaf ? r(t) : t);
	}
	return i;
}
function od(e, t) {
	return e.minX = Math.min(e.minX, t.minX), e.minY = Math.min(e.minY, t.minY), e.maxX = Math.max(e.maxX, t.maxX), e.maxY = Math.max(e.maxY, t.maxY), e;
}
function sd(e, t) {
	return e.minX - t.minX;
}
function cd(e, t) {
	return e.minY - t.minY;
}
function ld(e) {
	return (e.maxX - e.minX) * (e.maxY - e.minY);
}
function ud(e) {
	return e.maxX - e.minX + (e.maxY - e.minY);
}
function dd(e, t) {
	return (Math.max(t.maxX, e.maxX) - Math.min(t.minX, e.minX)) * (Math.max(t.maxY, e.maxY) - Math.min(t.minY, e.minY));
}
function fd(e, t) {
	let n = Math.max(e.minX, t.minX), r = Math.max(e.minY, t.minY), i = Math.min(e.maxX, t.maxX), a = Math.min(e.maxY, t.maxY);
	return Math.max(0, i - n) * Math.max(0, a - r);
}
function pd(e, t) {
	return e.minX <= t.minX && e.minY <= t.minY && t.maxX <= e.maxX && t.maxY <= e.maxY;
}
function md(e, t) {
	return t.minX <= e.maxX && t.minY <= e.maxY && t.maxX >= e.minX && t.maxY >= e.minY;
}
function hd(e) {
	return {
		children: e,
		height: 1,
		leaf: !0,
		minX: Infinity,
		minY: Infinity,
		maxX: -Infinity,
		maxY: -Infinity
	};
}
function gd(e, t, n, r, i) {
	let a = [t, n];
	for (; a.length;) {
		if (n = a.pop(), t = a.pop(), n - t <= r) continue;
		let o = t + Math.ceil((n - t) / r / 2) * r;
		$u(e, o, t, n, i), a.push(t, o, o, n);
	}
}
// node_modules/ol/color.js
var _d = [
	NaN,
	NaN,
	NaN,
	0
], vd;
function yd() {
	return vd ||= bn(1, 1, void 0, {
		willReadFrequently: !0,
		desynchronized: !0
	}), vd;
}
var bd = /^rgba?\(\s*(\d+%?)\s+(\d+%?)\s+(\d+%?)(?:\s*\/\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, xd = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Sd = /^rgba?\(\s*(\d+%)\s*,\s*(\d+%)\s*,\s*(\d+%)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Cd = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function wd(e, t) {
	return e.endsWith("%") ? Number(e.substring(0, e.length - 1)) / t : Number(e);
}
function Td(e) {
	throw Error("failed to parse \"" + e + "\" as color");
}
function Ed(e) {
	if (e.toLowerCase().startsWith("rgb")) {
		let t = e.match(xd) || e.match(bd) || e.match(Sd);
		if (t) {
			let e = t[4], n = 100 / 255;
			return [
				Dn(wd(t[1], n) + .5 | 0, 0, 255),
				Dn(wd(t[2], n) + .5 | 0, 0, 255),
				Dn(wd(t[3], n) + .5 | 0, 0, 255),
				e === void 0 ? 1 : Dn(wd(e, 100), 0, 1)
			];
		}
		Td(e);
	}
	if (e.startsWith("#")) {
		if (Cd.test(e)) {
			let t = e.substring(1), n = t.length <= 4 ? 1 : 2, r = [
				0,
				0,
				0,
				255
			];
			for (let e = 0, i = t.length; e < i; e += n) {
				let i = parseInt(t.substring(e, e + n), 16);
				n === 1 && (i += i << 4), r[e / n] = i;
			}
			return r[3] /= 255, r;
		}
		Td(e);
	}
	let t = yd();
	t.fillStyle = "#abcdef";
	let n = t.fillStyle;
	t.fillStyle = e, t.fillStyle === n && (t.fillStyle = "#fedcba", n = t.fillStyle, t.fillStyle = e, t.fillStyle === n && Td(e));
	let r = t.fillStyle;
	if (r.startsWith("#") || r.startsWith("rgba")) return Ed(r);
	t.clearRect(0, 0, 1, 1), t.fillRect(0, 0, 1, 1);
	let i = Array.from(t.getImageData(0, 0, 1, 1).data);
	return i[3] = vn(i[3] / 255, 3), i;
}
function Dd(e) {
	return typeof e == "string" ? e : Bd(e);
}
var Od = 1024, kd = {}, Ad = 0;
function jd(e) {
	if (e.length === 4) return e;
	let t = e.slice();
	return t[3] = 1, t;
}
function Md(e) {
	return e > .0031308 ? e ** (1 / 2.4) * 269.025 - 14.025 : e * 3294.6;
}
function Nd(e) {
	return e > .2068965 ? e ** 3 : (e - 4 / 29) * (108 / 841);
}
function Pd(e) {
	return e > 10.314724 ? ((e + 14.025) / 269.025) ** 2.4 : e / 3294.6;
}
function Fd(e) {
	return e > .0088564 ? e ** (1 / 3) : e / (108 / 841) + 4 / 29;
}
function Id(e) {
	let t = Pd(e[0]), n = Pd(e[1]), r = Pd(e[2]), i = Fd(t * .222488403 + n * .716873169 + r * .06060791), a = 500 * (Fd(t * .452247074 + n * .399439023 + r * .148375274) - i), o = 200 * (i - Fd(t * .016863605 + n * .117638439 + r * .865350722)), s = 180 / Math.PI * Math.atan2(o, a);
	return [
		116 * i - 16,
		Math.sqrt(a * a + o * o),
		s < 0 ? s + 360 : s,
		e[3]
	];
}
function Ld(e) {
	let t = (e[0] + 16) / 116, n = e[1], r = e[2] * Math.PI / 180, i = Nd(t), a = Nd(t + n / 500 * Math.cos(r)), o = Nd(t - n / 200 * Math.sin(r)), s = Md(a * 3.021973625 - i * 1.617392459 - o * .404875592), c = Md(a * -.943766287 + i * 1.916279586 + o * .027607165), l = Md(a * .069407491 - i * .22898585 + o * 1.159737864);
	return [
		Dn(s + .5 | 0, 0, 255),
		Dn(c + .5 | 0, 0, 255),
		Dn(l + .5 | 0, 0, 255),
		e[3]
	];
}
function Rd(e) {
	if (e === "none") return _d;
	if (kd.hasOwnProperty(e)) return kd[e];
	if (Ad >= Od) {
		let e = 0;
		for (let t in kd) e++ & 3 || (delete kd[t], --Ad);
	}
	let t = Ed(e);
	t.length !== 4 && Td(e);
	for (let n of t) isNaN(n) && Td(e);
	return kd[e] = t, ++Ad, t;
}
function zd(e) {
	return Array.isArray(e) ? e : Rd(e);
}
function Bd(e) {
	let t = e[0];
	t != (t | 0) && (t = t + .5 | 0);
	let n = e[1];
	n != (n | 0) && (n = n + .5 | 0);
	let r = e[2];
	r != (r | 0) && (r = r + .5 | 0);
	let i = e[3] === void 0 ? 1 : Math.round(e[3] * 1e3) / 1e3;
	return "rgba(" + t + "," + n + "," + r + "," + i + ")";
}
// node_modules/ol/expr/expression.js
var Vd = 0, Hd = 1 << Vd++, J = 1 << Vd++, Ud = 1 << Vd++, Wd = 1 << Vd++, Gd = 1 << Vd++, Kd = 1 << Vd++, qd = 2 ** Vd - 1, Jd = {
	[Hd]: "boolean",
	[J]: "number",
	[Ud]: "string",
	[Wd]: "color",
	[Gd]: "number[]",
	[Kd]: "size"
}, Yd = Object.keys(Jd).map(Number).sort(zt);
function Xd(e) {
	return e in Jd;
}
function Zd(e) {
	let t = [];
	for (let n of Yd) Qd(e, n) && t.push(Jd[n]);
	return t.length === 0 ? "untyped" : t.length < 3 ? t.join(" or ") : t.slice(0, -1).join(", ") + ", or " + t[t.length - 1];
}
function Qd(e, t) {
	return (e & t) === t;
}
function $d(e, t) {
	return !!(e & t);
}
function ef(e, t) {
	return e === t;
}
function tf(e) {
	return e instanceof Error ? e.message : String(e);
}
var nf = class {
	constructor(e, t) {
		if (!Xd(e)) throw Error(`literal expressions must have a specific type, got ${Zd(e)}`);
		this.type = e, this.value = t;
	}
}, rf = class {
	constructor(e, t, ...n) {
		this.type = e, this.operator = t, this.args = n;
	}
};
function af(e) {
	return {
		variables: /* @__PURE__ */ new Map(),
		properties: /* @__PURE__ */ new Map(),
		featureId: !1,
		geometryType: !1,
		mCoordinate: !1,
		mapState: !1,
		inputVariables: e
	};
}
function of(e, t, n) {
	switch (typeof e) {
		case "boolean":
			if (ef(t, Ud)) return new nf(Ud, e ? "true" : "false");
			if (!Qd(t, Hd)) throw Error(`got a boolean, but expected ${Zd(t)}`);
			return new nf(Hd, e);
		case "number":
			if (ef(t, Kd)) return new nf(Kd, tn(e));
			if (ef(t, Hd)) return new nf(Hd, !!e);
			if (ef(t, Ud)) return new nf(Ud, e.toString());
			if (!Qd(t, J)) throw Error(`got a number, but expected ${Zd(t)}`);
			return new nf(J, e);
		case "string":
			if (ef(t, Wd)) return new nf(Wd, Rd(e));
			if (ef(t, Hd)) return new nf(Hd, !!e);
			if (!Qd(t, Ud)) throw Error(`got a string, but expected ${Zd(t)}`);
			return new nf(Ud, e);
	}
	if (!Array.isArray(e)) throw Error("expression must be an array or a primitive value");
	if (e.length === 0) throw Error("empty expression");
	if (typeof e[0] == "string") return Tf(e, t, n);
	for (let t of e) if (typeof t != "number") throw Error("expected an array of numbers");
	if (ef(t, Kd)) {
		if (e.length !== 2) throw Error(`expected an array of two values for a size, got ${e.length}`);
		return new nf(Kd, e);
	}
	if (ef(t, Wd)) {
		if (e.length === 3) return new nf(Wd, [...e, 1]);
		if (e.length === 4) return new nf(Wd, e);
		throw Error(`expected an array of 3 or 4 values for a color, got ${e.length}`);
	}
	if (!Qd(t, Gd)) throw Error(`got an array of numbers, but expected ${Zd(t)}`);
	return new nf(Gd, e);
}
var Y = {
	Get: "get",
	Var: "var",
	Concat: "concat",
	GeometryType: "geometry-type",
	LineMetric: "line-metric",
	Any: "any",
	All: "all",
	Not: "!",
	Resolution: "resolution",
	Zoom: "zoom",
	Time: "time",
	Equal: "==",
	NotEqual: "!=",
	GreaterThan: ">",
	GreaterThanOrEqualTo: ">=",
	LessThan: "<",
	LessThanOrEqualTo: "<=",
	Multiply: "*",
	Divide: "/",
	Add: "+",
	Subtract: "-",
	Clamp: "clamp",
	Mod: "%",
	Pow: "^",
	Abs: "abs",
	Floor: "floor",
	Ceil: "ceil",
	Round: "round",
	Sin: "sin",
	Cos: "cos",
	Atan: "atan",
	Sqrt: "sqrt",
	Match: "match",
	Between: "between",
	Interpolate: "interpolate",
	InterpolateHcl: "interpolate-hcl",
	Coalesce: "coalesce",
	Case: "case",
	In: "in",
	Number: "number",
	String: "string",
	Array: "array",
	Color: "color",
	Id: "id",
	Band: "band",
	Palette: "palette",
	ToString: "to-string",
	Has: "has"
}, sf = {
	[Y.Get]: Q(X(1, Infinity), cf),
	[Y.Var]: lf(),
	[Y.Has]: Q(X(1, Infinity), cf),
	[Y.Id]: Q(uf, mf),
	[Y.Concat]: Q(X(2, Infinity), Z(Ud)),
	[Y.GeometryType]: Q(df, mf),
	[Y.LineMetric]: Q(ff, mf),
	[Y.Resolution]: Q(pf, mf),
	[Y.Zoom]: Q(pf, mf),
	[Y.Time]: Q(pf, mf),
	[Y.Any]: Q(X(2, Infinity), Z(Hd)),
	[Y.All]: Q(X(2, Infinity), Z(Hd)),
	[Y.Not]: Q(X(1, 1), Z(Hd)),
	[Y.Equal]: Q(X(2, 2), gf()),
	[Y.NotEqual]: Q(X(2, 2), gf()),
	[Y.GreaterThan]: Q(X(2, 2), Z(J)),
	[Y.GreaterThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.LessThan]: Q(X(2, 2), Z(J)),
	[Y.LessThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.Multiply]: Q(X(2, Infinity), hf),
	[Y.Coalesce]: Q(X(2, Infinity), hf),
	[Y.Divide]: Q(X(2, 2), Z(J)),
	[Y.Add]: Q(X(2, Infinity), Z(J)),
	[Y.Subtract]: Q(X(2, 2), Z(J)),
	[Y.Clamp]: Q(X(3, 3), Z(J)),
	[Y.Mod]: Q(X(2, 2), Z(J)),
	[Y.Pow]: Q(X(2, 2), Z(J)),
	[Y.Abs]: Q(X(1, 1), Z(J)),
	[Y.Floor]: Q(X(1, 1), Z(J)),
	[Y.Ceil]: Q(X(1, 1), Z(J)),
	[Y.Round]: Q(X(1, 1), Z(J)),
	[Y.Sin]: Q(X(1, 1), Z(J)),
	[Y.Cos]: Q(X(1, 1), Z(J)),
	[Y.Atan]: Q(X(1, 2), Z(J)),
	[Y.Sqrt]: Q(X(1, 1), Z(J)),
	[Y.Match]: Q(X(4, Infinity), vf, yf),
	[Y.Between]: Q(X(3, 3), Z(J)),
	[Y.Interpolate]: Q(X(6, Infinity), vf, xf),
	[Y.InterpolateHcl]: Q(X(6, Infinity), vf, bf, xf),
	[Y.Case]: Q(X(3, Infinity), _f, Sf),
	[Y.In]: Q(X(2, 2), Cf),
	[Y.Number]: Q(X(1, Infinity), Z(qd)),
	[Y.String]: Q(X(1, Infinity), Z(qd)),
	[Y.Array]: Q(X(1, Infinity), Z(J)),
	[Y.Color]: Q(X(1, 4), Z(J)),
	[Y.Band]: Q(X(1, 3), Z(J)),
	[Y.Palette]: Q(X(2, 2), wf),
	[Y.ToString]: Q(X(1, 1), Z(Hd | J | Ud | Wd))
};
function cf(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = e[a + 1];
		switch (typeof r) {
			case "number":
				i[a] = new nf(J, r);
				break;
			case "string":
				i[a] = new nf(Ud, r);
				break;
			default: throw Error(`expected a string key or numeric array index for a get operation, got ${r}`);
		}
		a === 0 && n.properties.set(String(r), t);
	}
	return i;
}
function lf() {
	return function(e, t, n) {
		let r = e[1];
		if (typeof r != "string") throw Error("expected a string argument for var operation");
		let i = t, a = n.inputVariables?.[r];
		if (a !== void 0) {
			let e = of(a, qd, n);
			if (!(e instanceof nf)) throw Error(`style variables should only be literal values (no expressions!), variable name: ${r}`);
			let o = e.type;
			if (typeof a == "string" && $d(i, Wd) && !$d(i, Ud) ? o = Wd : Array.isArray(a) && a.length === 2 && $d(i, Kd) && !$d(i, Gd) && (o = Kd), i &= o, i === 0) throw Error(`the type expected from the var operator (${Zd(t)}) did not have any overlap with the type of the corresponding style variables (${Zd(o)}), variable name: ${r}`);
		}
		if (n.variables.has(r)) {
			let e = n.variables.get(r);
			if (i &= e, i === 0) throw Error(`a new type expected from the var operator (${Zd(t)}) did not have any overlap with the previous type expected for it (${Zd(e)}), variable name: ${r}`);
		}
		return n.variables.set(r, i), new rf(i, "var", new nf(Ud, r));
	};
}
function uf(e, t, n) {
	n.featureId = !0;
}
function df(e, t, n) {
	n.geometryType = !0;
}
function ff(e, t, n) {
	n.mCoordinate = !0;
}
function pf(e, t, n) {
	n.mapState = !0;
}
function mf(e, t, n) {
	let r = e[0];
	if (e.length !== 1) throw Error(`expected no arguments for ${r} operation`);
	return [];
}
function X(e, t) {
	return function(n, r, i) {
		let a = n[0], o = n.length - 1;
		if (e === t) {
			if (o !== e) throw Error(`expected ${e} argument${e === 1 ? "" : "s"} for ${a}, got ${o}`);
		} else if (o < e || o > t) {
			let n = t === Infinity ? `${e} or more` : `${e} to ${t}`;
			throw Error(`expected ${n} arguments for ${a}, got ${o}`);
		}
	};
}
function hf(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = of(e[a + 1], t, n);
		i[a] = r;
	}
	return i;
}
function Z(e) {
	return function(t, n, r) {
		let i = t.length - 1, a = Array(i);
		for (let n = 0; n < i; ++n) {
			let i = of(t[n + 1], e, r);
			a[n] = i;
		}
		return a;
	};
}
function gf() {
	return function(e, t, n) {
		let r = e[0], i = e.length - 1, a = Array(i), o = qd;
		for (let t = 0; t < i; ++t) {
			let r = of(e[t + 1], o, n);
			o &= r.type;
		}
		if (o === 0) throw Error(`no common type was found among the arguments of ${r}`);
		for (let t = 0; t < i; ++t) {
			let r = of(e[t + 1], o, n);
			a[t] = r;
		}
		return a;
	};
}
function _f(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 0) throw Error(`expected an odd number of arguments for ${r}, got ${i} instead`);
}
function vf(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 1) throw Error(`expected an even number of arguments for operation ${r}, got ${i} instead`);
}
function yf(e, t, n) {
	let r = e.length - 1, i = of(e[e.length - 1], t, n), a = Ud | J | Hd, o = Array(r - 2);
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = of(e[t + 2], a, n);
			a &= r.type;
		} catch (e) {
			let n = tf(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		if (a === 0) throw Error("no common type was found among the arguments of match expression");
	}
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = of(e[t + 2], a, n);
			o[t] = r;
		} catch (e) {
			let n = tf(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		try {
			let r = of(e[t + 3], i.type, n);
			o[t + 1] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 2} of match expression: ${tf(e)}`);
		}
	}
	return [
		of(e[1], a, n),
		...o,
		i
	];
}
function bf(e, t, n) {
	if (!Qd(t, Wd)) throw Error(`the ${e[0]} operator can only return a color, got ${Zd(t)}`);
}
function xf(e, t, n) {
	let r = e[1], i;
	switch (r[0]) {
		case "linear":
			i = 1;
			break;
		case "exponential":
			let e = r[1];
			if (typeof e != "number" || e <= 0) throw Error(`expected a number base for exponential interpolation, got ${JSON.stringify(e)} instead`);
			i = e;
			break;
		default: throw Error(`invalid interpolation type: ${JSON.stringify(r)}`);
	}
	let a = new nf(J, i), o;
	try {
		o = of(e[2], J, n);
	} catch (e) {
		throw Error(`failed to parse argument 1 in interpolate expression: ${tf(e)}`);
	}
	let s = Array(e.length - 3);
	for (let r = 0; r < s.length; r += 2) {
		try {
			let t = of(e[r + 3], J, n);
			s[r] = t;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 2} for interpolate expression: ${tf(e)}`);
		}
		try {
			let i = of(e[r + 4], t, n);
			s[r + 1] = i;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 3} for interpolate expression: ${tf(e)}`);
		}
	}
	return [
		a,
		o,
		...s
	];
}
function Sf(e, t, n) {
	let r = of(e[e.length - 1], t, n), i = Array(e.length - 1);
	for (let t = 0; t < i.length - 1; t += 2) {
		try {
			let r = of(e[t + 1], Hd, n);
			i[t] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t} of case expression: ${tf(e)}`);
		}
		try {
			let a = of(e[t + 2], r.type, n);
			i[t + 1] = a;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 1} of case expression: ${tf(e)}`);
		}
	}
	return i[i.length - 1] = r, i;
}
function Cf(e, t, n) {
	let r = e[2];
	if (!Array.isArray(r)) throw Error("the second argument for the \"in\" operator must be an array");
	let i;
	if (r[0] === "literal") {
		if (r = r[1], !Array.isArray(r)) throw Error("failed to parse \"in\" expression: the literal operator must be followed by an array");
	} else if (typeof r[0] == "string") throw Error("for the \"in\" operator, a string array should be wrapped in a \"literal\" operator to disambiguate from expressions");
	i = typeof r[0] == "string" ? Ud : J;
	let a = Array(r.length);
	for (let e = 0; e < a.length; e++) try {
		let t = of(r[e], i, n);
		a[e] = t;
	} catch (t) {
		throw Error(`failed to parse haystack item ${e} for "in" expression: ${tf(t)}`);
	}
	return [of(e[1], i, n), ...a];
}
function wf(e, t, n) {
	let r;
	try {
		r = of(e[1], J, n);
	} catch (e) {
		throw Error(`failed to parse first argument in palette expression: ${tf(e)}`);
	}
	let i = e[2];
	if (!Array.isArray(i)) throw Error("the second argument of palette must be an array");
	let a = Array(i.length);
	for (let e = 0; e < a.length; e++) {
		let t;
		try {
			t = of(i[e], Wd, n);
		} catch (t) {
			throw Error(`failed to parse color at index ${e} in palette expression: ${tf(t)}`);
		}
		if (!(t instanceof nf)) throw Error(`the palette color at index ${e} must be a literal value`);
		a[e] = t;
	}
	return [r, ...a];
}
function Q(...e) {
	return function(t, n, r) {
		let i = t[0], a = [];
		for (let i = 0; i < e.length; i++) {
			let o = e[i](t, n, r);
			if (i == e.length - 1) {
				if (!o) throw Error("expected last argument validator to return the parsed args");
				a = o;
			}
		}
		return new rf(n, i, ...a);
	};
}
function Tf(e, t, n) {
	let r = e[0], i = sf[r];
	if (!i) throw Error(`unknown operator: ${r}`);
	return i(e, t, n);
}
function Ef(e) {
	if (!e) return "";
	let t = e.getType();
	switch (t) {
		case "Point":
		case "LineString":
		case "Polygon": return t;
		case "MultiPoint":
		case "MultiLineString":
		case "MultiPolygon": return t.substring(5);
		case "Circle": return "Polygon";
		case "GeometryCollection": return Ef(e.getGeometries()[0]);
		default: return "";
	}
}
// node_modules/ol/expr/cpu.js
function Df() {
	return {
		variables: {},
		properties: {},
		resolution: NaN,
		featureId: null,
		geometryType: ""
	};
}
function Of(e, t, n) {
	return kf(of(e, t, n), n);
}
function kf(e, t) {
	if (e instanceof nf) {
		if (e.type === Wd && typeof e.value == "string") {
			let t = Rd(e.value);
			return function() {
				return t;
			};
		}
		return function() {
			return e.value;
		};
	}
	let n = e.operator;
	switch (n) {
		case Y.Number:
		case Y.String:
		case Y.Coalesce: return Mf(e, t);
		case Y.Get:
		case Y.Var:
		case Y.Has: return Nf(e, t);
		case Y.Id: return (e) => e.featureId ?? "";
		case Y.GeometryType: return (e) => e.geometryType;
		case Y.Concat: {
			let n = e.args.map((e) => kf(e, t));
			return (e) => "".concat(...n.map((t) => (t(e) ?? "").toString()));
		}
		case Y.Resolution: return (e) => e.resolution;
		case Y.Any:
		case Y.All:
		case Y.Between:
		case Y.In:
		case Y.Not: return Ff(e, t);
		case Y.Equal:
		case Y.NotEqual:
		case Y.LessThan:
		case Y.LessThanOrEqualTo:
		case Y.GreaterThan:
		case Y.GreaterThanOrEqualTo: return Pf(e, t);
		case Y.Multiply:
		case Y.Divide:
		case Y.Add:
		case Y.Subtract:
		case Y.Clamp:
		case Y.Mod:
		case Y.Pow:
		case Y.Abs:
		case Y.Floor:
		case Y.Ceil:
		case Y.Round:
		case Y.Sin:
		case Y.Cos:
		case Y.Atan:
		case Y.Sqrt: return If(e, t);
		case Y.Case: return Lf(e, t);
		case Y.Match: return Rf(e, t);
		case Y.Interpolate:
		case Y.InterpolateHcl: return zf(e, t);
		case Y.ToString: return Bf(e, t);
		case Y.Array: return Af(e, t);
		case Y.Color: return jf(e, t);
		default: throw Error(`Unsupported operator ${n}`);
	}
}
function Af(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = kf(e.args[i], t);
	if (e.type === Wd && (n === 3 || n === 4)) {
		let e = n === 4 ? r[3] : null;
		return (t) => [
			r[0](t) * 255,
			r[1](t) * 255,
			r[2](t) * 255,
			e ? e(t) : 1
		];
	}
	return (e) => {
		let t = Array(n);
		for (let i = 0; i < n; ++i) t[i] = r[i](e);
		return t;
	};
}
function jf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = kf(e.args[i], t);
	if (n < 3) {
		let e = n === 2 ? r[1] : null;
		return (t) => {
			let n = r[0](t);
			return [
				n,
				n,
				n,
				e ? e(t) : 1
			];
		};
	}
	let i = n === 4 ? r[3] : null;
	return (e) => [
		r[0](e),
		r[1](e),
		r[2](e),
		i ? i(e) : 1
	];
}
function Mf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = kf(e.args[n], t);
	switch (n) {
		case Y.Coalesce: return (e) => {
			for (let t = 0; t < r; ++t) {
				let n = i[t](e);
				if (n != null) return n;
			}
			throw Error("Expected one of the values to be non-null");
		};
		case Y.Number:
		case Y.String: return (e) => {
			for (let t = 0; t < r; ++t) {
				let r = i[t](e);
				if (typeof r === n) return r;
			}
			throw Error(`Expected one of the values to be a ${n}`);
		};
		default: throw Error(`Unsupported assertion operator ${n}`);
	}
}
function Nf(e, t) {
	let n = e.args[0].value;
	switch (e.operator) {
		case Y.Get: return (t) => {
			let r = e.args, i = t.properties[n];
			for (let e = 1, t = r.length; e < t; ++e) {
				let t = r[e].value;
				i = i[t];
			}
			return i;
		};
		case Y.Var: return (e) => e.variables[n];
		case Y.Has: return (t) => {
			let r = e.args;
			if (!(n in t.properties)) return !1;
			let i = t.properties[n];
			for (let e = 1, t = r.length; e < t; ++e) {
				let t = r[e].value;
				if (!i || !Object.hasOwn(i, t)) return !1;
				i = i[t];
			}
			return !0;
		};
		default: throw Error(`Unsupported accessor operator ${e.operator}`);
	}
}
function Pf(e, t) {
	let n = e.operator, r = kf(e.args[0], t), i = kf(e.args[1], t);
	switch (n) {
		case Y.Equal: return (e) => r(e) === i(e);
		case Y.NotEqual: return (e) => r(e) !== i(e);
		case Y.LessThan: return (e) => r(e) < i(e);
		case Y.LessThanOrEqualTo: return (e) => r(e) <= i(e);
		case Y.GreaterThan: return (e) => r(e) > i(e);
		case Y.GreaterThanOrEqualTo: return (e) => r(e) >= i(e);
		default: throw Error(`Unsupported comparison operator ${n}`);
	}
}
function Ff(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = kf(e.args[n], t);
	switch (n) {
		case Y.Any: return (e) => {
			for (let t = 0; t < r; ++t) if (i[t](e)) return !0;
			return !1;
		};
		case Y.All: return (e) => {
			for (let t = 0; t < r; ++t) if (!i[t](e)) return !1;
			return !0;
		};
		case Y.Between: return (e) => {
			let t = i[0](e), n = i[1](e), r = i[2](e);
			return t >= n && t <= r;
		};
		case Y.In: return (e) => {
			let t = i[0](e);
			for (let n = 1; n < r; ++n) if (t === i[n](e)) return !0;
			return !1;
		};
		case Y.Not: return (e) => !i[0](e);
		default: throw Error(`Unsupported logical operator ${n}`);
	}
}
function If(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = kf(e.args[n], t);
	switch (n) {
		case Y.Multiply: return (e) => {
			let t = 1;
			for (let n = 0; n < r; ++n) t *= i[n](e);
			return t;
		};
		case Y.Divide: return (e) => i[0](e) / i[1](e);
		case Y.Add: return (e) => {
			let t = 0;
			for (let n = 0; n < r; ++n) t += i[n](e);
			return t;
		};
		case Y.Subtract: return (e) => i[0](e) - i[1](e);
		case Y.Clamp: return (e) => {
			let t = i[0](e), n = i[1](e);
			if (t < n) return n;
			let r = i[2](e);
			return t > r ? r : t;
		};
		case Y.Mod: return (e) => i[0](e) % i[1](e);
		case Y.Pow: return (e) => i[0](e) ** +i[1](e);
		case Y.Abs: return (e) => Math.abs(i[0](e));
		case Y.Floor: return (e) => Math.floor(i[0](e));
		case Y.Ceil: return (e) => Math.ceil(i[0](e));
		case Y.Round: return (e) => Math.round(i[0](e));
		case Y.Sin: return (e) => Math.sin(i[0](e));
		case Y.Cos: return (e) => Math.cos(i[0](e));
		case Y.Atan: return r === 2 ? (e) => Math.atan2(i[0](e), i[1](e)) : (e) => Math.atan(i[0](e));
		case Y.Sqrt: return (e) => Math.sqrt(i[0](e));
		default: throw Error(`Unsupported numeric operator ${n}`);
	}
}
function Lf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = kf(e.args[i], t);
	return (e) => {
		for (let t = 0; t < n - 1; t += 2) if (r[t](e)) return r[t + 1](e);
		return r[n - 1](e);
	};
}
function Rf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = kf(e.args[i], t);
	return (e) => {
		let t = r[0](e);
		for (let i = 1; i < n - 1; i += 2) if (t === r[i](e)) return r[i + 1](e);
		return r[n - 1](e);
	};
}
function zf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = kf(e.args[i], t);
	let i = e.operator === Y.InterpolateHcl ? Uf : Hf;
	return (e) => {
		let t = r[0](e), a = r[1](e), o, s;
		for (let c = 2; c < n; c += 2) {
			let n = r[c](e), l = r[c + 1](e), u = Array.isArray(l);
			if (u && (l = jd(l)), n >= a) return c === 2 ? l : u ? i(t, a, o, s, n, l) : Vf(t, a, o, s, n, l);
			o = n, s = l;
		}
		return s;
	};
}
function Bf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = kf(e.args[n], t);
	switch (n) {
		case Y.ToString: return (t) => {
			let n = i[0](t);
			return e.args[0].type === Wd ? Bd(n) : n.toString();
		};
		default: throw Error(`Unsupported convert operator ${n}`);
	}
}
function Vf(e, t, n, r, i, a) {
	let o = i - n;
	if (o === 0) return r;
	let s = t - n;
	return r + (e === 1 ? s / o : (e ** +s - 1) / (e ** +o - 1)) * (a - r);
}
function Hf(e, t, n, r, i, a) {
	return i - n === 0 ? r : [
		Vf(e, t, n, r[0], i, a[0]),
		Vf(e, t, n, r[1], i, a[1]),
		Vf(e, t, n, r[2], i, a[2]),
		Vf(e, t, n, r[3], i, a[3])
	];
}
function Uf(e, t, n, r, i, a) {
	if (i - n === 0) return r;
	let o = Id(r), s = Id(a), c = s[2] - o[2];
	return c > 180 ? c -= 360 : c < -180 && (c += 360), Ld([
		Vf(e, t, n, o[0], i, s[0]),
		Vf(e, t, n, o[1], i, s[1]),
		o[2] + Vf(e, t, n, 0, i, c),
		Vf(e, t, n, r[3], i, a[3])
	]);
}
// node_modules/ol/ImageState.js
var $ = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
}, Wf = class {
	constructor() {
		this.cache_ = {}, this.patternCache_ = {}, this.cacheSize_ = 0, this.maxCacheSize_ = 1024;
	}
	clear() {
		this.cache_ = {}, this.patternCache_ = {}, this.cacheSize_ = 0;
	}
	canExpireCache() {
		return this.cacheSize_ > this.maxCacheSize_;
	}
	expire() {
		if (this.canExpireCache()) {
			let e = 0;
			for (let t in this.cache_) {
				let n = this.cache_[t];
				!(e++ & 3) && !n.hasListener() && (delete this.cache_[t], delete this.patternCache_[t], --this.cacheSize_);
			}
		}
	}
	get(e, t) {
		let n = Gf(e, t);
		return n in this.cache_ ? this.cache_[n] : null;
	}
	getPattern(e, t) {
		let n = Gf(e, t);
		return n in this.patternCache_ ? this.patternCache_[n] : null;
	}
	set(e, t, n, r) {
		let i = Gf(e, t), a = i in this.cache_;
		if (n && (this.cache_[i] = n), r && n) {
			if (n.getImageState() === $.IDLE && n.load(), n.getImageState() === $.LOADING) n.ready().then(() => {
				let e = an().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			});
			else {
				let e = an().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			}
		}
		a || ++this.cacheSize_;
	}
	setSize(e) {
		this.maxCacheSize_ = e, this.expire();
	}
};
function Gf(e, t) {
	let n = t ? zd(t) : "null";
	return e + ":" + n;
}
var Kf = new Wf(), qf = null, Jf = class extends qt {
	constructor(e, t, n, r, i) {
		super(), this.hitDetectionImage_ = null, this.image_ = e, this.crossOrigin_ = n?.crossOrigin ?? null, this.referrerPolicy_ = n?.referrerPolicy, this.canvas_ = {}, this.color_ = i, this.imageState_ = r === void 0 ? $.IDLE : r, this.size_ = e && e.width && e.height ? [e.width, e.height] : null, this.src_ = t, this.tainted_, this.ready_ = null;
	}
	initializeImage_() {
		this.image_ = new Image(), this.crossOrigin_ !== null && (this.image_.crossOrigin = this.crossOrigin_), this.referrerPolicy_ !== void 0 && (this.image_.referrerPolicy = this.referrerPolicy_);
	}
	isTainted_() {
		if (this.tainted_ === void 0 && this.imageState_ === $.LOADED) {
			let e = this.image_;
			if (!e) return !1;
			qf ||= bn(1, 1, void 0, { willReadFrequently: !0 }), qf.drawImage(e, 0, 0);
			try {
				qf.getImageData(0, 0, 1, 1), this.tainted_ = !1;
			} catch {
				qf = null, this.tainted_ = !0;
			}
		}
		return this.tainted_ === !0;
	}
	dispatchChangeEvent_() {
		this.dispatchEvent(U.CHANGE);
	}
	handleImageError_() {
		this.imageState_ = $.ERROR, this.dispatchChangeEvent_();
	}
	handleImageLoad_() {
		this.imageState_ = $.LOADED;
		let e = this.image_;
		e && "width" in e && "height" in e && (this.size_ = [e.width, e.height]), this.dispatchChangeEvent_();
	}
	getImage(e) {
		this.image_ || this.initializeImage_(), this.replaceColor_(e);
		let t = this.image_;
		return this.canvas_[e] ? this.canvas_[e] : t;
	}
	setImage(e) {
		this.image_ = e;
	}
	getPixelRatio(e) {
		return this.replaceColor_(e), this.canvas_[e] ? e : 1;
	}
	getImageState() {
		return this.imageState_;
	}
	getHitDetectionImage() {
		if (this.image_ || this.initializeImage_(), !this.hitDetectionImage_) {
			if (this.isTainted_()) {
				let e = this.size_;
				if (!e) return this.image_;
				let t = e[0], n = e[1], r = bn(t, n);
				r.fillRect(0, 0, t, n), this.hitDetectionImage_ = r.canvas;
			} else this.hitDetectionImage_ = this.image_;
		}
		return this.hitDetectionImage_;
	}
	getSize() {
		return this.size_;
	}
	getSrc() {
		return this.src_;
	}
	load() {
		if (this.imageState_ === $.IDLE) {
			this.image_ || this.initializeImage_(), this.imageState_ = $.LOADING;
			try {
				this.src_ !== void 0 && (this.image_.src = this.src_);
			} catch {
				this.handleImageError_();
			}
			this.image_ instanceof HTMLImageElement && On(this.image_, this.src_).then((e) => {
				this.image_ = e, this.handleImageLoad_();
			}).catch(this.handleImageError_.bind(this));
		}
	}
	replaceColor_(e) {
		if (!this.color_ || this.canvas_[e] || this.imageState_ !== $.LOADED) return;
		let t = this.image_;
		if (!t) return;
		let n = bn(Math.ceil(t.width * e), Math.ceil(t.height * e)), r = n.canvas;
		n.scale(e, e), n.drawImage(t, 0, 0), n.globalCompositeOperation = "multiply", n.fillStyle = Dd(this.color_), n.fillRect(0, 0, r.width / e, r.height / e), n.globalCompositeOperation = "destination-in", n.drawImage(t, 0, 0), this.canvas_[e] = r;
	}
	ready() {
		return this.ready_ ||= new Promise((e) => {
			if (this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) e();
			else {
				let t = () => {
					(this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) && (this.removeEventListener(U.CHANGE, t), e());
				};
				this.addEventListener(U.CHANGE, t);
			}
		}), this.ready_;
	}
};
function Yf(e, t, n, r, i, a) {
	let o = t === void 0 ? void 0 : Kf.get(t, i);
	return o || (o = new Jf(e, e && "src" in e ? e.src || void 0 : t, n, r, i), t !== void 0 && Kf.set(t, i, o, a)), a && o && t !== void 0 && !Kf.getPattern(t, i) && Kf.set(t, i, o, a), o;
}
// node_modules/ol/colorlike.js
function Xf(e) {
	return e ? Array.isArray(e) ? Bd(e) : typeof e == "object" && "src" in e ? Zf(e) : e : null;
}
function Zf(e) {
	if (!e.offset || !e.size) return Kf.getPattern(e.src, e.color ?? null);
	let t = e.src + ":" + e.offset, n = Kf.getPattern(t, e.color ?? null);
	if (n) return n;
	let r = Kf.get(e.src, null);
	if (!r || r.getImageState() !== $.LOADED) return null;
	let i = bn(e.size[0], e.size[1]);
	return i.drawImage(r.getImage(1), e.offset[0], e.offset[1], e.size[0], e.size[1], 0, 0, e.size[0], e.size[1]), Yf(i.canvas, t, {}, $.LOADED, e.color ?? null, !0), Kf.getPattern(t, e.color ?? null);
}
// node_modules/ol/render/canvas.js
var Qf = "10px sans-serif", $f = "#000", ep = "round", tp = [], np = "round", rp = "#000", ip = "center", ap = "middle", op = [
	0,
	0,
	0,
	0
], sp = new Tt(), cp = null, lp, up = {}, dp = /* @__PURE__ */ new Set([
	"serif",
	"sans-serif",
	"monospace",
	"cursive",
	"fantasy",
	"system-ui",
	"ui-serif",
	"ui-sans-serif",
	"ui-monospace",
	"ui-rounded",
	"emoji",
	"math",
	"fangsong"
]);
function fp(e, t, n) {
	return `${e} ${t} 16px "${n}"`;
}
var pp = (function() {
	let e, t;
	async function n(e) {
		await t.ready;
		let n = ru(e);
		if (!n) return !1;
		let r = n.families[0].toLowerCase(), i = n.weight, a = [];
		return t.forEach((e) => {
			let t = e.family.replace(/^['"]|['"]$/g, "").toLowerCase(), o = nu[e.weight] || e.weight;
			t === r && e.style === n.style && o == i && a.push(e);
		}), a.length !== 0 && (await Promise.all(a.map((e) => e.load().then(() => !0, () => !1)))).some((e) => e);
	}
	async function r() {
		await t.ready;
		let i = !0, a = sp.getProperties(), o = Object.keys(a).filter((e) => a[e] < 100);
		for (let e = o.length - 1; e >= 0; --e) {
			let t = o[e], r = a[t];
			r < 100 && (await n(t) ? (Zt(up), sp.set(t, 100)) : (r += 10, sp.set(t, r, !0), r < 100 && (i = !1)));
		}
		e = void 0, i || (e = setTimeout(r, 100));
	}
	return async function(n) {
		t ||= Gt ? self.fonts : document.fonts;
		let i = ru(n);
		if (!i) return;
		let a = i.families, o = !1;
		for (let e of a) {
			if (dp.has(e)) continue;
			let t = fp(i.style, i.weight, e);
			sp.get(t) === void 0 && (sp.set(t, 0, !0), o = !0);
		}
		o && (clearTimeout(e), e = setTimeout(r, 100));
	};
})(), mp = (function() {
	let e;
	return function(t) {
		let n = up[t];
		if (n == null) {
			if (Gt) {
				let e = ru(t), r = hp(t, "Žg");
				n = (!e || isNaN(Number(e.lineHeight)) ? 1.2 : Number(e.lineHeight)) * (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent);
			} else e || (e = document.createElement("div"), e.innerHTML = "M", e.style.minHeight = "0", e.style.maxHeight = "none", e.style.height = "auto", e.style.padding = "0", e.style.border = "none", e.style.position = "absolute", e.style.display = "block", e.style.left = "-99999px"), e.style.font = t, document.body.appendChild(e), n = e.offsetHeight, document.body.removeChild(e);
			up[t] = n;
		}
		return n;
	};
})();
function hp(e, t) {
	return cp ||= bn(1, 1), e != lp && (cp.font = e, lp = cp.font), cp.measureText(t);
}
function gp(e, t) {
	return hp(e, t).width;
}
function _p(e, t, n) {
	if (t in n) return n[t];
	let r = t.split("\n").reduce((t, n) => Math.max(t, gp(e, n)), 0);
	return n[t] = r, r;
}
function vp(e, t) {
	let n = [], r = [], i = [], a = 0, o = 0, s = 0, c = 0;
	for (let l = 0, u = t.length; l <= u; l += 2) {
		let d = t[l];
		if (d === "\n" || l === u) {
			a = Math.max(a, o), i.push(o), o = 0, s += c, c = 0;
			continue;
		}
		let f = t[l + 1] || e.font, p = gp(f, d);
		n.push(p), o += p;
		let m = mp(f);
		r.push(m), c = Math.max(c, m);
	}
	return {
		width: a,
		height: s,
		widths: n,
		heights: r,
		lineWidths: i
	};
}
function yp(e, t, n, r, i, a, o, s, c, l, u) {
	e.save(), n !== 1 && (e.globalAlpha === void 0 ? e.globalAlpha = function(e) {
		return e.globalAlpha *= n;
	} : e.globalAlpha *= n), t && e.transform.apply(e, t), r.contextInstructions ? (e.translate(c, l), e.scale(u[0], u[1]), bp(r, e)) : u[0] < 0 || u[1] < 0 ? (e.translate(c, l), e.scale(u[0], u[1]), e.drawImage(r, i, a, o, s, 0, 0, o, s)) : e.drawImage(r, i, a, o, s, c, l, o * u[0], s * u[1]), e.restore();
}
function bp(e, t) {
	let n = t, r = e.contextInstructions;
	for (let e = 0, t = r.length; e < t; e += 2) if (Array.isArray(r[e + 1])) n[r[e]].apply(n, r[e + 1]);
	else {
		let t = r[e];
		n[t] = r[e + 1];
	}
}
// node_modules/ol/style/Image.js
var xp = class e {
	constructor(e) {
		this.opacity_ = e.opacity, this.rotateWithView_ = e.rotateWithView, this.rotation_ = e.rotation, this.scale_ = e.scale, this.scaleArray_ = tn(e.scale), this.displacement_ = e.displacement, this.declutterMode_ = e.declutterMode;
	}
	clone() {
		let t = this.getScale();
		return new e({
			opacity: this.getOpacity(),
			scale: Array.isArray(t) ? t.slice() : t,
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
	}
	getOpacity() {
		return this.opacity_;
	}
	getRotateWithView() {
		return this.rotateWithView_;
	}
	getRotation() {
		return this.rotation_;
	}
	getScale() {
		return this.scale_;
	}
	getScaleArray() {
		return this.scaleArray_;
	}
	getDisplacement() {
		return this.displacement_;
	}
	getDeclutterMode() {
		return this.declutterMode_;
	}
	getAnchor() {
		return K();
	}
	getImage(e) {
		return K();
	}
	getHitDetectionImage() {
		return K();
	}
	getPixelRatio(e) {
		return 1;
	}
	getImageState() {
		return K();
	}
	getImageSize() {
		return K();
	}
	getOrigin() {
		return K();
	}
	getSize() {
		return K();
	}
	setDisplacement(e) {
		this.displacement_ = e;
	}
	setOpacity(e) {
		this.opacity_ = e;
	}
	setRotateWithView(e) {
		this.rotateWithView_ = e;
	}
	setRotation(e) {
		this.rotation_ = e;
	}
	setScale(e) {
		this.scale_ = e, this.scaleArray_ = tn(e);
	}
	listenImageChange(e) {
		K();
	}
	load() {
		K();
	}
	unlistenImageChange(e) {
		K();
	}
	ready() {
		return Promise.resolve();
	}
}, Sp = class e extends xp {
	constructor(e) {
		super({
			opacity: 1,
			rotateWithView: e.rotateWithView !== void 0 && e.rotateWithView,
			rotation: e.rotation === void 0 ? 0 : e.rotation,
			scale: e.scale === void 0 ? 1 : e.scale,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			declutterMode: e.declutterMode
		}), this.hitDetectionCanvas_ = null, this.fill_ = e.fill === void 0 ? null : e.fill, this.origin_ = [0, 0], this.points_ = e.points, this.radius = e.radius, this.radius2_ = e.radius2, this.angle_ = e.angle === void 0 ? 0 : e.angle, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.size_, this.renderOptions_, this.imageState_ = this.fill_ && this.fill_.loading() ? $.LOADING : $.LOADED, this.imageState_ === $.LOADING && this.ready().then(() => this.imageState_ = $.LOADED), this.render();
	}
	clone() {
		let t = this.getScale(), n = new e({
			fill: this.getFill()?.clone(),
			points: this.getPoints(),
			radius: this.getRadius(),
			radius2: this.getRadius2(),
			angle: this.getAngle(),
			stroke: this.getStroke()?.clone(),
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			scale: Array.isArray(t) ? t.slice() : t,
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
		return n.setOpacity(this.getOpacity()), n;
	}
	getAnchor() {
		let e = this.size_, t = this.getDisplacement(), n = this.getScaleArray();
		return [e[0] / 2 - t[0] / n[0], e[1] / 2 + t[1] / n[1]];
	}
	getAngle() {
		return this.angle_;
	}
	getFill() {
		return this.fill_;
	}
	setFill(e) {
		this.fill_ = e, this.render();
	}
	getHitDetectionImage() {
		return this.hitDetectionCanvas_ ||= this.createHitDetectionCanvas_(this.renderOptions_), this.hitDetectionCanvas_;
	}
	getImage(e) {
		let t = this.fill_?.getKey(), n = `${e},${this.angle_},${this.radius},${this.radius2_},${this.points_},${t}` + Object.values(this.renderOptions_).join(","), r = Kf.get(n, null)?.getImage(1);
		if (!r) {
			let t = this.renderOptions_, i = Math.ceil(t.size * e), a = bn(i, i);
			this.draw_(t, a, e), r = a.canvas;
			let o = new Jf(r, void 0, {}, $.LOADED, null);
			Kf.set(n, null, o), createImageBitmap(r).then((e) => {
				o.setImage(e);
			});
		}
		return r;
	}
	getPixelRatio(e) {
		return e;
	}
	getImageSize() {
		return this.size_;
	}
	getImageState() {
		return this.imageState_;
	}
	getOrigin() {
		return this.origin_;
	}
	getPoints() {
		return this.points_;
	}
	getRadius() {
		return this.radius;
	}
	setRadius(e) {
		this.radius !== e && (this.radius = e, this.render());
	}
	getRadius2() {
		return this.radius2_;
	}
	setRadius2(e) {
		this.radius2_ !== e && (this.radius2_ = e, this.render());
	}
	getSize() {
		return this.size_;
	}
	getStroke() {
		return this.stroke_;
	}
	setStroke(e) {
		this.stroke_ = e, this.render();
	}
	listenImageChange(e) {}
	load() {}
	unlistenImageChange(e) {}
	calculateLineJoinSize_(e, t, n) {
		if (t === 0 || this.points_ === Infinity || e !== "bevel" && e !== "miter") return t;
		let r = this.radius, i = this.radius2_ === void 0 ? r : this.radius2_;
		if (r < i) {
			let e = r;
			r = i, i = e;
		}
		let a = this.radius2_ === void 0 ? this.points_ : this.points_ * 2, o = 2 * Math.PI / a, s = i * Math.sin(o), c = Math.sqrt(i * i - s * s), l = r - c, u = Math.sqrt(s * s + l * l), d = u / s;
		if (e === "miter" && d <= n) return d * t;
		let f = t / 2 / d, p = t / 2 * (l / u), m = Math.sqrt((r + f) * (r + f) + p * p) - r;
		if (this.radius2_ === void 0 || e === "bevel") return m * 2;
		let h = r * Math.sin(o), g = Math.sqrt(r * r - h * h), _ = i - g, v = Math.sqrt(h * h + _ * _) / h;
		if (v <= n) {
			let e = v * t / 2 - i - r;
			return 2 * Math.max(m, e);
		}
		return m * 2;
	}
	createRenderOptions() {
		let e = ep, t = np, n = 0, r = null, i = 0, a, o = 0;
		this.stroke_ && (a = Xf(this.stroke_.getColor() ?? "#000"), o = this.stroke_.getWidth() ?? 1, r = this.stroke_.getLineDash(), i = this.stroke_.getLineDashOffset() ?? 0, t = this.stroke_.getLineJoin() ?? "round", e = this.stroke_.getLineCap() ?? "round", n = this.stroke_.getMiterLimit() ?? 10);
		let s = this.calculateLineJoinSize_(t, o, n), c = Math.max(this.radius, this.radius2_ || 0), l = Math.ceil(2 * c + s);
		return {
			strokeStyle: a,
			strokeWidth: o,
			size: l,
			lineCap: e,
			lineDash: r,
			lineDashOffset: i,
			lineJoin: t,
			miterLimit: n
		};
	}
	render() {
		this.renderOptions_ = this.createRenderOptions();
		let e = this.renderOptions_.size;
		this.hitDetectionCanvas_ = null, this.size_ = [e, e];
	}
	draw_(e, t, n) {
		if (t.scale(n, n), t.translate(e.size / 2, e.size / 2), this.createPath_(t), this.fill_) {
			let e = this.fill_.getColor();
			e === null && (e = $f), t.fillStyle = Xf(e), t.fill();
		}
		e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineCap = e.lineCap, t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	createHitDetectionCanvas_(e) {
		let t;
		if (this.fill_) {
			let n = this.fill_.getColor(), r = 0;
			typeof n == "string" && (n = zd(n)), n === null ? r = 1 : Array.isArray(n) && (r = n.length === 4 ? n[3] : 1), r === 0 && (t = bn(e.size, e.size), this.drawHitDetectionCanvas_(e, t));
		}
		return t ? t.canvas : this.getImage(1);
	}
	createPath_(e) {
		let t = this.points_, n = this.radius;
		if (t === Infinity) e.arc(0, 0, n, 0, 2 * Math.PI);
		else {
			let r = this.radius2_ === void 0 ? n : this.radius2_;
			this.radius2_ !== void 0 && (t *= 2);
			let i = this.angle_ - Math.PI / 2, a = 2 * Math.PI / t;
			for (let o = 0; o < t; o++) {
				let t = i + o * a, s = o % 2 == 0 ? n : r;
				e.lineTo(s * Math.cos(t), s * Math.sin(t));
			}
			e.closePath();
		}
	}
	drawHitDetectionCanvas_(e, t) {
		t.translate(e.size / 2, e.size / 2), this.createPath_(t), t.fillStyle = $f, t.fill(), e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	ready() {
		return this.fill_ ? this.fill_.ready() : Promise.resolve();
	}
}, Cp = class e extends Sp {
	constructor(e) {
		e ||= { radius: 5 }, super({
			points: Infinity,
			fill: e.fill,
			radius: e.radius,
			stroke: e.stroke,
			scale: e.scale === void 0 ? 1 : e.scale,
			rotation: e.rotation === void 0 ? 0 : e.rotation,
			rotateWithView: e.rotateWithView !== void 0 && e.rotateWithView,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			declutterMode: e.declutterMode
		});
	}
	clone() {
		let t = this.getScale(), n = new e({
			fill: this.getFill()?.clone(),
			stroke: this.getStroke()?.clone(),
			radius: this.getRadius(),
			scale: Array.isArray(t) ? t.slice() : t,
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
		return n.setOpacity(this.getOpacity()), n;
	}
}, wp = class e {
	constructor(e) {
		e ||= {}, this.patternImage_ = null, this.color_ = null, e.color !== void 0 && this.setColor(e.color);
	}
	clone() {
		let t = this.getColor();
		return new e({ color: Array.isArray(t) ? t.slice() : t || void 0 });
	}
	getColor() {
		return this.color_;
	}
	setColor(e) {
		if (typeof e == "object" && e && "src" in e) {
			let t = Yf(null, e.src, { crossOrigin: "anonymous" }, void 0, e.offset ? null : e.color ? e.color : null, !(e.offset && e.size));
			t.ready().then(() => {
				this.patternImage_ = null;
			}), t.getImageState() === $.IDLE && t.load(), t.getImageState() === $.LOADING && (this.patternImage_ = t);
		}
		this.color_ = e;
	}
	getKey() {
		let e = this.getColor();
		return e ? e instanceof CanvasPattern || e instanceof CanvasGradient ? Hn(e) : typeof e == "object" && "src" in e ? e.src + ":" + e.offset : zd(e).toString() : "";
	}
	loading() {
		return !!this.patternImage_;
	}
	ready() {
		return this.patternImage_ ? this.patternImage_.ready() : Promise.resolve();
	}
};
// node_modules/ol/style/Icon.js
function Tp(e, t, n, r) {
	return n !== void 0 && r !== void 0 ? [n / e, r / t] : n === void 0 ? r === void 0 ? 1 : r / t : n / e;
}
var Ep = class e extends xp {
	constructor(e) {
		e ||= {};
		let t = e.opacity === void 0 ? 1 : e.opacity, n = e.rotation === void 0 ? 0 : e.rotation, r = e.scale === void 0 ? 1 : e.scale, i = e.rotateWithView !== void 0 && e.rotateWithView;
		super({
			opacity: t,
			rotation: n,
			scale: r,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			rotateWithView: i,
			declutterMode: e.declutterMode
		}), this.anchor_ = e.anchor === void 0 ? [.5, .5] : e.anchor, this.normalizedAnchor_ = null, this.anchorOrigin_ = e.anchorOrigin === void 0 ? "top-left" : e.anchorOrigin, this.anchorXUnits_ = e.anchorXUnits === void 0 ? "fraction" : e.anchorXUnits, this.anchorYUnits_ = e.anchorYUnits === void 0 ? "fraction" : e.anchorYUnits, this.crossOrigin_ = e.crossOrigin === void 0 ? null : e.crossOrigin, this.referrerPolicy_ = e.referrerPolicy;
		let a = e.img === void 0 ? null : e.img, o = e.src;
		ln(!(o !== void 0 && a), "`image` and `src` cannot be provided at the same time"), (o === void 0 || o.length === 0) && a && (o = a.src || Hn(a)), ln(o !== void 0 && o.length > 0, "A defined and non-empty `src` or `image` must be provided"), ln(e.width === void 0 && e.height === void 0 || e.scale === void 0, "`width` or `height` cannot be provided together with `scale`");
		let s;
		if (e.src === void 0 ? a !== void 0 && (s = "complete" in a ? a.complete ? a.src ? $.LOADED : $.IDLE : $.LOADING : $.LOADED) : s = $.IDLE, this.color_ = e.color === void 0 ? null : zd(e.color), this.iconImage_ = Yf(a, o, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, s, this.color_), this.offset_ = e.offset === void 0 ? [0, 0] : e.offset, this.offsetOrigin_ = e.offsetOrigin === void 0 ? "top-left" : e.offsetOrigin, this.origin_ = null, this.size_ = e.size === void 0 ? null : e.size, this.initialOptions_, e.width !== void 0 || e.height !== void 0) {
			let t, n;
			if (e.size) [t, n] = e.size;
			else {
				let r = this.getImage(1);
				if (r.width && r.height) t = r.width, n = r.height;
				else if (r instanceof HTMLImageElement) {
					this.initialOptions_ = e;
					let t = () => {
						if (this.unlistenImageChange(t), !this.initialOptions_) return;
						let n = this.iconImage_.getSize();
						n && this.setScale(Tp(n[0], n[1], e.width, e.height));
					};
					this.listenImageChange(t);
					return;
				}
			}
			t !== void 0 && this.setScale(Tp(t, n, e.width, e.height));
		}
	}
	clone() {
		let t, n, r;
		return this.initialOptions_ ? (n = this.initialOptions_.width, r = this.initialOptions_.height) : (t = this.getScale(), t = Array.isArray(t) ? t.slice() : t), new e({
			anchor: this.anchor_.slice(),
			anchorOrigin: this.anchorOrigin_,
			anchorXUnits: this.anchorXUnits_,
			anchorYUnits: this.anchorYUnits_,
			color: this.color_ && this.color_.slice ? this.color_.slice() : this.color_ || void 0,
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_,
			offset: this.offset_.slice(),
			offsetOrigin: this.offsetOrigin_,
			opacity: this.getOpacity(),
			rotateWithView: this.getRotateWithView(),
			rotation: this.getRotation(),
			scale: t,
			width: n,
			height: r,
			size: this.size_ === null ? void 0 : this.size_.slice(),
			src: this.getSrc(),
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
	}
	getAnchor() {
		let e = this.normalizedAnchor_;
		if (!e) {
			e = this.anchor_;
			let t = this.getSize();
			if (this.anchorXUnits_ == "fraction" || this.anchorYUnits_ == "fraction") {
				if (!t) return null;
				e = this.anchor_.slice(), this.anchorXUnits_ == "fraction" && (e[0] *= t[0]), this.anchorYUnits_ == "fraction" && (e[1] *= t[1]);
			}
			if (this.anchorOrigin_ != "top-left") {
				if (!t) return null;
				e === this.anchor_ && (e = this.anchor_.slice()), (this.anchorOrigin_ == "top-right" || this.anchorOrigin_ == "bottom-right") && (e[0] = -e[0] + t[0]), (this.anchorOrigin_ == "bottom-left" || this.anchorOrigin_ == "bottom-right") && (e[1] = -e[1] + t[1]);
			}
			this.normalizedAnchor_ = e;
		}
		let t = this.getDisplacement(), n = this.getScaleArray();
		return [e[0] - t[0] / n[0], e[1] + t[1] / n[1]];
	}
	setAnchor(e) {
		this.anchor_ = e, this.normalizedAnchor_ = null;
	}
	getColor() {
		return this.color_;
	}
	setColor(e) {
		let t = e ? zd(e) : null;
		if (this.color_ === t || this.color_ && t && this.color_.length === t.length && this.color_.every((e, n) => e === t[n])) return;
		this.color_ = t;
		let n = this.getSrc(), r = n === void 0 ? this.getHitDetectionImage() : null, i = n === void 0 ? this.iconImage_.getImageState() : $.IDLE;
		this.iconImage_ = Yf(r, n, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, i, this.color_);
	}
	getImage(e) {
		return this.iconImage_.getImage(e);
	}
	getPixelRatio(e) {
		return this.iconImage_.getPixelRatio(e);
	}
	getImageSize() {
		return this.iconImage_.getSize();
	}
	getImageState() {
		return this.iconImage_.getImageState();
	}
	getHitDetectionImage() {
		return this.iconImage_.getHitDetectionImage();
	}
	getOrigin() {
		if (this.origin_) return this.origin_;
		let e = this.offset_;
		if (this.offsetOrigin_ != "top-left") {
			let t = this.getSize(), n = this.iconImage_.getSize();
			if (!t || !n) return null;
			e = e.slice(), (this.offsetOrigin_ == "top-right" || this.offsetOrigin_ == "bottom-right") && (e[0] = n[0] - t[0] - e[0]), (this.offsetOrigin_ == "bottom-left" || this.offsetOrigin_ == "bottom-right") && (e[1] = n[1] - t[1] - e[1]);
		}
		return this.origin_ = e, this.origin_;
	}
	getSrc() {
		return this.iconImage_.getSrc();
	}
	setSrc(e) {
		this.iconImage_ = Yf(null, e, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, $.IDLE, this.color_);
	}
	getSize() {
		return this.size_ ? this.size_ : this.iconImage_.getSize();
	}
	getWidth() {
		let e = this.getScaleArray();
		if (this.size_) return this.size_[0] * e[0];
		if (this.iconImage_.getImageState() == $.LOADED) {
			let t = this.iconImage_.getSize();
			if (t) return t[0] * e[0];
		}
	}
	getHeight() {
		let e = this.getScaleArray();
		if (this.size_) return this.size_[1] * e[1];
		if (this.iconImage_.getImageState() == $.LOADED) {
			let t = this.iconImage_.getSize();
			if (t) return t[1] * e[1];
		}
	}
	setScale(e) {
		delete this.initialOptions_, super.setScale(e);
	}
	listenImageChange(e) {
		this.iconImage_.addEventListener(U.CHANGE, e);
	}
	load() {
		this.iconImage_.load();
	}
	unlistenImageChange(e) {
		this.iconImage_.removeEventListener(U.CHANGE, e);
	}
	ready() {
		return this.iconImage_.ready();
	}
}, Dp = class e {
	constructor(e) {
		e ||= {}, this.color_ = e.color === void 0 ? null : e.color, this.lineCap_ = e.lineCap, this.lineDash_ = e.lineDash === void 0 ? null : e.lineDash, this.lineDashOffset_ = e.lineDashOffset, this.lineJoin_ = e.lineJoin, this.miterLimit_ = e.miterLimit, this.offset_ = e.offset, this.width_ = e.width;
	}
	clone() {
		let t = this.getColor();
		return new e({
			color: Array.isArray(t) ? t.slice() : t || void 0,
			lineCap: this.getLineCap(),
			lineDash: this.getLineDash()?.slice(),
			lineDashOffset: this.getLineDashOffset(),
			lineJoin: this.getLineJoin(),
			miterLimit: this.getMiterLimit(),
			offset: this.getOffset(),
			width: this.getWidth()
		});
	}
	getColor() {
		return this.color_;
	}
	getLineCap() {
		return this.lineCap_;
	}
	getLineDash() {
		return this.lineDash_;
	}
	getLineDashOffset() {
		return this.lineDashOffset_;
	}
	getLineJoin() {
		return this.lineJoin_;
	}
	getMiterLimit() {
		return this.miterLimit_;
	}
	getOffset() {
		return this.offset_;
	}
	getWidth() {
		return this.width_;
	}
	setColor(e) {
		this.color_ = e;
	}
	setLineCap(e) {
		this.lineCap_ = e;
	}
	setLineDash(e) {
		this.lineDash_ = e;
	}
	setLineDashOffset(e) {
		this.lineDashOffset_ = e;
	}
	setLineJoin(e) {
		this.lineJoin_ = e;
	}
	setMiterLimit(e) {
		this.miterLimit_ = e;
	}
	setOffset(e) {
		this.offset_ = e;
	}
	setWidth(e) {
		this.width_ = e;
	}
}, Op = class e {
	constructor(e) {
		e ||= {}, this.geometry_ = null, this.geometryFunction_ = Mp, e.geometry !== void 0 && this.setGeometry(e.geometry), this.fill_ = e.fill === void 0 ? null : e.fill, this.image_ = e.image === void 0 ? null : e.image, this.renderer_ = e.renderer === void 0 ? null : e.renderer, this.hitDetectionRenderer_ = e.hitDetectionRenderer === void 0 ? null : e.hitDetectionRenderer, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.text_ = e.text === void 0 ? null : e.text, this.zIndex_ = e.zIndex;
	}
	clone() {
		let t = this.getGeometry();
		return t && typeof t == "object" && (t = t.clone()), new e({
			geometry: t ?? void 0,
			fill: this.getFill()?.clone(),
			image: this.getImage()?.clone(),
			renderer: this.getRenderer() ?? void 0,
			stroke: this.getStroke()?.clone(),
			text: this.getText()?.clone(),
			zIndex: this.getZIndex()
		});
	}
	getRenderer() {
		return this.renderer_;
	}
	setRenderer(e) {
		this.renderer_ = e;
	}
	setHitDetectionRenderer(e) {
		this.hitDetectionRenderer_ = e;
	}
	getHitDetectionRenderer() {
		return this.hitDetectionRenderer_;
	}
	getGeometry() {
		return this.geometry_;
	}
	getGeometryFunction() {
		return this.geometryFunction_;
	}
	getFill() {
		return this.fill_;
	}
	setFill(e) {
		this.fill_ = e;
	}
	getImage() {
		return this.image_;
	}
	setImage(e) {
		this.image_ = e;
	}
	getStroke() {
		return this.stroke_;
	}
	setStroke(e) {
		this.stroke_ = e;
	}
	getText() {
		return this.text_;
	}
	setText(e) {
		this.text_ = e;
	}
	getZIndex() {
		return this.zIndex_;
	}
	setGeometry(e) {
		typeof e == "function" ? this.geometryFunction_ = e : typeof e == "string" ? this.geometryFunction_ = function(t) {
			return t.get(e);
		} : e ? e !== void 0 && (this.geometryFunction_ = function() {
			return e;
		}) : this.geometryFunction_ = Mp, this.geometry_ = e;
	}
	setZIndex(e) {
		this.zIndex_ = e;
	}
};
function kp(e) {
	let t;
	if (typeof e == "function") t = e;
	else {
		let n;
		Array.isArray(e) ? n = e : (ln(typeof e.getZIndex == "function", "Expected an `Style` or an array of `Style`"), n = [e]), t = function() {
			return n;
		};
	}
	return t;
}
var Ap = null;
function jp(e, t) {
	if (!Ap) {
		let e = new wp({ color: "rgba(255,255,255,0.4)" }), t = new Dp({
			color: "#3399CC",
			width: 1.25
		});
		Ap = [new Op({
			image: new Cp({
				fill: e,
				stroke: t,
				radius: 5
			}),
			fill: e,
			stroke: t
		})];
	}
	return Ap;
}
function Mp(e) {
	return e.getGeometry();
}
// node_modules/ol/style/Text.js
var Np = "#333", Pp = class e {
	constructor(e) {
		e ||= {}, this.font_ = e.font, this.rotation_ = e.rotation, this.rotateWithView_ = e.rotateWithView, this.keepUpright_ = e.keepUpright, this.scale_ = e.scale, this.scaleArray_ = tn(e.scale === void 0 ? 1 : e.scale), this.text_ = e.text, this.textAlign_ = e.textAlign, this.justify_ = e.justify, this.repeat_ = e.repeat, this.textBaseline_ = e.textBaseline, this.fill_ = e.fill === void 0 ? new wp({ color: Np }) : e.fill, this.maxAngle_ = e.maxAngle === void 0 ? Math.PI / 4 : e.maxAngle, this.placement_ = e.placement === void 0 ? "point" : e.placement, this.overflow_ = !!e.overflow, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.offsetX_ = e.offsetX === void 0 ? 0 : e.offsetX, this.offsetY_ = e.offsetY === void 0 ? 0 : e.offsetY, this.backgroundFill_ = e.backgroundFill ? e.backgroundFill : null, this.backgroundStroke_ = e.backgroundStroke ? e.backgroundStroke : null, this.padding_ = e.padding === void 0 ? null : e.padding, this.declutterMode_ = e.declutterMode;
	}
	clone() {
		let t = this.getScale();
		return new e({
			font: this.getFont(),
			placement: this.getPlacement(),
			repeat: this.getRepeat(),
			maxAngle: this.getMaxAngle(),
			overflow: this.getOverflow(),
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			keepUpright: this.getKeepUpright(),
			scale: Array.isArray(t) ? t.slice() : t,
			text: this.getText(),
			textAlign: this.getTextAlign(),
			justify: this.getJustify(),
			textBaseline: this.getTextBaseline(),
			fill: this.getFill() instanceof wp ? this.getFill().clone() : this.getFill(),
			stroke: this.getStroke()?.clone(),
			offsetX: this.getOffsetX(),
			offsetY: this.getOffsetY(),
			backgroundFill: this.getBackgroundFill()?.clone(),
			backgroundStroke: this.getBackgroundStroke()?.clone(),
			padding: this.getPadding() || void 0,
			declutterMode: this.getDeclutterMode()
		});
	}
	getOverflow() {
		return this.overflow_;
	}
	getFont() {
		return this.font_;
	}
	getMaxAngle() {
		return this.maxAngle_;
	}
	getPlacement() {
		return this.placement_;
	}
	getRepeat() {
		return this.repeat_;
	}
	getOffsetX() {
		return this.offsetX_;
	}
	getOffsetY() {
		return this.offsetY_;
	}
	getFill() {
		return this.fill_;
	}
	getRotateWithView() {
		return this.rotateWithView_;
	}
	getKeepUpright() {
		return this.keepUpright_;
	}
	getRotation() {
		return this.rotation_;
	}
	getScale() {
		return this.scale_;
	}
	getScaleArray() {
		return this.scaleArray_;
	}
	getStroke() {
		return this.stroke_;
	}
	getText() {
		return this.text_;
	}
	getTextAlign() {
		return this.textAlign_;
	}
	getJustify() {
		return this.justify_;
	}
	getTextBaseline() {
		return this.textBaseline_;
	}
	getBackgroundFill() {
		return this.backgroundFill_;
	}
	getBackgroundStroke() {
		return this.backgroundStroke_;
	}
	getPadding() {
		return this.padding_;
	}
	getDeclutterMode() {
		return this.declutterMode_;
	}
	setOverflow(e) {
		this.overflow_ = e;
	}
	setFont(e) {
		this.font_ = e;
	}
	setMaxAngle(e) {
		this.maxAngle_ = e;
	}
	setOffsetX(e) {
		this.offsetX_ = e;
	}
	setOffsetY(e) {
		this.offsetY_ = e;
	}
	setPlacement(e) {
		this.placement_ = e;
	}
	setRepeat(e) {
		this.repeat_ = e;
	}
	setRotateWithView(e) {
		this.rotateWithView_ = e;
	}
	setKeepUpright(e) {
		this.keepUpright_ = e;
	}
	setFill(e) {
		this.fill_ = e;
	}
	setRotation(e) {
		this.rotation_ = e;
	}
	setScale(e) {
		this.scale_ = e, this.scaleArray_ = tn(e === void 0 ? 1 : e);
	}
	setStroke(e) {
		this.stroke_ = e;
	}
	setText(e) {
		this.text_ = e;
	}
	setTextAlign(e) {
		this.textAlign_ = e;
	}
	setJustify(e) {
		this.justify_ = e;
	}
	setTextBaseline(e) {
		this.textBaseline_ = e;
	}
	setBackgroundFill(e) {
		this.backgroundFill_ = e;
	}
	setBackgroundStroke(e) {
		this.backgroundStroke_ = e;
	}
	setPadding(e) {
		this.padding_ = e;
	}
};
// node_modules/ol/render/canvas/style.js
function Fp(e) {
	return !0;
}
function Ip(e, t) {
	t ??= af();
	let n = zp(e, t), r = Df();
	return function(e, i) {
		if (r.properties = e.getPropertiesInternal() ?? {}, r.resolution = i, t.featureId) {
			let t = e.getId();
			t === void 0 ? r.featureId = null : r.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (r.geometryType = Ef(t));
		}
		return n(r);
	};
}
function Lp(e, t) {
	t ??= af();
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = Bp(e[i], t);
	let i = Df(), a = Array(n);
	return function(e, o) {
		if (i.properties = e.getPropertiesInternal() ?? {}, i.resolution = o, t.featureId) {
			let t = e.getId();
			t === void 0 ? i.featureId = null : i.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (i.geometryType = Ef(t));
		}
		let s = 0;
		for (let e = 0; e < n; ++e) {
			let t = r[e](i);
			t && (a[s] = t, s += 1);
		}
		return a.length = s, a;
	};
}
function Rp(e, t) {
	if (t ??= af(), !Array.isArray(e)) return Lp([e], t);
	let n = e.length;
	if ("style" in e[0]) {
		let r = Array(n);
		for (let t = 0; t < n; ++t) {
			let n = e[t];
			if (!("style" in n)) throw Error("Expected a list of rules with a style property");
			r[t] = n;
		}
		return Ip(r, t);
	}
	return Lp(e, t);
}
function zp(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) {
		let n = e[i], a = "filter" in n && n.filter !== void 0 ? Of(n.filter, Hd, t) : Fp, o;
		if (Array.isArray(n.style)) {
			let e = n.style.length;
			o = Array(e);
			for (let r = 0; r < e; ++r) o[r] = Bp(n.style[r], t);
		} else o = [Bp(n.style, t)];
		r[i] = {
			filter: a,
			styles: o
		};
	}
	return function(t) {
		let i = [], a = !1;
		for (let o = 0; o < n; ++o) {
			let n = r[o].filter;
			if (n(t) && !(e[o].else && a)) {
				a = !0;
				for (let e of r[o].styles) {
					let n = e(t);
					n && i.push(n);
				}
			}
		}
		return i;
	};
}
function Bp(e, t) {
	let n = Vp(e, "", t), r = Hp(e, "", t), i = Up(e, t), a = Wp(e, t), o = Yp(e, "z-index", t);
	if (!n && !r && !i && !a && !jt(e)) throw Error("No fill, stroke, point, or text symbolizer properties in style: " + JSON.stringify(e));
	let s = new Op();
	return function(e) {
		let t = !0;
		if (n) {
			let r = n(e);
			r && (t = !1), s.setFill(r);
		}
		if (r) {
			let n = r(e);
			n && (t = !1), s.setStroke(n);
		}
		if (i) {
			let n = i(e);
			n && (t = !1), s.setText(n);
		}
		if (a) {
			let n = a(e);
			n && (t = !1), s.setImage(n);
		}
		return o && s.setZIndex(o(e)), t ? null : s;
	};
}
function Vp(e, t, n) {
	let r;
	if (t + "fill-pattern-src" in e) r = Zp(e, t + "fill-", n);
	else {
		if (Jp(e, t + "fill-color") === "none") return (e) => null;
		r = $p(e, t + "fill-color", n);
	}
	if (!r) return null;
	let i = new wp();
	return function(e) {
		let t = r(e);
		return t === _d ? null : (i.setColor(t), i);
	};
}
function Hp(e, t, n) {
	let r = Yp(e, t + "stroke-width", n), i = $p(e, t + "stroke-color", n);
	if (!r && !i) return null;
	let a = Xp(e, t + "stroke-line-cap", n), o = Xp(e, t + "stroke-line-join", n), s = em(e, t + "stroke-line-dash", n), c = Yp(e, t + "stroke-line-dash-offset", n), l = Yp(e, t + "stroke-miter-limit", n), u = Yp(e, t + "stroke-offset", n), d = new Dp();
	return function(e) {
		if (i) {
			let t = i(e);
			if (t === _d) return null;
			d.setColor(t);
		}
		if (r && d.setWidth(r(e)), a) {
			let t = a(e);
			if (t !== "butt" && t !== "round" && t !== "square") throw Error("Expected butt, round, or square line cap");
			d.setLineCap(t);
		}
		if (o) {
			let t = o(e);
			if (t !== "bevel" && t !== "round" && t !== "miter") throw Error("Expected bevel, round, or miter line join");
			d.setLineJoin(t);
		}
		return s && d.setLineDash(s(e)), c && d.setLineDashOffset(c(e)), l && d.setMiterLimit(l(e)), u && d.setOffset(u(e)), d;
	};
}
function Up(e, t) {
	let n = "text-", r = Xp(e, "text-value", t);
	if (!r) return null;
	let i = Vp(e, n, t), a = Vp(e, "text-background-", t), o = Hp(e, n, t), s = Hp(e, "text-background-", t), c = Xp(e, "text-font", t), l = Yp(e, "text-max-angle", t), u = Yp(e, "text-offset-x", t), d = Yp(e, "text-offset-y", t), f = Qp(e, "text-overflow", t), p = Xp(e, "text-placement", t), m = Yp(e, "text-repeat", t), h = rm(e, "text-scale", t), g = Qp(e, "text-rotate-with-view", t), _ = Yp(e, "text-rotation", t), v = Xp(e, "text-align", t), y = Xp(e, "text-justify", t), b = Xp(e, "text-baseline", t), x = Qp(e, "text-keep-upright", t), S = em(e, "text-padding", t), C = new Pp({ declutterMode: um(e, "text-declutter-mode") });
	return function(e) {
		if (C.setText(r(e)), i && C.setFill(i(e)), a && C.setBackgroundFill(a(e)), o && C.setStroke(o(e)), s && C.setBackgroundStroke(s(e)), c && C.setFont(c(e)), l && C.setMaxAngle(l(e)), u && C.setOffsetX(u(e)), d && C.setOffsetY(d(e)), f && C.setOverflow(f(e)), p) {
			let t = p(e);
			if (t !== "point" && t !== "line") throw Error("Expected point or line for text-placement");
			C.setPlacement(t);
		}
		if (m && C.setRepeat(m(e)), h && C.setScale(h(e)), g && C.setRotateWithView(g(e)), _ && C.setRotation(_(e)), v) {
			let t = v(e);
			if (t !== "left" && t !== "center" && t !== "right" && t !== "end" && t !== "start") throw Error("Expected left, right, center, start, or end for text-align");
			C.setTextAlign(t);
		}
		if (y) {
			let t = y(e);
			if (t !== "left" && t !== "right" && t !== "center") throw Error("Expected left, right, or center for text-justify");
			C.setJustify(t);
		}
		if (b) {
			let t = b(e);
			if (t !== "bottom" && t !== "top" && t !== "middle" && t !== "alphabetic" && t !== "hanging") throw Error("Expected bottom, top, middle, alphabetic, or hanging for text-baseline");
			C.setTextBaseline(t);
		}
		return S && C.setPadding(S(e)), x && C.setKeepUpright(x(e)), C;
	};
}
function Wp(e, t) {
	return "icon-src" in e ? Gp(e, t) : "shape-points" in e ? Kp(e, t) : "circle-radius" in e ? qp(e, t) : null;
}
function Gp(e, t) {
	let n = "icon-src", r = fm(Jp(e, n), n), i = tm(e, "icon-anchor", t), a = rm(e, "icon-scale", t), o = Yp(e, "icon-opacity", t), s = tm(e, "icon-displacement", t), c = Yp(e, "icon-rotation", t), l = Qp(e, "icon-rotate-with-view", t), u = sm(e, "icon-anchor-origin"), d = cm(e, "icon-anchor-x-units"), f = cm(e, "icon-anchor-y-units"), p = Jp(e, "icon-color"), m, h = null;
	p !== void 0 && (Array.isArray(p) && p.length > 0 && typeof p[0] == "string" ? h = $p(e, "icon-color", t) : m = mm(p, "icon-color"));
	let g = om(e, "icon-cross-origin"), _ = lm(e, "icon-offset"), v = sm(e, "icon-offset-origin"), y = im(e, "icon-width"), b = {
		src: r,
		anchorOrigin: u,
		anchorXUnits: d,
		anchorYUnits: f,
		crossOrigin: g,
		offset: _,
		offsetOrigin: v,
		height: im(e, "icon-height"),
		width: y,
		size: am(e, "icon-size"),
		declutterMode: um(e, "icon-declutter-mode")
	}, x = null;
	return function(e) {
		if (x) h && x.setColor(h(e));
		else {
			let t = h ? h(e) : m;
			x = new Ep(t === void 0 ? Object.assign({}, b) : Object.assign({}, b, { color: t }));
		}
		return o && x.setOpacity(o(e)), s && x.setDisplacement(s(e)), c && x.setRotation(c(e)), l && x.setRotateWithView(l(e)), a && x.setScale(a(e)), i && x.setAnchor(i(e)), x;
	};
}
function Kp(e, t) {
	let n = "shape-", r = "shape-points", i = "shape-radius", a = pm(Jp(e, r), r);
	if (!(i in e)) throw Error(`Expected a number for ${i}`);
	let o = Yp(e, i, t), s = Jp(e, i), c = typeof s == "number" ? s : 5, l = "shape-radius2", u = Yp(e, l, t), d = Jp(e, l), f = typeof d == "number" ? d : void 0, p = Vp(e, n, t), m = Hp(e, n, t), h = rm(e, "shape-scale", t), g = tm(e, "shape-displacement", t), _ = Yp(e, "shape-rotation", t), v = Qp(e, "shape-rotate-with-view", t), y = new Sp({
		points: a,
		radius: c,
		radius2: f,
		angle: im(e, "shape-angle"),
		declutterMode: um(e, "shape-declutter-mode")
	});
	return function(e) {
		return o && y.setRadius(o(e)), u && y.setRadius2(u(e)), p && y.setFill(p(e)), m && y.setStroke(m(e)), g && y.setDisplacement(g(e)), _ && y.setRotation(_(e)), v && y.setRotateWithView(v(e)), h && y.setScale(h(e)), y;
	};
}
function qp(e, t) {
	let n = "circle-", r = Vp(e, n, t), i = Hp(e, n, t), a = Yp(e, "circle-radius", t), o = rm(e, "circle-scale", t), s = tm(e, "circle-displacement", t), c = Yp(e, "circle-rotation", t), l = Qp(e, "circle-rotate-with-view", t), u = new Cp({
		radius: 5,
		declutterMode: um(e, "circle-declutter-mode")
	});
	return function(e) {
		return a && u.setRadius(a(e)), r && u.setFill(r(e)), i && u.setStroke(i(e)), s && u.setDisplacement(s(e)), c && u.setRotation(c(e)), l && u.setRotateWithView(l(e)), o && u.setScale(o(e)), u;
	};
}
function Jp(e, t) {
	if (!(t in e)) return;
	let n = e[t];
	return n === void 0 ? void 0 : n;
}
function Yp(e, t, n) {
	let r = Jp(e, t);
	if (r === void 0) return;
	let i = Of(r, J, n);
	return function(e) {
		return pm(i(e), t);
	};
}
function Xp(e, t, n) {
	let r = Jp(e, t);
	if (r === void 0) return null;
	let i = Of(r, Ud, n);
	return function(e) {
		return fm(i(e), t);
	};
}
function Zp(e, t, n) {
	let r = Xp(e, t + "pattern-src", n), i = nm(e, t + "pattern-offset", n), a = nm(e, t + "pattern-size", n), o = $p(e, t + "color", n);
	return function(e) {
		return r ? {
			src: r(e),
			offset: i ? i(e) : null,
			size: a ? a(e) : null,
			color: o ? o(e) : null
		} : null;
	};
}
function Qp(e, t, n) {
	let r = Jp(e, t);
	if (r === void 0) return null;
	let i = Of(r, Hd, n);
	return function(e) {
		let n = i(e);
		if (typeof n != "boolean") throw Error(`Expected a boolean for ${t}`);
		return n;
	};
}
function $p(e, t, n) {
	let r = Jp(e, t);
	if (r === void 0) return null;
	let i = Of(r, Wd, n);
	return function(e) {
		return mm(i(e), t);
	};
}
function em(e, t, n) {
	let r = Jp(e, t);
	if (r === void 0) return null;
	if (Array.isArray(r) && (r.length === 0 || typeof r[0] != "string")) {
		let e = r.map((e, r) => {
			if (typeof e == "number") return () => e;
			let i = Of(e, J, n);
			return function(e) {
				return pm(i(e), `${t}[${r}]`);
			};
		});
		return function(t) {
			let n = Array(e.length);
			for (let r = 0; r < e.length; ++r) n[r] = e[r](t);
			return n;
		};
	}
	let i = Of(r, Gd, n);
	return function(e) {
		return dm(i(e), t);
	};
}
function tm(e, t, n) {
	let r = Jp(e, t);
	if (r === void 0) return null;
	let i = Of(r, Gd, n);
	return function(e) {
		let n = dm(i(e), t);
		if (n.length !== 2) throw Error(`Expected two numbers for ${t}`);
		return n;
	};
}
function nm(e, t, n) {
	let r = Jp(e, t);
	if (r === void 0) return null;
	let i = Of(r, Gd, n);
	return function(e) {
		return hm(i(e), t);
	};
}
function rm(e, t, n) {
	let r = Jp(e, t);
	if (r === void 0) return null;
	let i = Of(r, Gd | J, n);
	return function(e) {
		return gm(i(e), t);
	};
}
function im(e, t) {
	let n = Jp(e, t);
	if (n !== void 0) {
		if (typeof n != "number") throw Error(`Expected a number for ${t}`);
		return n;
	}
}
function am(e, t) {
	let n = Jp(e, t);
	if (n !== void 0) {
		if (typeof n == "number") return tn(n);
		if (!Array.isArray(n) || n.length !== 2 || typeof n[0] != "number" || typeof n[1] != "number") throw Error(`Expected a number or size array for ${t}`);
		return n;
	}
}
function om(e, t) {
	let n = Jp(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		return n;
	}
}
function sm(e, t) {
	let n = Jp(e, t);
	if (n !== void 0) {
		if (n !== "bottom-left" && n !== "bottom-right" && n !== "top-left" && n !== "top-right") throw Error(`Expected bottom-left, bottom-right, top-left, or top-right for ${t}`);
		return n;
	}
}
function cm(e, t) {
	let n = Jp(e, t);
	if (n !== void 0) {
		if (n !== "pixels" && n !== "fraction") throw Error(`Expected pixels or fraction for ${t}`);
		return n;
	}
}
function lm(e, t) {
	let n = Jp(e, t);
	if (n !== void 0) return dm(n, t);
}
function um(e, t) {
	let n = Jp(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		if (n !== "declutter" && n !== "obstacle" && n !== "none") throw Error(`Expected declutter, obstacle, or none for ${t}`);
		return n;
	}
}
function dm(e, t) {
	if (!Array.isArray(e)) throw Error(`Expected an array for ${t}`);
	let n = e.length;
	for (let r = 0; r < n; ++r) if (typeof e[r] != "number") throw Error(`Expected an array of numbers for ${t}`);
	return e;
}
function fm(e, t) {
	if (typeof e != "string") throw Error(`Expected a string for ${t}`);
	return e;
}
function pm(e, t) {
	if (typeof e != "number") throw Error(`Expected a number for ${t}`);
	return e;
}
function mm(e, t) {
	if (typeof e == "string") return e;
	let n = dm(e, t), r = n.length;
	if (r < 3 || r > 4) throw Error(`Expected a color with 3 or 4 values for ${t}`);
	return n;
}
function hm(e, t) {
	let n = dm(e, t);
	if (n.length !== 2) throw Error(`Expected an array of two numbers for ${t}`);
	return n;
}
function gm(e, t) {
	return typeof e == "number" ? e : hm(e, t);
}
// node_modules/ol/layer/BaseVector.js
var _m = { RENDER_ORDER: "renderOrder" }, vm = class extends Zu {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.style, delete t.renderBuffer, delete t.updateWhileAnimating, delete t.updateWhileInteracting, super(t), this.declutter_ = e.declutter ? String(e.declutter) : void 0, this.renderBuffer_ = e.renderBuffer === void 0 ? 100 : e.renderBuffer, this.style_ = null, this.styleFunction_ = void 0, this.setStyle(e.style), this.updateWhileAnimating_ = e.updateWhileAnimating !== void 0 && e.updateWhileAnimating, this.updateWhileInteracting_ = e.updateWhileInteracting !== void 0 && e.updateWhileInteracting;
	}
	getDeclutter() {
		return this.declutter_;
	}
	getFeatures(e) {
		return super.getFeatures(e);
	}
	getRenderBuffer() {
		return this.renderBuffer_;
	}
	getRenderOrder() {
		return this.get(_m.RENDER_ORDER);
	}
	getStyle() {
		return this.style_;
	}
	getStyleFunction() {
		return this.styleFunction_;
	}
	getUpdateWhileAnimating() {
		return this.updateWhileAnimating_;
	}
	getUpdateWhileInteracting() {
		return this.updateWhileInteracting_;
	}
	renderDeclutter(e, t) {
		let n = this.getDeclutter();
		if (!n) return;
		e.declutter ||= {}, n in e.declutter || (e.declutter[n] = new nd(9));
		let r = this.getRenderer();
		r && r.renderDeclutter(e, t);
	}
	setRenderOrder(e) {
		this.set(_m.RENDER_ORDER, e);
	}
	setStyle(e) {
		this.style_ = e === void 0 ? jp : e ?? null;
		let t = ym(e);
		this.styleFunction_ = e === null || t === null ? void 0 : kp(t), this.changed();
	}
	setDeclutter(e) {
		this.declutter_ = e ? String(e) : void 0, this.changed();
	}
};
function ym(e) {
	if (e === void 0) return jp;
	if (!e) return null;
	if (typeof e == "function" || e instanceof Op) return e;
	if (Array.isArray(e) && e.length === 0) return [];
	if (Array.isArray(e) && e[0] instanceof Op) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; ++r) {
			let t = e[r];
			if (!(t instanceof Op)) throw Error("Expected a list of style instances");
			n[r] = t;
		}
		return n;
	}
	return Rp(e);
}
// node_modules/ol/render/Event.js
var bm = class extends Ot {
	constructor(e, t, n, r) {
		super(e), this.inversePixelTransform = t, this.frameState = n, this.context = r ?? void 0;
	}
}, xm = class extends Ct {
	constructor(e) {
		super(), this.map_ = e;
	}
	dispatchRenderEvent(e, t) {
		K();
	}
	calculateMatrices2D(e) {
		let t = e.viewState, n = e.coordinateToPixelTransform, r = e.pixelToCoordinateTransform;
		Pn(n, e.size[0] / 2, e.size[1] / 2, 1 / t.resolution, -1 / t.resolution, -t.rotation, -t.center[0], -t.center[1]), Vt(r, n);
	}
	forEachFeatureAtCoordinate(e, t, n, r, i, a, o, s) {
		let c, l = t.viewState;
		function u(e, t, n, r) {
			return i.call(a, t, e ? n : null, r);
		}
		let d = l.projection, f = fn(e.slice(), d), p = [[0, 0]];
		if (d.canWrapX() && r) {
			let e = d.getExtent(), t = Wn(e);
			p.push([-t, 0], [t, 0]);
		}
		let m = t.layerStatesArray, h = m.length, g = [], _ = [];
		for (let r = 0; r < p.length; r++) for (let i = h - 1; i >= 0; --i) {
			let a = m[i], d = a.layer;
			if (d.hasRenderer() && Qu(a, l) && o.call(s, d)) {
				let i = d.getRenderer(), o = d.getSource();
				if (i && o) {
					let s = o.getWrapX() ? f : e, l = u.bind(null, a.managed);
					_[0] = s[0] + p[r][0], _[1] = s[1] + p[r][1], c = i.forEachFeatureAtCoordinate(_, t, n, l, g);
				}
				if (c) return c;
			}
		}
		if (g.length === 0) return;
		let v = 1 / g.length;
		return g.forEach((e, t) => e.distanceSq += t * v), g.sort((e, t) => e.distanceSq - t.distanceSq), g.some((e) => c = e.callback(e.feature, e.layer, e.geometry)), c;
	}
	hasFeatureAtCoordinate(e, t, n, r, i, a) {
		return this.forEachFeatureAtCoordinate(e, t, n, r, Ht, this, i, a) !== void 0;
	}
	getMap() {
		return this.map_;
	}
	renderFrame(e) {
		K();
	}
	scheduleExpireIconCache(e) {
		Kf.canExpireCache() && e.postRenderFunctions.push(Sm);
	}
};
function Sm(e, t) {
	Kf.expire();
}
// node_modules/ol/renderer/Composite.js
var Cm = class extends xm {
	constructor(e) {
		super(e), this.fontChangeListenerKey_ = H(sp, Lt.PROPERTYCHANGE, e.redrawText, e), this.element_ = Gt ? En() : document.createElement("div");
		let t = this.element_.style;
		t.position = "absolute", t.width = "100%", t.height = "100%", t.zIndex = "0", this.element_.className = Zl + " ol-layers";
		let n = e.getViewport();
		n && n.insertBefore(this.element_, n.firstChild || null), this.children_ = [], this.renderedVisible_ = !0;
	}
	dispatchRenderEvent(e, t) {
		let n = this.getMap();
		if (n.hasListener(e)) {
			let r = new bm(e, void 0, t);
			n.dispatchEvent(r);
		}
	}
	disposeInternal() {
		Yt(this.fontChangeListenerKey_), this.element_.remove(), super.disposeInternal();
	}
	renderFrame(e) {
		if (!e) {
			this.renderedVisible_ &&= (this.element_.style.display = "none", !1);
			return;
		}
		this.calculateMatrices2D(e), this.dispatchRenderEvent(Xu.PRECOMPOSE, e);
		let t = e.layerStatesArray.sort((e, t) => e.zIndex - t.zIndex);
		t.some((e) => e.layer instanceof vm && e.layer.getDeclutter()) && (e.declutter = {});
		let n = e.viewState;
		this.children_.length = 0;
		let r = this.getMap().getTargetElement(), i;
		hn(r) && (i = r.getContext("2d"), i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, r.width, r.height));
		let a = [], o = i ? r : null;
		for (let r = 0, i = t.length; r < i; ++r) {
			let i = t[r];
			e.layerIndex = r;
			let s = i.layer, c = s.getSourceState();
			if (!Qu(i, n) || c != "ready" && c != "undefined") {
				s.unrender();
				continue;
			}
			let l = s.render(e, o);
			l && (l !== o && (this.children_.push(l), o = l), a.push(i));
		}
		if (this.declutter(e, a), _n(this.element_, this.children_), i) for (let e of this.children_) {
			let t = e.firstElementChild || e, n = e.style.backgroundColor;
			if (n && (!hn(t) || t.width > 0) && (i.fillStyle = n, i.fillRect(0, 0, i.canvas.width, i.canvas.height)), !hn(t) || t.width === 0) continue;
			i.save();
			let r = e.style.opacity || t.style.opacity;
			i.globalAlpha = r === "" ? 1 : Number(r);
			let a = t.style.transform;
			if (a) i.transform(...Et(a));
			else {
				let e = parseFloat(t.style.width) / t.width, n = parseFloat(t.style.height) / t.height;
				i.transform(e, 0, 0, n, 0, 0);
			}
			i.drawImage(t, 0, 0), i.restore();
		}
		this.dispatchRenderEvent(Xu.POSTCOMPOSE, e), this.renderedVisible_ ||= (this.element_.style.display = "", !0), this.scheduleExpireIconCache(e);
	}
	declutter(e, t) {
		if (e.declutter) {
			for (let n = t.length - 1; n >= 0; --n) {
				let r = t[n], i = r.layer;
				i.getDeclutter() && i.renderDeclutter(e, r);
			}
			t.forEach((t) => t.layer?.renderDeferred(e));
		}
	}
};
// node_modules/ol/Map.js
function wm(e) {
	e instanceof Zu ? e.setMapInternal(null) : e instanceof Yu && e.getLayers().forEach(wm);
}
function Tm(e, t) {
	if (e instanceof Zu) e.setMapInternal(t);
	else if (e instanceof Yu) {
		let n = e.getLayers().getArray();
		for (let e = 0, r = n.length; e < r; ++e) Tm(n[e], t);
	}
}
var Em = class extends Tt {
	constructor(e) {
		super(), e ||= {}, this.on, this.once, this.un;
		let t = Dm(e);
		this.renderComplete_ = !1, this.loaded_ = !0, this.boundHandleBrowserEvent_ = this.handleBrowserEvent.bind(this), this.ctrlKey_ = !1, this.boundHandleCtrlKey_ = this.handleCtrlKey_.bind(this), this.maxTilesLoading_ = e.maxTilesLoading === void 0 ? 16 : e.maxTilesLoading, this.pixelRatio_ = e.pixelRatio === void 0 ? Nn : e.pixelRatio, this.postRenderTimeoutHandle_, this.animationDelayKey_, this.animationDelay_ = this.animationDelay_.bind(this), this.coordinateToPixelTransform_ = Kt(), this.pixelToCoordinateTransform_ = Kt(), this.frameIndex_ = 0, this.frameState_ = null, this.previousExtent_ = null, this.viewPropertyListenerKey_ = null, this.viewChangeListenerKey_ = null, this.layerGroupPropertyListenerKeys_ = null, this.viewport_, this.overlayContainer_, this.overlayContainerStopEvent_, Gt || (this.viewport_ = document.createElement("div"), this.viewport_.className = "ol-viewport" + ("ontouchstart" in window ? " ol-touch" : ""), this.viewport_.style.position = "relative", this.viewport_.style.overflow = "hidden", this.viewport_.style.width = "100%", this.viewport_.style.height = "100%", this.overlayContainer_ = document.createElement("div"), this.overlayContainer_.style.position = "absolute", this.overlayContainer_.style.zIndex = "0", this.overlayContainer_.style.width = "100%", this.overlayContainer_.style.height = "100%", this.overlayContainer_.style.pointerEvents = "none", this.overlayContainer_.className = "ol-overlaycontainer", this.viewport_.appendChild(this.overlayContainer_), this.overlayContainerStopEvent_ = document.createElement("div"), this.overlayContainerStopEvent_.style.position = "absolute", this.overlayContainerStopEvent_.style.zIndex = "0", this.overlayContainerStopEvent_.style.width = "100%", this.overlayContainerStopEvent_.style.height = "100%", this.overlayContainerStopEvent_.style.pointerEvents = "none", this.overlayContainerStopEvent_.className = "ol-overlaycontainer-stopevent", this.viewport_.appendChild(this.overlayContainerStopEvent_)), this.mapBrowserEventHandler_ = null, this.moveTolerance_ = e.moveTolerance, this.keyboardEventTarget_ = t.keyboardEventTarget, this.targetChangeHandlerKeys_ = null, this.targetElement_ = null, Gt || (this.resizeObserver_ = new ResizeObserver(() => this.updateSize())), this.controls = t.controls || (Gt ? new Cc() : cu()), this.interactions = t.interactions || (Gt ? new Cc() : Wu({ onFocusOnly: !0 })), this.overlays_ = t.overlays, this.overlayIdIndex_ = {}, this.renderer_ = null, this.postRenderFunctions_ = [], this.tileQueue_ = new Nc(this.getTilePriority.bind(this), this.handleTileChange_.bind(this)), this.addChangeListener(Ac.LAYERGROUP, this.handleLayerGroupChanged_), this.addChangeListener(Ac.VIEW, this.handleViewChanged_), this.addChangeListener(Ac.SIZE, this.handleSizeChanged_), this.addChangeListener(Ac.TARGET, this.handleTargetChanged_), this.setProperties(t.values);
		let n = this;
		e.view && !(e.view instanceof Hl) && e.view.then(function(e) {
			n.setView(new Hl(e));
		}), this.controls.addEventListener(bc.ADD, ((e) => {
			e.element.setMap(this);
		})), this.controls.addEventListener(bc.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.interactions.addEventListener(bc.ADD, ((e) => {
			e.element.setMap(this);
		})), this.interactions.addEventListener(bc.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.overlays_.addEventListener(bc.ADD, ((e) => {
			this.addOverlayInternal_(e.element);
		})), this.overlays_.addEventListener(bc.REMOVE, ((e) => {
			let t = e.element.getId();
			t !== void 0 && delete this.overlayIdIndex_[t.toString()], e.element.setMap(null);
		})), this.controls.forEach((e) => {
			e.setMap(this);
		}), this.interactions.forEach((e) => {
			e.setMap(this);
		}), this.overlays_.forEach(this.addOverlayInternal_.bind(this));
	}
	addControl(e) {
		this.getControls().push(e);
	}
	addInteraction(e) {
		this.getInteractions().push(e);
	}
	addLayer(e) {
		this.getLayerGroup().getLayers().push(e);
	}
	handleLayerAdd_(e) {
		Tm(e.layer, this);
	}
	addOverlay(e) {
		this.getOverlays().push(e);
	}
	addOverlayInternal_(e) {
		let t = e.getId();
		t !== void 0 && (this.overlayIdIndex_[t.toString()] = e), e.setMap(this);
	}
	disposeInternal() {
		this.controls.clear(), this.interactions.clear(), this.overlays_.clear(), this.resizeObserver_?.disconnect(), this.setTarget(null), super.disposeInternal();
	}
	forEachFeatureAtPixel(e, t, n) {
		if (!this.frameState_ || !this.renderer_) return;
		let r = this.getCoordinateFromPixelInternal(e);
		n = n === void 0 ? {} : n;
		let i = n.hitTolerance === void 0 ? 0 : n.hitTolerance, a = n.layerFilter === void 0 ? Ht : n.layerFilter, o = n.checkWrapped !== !1;
		return this.renderer_.forEachFeatureAtCoordinate(r, this.frameState_, i, o, t, null, a, null);
	}
	getFeaturesAtPixel(e, t) {
		let n = [];
		return this.forEachFeatureAtPixel(e, function(e) {
			n.push(e);
		}, t), n;
	}
	getAllLayers() {
		let e = [];
		function t(n) {
			n.forEach(function(n) {
				n instanceof Yu ? t(n.getLayers()) : e.push(n);
			});
		}
		return t(this.getLayers()), e;
	}
	hasFeatureAtPixel(e, t) {
		if (!this.frameState_ || !this.renderer_) return !1;
		let n = this.getCoordinateFromPixelInternal(e);
		t = t === void 0 ? {} : t;
		let r = t.layerFilter === void 0 ? Ht : t.layerFilter, i = t.hitTolerance === void 0 ? 0 : t.hitTolerance, a = t.checkWrapped !== !1;
		return this.renderer_.hasFeatureAtCoordinate(n, this.frameState_, i, a, r, null);
	}
	getEventCoordinate(e) {
		return this.getCoordinateFromPixel(this.getEventPixel(e));
	}
	getEventCoordinateInternal(e) {
		return this.getCoordinateFromPixelInternal(this.getEventPixel(e));
	}
	getEventPixel(e) {
		let t = this.viewport_.getBoundingClientRect(), n = this.getSize(), r = t.width / n[0], i = t.height / n[1], a = "changedTouches" in e ? e.changedTouches[0] : e;
		return [(a.clientX - t.left) / r, (a.clientY - t.top) / i];
	}
	getTarget() {
		return this.get(Ac.TARGET);
	}
	getTargetElement() {
		return this.targetElement_;
	}
	getCoordinateFromPixel(e, t) {
		let n = Mt(this.getCoordinateFromPixelInternal(e), this.getView().getProjection());
		if (t?.wrapX && n) {
			let e = Xt() || this.getView().getProjection();
			fn(n, e);
		}
		return n;
	}
	getCoordinateFromPixelInternal(e) {
		let t = this.frameState_;
		return t ? wt(t.pixelToCoordinateTransform, e.slice()) : null;
	}
	getControls() {
		return this.controls;
	}
	getOverlays() {
		return this.overlays_;
	}
	getOverlayById(e) {
		let t = this.overlayIdIndex_[e.toString()];
		return t === void 0 ? null : t;
	}
	getInteractions() {
		return this.interactions;
	}
	getLayerGroup() {
		return this.get(Ac.LAYERGROUP);
	}
	setLayers(e) {
		let t = this.getLayerGroup();
		if (e instanceof Cc) {
			t.setLayers(e);
			return;
		}
		let n = t.getLayers();
		n.clear(), n.extend(e);
	}
	getLayers() {
		return this.getLayerGroup().getLayers();
	}
	updateRenderComplete_() {
		this.renderComplete_ = (this.hasListener(kc.LOADSTART) || this.hasListener(kc.LOADEND) || this.hasListener(Xu.RENDERCOMPLETE)) && !this.tileQueue_.getTilesLoading() && !this.tileQueue_.getCount() && !this.getLoadingOrNotReady();
	}
	getLoadingOrNotReady() {
		let e = this.getLayerGroup().getLayerStatesArray();
		for (let t = 0, n = e.length; t < n; ++t) {
			let n = e[t];
			if (!n.visible) continue;
			let r = n.layer.getRenderer();
			if (r && !r.ready) return !0;
			let i = n.layer.getSource();
			if (i && i.loading) return !0;
		}
		return !1;
	}
	getPixelFromCoordinate(e, t) {
		let n = this.getView().getProjection(), r = kt(e, n);
		return t?.wrapX && this.frameState_ && (r = nn(r.slice(), n, this.frameState_.viewState.center[0])), this.getPixelFromCoordinateInternal(r);
	}
	getPixelFromCoordinateInternal(e) {
		let t = this.frameState_;
		return t ? wt(t.coordinateToPixelTransform, e.slice(0, 2)) : null;
	}
	getPixelRatio() {
		return this.pixelRatio_;
	}
	setPixelRatio(e) {
		this.pixelRatio_ !== e && (this.pixelRatio_ = e, this.render());
	}
	getRenderer() {
		return this.renderer_;
	}
	getSize() {
		return this.get(Ac.SIZE);
	}
	getView() {
		return this.get(Ac.VIEW);
	}
	getViewport() {
		return this.viewport_;
	}
	getOverlayContainer() {
		return this.overlayContainer_;
	}
	getOverlayContainerStopEvent() {
		return this.overlayContainerStopEvent_;
	}
	getOwnerDocument() {
		let e = this.getTargetElement();
		return e ? e.ownerDocument : document;
	}
	getTilePriority(e, t, n, r) {
		return Pc(this.frameState_, e, t, n, r);
	}
	handleBrowserEvent(e, t) {
		t ||= e.type;
		let n = new Tc(t, this, e);
		this.handleMapBrowserEvent(n);
	}
	handleCtrlKey_(e) {
		let t = e;
		this.ctrlKey_ = t.key === "Control" ? t.type === U.KEYDOWN : t.ctrlKey;
	}
	handleMapBrowserEvent(e) {
		if (e.originalEvent.ctrlKey === !1 && (this.ctrlKey_ = !1), e.ctrlKey = this.ctrlKey_, !this.frameState_) return;
		let t = e.originalEvent, n = t.type;
		if (n === Dc.POINTERDOWN || n === U.WHEEL || n === U.KEYDOWN) {
			let e = this.getOwnerDocument(), n = this.viewport_.getRootNode ? this.viewport_.getRootNode() : e, r = t.target, i = n instanceof ShadowRoot ? n.host === r ? n.host.ownerDocument : n : n === e ? e.documentElement : n;
			if (this.overlayContainerStopEvent_.contains(r) || !i.contains(r)) return;
		}
		if (e.frameState = this.frameState_, this.dispatchEvent(e) !== !1) {
			let t = this.getInteractions().getArray().slice();
			for (let n = t.length - 1; n >= 0; n--) {
				let r = t[n];
				if (r.getMap() === this && r.getActive() && this.getTargetElement() && (!r.handleEvent(e) || e.propagationStopped)) break;
			}
		}
	}
	handlePostRender() {
		let e = this.frameState_, t = this.tileQueue_;
		if (!t.isEmpty()) {
			let n = this.maxTilesLoading_, r = n, i = e ? e.viewHints : void 0;
			if (i && (i[Fc.ANIMATING] || i[Fc.INTERACTING])) {
				let t = Date.now() - e.time > 8;
				n = t ? 0 : 8, r = t ? 0 : 2;
			}
			if (t.getTilesLoading() < n) {
				let e = t.getCount();
				t.reprioritize(), t.getCount() < e && this.updateRenderComplete_(), t.loadMoreTiles(n, r);
			}
		}
		e && this.renderer_ && !e.animate && (this.renderComplete_ ? (this.hasListener(Xu.RENDERCOMPLETE) && this.renderer_.dispatchRenderEvent(Xu.RENDERCOMPLETE, e), this.loaded_ === !1 && (this.loaded_ = !0, this.dispatchEvent(new wc(kc.LOADEND, this, e)))) : this.loaded_ === !0 && (this.loaded_ = !1, this.dispatchEvent(new wc(kc.LOADSTART, this, e))));
		let n = this.postRenderFunctions_;
		if (e) for (let t = 0, r = n.length; t < r; ++t) n[t](this, e);
		n.length = 0;
	}
	handleSizeChanged_() {
		this.getView() && !this.getView().getAnimating() && this.getView().resolveConstraints(0), this.render();
	}
	handleTargetChanged_() {
		if (this.mapBrowserEventHandler_) {
			let e = this.targetChangeHandlerKeys_;
			for (let t = 0, n = e.length; t < n; ++t) Yt(e[t]);
			this.targetChangeHandlerKeys_ = null;
			let t = this.getOwnerDocument();
			t.removeEventListener(U.KEYDOWN, this.boundHandleCtrlKey_, !0), t.removeEventListener(U.KEYUP, this.boundHandleCtrlKey_, !0), this.ctrlKey_ = !1, this.viewport_.removeEventListener(U.CONTEXTMENU, this.boundHandleBrowserEvent_), this.viewport_.removeEventListener(U.WHEEL, this.boundHandleBrowserEvent_), this.mapBrowserEventHandler_.dispose(), this.mapBrowserEventHandler_ = null, this.viewport_.remove();
		}
		if (this.targetElement_ && !hn(this.targetElement_)) {
			this.resizeObserver_?.unobserve(this.targetElement_);
			let e = this.targetElement_.getRootNode();
			e instanceof ShadowRoot && this.resizeObserver_.unobserve(e.host), this.setSize(void 0);
		}
		let e = this.getTarget(), t = typeof e == "string" ? document.getElementById(e) : e;
		if (this.targetElement_ = t, !t) this.renderer_ &&= (clearTimeout(this.postRenderTimeoutHandle_), this.postRenderTimeoutHandle_ = void 0, this.postRenderFunctions_.length = 0, this.renderer_.dispose(), null), this.animationDelayKey_ &&= (cancelAnimationFrame(this.animationDelayKey_), void 0);
		else {
			if (hn(t) || t.appendChild(this.viewport_), this.renderer_ ||= new Cm(this), !hn(t)) {
				this.mapBrowserEventHandler_ = new Oc(this, this.moveTolerance_);
				for (let e in Ec) this.mapBrowserEventHandler_.addEventListener(Ec[e], this.handleMapBrowserEvent.bind(this));
				this.viewport_.addEventListener(U.CONTEXTMENU, this.boundHandleBrowserEvent_, !1), this.viewport_.addEventListener(U.WHEEL, this.boundHandleBrowserEvent_, rn ? { passive: !1 } : !1);
				let e = this.getOwnerDocument();
				e.addEventListener(U.KEYDOWN, this.boundHandleCtrlKey_, !0), e.addEventListener(U.KEYUP, this.boundHandleCtrlKey_, !0);
				let n;
				if (this.keyboardEventTarget_) n = this.keyboardEventTarget_;
				else {
					let e = t.getRootNode();
					n = e instanceof ShadowRoot ? e.host : t;
				}
				if (this.targetChangeHandlerKeys_ = [H(n, U.KEYDOWN, this.handleBrowserEvent, this), H(n, U.KEYPRESS, this.handleBrowserEvent, this)], !hn(t)) {
					let e = t.getRootNode();
					e instanceof ShadowRoot && this.resizeObserver_.observe(e.host), this.resizeObserver_?.observe(t);
				}
			}
			this.updateSize();
		}
	}
	handleTileChange_() {
		this.render();
	}
	handleViewPropertyChanged_() {
		this.render();
	}
	handleViewChanged_() {
		this.viewPropertyListenerKey_ &&= (Yt(this.viewPropertyListenerKey_), null), this.viewChangeListenerKey_ &&= (Yt(this.viewChangeListenerKey_), null);
		let e = this.getView();
		e && (this.updateViewportSize_(this.getSize()), this.viewPropertyListenerKey_ = H(e, Lt.PROPERTYCHANGE, this.handleViewPropertyChanged_, this), this.viewChangeListenerKey_ = H(e, U.CHANGE, this.handleViewPropertyChanged_, this), e.resolveConstraints(0)), this.render();
	}
	handleLayerGroupChanged_() {
		this.layerGroupPropertyListenerKeys_ &&= (this.layerGroupPropertyListenerKeys_.forEach(Yt), null);
		let e = this.getLayerGroup();
		e && (this.handleLayerAdd_(new qu("addlayer", e)), this.layerGroupPropertyListenerKeys_ = [
			H(e, Lt.PROPERTYCHANGE, this.render, this),
			H(e, U.CHANGE, this.render, this),
			H(e, "addlayer", this.handleLayerAdd_, this),
			H(e, "removelayer", this.handleLayerRemove_, this)
		]), this.render();
	}
	isRendered() {
		return !!this.frameState_;
	}
	animationDelay_() {
		this.animationDelayKey_ = void 0, this.renderFrame_(Date.now());
	}
	renderSync() {
		this.animationDelayKey_ && cancelAnimationFrame(this.animationDelayKey_), this.animationDelay_();
	}
	redrawText() {
		if (!this.frameState_) return;
		let e = this.frameState_.layerStatesArray;
		for (let t = 0, n = e.length; t < n; ++t) {
			let n = e[t].layer;
			n.hasRenderer() && n.getRenderer().handleFontsChanged();
		}
	}
	render() {
		this.renderer_ && this.animationDelayKey_ === void 0 && (this.animationDelayKey_ = requestAnimationFrame(this.animationDelay_));
	}
	removeControl(e) {
		return this.getControls().remove(e);
	}
	removeInteraction(e) {
		return this.getInteractions().remove(e);
	}
	removeLayer(e) {
		return this.getLayerGroup().getLayers().remove(e);
	}
	handleLayerRemove_(e) {
		wm(e.layer);
	}
	removeOverlay(e) {
		return this.getOverlays().remove(e);
	}
	renderFrame_(e) {
		let t = this.getSize(), n = this.getView(), r = this.frameState_, i = null;
		if (t !== void 0 && wn(t) && n && n.isDef()) {
			let r = n.getHints(this.frameState_ ? this.frameState_.viewHints : void 0), a = n.getState();
			if (i = {
				animate: !1,
				coordinateToPixelTransform: this.coordinateToPixelTransform_,
				declutter: null,
				extent: Bn(a.center, a.resolution, a.rotation, t),
				index: this.frameIndex_++,
				layerIndex: 0,
				layerStatesArray: this.getLayerGroup().getLayerStatesArray(),
				pixelRatio: this.pixelRatio_,
				pixelToCoordinateTransform: this.pixelToCoordinateTransform_,
				postRenderFunctions: [],
				size: t,
				tileQueue: this.tileQueue_,
				time: e,
				usedTiles: {},
				viewState: a,
				viewHints: r,
				wantedTiles: {},
				mapId: Hn(this),
				renderTargets: {}
			}, a.nextCenter && a.nextResolution) {
				let e = isNaN(a.nextRotation) ? a.rotation : a.nextRotation;
				i.nextExtent = Bn(a.nextCenter, a.nextResolution, e, t);
			}
		}
		this.frameState_ = i, this.renderer_.renderFrame(i), i && (i.animate && this.render(), Array.prototype.push.apply(this.postRenderFunctions_, i.postRenderFunctions), r && (this.previousExtent_ && (Vn(this.previousExtent_) || Xn(i.extent, this.previousExtent_)) || (this.dispatchEvent(new wc(kc.MOVESTART, this, r)), this.previousExtent_ = Yn(this.previousExtent_))), this.previousExtent_ && !i.viewHints[Fc.ANIMATING] && !i.viewHints[Fc.INTERACTING] && !Xn(i.extent, this.previousExtent_) && (this.dispatchEvent(new wc(kc.MOVEEND, this, i)), Zn(i.extent, this.previousExtent_))), this.dispatchEvent(new wc(kc.POSTRENDER, this, i)), this.updateRenderComplete_(), this.postRenderTimeoutHandle_ ||= setTimeout(() => {
			this.postRenderTimeoutHandle_ = void 0, this.handlePostRender();
		}, 0);
	}
	setLayerGroup(e) {
		let t = this.getLayerGroup();
		t && this.handleLayerRemove_(new qu("removelayer", t)), this.set(Ac.LAYERGROUP, e);
	}
	setSize(e) {
		this.set(Ac.SIZE, e);
	}
	setTarget(e) {
		this.set(Ac.TARGET, e);
	}
	setView(e) {
		if (!e || e instanceof Hl) {
			this.set(Ac.VIEW, e);
			return;
		}
		this.set(Ac.VIEW, new Hl());
		let t = this;
		e.then(function(e) {
			t.setView(new Hl(e));
		});
	}
	updateSize() {
		let e = this.getTargetElement(), t;
		if (e) {
			let n, r;
			if (hn(e)) {
				let t = e.getContext("2d").getTransform();
				n = e.width / t.a, r = e.height / t.d;
			} else {
				let t = getComputedStyle(e);
				n = e.offsetWidth - parseFloat(t.borderLeftWidth) - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight) - parseFloat(t.borderRightWidth), r = e.offsetHeight - parseFloat(t.borderTopWidth) - parseFloat(t.paddingTop) - parseFloat(t.paddingBottom) - parseFloat(t.borderBottomWidth);
			}
			!isNaN(n) && !isNaN(r) && (t = [Math.max(0, n), Math.max(0, r)], !wn(t) && (e.offsetWidth || e.offsetHeight || e.getClientRects().length) && Ft("No map visible because the map container's width or height are 0."));
		}
		let n = this.getSize();
		!t || n && At(t, n) || (this.updateViewportSize_(t), this.setSize(t));
	}
	updateViewportSize_(e) {
		let t = this.getView();
		t && t.setViewportSize(e);
	}
};
function Dm(e) {
	let t = null;
	e.keyboardEventTarget !== void 0 && (t = typeof e.keyboardEventTarget == "string" ? document.getElementById(e.keyboardEventTarget) : e.keyboardEventTarget);
	let n = {}, r = e.layers && typeof e.layers.getLayers == "function" ? e.layers : new Yu({ layers: e.layers });
	n[Ac.LAYERGROUP] = r, n[Ac.TARGET] = e.target, n[Ac.VIEW] = e.view instanceof Hl ? e.view : new Hl();
	let i;
	e.controls !== void 0 && (Array.isArray(e.controls) ? i = new Cc(e.controls.slice()) : (ln(typeof e.controls.getArray == "function", "Expected `controls` to be an array or an `ol/Collection.js`"), i = e.controls));
	let a;
	e.interactions !== void 0 && (Array.isArray(e.interactions) ? a = new Cc(e.interactions.slice()) : (ln(typeof e.interactions.getArray == "function", "Expected `interactions` to be an array or an `ol/Collection.js`"), a = e.interactions));
	let o;
	return e.overlays === void 0 ? o = new Cc() : Array.isArray(e.overlays) ? o = new Cc(e.overlays.slice()) : (ln(typeof e.overlays.getArray == "function", "Expected `overlays` to be an array or an `ol/Collection.js`"), o = e.overlays), {
		controls: i,
		interactions: a,
		keyboardEventTarget: t,
		overlays: o,
		values: n
	};
}
// node_modules/ol/Overlay.js
var Om = {
	ELEMENT: "element",
	MAP: "map",
	OFFSET: "offset",
	POSITION: "position",
	POSITIONING: "positioning"
}, km = class extends Tt {
	constructor(e) {
		super(), this.on, this.once, this.un, this.options = e, this.id = e.id, this.insertFirst = e.insertFirst === void 0 || e.insertFirst, this.stopEvent = e.stopEvent === void 0 || e.stopEvent, this.element = document.createElement("div"), this.element.className = e.className === void 0 ? "ol-overlay-container " + Xl : e.className, this.element.style.position = "absolute", this.element.style.pointerEvents = "auto", this.autoPan = e.autoPan === !0 ? {} : e.autoPan || void 0, this.rendered = {
			transform_: "",
			visible: !0
		}, this.mapPostrenderListenerKey = null, this.addChangeListener(Om.ELEMENT, this.handleElementChanged), this.addChangeListener(Om.MAP, this.handleMapChanged), this.addChangeListener(Om.OFFSET, this.handleOffsetChanged), this.addChangeListener(Om.POSITION, this.handlePositionChanged), this.addChangeListener(Om.POSITIONING, this.handlePositioningChanged), e.element !== void 0 && this.setElement(e.element), this.setOffset(e.offset === void 0 ? [0, 0] : e.offset), this.setPositioning(e.positioning || "top-left"), e.position !== void 0 && this.setPosition(e.position);
	}
	getElement() {
		return this.get(Om.ELEMENT);
	}
	getId() {
		return this.id;
	}
	getMap() {
		return this.get(Om.MAP) || null;
	}
	getOffset() {
		return this.get(Om.OFFSET);
	}
	getPosition() {
		return this.get(Om.POSITION);
	}
	getPositioning() {
		return this.get(Om.POSITIONING);
	}
	handleElementChanged() {
		xn(this.element);
		let e = this.getElement();
		e && this.element.appendChild(e);
	}
	handleMapChanged() {
		this.mapPostrenderListenerKey &&= (this.element?.remove(), Yt(this.mapPostrenderListenerKey), null);
		let e = this.getMap();
		if (e) {
			this.mapPostrenderListenerKey = H(e, kc.POSTRENDER, this.render, this), this.updatePixelPosition();
			let t = this.stopEvent ? e.getOverlayContainerStopEvent() : e.getOverlayContainer();
			t && (this.insertFirst ? t.insertBefore(this.element, t.childNodes[0] || null) : t.appendChild(this.element)), this.performAutoPan();
		}
	}
	render() {
		this.updatePixelPosition();
	}
	handleOffsetChanged() {
		this.updatePixelPosition();
	}
	handlePositionChanged() {
		this.updatePixelPosition(), this.performAutoPan();
	}
	handlePositioningChanged() {
		this.updatePixelPosition();
	}
	setElement(e) {
		this.set(Om.ELEMENT, e);
	}
	setMap(e) {
		this.set(Om.MAP, e);
	}
	setOffset(e) {
		this.set(Om.OFFSET, e);
	}
	setPosition(e) {
		this.set(Om.POSITION, e);
	}
	performAutoPan() {
		this.autoPan && this.panIntoView(this.autoPan);
	}
	panIntoView(e) {
		let t = this.getMap();
		if (!t || !t.getTargetElement() || !this.get(Om.POSITION)) return;
		let n = t.getSize(), r = this.getElement();
		if (!n || !r) return;
		let i = t.getTargetElement();
		if (!i) return;
		let a = this.getRect(i, n), o = this.getRect(r, [on(r), An(r)]);
		e ||= {};
		let s = e.margin === void 0 ? 20 : e.margin;
		if (!er(a, o)) {
			let n = o[0] - a[0], r = a[2] - o[2], i = o[1] - a[1], c = a[3] - o[3], l = [0, 0];
			if (n < 0 ? l[0] = n - s : r < 0 && (l[0] = Math.abs(r) + s), i < 0 ? l[1] = i - s : c < 0 && (l[1] = Math.abs(c) + s), l[0] !== 0 || l[1] !== 0) {
				let n = t.getView().getCenterInternal(), r = t.getPixelFromCoordinateInternal(n);
				if (!r) return;
				let i = [r[0] + l[0], r[1] + l[1]], a = e.animation || {};
				t.getView().animateInternal({
					center: t.getCoordinateFromPixelInternal(i),
					duration: a.duration,
					easing: a.easing
				});
			}
		}
	}
	getRect(e, t) {
		let n = e.getBoundingClientRect(), r = n.left + window.pageXOffset, i = n.top + window.pageYOffset;
		return [
			r,
			i,
			r + t[0],
			i + t[1]
		];
	}
	setPositioning(e) {
		this.set(Om.POSITIONING, e);
	}
	setVisible(e) {
		this.rendered.visible !== e && (this.element.style.display = e ? "" : "none", this.rendered.visible = e);
	}
	updatePixelPosition() {
		let e = this.getMap(), t = this.getPosition();
		if (!e || !e.isRendered() || !t) {
			this.setVisible(!1);
			return;
		}
		let n = e.getPixelFromCoordinate(t, { wrapX: !0 }), r = e.getSize();
		this.updateRenderedPosition(n, r);
	}
	updateRenderedPosition(e, t) {
		let n = this.element.style, r = this.getOffset(), i = this.getPositioning();
		this.setVisible(!0);
		let a = `${e[0] + r[0]}px`, o = `${e[1] + r[1]}px`, s = "0%", c = "0%";
		i == "bottom-right" || i == "center-right" || i == "top-right" ? s = "-100%" : (i == "bottom-center" || i == "center-center" || i == "top-center") && (s = "-50%"), i == "bottom-left" || i == "bottom-center" || i == "bottom-right" ? c = "-100%" : (i == "center-left" || i == "center-center" || i == "center-right") && (c = "-50%");
		let l = `translate(${s}, ${c}) translate(${a}, ${o})`;
		this.rendered.transform_ != l && (this.rendered.transform_ = l, n.transform = l);
	}
	getOptions() {
		return this.options;
	}
}, Am = new It({
	code: "trpg-scene",
	units: "pixels"
}), jm = (e) => [e.x, -e.y], Mm = (e) => ({
	x: e[0],
	y: -e[1]
}), Nm = (e) => [
	e.minX,
	-e.maxY,
	e.maxX,
	-e.minY
], Pm = 250, Fm = (e) => new Hl({
	projection: Am,
	center: e.center ?? [0, 0],
	resolution: e.resolution ?? 1,
	enableRotation: !1,
	constrainResolution: !1,
	smoothResolutionConstraint: !1,
	minResolution: 2 ** -(e.max ?? 20),
	maxResolution: 2 ** -(e.min ?? -20),
	...e.within ? {
		extent: Nm(e.within),
		constrainOnlyCenter: !0,
		smoothExtentConstraint: !0
	} : {}
});
function Im(e, t) {
	e.tabIndex = 0;
	let n = new Em({
		target: e,
		keyboardEventTarget: e,
		controls: [],
		view: Fm({}),
		moveTolerance: 3,
		interactions: Wu({
			altShiftDragRotate: !1,
			pinchRotate: !1,
			doubleClickZoom: !1,
			mouseWheelZoom: !1,
			shiftDragZoom: !1,
			dragPan: !1,
			keyboard: !1
		})
	}), r = new Ou({ kinetic: new yc(-.005, .05, 100) });
	n.addInteraction(r), n.addInteraction(new Iu({ condition: (e) => t() && bu(e) && !Zm() })), n.addInteraction(new Lu({ condition: (e) => t() && !e.originalEvent.ctrlKey && !e.originalEvent.metaKey }));
	let i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = -20, s = 20, c = -20, l = null, u = {
		min: -20,
		max: 20
	}, d = () => n.getView(), f = () => {
		let t = n.getSize();
		return t ? {
			w: t[0],
			h: t[1]
		} : {
			w: e.clientWidth,
			h: e.clientHeight
		};
	}, p = () => -Math.log2(d().getResolution() ?? 1), m = () => Mm(d().getCenter() ?? [0, 0]), h = () => {
		let { w: e, h: t } = f(), n = 2 ** p(), r = m();
		return {
			k: n,
			ox: e / 2 - r.x * n,
			oy: t / 2 - r.y * n,
			w: e,
			h: t
		};
	}, g = (e) => Math.min(s, Math.max(o, e)), _ = (e) => {
		let t = h();
		return {
			x: t.ox + e.x * t.k,
			y: t.oy + e.y * t.k
		};
	}, v = (e) => {
		let t = h();
		return {
			x: (e.x - t.ox) / t.k,
			y: (e.y - t.oy) / t.k
		};
	}, y = (t) => {
		let n = e.getBoundingClientRect();
		return {
			x: t.clientX - n.left,
			y: t.clientY - n.top
		};
	}, b = "", x = "";
	n.on("postrender", () => {
		let e = d().getCenter(), t = n.getSize(), r = `${e}|${d().getResolution()}|${t}`;
		if (r !== b) {
			b = r;
			for (let e of i) e();
		}
		if (r !== x && !d().getAnimating() && !d().getInteracting()) {
			x = r;
			for (let e of a) e();
		}
	});
	function S(e, t = !0) {
		let n = d(), r = {
			...e.center ? { center: jm(e.center) } : {},
			...e.zoom === void 0 ? {} : { resolution: 2 ** -g(e.zoom) },
			...e.anchor ? { anchor: jm(e.anchor) } : {}
		};
		n.cancelAnimations(), t ? n.animate({
			...r,
			duration: Pm
		}) : (r.resolution && e.anchor ? n.adjustResolution(r.resolution / n.getResolution(), jm(e.anchor)) : r.resolution && n.setResolution(r.resolution), r.center && n.setCenter(r.center));
	}
	let C = (e, t) => {
		let { w: n, h: r } = f();
		return Math.log2(Math.min(Math.max(1, n - t * 2) / Math.max(1e-9, e.maxX - e.minX), Math.max(1, r - t * 2) / Math.max(1e-9, e.maxY - e.minY)));
	}, w = (e, t, n = !0) => S({
		center: {
			x: (e.minX + e.maxX) / 2,
			y: (e.minY + e.maxY) / 2
		},
		zoom: C(e, t)
	}, n);
	function T(e, t) {
		l = e, u = t, o = t.min, s = Math.max(t.max, c);
		let r = e.maxX - e.minX, i = e.maxY - e.minY;
		n.setView(Fm({
			center: d().getCenter() ?? [0, 0],
			resolution: 2 ** -g(p()),
			min: o,
			max: s,
			within: {
				minX: e.minX - r,
				minY: e.minY - i,
				maxX: e.maxX + r,
				maxY: e.maxY + i
			}
		}));
	}
	function E(e) {
		e !== c && (c = e, l && s !== Math.max(u.max, c) && T(l, u));
	}
	let D = /* @__PURE__ */ new Set(), O = /* @__PURE__ */ new Set(), ee = null;
	n.on("click", (e) => {
		let t = e, [n, r] = t.pixel, i = Date.now(), a = t.originalEvent.pointerType === "touch" ? 20 : 6, o = !!ee && i - ee.t < 450 && Math.hypot(ee.x - n, ee.y - r) < a;
		ee = o ? null : {
			x: n,
			y: r,
			t: i
		};
		for (let e of D) if (e(t, o) === !0) return;
		if (o) for (let e of O) e(t);
	});
	let te = 0, k = null, ne = 0, re, A = /* @__PURE__ */ new Set(), j = (e) => {
		e.preventDefault();
		for (let e of A) e();
		te += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1), k = y(e), re ? clearTimeout(re) : d().beginInteraction(), re = setTimeout(() => {
			re = void 0, d().getInteracting() && d().endInteraction(0);
		}, 120), ne ||= requestAnimationFrame(() => {
			ne = 0;
			let e = p() - te * .0015 / Math.LN2;
			te = 0, k && S({
				zoom: e,
				anchor: v(k)
			}, !1);
		});
	};
	e.addEventListener("wheel", j, { passive: !1 });
	let ie = (e) => (t) => (e.add(t), () => {
		e.delete(t);
	});
	return {
		map: n,
		host: e,
		size: f,
		zoom: p,
		center: m,
		screen: h,
		toScreen: _,
		fromScreen: v,
		rel: y,
		clamp: g,
		moveTo: S,
		fit: w,
		zoomFor: C,
		limit: T,
		reach: E,
		minZoom: () => o,
		maxZoom: () => s,
		onMove: ie(i),
		onRest: ie(a),
		onWheel: ie(A),
		onClick: ie(D),
		onDouble: ie(O),
		pointOf: (e) => Mm(e.coordinate),
		panning: (e) => {
			r.setActive(e);
		},
		destroy: () => {
			cancelAnimationFrame(ne), clearTimeout(re), D.clear(), O.clear(), e.removeEventListener("wheel", j), i.clear(), a.clear(), n.setTarget(void 0), n.dispose();
		}
	};
}
function Lm(e, t, n) {
	let r = e;
	return e instanceof HTMLCanvasElement && (r = document.createElement("div"), r.className = "mn-paint", r.style.cssText = "inset:0;pointer-events:none", e.style.position = "absolute", r.append(e)), r.style.position = "absolute", new Zu({
		zIndex: t,
		render: (e) => {
			let [t, i] = e.size, a = 1 / e.viewState.resolution, [o, s] = e.viewState.center;
			return n({
				k: a,
				ox: t / 2 - o * a,
				oy: i / 2 + s * a,
				w: t,
				h: i
			}), r;
		}
	});
}
function Rm(e, t, n) {
	let r = document.createElement("canvas"), i = r.getContext("2d");
	return r.className = e, r.style.cssText = "left:0;top:0;pointer-events:none", Lm(r, t, (e) => {
		let t = window.devicePixelRatio || 1, a = Math.round(e.w * t), o = Math.round(e.h * t);
		(r.width !== a || r.height !== o) && (r.width = a, r.height = o), r.style.width = `${e.w}px`, r.style.height = `${e.h}px`, i.save();
		try {
			i.setTransform(t, 0, 0, t, 0, 0), i.clearRect(0, 0, e.w, e.h), n(i, e);
		} finally {
			i.restore();
		}
	});
}
var zm = {
	base: 0,
	tiles: 100,
	objects: 150,
	light: 160,
	head: 170,
	marks: 180,
	grid: 200,
	features: 300,
	ring: 400,
	select: 410,
	pulse: 420,
	labels: 430,
	tools: 440,
	handles: 450
};
function Bm(e, t, n, r) {
	let i = new km({
		element: t,
		position: jm(n),
		offset: r,
		stopEvent: !0
	});
	return e.map.addOverlay(i), {
		move: (e) => i.setPosition(jm(e)),
		remove: () => {
			e.map.removeOverlay(i);
		}
	};
}
function Vm(e, t, n) {
	t.style.touchAction = "none", t.addEventListener("pointerdown", (t) => {
		if (t.button > 0) return;
		let r = e.rel(t), i = e.toScreen(n.where()), a = n.enabled(), o = !1, s = (t) => {
			let n = e.rel(t);
			return e.fromScreen({
				x: i.x + n.x - r.x,
				y: i.y + n.y - r.y
			});
		}, c = (i) => {
			if (i.pointerId !== t.pointerId) return;
			let c = e.rel(i);
			if (!o) {
				if (!a || Math.hypot(c.x - r.x, c.y - r.y) < 3) return;
				o = !0, n.start?.();
			}
			n.move(s(i), i);
		}, l = (e) => {
			if (e.pointerId === t.pointerId) {
				for (let [e, t] of [
					["pointermove", c],
					["pointerup", l],
					["pointercancel", l]
				]) window.removeEventListener(e, t);
				o ? n.end(s(e), e, e.type === "pointercancel") : e.type === "pointerup" && n.tap();
			}
		};
		for (let [e, t] of [
			["pointermove", c],
			["pointerup", l],
			["pointercancel", l]
		]) window.addEventListener(e, t);
	});
}
// src/ui/map-next/token/placing.ts
var Hm = L(null), Um = L(null);
function Wm(e, t, n) {
	if (e.button > 0) return;
	let r = Um.value, i = c(), a = Ge(), o = Ey(), s = {
		x: e.clientX,
		y: e.clientY
	}, l = !1, u = null, d = null, f = (e) => {
		if (!r) return !1;
		let t = r.host.getBoundingClientRect();
		return e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom;
	}, p = () => {
		u?.remove(), u = null, d = null;
	};
	function m(e) {
		let n = i.current;
		if (!r || !n || !f(e)) {
			p();
			return;
		}
		let s = r.fromScreen(r.rel(e)), c = {
			width: t.size,
			height: t.size
		}, l = ae({
			x: 0,
			y: 0,
			...c
		}, x(n)), m = a.placeAt(n._id, s, c, o.snapFor(e.altKey)), h = _(n), g = {
			x: m.x - h.x,
			y: m.y - h.y
		}, v = 2 ** r.zoom();
		u || (d = document.createElement("div"), d.className = "mn-tok-ghost", d.dataset.testid = "map-token-ghost", d.textContent = [...t.label][0] ?? "", u = Bm(r, d, g, [0, 0]), (d.parentElement ?? d).style.pointerEvents = "none"), d.style.width = `${l.width * v}px`, d.style.height = `${l.height * v}px`, u.move(g);
	}
	let h = (t) => {
		t.pointerId === e.pointerId && (!l && (e.pointerType === "touch" || Math.hypot(t.clientX - s.x, t.clientY - s.y) < 6) || (l = !0, t.preventDefault(), m(t)));
	}, g = (i) => {
		if (!(i && i.pointerId !== e.pointerId)) {
			if (window.removeEventListener("pointermove", h), window.removeEventListener("pointerup", g), window.removeEventListener("pointercancel", g), window.removeEventListener("keydown", v, !0), p(), l) {
				let e = (e) => {
					e.stopPropagation(), e.preventDefault();
				};
				window.addEventListener("click", e, {
					capture: !0,
					once: !0
				}), setTimeout(() => window.removeEventListener("click", e, !0), 0);
			}
			i && i.type === "pointerup" && (l ? r && f(i) && t.run(r.fromScreen(r.rel(i)), o.snapFor(i.altKey)) : Math.hypot(i.clientX - s.x, i.clientY - s.y) < 6 && n());
		}
	}, v = (e) => {
		e.key === "Escape" && (e.stopPropagation(), e.preventDefault(), g());
	};
	window.addEventListener("pointermove", h), window.addEventListener("pointerup", g), window.addEventListener("pointercancel", g), window.addEventListener("keydown", v, !0);
}
// src/ui/map-next/token/ruler.ts
var Gm = L([]), Km = L(!1), qm = L(!1), Jm = L(null);
function Ym(e, t) {
	let n = Os(e.units), r = n ? "尺" : e.units, i = [];
	e.distance !== null && i.push(e.mode && n ? `${e.mode.id === t ? "" : `${e.mode.label} `}${e.distance}/${e.mode.feet} ${r}` : `${e.distance} ${r}`), e.band === "dash" && i.push("需疾走"), e.band === "over" && i.push("超步速"), e.cost && e.cost.extra > 0 && i.push("含困难地形");
	let a = e.path.at(-1)?.up ?? 0;
	return a && i.push(`${a > 0 ? "升" : "降"} ${Math.abs(a)}`), {
		path: e.path,
		want: e.want,
		band: e.band,
		blocked: !!e.by,
		label: i.join(" · ")
	};
}
function Xm(e, t, n) {
	let r = !1, i = (r) => {
		r.code === "Space" ? (r.preventDefault(), r.stopPropagation(), r.repeat || e()) : r.key === "Backspace" ? (r.preventDefault(), r.stopPropagation(), t()) : !n || r.code !== "KeyE" && r.code !== "KeyQ" || r.ctrlKey || r.metaKey || (r.preventDefault(), r.stopPropagation(), n(r.code === "KeyE" ? 1 : -1, r.shiftKey));
	}, a = (t) => {
		let n = !!(t.buttons & 2);
		n && !r && e(), r = n;
	}, o = (e) => {
		e.preventDefault(), e.stopPropagation();
	};
	return window.addEventListener("keydown", i, !0), window.addEventListener("pointermove", a, !0), window.addEventListener("contextmenu", o, !0), Km.value = !0, () => {
		window.removeEventListener("keydown", i, !0), window.removeEventListener("pointermove", a, !0), setTimeout(() => {
			window.removeEventListener("contextmenu", o, !0), Km.value = !1;
		}, 50);
	};
}
// src/ui/map-next/token/keyboard-walk.ts
function Zm() {
	let e = c(), t = Ge();
	if (e.readOnly || !e.current || e.local?.ui.tool || Hm.value || Jm.value) return null;
	let n = (n) => n.filter((n) => t.spot(e.current._id, n)?.token.locked !== !0);
	if (t.multi.length >= 2) {
		let e = n([...t.multi]);
		return e.length ? {
			kind: "tokens",
			ids: e
		} : null;
	}
	if (t.selected) {
		let e = n([t.selected.id]);
		return e.length ? {
			kind: "tokens",
			ids: e
		} : null;
	}
	return e.selected?.kind === "party" && vc().style === "tactical" ? {
		kind: "party",
		who: e.focused.who
	} : null;
}
var Qm = {
	KeyW: [0, -1],
	ArrowUp: [0, -1],
	KeyS: [0, 1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	ArrowLeft: [-1, 0],
	KeyD: [1, 0],
	ArrowRight: [1, 0]
};
function $m(e, t, [n, r]) {
	let i = e ? fe(e) : 50;
	if (!e || !he(e)) return {
		x: t.x + n * i,
		y: t.y + r * i
	};
	let o = e.type === 2 || e.type === 3, s = a(e, t), c = i * Math.sqrt(3) / 2;
	return o && r ? {
		x: t.x + (s.i % 2 ? -1 : 1) * i / 2,
		y: t.y + r * c
	} : !o && n ? {
		x: t.x + n * c,
		y: t.y + (s.j % 2 ? -1 : 1) * i / 2
	} : {
		x: t.x + n * i,
		y: t.y + r * i
	};
}
function eh(e) {
	let t = Um.value;
	if (!t) return;
	let n = t.toScreen(e), { w: r, h: i } = t.size();
	(n.x < r * .15 || n.x > r * .85 || n.y < i * .15 || n.y > i * .85) && c().focusOn(e);
}
var th;
async function nh(e, t) {
	let n = c(), r = vc(), i = Ge();
	if (!await r.rise(e, t)) return;
	let a = i.spot(n.current._id, e[0])?.token;
	if (!a) return;
	let o = i.centreOf(n.current._id, a), s = r.aboveOf(a), l = n.gridOn?.units === "ft" || !n.gridOn ? "尺" : n.gridOn.units, u = s ? `${s > 0 ? "升到" : "降到"} ${Math.abs(s)} ${l}` : "回到地面";
	Gm.value = [{
		path: [o],
		want: o,
		band: null,
		blocked: !1,
		label: u
	}], clearTimeout(th), th = setTimeout(() => {
		Gm.value = [];
	}, 1400);
}
var rh = Promise.resolve(), ih = 0;
function ah(e) {
	if ((e.code === "KeyE" || e.code === "KeyQ") && !e.ctrlKey && !e.metaKey && !e.altKey) {
		let t = Zm();
		if (t?.kind !== "tokens") return !1;
		let n = (e.shiftKey ? 1 : vc().heightStep) * (e.code === "KeyE" ? 1 : -1);
		return rh = rh.then(() => nh(t.ids, n)), !0;
	}
	let t = Qm[e.code];
	if (!t || e.ctrlKey || e.metaKey || !Zm()) return !1;
	if (ih > 1) return !0;
	ih++;
	let n = e.altKey;
	return rh = rh.then(async () => {
		let e = c(), r = vc(), i = Ge(), a = Zm(), o = e.gridOn;
		if (!a) return;
		let s = {
			tactical: r.style === "tactical" && !n,
			snap: !!o,
			route: !1
		};
		if (a.kind === "party") {
			let e = i.stateOfTeam(a.who).marker?.point;
			if (e) {
				await r.moveTeam(a.who, [$m(o, e, t)], s);
				let n = i.stateOfTeam(a.who).marker?.point;
				n && eh(n);
			}
			return;
		}
		let l = a.ids.flatMap((n) => {
			let r = i.spot(e.current._id, n)?.token;
			return r ? [{
				id: n,
				points: [$m(o, i.centreOf(e.current._id, r), t)]
			}] : [];
		}), u = await r.moveTokens(l, s);
		u?.actors[0] && eh(u.actors[0].to.at);
	}).finally(() => {
		ih--;
	}), !0;
}
// src/ui/map-next/LossList.vue?vue&type=script&setup=true&lang.ts
var oh = {
	class: "mn-loss",
	"data-testid": "loss-list"
}, sh = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, ch = {
	key: 1,
	class: "trpg-field__hint",
	role: "status"
}, lh = {
	key: 3,
	class: "trpg-field__hint mn-loss__names",
	"data-testid": "loss-note-names"
}, uh = /* @__PURE__ */ _t({
	__name: "LossList",
	props: /*@__PURE__*/ se({
		what: {},
		loss: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ se(["ready"], ["update:modelValue"]),
	setup(e, { emit: t }) {
		let n = e, r = oe(e, "modelValue"), i = t, a = c(), o = P(null), s = z(() => n.loss ?? o.value), l = P(""), u = 0;
		E(() => JSON.stringify(n.what), async () => {
			let e = ++u;
			if (o.value = null, l.value = "", n.loss) i("ready", !0);
			else {
				i("ready", !1);
				try {
					let t = await a.deletionLoss(n.what);
					e === u && (o.value = t, i("ready", !0));
				} catch (t) {
					e === u && (l.value = t instanceof Error ? t.message : String(t), i("ready", !0));
				}
			}
		}, { immediate: !0 });
		let d = z(() => "table" in n.what), f = z(() => !("refs" in n.what) && !d.value), p = z(() => s.value?.notes.filter((e) => !e.elsewhere) ?? []), m = (e) => e.map((e) => `《${e.name || "没有名字的笔记"}》`).join(""), h = (e) => e.toLocaleString("en-US"), g = z(() => {
			let e = s.value;
			if (!e) return [];
			let t = [];
			return f.value && e.places && !("file" in n.what && n.what.all) && t.push(`图上的 ${h(e.places)} 个地点一起删掉。`), f.value && e.tables.length && t.push(`跟这张图一起导入的表一起删掉：${e.tables.map((e) => e.name).join("、")}。`), d.value && e.tables.length > 1 && t.push(`这几张表在同一份文件里，一起删掉：${e.tables.map((e) => e.name).join("、")}。`), e.extras && t.push("包内其余资料（角色、物品等原样存着的记录）一起删掉。"), e.rels && t.push(`${h(e.rels)} 条关联自动断开。`), e.tableNotes.length && t.push(d.value ? `有 ${e.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${m(e.tableNotes)}里放着这些表，只去掉那一块，字不动。`), t;
		});
		return (e, t) => (je(), ct("div", oh, [
			l.value ? (je(), ct("p", sh, [_e(Be, {
				name: "warning",
				size: 14
			}), Te("数不出会影响什么：" + pt(l.value), 1)])) : s.value ? Ie("", !0) : (je(), ct("p", ch, "正在数会影响什么…")),
			(je(!0), ct(pe, null, ut(g.value, (e) => (je(), ct("p", {
				key: e,
				class: "mn-remove__keep"
			}, pt(e), 1))), 128)),
			p.value.length ? (je(), F(at, {
				key: 2,
				modelValue: r.value,
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "mn-form__check",
				"data-testid": "loss-notes"
			}, {
				default: w(() => [Te("上面的 " + pt(p.value.length) + " 篇笔记也删掉", 1)]),
				_: 1
			}, 8, ["modelValue"])) : Ie("", !0),
			p.value.length && f.value ? (je(), ct("p", lh, "挂在要删的东西上的：" + pt(m(p.value)), 1)) : Ie("", !0)
		]));
	}
}), dh = {
	key: 0,
	class: "trpg-field__err mn-form__fail",
	role: "alert",
	"data-testid": "confirm-failure"
}, fh = {
	key: 1,
	"data-testid": "loss-also"
}, ph = { class: "mn-form__actions" }, mh = ["disabled"], hh = /* @__PURE__ */ _t({
	__name: "LossConfirm",
	props: {
		what: {},
		yes: {},
		run: { type: Function },
		also: {}
	},
	setup(e) {
		let t = e, n = y(), r = P(""), i = P(!1), a = P(!1), o = P(!1);
		async function s() {
			if (!i.value && a.value) {
				i.value = !0, r.value = "";
				try {
					await t.run(o.value), n.done();
				} catch (e) {
					r.value = e instanceof Error ? e.message : String(e);
				} finally {
					i.value = !1;
				}
			}
		}
		return (t, c) => (je(), ct("form", {
			class: "mn-form",
			"data-testid": "loss-confirm",
			novalidate: "",
			onSubmit: de(s, ["prevent"])
		}, [
			r.value ? (je(), ct("p", dh, [_e(Be, {
				name: "warning",
				size: 14
			}), Te("没有成功：" + pt(r.value), 1)])) : Ie("", !0),
			e.also ? (je(), ct("p", fh, pt(e.also), 1)) : Ie("", !0),
			_e(uh, {
				modelValue: o.value,
				"onUpdate:modelValue": c[0] ||= (e) => o.value = e,
				what: e.what,
				onReady: c[1] ||= (e) => a.value = e
			}, null, 8, ["modelValue", "what"]),
			c[3] ||= rt("p", { class: "trpg-field__hint" }, "删完可以撤销。", -1),
			rt("div", ph, [rt("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "submit",
				disabled: i.value || !a.value,
				"data-testid": "confirm-yes"
			}, pt(e.yes), 9, mh), rt("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				"data-testid": "confirm-no",
				onClick: c[2] ||= (e) => dt(n).done()
			}, "取消")])
		], 32));
	}
});
// src/ui/map-next/delete-asking.ts
async function gh(e, t, n) {
	return (await c().deletionLoss({ refs: e })).notes.some((e) => !e.elsewhere) ? (y().open({
		key: "delete-asking",
		title: t,
		component: He(hh),
		props: {
			what: { refs: e },
			yes: "删除",
			run: n
		},
		variant: "dialog",
		width: 440,
		height: 300
	}), !0) : (await n(!1), !1);
}
// src/ui/map-next/tool-sets.ts
var _h = [
	{
		id: "draw",
		label: "画图",
		icon: "pencil-simple",
		key: "D",
		desc: "绘制点标记、线要素与面区域"
	},
	{
		id: "grid",
		label: "网格",
		icon: "grid-four",
		key: "G",
		desc: "对齐网格与校准比例尺"
	},
	{
		id: "measure",
		label: "测距",
		icon: "ruler",
		key: "M",
		desc: "测量距离与格数（直线、折线共用一把尺）"
	}
], vh = (e) => _h.find((t) => t.id === e), yh = "general", bh = _h.map((e) => e.id), xh = [{
	id: yh,
	name: "通用",
	tools: [...bh],
	builtin: !0
}, {
	id: "all",
	name: "全部工具",
	tools: [...bh],
	builtin: !0
}], Sh = [
	"通用",
	"全部工具",
	"跑团",
	"改图"
], Ch = "每个工具集至少保留 1 个工具", wh = () => ({
	activeToolSetId: yh,
	customToolSets: []
}), Th = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Eh(e) {
	let t = wh();
	if (!Th(e)) return t;
	let n = /* @__PURE__ */ new Set();
	if (Array.isArray(e.customToolSets)) for (let r of e.customToolSets) {
		if (!Th(r) || typeof r.id != "string" || !r.id.startsWith("custom:") || typeof r.name != "string" || n.has(r.id)) continue;
		let e = r.name.trim();
		if (!e || e.length > 20 || Sh.includes(e) || t.customToolSets.some((t) => t.name === e)) continue;
		let i = Array.isArray(r.tools) ? r.tools.map((e) => e === "walls" ? "draw" : e).filter((e) => bh.includes(e)) : [], a = i.filter((e, t) => i.indexOf(e) === t);
		a.length && (n.add(r.id), t.customToolSets.push({
			id: r.id,
			name: e,
			tools: a
		}));
	}
	return typeof e.activeToolSetId == "string" && [...xh, ...t.customToolSets].some((t) => t.id === e.activeToolSetId) && (t.activeToolSetId = e.activeToolSetId), t;
}
var Dh = (e) => [...xh.map((e) => ({
	...e,
	tools: [...e.tools]
})), ...e.customToolSets], Oh = (e, t) => Dh(e).find((e) => e.id === t) ?? Dh(e)[0];
function kh(e, t, n) {
	let r = t.trim();
	return r ? r.length > 20 ? "名称最多 20 个字" : Sh.includes(r) || e.customToolSets.some((e) => e.id !== n && e.name === r) ? "已有同名工具集，请换个名称" : "" : "工具集名称不能为空";
}
var Ah = 0, jh = () => `custom:${Date.now().toString(36)}${(Ah++).toString(36)}`;
function Mh(e, t, n = [...bh]) {
	let r = kh(e, t);
	if (r) throw Error(r);
	let i = {
		id: jh(),
		name: t.trim(),
		tools: n.length ? [...n] : [...bh]
	};
	return {
		activeToolSetId: i.id,
		customToolSets: [...e.customToolSets, i]
	};
}
function Nh(e, t, n) {
	let r = kh(e, n, t);
	if (r) throw Error(r);
	return {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			name: n.trim()
		} : e)
	};
}
function Ph(e, t) {
	let n = Oh(e, t), r = `${n.name} 副本`.slice(0, 20), i = r, a = 2;
	for (; kh(e, i);) i = `${r.slice(0, 20 - String(a).length - 1)} ${a++}`;
	return Mh(e, i, n.tools);
}
function Fh(e, t) {
	return {
		customToolSets: e.customToolSets.filter((e) => e.id !== t),
		activeToolSetId: e.activeToolSetId === t ? yh : e.activeToolSetId
	};
}
function Ih(e, t, n) {
	let r = e.customToolSets.find((e) => e.id === t);
	if (!r) return {
		prefs: e,
		error: ""
	};
	let i = r.tools.includes(n);
	if (i && r.tools.length <= 1) return {
		prefs: e,
		error: Ch
	};
	let a = i ? r.tools.filter((e) => e !== n) : [...r.tools, n];
	return {
		prefs: {
			...e,
			customToolSets: e.customToolSets.map((e) => e.id === t ? {
				...e,
				tools: a
			} : e)
		},
		error: ""
	};
}
function Lh(e, t, n, r) {
	let i = e.customToolSets.find((e) => e.id === t), a = i ? i.tools.indexOf(n) : -1;
	if (!i || a < 0 || a + r < 0 || a + r >= i.tools.length) return e;
	let o = [...i.tools];
	return [o[a], o[a + r]] = [o[a + r], o[a]], {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			tools: o
		} : e)
	};
}
// src/ui/map-next/local-prefs.ts
var Rh = "trpg-assistant:map-tools-v1", zh = "trpg-assistant:map-scene-local-v1", Bh = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Vh(e) {
	try {
		return typeof localStorage > "u" ? null : JSON.parse(localStorage.getItem(e) ?? "null");
	} catch (e) {
		return console.warn("[trpg-assistant] 读取地图本机偏好失败", e), null;
	}
}
function Hh(e, t) {
	try {
		typeof localStorage < "u" && localStorage.setItem(e, JSON.stringify(t));
	} catch (e) {
		console.warn("[trpg-assistant] 保存地图本机偏好失败", e);
	}
}
var Uh = Ke(Eh(Vh(Rh)));
function Wh(e) {
	Uh.activeToolSetId = e.activeToolSetId, Uh.customToolSets = e.customToolSets;
}
E(Uh, () => Hh(Rh, {
	activeToolSetId: Uh.activeToolSetId,
	customToolSets: Uh.customToolSets
}), { deep: !0 });
function Gh() {
	let e = Vh(zh), t = {};
	if (Bh(e) && Bh(e.grid)) for (let [n, r] of Object.entries(e.grid)) typeof r == "boolean" && (t[n] = r);
	return t;
}
var Kh = Ke(Gh());
E(Kh, () => Hh(zh, { grid: Kh }), { deep: !0 });
var qh = (e, t) => {
	Kh[e] = t;
}, Jh = (e) => {
	delete Kh[e];
}, Yh = "trpg-assistant:map-light-v1", Xh = Vh(Yh), Zh = Ke({
	on: !(Bh(Xh) && Xh.on === !1),
	baked: Bh(Xh) && Xh.baked === !0,
	quality: Bh(Xh) && (Xh.quality === "saver" || Xh.quality === "high") ? Xh.quality : "balanced"
});
E(Zh, () => Hh(Yh, {
	on: Zh.on,
	baked: Zh.baked,
	quality: Zh.quality
}), { deep: !0 });
var Qh = Ke({
	unsupported: !1,
	failed: "",
	lowered: null,
	scene: ""
});
function $h(e) {
	Qh.scene !== e && Object.assign(Qh, {
		scene: e,
		failed: "",
		lowered: null
	});
}
var eg = (e) => e?.baked ? "baked" : "on", tg = (e) => Qh.unsupported ? "这台设备画不出光影" : Qh.failed === e ? "这张图画不出光影" : "", ng = "添加底图或数据后可用", rg = "插件在另一个窗口里已打开，这个窗口只能查看", ig = ["插件在另一个窗口里已打开，", "这个窗口只能查看，不能新建或修改。"], ag = "添加底图或数据", og = "导入图片或地图文件，也可以粘贴在线地址", sg = "尚未放置（暂无底图）", cg = "尚未放置", lg = "当前地图还没有地点与数据", ug = "放置队伍后可用", dg = "添加地图", fg = "新建空白图，或导入地图与资料", pg = "当前战役还没有地图", mg = "暂无地图", hg = "暂无地图", gg = "添加地图后查看", _g = "添加底图后可用", vg = "当前格式暂不支持画布显示", yg = "只读模式下无法画图（另一个窗口正在使用助手）", bg = "只读模式下无法校准网格（另一个窗口正在使用助手）", xg = "添加底图后可画图", Sg = "添加底图后可校准网格", Cg = "当前地图未校准网格，无法开启吸附", wg = "已放弃未完成的绘制", Tg = "已放弃未应用的网格调整", Eg = (e, t) => t ? `已删除「${e}」· 它挂的笔记还在笔记目录里` : `已删除「${e}」`, Dg = {
	cols: "整图列数",
	rows: "整图行数",
	size: "每格 px",
	shiftX: "偏移 X",
	shiftY: "偏移 Y",
	distance: "每格距离",
	units: "单位"
}, Og = "只读模式下无法放置队伍（另一个窗口正在使用助手）", kg = "只读模式下无法清除队伍位置（另一个窗口正在使用助手）", Ag = "只读模式下无法移动队伍（另一个窗口正在使用助手）", jg = "只读模式下无法修改（另一个窗口正在使用助手）", Mg = "只读模式下无法删除（另一个窗口正在使用助手）", Ng = "点击地图放置队伍（按住 Alt 自由落点）", Pg = "点击地图放置队伍", Fg = "这张地图还没有要素图层", Ig = "放置队伍后显示附近", Lg = "附近范围内暂无地点，可调大范围", Rg = (e) => `已筛选 ${e} 个类别，范围内暂无结果`, zg = (e) => `附近没有「${e}」`, Bg = (e) => `${e}使用中 · 队伍位置暂不显示`, Vg = "按名称排列中，先切到手动顺序", Hg = "这张图只有这一层：整张并进别的图用「并入其他地图作为一层…」，挪位置用「移到…」", Ug = "只有一层的图才能并成别的图的一层，可以先把其他层拆出去", Wg = [
	"#8A3529",
	"#3A5A78",
	"#3E6B48",
	"#A6752B",
	"#6B4C7A",
	"#5B4B3E"
], Gg = .12, Kg = (e, t) => typeof e.color == "string" && e.color ? e.color : Wg[t % Wg.length];
function qg(e) {
	return new Map(e.map((e, t) => [e.id, Kg(e.style, t)]));
}
function Jg(e) {
	let t = null, n = (e, n) => {
		Number.isFinite(e) && Number.isFinite(n) && (t = t ? {
			minX: Math.min(t.minX, e),
			minY: Math.min(t.minY, n),
			maxX: Math.max(t.maxX, e),
			maxY: Math.max(t.maxY, n)
		} : {
			minX: e,
			minY: n,
			maxX: e,
			maxY: n
		});
	};
	for (let t of e.regions) for (let e of t.polygons) for (let [t, r] of e) n(t, r);
	for (let t of e.streets) for (let [e, r] of t.points) n(e, r);
	for (let t of e.markers) n(t.x, t.y);
	return t;
}
function Yg(e, t = Gg, n = 200) {
	let r = Math.max(e.maxX - e.minX, n * .2), i = Math.max(e.maxY - e.minY, n * .2), a = Math.max(r, n), o = Math.max(i, n), s = (e.minX + e.maxX) / 2, c = (e.minY + e.maxY) / 2;
	return {
		minX: s - a / 2 - a * t,
		maxX: s + a / 2 + a * t,
		minY: c - o / 2 - o * t,
		maxY: c + o / 2 + o * t
	};
}
function Xg(e) {
	return e.type === "Polygon" ? [e.coordinates] : e.type === "MultiPolygon" ? e.coordinates : [];
}
var Zg = {
	sm: 3.5,
	md: 5,
	lg: 7
}, Qg = "#F8F5EE";
function $g(e) {
	return .6 + .4 * Math.min(1, Math.max(0, e) / .6);
}
var e_ = {
	sm: 2,
	md: 3.5,
	lg: 5.5
}, t_ = {
	pointSize: "sm",
	strokeWidth: "sm",
	fillOpacity: .15,
	strokeStyle: "solid",
	borderStyle: "solid"
};
function n_(e, t, n) {
	return {
		radius: Zg[t?.pointSize ?? t_.pointSize],
		color: Qg,
		weight: 1.5,
		fillColor: t?.color ?? e,
		fillOpacity: 1,
		opacity: Math.max(.3, n)
	};
}
var r_ = {
	weight: 1,
	opacity: .6,
	fill: .01
};
function i_(e, t, n, r = !1) {
	return r && !t?.strokeWidth ? {
		color: t?.color ?? e,
		weight: r_.weight,
		opacity: Math.min(r_.opacity, Math.max(.3, n)),
		...t?.strokeStyle === "dashed" ? { dashArray: "8 6" } : {}
	} : {
		color: t?.color ?? e,
		weight: e_[t?.strokeWidth ?? t_.strokeWidth],
		opacity: Math.min(.85, Math.max(.3, n)),
		...(t?.strokeStyle ?? t_.strokeStyle) === "dashed" ? { dashArray: "8 6" } : {}
	};
}
function a_(e, t, n = !1) {
	let r = t?.color ?? e, i = t?.borderStyle ?? t_.borderStyle, a = n && t?.fillOpacity === void 0;
	return {
		color: r,
		weight: a ? r_.weight : 1.5,
		opacity: a ? r_.opacity : .72,
		fillColor: r,
		fillOpacity: a ? r_.fill : t?.fillOpacity ?? t_.fillOpacity,
		...i === "dashed" ? { dashArray: "8 6" } : {},
		...i === "none" ? { stroke: !1 } : {}
	};
}
// src/ui/map-next/tool-draw.ts
var o_ = [
	{
		kind: "point",
		label: "点",
		icon: "map-pin"
	},
	{
		kind: "line",
		label: "线",
		icon: "path"
	},
	{
		kind: "area",
		label: "面",
		icon: "polygon"
	}
], s_ = [
	{
		mode: "select",
		label: "选择",
		icon: "cursor"
	},
	...o_.map((e) => ({
		mode: e.kind,
		label: e.label,
		icon: e.icon
	})),
	{
		mode: "tile",
		label: "图块",
		icon: "image"
	}
], c_ = {
	point: 1,
	line: 2,
	area: 3
}, l_ = {
	point: [
		{
			name: "地点",
			layer: "place"
		},
		{
			name: "入口",
			layer: "place"
		},
		{
			name: "危险",
			layer: "place"
		},
		{
			name: "线索",
			layer: "place"
		}
	],
	line: [
		{
			name: "道路",
			layer: "road"
		},
		{
			name: "河流",
			layer: "river"
		},
		{
			name: "边界",
			layer: "custom"
		},
		{
			name: "通道",
			layer: "custom"
		}
	],
	area: [
		{
			name: "区块",
			layer: "region"
		},
		{
			name: "房间",
			layer: "custom"
		},
		{
			name: "地势",
			layer: "terrain"
		},
		{
			name: "势力",
			layer: "custom"
		}
	]
}, u_ = {
	point: "place",
	line: "custom",
	area: "custom"
}, d_ = {
	common: {
		label: "常用",
		hint: "道路、河流、区块…"
	},
	tactic: {
		label: "战术",
		hint: "墙、门、窗…"
	},
	custom: {
		label: "自定",
		hint: "本战役自建的类型"
	}
}, f_ = "困难地形", p_ = (e) => e.map((e) => ({
	name: Po.find((t) => t.id === e).label,
	layer: "custom",
	wall: e
})), m_ = {
	point: [],
	line: p_(Po.map((e) => e.id)),
	area: [...p_([
		"wall",
		"terrain",
		"oneway",
		"ethereal"
	]), {
		name: f_,
		layer: "custom",
		difficult: !0
	}]
}, h_ = (e) => [
	"common",
	"tactic",
	"custom"
].filter((t) => t !== "tactic" || m_[e].length > 0), g_ = (e, t, n) => t === "common" ? l_[e] : t === "tactic" ? m_[e] : n.map((t) => ({
	name: t,
	layer: u_[e]
})), __ = (e, t) => l_[e].find((e) => e.name === t)?.layer ?? u_[e];
function v_(e) {
	let t = e.trim();
	return t && [...t].length <= 16 ? t : null;
}
var y_ = (e) => e ? e.type === "Point" || e.type === "MultiPoint" ? "point" : e.type === "LineString" || e.type === "MultiLineString" ? "line" : e.type === "Polygon" || e.type === "MultiPolygon" ? "area" : null : null;
function b_(e, t) {
	let n = new Set(l_[e].map((e) => e.name)), r = [];
	for (let i of t) i.kind === e && i.category && !n.has(i.category) && !(i.difficult && i.category === f_) && !r.includes(i.category) && r.push(i.category);
	return r;
}
var x_ = {
	point: [
		0,
		1,
		2,
		3,
		4,
		5
	],
	line: [
		5,
		1,
		0,
		2,
		3,
		4
	],
	area: [
		0,
		1,
		2,
		3,
		4,
		5
	]
}, S_ = (e) => x_[e].map((e) => Wg[e]), C_ = (e) => e === "point" ? {
	color: S_("point")[0],
	pointSize: "md"
} : e === "line" ? {
	color: S_("line")[0],
	strokeWidth: "md",
	strokeStyle: "solid"
} : {
	color: S_("area")[0],
	fillOpacity: .3,
	borderStyle: "solid"
}, w_ = (e) => `新${e}`;
function T_(e, t) {
	let n = 0;
	for (let r of t) {
		let t = r.startsWith(`${e} `) && /^\d+$/.test(r.slice(e.length + 1)) ? Number(r.slice(e.length + 1)) : 0;
		t > n && (n = t);
	}
	return `${e} ${n + 1}`;
}
var E_ = (e, t) => t >= c_[e];
function D_(e, t) {
	let n = t.map((e) => [Math.round(e.x * 100) / 100, Math.round(e.y * 100) / 100]);
	return e === "point" ? {
		type: "Point",
		coordinates: n[0]
	} : e === "line" ? {
		type: "LineString",
		coordinates: n
	} : {
		type: "Polygon",
		coordinates: [[...n, n[0]]]
	};
}
function O_(e, t, n, r) {
	if (!n || r || !e || e.type === 0) return {
		pt: t,
		snapped: !1
	};
	let i = ke(e, t, "vertex"), o = m(e, a(e, t));
	return {
		pt: Math.hypot(i.x - t.x, i.y - t.y) <= Math.hypot(o.x - t.x, o.y - t.y) ? i : o,
		snapped: !0
	};
}
var k_ = (e, t) => e <= (t ? 18 : 12), A_ = (e) => e === "door" || e === "secret" || e === "window";
function j_(e, t) {
	let n = Ke({
		continuous: {
			common: !1,
			tactic: !0,
			custom: !1
		},
		snapEnds: !0,
		side: {
			line: "left",
			area: "out"
		},
		locked: !1
	}), r = L(null), i = P(""), a = (t) => {
		let n = e.current;
		n && (r.value = {
			owner: De().owner?.ownerKey ?? "",
			scene: n._id,
			level: e.level?._id ?? null,
			preset: t
		});
	}, o = () => {
		r.value = null, i.value = "";
	};
	function s(r, i, a) {
		if (a.alt) return r;
		let o = n.snapEnds ? Wo(t().walls(), r, a.zoom, a.chain.slice(0, 1)) : null;
		if (o) return o;
		let s = a.grid ? e.gridOn : null;
		return s && s.type !== 0 && !(A_(i) && Go(t().walls(), r, 12 / a.zoom)) ? ke(s, r, "vertex") : r;
	}
	return {
		options: n,
		origin: r,
		note: i,
		begin: a,
		clear: o,
		snap: s
	};
}
// src/core/map/grid-detect/client.ts
function M_(e, t, n, r = (e) => new Worker(e, { type: "module" })) {
	return new Promise((i, a) => {
		let o = () => new DOMException("自动对齐已停止", "AbortError");
		if (n.aborted) {
			a(o());
			return;
		}
		let s = r(e), c = () => {
			clearTimeout(u), n.removeEventListener("abort", l), s.terminate();
		}, l = () => {
			c(), a(o());
		}, u = setTimeout(() => {
			c(), a(/* @__PURE__ */ Error("找格线的后台线程 30 秒没有起来"));
		}, 3e4);
		n.addEventListener("abort", l, { once: !0 }), s.onerror = (e) => {
			c(), a(/* @__PURE__ */ Error(`找格线的后台线程出错：${e.message}`));
		}, s.onmessage = (e) => {
			e.data.ready ? (clearTimeout(u), s.postMessage({
				id: 1,
				op: "gridDetect",
				picture: t
			}, [t.image.data.buffer])) : (c(), e.data.err === void 0 ? i(e.data.ok) : a(Error(e.data.err)));
		};
	});
}
// src/core/map/grid-detect/mapStretch.ts
var N_ = {
	x: 1,
	y: 1
};
function P_(e, t, n) {
	let r = (n.rotation ?? 0) * Math.PI / 180, i = Math.cos(r), a = Math.sin(r), o = {
		width: e * Math.abs(i) + t * Math.abs(a),
		height: e * Math.abs(a) + t * Math.abs(i)
	};
	return {
		cos: i,
		sin: a,
		box: o,
		corner: {
			x: (e - o.width) / 2,
			y: (t - o.height) / 2
		}
	};
}
function F_(e, t, n) {
	let { cos: r, sin: i, corner: a } = P_(t.width, t.height, n), o = (e.x - (n.offset?.x ?? 0)) / n.x + a.x - t.width / 2, s = (e.y - (n.offset?.y ?? 0)) / n.y + a.y - t.height / 2;
	return {
		x: t.width / 2 + r * o - i * s,
		y: t.height / 2 + i * o + r * s
	};
}
var I_ = (e) => !!e && (e.gridType === "hex-horizontal" || e.gridType === "hex-vertical") && (e.confidence ?? 0) >= .3 && e.cellSize > 0;
function L_(e, n, r, i) {
	let a = e.gridType === "hex-vertical" ? i === 3 ? 3 : 2 : i === 5 ? 5 : 4, o = e.mapStretch ?? N_, s = a === 2 || a === 4 ? {
		i: 1,
		j: 1
	} : {
		i: 0,
		j: 0
	}, c = t({
		type: a,
		size: e.cellSize,
		exact: {
			type: a,
			size: e.cellSize,
			x: 0,
			y: 0,
			stretchX: 1,
			stretchY: 1,
			rotation: 0
		}
	}, s), l = F_({
		x: e.offsetX - c.x,
		y: e.offsetY - c.y
	}, n, o), u = r.width / n.width, d = r.height / n.height;
	return me(k({
		type: a,
		size: e.cellSize,
		x: l.x * u,
		y: l.y * d,
		stretchX: u / o.x,
		stretchY: d / o.y,
		rotation: o.rotation ?? 0
	}));
}
// src/core/map/grid-detect/grayImage.ts
function R_(e, t, n, r, i = document.createElement("canvas")) {
	let a = Math.min(1, r / Math.max(t, n)), o = Math.max(1, Math.round(t * a)), s = Math.max(1, Math.round(n * a));
	i.width = o, i.height = s;
	let c = z_(i);
	if (!c) return null;
	c.drawImage(e, 0, 0, o, s);
	let { data: l } = c.getImageData(0, 0, o, s), u = new Float32Array(o * s);
	for (let e = 0; e < u.length; e++) {
		let t = e * 4;
		u[e] = .299 * l[t] + .587 * l[t + 1] + .114 * l[t + 2];
	}
	return {
		width: o,
		height: s,
		data: u
	};
}
function z_(e) {
	return typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas, e.getContext("2d", { willReadFrequently: !0 });
}
// src/ui/map-next/grid-picture.ts
var B_ = 2048;
async function V_(e) {
	let t = new Image();
	t.crossOrigin = "anonymous", t.src = e;
	try {
		await t.decode();
		let e = t.naturalWidth, n = t.naturalHeight;
		if (e < 64 || n < 64) return null;
		let r = R_(t, e, n, B_);
		return r ? {
			image: r,
			size: {
				width: e,
				height: n
			}
		} : null;
	} catch (e) {
		return console.warn("[trpg-assistant] 这张底图读不了画面，不能自动找格线", e), null;
	}
}
var H_ = 2e3, U_ = [
	"尺",
	"米",
	"里",
	"公里",
	"格"
], W_ = {
	size: "请输入 10 到 2000 之间的整数",
	cells: "请输入 1 到 500 之间的数字",
	shift: "偏移量需为整数（单位：像素）",
	distance: "每格距离必须大于 0",
	units: "请填写距离单位（最多 6 字）"
}, G_ = [
	{
		id: "orange",
		label: "橙",
		color: "#E85D2A",
		swatch: "#E85D2A",
		alpha: .72
	},
	{
		id: "white",
		label: "白",
		color: "#FFFFFF",
		swatch: "#FFFFFF",
		alpha: .78
	},
	{
		id: "black",
		label: "黑",
		color: "#1C1917",
		swatch: "#2B2520",
		alpha: .65
	}
], K_ = (e) => G_.find((t) => t.id === e) ?? G_[0], q_ = (e) => G_[(G_.findIndex((t) => t.id === e) + 1) % G_.length].id, J_ = (e, t) => (e % t + t) % t, Y_ = (e) => e === 0 ? 0 : e, X_ = (e) => Math.round(e * 10) / 10, Z_ = (e) => Math.min(H_, Math.max(10, Math.round(e)));
function Q_(e, t) {
	let n = Math.min(t.w, t.h);
	return n >= 4 * e ? 4 : n >= 2 * e ? 2 : 1;
}
var $_ = (e) => ({
	x: Y_(Math.round(J_(e.ax, e.size) + (e.ox ?? 0))),
	y: Y_(Math.round(J_(e.ay, e.size) + (e.oy ?? 0)))
}), ev = (e) => {
	let t = $_(e);
	return {
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		...e.ox || e.oy ? {
			baseX: e.ox ?? 0,
			baseY: e.oy ?? 0
		} : {}
	};
};
function tv(e) {
	let t = $e(ev(e));
	return {
		x: e.ax - J_(e.ax, e.size) + t.x,
		y: e.ay - J_(e.ay, e.size) + t.y
	};
}
var nv = (e) => {
	let t = $_(e);
	return {
		type: 1,
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		distance: e.distance,
		units: e.units.trim()
	};
};
function rv(e, t) {
	let n = Math.min(e.w, e.h), r = !!t && t.calibrated && t.type === 1, i = !!t && t.size >= 24 && t.size <= Math.max(24, n / 4), a = Z_(r || i ? t.size : Math.min(120, Math.max(32, Math.round(n / 16)))), o = t ? $e(t) : {
		x: 0,
		y: 0
	}, s = r ? {
		x: J_(o.x, a),
		y: J_(o.y, a)
	} : {
		x: 0,
		y: 0
	};
	return {
		size: a,
		distance: r ? t.distance : 5,
		units: r && t.units.trim() ? t.units.trim() : "尺",
		ax: s.x,
		ay: s.y,
		...t?.baseX || t?.baseY ? {
			ox: t.baseX ?? 0,
			oy: t.baseY ?? 0
		} : {}
	};
}
function iv(e, t) {
	let n = tv(e), r = Q_(e.size, t);
	return {
		x0: n.x,
		y0: n.y,
		x1: n.x + r * e.size,
		y1: n.y + r * e.size
	};
}
var av = {
	top: 76,
	left: 44,
	bottom: 28,
	right: 44
}, ov = (e, t) => X_(t.w / e.size), sv = (e, t) => X_(t.h / e.size), cv = (e, t) => {
	let n = $_(e);
	return {
		cols: ov(e, t).toFixed(1),
		rows: sv(e, t).toFixed(1),
		size: String(e.size),
		shiftX: String(n.x),
		shiftY: String(n.y),
		distance: String(e.distance),
		units: e.units
	};
};
function lv(e) {
	let t = {}, n = Number(e.size);
	(!e.size.trim() || !Number.isInteger(n) || n < 10 || n > 2e3) && (t.size = W_.size);
	for (let n of ["cols", "rows"]) {
		let r = Number(e[n]);
		(!e[n].trim() || !Number.isFinite(r) || r < 1 || r > 500 || Math.abs(r * 10 - Math.round(r * 10)) > 1e-6) && (t[n] = W_.cells);
	}
	for (let n of ["shiftX", "shiftY"]) /^-?\d+$/.test(e[n].trim()) || (t[n] = W_.shift);
	let r = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(r) || r <= 0 || Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) && (t.distance = W_.distance);
	let i = e.units.trim();
	return (!i || i.length > 6) && (t.units = W_.units), t;
}
function uv(e, t, n, r) {
	let i = Number(n);
	if (t === "size") return {
		...e,
		size: Z_(i)
	};
	if (t === "cols") return {
		...e,
		size: Z_(r.w / i),
		ax: 0,
		ay: 0
	};
	if (t === "rows") return {
		...e,
		size: Z_(r.h / i),
		ax: 0,
		ay: 0
	};
	if (t === "shiftX") {
		let t = i - (e.ox ?? 0);
		return {
			...e,
			ax: t + Math.round((e.ax - t) / e.size) * e.size
		};
	}
	if (t === "shiftY") {
		let t = i - (e.oy ?? 0);
		return {
			...e,
			ay: t + Math.round((e.ay - t) / e.size) * e.size
		};
	}
	return t === "distance" ? {
		...e,
		distance: i
	} : {
		...e,
		units: n
	};
}
var dv = (e, t) => ({
	...e,
	size: Z_(t.size),
	ax: 0,
	ay: 0
}), fv = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n
});
function pv(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	return {
		...e,
		size: Z_(i / Math.max(1, r))
	};
}
function mv(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	if (!(i >= e.size)) return e;
	let a = t === "x" ? r.x - n.x : r.y - n.y;
	return {
		...e,
		size: Z_(e.size * (i + a) / i)
	};
}
function hv(e, t, n) {
	let r = n ? 5 : 1;
	return t === "ArrowLeft" ? fv(e, -r, 0) : t === "ArrowRight" ? fv(e, r, 0) : t === "ArrowUp" ? fv(e, 0, -r) : t === "ArrowDown" ? fv(e, 0, r) : t === "+" || t === "=" ? {
		...e,
		size: Z_(e.size + 1)
	} : t === "-" || t === "_" ? {
		...e,
		size: Z_(e.size - 1)
	} : null;
}
var gv = (e, t) => {
	let n = $_(e), r = $_(t);
	return e.size === t.size && n.x === r.x && n.y === r.y && e.distance === t.distance && e.units === t.units;
}, _v = 2e3, vv = 1.5, yv = (e) => Math.round(e * 100) / 100, bv = (e) => Math.min(_v, Math.max(10, e)), xv = (e) => e === 2 || e === 3;
function Sv(e) {
	let t = e.exact;
	return {
		type: t.type,
		size: Math.max(1, Math.round(t.size)),
		distance: e.distance ?? 5,
		units: e.units ?? "",
		shiftX: Math.round(t.x + e.ox),
		shiftY: Math.round(t.y + e.oy),
		baseX: e.ox,
		baseY: e.oy,
		visible: !0,
		calibrated: !0,
		exact: t
	};
}
function Cv(e, n, r) {
	let i = Sv({
		exact: e,
		ox: 0,
		oy: 0
	}), a = t(i, {
		i: n,
		j: r
	}), { w: o, h: s } = ue(i);
	return xv(e.type) ? {
		x: a.x,
		y: a.y + s / 4
	} : {
		x: a.x + o / 4,
		y: a.y
	};
}
var wv = (e, t) => {
	let n = qe(e, t);
	return {
		x: n.x + e.x,
		y: n.y + e.y
	};
};
function Tv(e) {
	let t = Sv({
		exact: e,
		ox: 0,
		oy: 0
	}), n = a(t, {
		x: 0,
		y: 0
	}), r = null, i = Infinity;
	for (let t = n.i - 1; t <= n.i + 3; t++) for (let a = n.j - 1; a <= n.j + 3; a++) {
		let n = wv(e, Cv(e, t, a));
		if (n.x < -.5 || n.y < -.5) continue;
		let o = n.x + n.y;
		o < i && (i = o, r = n);
	}
	return r ?? wv(e, Cv(e, 0, 0));
}
function Ev(e, t) {
	let n = Sv(e), r = a(n, t), i = null, o = Infinity;
	for (let n = r.i - 2; n <= r.i + 2; n++) for (let a = r.j - 2; a <= r.j + 2; a++) {
		let r = wv(e.exact, Cv(e.exact, n, a));
		if (r.x < -.5 || r.y < -.5) continue;
		let s = Math.hypot(r.x - t.x, r.y - t.y);
		s < o && (o = s, i = r);
	}
	return i ?? Tv(e.exact);
}
function Dv(e, t) {
	let n = {
		...e,
		x: 0,
		y: 0
	}, r = qe(n, Cv(n, 1, 1));
	return {
		...e,
		x: t.x - r.x,
		y: t.y - r.y
	};
}
function Ov(e) {
	let t = e.baseX ?? 0, n = e.baseY ?? 0, r = e.exact ?? {
		type: e.type,
		size: fe(e),
		x: e.shiftX - t,
		y: e.shiftY - n,
		stretchX: 1,
		stretchY: 1,
		rotation: 0
	}, i = Tv(r);
	return {
		exact: r,
		ax: i.x,
		ay: i.y,
		ox: t,
		oy: n,
		distance: e.distance,
		units: e.units.trim()
	};
}
function kv(e, t) {
	return {
		exact: Dv({
			type: e,
			size: bv(t.size),
			stretchX: 1,
			stretchY: 1,
			rotation: t.rotation ?? 0
		}, t.a),
		ax: t.a.x,
		ay: t.a.y,
		ox: t.ox,
		oy: t.oy,
		distance: t.distance,
		units: t.units
	};
}
var Av = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n,
	exact: {
		...e.exact,
		x: e.exact.x + t,
		y: e.exact.y + n
	}
});
function jv(e, t) {
	let n = yv(bv(t)), r = n / e.exact.size;
	return {
		...e,
		exact: {
			...e.exact,
			size: n,
			x: e.ax + (e.exact.x - e.ax) * r,
			y: e.ay + (e.exact.y - e.ay) * r
		}
	};
}
function Mv(e) {
	let t = qe(e, xv(e.type) ? {
		x: 1,
		y: 0
	} : {
		x: 0,
		y: 1
	}), n = Math.hypot(t.x, t.y);
	return {
		x: t.x / n,
		y: t.y / n
	};
}
function Nv(e, t = 4) {
	let { w: n, h: r } = ue(Sv(e)), i = qe(e.exact, xv(e.exact.type) ? {
		x: t * n,
		y: 0
	} : {
		x: 0,
		y: t * r
	});
	return {
		x: e.ax + i.x,
		y: e.ay + i.y
	};
}
function Pv(e, t, n = 4) {
	let r = Mv(e.exact), i = (t.x - e.ax) * r.x + (t.y - e.ay) * r.y, a = Nv(e, n), o = Math.hypot(a.x - e.ax, a.y - e.ay);
	return i > 0 && o > 0 ? jv(e, e.exact.size * i / o) : e;
}
function Fv(e, t, n, r) {
	let i = {
		x: t.x - e.ax,
		y: t.y - e.ay
	}, a = {
		x: n.x - e.ax,
		y: n.y - e.ay
	}, o = i.x * i.x + i.y * i.y;
	if (!(o > 0)) return e;
	if (r) return jv(e, e.exact.size * (a.x * i.x + a.y * i.y) / o);
	let s = {
		stretchX: 1,
		stretchY: 1,
		rotation: e.exact.rotation
	}, c = M(s, i), l = M(s, a), u = e.exact.size / 2, d = Math.abs(c.x) > u ? l.x / c.x : 1, f = Math.abs(c.y) > u ? l.y / c.y : 1, p = xv(e.exact.type);
	if (!(d > 0) || !(f > 0)) return e;
	let m = e.exact.size * (p ? d : f);
	if (m < 10 || m > 2e3) return e;
	let h = e.exact.stretchX * d / (e.exact.stretchY * f);
	if (h > vv || h < 1 / vv) return e;
	let g = M(s, {
		x: e.exact.x - e.ax,
		y: e.exact.y - e.ay
	}), _ = qe(s, {
		x: g.x * d,
		y: g.y * f
	});
	return {
		...e,
		exact: k({
			...e.exact,
			stretchX: e.exact.stretchX * d,
			stretchY: e.exact.stretchY * f,
			x: e.ax + _.x,
			y: e.ay + _.y
		})
	};
}
var Iv = (e, t) => {
	let n = M(e.exact, {
		x: t.x - e.ax,
		y: t.y - e.ay
	});
	return Math.hypot(n.x, n.y) >= 2 * e.exact.size - .5;
}, Lv = (e, t) => ke(Sv(e), t, "vertex");
function Rv(e, t) {
	let n = [], r = Math.max(1, fe(e) / 20), i = (e, t) => Math.hypot(e.x - t.x, e.y - t.y) < r;
	for (let o = 0; o < 12; o++) {
		let s = o * Math.PI / 6, c = ce(e, a(e, {
			x: t.x + Math.cos(s) * r * 2,
			y: t.y + Math.sin(s) * r * 2
		})), l = c.findIndex((e) => i(e, t));
		if (!(l < 0)) for (let e of [c[(l + 1) % c.length], c[(l + c.length - 1) % c.length]]) {
			let r = Math.hypot(e.x - t.x, e.y - t.y), i = {
				x: (e.x - t.x) / r,
				y: (e.y - t.y) / r
			};
			n.some((e) => Math.hypot(e.x - i.x, e.y - i.y) < .2) || n.push(i);
		}
	}
	return n;
}
var zv = (e) => String(Math.round(e * 10) / 10 || 0);
function Bv(e) {
	let t = me(e.exact);
	return {
		size: zv(e.exact.size),
		shiftX: zv(t.x + e.ox),
		shiftY: zv(t.y + e.oy),
		distance: String(e.distance),
		units: e.units
	};
}
function Vv(e, t, n) {
	let r = {}, i = /^-?\d+(\.\d)?$/, a = Number(e.size);
	(!i.test(e.size.trim()) || a < 10 || a > 2e3) && (r.size = "请输入 10 到 2000 之间的数（最多一位小数）");
	for (let t of ["shiftX", "shiftY"]) i.test(e[t].trim()) || (r[t] = "偏移量最多一位小数（单位：像素）");
	let o = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(o) || o <= 0 || Math.abs(o * 100 - Math.round(o * 100)) > 1e-6) && (r.distance = t.distance);
	let s = e.units.trim();
	return (!s || s.length > n) && (r.units = t.units), r;
}
function Hv(e, t, n) {
	let r = Number(n);
	if (t === "size") return jv(e, r);
	if (t === "shiftX" || t === "shiftY") {
		let n = me(e.exact), i = t === "shiftX" ? {
			x: r - e.ox - n.x,
			y: 0
		} : {
			x: 0,
			y: r - e.oy - n.y
		};
		return Av(e, i.x, i.y);
	}
	return t === "distance" ? {
		...e,
		distance: r
	} : {
		...e,
		units: n
	};
}
function Uv(e, t, n, r, i) {
	let a = r ? 5 : 1;
	if (!i && t === "ArrowLeft") return Av(e, -a, 0);
	if (!i && t === "ArrowRight") return Av(e, a, 0);
	if (!i && t === "ArrowUp") return Av(e, 0, -a);
	if (!i && t === "ArrowDown") return Av(e, 0, a);
	let o = i ? .1 : 1;
	return n === "Equal" || n === "NumpadAdd" || t === "+" || t === "=" ? jv(e, e.exact.size + o) : n === "Minus" || n === "NumpadSubtract" || t === "-" || t === "_" ? jv(e, e.exact.size - o) : null;
}
var Wv = (e) => me(k(e.exact));
function Gv(e, t) {
	let n = Wv(e), r = Wv(t), i = (e, t) => Math.abs(e - t) < .005;
	return n.type === r.type && i(n.size, r.size) && i(n.x, r.x) && i(n.y, r.y) && Math.abs(n.stretchX - r.stretchX) < 1e-5 && Math.abs(n.stretchY - r.stretchY) < 1e-5 && Math.abs(n.rotation - r.rotation) < 1e-4 && e.distance === t.distance && e.units === t.units;
}
// src/ui/map-next/grid-tool.ts
var Kv = [
	{
		kind: "square",
		label: "方格",
		icon: "square"
	},
	{
		kind: "rows",
		label: "六边形 尖朝上",
		icon: "hex-rows"
	},
	{
		kind: "cols",
		label: "六边形 平朝上",
		icon: "hex-cols"
	},
	{
		kind: "none",
		label: "无网格",
		icon: "prohibit"
	}
], qv = 40;
function Jv(e) {
	let t = c(), n = nt(), r = ft(), i = z(() => ({
		w: t.current?.width ?? 0,
		h: t.current?.height ?? 0
	})), a = P("square"), o = "square", s = P(null), l = P(null), u = L(null), d = P(null), f = P(!0), p = P("orange"), m = P(!1), h = 1, g = P("equidistant");
	function _(e) {
		g.value = e, S();
	}
	let v = L([]), y = P(0), b = () => ({
		kind: a.value,
		left: o,
		calib: s.value ? { ...s.value } : null,
		hex: u.value,
		diagonals: g.value
	}), x = (e, t) => JSON.stringify(e) === JSON.stringify(t);
	function S() {
		let e = b();
		v.value[y.value] && x(v.value[y.value], e) || (v.value = [...v.value.slice(0, y.value + 1), e], y.value = v.value.length - 1);
	}
	function C(e) {
		a.value = e.kind, o = e.left, g.value = e.diagonals, s.value = e.calib ? { ...e.calib } : null, l.value = s.value ? cv(s.value, i.value) : null, u.value = e.hex, d.value = e.hex ? Bv(e.hex) : null;
	}
	let w = (e) => {
		let t = v.value[e];
		return t ? (y.value = e, C(t), N.value !== "running" && (N.value = "idle"), !0) : !1;
	}, T = () => w(y.value - 1), E = () => w(y.value + 1), D = z(() => a.value === "rows" || a.value === "cols"), O = z(() => a.value === "square" ? l.value ? lv(l.value) : {} : D.value && d.value ? Vv(d.value, {
		distance: W_.distance,
		units: W_.units
	}, 6) : {}), ee = z(() => {
		let e = v.value[0];
		return e ? a.value !== e.kind || g.value !== e.diagonals ? !0 : a.value === "square" ? !!s.value && !!e.calib && !gv(s.value, e.calib) : D.value ? !!u.value && !!e.hex && !Gv(u.value, e.hex) : !1 : !1;
	}), te = z(() => e.active() && !Object.keys(O.value).length && (a.value === "none" || !t.gridOn || ee.value)), k = z(() => e.active() ? a.value === "none" ? "none" : D.value ? u.value ? Sv(u.value) : null : s.value ? {
		type: 1,
		distance: s.value.distance,
		units: s.value.units,
		visible: !0,
		calibrated: !0,
		...ev(s.value)
	} : null : null), ne = z(() => K_(p.value)), re = () => {
		let e = t.grid;
		return !!e && e.type !== 0 && (e.calibrated || e.visible);
	}, A = z(() => {
		let e = t.current?._id;
		return e ? Kh[e] ?? re() : !1;
	}), j, ie = !1;
	function ae(e) {
		let n = t.current?._id;
		n && (ie = !0, qh(n, e));
	}
	let oe = (e) => {
		s.value = e, l.value = cv(e, i.value);
	}, se = (e) => {
		u.value = e, d.value = Bv(e);
	};
	function ce(e, t) {
		if (!s.value || !l.value) return;
		let n = {
			...l.value,
			[e]: t
		};
		l.value = n, lv(n)[e] || (s.value = uv(s.value, e, t, i.value), l.value = {
			...cv(s.value, i.value),
			[e]: t
		});
	}
	function le(e, t) {
		if (!u.value || !d.value) return;
		let n = {
			...d.value,
			[e]: t
		};
		d.value = n, Vv(n, {
			distance: W_.distance,
			units: W_.units
		}, 6)[e] || (u.value = Hv(u.value, e, t), d.value = {
			...Bv(u.value),
			[e]: t
		});
	}
	function ue(e) {
		if (e === a.value) return;
		if (N.value === "running" && Se(), e === "none") {
			o = a.value, a.value = e, N.value !== "running" && (N.value = "idle"), S();
			return;
		}
		let t = a.value === "none" ? o : a.value, n = t === "rows" || t === "cols";
		if (e === t) {
			a.value = e, S();
			return;
		}
		let r = n && u.value ? {
			size: u.value.exact.size,
			a: {
				x: u.value.ax,
				y: u.value.ay
			},
			distance: u.value.distance,
			units: u.value.units,
			ox: u.value.ox,
			oy: u.value.oy
		} : s.value ? {
			size: s.value.size,
			a: tv(s.value),
			distance: s.value.distance,
			units: s.value.units,
			ox: s.value.ox ?? 0,
			oy: s.value.oy ?? 0
		} : null;
		r && (e === "rows" || e === "cols") && se(kv(e === "rows" ? h === 3 ? 3 : 2 : h === 5 ? 5 : 4, r)), r && e === "square" && n && oe({
			size: Math.min(2e3, Math.max(10, Math.round(r.size))),
			ax: r.a.x,
			ay: r.a.y,
			distance: r.distance,
			units: r.units || "尺",
			...r.ox || r.oy ? {
				ox: r.ox,
				oy: r.oy
			} : {}
		}), a.value = e, N.value !== "running" && (N.value = "idle"), S();
	}
	let de = (e, t) => {
		s.value && oe(fv(s.value, e, t));
	}, fe = (e, t) => {
		u.value && se(Av(u.value, e, t));
	}, pe = (e, t) => se(Pv(e, t)), me = (e, t, n) => se(Fv(e, t, n, f.value));
	function he(e, t, n, r) {
		if (a.value === "square" && s.value && !r) {
			let t = hv(s.value, e, n);
			if (!t) return !1;
			oe(t);
		} else if (D.value && u.value) {
			let i = Uv(u.value, e, t, n, r);
			if (!i) return !1;
			se(i);
		} else return !1;
		return S(), !0;
	}
	function ge() {
		let e = v.value[0];
		e && (Se(), C(e), N.value = "idle", S());
	}
	let _e = (e) => {
		p.value = e;
	}, ve = () => {
		p.value = q_(p.value);
	}, ye = () => {
		m.value = !m.value;
	}, M = z(() => {
		let n = t.current, r = t.level;
		if (!e.active() || a.value !== "square" || !n || !r || t.gridOn || ee.value) return null;
		let o = bt(t.mapSources, n._id, r._id, "base").find((e) => e.reader === "image");
		if (!o || !i.value.w || !i.value.h) return null;
		let s = ot(o.name, i.value.w, i.value.h);
		return s ? {
			...s,
			fileName: o.name
		} : null;
	});
	function be() {
		let e = M.value;
		e && s.value && (oe(dv(s.value, e)), S());
	}
	let N = P("idle"), F = P(!1), I = null, xe = 0;
	function Se() {
		I?.abort(), I = null, N.value === "running" && (N.value = "idle");
	}
	async function we(e, r) {
		if (t.base.kind !== "image") return null;
		let i = await t.levelImage(e, r, { player: !1 });
		if (i.state === "asset") {
			let e = n.svc().assets.borrow(i.src);
			try {
				let t = await e.url;
				return t ? await V_(t) : null;
			} finally {
				e.release();
			}
		}
		if (i.state !== "cached" && i.state !== "fetched") return null;
		let a = URL.createObjectURL(i.blob);
		try {
			return await V_(a);
		} finally {
			URL.revokeObjectURL(a);
		}
	}
	async function Te() {
		let r = t.current, i = t.level;
		if (!e.active() || !D.value || !r || !i || I) return;
		let o = I = new AbortController();
		S(), xe = y.value, N.value = "running", F.value = !1;
		let s = () => I === o && !o.signal.aborted && e.active() && t.current?._id === r._id && t.level?._id === i._id;
		try {
			let e = await we(r._id, i._id);
			if (!s()) return;
			if (!e) {
				N.value = "unreadable";
				return;
			}
			let t = {
				width: r.width ?? 0,
				height: r.height ?? 0
			}, c = await M_(n.svc().mapContent.fileUrl("map-reader-worker.js"), e, o.signal);
			if (!s() || !u.value) return;
			if (!I_(c)) {
				N.value = "notfound";
				return;
			}
			let l = u.value, d = a.value === "rows", f = L_(c, e.size, t, h), p = Ev({
				...l,
				exact: f
			}, {
				x: l.ax,
				y: l.ay
			});
			se({
				...l,
				exact: f,
				ax: p.x,
				ay: p.y
			}), a.value = f.type < 4 ? "rows" : "cols", N.value = a.value === "rows" === d ? "found" : "switched", S();
		} catch (e) {
			if (!s()) return;
			console.warn("[trpg-assistant] 自动对齐没跑成", e), N.value = "notfound";
		} finally {
			I === o && (I = null, N.value === "running" && (N.value = "idle"));
		}
	}
	let Ee = () => {
		w(xe);
	}, De = () => {
		F.value = !0, N.value = "idle";
	};
	function Oe() {
		let n = t.current?._id, r = t.grid;
		h = r?.type ?? 1, g.value = r?.diagonals ?? "equidistant";
		let o = rv(i.value, r);
		if (s.value = o, l.value = cv(o, i.value), r && r.type >= 2) {
			let e = Ov({
				...r,
				distance: r.calibrated ? r.distance : 5,
				units: r.calibrated && r.units.trim() ? r.units : "尺"
			});
			a.value = r.type < 4 ? "rows" : "cols", se(e);
		} else a.value = "square", u.value = null, d.value = null;
		v.value = [b()], y.value = 0, p.value = "orange", m.value = !1, f.value = !0, N.value = "idle", F.value = !1, e.fold(e.narrow());
		let c = iv(o, i.value), _ = o.size;
		if (u.value) {
			let e = u.value, t = Nv(e);
			c = {
				x0: Math.min(e.ax, t.x),
				y0: Math.min(e.ay, t.y),
				x1: Math.max(e.ax, t.x),
				y1: Math.max(e.ay, t.y)
			}, _ = e.exact.size;
		}
		setTimeout(() => {
			e.active() && e.focus(c, _, u.value ? {
				...av,
				top: av.top + qv,
				bottom: av.bottom + qv
			} : av);
		}, 240), ie = !1, j = n ? Kh[n] : void 0, n && !A.value && qh(n, !0);
	}
	function ke() {
		Se();
		let e = t.current?._id;
		e && !ie && (j === void 0 ? Jh(e) : qh(e, j)), s.value = null, l.value = null, u.value = null, d.value = null, v.value = [], y.value = 0, m.value = !1, N.value = "idle";
	}
	async function Ae() {
		if (!te.value || t.readOnly) return;
		Se();
		let n = t.undoMark();
		try {
			if (a.value === "none") t.setGrid({ type: 0 });
			else if (a.value === "square") {
				if (!s.value) return;
				t.setGrid({
					...nv(s.value),
					...g.value === (t.grid?.diagonals ?? "equidistant") ? {} : { diagonals: g.value }
				});
			} else {
				let e = u.value;
				if (!e) return;
				let n = Wv(e);
				t.setGrid({
					...Ce(n, {
						x: e.ox,
						y: e.oy
					}),
					exact: n,
					distance: e.distance,
					units: e.units.trim()
				});
			}
			await t.flushGrid();
		} catch (e) {
			r.push("error", `没能应用：${e instanceof Error ? e.message : String(e)}`);
			return;
		}
		v.value = [b()], y.value = 0;
		let i = a.value === "none" ? "已改成无网格" : "网格已校准";
		t.undoToast(i, n) || r.push("success", i), e.exit();
	}
	return {
		img: i,
		kind: a,
		setKind: ue,
		isHex: D,
		diagonals: g,
		setDiagonals: _,
		calib: s,
		calibText: l,
		hex: u,
		hexText: d,
		errors: O,
		touched: ee,
		canApply: te,
		preview: k,
		previewStyle: ne,
		lineColorId: p,
		moreOpen: m,
		locked: f,
		gridShown: A,
		setGridShown: ae,
		setCalibField: ce,
		setHexField: le,
		setCalib: oe,
		setHex: se,
		dragAnchor: de,
		dragHexAnchor: fe,
		dragHexEnd: pe,
		dragHexCorner: me,
		record: S,
		undo: T,
		redo: E,
		key: he,
		reset: ge,
		setLineColor: _e,
		cycleLineColor: ve,
		toggleMore: ye,
		filenameGrid: M,
		applyFilenameGrid: be,
		auto: N,
		tipClosed: F,
		startAuto: Te,
		stopAuto: Se,
		revertAuto: Ee,
		closeTip: De,
		enter: Oe,
		leave: ke,
		apply: Ae,
		nearestCorner: Lv
	};
}
// src/ui/map-next/tool-measure.ts
var Yv = (e) => {
	let t = 0;
	for (let n = 1; n < e.length; n++) t += Math.hypot(e[n].x - e[n - 1].x, e[n].y - e[n - 1].y);
	return t;
}, Xv = (e, t) => t > 0 ? `占图宽 ${(e / t * 100).toFixed(1)}%` : "比例未校准";
function Zv(e, t, n, r, i = null) {
	if (e.length < 2) return "";
	if (t && i && i.from !== i.to) {
		let n = t.distance || 5, r = uc(t, e, t.diagonals ?? "equidistant", () => 1, !1, e.map((t, r) => (r === e.length - 1 ? i.to : i.from) / n)).cells;
		return `${f(r, t)}（高差 ${Math.abs(i.to - i.from)}）`;
	}
	return t ? f(dc(t, e), t, r) : Xv(Yv(e), n);
}
function Qv(e, t, n, r) {
	return n ? f(dc(n, [e, t]), n).replace(/^≈ /, "") : `${(Math.hypot(t.x - e.x, t.y - e.y) / Math.max(1, r) * 100).toFixed(1)}%`;
}
function $v(e, t, n) {
	let r = [];
	for (let i = 1; i < e.length; i++) {
		let a = i === 1 ? "起点" : `拐点${i - 1}`, o = i === e.length - 1 ? "终点" : `拐点${i}`;
		r.push(`${"①②③④⑤⑥⑦⑧⑨⑩"[i - 1] ?? `(${i})`} ${a} → ${o}：${Qv(e[i - 1], e[i], t, n)}`);
	}
	return r;
}
// src/ui/map-next/lit-pins.ts
var ey = L(null), ty = (e, t) => {
	ey.value = {
		scene: e,
		ids: new Set(t),
		seen: !1
	};
}, ny = () => ey.value ? (ey.value = null, !0) : !1, ry = (e) => (e.meta?.group ?? []).join("\0");
function iy(e, t) {
	let n = e.find((e) => e.id === t), r = n?.meta?.exclusive;
	return !n || !r ? [] : e.filter((e) => e.id !== t && e.meta?.exclusive === r && ry(e) === ry(n)).map((e) => e.id);
}
function ay(e) {
	let t = (e) => e.meta?.order ?? Infinity, n = e.map((e, t) => ({
		l: e,
		i: t
	})).sort((e, n) => t(e.l) - t(n.l) || e.i - n.i).map((e) => e.l), r = [], i = [];
	for (let e of n) {
		let t = e.meta?.group ?? [];
		if (!t.length) {
			r.push(e.id);
			continue;
		}
		let n = i, a;
		for (let e = 0; e < t.length; e++) a = n.find((n) => n.name === t[e]), a || (a = {
			name: t[e],
			path: t.slice(0, e + 1),
			layers: [],
			children: []
		}, n.push(a)), n = a.children;
		a.layers.push(e.id);
	}
	return {
		root: r,
		groups: i
	};
}
// src/ui/map-next/feature-model.ts
var oy = {
	place: "point",
	road: "line",
	river: "line",
	region: "area",
	terrain: "area"
};
function sy(e) {
	if (e.kind && oy[e.kind]) return oy[e.kind];
	for (let t of e.features) {
		let e = t.geometry?.type;
		if (e) {
			if (e === "Point" || e === "MultiPoint") return "point";
			if (e === "LineString" || e === "MultiLineString") return "line";
			if (e === "Polygon" || e === "MultiPolygon") return "area";
		}
	}
	return null;
}
var cy = (e) => e.meta?.geometry !== "no";
function ly(e, t) {
	return {
		id: e.id,
		name: e.name,
		geom: sy(e),
		color: t,
		count: e.count === void 0 ? e.features.length : e.count
	};
}
var uy = {
	point: "map-pin",
	line: "path",
	area: "polygon"
}, dy = (e) => e.normalize("NFKC").trim().toLowerCase(), fy = (e, t) => Qe(e, t) || "未命名";
function py(e, t) {
	let n = Xe(e, t), r = te(e, t), i = we(e, t, "");
	return {
		key: it(e.id, t.id),
		name: fy(e, t),
		...r !== null && r !== fy(e, t) ? { text: r } : {},
		...n ? {
			icon: n.icon,
			iconLevel: n.level
		} : {},
		...i ? { color: i } : {}
	};
}
var my = (e, t) => {
	let n = dy(t);
	return !n || dy(e).includes(n);
};
function hy(e, t) {
	let n = s(e.style.categoryIcons?.[t.id]);
	return {
		id: t.id === "未分类" ? null : t.id,
		name: t.name,
		count: t.count,
		...n ? { icon: n } : {},
		...t.color && !i(t) ? { color: t.color } : {}
	};
}
var gy = (e, t) => Re(e, t ?? "未分类");
function _y(e, t) {
	if (e.name) return e.name;
	if (/^(data|blob):/.test(e.src)) return "内嵌的图片";
	let n = (e.src.split("/").pop() ?? "").trim();
	return n ? /^[0-9a-f]{32,}(\.\w+)?$/i.test(n) ? t(e.src) ?? "图库里的图" : n : "没有贴图";
}
var vy = "场景物件", yy = "数据图层", by = (e) => `grp:${e.join("\0")}`;
function xy(e, t) {
	let n = e.filter(cy), r = !!dy(t.q), i = (e) => t.found?.get(e) ?? t.open.has(e), a = (e) => t.found?.get(e) === !1, o = new Map(n.map((e) => [e.id, e])), s = /* @__PURE__ */ new Map(), c = (e) => {
		let n = s.get(e);
		return n || (n = Ee(e, t.hidden), s.set(e, n)), n;
	}, l = (e, n, r) => {
		let o = ly(e, t.colors.get(e.id) ?? ""), s = Pe(e), l = c(e), u = !!dy(n), d = (r, i, a) => r.filter((t) => i || my(fy(e, t), n)).map((n) => {
			let r = py(e, n);
			return {
				kind: "item",
				key: r.key,
				layerId: e.id,
				item: r,
				ind: a,
				...Ze(e, n, t.hidden)
			};
		}), f = (r, o, s) => {
			let c = gy(e.id, r.id), p = o || my(r.name, n), m = i(c), h = m || u && !p ? [...r.children.flatMap((e) => f(e, p, s + 1)), ...d(r.own, p, s + 1)] : [];
			if (u && !p && !h.length) return [];
			let g = m || h.length > 0;
			return g && !h.length && h.push({
				kind: "empty",
				key: `empty:${c}`,
				text: "这一类没有要素"
			}), a(c) ? [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: hy(e, r),
				open: !1,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}] : [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: hy(e, r),
				open: g,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}, ...h];
		}, p = my(o.name, n), m = i(e.id), h = m || u && !p ? [...s.top.flatMap((e) => f(e, p, r + 1)), ...d(s.loose, p, r + 1)] : [];
		return u && !p && !h.length ? [] : (m && !h.length && h.push({
			kind: "empty",
			key: `empty:${e.id}`,
			text: "这一层没有要素"
		}), [{
			kind: "layer",
			key: `layer:${e.id}`,
			row: o,
			open: !a(e.id) && (m || u && !p),
			tri: l.layer,
			hasCats: s.top.length > 0,
			ind: r,
			exclusive: !!e.meta?.exclusive
		}, ...a(e.id) ? [] : h]);
	}, u = (e) => {
		let t = e.map((e) => c(o.get(e)).layer);
		return !t.length || t.every((e) => e === "on") ? "on" : t.every((e) => e === "off") ? "off" : "mixed";
	}, d = ay(n), f = !!t.tiles && t.tiles.rows.length > 0 || !!t.pins && t.pins.rows.length > 0, p = [...d.groups], m = p.find((e) => e.name === "场景物件" && e.path.length === 1);
	f && !m && (m = {
		name: vy,
		path: [vy],
		layers: [],
		children: []
	}, p.push(m)), m && d.root.length && p.unshift({
		name: yy,
		path: [yy],
		layers: d.root,
		children: []
	});
	let h = m ? [] : d.root, g = [], _ = (e) => [...e.layers, ...e.children.flatMap(_)], v = (e) => {
		let n = t.tiles, o = n.hiddenKey, s = (e) => my(e, t.q), c = n.rows.filter((e) => !r || s(e.name) || s("图块"));
		if (r && !c.length) return [];
		let l = !a(o) && (i(o) || r && !s("图块") && c.length > 0), u = [{
			kind: "tiles",
			key: `tiles:${o}`,
			open: l,
			on: !t.hidden.has(o),
			count: n.rows.length,
			missing: n.missing,
			ind: e
		}];
		if (l) for (let t of c) u.push({
			kind: "tile",
			key: `tile:${t.id}`,
			id: t.id,
			name: t.name,
			ind: e + 1
		});
		return u;
	}, y = (e) => {
		let n = t.pins;
		if (!n || !n.rows.length) return [];
		let o = (e) => my(e, t.q), s = n.rows.filter((e) => !r || o(e.name) || o("笔记图钉"));
		if (r && !s.length) return [];
		let c = !a(n.hiddenKey) && (i(n.hiddenKey) || r && !o("笔记图钉") && s.length > 0), l = [{
			kind: "pins",
			key: `pins:${n.hiddenKey}`,
			open: c,
			count: n.rows.length,
			ind: e
		}];
		if (c) for (let t of s) l.push({
			kind: "pin",
			key: `pin:${t.id}`,
			id: t.id,
			name: t.name,
			gone: t.gone,
			ind: e + 1
		});
		return l;
	}, b = (e, n) => {
		let i = _(e), s = r && my(e.name, t.q), c = e.layers.flatMap((e) => l(o.get(e), s ? "" : t.q, n + 1)), d = [], p = g.length;
		for (let t of e.children) b(t, n + 1);
		d.push(...g.splice(p));
		let h = m === e && f ? [...t.tiles && t.tiles.rows.length ? v(n + 1) : [], ...y(n + 1)] : [];
		if (r && !s && !c.length && !d.length && !h.length) return;
		let x = by(e.path), S = !a(x) && (!t.closedGroups?.has(x) || r), C = e.layers.some((e) => o.get(e)?.meta?.exclusive);
		g.push({
			kind: "group",
			key: x,
			name: e.name,
			path: e.path,
			ind: n,
			open: S,
			tri: u(i),
			layerIds: i,
			exclusive: C,
			scene: m === e
		}), S && g.push(...c, ...d, ...h);
	};
	for (let e of p) b(e, 0);
	for (let e of h) g.push(...l(o.get(e), t.q, 0));
	return g;
}
function Sy(e, t, n) {
	if (!n.size) return null;
	if (t) {
		if (n.has(e.id)) return "above";
		for (let r = t.parent; r; r = r.parent) if (n.has(gy(e.id, r.id))) return "above";
	}
	return n.has(t ? gy(e.id, t.id) : e.id) ? "own" : null;
}
// src/ui/map-next/tile-tools.ts
var Cy = /^(trpg-asset\/|https?:|data:|blob:)/, wy = Fe("map-tile-tools", () => {
	let e = c(), t = Ey(), r = ft(), i = nt(), a = Ke({
		src: "",
		name: "",
		natW: 0,
		natH: 0,
		state: "none",
		why: "",
		sizeMode: "orig",
		w: 140,
		h: 140,
		unit: "px",
		rotation: 0,
		continuous: !1,
		lock: !0,
		cardSize: null,
		note: ""
	}), o = P(null), s = P(null);
	function l(t) {
		let n = e.tileOf(t.id)?.name;
		return _y({
			src: t.src,
			...typeof n == "string" && n.trim() ? { name: n.trim() } : {}
		}, e.assetNameOf);
	}
	let u = z(() => t.active === "draw" && t.dMode === "tile"), f = z(() => {
		let t = e.selected;
		return t && t.kind === "tile" ? e.sceneTiles.find((e) => e.id === t.id) ?? null : null;
	}), m = z(() => t.active === "draw" && t.dMode === "select" && !!f.value && !e.readOnly), g = z(() => e.cellPx), v = z(() => e.current ? _(e.current) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	});
	async function y(e, t = "") {
		a.src = e, a.name = t || l({
			id: "",
			src: e
		}), a.state = "loading", a.why = "";
		try {
			let t = Cy.test(e) ? await i.svc().assets.url(e) : null;
			if (!t) throw Error("这张贴图现在读不到");
			let n = await x(t, e);
			return a.src === e && (a.natW = n.w, a.natH = n.h, a.state = "ready", !0);
		} catch (t) {
			return a.src === e && (a.state = "failed", a.why = t instanceof Error ? t.message : String(t)), !1;
		}
	}
	async function b(e) {
		let t = await y(e.copy ?? e.src, e.name), n = d(e.settings.defaultSize);
		return a.cardSize = t ? n : null, a.note = "", t ? n ? n.unit === "grid" && !g.value ? (a.sizeMode = "orig", a.note = "网格没校准，按原图大小放", !0) : (a.sizeMode = "custom", a.unit = n.unit === "grid" ? "grid" : "px", a.w = n.width, a.h = n.height, !0) : (a.sizeMode = "orig", !0) : !1;
	}
	function x(e, t) {
		return new Promise((n, r) => {
			if (/\.(webm|mp4|m4v|ogv|mov)(\?|#|$)/i.test(t)) {
				let t = document.createElement("video");
				t.preload = "metadata", t.muted = !0, t.onloadedmetadata = () => {
					n({
						w: t.videoWidth || 256,
						h: t.videoHeight || 256
					}), t.removeAttribute("src"), t.load();
				}, t.onerror = () => r(/* @__PURE__ */ Error("这段视频读不出来")), t.src = e;
			} else {
				let t = new Image();
				t.onload = () => n({
					w: t.naturalWidth || 256,
					h: t.naturalHeight || 256
				}), t.onerror = () => r(/* @__PURE__ */ Error("这张图读不出来")), t.src = e;
			}
		});
	}
	let C = z(() => {
		if (a.state !== "ready") return null;
		if (a.sizeMode === "orig") return {
			width: a.natW,
			height: a.natH
		};
		let e = Number(a.w), t = Number(a.h);
		if (!(e > 0) || !(t > 0)) return null;
		let n = a.unit === "grid" ? g.value : 1;
		return n ? {
			width: e * n,
			height: t * n
		} : null;
	}), w = z(() => !!C.value && !e.readOnly), T = (e) => e instanceof Error ? e.message : String(e);
	async function E(n, i = !1) {
		let s = C.value;
		if (!s) return !1;
		let c = n;
		if (t.snapOn && !i) {
			let e = t.snapped({
				x: n.x - s.width / 2,
				y: n.y - s.height / 2
			}, i);
			c = {
				x: e.x + s.width / 2,
				y: e.y + s.height / 2
			};
		}
		let l = e.levels.length > 1 && e.level ? [e.level._id] : [], u = e.sceneTiles.filter((e) => e.order[0] === 0).reduce((e, t) => Math.max(e, t.order[1]), 0), d = ye();
		try {
			let n = await e.addTile(ge({
				id: d,
				src: a.src,
				cx: c.x,
				cy: c.y,
				width: s.width,
				height: s.height,
				rotation: a.rotation,
				levels: l,
				sort: u + 1
			}, v.value));
			o.value = n.key ?? d;
			for (let e of n.notes) r.push("info", e);
			return a.continuous || t.setDrawMode("select"), e.select("tile", d), !0;
		} catch (e) {
			return r.push("error", `没放成：${T(e)}`), !1;
		}
	}
	let D = L(null), O = (t) => e.tileOf(t);
	async function ee(t, n) {
		let i = O(t);
		if (!i) return r.push("error", "没改成：这个图块已经不在图上了"), !1;
		try {
			return await e.editTiles([{
				id: t,
				patch: B(i, v.value, n)
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${T(e)}`), !1;
		}
	}
	let te = () => f.value;
	function k(t) {
		let n = e.sceneTiles.find((e) => e.id === t) ?? null;
		return n || r.push("error", "没改成：这个图块已经不在图上了"), n;
	}
	let ne = async (e, t) => {
		let n = k(e);
		return !!n && await ee(e, V(n, t));
	}, re = async (e, t, n) => {
		let r = k(e);
		return !!r && await ee(e, Oe(r, t, n));
	}, A = async (e, t, n) => {
		let r = k(e);
		return !!r && await ee(e, Ve(r, t, n));
	};
	function j(e, t, n) {
		let r = te();
		if (!r) return;
		let i = n ? g.value ?? 10 : 1;
		ee(r.id, {
			...r,
			x: r.x + e * i,
			y: r.y + t * i,
			px: r.px + e * i,
			py: r.py + t * i
		});
	}
	async function ie(t, n) {
		let i = k(t);
		if (!i) return !1;
		let a = Math.min(1, Math.max(0, Math.round(n * 100) / 100));
		try {
			return await e.editTiles([{
				id: i.id,
				patch: { alpha: a }
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${T(e)}`), !1;
		}
	}
	let ae = z(() => {
		let t = te();
		return t ? e.sceneTiles.filter((n) => n.order[0] === t.order[0] && (!n.levels.length || !e.level || n.levels.includes(e.level._id))).map((e) => ({
			id: e.id,
			sort: e.order[1]
		})) : [];
	}), oe = z(() => e.current ? S(e.current, e.level?._id) : null), se = z(() => {
		let e = te();
		return e ? le(e.order[0], oe.value) : null;
	});
	async function ce(t) {
		let n = te(), i = oe.value;
		if (!n || i === null || se.value === t) return !1;
		try {
			return await e.editTiles([{
				id: n.id,
				patch: { elevation: h(t, i) }
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${T(e)}`), !1;
		}
	}
	let ue = (e) => {
		let t = te();
		return !!t && n(ae.value, t.id, e).length > 0;
	};
	async function de(t) {
		let i = te();
		if (!i) return !1;
		let a = n(ae.value, i.id, t);
		if (!a.length) return !1;
		try {
			return await e.editTiles(a.map((e) => ({
				id: e.id,
				patch: { sort: e.sort }
			}))), !0;
		} catch (e) {
			return r.push("error", `没改成：${T(e)}`), !1;
		}
	}
	async function fe(t) {
		let n = k(t), i = n ? O(n.id) : null;
		if (!n || !i) return !1;
		let a = ye();
		try {
			return await e.addTile(p(i, a, g.value ?? 20, n.order[1] + 1)), e.select("tile", a), !0;
		} catch (e) {
			return r.push("error", `没复制成：${T(e)}`), !1;
		}
	}
	async function pe(t) {
		let n = k(t);
		if (!n) return !1;
		let i = !1, a = async (t) => {
			let a = e.undoMark();
			try {
				await e.deleteTiles([n.id], { withNotes: t }), e.selected?.id === n.id && e.clearSelection(), i && e.undoToast("已删除这件图块", a);
			} catch (e) {
				r.push("error", `没删成：${T(e)}`);
			}
		};
		try {
			return i = await gh([{
				kind: "embedded",
				scene: e.current?._id ?? "",
				field: "tiles",
				id: n.id
			}], "删除这件图块？", a), !0;
		} catch (e) {
			return r.push("error", `没删成：${T(e)}`), !1;
		}
	}
	async function me(n) {
		let r = k(n);
		r?.src && (a.sizeMode = "orig", a.rotation = 0, t.setDrawMode("tile"), e.clearSelection(), await y(r.src));
	}
	function he(n) {
		let r = f.value;
		if (e.readOnly || t.dMode !== "select" || !r) return !1;
		let i = n.ctrlKey || n.metaKey;
		if (!i && (n.key === "Delete" || n.key === "Backspace")) return pe(r.id), !0;
		if (!i && n.code === "BracketLeft") return de(n.shiftKey ? "bottom" : "down"), !0;
		if (!i && n.code === "BracketRight") return de(n.shiftKey ? "top" : "up"), !0;
		if (i && n.key.toLowerCase() === "d") return n.preventDefault(), fe(r.id), !0;
		let a = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[n.key];
		return !i && a ? (n.preventDefault(), j(a[0], a[1], n.shiftKey), !0) : !1;
	}
	return {
		pen: a,
		live: D,
		alphaPreview: s,
		labelOf: l,
		penSize: C,
		penReady: w,
		placing: u,
		adjusting: m,
		selTile: f,
		cell: g,
		rect: v,
		justPlaced: o,
		setTexture: y,
		applyPicked: b,
		measure: x,
		place: E,
		commitGeom: ee,
		setRot: ne,
		setSizeOf: re,
		setCentre: A,
		nudge: j,
		setAlpha: ie,
		stack: de,
		canStack: ue,
		band: se,
		fgElev: oe,
		setBand: ce,
		copy: fe,
		remove: pe,
		reuse: me,
		clearPlaced: () => {
			o.value = null;
		},
		onKey: he
	};
}), Ty = Fe("wall-select", () => {
	let e = c(), t = vc(), n = z(() => {
		if (e.multi.length >= 2) return e.multi.every((e) => e.kind === "wall") ? e.multi.map((e) => e.id) : [];
		let t = e.pickedThing;
		return t?.startsWith("walls:") ? [t.slice(6)] : [];
	}), r = z(() => {
		if (!n.value.length) return [];
		let e = new Set(n.value);
		return t.walls().filter((t) => e.has(t._id));
	}), i = z(() => n.value.length === 1 ? r.value[0] ?? null : null), a = L(null), o = L(null), s = L([]), l = () => {
		a.value = null, o.value = null, s.value = [];
	};
	E(() => n.value.join(), l);
	function u(t) {
		e.clearMulti(), t ? e.openSceneObject("walls", t) : e.clearSelection();
	}
	function d(t) {
		if (t.length < 2) return u(t[0] ?? null);
		e.clearSelection(), e.setMulti(t.map((e) => ({
			kind: "wall",
			id: e
		})));
	}
	async function f() {
		if (e.readOnly || !n.value.length) return !1;
		if (a.value) {
			let e = a.value;
			return a.value = null, t.merge(e);
		}
		let r = [...n.value];
		return await t.removeWalls(r) ? (u(null), !0) : !1;
	}
	return {
		ids: n,
		walls: r,
		one: i,
		dot: a,
		cut: o,
		preview: s,
		reset: l,
		select: u,
		selectMany: d,
		remove: f,
		copy: () => n.value.length && !e.readOnly ? t.copyWalls(n.value) : Promise.resolve(!1)
	};
}), Ey = Fe("map-tools", () => {
	let t = c(), n = ar(), r = y(), i = ft(), a = Ke({
		mode: "none",
		phase: "loading",
		viewportReady: !1,
		hasVector: !1,
		canvasW: 0,
		narrow: !1
	}), o = L(null), l = z(() => t.current?.width ?? 0), u = z(() => {
		let e = t.base.kind;
		return a.mode === "base" && a.phase === "ready" && (e === "image" || e === "canvas") && !!t.current?.width && !!t.current.height;
	});
	function d(e) {
		let r = (e) => ({
			ok: !1,
			reason: e
		});
		if (n.onMap) return r("正在挑东西，先收尾或取消");
		if (a.mode === "blank" && e === "draw") return t.readOnly ? r(yg) : t.current?.width && t.current.height ? {
			ok: !0,
			reason: ""
		} : r(_g);
		if (a.mode !== "base") return r(_g);
		let i = !!(t.current?.width && t.current.height);
		return a.phase === "unsupported" && !a.hasVector && !(e === "draw" && i) ? r(vg) : e === "measure" ? a.viewportReady ? {
			ok: !0,
			reason: ""
		} : r(_g) : t.readOnly ? r(e === "draw" ? yg : bg) : e === "draw" ? i ? {
			ok: !0,
			reason: ""
		} : r(xg) : u.value ? {
			ok: !0,
			reason: ""
		} : r(Sg);
	}
	let f = z(() => Dh(Uh)), p = z(() => Oh(Uh, Uh.activeToolSetId)), m = z(() => p.value.tools.map(vh)), h = (e) => {
		f.value.some((t) => t.id === e) && Wh({
			...Uh,
			activeToolSetId: e
		});
	}, g = P(null), _ = P(!1), v = P(0), x = Ke({
		measure: !0,
		draw: !1,
		grid: !1
	}), S = z(() => !!g.value && !x[g.value]), C = () => {
		g.value && (x[g.value] = !x[g.value]);
	}, w = P([]), T = P([]), D = P(!1), O = P(null), ee = P(void 0), te = P("center"), k = z(() => t.gridOn), re = z(() => !!k.value), A = z(() => re.value ? te.value : "free");
	function j(e) {
		e !== "free" && !re.value ? i.push("info", Cg) : te.value = e;
	}
	function ie(e) {
		let t = k.value;
		return A.value === "free" || !t ? e : ke(t, e, A.value);
	}
	let ae = z(() => !D.value && O.value && w.value.length ? [...w.value, O.value] : w.value);
	function oe(e) {
		let n = ne(t.sceneObjects.paint.filter((e) => e.collection === "tokens"), e.x, e.y, 0)[0], r = n && t.current ? Ge().spot(t.current._id, n.id)?.token : null;
		return r ? Number(r.elevation ?? 0) : N(t.current, t.level?._id);
	}
	let se = z(() => Zv(ae.value, k.value, l.value, ee.value, ae.value.length > 1 ? {
		from: oe(ae.value[0]),
		to: oe(ae.value.at(-1))
	} : null)), ce = z(() => g.value === "measure" && w.value.length > 0 && !D.value), le = z(() => Math.max(0, w.value.length - 1)), ue = 0;
	E([ae, k], async () => {
		let e = ++ue, n = k.value, r = t.measureRule;
		if (!n || !r || ae.value.length < 2) ee.value = void 0;
		else try {
			let t = await r(n, ae.value);
			e === ue && (ee.value = t);
		} catch {
			e === ue && (ee.value = void 0);
		}
	});
	function de() {
		w.value = [], T.value = [], D.value = !1, O.value = null, ee.value = void 0;
	}
	let fe = (e) => {
		O.value = ie(e);
	};
	function pe(e) {
		let t = ie(e);
		T.value = [], D.value ? (w.value = [t], D.value = !1) : w.value = [...w.value, t];
	}
	function me(e) {
		T.value = [], D.value = !1, w.value = [ie(e)];
	}
	function he(e) {
		if (!w.value.length) return;
		let t = ie(e);
		w.value = [w.value[0], t], T.value = [], D.value = !0, O.value = null;
	}
	function ge() {
		let e = w.value[w.value.length - 1];
		e && (T.value = [...T.value, e], w.value = w.value.slice(0, -1), D.value = !1, O.value = null);
	}
	function _e() {
		let e = T.value[T.value.length - 1];
		e && (T.value = T.value.slice(0, -1), w.value = [...w.value, e]);
	}
	let ye = () => {
		w.value.length >= 2 && (D.value = !0, T.value = [], O.value = null);
	}, M = z(() => w.value.length > 0), be = z(() => T.value.length > 0), F = P("area"), I = P("area"), Ce = P(null), we = L(null), Te = Ke({
		point: "common",
		line: "common",
		area: "common"
	}), Ee = Ke({
		point: {},
		line: {},
		area: {}
	}), Oe = (e) => g_(e, Te[e], ot(e)), Ae = (e) => {
		let t = Oe(e);
		return t.find((t) => t.name === Ee[e][Te[e]]) ?? t[0] ?? null;
	}, je = Ke({
		point: z(() => Ae("point")?.name ?? ""),
		line: z(() => Ae("line")?.name ?? ""),
		area: z(() => Ae("area")?.name ?? "")
	}), Me = Ke({
		point: C_("point"),
		line: C_("line"),
		area: C_("area")
	}), Ne = z(() => Me.point.icon ? "icon" : "dot"), Pe = null, Fe = "trpg-map-pen-icons", Ie = P((() => {
		try {
			let e = JSON.parse(localStorage.getItem(Fe) ?? "[]");
			return Array.isArray(e) ? e.map(s).filter((e) => !!e).slice(0, 5) : [];
		} catch {
			return [];
		}
	})());
	function Le(e) {
		if (!e) Me.point.icon && (Pe = Me.point.icon), delete Me.point.icon;
		else {
			Me.point.icon = e, Pe = e, Ie.value = [e, ...Ie.value.filter((t) => t.src !== e.src)].slice(0, 5);
			try {
				localStorage.setItem(Fe, JSON.stringify(Ie.value));
			} catch {}
		}
	}
	function Re() {
		return Pe ? (Me.point.icon = Pe, !0) : !1;
	}
	let ze = z(() => {
		let e = je.point, n = __("point", e), r = t.sceneLayers.find((e) => e.origin?.type === "drawn" && e.kind === n), i = r ? s(r.style.categoryIcons?.[e]) : void 0;
		return i ? {
			name: e,
			icon: i
		} : null;
	}), Be = Ke({
		point: [],
		line: [],
		area: []
	}), Ve = P(!1), Ue = P(!0), R = j_(t, vc), qe = P("line"), Je = z(() => g.value === "draw" && (F.value === "line" || F.value === "area") ? Ae(I.value)?.wall ?? null : null), Ye = z(() => qe.value === "free" && !A_(Je.value) && g.value === "draw" && (F.value === "line" || F.value === "area" && !!Je.value)), Xe = P(!1), Ze = z(() => g.value === "draw" && (!!Je.value || F.value === "select" && Xe.value)), $e = 1, B = P([]), V = P([]), tt = P(!1), nt = P(null), rt = z(() => Ue.value && re.value), it = z(() => g.value === "draw" && F.value !== "select" && F.value !== "tile" && I.value !== "point" ? B.value.length : 0), at = z(() => t.allLayers.filter((e) => e.origin?.type === "drawn").flatMap((e) => e.features.map((t) => ({
		kind: y_(t.geometry),
		category: b(e, t),
		difficult: t.properties[bs] === !0
	})))), ot = (e) => {
		let t = b_(e, at.value);
		return [...t, ...Be[e].filter((n) => !t.includes(n) && !l_[e].some((e) => e.name === n))];
	}, st = (e) => [...l_[e].map((e) => e.name), ...ot(e)];
	function ct(e) {
		e && !re.value ? i.push("info", Cg) : Ue.value = e;
	}
	let lt = () => ct(!rt.value), ut = (e) => re.value && Ue.value !== e;
	function dt(e) {
		F.value !== e && (kt(() => dt(e)) || (it.value > 0 && In(wg), Xe.value = e === "select" && !!Je.value, R.clear(), B.value = [], V.value = [], W.value = null, Ve.value = !1, F.value = e, e !== "select" && e !== "tile" && (I.value = e)));
	}
	function pt(e, t) {
		let n = [Te[e], ...h_(e)].find((n) => g_(e, n, ot(e)).some((e) => e.name === t));
		!n || n === Te[e] && Ae(e)?.name === t || e === I.value && kt(() => pt(e, t)) || gt(e, () => {
			Te[e] = n, Ee[e][n] = t;
		});
	}
	function ht(e, t) {
		Te[e] !== t && (e === I.value && kt(() => ht(e, t)) || gt(e, () => {
			Te[e] = t, Ve.value = !1;
		}));
	}
	function gt(e, t) {
		let n = Ae(e)?.wall;
		t();
		let r = Ae(e)?.wall;
		e === I.value && n !== r && ((n || r) && B.value.length && (In(wg), B.value = [], V.value = []), R.clear());
	}
	let _t = (e, t) => {
		Object.assign(Me[e], t);
	}, vt = () => {
		Ve.value = !0;
	}, yt = () => {
		Ve.value = !1;
	};
	function bt(e, t) {
		let n = v_(t);
		return n ? (st(e).includes(n) || (Be[e] = [...Be[e], n]), Ve.value = !1, n) : null;
	}
	function xt(e) {
		let t = bt(I.value, e);
		if (!t) return;
		let n = I.value, r = l_[n].some((e) => e.name === t) ? "common" : "custom";
		Te[n] = r, Ee[n][r] = t;
	}
	function St(e) {
		let n = t.current, r = t.level;
		if (!n) return [];
		let i = r && t.levels.length > 1 ? r._id : void 0, a = t.allLayers.find((t) => t.scene === n._id && t.level === i && t.source?.key === `drawn:${e}`);
		return a ? a.features.map((e) => String(e.properties?.name ?? "")) : [];
	}
	function Ct(e) {
		dt("select"), nt.value = null, O.value = null, tt.value = !1, yn(e);
	}
	function wt(e, t) {
		let n = O_(k.value, e, rt.value, t);
		return tt.value = n.snapped, n.pt;
	}
	function Tt(e, t, n) {
		$e = n;
		let r = Je.value;
		if (!r) return wt(e, t);
		let i = R.snap(e, r, {
			alt: t,
			zoom: n,
			grid: rt.value,
			chain: B.value
		});
		return tt.value = !t && i !== e, i;
	}
	let Et = !1, Dt = null, Ot = () => !!R.origin.value && !A_(R.origin.value.preset) && B.value.length >= 2;
	function kt(e) {
		return Ot() ? (Kt().then((t) => {
			t && e();
		}), !0) : !1;
	}
	let At = L(null), jt = L(null), Mt = z(() => g.value === "draw" && F.value === "line" && A_(Je.value) ? Je.value : null), H = z(() => Ye.value || !!Mt.value), Nt = () => R.origin.value ?? (t.current ? {
		scene: t.current._id,
		level: t.level?._id ?? null
	} : null), Pt = (e, t) => ({
		at: e,
		tolerance: 12 / $e,
		grid: rt.value && !t
	}), Ft = z(() => {
		let e = Mt.value, t = Nt(), n = jt.value, r = At.value, i = B.value[0];
		if (!e || !t) return null;
		let a;
		if (n) a = {
			from: Tt(n.from, n.alt, $e),
			to: Tt(n.to, n.alt, $e)
		};
		else if (!r) return null;
		else if (i) a = {
			from: i,
			to: Tt(r.p, r.alt, $e)
		};
		else if (r.alt) return null;
		else a = { at: r.p };
		let o = vc().previewDoorway(a, e, Pt(t, !!(n?.alt ?? r?.alt)));
		return o ? "error" in o ? {
			...o.ghost,
			taken: [],
			why: os[o.error]
		} : {
			...o.door,
			taken: o.path ?? [],
			why: ""
		} : null;
	});
	async function It(e, t) {
		let n = R.origin.value;
		if (n && !Et && A_(n.preset)) {
			Et = !0;
			try {
				let r = await vc().addDoorway(e, n.preset, {
					...Pt(n, t),
					locked: R.options.locked
				});
				if (!r) return;
				if ("error" in r) {
					r.error !== "failed" && (R.note.value = os[r.error]);
					return;
				}
				B.value = [], V.value = [], R.clear(), Jt(r.id);
			} finally {
				Et = !1;
			}
		}
	}
	function Lt(e, t, n) {
		R.note.value = "";
		let r = B.value[0];
		if (r) {
			let n = Tt(e, t, $e);
			Math.hypot(n.x - r.x, n.y - r.y) >= 2 && It({
				from: r,
				to: n
			}, t);
			return;
		}
		R.begin(n);
		let i = Nt();
		!t && i && vc().previewDoorway({ at: e }, n, Pt(i, t)) ? It({ at: e }, t) : (V.value = [], B.value = [Tt(e, t, $e)]);
	}
	function Rt(e, t, n) {
		let r = Mt.value;
		jt.value = null, r && !Et && (R.note.value = "", R.begin(r), B.value = [], It({
			from: Tt(e, n, $e),
			to: Tt(t, n, $e)
		}, n));
	}
	let zt = "wall";
	E(Je, (e) => {
		e && F.value === "line" && (zt = e);
	});
	function Bt() {
		if (g.value !== "draw" && Vn("draw"), g.value !== "draw") return;
		dt("line"), ht("line", "tactic");
		let e = Oe("line").find((e) => e.wall === zt);
		e && pt("line", e.name);
	}
	let Vt = (e) => {
		i.push("info", os[e]);
	}, Ht = z(() => Je.value ? Ot() : E_(I.value, it.value)), Ut = L(null), Wt;
	function Gt(e) {
		Ut.value = [...e], clearTimeout(Wt), Wt = setTimeout(() => {
			Ut.value = null;
		}, 700);
	}
	function Kt() {
		return Dt ??= qt().finally(() => {
			Dt = null;
		});
	}
	async function qt() {
		let e = R.origin.value;
		if (!e || Et) return !1;
		let t = [...B.value];
		if (t.length < 2 || e.owner !== (De().owner?.ownerKey ?? "")) return B.value = [], V.value = [], R.clear(), t.length < 2;
		Et = !0;
		try {
			let n = e.preset === "oneway" ? I.value === "area" ? { area: R.options.side.area } : { line: R.options.side.line } : void 0;
			return await vc().drawWalls(t, e.preset, {
				at: e,
				...n ? { side: n } : {}
			}) ? (B.value = [], V.value = [], R.clear(), R.options.continuous[Te[I.value]] && Gt(t), !0) : !1;
		} finally {
			Et = !1;
		}
	}
	function Jt(e = "") {
		O.value = null, tt.value = !1, !R.options.continuous[Te[I.value]] && (dt("select"), e && t.openSceneObject("walls", e));
	}
	function Yt(e, t, n) {
		if (Ye.value || Et) return;
		if (A_(n)) {
			$e = t.zoom, Lt(e, t.alt, n);
			return;
		}
		let r = Tt(e, t.alt, t.zoom), i = B.value.at(-1);
		R.note.value = "", i ? Math.hypot(r.x - i.x, r.y - i.y) < 2 || (V.value = [], B.value.length >= 3 && t.toFirst !== null && k_(t.toFirst, t.touch) ? (B.value = [...B.value, B.value[0]], Kt().then((e) => {
			e && Jt();
		})) : B.value = [...B.value, r]) : (R.begin(n), V.value = [], B.value = [r]);
	}
	function Xt(e, t) {
		let n = Je.value, r = Vo(e, 5 / t);
		r.length < 2 || Et || (n && R.begin(n), V.value = [], B.value = r, $t());
	}
	function U(e, t) {
		if (F.value === "select" || F.value === "tile") return;
		let n = Je.value;
		if (n) {
			Yt(e, {
				...t,
				zoom: t.zoom ?? $e
			}, n);
			return;
		}
		if (Ye.value) return;
		if (a.mode === "base" && !u.value) {
			i.push("info", `${xg}；现在只能画战术类型的墙`);
			return;
		}
		if (!Ae(I.value)) {
			i.push("info", "先新建一个类型，再画");
			return;
		}
		let r = wt(e, t.alt);
		I.value === "point" ? en(Qt("point", [r]), [r]) : I.value === "area" && B.value.length >= 3 && t.toFirst !== null && k_(t.toFirst, t.touch) ? $t() : (V.value = [], B.value = [...B.value, r]);
	}
	let Zt = (e) => {
		let t = JSON.parse(JSON.stringify(Me[e]));
		return t.icon || delete t.icon, t;
	};
	function Qt(e, n) {
		let r = Ae(e);
		if (!r) return i.push("info", "先新建一个类型，再画"), null;
		let a = r.name, o = r.layer;
		try {
			let i = t.drawFeature(o, D_(e, n), {
				name: T_(w_(a), St(o)),
				category: a,
				[We]: Zt(e),
				...r.difficult ? { [bs]: !0 } : {}
			});
			return t.select(o, i), i;
		} catch (e) {
			return i.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), null;
		}
	}
	function $t() {
		let e = I.value;
		if (Je.value) {
			Ot() && Kt().then((e) => {
				e && Jt();
			});
			return;
		}
		if (e === "point" || F.value === "select" || F.value === "tile" || !E_(e, B.value.length)) return;
		let t = [...B.value], n = Qt(e, t);
		B.value = [], V.value = [], en(n, e === "area" ? [...t, t[0]] : t);
	}
	function en(e, n) {
		e && (O.value = null, tt.value = !1, nt.value = null, R.options.continuous[Te[I.value]] ? (t.clearSelection(), Gt(n)) : (dt("select"), yn(e), matchMedia("(pointer: coarse)").matches || (Ce.value = e)));
	}
	let tn = () => {
		V.value = [...V.value, ...[...B.value].reverse()], B.value = [], R.note.value = "";
	};
	function nn() {
		let e = B.value[B.value.length - 1];
		e && (V.value = [...V.value, e], B.value = B.value.slice(0, -1));
	}
	function rn() {
		let e = V.value[V.value.length - 1];
		e && (V.value = V.value.slice(0, -1), B.value = [...B.value, e]);
	}
	function an() {
		let e = t.selected;
		e && e.kind !== "party" && e.id.includes("/") && !t.featureAt(e.id) && t.clearSelection();
	}
	function on(e) {
		let t = (e) => e.slice(0, Math.max(0, e.indexOf("/"))), n = W.value;
		e.key && n && t(e.key) !== t(n) && e.key.slice(t(e.key).length) === n.slice(t(n).length) && (W.value = e.key);
		for (let t of e.notes) i.push("info", t);
	}
	let sn = (e) => {
		if (W.value && e.length) {
			let t = W.value;
			for (let [n, r] of e) t = t.split(n).join(r);
			W.value = t;
		}
	};
	async function cn() {
		try {
			sn((await t.undoDraw()).rekeyed);
		} catch (e) {
			i.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function ln() {
		try {
			sn((await t.redoDraw()).rekeyed);
		} catch (e) {
			i.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function un() {
		B.value.length ? nn() : (V.value = [], await cn(), an());
	}
	async function dn() {
		V.value.length ? rn() : B.value.length || (await ln(), an());
	}
	let fn = z(() => B.value.length > 0 || t.drawHistory.past.length > 0), pn = z(() => V.value.length > 0 || B.value.length === 0 && t.drawHistory.future.length > 0), W = P(null), mn = P(null), hn = P(!1), gn = P(!1);
	E(W, () => {
		mn.value = null;
	});
	let _n = z(() => {
		let e = W.value, n = e ? t.featureAt(e) : null;
		return !e || !n ? null : {
			key: e,
			kind: y_(n.feature.geometry),
			name: Qe(n.layer, n.feature) || "未命名",
			layerName: n.layer.name,
			moved: t.featureMoved(e),
			hasNote: mt(n.feature.properties.note).length > 0,
			style: Se(n.feature.properties._style) ?? {},
			follow: xe(n.layer, n.feature, qg(t.sceneLayers).get(n.layer.id) ?? Wg[0])
		};
	});
	E(_n, (e) => {
		W.value && !e && (W.value = null);
	});
	let vn = (e) => {
		g.value === "draw" && F.value === "select" && (W.value = null, t.select("tile", e));
	}, yn = (n) => {
		if (g.value !== "draw" || F.value !== "select") return;
		W.value = n;
		let r = n ? t.featureAt(n) : null;
		n && r ? t.select(e(r.layer), n) : t.clearSelection();
	};
	E(() => t.selected?.id ?? null, (e) => {
		if (g.value !== "draw" || F.value !== "select") return;
		let n = e ? t.paneOf(t.selected) : null, r = n?.kind === "feature" ? n.id : null;
		W.value !== r && (W.value = r);
	});
	let bn = z(() => F.value === "select" ? _n.value?.kind ?? null : I.value);
	function xn(e, n) {
		try {
			on(t.editFeatureProps(e, { [We]: n }));
		} catch (e) {
			i.push("error", `没能改外观：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Sn(e) {
		let n = t.featureAt(e), r = t.base;
		if (!n || !r || !n.feature.geometry) return null;
		let i = ve(r, n.layer);
		return i ? {
			geometry: n.feature.geometry,
			toPx: i,
			fromPx: et(r, n.layer)
		} : null;
	}
	function Cn(e, n) {
		try {
			on(t.reshapeFeature(e, n));
		} catch (e) {
			i.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function wn() {
		let e = W.value;
		if (e && _n.value?.moved) try {
			on(t.restoreFeatureAt(e));
		} catch (e) {
			i.push("error", `没能恢复：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	let Tn = 0, En = () => {
		Tn &&= (i.dismiss(Tn), 0);
	};
	function Dn(e) {
		let n = t.featureAt(e);
		if (!n || t.readOnly) return;
		let r = Qe(n.layer, n.feature) || "未命名", a = mt(n.feature.properties.note).length > 0, o = t.heldOf({
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}), s = o.map((e) => e.note).filter((e) => t.visibleById.has(e)), c = (n) => {
			let o = t.undoMark();
			try {
				t.deleteFeatureAt(e, { withNotes: n });
			} catch (e) {
				i.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			W.value === e && (W.value = null), En(), t.undoToast(Eg(r, a && !n), o, s.length && !n ? { actions: [{
				label: "看笔记",
				run: () => t.spotNotes(s)
			}] } : {});
		};
		!o.length && !a ? c(!1) : gh([{
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}], `删除「${r}」？`, c).catch((e) => i.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	async function On() {
		let e = t.multi.length;
		if (t.readOnly || e < 2) return;
		if (t.multi.some((e) => e.kind === "wall")) {
			t.multi.every((e) => e.kind === "wall") && await Ty().remove();
			return;
		}
		let n = t.current?._id ?? "";
		await gh(t.multi.map((e) => e.kind === "tile" ? {
			kind: "embedded",
			scene: n,
			field: "tiles",
			id: e.id
		} : {
			kind: "feature",
			layer: e.id.slice(0, e.id.indexOf("/")),
			feature: e.id.slice(e.id.indexOf("/") + 1)
		}), `删除 ${e} 个？`, async (n) => {
			let r = t.undoMark();
			try {
				await t.batchDelete({ withNotes: n });
			} catch (e) {
				i.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			En(), t.undoToast(`已删除 ${e} 个`, r);
		}).catch((e) => i.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	function kn(e) {
		if (!t.featureAt(e) || t.readOnly || (g.value !== "draw" && Vn("draw"), g.value !== "draw")) return;
		dt("select"), yn(e);
		let n = t.featurePoint(e);
		n && t.focusOn(n);
	}
	function An(e) {
		t.readOnly || (g.value !== "draw" && Vn("draw"), g.value === "draw" && (dt("select"), Xe.value = !0, Ty().select(e)));
	}
	function jn(e) {
		t.readOnly || (g.value !== "draw" && Vn("draw"), g.value === "draw" && (dt("select"), vn(e)));
	}
	function Mn(n) {
		if (!t.readOnly) try {
			let r = t.undoMark(), a = t.duplicate(n.map((e) => ({
				kind: "feature",
				id: e
			})));
			for (let e of a.notes) i.push("info", e);
			let o = a.keys[0] ? t.featureAt(a.keys[0]) : null;
			a.keys.length === 1 && o ? g.value === "draw" && F.value === "select" ? yn(a.keys[0]) : t.select(e(o.layer), a.keys[0]) : t.setMulti(a.keys.map((e) => ({
				kind: "feature",
				id: e
			}))), t.undoToast(a.keys.length === 1 ? "已复制" : `已复制 ${a.keys.length} 个`, r);
		} catch (e) {
			i.push("error", `没能复制：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Nn() {
		W.value && Dn(W.value);
	}
	function Pn() {
		let e = W.value, t = mn.value, n = e ? Sn(e) : null;
		if (!e || t === null || !n || !n.fromPx) return;
		let r = Or(n.geometry, t === "" ? [] : t.split(",").map(Number));
		"refused" in r ? i.push("info", r.refused) : (mn.value = null, Cn(e, r.geometry));
	}
	let G = Jv({
		active: () => g.value === "grid",
		narrow: () => a.narrow,
		focus: (e, t, n) => {
			let r = o.value;
			r && !r.enlarge(t, 40, 48, e, n) && r.reveal(e, n);
		},
		fold: (e) => {
			x.grid = e;
		},
		exit: () => zn()
	}), Fn = z(() => it.value > 0 ? "stroke" : g.value === "grid" && G.touched.value ? "grid" : null), In = (e) => {
		i.push("info", e, { ms: 2e3 });
	};
	function Ln() {
		if (kt(Ln)) return;
		let e = Fn.value;
		zn(), e === "stroke" ? In(wg) : e === "grid" && In(Tg);
	}
	function Rn() {
		de(), R.clear(), Xe.value = !1, B.value = [], V.value = [], W.value = null, Ve.value = !1, Be.point = [], Be.line = [], Be.area = [], tt.value = !1, nt.value = null, _.value = !1, g.value === "grid" && G.leave();
	}
	function zn() {
		g.value && (Rn(), En(), g.value = null, t.local && (t.local.ui.tool = null), t.toolGate = null);
	}
	function Bn(e) {
		d(e).ok && t.local && (t.local.ui.picking && t.stopPicking(), Rn(), g.value = e, t.local.ui.tool = e, t.toolGate = Un, e === "grid" && G.enter());
	}
	function Vn(e) {
		if (g.value === e || !d(e).ok || kt(() => Vn(e))) return;
		let t = Fn.value;
		g.value &&= (Rn(), En(), null), Bn(e), t === "stroke" ? In(wg) : t === "grid" && In(Tg);
	}
	function Hn() {
		if (kt(Hn)) return;
		let e = Fn.value;
		zn(), e === "stroke" && In(wg);
	}
	function Un(e, t) {
		let n = g.value;
		return n ? kt(e) ? !1 : t === "level" ? n === "grid" ? (G.stopAuto(), !0) : n === "measure" ? (de(), !0) : (W.value = null, it.value > 0 && (B.value = [], V.value = [], In(wg)), !0) : (Ln(), !0) : !0;
	}
	E(() => t.current?._id, () => {
		g.value && Ln();
	}), E(() => g.value && a.phase !== "loading" ? d(g.value) : null, (e) => {
		e && !e.ok && Ln();
	});
	let Wn = (e) => {
		for (let t of e.composedPath()) {
			if (!(t instanceof HTMLElement)) continue;
			if (t.classList.contains("mn-shell") || t.classList.contains("trpg-window")) break;
			let e = t.tagName;
			if (e === "INPUT" || e === "TEXTAREA" || e === "SELECT" || t.isContentEditable) return !0;
			let n = t.getAttribute("role");
			if (n === "menu" || n === "listbox" || n === "dialog" || n === "combobox" && t.getAttribute("aria-expanded") === "true") return !0;
		}
		return !1;
	};
	function Gn(e) {
		e.code === "Space" && (_.value = !1);
	}
	function Kn(e, n, r) {
		if (n === "Escape") return t.local?.ui.picking ? (t.stopPicking(), !0) : ny() ? !0 : t.selected ? (t.clearSelection(), !0) : !1;
		if (n === "Delete" && !r) {
			let e = t.selected;
			return !e || e.kind === "party" || !e.id.includes("/") || !t.featureAt(e.id) || t.readOnly ? !1 : (Dn(e.id), !0);
		}
		return r && n.toLowerCase() === "z" ? e.shiftKey ? t.drawHistory.future.length ? (ln().then(an), !0) : !1 : t.drawHistory.past.length ? (t.undoDraw().then(an), !0) : !1 : r && n.toLowerCase() === "y" && t.drawHistory.future.length ? (ln().then(an), !0) : !1;
	}
	function K(e) {
		if (e.defaultPrevented || r.isOpen || Wn(e)) return !1;
		let i = e.key;
		if (n.onMap) return i !== "Escape" || e.isComposing || e.keyCode === 229 ? !1 : (t.overlapCard ? t.closeOverlap() : n.cancel(), !0);
		let a = e.ctrlKey || e.metaKey;
		if (t.multi.length >= 2 && !a && !e.altKey && (i === "Escape" || i === "Delete" || i === "Backspace")) return i === "Escape" ? (t.clearMulti(), !0) : !t.readOnly && (On(), !0);
		let o = g.value;
		if (!o && ah(e)) return !0;
		if (!a && !e.altKey) {
			let e = i.length === 1 ? i.toLowerCase() : "", n = e ? {
				m: "measure",
				d: "draw",
				g: "grid"
			}[e] : void 0;
			if (n) return !m.value.some((e) => e.id === n) || !d(n).ok ? !1 : (o === n ? Hn() : Vn(n), !0);
			if (e === "w") return !m.value.some((e) => e.id === "draw") || !d("draw").ok ? !1 : (o === "draw" && F.value === "line" && Je.value ? Hn() : Bt(), !0);
			if (e === "v" && o === "draw") return dt("select"), !0;
			if (e === "t" && o === "draw" && !t.readOnly) return dt("tile"), !0;
		}
		if (!o) return Kn(e, i, a);
		if (o === "draw" && wy().onKey(e)) return !0;
		if (o === "draw" && F.value === "select" && Ty().ids.length) {
			let t = Ty();
			if (a && !e.shiftKey && i.toLowerCase() === "d") return e.preventDefault(), t.copy(), !0;
			if (i === "Delete" || i === "Backspace") return t.remove(), !0;
			if (i === "Escape") return t.select(null), !0;
		}
		if (o === "draw" && F.value === "select" && a && !e.shiftKey && i.toLowerCase() === "d") {
			e.preventDefault();
			let n = t.multi.length >= 2 ? t.multi.filter((e) => e.kind === "feature").map((e) => e.id) : W.value ? [W.value] : [];
			return n.length && Mn(n), !0;
		}
		if (e.code === "Space" && !a) return _.value = !0, !0;
		if (i === "Escape") return Ve.value ? (Ve.value = !1, !0) : o === "draw" && F.value === "tile" ? (dt("select"), !0) : (o === "draw" && it.value ? tn() : o === "draw" && mn.value !== null && _n.value?.kind !== "point" ? mn.value = null : o === "measure" && w.value.length ? de() : zn(), !0);
		if (i === "Enter") return o === "measure" && ce.value ? (ye(), !0) : o === "draw" && it.value ? ($t(), !0) : o === "grid" && (G.canApply.value && G.apply(), !0);
		if (i === "Backspace" || i === "Delete") return o === "measure" && i === "Backspace" && ce.value ? (ge(), !0) : o === "draw" && it.value && i === "Backspace" ? (nn(), !0) : o === "draw" && F.value === "select" && W.value ? (mn.value === null ? Nn() : Pn(), !0) : i === "Backspace";
		if (a && i.toLowerCase() === "z") {
			let t = e.shiftKey;
			return o === "draw" ? (t ? dn() : un(), !0) : o === "measure" ? (t ? _e() : ge(), !0) : (t ? G.redo() : G.undo(), !0);
		}
		return a && i.toLowerCase() === "y" ? o === "grid" ? (G.redo(), !0) : o === "draw" ? (dn(), !0) : o === "measure" && (_e(), !0) : !(o !== "grid" || a || !G.key(i, e.code, e.shiftKey, e.altKey));
	}
	let qn = z(() => !!t.local?.ui.picking);
	return {
		env: a,
		setEnv: (e) => {
			Object.assign(a, e);
		},
		bridge: o,
		registerBridge: (e) => {
			o.value = e ? He(e) : null;
		},
		availability: d,
		sets: f,
		activeSet: p,
		visibleTools: m,
		chooseSet: h,
		active: g,
		spaceDown: _,
		viewTick: v,
		benchFolded: x,
		benchOpen: S,
		toggleBench: C,
		partyLocked: z(() => !!g.value),
		mPts: w,
		mDone: D,
		hover: O,
		mLive: ae,
		mText: se,
		mSnap: te,
		mSnapEff: A,
		mPending: ce,
		mSegs: le,
		canMeasureUndo: M,
		canMeasureRedo: be,
		setMeasureSnap: j,
		clearMeasure: de,
		measureHover: fe,
		measureClick: pe,
		measureBegin: me,
		measureDragEnd: he,
		measureUndo: ge,
		measureRedo: _e,
		finishMeasure: ye,
		dMode: F,
		dKind: I,
		born: Ce,
		dragging: we,
		hoverPointKey: nt,
		pickExistingPoint: Ct,
		benchKind: bn,
		dType: je,
		dStyle: Me,
		customOpen: Ve,
		drawnFound: at,
		customTypes: ot,
		typeNames: st,
		dSet: Te,
		setTypes: Oe,
		setType: pt,
		setTypeSet: ht,
		wallPen: R,
		wallPreset: Je,
		dShape: qe,
		freeDraw: Ye,
		showWalls: Ze,
		penPoint: Tt,
		drawFreehand: Xt,
		openingGhost: Ft,
		pointer: At,
		doorDrag: jt,
		dragDraw: H,
		dragOpening: Rt,
		wallNote: Vt,
		canFinishStroke: Ht,
		flash: Ut,
		setStyle: _t,
		penLook: Ne,
		penRecent: Ie,
		penFollow: ze,
		setPenIcon: Le,
		usePenIcon: Re,
		openCustom: vt,
		closeCustom: yt,
		addDrawType: xt,
		setSelStyle: xn,
		snapOn: rt,
		snapAvail: re,
		snapFor: ut,
		snapHit: tt,
		dPts: B,
		strokeN: it,
		toggleSnap: lt,
		setSnap: ct,
		setDrawMode: dt,
		drawClick: U,
		finishStroke: $t,
		cancelStroke: tn,
		popPoint: nn,
		undoStep: un,
		redoStep: dn,
		canUndo: fn,
		canRedo: pn,
		snapped: wt,
		sel: W,
		selVertex: mn,
		boxMode: hn,
		addMode: gn,
		deleteMulti: On,
		editObject: kn,
		editWall: An,
		editTile: jn,
		duplicateFeatures: Mn,
		deleteVertex: Pn,
		selInfo: _n,
		selectTile: vn,
		selectFeature: yn,
		selFrame: Sn,
		commitReshape: Cn,
		restoreSelected: wn,
		deleteSelected: Nn,
		deleteFeature: Dn,
		placing: qn,
		grid: G,
		calib: G.calib,
		calibText: G.calibText,
		hexText: G.hexText,
		calibErrors: G.errors,
		calibTouched: G.touched,
		canApply: G.canApply,
		preview: G.preview,
		previewStyle: G.previewStyle,
		lineColorId: G.lineColorId,
		moreOpen: G.moreOpen,
		img: G.img,
		filenameGrid: G.filenameGrid,
		gridShown: G.gridShown,
		setGridShown: G.setGridShown,
		setCalibField: G.setCalibField,
		setCalib: G.setCalib,
		dragAnchor: G.dragAnchor,
		setLineColor: G.setLineColor,
		cycleLineColor: G.cycleLineColor,
		toggleMore: G.toggleMore,
		resetCalib: G.reset,
		applyFilenameGrid: G.applyFilenameGrid,
		applyCalib: G.apply,
		pendingKind: Fn,
		select: Vn,
		exit: Hn,
		forceExit: zn,
		onKey: K,
		onKeyUp: Gn
	};
});
export { dg as $, ul as $n, Vr as $r, Jm as $t, Q_ as A, ap as An, so as Ar, tg as At, Qg as B, Xu as Bn, ki as Br, Fh as Bt, Nv as C, ur as Ci, Qf as Cn, is as Cr, Mg as Ct, K_ as D, nr as Di, op as Dn, co as Dr, Cg as Dt, tv as E, rr as Ei, np as En, ho as Er, Og as Et, v_ as F, Xf as Fn, qi as Fr, Wh as Ft, Jg as G, xl as Gn, Lr as Gr, Ih as Gt, e_ as H, kl as Hn, Ur as Hr, Nh as Ht, y_ as I, $ as In, Ki as Ir, Uh as It, n_ as J, pl as Jn, Rr as Jr, hh as Jt, i_ as K, Sl as Kn, Nr as Kr, vh as Kt, h_ as L, zd as Ln, $i as Lr, _h as Lt, s_ as M, vp as Mn, ea as Mr, Zh as Mt, l_ as N, _p as Nn, Zi as Nr, $h as Nt, pv as O, ar as Oi, rp as On, po as Or, Rg as Ot, d_ as P, pp as Pn, Ji as Pr, Qh as Pt, og as Q, hl as Qn, Br as Qr, qm as Qt, S_ as R, nd as Rn, Qi as Rr, Ph as Rt, Mv as S, mr as Si, $f as Sn, Go as Sr, kg as St, U_ as T, pr as Ti, tp as Tn, mo as Tr, Ag as Tt, a_ as U, El as Un, Kr as Ur, Oh as Ut, Zg as V, Al as Vn, Ai as Vr, Lh as Vt, qg as W, Ol as Wn, Wr, kh as Wt, Xg as X, _l as Xn, Ir as Xr, Xm as Xt, $g as Y, ml as Yn, Mr as Yr, uh as Yt, ag as Z, vl as Zn, Ar as Zr, Km as Zt, Kv as _, Tr as _i, Op as _n, bs as _r, Bg as _t, uy as a, Pr as ai, Am as an, rl as ar, lg as at, xv as b, xr as bi, wp as bn, as as br, ig as bt, xy as c, Hr as ci, Lm as cn, Qc as cr, cg as ct, iy as d, Zr as di, Rm as dn, Bc as dr, Fg as dt, Gr as ei, Ym as en, dl as er, fg as et, ny as f, Yr as fi, Bm as fn, zc as fr, pg as ft, Qv as g, br as gi, Pp as gn, vc as gr, Hg as gt, $v as h, yr as hi, vm as hn, bc as hr, hg as ht, yy as i, Xr as ii, Wm as in, al as ir, Vg as it, o_ as j, yp as jn, ta as jr, eg as jt, mv as k, ip as kn, lo as kr, zg as kt, sy as l, ei as li, Vm as ln, Kc as lr, sg as lt, ey as m, Sr as mi, bm as mn, Cc as mr, gg as mt, Ty as n, jr as ni, Hm as nn, sl as nr, ug as nt, Sy as o, Qr as oi, zm as on, el as or, Lg as ot, ty as p, Jr as pi, jm as pn, Fc as pr, mg as pt, Yg as q, bl as qn, qr, gh as qt, wy as r, zr as ri, Um as rn, ll as rr, Ug as rt, gy as s, ti as si, Im as sn, nl as sr, Ig as st, Ey as t, Fr as ti, Gm as tn, fl as tr, Dg as tt, _y as u, $r as ui, Nm as un, Yc as ur, ng as ut, Iv as v, Er as vi, Dp as vn, Ss as vr, Ng as vt, G_ as w, Dr as wi, ep as wn, Wo as wr, jg as wt, Lv as x, hr as xi, Cp as xn, es as xr, rg as xt, Rv as y, Cr as yi, Ep as yn, Po as yr, Pg as yt, Wg as z, Zu as zn, ji as zr, Mh as zt };
