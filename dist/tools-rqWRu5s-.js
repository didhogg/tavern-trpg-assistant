import { $o as e, $r as t, $s as n, $u as r, Ar as i, Bl as a, Br as o, Bs as s, D as c, Dr as l, Ds as u, Er as d, Es as f, Fr as p, Hi as m, Hr as h, Hs as g, Ir as _, Jr as v, Js as y, K as b, Lr as x, Mr as S, Nr as C, Ns as w, Or as T, Pr as ee, Pu as E, Qr as te, R as ne, Rr as D, Sr as re, Su as ie, Tr as ae, Uo as oe, Ur as O, Us as se, Vc as ce, Vr as le, W as ue, Wo as de, Wr as fe, Ws as pe, Xo as me, Xr as he, Xs as ge, Xt as _e, Yo as ve, Yr as ye, Zr as be, ad as k, al as xe, ar as Se, as as Ce, br as we, bs as Te, cd as A, cs as Ee, dd as j, dt as M, ea as De, ec as N, fn as Oe, gl as ke, hd as Ae, i as je, ii as Me, il as Ne, ir as Pe, is as Fe, jr as Ie, kr as P, ku as Le, lr as Re, ls as ze, ml as Be, mt as Ve, n as He, na as Ue, nc as We, ni as Ge, nn as Ke, nr as qe, o as Je, oi as F, ol as Ye, os as Xe, pl as Ze, pn as Qe, qc as $e, qr as et, rd as tt, ri as I, rl as L, rn as R, rr as z, sl as nt, sr as rt, ss as it, su as at, t as ot, tc as st, ti as ct, tu as lt, ur as ut, us as dt, vs as ft, wr as pt, xd as mt, xo as ht, xr as gt, yn as _t, yr as vt, ys as yt, zr as bt, zs as xt } from "./Checkbox-B3vK48JC.js";
import { P as St } from "./home-DeOFzppD.js";
import { $ as Ct, At as wt, Bt as Tt, C as Et, Ct as Dt, D as Ot, Dt as kt, Et as At, F as jt, Ft as Mt, Gt as Nt, H as Pt, Ht as B, I as Ft, It, J as Lt, K as Rt, Kt as zt, L as Bt, Mt as Vt, N as Ht, O as Ut, Ot as Wt, Q as Gt, Rt as Kt, St as qt, T as Jt, Tt as Yt, U as Xt, Ut as Zt, V as Qt, Vt as V, Wt as $t, X as en, Z as tn, _t as nn, a as rn, at as an, bt as on, c as sn, d as cn, ft as ln, g as un, gt as dn, h as fn, ht as pn, it as mn, j as hn, jt as H, kt as gn, l as _n, lt as vn, m as yn, mt as bn, nt as xn, o as Sn, p as Cn, pt as wn, q as Tn, r as En, rt as Dn, s as On, st as U, t as kn, tt as An, u as jn, ut as Mn, v as Nn, vt as Pn, w as Fn, x as W, xt as In, yt as Ln, z as Rn } from "./Image-BcYup0Pn.js";
import { C as zn, D as Bn, E as Vn, F as Hn, H as Un, I as Wn, M as Gn, N as Kn, O as qn, V as G, a as Jn, c as Yn, f as Xn, h as Zn, i as Qn, m as $n, p as er, s as tr, u as nr } from "./extent-D4JpcwEn.js";
// src/stores/pick.ts
function rr(e) {
	if (e.to.kind === "note" || e.to.kind === "spot" || e.to.kind === "quick") throw Error(`「${e.name}」不能关联`);
	return e.to;
}
var ir = (e, t) => new Promise((n) => {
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
function ar(e) {
	let t = A(null), n = A([]), r = k(!1), i = k(""), a = k(""), o = k(!1), s = null;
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
	let p = L(() => new Set(n.value.map((e) => e.key))), m = L(() => t.value?.lost() ?? null), h = L(() => !!t.value && n.value.length > 0 && !r.value && !m.value);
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
	return Le([e.version, e.page], () => {
		t.value && u();
	}, { flush: "sync" }), Le(() => t.value?.has ? n.value.filter((e) => !t.value.has(e.key)) : [], (e) => {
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
var or = F("pick", () => ar({
	version: j(je(), "contextVersion"),
	page: j(b(), "page")
})), sr = (e) => Array.isArray(e) && typeof e[0] == "number", cr = (e) => e.type === "Polygon" || e.type === "MultiPolygon", lr = (e) => JSON.parse(JSON.stringify(e));
function ur(e, t) {
	if (e.type === "GeometryCollection") return;
	let n = (r, i, a, o) => {
		sr(r) ? t(r, i, cr(e) && a >= 4 && o === a - 1) : Array.isArray(r) && r.forEach((e, t) => n(e, [...i, t], r.length, t));
	};
	n(e.coordinates, [], 0, 0);
}
function dr(e, t) {
	let n = [];
	return ur(e, (e, r, i) => {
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
function fr(e, t, n) {
	if (!t.length) return n;
	let r = e;
	for (let e = 0; e < t.length - 1; e++) r = r[t[e]];
	return r[t[t.length - 1]] = n, e;
}
var pr = (e, t) => t.reduce((e, t) => e[t], e);
function mr(e, t, n) {
	if (e.type === "GeometryCollection") return e;
	let r = lr(e), i = [...n], a = fr(r.coordinates, t, i);
	if (cr(e) && t.length && t[t.length - 1] === 0) {
		let e = pr(a, t.slice(0, -1));
		e.length >= 4 && (e[e.length - 1] = [...n]);
	}
	return {
		...r,
		coordinates: a
	};
}
function hr(e, t, n, r, i) {
	if (e.type === "GeometryCollection") return {
		...e,
		geometries: e.geometries.map((e) => hr(e, t, n, r, i))
	};
	let a = lr(e), o = a.coordinates, s = [];
	ur(e, (e, a) => {
		let [o, c] = r(e[0], e[1]), [l, u] = i(o + t, c + n);
		s.push([a, [
			l,
			u,
			...e.slice(2)
		]]);
	});
	let c = o;
	for (let [e, t] of s) c = fr(c, e, t);
	return {
		...a,
		coordinates: c
	};
}
function gr(e, t) {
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
var _r = (e, t, n) => {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((e.x - t[0]) * r + (e.y - t[1]) * i) / a)) : 0;
	return Math.hypot(e.x - (t[0] + o * r), e.y - (t[1] + o * i));
}, vr = (e, t) => {
	let n = !1;
	for (let r of t) for (let t = 0, i = r.length - 1; t < r.length; i = t++) {
		let [a, o] = r[t], [s, c] = r[i];
		o > e.y != c > e.y && e.x < (s - a) * (e.y - o) / (c - o) + a && (n = !n);
	}
	return n;
}, yr = (e) => {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return Math.abs(t / 2);
};
function br(e, t, n, r = !1) {
	let i = (r ? 20 : 12) / (n || 1), a = null;
	for (let r of e.markers) {
		let e = Math.hypot(r.x - t.x, r.y - t.y);
		e <= (r.icon ? Math.max(i, (ft(yt(r.style, r.iconLevel)) + 3) / (n || 1)) : i) && (!a || e < a.d) && (a = {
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
function xr(e, t, n, r = !1) {
	let i = n || 1, a = (r ? 20 : 12) / i, o = (r ? 14 : 8) / i, s = e.markers.flatMap((e) => {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		return n <= (e.icon ? Math.max(a, (ft(yt(e.style, e.iconLevel)) + 3) / i) : a) ? [{
			key: e.key,
			d: n
		}] : [];
	}).sort((e, t) => e.d - t.d).map((e) => e.key), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set();
	for (let n of e.streets) for (let e = 1; e < n.points.length; e++) {
		let r = _r(t, n.points[e - 1], n.points[e]);
		r <= o && r < (c.get(n.key) ?? Infinity) && (c.set(n.key, r), n.name.trim() && l.add(n.key));
	}
	let u = [...c].sort((e, t) => e[1] - t[1]).map(([e]) => e), d = [];
	for (let n of e.regions) {
		if (!vr(t, n.geometry.type === "Polygon" ? n.geometry.coordinates : n.geometry.coordinates.flat())) continue;
		n.named !== !1 && l.add(n.key);
		let e = n.polygons.filter((e) => vr(t, [e])).map(yr).filter((e) => e > 0);
		d.push({
			key: n.key,
			a: Math.min(...e.length ? e : n.polygons.map(yr).filter((e) => e > 0), Infinity)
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
var Sr = (e) => e.markers.length ? e.markers.length >= 2 ? e.markers : null : e.first.length >= 2 ? e.first : null, Cr = (e, t, n, r = !1) => xr(e, t, n, r).order[0] ?? null;
function wr(e, t, n, r = !1) {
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
function Tr(e) {
	if (e.type === "GeometryCollection" || e.type === "Point" || e.type === "MultiPoint") return [];
	let t = [], n = (r, i) => {
		Array.isArray(r) && (r.length && sr(r[0]) ? t.push({
			path: i,
			pos: r,
			ring: cr(e)
		}) : r.forEach((e, t) => n(e, [...i, t])));
	};
	return n(e.coordinates, []), t;
}
function Er(e, t) {
	let n = [];
	for (let r of Tr(e)) for (let e = 0; e + 1 < r.pos.length; e++) {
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
function Dr(e, t, n, r = !1) {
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
function Or(e, t, n) {
	if (e.type === "GeometryCollection" || !t.length) return {
		geometry: e,
		ref: t
	};
	let r = lr(e), i = pr(r.coordinates, t.slice(0, -1)), a = t[t.length - 1] + 1;
	return i.splice(a, 0, [...n]), {
		geometry: r,
		ref: [...t.slice(0, -1), a]
	};
}
function kr(e, t) {
	if (e.type === "GeometryCollection") return { refused: "这个形状比较复杂，只能整体移动" };
	if (e.type === "Point") return { refused: "点没有顶点可删，要删整个点请用「删除」" };
	let n = lr(e);
	if (e.type === "MultiPoint") {
		let e = n.coordinates;
		return e.length < 2 ? { refused: "多点至少要留 1 个，要删整个请用「删除」" } : (e.splice(t[0], 1), { geometry: n });
	}
	let r = pr(n.coordinates, t.slice(0, -1)), i = t[t.length - 1];
	if (cr(e)) {
		if (r.length <= 4) return { refused: "面至少要 3 个点，不能再删了" };
		r.splice(i, 1), i === 0 && (r[r.length - 1] = [...r[0]]);
	} else {
		if (r.length <= 2) return { refused: "线至少要 2 个点，不能再删了" };
		r.splice(i, 1);
	}
	return { geometry: n };
}
// src/core/map/vendor/atlas-lighting/app/utils/guards.ts
function Ar(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var jr = 4096, Mr = 1 << 17, Nr = .3, Pr = 2.4;
function Fr(e, t, n) {
	let r = Math.min(e, t * .7), i = Math.min(1, Math.max(0, (t - n) / Math.max(t - r, .001)));
	return (i * (2 - i)) ** (1.5 * Pr);
}
var Ir = .4, Lr = {
	bright: 1.25,
	dim: .4
}, Rr = .9, zr = { reach: .35 }, Br = .5, Vr = .12, Hr = .55;
function Ur(e) {
	return Nr * e;
}
var Wr = .25, Gr = {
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
}, Kr = {
	share: .4,
	cells: 3,
	level: .4,
	fade: .6,
	blur: .1
}, qr = {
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
}, Jr = {
	gain: .8,
	size: .25
};
function Yr(e, t = jr) {
	return Math.max(2, Math.max(e.width, e.height) / t);
}
function Xr(e) {
	return Math.max(3, e * Math.SQRT2 + .01);
}
function Zr(e) {
	return e * .75;
}
function Qr(e) {
	return 1.5 * e;
}
function $r(e) {
	return Xr(e) + Zr(e);
}
function ei(e) {
	return Xr(e) + Zr(e) + e;
}
function ti(e) {
	return Xr(e) + Zr(e) + 5 * e;
}
function ni(e) {
	return 2 * (Xr(e) + Zr(e)) + 2 * e;
}
var ri = ni(2), ii = {
	together: () => !1,
	points: []
};
function ai(e) {
	if (e.length < 2) return ii;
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
		for (let n = e + 1; n < i.length && i[n].minX <= t.maxX + ri; n++) {
			let e = i[n];
			if (e.minY > t.maxY + ri || e.maxY < t.minY - ri) continue;
			let a = oi(t.wall, e.wall), o = a && oi(e.wall, t.wall);
			a && o && !ci(t.wall, e.wall) && (r(t.wall, e.wall, a), r(e.wall, t.wall, o));
		}
	}
	let a = (e, t) => !!e && t >= e[0] - 1e-9 && t <= e[1] + 1e-9;
	return {
		together: (e, n, r, i) => a(t.get(e)?.get(r), n) && a(t.get(r)?.get(e), i),
		points: n
	};
}
function oi(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(i, a), s = Infinity, c = -Infinity, l = (e, t) => {
		e > t || t < 0 || e > 1 || (s = Math.min(s, Math.max(0, e)), c = Math.max(c, Math.min(1, t)));
	};
	for (let i of [t.p1, t.p2]) {
		let t = n * n + r * r, a = 2 * ((e.p1.x - i.x) * n + (e.p1.y - i.y) * r), o = (e.p1.x - i.x) ** 2 + (e.p1.y - i.y) ** 2 - ri ** 2, s = a * a - 4 * t * o;
		t > 0 && s >= 0 && l((-a - Math.sqrt(s)) / (2 * t), (-a + Math.sqrt(s)) / (2 * t));
	}
	if (o > 0) {
		let s = si(((e.p1.x - t.p1.x) * -a + (e.p1.y - t.p1.y) * i) / o, (n * -a + r * i) / o, -ri, ri), c = si(((e.p1.x - t.p1.x) * i + (e.p1.y - t.p1.y) * a) / o, (n * i + r * a) / o, 0, o);
		s && c && l(Math.max(s[0], c[0]), Math.min(s[1], c[1]));
	}
	return s <= c ? [s, c] : null;
}
function si(e, t, n, r) {
	if (Math.abs(t) < 1e-12) return e >= n && e <= r ? [-Infinity, Infinity] : null;
	let i = (n - e) / t, a = (r - e) / t;
	return [Math.min(i, a), Math.max(i, a)];
}
function ci(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < 1e-10) return !1;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 && [e.p1, e.p2].every((e) => li(e, t)) && [t.p1, t.p2].every((t) => li(t, e));
}
function li(e, t) {
	let n = t.p2.x - t.p1.x, r = t.p2.y - t.p1.y, i = Math.max(0, Math.min(1, ((e.x - t.p1.x) * n + (e.y - t.p1.y) * r) / (n * n + r * r || 1)));
	return Math.hypot(e.x - t.p1.x - n * i, e.y - t.p1.y - r * i) > ri;
}
// src/core/map/vendor/atlas-lighting/app/vision/limitedRays.ts
var ui = 1e-10;
function di(e, t, n, r) {
	let { p1: i, p2: a } = r, o = a.x - i.x, s = a.y - i.y, c = t * s - n * o;
	if (Math.abs(c) < ui) return null;
	let l = ((i.x - e.x) * s - (i.y - e.y) * o) / c, u = ((i.x - e.x) * n - (i.y - e.y) * t) / c;
	return l < ui || u < -1e-10 || u > 1.0000000001 ? null : {
		t: l,
		wall: r,
		u
	};
}
function fi(e, t) {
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
function pi(e) {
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
			let a = mi(r.wall, e.wall);
			a && n.push(a);
		}
	}
	return n;
}
function mi(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < ui) return null;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 ? {
		x: e.p1.x + n * s,
		y: e.p1.y + r * s
	} : null;
}
// src/core/map/vendor/atlas-lighting/app/utils/numberInput.ts
function hi(e) {
	return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : void 0;
}
// src/core/map/vendor/atlas-lighting/app/vision/outlineIndex.ts
var gi = 2 * Math.PI, _i = 4096, vi = 1e-6, yi = .001, bi = 2e-4, xi = Math.PI - .001;
function Si(e) {
	return Math.min(4095, Math.max(0, Math.floor((e + Math.PI) / gi * _i)));
}
function Ci(e, t, n = Float64Array.from(t, (t) => Math.atan2(t.y - e.y, t.x - e.x))) {
	let r = t.length, i = new Float64Array(r);
	for (let n = 0; n < r; n++) {
		let r = t[n];
		if (i[n] = (r.x - e.x) ** 2 + (r.y - e.y) ** 2, i[n] < yi * yi) return null;
	}
	let a = new Int32Array(r), o = new Int32Array(r), s = /* @__PURE__ */ new Int32Array(4097);
	for (let e = 0; e < r; e++) {
		let c = (e + 1) % r, l = bi * bi * ((t[c].x - t[e].x) ** 2 + (t[c].y - t[e].y) ** 2);
		if (i[e] < l || i[c] < l) return null;
		let u = n[e], d = n[c] - u;
		if (d > Math.PI && (d -= gi), d < -Math.PI && (d += gi), d < 0 && (u = n[c], d = -d), d > xi) return null;
		let f = Math.floor((u - vi + Math.PI) / gi * _i), p = Math.floor((u + d + vi + Math.PI) / gi * _i);
		a[e] = f, o[e] = Math.min(_i, p - f + 1);
		for (let t = 0; t < o[e]; t++) s[((f + t) % _i + _i) % _i + 1]++;
	}
	for (let e = 0; e < _i; e++) s[e + 1] += s[e];
	let c = new Int32Array(s[_i]), l = s.slice(0, _i);
	for (let e = 0; e < r; e++) for (let t = 0; t < o[e]; t++) c[l[((a[e] + t) % _i + _i) % _i]++] = e;
	return {
		starts: s,
		edges: c
	};
}
function wi(e, t, n, r) {
	let i = Math.cos(n), a = Math.sin(n), o = t.length, s = Math.atan2(a, i), c = Infinity;
	if (!r || Number.isNaN(s)) for (let n = 0; n < o; n++) c = Math.min(c, p(e, i, a, t[n], t[(n + 1) % o]));
	else {
		let n = Si(s);
		for (let s = r.starts[n]; s < r.starts[n + 1]; s++) {
			let n = r.edges[s];
			c = Math.min(c, p(e, i, a, t[n], t[(n + 1) % o]));
		}
	}
	return Number.isFinite(c) ? {
		x: e.x + i * c,
		y: e.y + a * c
	} : { ...e };
}
// src/core/map/vendor/atlas-lighting/app/vision/visionCone.ts
var Ti = 2 * Math.PI, Ei = Math.PI / 180, Di = 360, Oi = 1e-9, ki = 2 * Math.PI / 64;
function Ai(e) {
	return ((e ?? 0) + 180) % 360;
}
function ji(e, t, n = 0) {
	let r = Ni(t);
	if (r !== void 0) return {
		facing: ((e ?? 0) - 90) * Ei,
		angle: r * Ei,
		...n > 0 && { apex: n }
	};
}
function Mi(e, t) {
	return e === t || !!e && !!t && e.facing === t.facing && e.angle === t.angle && (e.apex ?? 0) === (t.apex ?? 0);
}
function Ni(e) {
	let t = hi(e);
	return t !== void 0 && t < Di ? Math.max(1, t) : void 0;
}
function Pi(e, t, n) {
	let r = n.facing - n.angle / 2, i = r + n.angle, a = Float64Array.from(t, (t) => S(e, t)), o = Ci(e, t, a), s = [
		wi(e, t, r, o),
		...Fi(e, t, r, n.angle, a),
		wi(e, t, i, o)
	], c = n.apex ?? 0;
	return c > 0 ? zi([...s, ...Ii(e, t, a, i, Ti - n.angle, c, o)]) : [{ ...e }, ...s];
}
function Fi(e, t, n, r, i) {
	return t.map((t, r) => ({
		point: t,
		rel: Vi((Number.isNaN(i[r]) ? S(e, t) : i[r]) - n)
	})).filter(({ rel: e }) => e > Oi && e < r - Oi).sort((e, t) => e.rel - t.rel).map(({ point: e }) => e);
}
function Ii(e, t, n, r, i, a, o) {
	let s = [], c = [];
	t.forEach((r, i) => {
		let o = Li(e, r, a);
		s.push(o), c.push(o === r ? n[i] : NaN);
		for (let n of Ri(e, r, t[(i + 1) % t.length], a)) s.push(n), c.push(NaN);
	});
	let l = Math.ceil(i / ki);
	for (let n = 1; n < l; n++) s.push(Li(e, wi(e, t, r + i * n / l, o), a)), c.push(NaN);
	return [
		Li(e, wi(e, t, r, o), a),
		...Fi(e, s, r, i, Float64Array.from(c)),
		Li(e, wi(e, t, r + i, o), a)
	];
}
function Li(e, t, n) {
	let r = Math.hypot(t.x - e.x, t.y - e.y);
	return r <= n ? t : {
		x: e.x + (t.x - e.x) * n / r,
		y: e.y + (t.y - e.y) * n / r
	};
}
function Ri(e, t, n, r) {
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
function zi(e) {
	let t = e.filter((t, n) => n === 0 || !Bi(t, e[n - 1]));
	return t.length > 1 && Bi(t[t.length - 1], t[0]) ? t.slice(0, -1) : t;
}
function Bi(e, t) {
	return Math.abs(e.x - t.x) < 1e-9 && Math.abs(e.y - t.y) < 1e-9;
}
function Vi(e) {
	let t = (e % Ti + Ti) % Ti;
	return t > Ti - Oi ? 0 : t;
}
// src/core/map/vendor/atlas-lighting/app/vision/angularSpans.ts
var Hi = 1e-4;
function Ui(e, t) {
	let [n, r] = e < t ? [e, t] : [t, e], i = r - n > Math.PI;
	return {
		from: i ? r : n,
		to: i ? n : r,
		wraps: i
	};
}
function Wi(e, t) {
	return t.map((t) => ({
		wall: t,
		...Ui(S(e, t.p1), S(e, t.p2))
	}));
}
function Gi(e, t, n, r) {
	return n ? r >= e - 1e-4 || r <= t + 1e-4 : e <= r + 1e-4 && t >= r - 1e-4;
}
function Ki(e, t) {
	return Gi(e.from, e.to, e.wraps, t);
}
// src/core/map/vendor/atlas-lighting/app/lighting/segments.ts
function qi(e) {
	return [
		e.p1.x,
		e.p1.y,
		e.p2.x,
		e.p2.y
	];
}
function Ji(e, t, [n, r, i, a]) {
	let o = i - n, s = a - r, c = Math.max(0, Math.min(1, ((e - n) * o + (t - r) * s) / Math.max(o * o + s * s, 1e-9)));
	return Math.hypot(e - n - o * c, t - r - s * c);
}
function Yi(e, t, n, r, [i, a, o, s]) {
	let c = n - e, l = r - t, u = o - i, d = s - a, f = c * d - l * u;
	if (Math.abs(f) < 1e-12) return !1;
	let p = ((i - e) * d - (a - t) * u) / f, m = ((i - e) * l - (a - t) * c) / f;
	return p > 1e-6 && p <= 1 && m >= 0 && m <= 1;
}
function Xi(e, t) {
	return e.blocks === void 0 || e.blocks === t;
}
function Zi(e) {
	return (e.type === "door" || e.type === "secret-door") && !(e.closed ?? !0) || e.p1.x === e.p2.x && e.p1.y === e.p2.y;
}
function Qi(e) {
	return e.blocks === "movement" || Zi(e);
}
function $i(e, t) {
	let n = [], r = [], i = [];
	for (let a of e) Qi(a) || t && !Xi(a, t) || (a.limited ? i.push(a) : a.direction || a.seeThrough ? r.push(a) : n.push(qi(a)));
	return {
		twoWay: n,
		oneWay: r,
		limited: i
	};
}
function ea({ twoWay: e, oneWay: t }) {
	return [...e, ...t.map(qi)];
}
function ta(e) {
	return [...ea(e), ...e.limited.map(qi)];
}
// src/core/map/vendor/atlas-lighting/app/vision/wallReach.ts
function na(e, t, n) {
	if (Qi(e) || n && !Xi(e, n)) return !1;
	let r = e.seeThrough;
	if (r) {
		let n = Math.sqrt(C(t, e.p1, e.p2));
		if (r.near ? n < r.distance : n > r.distance) return !1;
	}
	return !e.direction || ee(t, e.p1, e.p2, e.direction);
}
function ra(e, t, n, r) {
	return na(e, t, r) && C(t, e.p1, e.p2) <= n;
}
// src/core/map/vendor/atlas-lighting/app/vision/edgeOn.ts
var ia = 1e-5;
function aa(e, t) {
	let { p1: n, p2: r } = e, i = r.x - n.x, a = r.y - n.y, o = (n.x - t.x) * a - (n.y - t.y) * i;
	if (o === 0) return !1;
	let s = Math.max((n.x - t.x) ** 2 + (n.y - t.y) ** 2, (r.x - t.x) ** 2 + (r.y - t.y) ** 2);
	return o * o < ia * ia * s * (i * i + a * a);
}
function oa(e, t, n, r, i) {
	let { scratch: a, walls: o } = e.grid;
	for (let s of e.edgeOn) {
		if (!Gi(a.from[s], a.to[s], a.wraps[s] === 1, t)) continue;
		let c = p(e.origin, n, r, o[s].p1, o[s].p2);
		c < i.t && (i.t = c, i.wall = s);
	}
}
// src/core/map/vendor/atlas-lighting/app/vision/distinctEnds.ts
var sa = /* @__PURE__ */ new Float64Array(2), ca = new Uint32Array(sa.buffer);
function la(e, t) {
	sa[0] = e, sa[1] = t;
	let n = Math.imul(ca[0] ^ 2654435769, 2246822507);
	return n = Math.imul(n ^ ca[1] ^ n >>> 13, 3266489909), n = Math.imul(n ^ ca[2] ^ n >>> 16, 2246822507), n = Math.imul(n ^ ca[3] ^ n >>> 13, 3266489909), (n ^ n >>> 16) >>> 0;
}
function ua(e) {
	let t = e.length / 2, n = 16;
	for (; n < t * 2;) n *= 2;
	let r = new Int32Array(n).fill(-1), i = new Int32Array(t), a = new Int32Array(t), o = 0;
	for (let s = 0; s < t; s++) {
		let t = e[s * 2], c = e[s * 2 + 1], l = la(t, c) & n - 1;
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
var da = .001, fa = 512, pa = 8, ma = 4, ha = 1e6, ga = 0x38d7ea4c68000;
function _a(e, t, n, r, i, a, o) {
	let { minX: s, minY: c, cell: l, cols: u, rows: d } = e, f = Math.min(n, i), p = Math.max(n, i), m = va(Math.floor((f - a - c) / l), d), h = va(Math.floor((p + a - c) / l), d);
	for (let e = m; e <= h; e++) {
		let d = c + e * l, m = Math.min(p, Math.max(f, d - a)), h = Math.max(f, Math.min(p, d + l + a)), g, _;
		n === i ? (g = t, _ = r) : (g = t + (r - t) * Math.min(1, Math.max(0, (m - n) / (i - n))), _ = t + (r - t) * Math.min(1, Math.max(0, (h - n) / (i - n)))), o(e, va(Math.floor((Math.min(g, _) - a - s) / l), u), va(Math.floor((Math.max(g, _) + a - s) / l), u));
	}
}
function va(e, t) {
	return e < 0 ? 0 : e >= t ? t - 1 : e;
}
function ya(e, t, n, r) {
	let i = 0;
	for (let a = 0; a < e.length && i <= r; a += 4) _a(t, e[a], e[a + 1], e[a + 2], e[a + 3], n, (e, t, n) => {
		i += n - t + 1;
	});
	return i;
}
function ba(e, t) {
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
	let l = i - n, u = a - r, d = Math.max(l, u), f = Math.max(o / s, d / fa * (1 + 1e-9), d * 1e-12);
	for (;;) {
		let i = {
			minX: n,
			minY: r,
			cell: f,
			cols: Math.max(1, Math.ceil(l / f)),
			rows: Math.max(1, Math.ceil(u / f))
		};
		if (i.cols === 1 && i.rows === 1 || ya(e, i, t, pa * s) <= pa * s) return i;
		f *= 2;
	}
}
function xa(e) {
	let t = new Float64Array(e.length * 4);
	return e.forEach((e, n) => {
		t[n * 4] = e.p1.x, t[n * 4 + 1] = e.p1.y, t[n * 4 + 2] = e.p2.x, t[n * 4 + 3] = e.p2.y;
	}), t;
}
function Sa(e, t = da) {
	let n = xa(e), r = ba(n, t), i = r.cols * r.rows, a = new Int32Array(i + 1), o = (e, i) => _a(r, n[e * 4], n[e * 4 + 1], n[e * 4 + 2], n[e * 4 + 3], t, i);
	for (let t = 0; t < e.length; t++) o(t, (e, t, n) => {
		for (let i = t; i <= n; i++) a[e * r.cols + i + 1]++;
	});
	for (let e = 0; e < i; e++) a[e + 1] += a[e];
	let s = new Int32Array(a[i]), c = a.slice(0, i);
	for (let t = 0; t < e.length; t++) o(t, (e, n, i) => {
		for (let a = n; a <= i; a++) s[c[e * r.cols + a]++] = t;
	});
	let { ends: l, count: u } = ua(n), d = e.length;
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
function Ca(e, t) {
	if (t.length !== e.kept.length) return !1;
	let { coords: n } = e;
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		if (i !== e.kept[r] || !Object.is(i.p1.x, n[r * 4]) || !Object.is(i.p1.y, n[r * 4 + 1]) || !Object.is(i.p2.x, n[r * 4 + 2]) || !Object.is(i.p2.y, n[r * 4 + 3])) return !1;
	}
	return !0;
}
function wa(e) {
	return Math.abs(e) <= ha;
}
function Ta(e) {
	return e >= 0 && e <= ga;
}
function Ea(e) {
	return e.every((e) => wa(e.p1.x) && wa(e.p1.y) && wa(e.p2.x) && wa(e.p2.y));
}
var Da = [];
function Oa(e) {
	let t = Da.findIndex((t) => t.walls === e);
	if (t >= 0) {
		let [n] = Da.splice(t, 1);
		if (Ca(n, e)) return Da.unshift(n), n;
	}
	if (!Ea(e)) return null;
	let n = Sa(e);
	return Da.unshift(n), Da.length = Math.min(Da.length, ma), n;
}
// src/core/map/vendor/atlas-lighting/app/vision/gridRays.ts
function ka(e) {
	return e >= 4294967294 ? 1 : e + 1;
}
function Aa(e, t, n, r) {
	let { scratch: i, walls: a } = e;
	i.call = ka(i.call), i.call === 1 && (i.inReach.fill(0), i.endCall.fill(0));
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
		if (i.inReach[e] === o.call || !(g ? na(n, t, r) : ra(n, t, s, r))) return;
		i.inReach[e] = o.call, i.reach[o.reachCount++] = e, n.limited && (o.limited = !0), aa(n, t) && o.edgeOn.push(e);
		let c = Ui(ja(o, e * 2), ja(o, e * 2 + 1));
		i.from[e] = c.from, i.to[e] = c.to, i.wraps[e] = +!!c.wraps;
	};
	if (t.x - n <= c && t.y - n <= l && t.x + n >= p && t.y + n >= m) for (let e = 0; e < a.length; e++) _(e);
	else _a(e, t.x, t.y, t.x, t.y, n, (t, n, r) => {
		for (let i = t * d + n; i <= t * d + r; i++) for (let t = e.starts[i]; t < e.starts[i + 1]; t++) _(e.items[t]);
	});
	return o;
}
function ja(e, t) {
	let { scratch: n, ends: r, coords: i } = e.grid, a = r[t];
	return n.endCall[a] !== e.call && (n.endCall[a] = e.call, n.endAngle[a] = S(e.origin, {
		x: i[t * 2],
		y: i[t * 2 + 1]
	}), n.endHidden[a] = 0), n.endAngle[a];
}
var Ma = {
	t: 0,
	wall: -1
};
function Na(e, t, n, r, i, a) {
	Ma.t = n, Ma.wall = -1, Pa(e, t, r, i, a), e.edgeOn.length > 0 && !(r && Ma.wall >= 0) && oa(e, t, i, a, Ma);
}
function Pa(e, t, n, r, i) {
	let { grid: a, origin: o } = e, { scratch: s, walls: c, minX: l, minY: u, cell: d, cols: f, rows: m, starts: h, items: g } = a, _ = Ma.t, v = 0, y = Infinity, b = l + f * d, x = u + m * d;
	if (r !== 0) {
		let e = (l - o.x) / r, t = (b - o.x) / r;
		v = Math.max(v, Math.min(e, t)), y = Math.min(y, Math.max(e, t));
	} else if (o.x < l || o.x > b) return;
	if (i !== 0) {
		let e = (u - o.y) / i, t = (x - o.y) / i;
		v = Math.max(v, Math.min(e, t)), y = Math.min(y, Math.max(e, t));
	} else if (o.y < u || o.y > x) return;
	if (v > y || v > _) return;
	s.walk = ka(s.walk), s.walk === 1 && s.seen.fill(0);
	let S = s.walk, C = Math.min(f - 1, Math.max(0, Math.floor((o.x + r * v - l) / d))), w = Math.min(m - 1, Math.max(0, Math.floor((o.y + i * v - u) / d))), T = r > 0 ? 1 : r < 0 ? -1 : 0, ee = i > 0 ? 1 : i < 0 ? -1 : 0;
	for (;;) {
		let a = w * f + C;
		for (let l = h[a]; l < h[a + 1]; l++) {
			let a = g[l];
			if (s.seen[a] === S || (s.seen[a] = S, s.inReach[a] !== e.call || !Gi(s.from[a], s.to[a], s.wraps[a] === 1, t))) continue;
			let u = c[a], d = p(o, r, i, u.p1, u.p2);
			if (d < Ma.t && (Ma.t = d, Ma.wall = a, n)) return;
		}
		let _ = T > 0 ? (l + (C + 1) * d - o.x) / r : T < 0 ? (l + C * d - o.x) / r : Infinity, v = ee > 0 ? (u + (w + 1) * d - o.y) / i : ee < 0 ? (u + w * d - o.y) / i : Infinity, y = Math.min(_, v);
		if (Ma.t < y * .999999999 || (_ <= v ? C += T : w += ee, C < 0 || C >= f || w < 0 || w >= m)) return;
	}
}
function Fa(e, t, n, r = Math.cos(t), i = Math.sin(t)) {
	return Na(e, t, n, !1, r, i), {
		t: Ma.t,
		wall: Ma.wall
	};
}
function Ia(e, t, n) {
	return La(e, t, n, Math.cos(t), Math.sin(t)) >= 0;
}
function La(e, t, n, r, i) {
	return Na(e, t, n, !0, r, i), Ma.t < n ? Ma.wall : -1;
}
function Ra(e, t, n, r, i, a) {
	let { scratch: o, walls: s } = e.grid;
	return o.inReach[t] !== e.call || !Gi(o.from[t], o.to[t], o.wraps[t] === 1, n) ? !1 : p(e.origin, r, i, s[t].p1, s[t].p2) < a;
}
function za(e, t, n, r) {
	let { grid: i } = e, { scratch: a, walls: o, cols: s, starts: c, items: l } = i;
	a.walk = ka(a.walk), a.walk === 1 && a.seen.fill(0);
	let u = a.walk, d = [];
	return _a(i, t.x, t.y, n.x, n.y, r, (i, f, p) => {
		for (let m = i * s + f; m <= i * s + p; m++) for (let i = c[m]; i < c[m + 1]; i++) {
			let s = l[i];
			a.seen[s] !== u && (a.seen[s] = u, a.inReach[s] === e.call && Ba(t, n, o[s], r) && d.push(s));
		}
	}), d;
}
function Ba(e, t, n, r) {
	let { p1: i, p2: a } = n, o = (e, t, n) => (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x), s = o(e, t, i), c = o(e, t, a), l = o(i, a, e), u = o(i, a, t);
	if ((s > 0 && c < 0 || s < 0 && c > 0) && (l > 0 && u < 0 || l < 0 && u > 0)) return !0;
	let d = r * r;
	return C(i, e, t) <= d || C(a, e, t) <= d || C(e, i, a) <= d || C(t, i, a) <= d;
}
// src/core/map/vendor/atlas-lighting/app/vision/hiddenEnds.ts
var Va = 64, Ha = 2 * Math.PI / Va;
function Ua(e) {
	return {
		boundary: e,
		last: new Int32Array(Va).fill(-1)
	};
}
function Wa(e, t, n, r, i) {
	let { origin: a, radius: o } = e, s = Math.min(o, Math.hypot(t - a.x, n - a.y) * .999999999);
	if (!i) return Ia(e, r, s);
	let c = Math.cos(r), l = Math.sin(r), u = Math.min(63, Math.max(0, Math.floor((r + Math.PI) / Ha)));
	for (let t of [
		i.boundary[u],
		i.boundary[(u + 1) % Va],
		i.last[u]
	]) if (t >= 0 && Ra(e, t, r, c, l, s)) return !0;
	let d = La(e, r, s, c, l);
	return d >= 0 && (i.last[u] = d), d >= 0;
}
var Ga = 1e-5;
function Ka(e) {
	return -Math.PI + 2 * Math.PI * e / 64;
}
function qa(e) {
	let t = e.length, n = new Float64Array(3 * t), r = 0, i = 0, a = 0;
	for (let o = 0; o < n.length; o++) {
		let s = r < t ? e[r] - Ga : Infinity, c = i < t ? e[i] : Infinity, l = a < t ? e[a] + Ga : Infinity;
		s <= c && s <= l ? (n[o] = s, r++) : c <= l ? (n[o] = c, i++) : (n[o] = l, a++);
	}
	return n;
}
function Ja(e, t, n, r) {
	let i = qa(e.subarray(0, t).sort()), a = qa(n.subarray(0, r).sort()), o = 64 + i.length + a.length, s = new Float64Array(o), c = new Uint32Array(o), l = new Uint8Array(o), u = 0, d = 0, f = 0, p = 0;
	for (let e = 0; e < o; e++) {
		let e = d < 64 ? Ka(d) : Infinity, t = f < i.length ? i[f] : Infinity, n = p < a.length ? a[p] : Infinity, r, o;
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
function Ya(e, t, n) {
	return t.wall < 0 || n.wall < 0 || !(t.t < e.radius) || !(n.t < e.radius) ? !1 : e.grid.walls[t.wall] === e.grid.walls[n.wall];
}
function Xa(e, t, n) {
	return !n && e >= -Math.PI && e <= Math.PI && t >= -Math.PI && t <= Math.PI;
}
function Za(e, t, n) {
	let { scratch: r } = e.grid;
	return e.edgeOn.every((e) => {
		let i = r.from[e] - 2 * Hi, a = r.to[e] + 2 * Hi;
		return r.wraps[e] === 1 ? n < i && t > a : n < i || t > a;
	});
}
function Qa(e, t, n, r) {
	let i = za(e, t, n, da);
	return i.includes(r) || i.push(r), i;
}
function $a(e, t, n, r = Math.cos(n), i = Math.sin(n)) {
	let { origin: a, radius: o, grid: s } = e, { scratch: c, walls: l } = s, u = o;
	for (let e of t) {
		if (!Gi(c.from[e], c.to[e], c.wraps[e] === 1, n)) continue;
		let t = l[e];
		u = Math.min(u, p(a, r, i, t.p1, t.p2));
	}
	return u;
}
// src/core/map/vendor/atlas-lighting/app/vision/culledSweep.ts
function eo(e, t, n, r) {
	if (!wa(e.x) || !wa(e.y) || !Ta(t)) return null;
	let i = Oa(n);
	if (!i) return null;
	let a = Aa(i, e, t, r);
	if (a.limited) return null;
	let o = Array.from({ length: 64 }, (e, n) => Fa(a, Ka(n), t)), s = no(a, to(a, Ua(Int32Array.from(o, (e) => e.wall))), o);
	return ro(a, s), ao(e, s);
}
function to(e, t) {
	let { grid: n, origin: r, reachCount: i } = e, { scratch: a, coords: o, ends: s } = n, c = new Float64Array(2 * i), l = new Float64Array(2 * i), u = 0, d = 0;
	for (let n = 0; n < i; n++) {
		let i = a.reach[n];
		for (let n = i * 2; n <= i * 2 + 1; n++) {
			let i = o[n * 2], f = o[n * 2 + 1];
			if (i === r.x && f === r.y) continue;
			let p = ja(e, n), m = s[n];
			a.endHidden[m] === 0 && (a.endHidden[m] = Wa(e, i, f, p, t) ? 1 : 2), a.endHidden[m] === 1 ? l[d++] = p : c[u++] = p;
		}
	}
	return Ja(c, u, l, d);
}
function no(e, t, n) {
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
		let u = s < 64 && a === Ka(s) ? n[s++] : Fa(e, a, e.radius, c, l);
		o.reach[t] = u.t, o.wall[t] = u.wall;
	}
	return o;
}
function ro(e, t) {
	let { cast: n, length: r } = t.plan, i = 0;
	for (; !n[i];) i++;
	let a = i;
	do {
		let o = a + 1;
		for (; o < r && !n[o];) o++;
		o >= r && (o = i), io(e, t, a, o), a = o;
	} while (a !== i);
}
function io(e, t, n, r) {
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
		if (Ya(e, p, m) && Xa(o[n], o[t], t < n) && Za(e, o[n], o[t])) {
			let r = Qa(e, {
				x: i.x + c[n] * p.t,
				y: i.y + l[n] * p.t
			}, {
				x: i.x + c[t] * m.t,
				y: i.y + l[t] * m.t
			}, p.wall >= 0 ? p.wall : m.wall);
			for (let i = (n + 1) % s; i !== t; i = (i + 1) % s) u[i] = $a(e, r, o[i], c[i], l[i]);
			continue;
		}
		let h = (n + 1 + Math.floor((r - 1) / 2)) % s, g = Fa(e, o[h], a, c[h], l[h]);
		u[h] = g.t, d[h] = g.wall, f.push(n, h, h, t);
	}
}
function ao(e, { plan: t, dx: n, dy: r, reach: i }) {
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
var oo = 64, so = 1e-5;
function co(e, t, n, r) {
	let i = n * n;
	return e.filter((e) => ra(e, t, i, r));
}
function lo(e, t, n, r, i) {
	let a = eo(e, t, n, i) ?? fo(e, t, n, i).polygon;
	return r && r.angle < 2 * Math.PI ? Pi(e, a, r) : a;
}
function uo(e, t, n, r) {
	return fo(e, t, n, r, !0);
}
function fo(e, t, n, r, i = !1) {
	let a = co(n, e, t, r), o = a.some((e) => e.limited), s = [], c = [], l = [];
	for (let e = 0; e < oo; e++) l.push(-Math.PI + 2 * Math.PI * e / oo);
	for (let t of a) for (let n of [t.p1, t.p2]) {
		if (n.x === e.x && n.y === e.y) continue;
		let t = S(e, n);
		l.push(t - so, t, t + so);
	}
	let u = o ? ai(a.filter((e) => e.limited)) : null;
	if (u) for (let t of [...pi(a), ...u.points]) {
		let n = S(e, t);
		l.push(n - so, n, n + so);
	}
	l.sort((e, t) => e - t);
	let d = Wi(e, a), f = d.filter((e) => e.wraps), p = d.filter((e) => !e.wraps).sort((e, t) => e.from - t.from), m = 0, h = [];
	return {
		polygon: l.map((n) => {
			for (; m < p.length && p[m].from <= n + 1e-4;) h.push(p[m++]);
			h = h.filter((e) => e.to >= n - Hi);
			let r = Math.cos(n), a = Math.sin(n), o = t;
			s.length = 0;
			let l = (t) => {
				if (u && t.limited) {
					let n = di(e, r, a, t);
					n && s.push(n);
				} else o = Math.min(o, _(e, n, t.p1, t.p2));
			};
			for (let e of h) l(e.wall);
			for (let e of f) Ki(e, n) && l(e.wall);
			let d = u ? fi(s, u) : null, g = null;
			if (d !== null && d.t < o && (o = d.t, g = d.walls), i) {
				let e = s.reduce((e, t) => t.t < e.t ? t : e, po);
				e.t >= t ? (o = t, g = null) : e.t > o && (o = e.t, g = s.filter((t) => t.t === e.t).map((e) => e.wall));
			}
			return c.push(g), {
				x: e.x + r * o,
				y: e.y + a * o
			};
		}),
		stops: c
	};
}
var po = { t: Infinity };
function mo(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let a = t[r], o = t[i];
		a.y > e.y != o.y > e.y && e.x < (o.x - a.x) * (e.y - a.y) / (o.y - a.y) + a.x && (n = !n);
	}
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightArea.ts
function ho(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let { x: a, y: o } of e) t = Math.min(t, a), n = Math.min(n, o), r = Math.max(r, a), i = Math.max(i, o);
	return [
		t,
		n,
		r - t,
		i - n
	];
}
function go(e, t) {
	let n = 0;
	for (let r of e) n = Math.max(n, Math.hypot(r.x - t.x, r.y - t.y));
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightingObjects.ts
var _o = /* @__PURE__ */ new WeakMap(), vo = (e) => typeof e == "number" && Number.isFinite(e);
function yo(e) {
	return Ar(e) ? (_o.has(e) || _o.set(e, bo(e)), _o.get(e) ?? null) : null;
}
function bo(e) {
	let t = (e) => Ar(e) && vo(e.x) && vo(e.y);
	if (typeof e.id != "string" || !t(e.p1) || !t(e.p2)) return null;
	let { locked: n, blocks: r, limited: i, ...a } = e, o = (e) => e === void 0 || e === !0, s = r === "sight" || r === "light" || r === "movement";
	return o(n) && i === void 0 && (r === void 0 || s) ? e : {
		...a,
		...n === !0 && { locked: n },
		...s && { blocks: r }
	};
}
// src/core/map/vendor/atlas-lighting/app/vision/wallList.ts
var xo = /* @__PURE__ */ new WeakMap();
function So(e) {
	let t = xo.get(e);
	return t || (t = Object.values(e).flatMap((e) => yo(e) ?? []), xo.set(e, t)), t;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEnds.ts
var Co = 10;
function wo(e, t, n, { skip: r, avoid: i = [], also: a = [] } = {}) {
	let o = So(t).flatMap((e) => r?.has(e.id) ? [] : [e.p1, e.p2]), s = null, c = Co / n;
	for (let t of [...o, ...a]) {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		n <= c && !i.some((e) => Eo(e, t)) && (c = n, s = t);
	}
	return s ? {
		x: s.x,
		y: s.y
	} : null;
}
function To(e, t) {
	return So(t).flatMap((t) => [...Eo(t.p1, e) ? [{
		wallId: t.id,
		end: "p1"
	}] : [], ...Eo(t.p2, e) ? [{
		wallId: t.id,
		end: "p2"
	}] : []]);
}
function Eo(e, t) {
	return Math.abs(e.x - t.x) < 2 && Math.abs(e.y - t.y) < 2;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEdits.ts
function Do(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = n * n + r * r;
	return i === 0 ? null : ((t.x - e.p1.x) * n + (t.y - e.p1.y) * r) / i;
}
function Oo(e, t) {
	if (e.length <= 2) return [...e];
	let n = e[0], r = e[e.length - 1], i = 0, a = 0;
	for (let t = 1; t < e.length - 1; t++) {
		let o = Math.sqrt(C(e[t], n, r));
		o > i && (i = o, a = t);
	}
	if (i <= t) return [n, r];
	let o = Oo(e.slice(0, a + 1), t), s = Oo(e.slice(a), t);
	return [...o.slice(0, -1), ...s];
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallJoints.ts
var ko = Math.sin(Math.PI / 180);
function Ao(e) {
	let { id: t, kind: n, ...r } = e;
	return r;
}
function jo(e, t, n) {
	let r = Eo(t.p1, n) ? t.p2 : t.p1;
	return Eo(e.p2, n) ? {
		...e,
		p2: r
	} : {
		...e,
		p1: r
	};
}
function Mo(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(n, r) * Math.hypot(i, a);
	return o > 0 && Math.abs(n * a - r * i) / o < ko;
}
function No(e, t) {
	let n = e[t];
	if (!n || n.type !== "door" && n.type !== "secret-door") return null;
	let { closed: r, locked: i, ...a } = Ao(n), o = {
		...a,
		type: "solid"
	}, s = [t];
	for (let r of [n.p1, n.p2]) {
		let n = To(r, e).filter((e) => e.wallId !== t), i = n.length === 1 ? e[n[0].wallId] : void 0;
		i && i.type === "solid" && Mo(i, o) && (o = jo(Ao(i), o, r), s.push(i.id));
	}
	return {
		remove: s,
		add: [o]
	};
}
// src/core/map/wall-edits.ts
var Po = () => ({
	create: [],
	update: [],
	remove: []
}), Fo = [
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
], Io = {
	door: 0,
	ds: 0,
	move: 20,
	sight: 20,
	light: 20,
	sound: 20,
	dir: 0
};
function Lo(e, t) {
	return e === "door" ? {
		...Io,
		door: 1
	} : e === "secret" ? {
		...Io,
		door: 2
	} : e === "window" ? {
		...Io,
		sight: 30,
		light: 30,
		threshold: {
			light: 2 * t,
			sight: 2 * t,
			attenuation: !0
		}
	} : e === "terrain" ? {
		...Io,
		sight: 10,
		light: 10,
		sound: 10
	} : e === "oneway" ? {
		...Io,
		dir: 1
	} : e === "ethereal" ? {
		...Io,
		move: 0,
		sound: 0
	} : { ...Io };
}
var Ro = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), zo = (e, t) => [
	e.x,
	e.y,
	t.x,
	t.y
];
function Bo(e, t, n, r, i) {
	let a = e.map(Ro);
	return a.slice(1).flatMap((e, o) => {
		let s = a[o];
		return s.x === e.x && s.y === e.y ? [] : [{
			_id: r(),
			c: zo(s, e),
			...Lo(t, n),
			...i ? { levels: [i] } : {}
		}];
	});
}
function Vo(e, t) {
	let n = e.reduce((e, t) => e + t.c[0] * t.c[3] - t.c[2] * t.c[1], 0), r = "line" in t ? t.line : t.area === "out" == n > 0 ? "left" : "right";
	return e.map((e) => {
		let t = e.c[2] - e.c[0], n = e.c[3] - e.c[1], i = r === "left" ? {
			x: n,
			y: -t
		} : {
			x: -n,
			y: t
		}, a = ae({
			...e,
			dir: 1
		});
		return {
			...e,
			dir: a && a.x * i.x + a.y * i.y > 0 ? 1 : 2
		};
	});
}
var Ho = (e, t) => Oo(e, t), Uo = (e, t = "solid") => {
	let n = i(e);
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
}, Wo = (e, t = () => "solid") => Object.fromEntries(e.flatMap((e) => {
	let n = Uo(e, t(e));
	return n ? [[e._id, n]] : [];
})), Go = (e, t, n, r = []) => wo(t, Wo(e), n, { also: r });
function Ko(e, t, n) {
	let r = null, i = n;
	for (let n of e) {
		let e = Uo(n);
		if (!e) continue;
		let a = Math.max(0, Math.min(1, Do(e, t) ?? 0)), o = {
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
var qo = (e, t) => {
	let n = P(e).levels, r = P(t).levels;
	return !n.length || !r.length || n.some((e) => r.includes(e));
};
function Jo(e) {
	let { _id: t, c: n, door: r, ds: i, animation: a, doorSound: o, ...s } = e, { door: c, ds: l, levels: u, ...d } = P(e), f = (e) => Array.isArray(e) ? e.map(f) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, f(e[t])])) : e;
	return JSON.stringify(f({
		...s,
		...d,
		levels: [...u].sort()
	}));
}
var Yo = (e) => ({
	x: e.c[2] - e.c[0],
	y: e.c[3] - e.c[1]
}), Xo = (e, t) => {
	let n = Yo(e), r = Yo(t), i = Math.hypot(n.x, n.y) * Math.hypot(r.x, r.y);
	return i > 0 && Math.abs(n.x * r.y - n.y * r.x) / i < Math.sin(Math.PI / 180);
};
function Zo(e, t, n) {
	let r = e.find((e) => e._id === t), i = Po();
	if (!r || !Uo(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || qo(e, r)), o = Wo(a), s = o[t], c = [s.p1, s.p2].flatMap((e) => {
		let n = To(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)).filter((e) => Xo(e, r));
		return n.length ? [n] : [];
	});
	if (!c.length) return {
		...i,
		remove: [t]
	};
	let l = (e) => !P(e).door && !n.has(e._id) && Jo(e) === Jo(r) && (!P(r).dir || Yo(e).x * Yo(r).x + Yo(e).y * Yo(r).y > 0), { animation: u, doorSound: d, ...f } = r, p = {
		...f,
		door: 0,
		ds: 0
	};
	if (n.has(t) || !c.every((e) => e.length === 1 && l(e[0]))) return {
		...i,
		update: [p]
	};
	let m = new Set(c.map((e) => e[0]._id)), h = No(Wo(a, (e) => m.has(e._id) ? "solid" : "door"), t), g = a.find((e) => e._id === h.remove.find((e) => e !== t)), _ = h.add[0];
	return {
		create: [],
		update: [{
			...g,
			c: zo(_.p1, _.p2)
		}],
		remove: h.remove.filter((e) => e !== g._id)
	};
}
function Qo(e, t, n) {
	let r = Ro(n), i = Po();
	for (let { wallId: n, end: a } of To(t, Wo(e))) {
		let t = e.find((e) => e._id === n), o = [...t.c];
		if (o.splice(a === "p1" ? 0 : 2, 2, r.x, r.y), Eo({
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
var $o = (e) => ({
	...e,
	dir: P(e).dir === 1 ? 2 : 1
}), es = (e) => Math.hypot(e.c[2] - e.c[0], e.c[3] - e.c[1]);
function ts(e, t, n) {
	let r = Uo(e);
	if (!r) return null;
	let i = r.p2.x - r.p1.x, a = r.p2.y - r.p1.y, o = (e) => Ro({
		x: r.p1.x + e * i,
		y: r.p1.y + e * a
	}), s = Math.max(0, Math.min(1, Do(r, t) ?? 0));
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
function ns(e, t, n) {
	let r = ts(e, t, null);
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
function rs(e, t, n) {
	let r = To(t, Wo(e));
	if (r.length !== 2) return { error: "junction" };
	let [i, a] = r.map((t) => e.find((e) => e._id === t.wallId));
	if (n.has(i._id) && n.has(a._id)) return { error: "noted" };
	let o = n.has(i._id) ? i : n.has(a._id) ? a : es(i) >= es(a) ? i : a, s = o === i ? a : i, c = (e) => r.find((t) => t.wallId === e._id).end, l = (e) => c(e) === "p1" ? [e.c[2], e.c[3]] : [e.c[0], e.c[1]], u = c(o) === "p1" ? [...l(s), ...l(o)] : [...l(o), ...l(s)], d = (e, t) => {
		let n = P(e).dir;
		return !n || t ? n : 3 - n;
	}, f = Jo(i) === Jo(a) && P(i).door === P(a).door && P(i).ds === P(a).ds, p = (e, t) => ({
		...e,
		dir: d(e, t)
	}), m = p(o, !0), h = p(s, c(s) !== c(o));
	return (Jo(m) !== Jo(h) || P(m).door !== P(h).door || P(m).ds !== P(h).ds) && (!f || P(i).dir) || u[0] === u[2] && u[1] === u[3] ? { error: "differs" } : {
		create: [],
		update: [{
			...o,
			c: u
		}],
		remove: [s._id]
	};
}
function is(e, t, n) {
	let r = e.find((e) => e._id === t), i = Po();
	if (!r || !Uo(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || qo(e, r)), o = Wo(a), s = o[t], c = [s.p1, s.p2].map((e) => To(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)));
	if (!c[0].length && !c[1].length) return {
		...i,
		remove: [t]
	};
	let [l, u] = c.map((e) => e.length === 1 && Xo(e[0], r) ? e[0] : null), { threshold: d, ...f } = r, p = {
		...f,
		...Lo("wall", 0)
	};
	if (n.has(t) || !l || !u || P(l).door || P(u).door || Jo(l) !== Jo(u) || n.has(l._id) && n.has(u._id)) return {
		...i,
		update: [p]
	};
	let m = n.has(l._id) ? l : n.has(u._id) ? u : es(l) >= es(u) ? l : u, h = m === l ? u : l, g = (e, t) => Math.hypot(e.c[0] - t.x, e.c[1] - t.y) > Math.hypot(e.c[2] - t.x, e.c[3] - t.y) ? [e.c[0], e.c[1]] : [e.c[2], e.c[3]], _ = m === l ? s.p1 : s.p2, v = m === l ? s.p2 : s.p1, y = g(m, _), b = g(h, v), x = y[0] === m.c[0] && y[1] === m.c[1];
	return {
		create: [],
		update: [{
			...m,
			c: x ? [...y, ...b] : [...b, ...y]
		}],
		remove: [t, h._id]
	};
}
function as(e) {
	let t = P(e), n = (e) => [
		e.door,
		e.move,
		e.sight,
		e.light,
		e.sound,
		+!!e.dir
	].join();
	return Fo.find((e) => n(P(Lo(e.id, 0))) === n(t))?.id ?? null;
}
function os(e, t) {
	let n = e.find((e) => e._id === t), r = Wo(e);
	if (!n || !r[t]) return n ? [t] : [];
	let i = (e) => `${T(e)}|${Ie(e)}`, a = [t], o = new Set(a);
	for (let s of [r[t].p1, r[t].p2]) {
		let c = t, l = s;
		for (;;) {
			let t = To(l, r);
			if (t.length !== 2) break;
			let s = t.find((e) => e.wallId !== c), u = s && e.find((e) => e._id === s.wallId);
			if (!u || o.has(u._id) || i(u) !== i(n)) break;
			o.add(u._id), a.push(u._id), c = u._id, l = s.end === "p1" ? r[u._id].p2 : r[u._id].p1;
		}
	}
	return a;
}
// src/core/map/wall-door.ts
var ss = {
	junction: "这里有岔口，门要避开它",
	opening: "这里已经有门窗，用【选择】改",
	noted: "这段墙挂着笔记，先解除或换个地方",
	differs: "这几段墙的设置不一样",
	apart: "两头要在同一串墙上",
	unclear: "这样放会和墙叠在一起，沿着墙拖，或换个地方"
}, cs = (e, t) => Math.hypot(t.x - e.x, t.y - e.y), ls = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
}), us = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), ds = (e) => Object.fromEntries(e.flatMap((e) => {
	let t = i(e);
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
})), fs = (e, t, n) => {
	let r = t.x - e.x, i = t.y - e.y, a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((n.x - e.x) * r + (n.y - e.y) * i) / a)) : 0;
	return {
		t: o,
		d: Math.hypot(n.x - e.x - o * r, n.y - e.y - o * i)
	};
};
function ps(e, t, n) {
	let r = new Map(e.map((e) => [e._id, e])), i = t[n], a = /* @__PURE__ */ new Set([n]), o = !1, s = (e, n) => {
		let i = [];
		for (;;) {
			let s = To(e, t);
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
			let t = cs(e.from, e.to), n = {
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
var ms = (e, t) => {
	let n = e.closed ? (t % e.total + e.total) % e.total : Math.max(0, Math.min(e.total, t)), r = e.links.find((e) => n <= e.s + e.len) ?? e.links.at(-1);
	return {
		p: ls(r.from, r.to, r.len ? (n - r.s) / r.len : 0),
		link: r
	};
};
function hs(e, t) {
	let n = {
		s: 0,
		d: Infinity
	};
	for (let r of e.links) {
		let e = fs(r.from, r.to, t);
		e.d < n.d && (n = {
			s: r.s + e.t * r.len,
			d: e.d
		});
	}
	return n;
}
var gs = (e, t, n, r) => e.flatMap((e) => {
	let i = t[e._id], a = i ? fs(i.p1, i.p2, n).d : Infinity;
	return a <= r ? [{
		w: e,
		d: a
	}] : [];
}).sort((e, t) => e.d - t.d).map((e) => e.w);
function _s(e, t, n, r, i, a) {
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
			from: ms(e, t).p,
			to: ms(e, n).p
		}
	};
	if (!a) {
		let e = l[0], r = l.at(-1);
		t - e.s < o && (t = e.s), r.s + r.len - n < o && (n = r.s + r.len);
	}
	l = s.filter((e) => e.s + e.len > t + c && e.s < n - c);
	let u = us(ms(e, t).p), d = us(ms(e, n).p), f = {
		from: u,
		to: d
	}, p = (e) => ({
		error: e,
		ghost: f
	});
	if (l.some((e) => P(e.w).door || T(e.w) === "window")) return p(i.limited && l.some((e) => P(e.w).door === 2) ? "differs" : "opening");
	let m = (e) => {
		let t = e.w.c, n = Math.hypot(t[0] - e.from.x, t[1] - e.from.y) < 1, r = P(e.w).dir;
		return {
			...e.w,
			dir: !r || n ? r : 3 - r
		};
	};
	if (new Set(l.map((e) => Jo(m(e)))).size > 1) return p("differs");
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
		let r = [t - e.s > .5 ? [e.from, u] : null, e.s + e.len - n > .5 ? [d, e.to] : null].filter((e) => !!e).filter(([e, t]) => e.x !== t.x || e.y !== t.y).sort((e, t) => cs(t[0], t[1]) - cs(e[0], e[1]));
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
	let b = Lo(r, i.distance), x = r === "window" ? {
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
			...l.slice(1).map((e) => us(e.from)),
			d
		]
	};
}
function vs(e, t, n, r) {
	let i = ds(e);
	if ("run" in t) {
		let a = t.run.filter((e) => i[e]);
		if (!a.length) return null;
		let o = ps(e, i, a[0]), s = new Set(a), c = o.links.flatMap((e, t) => s.has(e.w._id) ? [t] : []), l = o.links[c[0]], u = o.links[c.at(-1)], d = {
			from: us(l.from),
			to: us(u.to)
		}, f = c.filter((e, t) => t > 0 && e !== c[t - 1] + 1).length, p = o.closed && f === 1 && c[0] === 0 && c.at(-1) === o.links.length - 1;
		if (c.length !== s.size || f && !p) return {
			error: "apart",
			ghost: d
		};
		if (!p) return _s(o, l.s, u.s + u.len, n, r, !0);
		let m = c.findIndex((e, t) => t > 0 && e !== c[t - 1] + 1), h = o.links[c[m]], g = o.links[c[m - 1]];
		return _s(o, h.s - o.total, g.s + g.len, n, r, !0);
	}
	if ("at" in t) {
		let a = gs(e, i, t.at, r.tolerance)[0];
		if (!a) return null;
		let o = ps(e, i, a._id), s = hs(o, t.at).s, c = r.width, l = s - c / 2, u = s + c / 2;
		if (r.grid) {
			let e = (e) => {
				let { p: t, link: n } = ms(o, e), i = ts(n.w, t, r.grid);
				return i ? n.s + cs(n.from, i) : e;
			}, t = e(l), n = e(u), i = (e, t) => cs(ms(o, e).p, ms(o, t).p);
			n - t > 1 && i(t, n) >= Math.min(c, i(l, u) * 1.2) * .75 && ([l, u] = [t, n]);
		}
		if (o.total <= u - l) return _s(o, 0, o.total, n, r, !0);
		if (!o.closed) {
			let e = u - l, t = e / 10;
			if (l < -t && o.head || u > o.total + t && o.tail) return {
				error: "junction",
				ghost: {
					from: us(ms(o, l).p),
					to: us(ms(o, u).p)
				}
			};
			l < 0 && ([l, u] = [0, e]), u > o.total && ([l, u] = [o.total - e, o.total]);
		}
		for (let e = 0; e < 12 && cs(ms(o, l).p, ms(o, u).p) < c * .6; e++) {
			let e = l - c * .05, t = u + c * .05;
			if (o.closed ? t - e >= o.total / 2 : e < 0 || t > o.total) break;
			l = e, u = t;
		}
		return _s(o, l, u, n, r, !1);
	}
	return ys(e, i, t.from, t.to, n, r);
}
function ys(e, t, n, r, i, a) {
	let o = cs(n, r), s = {
		from: us(n),
		to: us(r)
	};
	if (o < 1) return {
		error: "unclear",
		ghost: s
	};
	let c = (n) => gs(e, t, n, a.tolerance).length > 0, l = a.tolerance * 1.5 / o, u = !1;
	for (let e = l; e <= 1 - l && !u; e += Math.max(l / 4, .001)) u = c(ls(n, r, e));
	let d = gs(e, t, n, a.tolerance), f = gs(e, t, r, a.tolerance), p = Object.values(t).flatMap((e) => [e.p1, e.p2]), m = (e) => p.find((t) => cs(t, e) <= a.tolerance) ?? null;
	for (let s of d) {
		let c = ps(e, t, s._id), l = hs(c, n), d = hs(c, r);
		if (l.d > a.tolerance || d.d > a.tolerance) continue;
		let [f, p] = l.s <= d.s ? [l.s, d.s] : [d.s, l.s];
		if (c.closed && p - f > c.total / 2 && ([f, p] = [p - c.total, f]), !u && (p - f > o * 2 || m(n) && m(r) && To(m(n), t).length === 1 && To(m(r), t).length === 1) || p - f < 1) continue;
		let h = (e) => {
			let { link: t } = ms(c, e), n = ((e - t.s) % c.total + c.total) % c.total;
			return n < a.tolerance ? e - n : t.len - n < a.tolerance ? e + t.len - n : e;
		};
		return _s(c, h(f), h(p), i, a, !1);
	}
	if (u) return {
		error: d.length && f.length ? "apart" : "unclear",
		ghost: s
	};
	let h = (e, t) => t.length > 0 && !m(e);
	if (!d.some((n) => hs(ps(e, t, n._id), r).d <= a.tolerance) && h(n, d) && h(r, f)) return {
		error: "apart",
		ghost: s
	};
	let g = m(n) ?? n, _ = m(r) ?? r, v = Bo([g, _], i, a.distance, a.newId);
	return v.length ? {
		edit: {
			create: v,
			update: [],
			remove: []
		},
		door: {
			from: us(g),
			to: us(_)
		}
	} : {
		error: "unclear",
		ghost: s
	};
}
function bs(e, t, n, r, i) {
	let a = e.find((e) => e._id === t);
	if (!a) return null;
	let [o, s, c, l] = a.c, u = ds(e), d = [{
		x: o,
		y: s
	}, {
		x: c,
		y: l
	}].flatMap((n) => To(n, u).filter((e) => e.wallId !== t).map((t) => e.find((e) => e._id === t.wallId))).find((e) => !P(e).door && T(e) !== "window");
	if (!d) return null;
	let f = P(a).door === 2 ? "secret" : P(a).door === 1 ? "door" : "window", p = "\0door", m = {
		...structuredClone(d),
		_id: p,
		c: [...a.c]
	}, h = e.map((e) => e._id === t ? m : e), g = ds(h);
	if (!gs(h, g, r, i.tolerance).length) return null;
	let _ = ps(h, g, p), v = _.links.find((e) => e.w._id === p), y = cs(v.from, n) <= cs(v.to, n), b = y ? v.s : v.s + v.len, x = y ? _.links.filter((e) => e.s >= v.s - 1e-6) : _.links.filter((e) => e.s <= v.s + 1e-6), S = _.closed ? _.links.filter((e) => !x.includes(e)).map((e) => ({
		...e,
		s: e.s + (y ? _.total : -_.total)
	})) : [], C = hs({
		..._,
		links: [...x, ...S]
	}, r);
	if (C.d > i.tolerance) return null;
	let w = Math.min(b, C.s), ee = Math.max(b, C.s);
	if (ee - w > Math.max(v.len, cs(n, r)) * 2) return {
		error: "unclear",
		ghost: {
			from: us(n),
			to: us(r)
		}
	};
	let E = _s(_, w, ee, f, i, !0);
	if ("error" in E) return E;
	let te = (e, t) => e.c[0] === t.x && e.c[1] === t.y || e.c[2] === t.x && e.c[3] === t.y, ne = [...E.edit.create, ...E.edit.update], D = ne.find((e) => te(e, E.door.from) && te(e, E.door.to) && !!(P(e).door || T(e) === "window")), re = {
		...structuredClone(a),
		c: D.c
	}, ie = new Set(e.map((e) => e._id)), ae = new Set(E.edit.remove), oe = ne.filter((e) => e !== D).map((e) => e._id === p ? {
		...e,
		_id: i.newId()
	} : e), O = oe.find((e) => !ie.has(e._id) && Jo(e) === Jo(d));
	if (O) {
		let n = [...e.filter((e) => e._id !== t && !ae.has(e._id) && !oe.some((t) => t._id === e._id)), ...oe], r = (e, t) => n.filter((n) => te(n, {
			x: e,
			y: t
		})).length > 2, a = n.find((e) => e !== O && !P(e).door && T(e) !== "window" && !i.noted.has(e._id) && Jo(e) === Jo(O) && Xo(e, O) && [0, 2].some((t) => te(O, {
			x: e.c[t],
			y: e.c[t + 1]
		}) && !r(e.c[t], e.c[t + 1])));
		if (a) {
			let e = [0, 2].find((e) => te(O, {
				x: a.c[e],
				y: a.c[e + 1]
			})), t = O.c[0] === a.c[e] && O.c[1] === a.c[e + 1] ? [O.c[2], O.c[3]] : [O.c[0], O.c[1]], n = {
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
			oe = [...oe.filter((e) => e !== O && e._id !== a._id), n];
		}
	}
	return {
		door: E.door,
		path: E.path,
		edit: {
			update: [re, ...oe.filter((e) => ie.has(e._id))],
			create: oe.filter((e) => !ie.has(e._id)),
			remove: E.edit.remove.filter((e) => e !== p && e !== t)
		}
	};
}
// src/core/map/move-cost.ts
var xs = "difficultTerrain", Ss = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Cs(e) {
	if (!Ss(e) || !Array.isArray(e.behaviors)) return null;
	let t = {};
	for (let n of e.behaviors) if (Ss(n) && n.type === "modifyMovementCost" && n.disabled !== !0 && Ss(n.system) && Ss(n.system.difficulties)) for (let [e, r] of Object.entries(n.system.difficulties)) typeof r == "number" && Number.isFinite(r) && (t[e] = Math.max(t[e] ?? 0, r));
	return Object.values(t).some((e) => e !== 1) ? t : null;
}
function ws(e, t, n) {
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
function Ts(e, t, n, r) {
	let i = null;
	for (let a of e) {
		let e = a.by ? a.by[n] : r ? void 0 : 2;
		e !== void 0 && ws(a.polygons, t.x, t.y) && (i = i === null ? e : Math.max(i, e));
	}
	return i ?? 1;
}
// src/core/map/movement.ts
var Es = (e) => typeof e == "number" && Number.isFinite(e) && e > 0 ? e : 0;
function Ds(e, t) {
	if (!e || !t) return [];
	let n = Es(t[e.modes[0]?.id ?? ""]);
	return e.modes.flatMap((e) => {
		let r = Es(t[e.id]), i = r || (e.walkFallback ? n : 0);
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
function Os(e, t, n) {
	return e.find((e) => e.id === n) ?? e.find((e) => e.id === t?.modes[0]?.id) ?? [...e].sort((e, t) => t.feet - e.feet)[0] ?? null;
}
var ks = (e) => [
	"ft",
	"feet",
	"foot",
	"尺",
	"英尺"
].includes(e.trim().toLowerCase()), As = (e, t) => e <= t + 1e-6 ? "normal" : e <= t * 2 + 1e-6 ? "dash" : "over", js = 1e-6;
function Ms(e, t) {
	let n = new Float64Array(e.length * 4);
	return e.forEach((e, t) => n.set(e, t * 4)), {
		lines: n,
		gap: t
	};
}
function Ns(e, t, n, r, i, a, o) {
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
function Ps(e, t, n, r, i, a, o, s, c) {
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
		_(Ns(e, t, n, r, o, s, c));
	}
	return _(Ns(e, t, n, r, i, a, c)), g;
}
function Fs({ lines: e }, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y;
	if (!(Math.hypot(i, a) > js)) return null;
	let o = Math.min(t.x, n.x) - r, s = Math.max(t.x, n.x) + r, c = Math.min(t.y, n.y) - r, l = Math.max(t.y, n.y) + r, u = null;
	for (let n = 0; n < e.length; n += 4) {
		let d = e[n], f = e[n + 1], p = e[n + 2], m = e[n + 3];
		if (Math.max(d, p) < o || Math.min(d, p) > s || Math.max(f, m) < c || Math.min(f, m) > l) continue;
		let h = Ps(t.x, t.y, i, a, d, f, p, m, r);
		h !== null && (u === null || h.t < u.t) && (u = h);
	}
	return u;
}
function Is(e, t, n) {
	return Fs(e, t, n, e.gap) === null;
}
// src/core/map/wall-collision.ts
function Ls(e, t, n) {
	return e.flatMap((e) => {
		let r = pt(e, n), a = i(r);
		if (!a || !l(r, t) || !d(r)) return [];
		let o = P(r);
		return [{
			id: String(e._id),
			seg: a,
			side: ae(r),
			door: o.door,
			ds: o.ds
		}];
	});
}
function Rs(e, [t, n, r, i]) {
	let a = r - t, o = i - n, s = a * a + o * o, c = s ? Math.max(0, Math.min(1, ((e.x - t) * a + (e.y - n) * o) / s)) : 0;
	return Math.hypot(e.x - t - a * c, e.y - n - o * c);
}
var zs = 1, Bs = 2, Vs = 256, Hs = /* @__PURE__ */ new WeakMap();
function Us(e, t, n) {
	if (e.length < 48) return e;
	let r = (e, t) => [Math.floor((Math.min(e, t) - Bs) / Vs), Math.floor((Math.max(e, t) + Bs) / Vs)], i = Hs.get(e);
	if (!i) {
		i = /* @__PURE__ */ new Map();
		for (let t of e) {
			let [e, n] = r(t.seg[0], t.seg[2]), [a, o] = r(t.seg[1], t.seg[3]);
			for (let r = e; r <= n; r++) for (let e = a; e <= o; e++) {
				let n = `${r},${e}`, a = i.get(n);
				a ? a.push(t) : i.set(n, [t]);
			}
		}
		Hs.set(e, i);
	}
	let [a, o] = r(t.x, n.x), [s, c] = r(t.y, n.y), l = /* @__PURE__ */ new Set();
	for (let e = a; e <= o; e++) for (let t = s; t <= c; t++) for (let n of i.get(`${e},${t}`) ?? []) l.add(n);
	return [...l];
}
function Ws(e, t) {
	return e.filter((e) => (!e.side || (t.x - e.seg[0]) * e.side.x + (t.y - e.seg[1]) * e.side.y > 0) && Rs(t, e.seg) >= zs);
}
var Gs = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
});
function Ks(e, t, n) {
	let r = Ws(Us(e, t, n), t), i = Ms(r.map((e) => e.seg), Bs);
	if (!r.length || Is(i, t, n)) return {
		at: n,
		by: null
	};
	let a = 0, o = 1;
	for (let e = 0; e < 32; e++) {
		let e = (a + o) / 2;
		Is(i, t, Gs(t, n, e)) ? a = e : o = e;
	}
	let s = Gs(t, n, o);
	return {
		at: Gs(t, n, a),
		by: r.find((e) => !Is(Ms([e.seg], Bs), t, s)) ?? r[0]
	};
}
var qs = (e, t, n) => Is(Ms(Ws(Us(e, t, n), t).map((e) => e.seg), Bs), t, n), Js = Math.sqrt(3);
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
function uc(e, t, n, r, i = !1, a = []) {
	let o = 0, s = 0, c = 0, l = v(e), u = le(e), d = l && t[0] ? x(e, t[0]) : null;
	for (let i = 1; i < t.length; i++) {
		let f = t[i - 1], p = t[i], m = (a[i] ?? 0) - (a[i - 1] ?? 0), h = (e) => ({
			x: f.x + (p.x - f.x) * e,
			y: f.y + (p.y - f.y) * e
		}), g = [], _;
		if (l) {
			let t = Math.max(1, Math.ceil(Math.hypot(p.x - f.x, p.y - f.y) / (u / 4)));
			for (let n = 1; n <= t; n++) {
				let i = x(e, h(n / t));
				d && i.i === d.i && i.j === d.j || (d = i, g.push(r(bt(e, i))));
			}
			_ = [g.length, 0];
		} else {
			let t = x(e, f), n = x(e, p);
			_ = [Math.abs(n.j - t.j), Math.abs(n.i - t.i)];
			let i = Math.max(_[0], _[1]);
			for (let e = 1; e <= i; e++) g.push(r(h(e / i)));
		}
		let v = lc(_[0], _[1], m, n, c);
		c = v.walked, o += v.cells, g.length ? s += v.cells * (g.reduce((e, t) => e + t - 1, 0) / g.length) : v.cells && (s += v.cells * (r(p) - 1));
	}
	return {
		cells: o,
		cost: o + s + (i ? o : 0),
		extra: s
	};
}
function dc(e, n) {
	if (v(e)) return t(e, n);
	let r = le(e);
	return sc(cc, n.map((e) => ({
		x: e.x / r,
		y: e.y / r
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
	let { from: t, to: n, grid: r, rule: i, blockers: a, multiplier: o } = e, s = !!r && v(r), c = r ? le(r) : e.cell, l = s ? x(r, n) : {
		i: 0,
		j: 0
	}, u = s ? (() => {
		let e = bt(r, l);
		return {
			x: n.x - e.x,
			y: n.y - e.y
		};
	})() : {
		x: 0,
		y: 0
	}, d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = (e) => {
		let t = `${e.i},${e.j}`, i = d.get(t);
		if (!i) {
			let a = s ? bt(r, e) : {
				x: n.x + e.j * c,
				y: n.y + e.i * c
			};
			i = {
				id: t,
				i: e.i,
				j: e.j,
				at: {
					x: a.x + u.x,
					y: a.y + u.y
				}
			}, d.set(t, i);
		}
		return i;
	}, m = {
		id: "start",
		i: 0,
		j: 0,
		at: t
	}, h = p(l), g = (t) => t.x >= 0 && t.y >= 0 && t.x <= e.width && t.y <= e.height, _ = (e) => {
		let t = [];
		for (let n = -1; n <= 1; n++) for (let r = -1; r <= 1; r++) (n || r) && t.push(p({
			i: e.i + n,
			j: e.j + r
		}));
		if (!s) return t;
		let n = p(e).at, r = (e) => Math.hypot(e.at.x - n.x, e.at.y - n.y);
		return t.sort((e, t) => r(e) - r(t)).slice(0, 6);
	}, y = () => {
		if (s) {
			let e = x(r, {
				x: t.x - u.x,
				y: t.y - u.y
			});
			return [p(e), ..._(e)];
		}
		let e = Math.floor((t.y - n.y) / c), i = Math.floor((t.x - n.x) / c), a = [];
		for (let n = -1; n <= 2; n++) for (let r = -1; r <= 2; r++) {
			let o = p({
				i: e + n,
				j: i + r
			});
			Math.max(Math.abs(o.at.x - t.x), Math.abs(o.at.y - t.y)) <= c * 1.5 && a.push(o);
		}
		return a;
	}, b = (e) => {
		let t = f.get(e.id);
		return t === void 0 && f.set(e.id, t = o(e.at)), t;
	}, S = (e) => r ? uc(r, e, i, o).cost : e.reduce((t, n, r) => r ? t + Math.hypot(n.x - e[r - 1].x, n.y - e[r - 1].y) / c : 0, 0), C = i === "euclidean" ? Math.SQRT2 : i === "alternating" ? 1.5 : 1.0001, w = new pc({
		id: (e) => e.id,
		neighbors: (e, t) => (e === m ? y() : _(e)).filter((n) => !t(n.id) && g(n.at) && qs(a, e.at, n.at)),
		cost: (e, t) => (e === m ? Math.hypot(t.at.x - e.at.x, t.at.y - e.at.y) / c : !s && e.i !== t.i && e.j !== t.j ? C : 1) * b(t),
		estimate: (e) => {
			let t = Math.abs(e.at.x - n.x) / c, r = Math.abs(e.at.y - n.y) / c;
			return (s || i === "euclidean" ? Math.hypot(t, r) : Math.max(t, r) + (i === "alternating" ? Math.min(t, r) * .5 : 0)) * 1.001;
		},
		isTarget: (e) => e === h,
		shortcut: (e, t, n) => qs(a, e.at, n.at) && S([e.at, n.at]) <= S([
			e.at,
			t.at,
			n.at
		]) + 1e-6
	}, m), T = g(n) && _(l).some((e) => qs(a, e.at, n)) ? void 0 : null;
	return {
		get expanded() {
			return w.expanded;
		},
		run(e) {
			for (; T === void 0;) {
				for (let e = 0; e < 32 && T === void 0; e++) {
					let e = w.step();
					e === null || w.expanded >= 8e3 ? T = null : e && (T = w.postProcessResult(e).map((e) => e === h ? n : e.at));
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
var _c = (e) => e instanceof Error ? e.message : String(e), vc = F("map-movement", () => {
	let e = c(), t = _t(), n = (t) => (e.current?.walls ?? []).find((e) => e._id === t) ?? null;
	async function r(r, i) {
		let a = n(r);
		if (!a) return !1;
		let o = P(a);
		if (!o.door || o.ds === i || o.door === 2 && e.local?.sight === "limited") return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能开关门"), !1;
		let s = e.undoMark();
		try {
			await e.editWall(r, { ds: i });
		} catch (e) {
			return t.error(`门没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		return at({ kind: "door" }), e.undoToast(i === 2 ? "门锁上了" : i === 1 ? "门开了" : o.ds === 2 ? "门解锁了" : "门关上了", s), !0;
	}
	let a = () => {
		let t = e.current?.grid;
		return {
			size: t?.size || 100,
			distance: t?.distance || 5
		};
	}, o = () => e.local?.sight === "limited", s = (t, n) => {
		let r = w(e.current);
		return {
			...t,
			c: [
				t.c[0] + n * r.x,
				t.c[1] + n * r.y,
				t.c[2] + n * r.x,
				t.c[3] + n * r.y
			]
		};
	}, u = () => (e.current?.walls ?? []).filter((t) => l(t, e.level?._id) && i(t)).map((e) => s(e, -1));
	function d() {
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
	function f(t) {
		let n = e.scenes.find((e) => e._id === t.scene);
		if (!n) return [];
		let r = w(e.asWritten(n));
		return (n.walls ?? []).filter((e) => l(e, t.level) && i(e)).map((e) => ({
			...e,
			c: [
				e.c[0] - r.x,
				e.c[1] - r.y,
				e.c[2] - r.x,
				e.c[3] - r.y
			]
		}));
	}
	async function p(n, r, i) {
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
		at({ kind: "walls" }), r && e.undoToast(r, a);
		let o = new Set([...n.create, ...n.update].map((e) => e._id)), s = e.sceneObjects.items.filter((e) => e.collection === "walls" && o.has(e.id) && !e.checked);
		return s.length && e.setHidden(s.reduce((e, t) => Ke(new Set(e), t, !0), [...e.hiddenKeys])), !0;
	}
	let m = (e = [], t = [], n = []) => ({
		update: e,
		create: t,
		remove: n
	}), h = (t) => ((t ? e.scenes.find((e) => e._id === t.scene) : e.current)?.levels?.length ?? 0) > 1 ? (t ? t.level : e.level?._id) ?? void 0 : void 0, g = (t) => t ? e.scenes.find((e) => e._id === t.scene)?.grid?.distance || 5 : a().distance, _ = (e, t, n = {}) => {
		let r = Bo(e, t, g(n.at), We, h(n.at));
		return n.side && (r = Vo(r, n.side)), n.locked && (r = r.map((e) => P(e).door ? {
			...e,
			ds: 2
		} : e)), p(m([], r), null, n.at?.scene);
	};
	function v(t, n) {
		let r = e.scenes.find((e) => e._id === t.at.scene), i = r ? O(r) : null;
		return {
			tolerance: t.tolerance,
			width: i?.size || 100,
			distance: i?.distance || 5,
			noted: d(),
			limited: o(),
			grid: t.grid && i ? i : null,
			newId: n
		};
	}
	let y = (e, t, n) => vs(f(n.at), e, t, v(n, () => "preview"));
	async function b(e, t, n) {
		if (!e) return null;
		if ("error" in e) return { error: e.error };
		let r = h(t.at), { from: i, to: a } = e.door, o = (e) => e.c[0] === i.x && e.c[1] === i.y && e.c[2] === a.x && e.c[3] === a.y, s = (e) => e.c[0] === a.x && e.c[1] === a.y && e.c[2] === i.x && e.c[3] === i.y, c = [...e.edit.create, ...e.edit.update].find((e) => o(e) || s(e)), l = (n) => ({
			...n,
			...t.locked && n === c && P(n).door ? { ds: 2 } : {},
			...r && !n.levels && e.edit.create.includes(n) ? { levels: [r] } : {}
		});
		return await p({
			...e.edit,
			create: e.edit.create.map(l),
			update: e.edit.update.map(l)
		}, n ?? null, t.at.scene) ? { id: c?._id ?? "" } : { error: "failed" };
	}
	let x = (e, t, n) => b(vs(f(n.at), e, t, v(n, We)), n), S = (e, t, n, r) => bs(f(r.at), e, t, n, v(r, () => "preview")), C = (e, t, n, r) => b(bs(f(r.at), e, t, n, v(r, We)), r, "改了门的宽度");
	function ee(e, n) {
		let r = Qo(u(), e, n);
		return r ? p(r, "挪了拐点") : (t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1));
	}
	function E(e) {
		let t = u().find((t) => t._id === e);
		if (!t) return Promise.resolve(!1);
		let n = pt(t, o()), r = P(n).door, i = !r && T(n) === "window";
		return p(r ? Zo(u(), e, d()) : i ? is(u(), e, d()) : m([], [], [e]), r ? "删掉了门" : i ? "删掉了窗" : "删掉了一段墙");
	}
	let te = (e) => {
		let t = new Set(e);
		return u().filter((e) => t.has(e._id));
	}, D = (e, t, n) => p(m(te(e).flatMap((e) => {
		let n = {
			...e,
			...t(e)
		};
		return JSON.stringify(n) === JSON.stringify(e) ? [] : [n];
	})), e.length > 1 ? `${n}（${e.length} 段）` : n);
	function ie(e, n) {
		let r = (e) => D(e, () => Lo(n, a().distance), "换了墙的种类");
		if (e.length < 2 || n !== "door" && n !== "secret" && n !== "window") return r(e);
		let i = oe(te(e));
		if (i.every((e) => e.length === 1)) return r(e);
		let s = u(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set();
		for (let e of i) {
			let r = e.length === 1 ? m(s.filter((t) => t._id === e[0]).map((e) => ({
				...e,
				...Lo(n, a().distance)
			}))) : (() => {
				let t = vs(s, { run: e }, n, {
					tolerance: 0,
					width: 0,
					distance: a().distance,
					noted: d(),
					limited: o(),
					grid: null,
					newId: We
				});
				return !t || "error" in t ? t ? t.error : "unclear" : t.edit;
			})();
			if (typeof r == "string") return t.push("info", ss[r]), Promise.resolve(!1);
			for (let e of r.create) l.set(e._id, e);
			for (let e of r.update) (l.has(e._id) ? l : c).set(e._id, e);
			for (let e of r.remove) f.add(e), c.delete(e), l.delete(e);
			let i = new Map([...r.update, ...r.create].map((e) => [e._id, e]));
			s = [...s.filter((e) => !r.remove.includes(e._id) && !i.has(e._id)), ...i.values()];
		}
		return p({
			create: [...l.values()],
			update: [...c.values()],
			remove: [...f]
		}, `换了墙的种类（${e.length} 段）`);
	}
	function oe(e) {
		let t = (e) => [`${e.c[0]},${e.c[1]}`, `${e.c[2]},${e.c[3]}`], n = new Set(e), r = [];
		for (let i of e) {
			if (!n.delete(i)) continue;
			let e = [i];
			for (let r = 0; r < e.length; r++) for (let i of [...n]) t(i).some((n) => t(e[r]).includes(n)) && (n.delete(i), e.push(i));
			r.push(e.map((e) => e._id));
		}
		return r;
	}
	let se = (e, t, n) => D(e, (e) => {
		let r = (n === 30 || n === 40) && (t === "sight" || t === "light"), i = e.threshold ?? {};
		return {
			[t]: n,
			...r && i[t] == null ? { threshold: {
				attenuation: !0,
				...i,
				[t]: 2 * a().distance
			} } : {}
		};
	}, "改了墙的阻挡"), ce = (e) => D(e, (e) => P(e).dir ? { dir: $o(e).dir } : {}, "换了挡路的一边"), le = (e, t) => D(e, (e) => P(pt(e, o())).door ? { ds: t } : {}, t === 2 ? "门锁上了" : t === 1 ? "门开了" : "门关上了");
	function ue(e, n, r) {
		let i = u().find((t) => t._id === e);
		if (!i) return Promise.resolve(!1);
		let a = ns(i, n, We);
		if ("error" in a) return t.push("info", "切口太靠端头了"), Promise.resolve(!1);
		if (!r) return p(a, "断开了墙");
		let o = [...a.update, ...a.create], s = a.create[0], c = Qo(o, s.c[0] === i.c[0] && s.c[1] === i.c[1] ? {
			x: s.c[2],
			y: s.c[3]
		} : {
			x: s.c[0],
			y: s.c[1]
		}, r);
		if (!c) return t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1);
		let l = new Map(c.update.map((e) => [e._id, e]));
		return p({
			create: a.create.map((e) => l.get(e._id) ?? e),
			update: a.update.map((e) => l.get(e._id) ?? e),
			remove: []
		}, "拉出了一个拐点");
	}
	let de = {
		junction: "这里不是正好两段，并不了",
		differs: "两边设置不一样（种类、阻挡、楼层或朝向），没有并",
		noted: "两边都挂着笔记或关联，没有并"
	};
	function fe(e) {
		let n = rs(u(), e, d());
		return "error" in n ? (t.push("info", de[n.error]), Promise.resolve(!1)) : p(n, "并成了一段");
	}
	function pe(e) {
		if (e.length === 1) return E(e[0]);
		let t = u(), n = new Set(e), r = m(), i = /* @__PURE__ */ new Map();
		for (let a of e) {
			let e = t.find((e) => e._id === a);
			if (!e) continue;
			let s = pt(e, o()), c = P(s).door, l = !c && T(s) === "window", u = c || l ? (c ? Zo : is)(t.filter((e) => e._id === a || !n.has(e._id)), a, d()) : m([], [], [a]), f = u.update.some((e) => n.has(e._id)) ? m([], [], [a]) : u;
			for (let e of f.update) i.set(e._id, e);
			for (let e of f.remove) r.remove.push(e), i.delete(e);
			t = t.filter((e) => !f.remove.includes(e._id)).map((e) => i.get(e._id) ?? e);
		}
		return r.update = [...i.values()], p(r, `删掉了 ${e.length} 段墙`);
	}
	let me = (e) => {
		let t = a().size;
		return p(m([], te(e).map((e) => ({
			...structuredClone(e),
			_id: We(),
			c: e.c.map((e) => e + t)
		}))), "复制了墙");
	}, he = L(() => {
		let t = e.current;
		if (!t) return [];
		let n = w(t), r = t.grid?.size || 100, i = e.level?._id, a = [];
		for (let e of t.regions ?? []) {
			let t = Cs(e), s = Array.isArray(e.levels) ? e.levels : [];
			if (!t || i && s.length && !s.includes(i)) continue;
			let c;
			try {
				c = R(Array.isArray(e.shapes) ? e.shapes : [], r, (e, t) => [e - n.x, t - n.y]);
			} catch (t) {
				console.warn("[trpg-assistant] 困难地形区域形状算不出，当没有", e._id, t);
				continue;
			}
			a.push({
				polygons: c,
				by: t,
				shown: !(o() && e.hidden === !0)
			});
		}
		for (let t of e.sceneLayers) {
			let n = t.features.filter((e) => e.properties?.[xs] === !0), r = n.length ? Ue(e.base, t) : null;
			if (r) for (let i of n) {
				let n = i.geometry, o = n?.type === "Polygon" ? [n.coordinates] : n?.type === "MultiPolygon" ? n.coordinates : [];
				if (!o.length) continue;
				let s = t.secretField && i.properties?.[t.secretField] === !0 || it(e.hiddenKeys, t, i);
				a.push({
					polygons: o.map((e) => e.map((e) => e.map((e) => r(e[0], e[1])))),
					by: null,
					shown: !s
				});
			}
		}
		return a;
	}), ge = Je(), _e = ne(), ve = L(() => ge.specs?.movement ?? null);
	function ye(e) {
		let t = Re(e);
		if (!t.personId) return t.runtime?.moves ?? null;
		let n = _e.rows.find((e) => e.id === t.personId);
		return n?.moves ?? (n?.speed == null ? null : { [ve.value?.modes[0]?.id ?? ""]: n.speed });
	}
	let be = (e) => Ds(ve.value, ye(e)), k = (e) => Os(be(e), ve.value, e.movementAction), xe = (t) => e.current ? ge.spot(e.current._id, t)?.token ?? null : null;
	function Ce(e) {
		let t = e.flatMap((e) => {
			let t = xe(e);
			return t ? [be(t)] : [];
		});
		return (t[0] ?? []).filter((e) => t.every((t) => t.some((t) => t.id === e.id)));
	}
	async function Te(n, r) {
		let i = e.current?._id, a = n.flatMap((e) => {
			let t = xe(e);
			return t && i && k(t)?.id !== r ? [{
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
	let Ee = L(() => e.local?.moveStyle[e.current?._id ?? ""] ?? (u().length ? "tactical" : "free"));
	function j(t) {
		let n = e.current?._id;
		e.local && n && (e.local.moveStyle[n] = t);
	}
	let M = {
		key: "",
		list: []
	}, De = L(() => {
		let t = e.current ? Ls(u(), e.level?._id, o()) : [], n = `${e.current?._id}|${e.level?._id}|${o()}|${JSON.stringify(t)}`;
		return n !== M.key && (M = {
			key: n,
			list: t
		}), M.list;
	}), N = L(() => e.gridOn?.diagonals ?? "equidistant"), ke = (e) => ({
		width: Number(e.width ?? 1),
		height: Number(e.height ?? 1),
		...typeof e.shape == "number" ? { shape: e.shape } : {}
	}), Ae = (e, t, n) => (r) => {
		let i = re({
			x: 0,
			y: 0,
			...t
		}, e), a = we({
			x: r.x - i.width / 2,
			y: r.y - i.height / 2,
			...t
		}, e).map((t) => Ts(he.value, bt(e, t), n?.id ?? ve.value?.modes[0]?.id ?? "", n?.airborne ?? !1));
		return a.length ? Math.max(...a) : 1;
	}, je = (t) => re({
		x: 0,
		y: 0,
		...t
	}, O(e.current));
	function Me(t, n, r) {
		let i = e.current, a = w(i), o = ge.placeAt(i._id, t, n, r), s = je(n);
		return {
			x: o.x - a.x + s.width / 2,
			y: o.y - a.y + s.height / 2
		};
	}
	let Ne = L({
		get: () => e.local?.route !== !1,
		set: (t) => {
			e.local && (e.local.route = t);
		}
	}), Fe = {
		for: [],
		byKey: /* @__PURE__ */ new Map()
	};
	function Ie(t, n, r, i) {
		let a = [
			De.value,
			he.value,
			N.value,
			e.gridOn,
			e.current?._id
		];
		(a.some((e, t) => e !== Fe.for[t]) || Fe.byKey.size > 200) && (Fe = {
			for: a,
			byKey: /* @__PURE__ */ new Map()
		});
		let o = je(r), s = [
			t.x,
			t.y,
			n.x,
			n.y,
			o.width,
			o.height,
			i?.id
		].join(), c = Fe.byKey.get(s);
		if (!c) {
			let a = e.gridOn, l = w(e.current);
			c = mc({
				from: t,
				to: n,
				grid: a,
				cell: Math.max(1, Math.min(o.width, o.height)),
				rule: N.value,
				blockers: De.value,
				width: l.width,
				height: l.height,
				multiplier: a ? Ae(a, r, i) : () => 1
			}), Fe.byKey.set(s, c);
		}
		return c;
	}
	function ze(t, n, r, i, a) {
		let o = [t], s = !1;
		for (let t of n) {
			let n = o.at(-1);
			if (qs(De.value, n, t)) {
				o.push(t);
				continue;
			}
			if (Ne.value && a.route !== !1) {
				let e = Ie({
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
			let c = Ks(De.value, n, t), l = Math.hypot(c.at.x - n.x, c.at.y - n.y) || 1, u = (e.gridOn?.size ?? 0) / 2, d = (a.snap && u ? [c.at, {
				x: c.at.x - (c.at.x - n.x) / l * u,
				y: c.at.y - (c.at.y - n.y) / l * u
			}].map((e) => Me(e, r, !0)) : []).find((e) => qs(De.value, n, e)) ?? c.at;
			return Math.hypot(d.x - n.x, d.y - n.y) > .5 && o.push({
				x: d.x,
				y: d.y,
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
	function Be(t, n, r) {
		let i = e.gridOn;
		if (!i) return {
			cost: null,
			distance: null,
			units: "",
			band: null
		};
		let a = uc(i, t, N.value, Ae(i, n, r), r?.surcharge ?? !1, t.map((e) => (e.up ?? 0) / (i.distance || 5))), o = Math.round(a.cost * i.distance * 10) / 10;
		return {
			cost: a,
			distance: o,
			units: i.units,
			band: r && ks(i.units) ? As(o, r.feet) : null
		};
	}
	function Ve(t, n, r) {
		let i = xe(t);
		if (!i || !n.length) return null;
		let a = ke(i), o = z(e.current, i), s = k(i), c = n.at(-1).up ?? 0, l = {
			...Me(n.at(-1), a, r.snap),
			...c ? { up: c } : {}
		};
		if (!r.tactical) return {
			subject: He(i),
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
		let u = ze(o, [...n.slice(0, -1), l], a, s, r);
		return {
			subject: He(i),
			token: i,
			box: a,
			path: u.path,
			want: l,
			mode: s,
			...Be(u.path, a, s),
			by: u.by,
			...u.pending ? { pending: !0 } : {}
		};
	}
	let He = (e) => {
		let t = Re(e).personId;
		return {
			kind: "token",
			tokenId: e._id,
			...t ? { personId: t } : {}
		};
	}, Ge = L({
		get: () => !!e.local?.follow,
		set: (t) => {
			e.local && (e.local.follow = t);
		}
	});
	function F() {
		Ge.value && (Ge.value = !1, t.push("info", "自动跟随已关"));
	}
	let Ye = L(() => new Map(Pe(e.wholeMap ?? {}).flatMap((e) => {
		let t = Re(e.token).personId;
		return t && !e.folded ? [[t, `${e.scene}|${e.token.level ?? ""}`]] : [];
	}))), Xe = L(() => ge.teams.flatMap((t) => {
		let n = /* @__PURE__ */ new Map();
		for (let e of t.ids) {
			let t = Ye.value.get(e);
			t && n.set(t, [...n.get(t) ?? [], e]);
		}
		return [...n].flatMap(([n, r]) => r.length > 1 ? [[qe(e.wholeMap, t, (e) => r.includes(e)), n]] : []);
	}));
	Le(Xe, (t, n) => {
		!e.stepping && n.some(([e, t]) => {
			let n = Ye.value.get(e);
			return !!n && n !== t;
		}) && F();
	}, { flush: "sync" });
	function Ze(t) {
		let n = t ? ge.teams.find((e) => e.ids.includes(t)) : void 0;
		if (!n) return null;
		let r = ge.stateOfTeam(n.who).here, i = n.ids.flatMap((e) => r.find((t) => Re(t.token).personId === e)?.token ?? []);
		if (i.length < 2) return null;
		let a = qe(e.wholeMap, n, (e) => i.some((t) => Re(t).personId === e));
		return {
			leader: a === t,
			followers: i.filter((e) => Re(e).personId !== a)
		};
	}
	function $e(t, n) {
		let r = Ze(Re(t.token).personId), i = O(e.current), a = e.current, o = {
			plans: [],
			lagged: []
		};
		if (!r?.leader || !a) return o;
		let s = t.path[0], c = t.path.at(-1);
		if (Math.hypot(c.x - s.x, c.y - s.y) <= .5) return o;
		let l = hc(t.path, i?.size ?? 100), u = r.followers.filter((e) => e.locked !== !0), d = u.map((e) => z(a, e)), f = (e, t) => {
			let n = je(t);
			return {
				...t,
				x: e.x - n.width / 2,
				y: e.y - n.height / 2
			};
		}, p = (e, t) => we(f(e, t), i).map((e) => `${e.i},${e.j}`), m = /* @__PURE__ */ new Set([t.token._id, ...u.map((e) => e._id)]), h = ct(), g = (a.tokens ?? []).filter((e) => !m.has(e._id) && (!h || !e.level || e.level === h)), _ = /* @__PURE__ */ new Set([...g.flatMap((e) => p(z(a, e), ke(e))), ...p(t.path.at(-1), t.box)]), v = [...g.map((e) => f(z(a, e), ke(e))), f(t.path.at(-1), t.box)], y = (e, t) => p(e, t).every((e) => !_.has(e)), b = (e, t) => {
			for (let n of p(e, t)) _.add(n);
			v.push(f(e, t));
		};
		return u.forEach((e, t) => {
			let r = ke(e), s = z(a, e), c = k(e), u = gc(l, t + 1, d), f = (t, i) => {
				let a = n.tactical ? ze(s, [...t.slice(0, -1), i], r, c, n) : {
					path: [s, i],
					by: null
				};
				return {
					subject: He(e),
					token: e,
					box: r,
					path: a.path,
					want: i,
					mode: c,
					...n.tactical ? Be(a.path, r, c) : {
						cost: null,
						distance: null,
						units: "",
						band: null
					},
					by: a.by
				};
			}, p = u ? [u, ...Array.from({ length: Math.max(0, Math.min(u.length - 1, l.length - t - 2)) }, (e, n) => l.slice(0, l.length - t - 2 - n))] : [], m = null, g = null, _ = (e) => !e.by && y(e.path.at(-1), r) ? (m = e, !0) : (e.by && (g ??= e), !1);
			for (let e of p) {
				let t = Me(e.at(-1), r, n.snap);
				if (y(t, r) && (_(f(e, t)) || n.tactical && e.length > 1 && _(f([t], t)))) break;
			}
			let x = (e) => {
				let t = w(a), n = je(r), [o] = vt(e, 1, [r], gt(a, h, t), i, t, v);
				return !!o && !o.crowded && _(f([e, o], {
					x: o.x + n.width / 2,
					y: o.y + n.height / 2
				}));
			};
			if (!m && u && x(u.at(-1)), !m) {
				let e = g;
				if (e && y(e.path.at(-1), r) ? m = e : y(s, r) ? e && (m = {
					...e,
					path: [{
						x: s.x,
						y: s.y
					}]
				}) : x(s) || (m = e ?? (u ? f(u, Me(u.at(-1), r, n.snap)) : null)), e && m && !o.lagged.includes(e)) {
					b(m.path.at(-1), r), o.plans.push(m), o.lagged.push({
						...e,
						path: m.path
					});
					return;
				}
			}
			m ? (o.plans.push(m), b(m.path.at(-1), r), m.by && o.lagged.push(m)) : b(s, r);
		}), o;
	}
	async function et(n, r) {
		let i = e.current;
		if (!i || e.readOnly) return 0;
		let a = xe(r), o = n.flatMap((e) => {
			let t = e === r ? null : xe(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!a || !o.length) return 0;
		let s = O(i), c = w(i), l = ct(), u = new Set(o.map((e) => e._id)), d = (i.tokens ?? []).filter((e) => !u.has(e._id) && (!l || !e.level || e.level === l)).map((e) => ({
			...ke(e),
			x: Number(e.x) - c.x,
			y: Number(e.y) - c.y
		})), f = vt(z(i, a), o.length, o.map(ke), gt(i, l, c), s, c, d), p = o.flatMap((e, t) => f[t].crowded ? [] : [{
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
		return m && yt(z(i, a), ke(a), `${m} 枚周围没有空位，留在原处`, []), m;
	}
	let tt = 0, I = A(null), nt = /* @__PURE__ */ new Set(), at = (e) => {
		for (let t of nt) t(e);
	}, ot = (e) => (nt.add(e), () => nt.delete(e)), st = /* @__PURE__ */ new WeakMap(), ct = () => e.level?._id ?? null, lt = (t, n) => ({
		sceneId: e.current._id,
		levelId: ct(),
		at: t,
		elevation: n
	});
	function dt(e) {
		let t = e.path.at(-1), n = Number(e.token.elevation ?? 0), r = n + (t.up ?? 0);
		return {
			subject: e.subject,
			from: lt({
				x: e.path[0].x,
				y: e.path[0].y
			}, n),
			to: lt({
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
			...e.by ? { blocked: ft(e.by) } : {}
		};
	}
	let ft = (e) => ({
		wallId: e.id,
		kind: e.door ? e.ds === 2 ? "locked-door" : "door" : "wall"
	}), mt = A(null), ht = () => {
		mt.value = null;
	};
	function yt(e, t, n, r) {
		mt.value = {
			at: {
				x: e.x,
				y: e.y
			},
			half: je(t).height / 2,
			text: n,
			actions: r.map((e) => ({
				label: e.label,
				run: () => {
					ht(), e.run();
				}
			}))
		};
	}
	function xt(e) {
		let t = e[0];
		if (!t?.by) return null;
		let n = e.length > 1 ? `${e.length} 枚棋子` : ge.nameOf(t.token), i = t.by, a = i.door ? i.ds === 2 ? "前面的门锁着" : "前面的门关着" : o() ? "前方受阻" : "被墙挡住了", s = [{
			label: "直接过去",
			run: () => void Ct(e.map((e) => ({
				id: e.subject.tokenId,
				at: e.want
			})))
		}];
		return i.door && s.push({
			label: i.ds === 2 ? "解锁并打开" : "开门",
			run: () => void r(i.id, 1)
		}), {
			plan: t,
			text: `${n}：${a}`,
			actions: s
		};
	}
	async function St(n, r, i = []) {
		let a = e.current;
		if (!a) return null;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), null;
		ht();
		let o = w(a), s = n.filter((e) => e.path.length > 1 && (!!e.path.at(-1).up || Math.hypot(e.path.at(-1).x - e.path[0].x, e.path.at(-1).y - e.path[0].y) > .5)), c = i.length ? {
			plan: i[0],
			text: `${i.map((e) => ge.nameOf(e.token)).join("、")}没跟上`,
			actions: [{
				label: "叫过来",
				run: () => void Ct(i.map((e) => ({
					id: e.subject.tokenId,
					at: e.want
				})))
			}]
		} : null, l = xt(n.filter((e) => e.by && !i.includes(e))), u = l && c ? {
			plan: l.plan,
			text: `${l.text}；${c.text}`,
			actions: [...l.actions, ...c.actions]
		} : l ?? c, d = () => {
			u && yt(u.plan.path.at(-1), u.plan.box, u.text, u.actions);
		};
		if (!s.length) return d(), null;
		let f = s.map((e) => {
			let t = e.path.at(-1), n = je(e.box);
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
			id: ++tt,
			intent: r,
			actors: s.map(dt)
		}, m = e.undoMark();
		zt = !0;
		try {
			await e.writeTokens(f);
		} catch (e) {
			return t.error(`没移动成：${_c(e)}`), null;
		} finally {
			zt = !1, Bt = Vt();
		}
		let h = e.undoMark();
		return h && h !== m && st.set(h, p), I.value = p, at({
			kind: "move",
			move: p
		}), d(), p;
	}
	function Ct(e) {
		return St(e.flatMap(({ id: e, at: t }) => {
			let n = Ve(e, [t], {
				tactical: !1,
				snap: !1
			});
			return n ? [{
				...n,
				path: [n.path[0], n.want]
			}] : [];
		}), "teleport");
	}
	function wt(e, t) {
		let n = e.flatMap((e) => Ve(e.id, e.points, t) ?? []), r = t.tactical ? "move" : "place";
		if (Ge.value && n.length === 1) {
			let e = Ze(Re(n[0].token).personId);
			if (e?.leader) {
				let e = $e(n[0], t);
				return St([...n, ...e.plans], r, e.lagged);
			}
			e && F();
		}
		return St(n, r);
	}
	let Tt = {
		width: 1,
		height: 1
	};
	function Et(e) {
		return ge.stateOfTeam(e).folded.flatMap((e) => be(e.token).filter((e) => e.id === ve.value?.modes[0]?.id)).sort((e, t) => e.feet - t.feet)[0] ?? null;
	}
	function Dt(t, n, r) {
		let i = ge.stateOfTeam(t).marker;
		if (!i?.point || !e.current || !n.length) return null;
		let a = i.point, o = Me(n.at(-1), Tt, r.snap), s = Et(t);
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
		let c = ze(a, [...n.slice(0, -1), o], Tt, s, r);
		return {
			from: a,
			path: c.path,
			want: o,
			mode: s,
			...Be(c.path, Tt, s),
			by: c.by,
			...c.pending ? { pending: !0 } : {}
		};
	}
	let Ot = () => Qe(e.current, ct());
	async function kt(t, n, i) {
		let a = Dt(t, n, i);
		if (!a) return;
		let s = a.path.at(-1), c = a.by;
		ht();
		let l = c ? {
			text: `队伍：${c.door ? c.ds === 2 ? "前面的门锁着" : "前面的门关着" : o() ? "前方受阻" : "被墙挡住了"}`,
			actions: [{
				label: "直接过去",
				run: () => void kt(t, [a.want], {
					tactical: !1,
					snap: i.snap
				})
			}, ...c.door ? [{
				label: c.ds === 2 ? "解锁并打开" : "开门",
				run: () => void r(c.id, 1)
			}] : []]
		} : null, u = () => {
			l && yt(s, Tt, l.text, l.actions);
		};
		if (Math.hypot(s.x - a.from.x, s.y - a.from.y) <= .5) {
			u();
			return;
		}
		let d = e.undoMark();
		zt = !0;
		try {
			await e.dragTeamToken(t, s);
		} finally {
			zt = !1, Bt = Vt();
		}
		let f = e.undoMark();
		if (!f || f === d) return;
		let p = {
			kind: "party-marker",
			who: t,
			memberIds: ge.stateOfTeam(t).folded.flatMap((e) => Re(e.token).personId ?? [])
		}, m = {
			id: ++tt,
			intent: i.tactical ? "move" : "place",
			actors: [{
				subject: p,
				from: lt(a.from, Ot()),
				to: lt(s, Ot()),
				path: [...a.path],
				cells: a.cost?.cells ?? 0,
				cost: a.cost?.cost ?? 0,
				difficultExtra: a.cost?.extra ?? 0,
				...a.mode ? { mode: a.mode.id } : {},
				...c ? { blocked: ft(c) } : {}
			}]
		};
		st.set(f, m), I.value = m, at({
			kind: "move",
			move: m
		}), u();
	}
	let At = L(() => e.gridOn?.distance || 5), jt = (t) => Qe(e.current, typeof t.level == "string" ? t.level : ct()), Mt = (e) => Number(e.elevation ?? 0) - jt(e);
	async function Nt(n, r, i = !0) {
		let a = e.current;
		if (!a || e.readOnly) return !1;
		let o = n.flatMap((e) => {
			let t = xe(e);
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
			let n = z(a, e), r = Number(e.elevation ?? 0), i = k(e), o = s ? lc(0, 0, (t - r) / (s.distance || 5), N.value).cells : 0;
			return {
				subject: He(e),
				from: lt(n, r),
				to: lt(n, t),
				path: [n],
				cells: o,
				cost: o * (i?.surcharge ? 2 : 1),
				difficultExtra: 0,
				...i ? { mode: i.id } : {}
			};
		}), l = e.undoMark();
		zt = !0;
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
			zt = !1, Bt = Vt();
		}
		let u = e.drawHistory.past.length, d = l ? st.get(l) : void 0;
		i && e.mergeSteps(l, `elevation:${a._id}:${[...n].sort().join()}`);
		let f = {
			id: ++tt,
			intent: Ee.value === "tactical" ? "move" : "place",
			actors: c
		}, p = e.undoMark(), m = e.drawHistory.past.length < u, h = (e) => ({
			...e,
			from: d?.actors.find((t) => JSON.stringify(t.subject) === JSON.stringify(e.subject))?.from ?? e.from
		});
		return p && p !== l && st.set(p, m ? {
			...f,
			actors: c.map(h)
		} : f), I.value = f, at({
			kind: "move",
			move: f
		}), !0;
	}
	let Pt = (e, t) => Nt(e, (e) => Number(e.elevation ?? 0) + t), B = (e, t) => Nt(e, (e) => jt(e) + t, !1);
	async function Ft(n, r) {
		let i = e.current, a = n.flatMap((e) => {
			let t = xe(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!i || !a.length || e.readOnly) return !1;
		let o = e.undoMark(), s = ct();
		zt = !0;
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
			zt = !1, Bt = Vt();
		}
		e.openLevel(r);
		let c = a.map((e) => {
			let t = z(i, e), n = Number(e.elevation ?? 0), a = {
				sceneId: i._id,
				at: t,
				elevation: n
			};
			return {
				subject: He(e),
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
			id: ++tt,
			intent: "teleport",
			actors: c
		}, u = e.undoMark();
		return u && u !== o && st.set(u, l), I.value = l, at({
			kind: "move",
			move: l
		}), !0;
	}
	async function It(n, r, i = !0) {
		let a = e.current;
		if (!a) return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), !1;
		let o = n.flatMap((e) => {
			let t = ge.spot(e.scene, e.id);
			return t && t.token.locked !== !0 ? [{
				from: e.scene,
				token: t.token
			}] : [];
		}), s = o[0];
		if (!s) return t.info(n.length ? "位置锁着，先解开" : "这枚棋子已经不在了"), !1;
		let c = ct(), l = w(a), u = z(e.scenes.find((e) => e._id === s.from), s.token), d = e.wholeMap, f = {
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
			let o = e.scenes.find((e) => e._id === t), s = z(o, n), h = ge.placeAt(a._id, {
				x: r.x + s.x - u.x,
				y: r.y + s.y - u.y
			}, ke(n), i), g = Oe(n.elevation, Qe(o, n.level), Qe(a, c)), _ = t !== a._id && ge.spot(a._id, n._id) ? We() : n._id, v = {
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
				let e = rt(d, ut(t, n._id), ut(a._id, _));
				d = Se(d, e), f.noteLinks.remove.push(...e.noteLinks.remove), f.noteLinks.add.push(...e.noteLinks.add), f.relLinks.remove.push(...e.relLinks.remove), f.relLinks.add.push(...e.relLinks.add);
			}
			p.push({
				scene: a._id,
				id: _,
				token: v
			});
			let y = je(ke(n)), b = {
				x: h.x - l.x + y.width / 2,
				y: h.y - l.y + y.height / 2
			};
			m.push({
				subject: He(v),
				from: {
					sceneId: t,
					levelId: typeof n.level == "string" ? n.level : null,
					at: s,
					elevation: Number(n.elevation ?? 0)
				},
				to: lt(b, g),
				path: [b],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			});
		}
		let h = e.undoMark();
		zt = !0;
		let g = o.some((e) => e.from !== a._id);
		try {
			await e.writeTokens(p, g ? f : void 0);
		} catch (e) {
			return t.error(`没移动成：${_c(e)}`), !1;
		} finally {
			zt = !1, Bt = Vt();
		}
		let _ = {
			id: ++tt,
			intent: "teleport",
			actors: m
		}, v = e.undoMark();
		return v && v !== h && st.set(v, _), I.value = _, at({
			kind: "move",
			move: _
		}), !0;
	}
	function Lt() {
		let t = e.current;
		if (!t) return [];
		let n = ct(), r = (t.tokens ?? []).filter((e) => !n || !e.level || e.level === n).map((e) => ({
			subject: He(e),
			sceneId: t._id,
			levelId: n,
			at: z(t, e),
			elevation: Number(e.elevation ?? 0),
			rotation: Number(e.rotation ?? 0)
		})), i = ge.teams.flatMap((e) => {
			let r = ge.stateOfTeam(e.who);
			return r.markerHere && r.marker?.point && r.folded.length ? [{
				subject: {
					kind: "party-marker",
					who: e.who,
					memberIds: r.folded.flatMap((e) => Re(e.token).personId ?? [])
				},
				sceneId: t._id,
				levelId: n,
				at: r.marker.point,
				elevation: Ot(),
				rotation: 0
			}] : [];
		});
		return [...r, ...i];
	}
	let Rt = () => u().map((e) => {
		let t = P(e);
		return {
			id: e._id,
			c: e.c,
			sight: t.sight,
			light: t.light,
			side: ae(e),
			open: t.door > 0 && t.ds === 1
		};
	}), zt = !1, Bt = "", Vt = () => JSON.stringify(Lt().map((e) => [
		e.subject.kind === "token" ? e.subject.tokenId : e.subject.who,
		e.sceneId,
		e.levelId,
		Math.round(e.at.x),
		Math.round(e.at.y),
		e.elevation
	]));
	return Le(() => `${e.current?._id}|${e.level?._id}`, () => {
		ht(), Bt = Vt(), at({ kind: "level" });
	}, { immediate: !0 }), Le(() => e.wholeMap, () => {
		if (zt || e.stepping) return;
		let t = Vt();
		if (t === Bt) return;
		let n = new Map(JSON.parse(Bt || "[]").map((e) => [e[0], e]));
		Bt = t;
		let r = Lt().flatMap((e) => {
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
		r.length && (I.value = {
			id: ++tt,
			intent: "teleport",
			actors: r
		}, at({
			kind: "move",
			move: I.value
		}));
	}, { flush: "post" }), Le(() => e.drawHistory, (e, t) => {
		let n = t.past.length && e.future.at(-1) === t.past.at(-1) ? t.past.at(-1) : null, r = t.future.length && e.past.at(-1) === t.future.at(-1) ? t.future.at(-1) : null, i = n ?? r;
		i && (Bt = Vt(), at({
			kind: n ? "undo" : "redo",
			move: st.get(i) ?? null
		}));
	}, { flush: "sync" }), {
		terrain: he,
		setDoor: r,
		wallById: n,
		walls: u,
		wallsAt: f,
		drawWalls: _,
		previewDoorway: y,
		addDoorway: x,
		previewResize: S,
		resizeDoor: C,
		moveCorner: ee,
		removeWall: E,
		setPreset: ie,
		setSense: se,
		flipWalls: ce,
		setDoors: le,
		split: ue,
		merge: fe,
		removeWalls: pe,
		copyWalls: me,
		autoRoute: Ne,
		follow: Ge,
		leading: Ze,
		followPlans: $e,
		movesOf: ye,
		optionsOf: be,
		modeOf: k,
		sharedOptions: Ce,
		setMode: Te,
		style: Ee,
		setStyle: j,
		blockers: De,
		diagonals: N,
		plan: Ve,
		planTeam: Dt,
		teamMode: Et,
		moveTokens: wt,
		moveTeam: kt,
		sendHere: It,
		heightStep: At,
		aboveOf: Mt,
		setElevations: Nt,
		rise: Pt,
		setAbove: B,
		toLevel: Ft,
		teleport: Ct,
		commitPlans: St,
		spread: et,
		stuck: mt,
		unstick: ht,
		lastMove: I,
		onNotice: ot,
		observers: Lt,
		sightWalls: Rt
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
}, xc = { LENGTH: "length" }, Sc = class extends At {
	constructor(e, t, n) {
		super(e), this.element = t, this.index = n;
	}
}, Cc = class extends Dt {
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
}, wc = class extends At {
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
}, K = {
	SINGLECLICK: "singleclick",
	CLICK: V.CLICK,
	DBLCLICK: V.DBLCLICK,
	POINTERDRAG: "pointerdrag",
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, Ec = {
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, Dc = class extends Yt {
	constructor(e, t) {
		super(e), this.map_ = e, this.clickTimeoutId_, this.emulateClicks_ = !1, this.dragging_ = !1, this.dragListenerKeys_ = [], this.moveTolerance_ = t === void 0 ? 1 : t, this.down_ = null;
		let n = this.map_.getViewport();
		if (!n) throw Error("Map viewport is required");
		this.activePointers_ = [], this.trackedTouches_ = {}, this.element_ = n, this.pointerdownListenerKey_ = B(n, Ec.POINTERDOWN, this.handlePointerDown_, this), this.originalPointerMoveEvent_, this.relayedListenerKey_ = B(n, Ec.POINTERMOVE, this.relayMoveEvent_, this), this.boundHandleTouchMove_ = this.handleTouchMove_.bind(this), this.element_.addEventListener(V.TOUCHMOVE, this.boundHandleTouchMove_, on ? { passive: !1 } : !1);
	}
	emulateClick_(e) {
		let t = new Tc(K.CLICK, this.map_, e);
		this.dispatchEvent(t), this.clickTimeoutId_ === void 0 ? this.clickTimeoutId_ = setTimeout(() => {
			this.clickTimeoutId_ = void 0;
			let t = new Tc(K.SINGLECLICK, this.map_, e);
			this.dispatchEvent(t);
		}, 250) : (clearTimeout(this.clickTimeoutId_), this.clickTimeoutId_ = void 0, t = new Tc(K.DBLCLICK, this.map_, e), this.dispatchEvent(t));
	}
	updateActivePointers_(e) {
		let t = e, n = t.pointerId;
		if (t.type == K.POINTERUP || t.type == K.POINTERCANCEL) {
			delete this.trackedTouches_[n];
			for (let e in this.trackedTouches_) if (this.trackedTouches_[e].target !== t.target) {
				delete this.trackedTouches_[e];
				break;
			}
		} else (t.type == K.POINTERDOWN || t.type == K.POINTERMOVE) && (this.trackedTouches_[n] = t);
		this.activePointers_ = Object.values(this.trackedTouches_);
	}
	handlePointerUp_(e) {
		this.updateActivePointers_(e);
		let t = new Tc(K.POINTERUP, this.map_, e, void 0, void 0, this.activePointers_);
		this.dispatchEvent(t), this.emulateClicks_ && !t.defaultPrevented && !this.dragging_ && this.isMouseActionButton_(e) && this.down_ && this.emulateClick_(this.down_), this.activePointers_.length === 0 && (this.dragListenerKeys_.forEach(Zt), this.dragListenerKeys_.length = 0, this.dragging_ = !1, this.down_ = null);
	}
	isMouseActionButton_(e) {
		return e.button === 0;
	}
	handlePointerDown_(e) {
		this.emulateClicks_ = this.activePointers_.length === 0, this.updateActivePointers_(e);
		let t = new Tc(K.POINTERDOWN, this.map_, e, void 0, void 0, this.activePointers_);
		if (this.dispatchEvent(t), this.down_ = new PointerEvent(e.type, e), Object.defineProperty(this.down_, "target", {
			writable: !1,
			value: e.target
		}), this.dragListenerKeys_.length === 0) {
			let e = this.map_.getOwnerDocument(), t = this.element_;
			if (!t) return;
			if (this.dragListenerKeys_.push(B(e, K.POINTERMOVE, this.handlePointerMove_, this), B(e, K.POINTERUP, this.handlePointerUp_, this), B(t, K.POINTERCANCEL, this.handlePointerUp_, this)), t.getRootNode && t.getRootNode() !== e) {
				let e = t.getRootNode();
				this.dragListenerKeys_.push(B(e, K.POINTERUP, this.handlePointerUp_, this));
			}
		}
	}
	handlePointerMove_(e) {
		if (this.isMoving_(e)) {
			this.updateActivePointers_(e), this.dragging_ = !0;
			let t = new Tc(K.POINTERDRAG, this.map_, e, this.dragging_, void 0, this.activePointers_);
			this.dispatchEvent(t);
		}
	}
	relayMoveEvent_(e) {
		this.originalPointerMoveEvent_ = e;
		let t = !!(this.down_ && this.isMoving_(e));
		this.dispatchEvent(new Tc(K.POINTERMOVE, this.map_, e, t));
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
		this.relayedListenerKey_ &&= (Zt(this.relayedListenerKey_), void 0), e && e.removeEventListener(V.TOUCHMOVE, this.boundHandleTouchMove_), this.pointerdownListenerKey_ &&= (Zt(this.pointerdownListenerKey_), void 0), this.dragListenerKeys_.forEach(Zt), this.dragListenerKeys_.length = 0, this.element_ = void 0, super.disposeInternal();
	}
}, Oc = {
	POSTRENDER: "postrender",
	MOVESTART: "movestart",
	MOVEEND: "moveend",
	LOADSTART: "loadstart",
	LOADEND: "loadend"
}, kc = {
	LAYERGROUP: "layergroup",
	SIZE: "size",
	TARGET: "target",
	VIEW: "view"
}, Ac = Infinity, jc = class {
	constructor(e, t) {
		this.priorityFunction_ = e, this.keyFunction_ = t, this.elements_ = [], this.priorities_ = [], this.queuedElements_ = {};
	}
	clear() {
		this.elements_.length = 0, this.priorities_.length = 0, $t(this.queuedElements_);
	}
	dequeue() {
		let e = this.elements_, t = this.priorities_, n = e[0];
		e.length == 1 ? (e.length = 0, t.length = 0) : (e[0] = e.pop(), t[0] = t.pop(), this.siftUp_(0));
		let r = this.keyFunction_(n);
		return delete this.queuedElements_[r], n;
	}
	enqueue(e) {
		dn(!(this.keyFunction_(e) in this.queuedElements_), "Tried to enqueue an `element` that was already added to the queue");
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
}, Mc = class extends jc {
	constructor(e, t) {
		super((t) => e.apply(null, t), (e) => e[0].getKey()), this.boundHandleTileChange_ = this.handleTileChange.bind(this), this.tileChangeCallback_ = t, this.tilesLoading_ = 0, this.tilesLoadingKeys_ = {};
	}
	enqueue(e) {
		let t = super.enqueue(e);
		return t && e[0].addEventListener(V.CHANGE, this.boundHandleTileChange_), t;
	}
	getTilesLoading() {
		return this.tilesLoading_;
	}
	handleTileChange(e) {
		let t = e.target, n = t.getState();
		if (n === nn.LOADED || n === nn.ERROR || n === nn.EMPTY) {
			n !== nn.ERROR && t.removeEventListener(V.CHANGE, this.boundHandleTileChange_);
			let e = t.getKey();
			e in this.tilesLoadingKeys_ && (delete this.tilesLoadingKeys_[e], --this.tilesLoading_), this.tileChangeCallback_();
		}
	}
	loadMoreTiles(e, t) {
		let n = 0;
		for (; this.tilesLoading_ < e && n < t && this.getCount() > 0;) {
			let e = this.dequeue()[0], t = e.getKey();
			e.getState() === nn.IDLE && !(t in this.tilesLoadingKeys_) && (this.tilesLoadingKeys_[t] = !0, ++this.tilesLoading_, ++n, e.load());
		}
	}
};
function Nc(e, t, n, r, i) {
	if (!e || !(n in e.wantedTiles) || !e.wantedTiles[n][t.getKey()]) return Ac;
	let a = e.viewState.center, o = r[0] - a[0], s = r[1] - a[1];
	return 65536 * Math.log(i) + Math.sqrt(o * o + s * s) / i;
}
// node_modules/ol/ViewHint.js
var Pc = {
	ANIMATING: 0,
	INTERACTING: 1
}, Fc = {
	CENTER: "center",
	RESOLUTION: "resolution",
	ROTATION: "rotation"
};
// node_modules/ol/centerconstraint.js
function Ic(e, t, n) {
	return (function(r, i, a, o, s) {
		if (!r) return;
		if (!i && !t) return r;
		let c = t ? 0 : a[0] * (i ?? 0), l = t ? 0 : a[1] * (i ?? 0), u = s ? s[0] : 0, d = s ? s[1] : 0, f = e[0] + c / 2 + u, p = e[2] - c / 2 + u, m = e[1] + l / 2 + d, h = e[3] - l / 2 + d;
		f > p && (f = (p + f) / 2, p = f), m > h && (m = (h + m) / 2, h = m);
		let g = U(r[0], f, p), _ = U(r[1], m, h);
		if (o && n && i) {
			let e = 30 * i;
			g += -e * Math.log(1 + Math.max(0, f - r[0]) / e) + e * Math.log(1 + Math.max(0, r[0] - p) / e), _ += -e * Math.log(1 + Math.max(0, m - r[1]) / e) + e * Math.log(1 + Math.max(0, r[1] - h) / e);
		}
		return [g, _];
	});
}
function Lc(e) {
	return e;
}
// node_modules/ol/geom/flat/transform.js
function Rc(e, t, n, r, i, a, o) {
	a ||= [], o ||= 2;
	let s = 0;
	for (let c = t; c < n; c += r) {
		let t = e[c], n = e[c + 1];
		a[s++] = i[0] * t + i[2] * n + i[4], a[s++] = i[1] * t + i[3] * n + i[5];
		for (let t = 2; t < o; t++) a[s++] = e[c + t];
	}
	return a && a.length != s && (a.length = s), a;
}
function zc(e, t, n, r, i, a, o) {
	o ||= [];
	let s = Math.cos(i), c = Math.sin(i), l = a[0], u = a[1], d = 0;
	for (let i = t; i < n; i += r) {
		let t = e[i] - l, n = e[i + 1] - u;
		o[d++] = l + t * s - n * c, o[d++] = u + t * c + n * s;
		for (let t = i + 2; t < i + r; ++t) o[d++] = e[t];
	}
	return o && o.length != d && (o.length = d), o;
}
function Bc(e, t, n, r, i, a, o, s) {
	s ||= [];
	let c = o[0], l = o[1], u = 0;
	for (let o = t; o < n; o += r) {
		let t = e[o] - c, n = e[o + 1] - l;
		s[u++] = c + i * t, s[u++] = l + a * n;
		for (let t = o + 2; t < o + r; ++t) s[u++] = e[t];
	}
	return s && s.length != u && (s.length = u), s;
}
function Vc(e, t, n, r, i, a, o) {
	o ||= [];
	let s = 0;
	for (let c = t; c < n; c += r) {
		o[s++] = e[c] + i, o[s++] = e[c + 1] + a;
		for (let t = c + 2; t < c + r; ++t) o[s++] = e[t];
	}
	return o && o.length != s && (o.length = s), o;
}
// node_modules/ol/geom/Geometry.js
var Hc = Jt(), Uc = [NaN, NaN], Wc = class extends Dt {
	constructor() {
		super(), this.extent_ = nr(), this.extentRevision_ = -1, this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = 0, this.simplifyTransformedInternal = wt((e, t, n) => {
			if (!n) return this.getSimplifiedGeometry(t);
			let r = this.clone();
			return r.applyTransform(n), r.getSimplifiedGeometry(t);
		});
	}
	simplifyTransformed(e, t) {
		return this.simplifyTransformedInternal(this.getRevision(), e, t);
	}
	clone() {
		return G();
	}
	closestPointXY(e, t, n, r) {
		return G();
	}
	containsXY(e, t) {
		return this.closestPointXY(e, t, Uc, Number.MIN_VALUE) === 0;
	}
	getClosestPoint(e, t) {
		return t ||= [NaN, NaN], this.closestPointXY(e[0], e[1], t, Infinity), t;
	}
	intersectsCoordinate(e) {
		return this.containsXY(e[0], e[1]);
	}
	computeExtent(e) {
		return G();
	}
	getExtent(e) {
		if (this.extentRevision_ != this.getRevision()) {
			let e = this.computeExtent(this.extent_);
			(isNaN(e[0]) || isNaN(e[1])) && Xn(e), this.extentRevision_ = this.getRevision();
		}
		return Wn(this.extent_, e);
	}
	rotate(e, t) {
		G();
	}
	scale(e, t, n) {
		G();
	}
	simplify(e) {
		return this.getSimplifiedGeometry(e * e);
	}
	getSimplifiedGeometry(e) {
		return G();
	}
	getType() {
		return G();
	}
	applyTransform(e) {
		G();
	}
	intersectsExtent(e) {
		return G();
	}
	translate(e, t) {
		G();
	}
	transform(e, t) {
		let n = Bt(e);
		if (!n) return this;
		let r = n.getUnits() == "tile-pixels" ? function(e, r, i) {
			let a = n.getExtent(), o = n.getWorldExtent(), s = Bn(o) / Bn(a);
			Fn(Hc, o[0], o[3], s, -s, 0, 0, 0);
			let c = Rc(e, 0, e.length, i, Hc, r), l = Rn(n, t);
			return l ? l(c, c, i) : c;
		} : Rn(n, t);
		return r && this.applyTransform(r), this;
	}
}, Gc = class extends Wc {
	constructor() {
		super(), this.layout = "XY", this.stride = 2, this.flatCoordinates;
	}
	computeExtent(e) {
		return $n(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	getCoordinates() {
		return G();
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
		this.stride = qc(e), this.layout = e, this.flatCoordinates = t;
	}
	setCoordinates(e, t) {
		G();
	}
	setLayout(e, t, n) {
		let r;
		if (e) r = qc(e);
		else {
			for (let e = 0; e < n; ++e) {
				if (t.length === 0) {
					this.layout = "XY", this.stride = 2;
					return;
				}
				t = t[0];
			}
			r = t.length, e = Kc(r);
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
			zc(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
	scale(e, t, n) {
		t === void 0 && (t = e), n ||= zn(this.getExtent());
		let r = this.getFlatCoordinates();
		if (r) {
			let i = this.getStride();
			Bc(r, 0, r.length, i, e, t, n, r), this.changed();
		}
	}
	translate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			Vc(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
};
function Kc(e) {
	let t;
	return e == 2 ? t = "XY" : e == 3 ? t = "XYZ" : e == 4 && (t = "XYZM"), t;
}
function qc(e) {
	let t;
	return e == "XY" ? t = 2 : e == "XYZ" || e == "XYM" ? t = 3 : e == "XYZM" && (t = 4), t;
}
function Jc(e, t, n) {
	let r = e.getFlatCoordinates();
	if (!r) return null;
	let i = e.getStride();
	return Rc(r, 0, r.length, i, t, n);
}
// node_modules/ol/geom/flat/area.js
function Yc(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1], s = 0, c = 0;
	for (; t < n; t += r) {
		let n = e[t] - a, r = e[t + 1] - o;
		i += c * n - s * r, s = n, c = r;
	}
	return i / 2;
}
function Xc(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Yc(e, t, o, r), t = o;
	}
	return i;
}
function Zc(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Xc(e, t, o, r), t = o[o.length - 1];
	}
	return i;
}
// node_modules/ol/geom/flat/closest.js
function Qc(e, t, n, r, i, a, o) {
	let s = e[t], c = e[t + 1], l = e[n] - s, u = e[n + 1] - c, d;
	if (l === 0 && u === 0) d = t;
	else {
		let f = ((i - s) * l + (a - c) * u) / (l * l + u * u);
		if (f > 1) d = n;
		else if (f > 0) {
			for (let i = 0; i < r; ++i) o[i] = vn(e[t + i], e[n + i], f);
			o.length = r;
			return;
		} else d = t;
	}
	for (let t = 0; t < r; ++t) o[t] = e[d + t];
	o.length = r;
}
function $c(e, t, n, r, i) {
	let a = e[t], o = e[t + 1];
	for (t += r; t < n; t += r) {
		let n = e[t], r = e[t + 1], s = ln(a, o, n, r);
		s > i && (i = s), a = n, o = r;
	}
	return i;
}
function el(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = $c(e, t, o, r, i), t = o;
	}
	return i;
}
function tl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = el(e, t, o, r, i), t = o[o.length - 1];
	}
	return i;
}
function nl(e, t, n, r, i, a, o, s, c, l, u) {
	if (t == n) return l;
	let d, f;
	if (i === 0) {
		if (f = ln(o, s, e[t], e[t + 1]), f < l) {
			for (d = 0; d < r; ++d) c[d] = e[t + d];
			return c.length = r, f;
		}
		return l;
	}
	u ||= [NaN, NaN];
	let p = t + r;
	for (; p < n;) if (Qc(e, p - r, p, r, o, s, u), f = ln(o, s, u[0], u[1]), f < l) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r, p += r;
	} else p += r * Math.max((Math.sqrt(f) - Math.sqrt(l)) / i | 0, 1);
	if (a && (Qc(e, n - r, t, r, o, s, u), f = ln(o, s, u[0], u[1]), f < l)) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r;
	}
	return l;
}
function rl(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = nl(e, t, f, r, i, a, o, s, c, l, u), t = f;
	}
	return l;
}
function il(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = rl(e, t, f, r, i, a, o, s, c, l, u), t = f[f.length - 1];
	}
	return l;
}
// node_modules/ol/geom/flat/deflate.js
function al(e, t, n, r) {
	for (let i = 0; i < r; ++i) e[t++] = n[i];
	return t;
}
function ol(e, t, n, r) {
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (let n = 0; n < r; ++n) e[t++] = a[n];
	}
	return t;
}
function sl(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = ol(e, t, n[o], r);
		i[a++] = s, t = s;
	}
	return i.length = a, i;
}
function cl(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = sl(e, t, n[o], r, i[a]);
		s.length === 0 && (s[0] = t), i[a++] = s, t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/inflate.js
function ll(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = t; o < n; o += r) i[a++] = e.slice(o, o + r);
	return i.length = a, i;
}
function ul(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = ll(e, t, s, r, i[a]), t = s;
	}
	return i.length = a, i;
}
function dl(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = s.length === 1 && s[0] === t ? [] : ul(e, t, s, r, i[a]), t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/simplify.js
function fl(e, t, n, r, i, a, o) {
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
			let n = e[t], r = e[t + 1], i = wn(n, r, s, d, f, p);
			i > o && (u = t, o = i);
		}
		o > i && (c[(u - t) / r] = 1, a + r < u && l.push(a, u), u + r < n && l.push(u, n));
	}
	for (let n = 0; n < s; ++n) c[n] && (a[o++] = e[t + n * r], a[o++] = e[t + n * r + 1]);
	return o;
}
function pl(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = fl(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function ml(e, t) {
	return t * Math.round(e / t);
}
function hl(e, t, n, r, i, a, o) {
	if (t == n) return o;
	let s = ml(e[t], i), c = ml(e[t + 1], i);
	t += r, a[o++] = s, a[o++] = c;
	let l, u;
	do
		if (l = ml(e[t], i), u = ml(e[t + 1], i), t += r, t == n) return a[o++] = l, a[o++] = u, o;
	while (l == s && u == c);
	for (; t < n;) {
		let n = ml(e[t], i), d = ml(e[t + 1], i);
		if (t += r, n == l && d == u) continue;
		let f = l - s, p = u - c, m = n - s, h = d - c;
		f * h == p * m && (f < 0 && m < f || f == m || f > 0 && m > f) && (p < 0 && h < p || p == h || p > 0 && h > p) ? (l = n, u = d) : (a[o++] = l, a[o++] = u, s = l, c = u, l = n, u = d);
	}
	return a[o++] = l, a[o++] = u, o;
}
function gl(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = hl(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function _l(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c], u = [];
		o = gl(e, t, l, r, i, a, o, u), s.push(u), t = l[l.length - 1];
	}
	return o;
}
// node_modules/ol/geom/LinearRing.js
var vl = class e extends Gc {
	constructor(e, t) {
		super(), this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, t !== void 0 && !Array.isArray(e[0]) ? this.setFlatCoordinates(t, e) : this.setCoordinates(e, t);
	}
	clone() {
		return new e(this.flatCoordinates.slice(), this.layout);
	}
	closestPointXY(e, t, n, r) {
		return r < Jn(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt($c(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), nl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	getArea() {
		return Yc(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getCoordinates() {
		return ll(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getSimplifiedGeometryInternal(t) {
		let n = [];
		return n.length = fl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, t, n, 0), new e(n, "XY");
	}
	getType() {
		return "LinearRing";
	}
	intersectsExtent(e) {
		return un(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 1), this.flatCoordinates ||= [], this.flatCoordinates.length = ol(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
}, yl = class e extends Gc {
	constructor(e, t) {
		super(), this.setCoordinates(e, t);
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout);
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		let i = this.flatCoordinates, a = ln(e, t, i[0], i[1]);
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
		return er(this.flatCoordinates, e);
	}
	getType() {
		return "Point";
	}
	intersectsExtent(e) {
		return Yn(e, this.flatCoordinates[0], this.flatCoordinates[1]);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 0), this.flatCoordinates ||= [], this.flatCoordinates.length = al(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
};
// node_modules/ol/geom/flat/interiorpoint.js
function bl(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m = i[a + 1], h = [];
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (u = e[a - r], f = e[a - r + 1], s = t; s < a; s += r) d = e[s], p = e[s + 1], (m <= f && p <= m || f <= m && m <= p) && (l = (m - f) / (p - f) * (d - u) + u, h.push(l)), u = d, f = p;
	}
	let g = NaN, _ = -Infinity;
	for (h.sort(Vt), u = h[0], s = 1, c = h.length; s < c; ++s) {
		d = h[s];
		let i = Math.abs(d - u);
		i > _ && (l = (u + d) / 2, W(e, t, n, r, l, m) && (g = l, _ = i)), u = d;
	}
	return isNaN(g) && (g = i[a]), o ? (o.push(g, m, _), o) : [
		g,
		m,
		_
	];
}
function xl(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		a = bl(e, t, s, r, i, 2 * o, a), t = s[s.length - 1];
	}
	return a;
}
// node_modules/ol/geom/flat/reverse.js
function Sl(e, t, n, r) {
	for (; t < n - r;) {
		for (let i = 0; i < r; ++i) {
			let a = e[t + i];
			e[t + i] = e[n - r + i], e[n - r + i] = a;
		}
		t += r, n -= r;
	}
}
// node_modules/ol/geom/flat/orient.js
function Cl(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		i += (n - a) * (r + o), a = n, o = r;
	}
	return i === 0 ? void 0 : i > 0;
}
function wl(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = Cl(e, t, o, r);
		if (a === 0) {
			if (i && s || !i && !s) return !1;
		} else if (i && !s || !i && s) return !1;
		t = o;
	}
	return !0;
}
function Tl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (!wl(e, t, o, r, i)) return !1;
		o.length && (t = o[o.length - 1]);
	}
	return !0;
}
function El(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = Cl(e, t, o, r);
		(a === 0 ? i && s || !i && !s : i && !s || !i && s) && Sl(e, t, o, r), t = o;
	}
	return t;
}
function Dl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) t = El(e, t, n[a], r, i);
	return t;
}
function Ol(e, t) {
	let n = [], r = 0, i = 0, a;
	for (let o = 0, s = t.length; o < s; ++o) {
		let s = t[o], c = Cl(e, r, s, 2);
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
var kl = class e extends Gc {
	constructor(e, t, n) {
		super(), this.ends_ = [], this.flatInteriorPointRevision_ = -1, this.flatInteriorPoint_ = null, this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, this.orientedRevision_ = -1, this.orientedFlatCoordinates_ = null, t !== void 0 && n ? (this.setFlatCoordinates(t, e), this.ends_ = n) : this.setCoordinates(e, t);
	}
	appendLinearRing(e) {
		this.flatCoordinates ? It(this.flatCoordinates, e.getFlatCoordinates()) : this.flatCoordinates = e.getFlatCoordinates().slice(), this.ends_.push(this.flatCoordinates.length), this.changed();
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout, this.ends_.slice());
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		return r < Jn(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(el(this.flatCoordinates, 0, this.ends_, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), rl(this.flatCoordinates, 0, this.ends_, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	containsXY(e, t) {
		return W(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, t);
	}
	getArea() {
		return Xc(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride);
	}
	getCoordinates(e) {
		let t;
		return e === void 0 ? t = this.flatCoordinates : (t = this.getOrientedFlatCoordinates().slice(), El(t, 0, this.ends_, this.stride, e)), ul(t, 0, this.ends_, this.stride);
	}
	getEnds() {
		return this.ends_;
	}
	getFlatInteriorPoint() {
		if (this.flatInteriorPointRevision_ != this.getRevision()) {
			let e = zn(this.getExtent());
			this.flatInteriorPoint_ = bl(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, 0), this.flatInteriorPointRevision_ = this.getRevision();
		}
		return this.flatInteriorPoint_;
	}
	getInteriorPoint() {
		return new yl(this.getFlatInteriorPoint(), "XYM");
	}
	getLinearRingCount() {
		return this.ends_.length;
	}
	getLinearRing(e) {
		return e < 0 || this.ends_.length <= e ? null : new vl(this.flatCoordinates.slice(e === 0 ? 0 : this.ends_[e - 1], this.ends_[e]), this.layout);
	}
	getLinearRings() {
		let e = this.layout, t = this.flatCoordinates, n = this.ends_, r = [], i = 0;
		for (let a = 0, o = n.length; a < o; ++a) {
			let o = n[a], s = new vl(t.slice(i, o), e);
			r.push(s), i = o;
		}
		return r;
	}
	getOrientedFlatCoordinates() {
		if (this.orientedRevision_ != this.getRevision()) {
			let e = this.flatCoordinates;
			wl(e, 0, this.ends_, this.stride) ? this.orientedFlatCoordinates_ = e : (this.orientedFlatCoordinates_ = e.slice(), this.orientedFlatCoordinates_.length = El(this.orientedFlatCoordinates_, 0, this.ends_, this.stride)), this.orientedRevision_ = this.getRevision();
		}
		return this.orientedFlatCoordinates_;
	}
	getSimplifiedGeometryInternal(t) {
		let n = [], r = [];
		return n.length = gl(this.flatCoordinates, 0, this.ends_, this.stride, Math.sqrt(t), n, 0, r), new e(n, "XY", r);
	}
	getType() {
		return "Polygon";
	}
	intersectsExtent(e) {
		return Nn(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 2), this.flatCoordinates ||= [];
		let n = sl(this.flatCoordinates, 0, e, this.stride, this.ends_);
		this.flatCoordinates.length = n.length === 0 ? 0 : n[n.length - 1], this.changed();
	}
};
function Al(e) {
	if (Hn(e)) throw Error("Cannot create polygon from empty extent");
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
	return new kl(a, "XY", [a.length]);
}
// node_modules/ol/resolutionconstraint.js
function jl(e, t, n, r) {
	let i = Gn(t) / n[0], a = Bn(t) / n[1];
	return r ? Math.min(e, Math.max(i, a)) : Math.min(e, Math.min(i, a));
}
function Ml(e, t, n) {
	let r = Math.min(e, t);
	return r *= Math.log(1 + 50 * Math.max(0, e / t - 1)) / 50 + 1, n && (r = Math.max(r, n), r /= Math.log(1 + 50 * Math.max(0, n / e - 1)) / 50 + 1), U(r, n / 2, t * 2);
}
function Nl(e, t, n, r) {
	return t = t === void 0 || t, (function(i, a, o, s) {
		if (i !== void 0) {
			let c = e[0], l = e[e.length - 1], u = n ? jl(c, n, o, !!r) : c;
			if (s) return t ? Ml(i, u, l) : U(i, l, u);
			let d = Math.floor(Kt(e, Math.min(u, i), a));
			return e[d] > u && d < e.length - 1 ? e[d + 1] : e[d];
		}
	});
}
function Pl(e, t, n, r, i, a) {
	return r = r === void 0 || r, n = n === void 0 ? 0 : n, (function(o, s, c, l) {
		if (o !== void 0) {
			let u = i ? jl(t, i, c, !!a) : t;
			if (l) return r ? Ml(o, u, n) : U(o, n, u);
			let d = Math.ceil(Math.log(t / u) / Math.log(e) - 1e-9), f = -s * .499999999 + .5, p = Math.floor(Math.log(t / Math.min(u, o)) / Math.log(e) + f), m = t / e ** +Math.max(d, p);
			return U(m, n, u);
		}
	});
}
function Fl(e, t, n, r, i) {
	return n = n === void 0 || n, (function(a, o, s, c) {
		if (a !== void 0) {
			let o = r ? jl(e, r, s, !!i) : e;
			return !n || !c ? U(a, t, o) : Ml(a, o, t);
		}
	});
}
// node_modules/ol/rotationconstraint.js
function Il(e) {
	if (e !== void 0) return 0;
}
function Ll(e) {
	if (e !== void 0) return e;
}
function Rl(e) {
	let t = 2 * Math.PI / e;
	return (function(e, n) {
		if (n) return e;
		if (e !== void 0) return e = Math.floor(e / t + .5) * t, e;
	});
}
function zl(e) {
	let t = e === void 0 ? pn(5) : e;
	return (function(e, n) {
		return n || e === void 0 ? e : Math.abs(e) <= t ? 0 : e;
	});
}
// node_modules/ol/View.js
var Bl = 0, Vl = class extends Dt {
	constructor(e) {
		super(), this.on, this.once, this.un, e = Object.assign({}, e), this.hints_ = [0, 0], this.animations_ = [], this.updateAnimationKey_, this.projection_ = hn(e.projection, "EPSG:3857"), this.viewportSize_ = [100, 100], this.targetCenter_ = null, this.targetResolution_, this.targetRotation_, this.nextCenter_ = null, this.nextResolution_, this.nextRotation_, this.cancelAnchor_ = void 0, e.projection && Ht(), e.center && (e.center = jt(e.center, this.projection_)), e.extent && (e.extent = Ft(e.extent, this.projection_)), this.applyOptions_(e);
	}
	applyOptions_(e) {
		let t = Object.assign({}, e);
		for (let e in Fc) delete t[e];
		this.setProperties(t, !0);
		let n = Wl(e);
		this.maxResolution_ = n.maxResolution, this.minResolution_ = n.minResolution, this.zoomFactor_ = n.zoomFactor, this.resolutions_ = e.resolutions, this.padding_ = e.padding, this.minZoom_ = n.minZoom;
		let r = Ul(e), i = n.constraint, a = Gl(e);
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
			n.center && (n = Object.assign({}, n), n.center = jt(n.center, this.getProjection())), n.anchor && (n = Object.assign({}, n), n.anchor = jt(n.anchor, this.getProjection())), t[e] = n;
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
			n && Hl(n, !0);
			return;
		}
		let i = Date.now(), a = this.targetCenter_.slice(), o = this.targetResolution_, s = this.targetRotation_, c = [];
		for (; r < t; ++r) {
			let e = arguments[r], t = {
				start: i,
				complete: !1,
				anchor: e.anchor,
				duration: e.duration === void 0 ? 1e3 : e.duration,
				easing: e.easing || tn,
				callback: n
			};
			if (e.center && (t.sourceCenter = a, t.targetCenter = e.center.slice(), a = t.targetCenter), e.zoom === void 0 ? e.resolution && (t.sourceResolution = o, t.targetResolution = e.resolution, o = t.targetResolution) : (t.sourceResolution = o, t.targetResolution = this.getResolutionForZoom(e.zoom), o = t.targetResolution), e.rotation !== void 0) {
				t.sourceRotation = s;
				let n = Mn(e.rotation - s + Math.PI, 2 * Math.PI) - Math.PI;
				t.targetRotation = s + n, s = t.targetRotation;
			}
			Kl(t) ? t.complete = !0 : i += t.duration, c.push(t);
		}
		this.animations_.push(c), this.setHint(Pc.ANIMATING, 1), this.updateAnimations_();
	}
	getAnimating() {
		return this.hints_[Pc.ANIMATING] > 0;
	}
	getInteracting() {
		return this.hints_[Pc.INTERACTING] > 0;
	}
	cancelAnimations() {
		this.setHint(Pc.ANIMATING, -this.hints_[Pc.ANIMATING]);
		let e;
		for (let t = 0, n = this.animations_.length; t < n; ++t) {
			let n = this.animations_[t];
			if (n[0].callback && Hl(n[0].callback, !1), !e) for (let t = 0, r = n.length; t < r; ++t) {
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
					let e = c === 1 ? Mn(a.targetRotation + Math.PI, 2 * Math.PI) - Math.PI : a.sourceRotation + c * (a.targetRotation - a.sourceRotation);
					if (a.anchor) {
						let t = this.constraints_.rotation(e, !0);
						this.targetCenter_ = this.calculateCenterRotate(t, a.anchor);
					}
					this.nextRotation_ = a.targetRotation, this.targetRotation_ = e;
				}
				if (this.applyTargetState_(!0), t = !0, !a.complete) break;
			}
			if (i) {
				this.animations_[n] = null, this.setHint(Pc.ANIMATING, -1), this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
				let e = r[0].callback;
				e && Hl(e, !0);
			}
		}
		this.animations_ = this.animations_.filter(Boolean), t && this.updateAnimationKey_ === void 0 && (this.updateAnimationKey_ = requestAnimationFrame(this.updateAnimations_.bind(this)));
	}
	calculateCenterRotate(e, t) {
		let n, r = this.getCenterInternal();
		return r !== void 0 && (n = [r[0] - t[0], r[1] - t[1]], xn(n, e - this.getRotation()), Ct(n, t)), n;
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
		return e && Pt(e, this.getProjection());
	}
	getCenterInternal() {
		return this.get(Fc.CENTER);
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
		return Xt(t, this.getProjection());
	}
	calculateExtentInternal(e) {
		e ||= this.getViewportSizeMinusPadding_();
		let t = this.getCenterInternal();
		dn(t, "The view center is not defined");
		let n = this.getResolution();
		dn(n !== void 0, "The view resolution is not defined");
		let r = this.getRotation();
		return dn(r !== void 0, "The view rotation is not defined"), Vn(t, n, r, e);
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
		return this.get(Fc.RESOLUTION);
	}
	getResolutions() {
		return this.resolutions_;
	}
	getResolutionForExtent(e, t) {
		return this.getResolutionForExtentInternal(Ft(e, this.getProjection()), t);
	}
	getResolutionForExtentInternal(e, t) {
		t ||= this.getViewportSizeMinusPadding_();
		let n = Gn(e) / t[0], r = Bn(e) / t[1];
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
		return this.get(Fc.ROTATION);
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
			r = ql(r, this.getViewportSize_(), [e[0] / 2 + i[3], e[1] / 2 + i[0]], t, n);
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
			let i = Kt(this.resolutions_, e, 1);
			t = i, n = this.resolutions_[i], r = i == this.resolutions_.length - 1 ? 2 : n / this.resolutions_[i + 1];
		} else n = this.maxResolution_, r = this.zoomFactor_;
		return t + Math.log(n / e) / Math.log(r);
	}
	getResolutionForZoom(e) {
		if (this.resolutions_?.length) {
			if (this.resolutions_.length === 1) return this.resolutions_[0];
			let t = U(Math.floor(e), 0, this.resolutions_.length - 2), n = this.resolutions_[t] / this.resolutions_[t + 1];
			return this.resolutions_[t] / n ** +U(e - t, 0, 1);
		}
		return this.maxResolution_ / this.zoomFactor_ ** +(e - this.minZoom_);
	}
	fit(e, t) {
		let n;
		if (dn(Array.isArray(e) || typeof e.getSimplifiedGeometry == "function", "Invalid extent or geometry provided as `geometry`"), Array.isArray(e)) dn(!Hn(e), "Cannot fit empty extent provided as `geometry`"), n = Al(Ft(e, this.getProjection()));
		else if (e.getType() === "Circle") {
			let t = Ft(e.getExtent(), this.getProjection());
			n = Al(t), n.rotate(this.getRotation(), zn(t));
		} else {
			let t = Qt();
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
		let c = this.getRotation(), l = Math.sin(c), u = Math.cos(c), d = zn(o);
		d[0] += (r[1] - r[3]) / 2 * s, d[1] += (r[0] - r[2]) / 2 * s;
		let f = d[0] * u - d[1] * l, p = d[1] * u + d[0] * l, m = this.getConstrainedCenter([f, p], s), h = t.callback ? t.callback : gn;
		t.duration === void 0 ? (this.targetResolution_ = s, this.targetCenter_ = m, this.applyTargetState_(!1, !0), Hl(h, !0)) : this.animateInternal({
			resolution: s,
			center: m,
			duration: t.duration,
			easing: t.easing
		}, h);
	}
	centerOn(e, t, n) {
		this.centerOnInternal(jt(e, this.getProjection()), t, n);
	}
	centerOnInternal(e, t, n) {
		this.setCenterInternal(ql(e, t, n, this.getResolution(), this.getRotation()));
	}
	calculateCenterShift(e, t, n, r) {
		let i, a = this.padding_;
		if (a && e) {
			let o = this.getViewportSizeMinusPadding_(-n), s = ql(e, r, [o[0] / 2 + a[3], o[1] / 2 + a[0]], t, n);
			i = [e[0] - s[0], e[1] - s[1]];
		}
		return i;
	}
	isDef() {
		return !!this.getCenterInternal() && this.getResolution() !== void 0;
	}
	adjustCenter(e) {
		let t = Pt(this.targetCenter_, this.getProjection());
		this.setCenter([t[0] + e[0], t[1] + e[1]]);
	}
	adjustCenterInternal(e) {
		let t = this.targetCenter_;
		this.setCenterInternal([t[0] + e[0], t[1] + e[1]]);
	}
	adjustResolution(e, t) {
		t &&= jt(t, this.getProjection()), this.adjustResolutionInternal(e, t);
	}
	adjustResolutionInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.getViewportSize_(this.getRotation()), i = this.constraints_.resolution(this.targetResolution_ * e, 0, r, n);
		t && (this.targetCenter_ = this.calculateCenterZoom(i, t)), this.targetResolution_ *= e, this.applyTargetState_();
	}
	adjustZoom(e, t) {
		this.adjustResolution(this.zoomFactor_ ** +-e, t);
	}
	adjustRotation(e, t) {
		t &&= jt(t, this.getProjection()), this.adjustRotationInternal(e, t);
	}
	adjustRotationInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.constraints_.rotation(this.targetRotation_ + e, n);
		t && (this.targetCenter_ = this.calculateCenterRotate(r, t)), this.targetRotation_ += e, this.applyTargetState_();
	}
	setCenter(e) {
		this.setCenterInternal(e && jt(e, this.getProjection()));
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
		this.get(Fc.ROTATION) !== r && this.set(Fc.ROTATION, r), this.get(Fc.RESOLUTION) !== a && (this.set(Fc.RESOLUTION, a), this.set("zoom", this.getZoom(), !0)), o && this.get(Fc.CENTER) && An(this.get(Fc.CENTER), o) || this.set(Fc.CENTER, o), this.getAnimating() && !e && this.cancelAnimations(), this.cancelAnchor_ = void 0;
	}
	resolveConstraints(e, t, n) {
		e = e === void 0 ? 200 : e;
		let r = t || 0, i = this.constraints_.rotation(this.targetRotation_), a = this.getViewportSize_(i), o = this.constraints_.resolution(this.targetResolution_, r, a), s = this.constraints_.center(this.targetCenter_, o, a, !1, this.calculateCenterShift(this.targetCenter_, o, i, a));
		e === 0 && !this.cancelAnchor_ ? (this.targetResolution_ = o, this.targetRotation_ = i, this.targetCenter_ = s, this.applyTargetState_()) : (n ||= e === 0 ? this.cancelAnchor_ : void 0, this.cancelAnchor_ = void 0, this.getResolution() === o && this.getRotation() === i && this.getCenterInternal() && An(this.getCenterInternal(), s) || (this.getAnimating() && this.cancelAnimations(), this.animateInternal({
			rotation: i,
			center: s,
			resolution: o,
			duration: e,
			easing: en,
			anchor: n
		})));
	}
	beginInteraction() {
		this.resolveConstraints(0), this.setHint(Pc.INTERACTING, 1);
	}
	endInteraction(e, t, n) {
		n &&= jt(n, this.getProjection()), this.endInteractionInternal(e, t, n);
	}
	endInteractionInternal(e, t, n) {
		this.getInteracting() && (this.setHint(Pc.INTERACTING, -1), this.resolveConstraints(e, t, n));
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
function Hl(e, t) {
	setTimeout(function() {
		e(t);
	}, 0);
}
function Ul(e) {
	if (e.extent !== void 0) {
		let t = e.smoothExtentConstraint === void 0 || e.smoothExtentConstraint;
		return Ic(e.extent, e.constrainOnlyCenter, t);
	}
	let t = hn(e.projection, "EPSG:3857");
	if (e.multiWorld !== !0 && t.isGlobal()) {
		let e = t.getExtent().slice();
		return e[0] = -Infinity, e[2] = Infinity, Ic(e, !1, !1);
	}
	return Lc;
}
function Wl(e) {
	let t, n, r, i = e.minZoom === void 0 ? Bl : e.minZoom, a = e.maxZoom === void 0 ? 28 : e.maxZoom, o = e.zoomFactor === void 0 ? 2 : e.zoomFactor, s = e.multiWorld !== void 0 && e.multiWorld, c = e.smoothResolutionConstraint === void 0 || e.smoothResolutionConstraint, l = e.showFullExtent !== void 0 && e.showFullExtent, u = hn(e.projection, "EPSG:3857"), d = u.getExtent(), f = e.constrainOnlyCenter, p = e.extent;
	if (!s && !p && u.isGlobal() && (f = !1, p = d), e.resolutions !== void 0) {
		let o = e.resolutions;
		n = o[i], r = o[a] === void 0 ? o[o.length - 1] : o[a], t = e.constrainResolution ? Nl(o, c, !f && p, l) : Fl(n, r, c, !f && p, l);
	} else {
		let s = (d ? Math.max(Gn(d), Bn(d)) : 360 * Tn.degrees / u.getMetersPerUnit()) / 256 / 2 ** Bl, m = s / 2 ** 28;
		n = e.maxResolution, n === void 0 ? n = s / o ** +i : i = 0, r = e.minResolution, r === void 0 && (r = e.maxZoom === void 0 ? m : e.maxResolution === void 0 ? s / o ** +a : n / o ** +a), a = i + Math.floor(Math.log(n / r) / Math.log(o)), r = n / o ** +(a - i), t = e.constrainResolution ? Pl(o, n, r, c, !f && p, l) : Fl(n, r, c, !f && p, l);
	}
	return {
		constraint: t,
		maxResolution: n,
		minResolution: r,
		minZoom: i,
		zoomFactor: o
	};
}
function Gl(e) {
	if (e.enableRotation === void 0 || e.enableRotation) {
		let t = e.constrainRotation;
		return t === void 0 || t === !0 ? zl() : t === !1 ? Ll : typeof t == "number" ? Rl(t) : Ll;
	}
	return Il;
}
function Kl(e) {
	return !(e.sourceCenter && e.targetCenter && !An(e.sourceCenter, e.targetCenter) || e.sourceResolution !== e.targetResolution || e.sourceRotation !== e.targetRotation);
}
function ql(e, t, n, r, i) {
	let a = Math.cos(-i), o = Math.sin(-i), s = e[0] * a - e[1] * o, c = e[1] * a + e[0] * o;
	return s += (t[0] / 2 - n[0]) * r, c += (n[1] - t[1] / 2) * r, o = -o, [s * a - c * o, c * a + s * o];
}
// node_modules/ol/css.js
var Jl = "ol-hidden", Yl = "ol-selectable", Xl = "ol-unselectable", Zl = "ol-control", Ql = "ol-collapsed", $l = /* @__PURE__ */ RegExp("^\\s*(?=(?:(?:[-a-z]+\\s*){0,2}(italic|oblique))?)(?=(?:(?:[-a-z]+\\s*){0,2}(small-caps))?)(?=(?:(?:[-a-z]+\\s*){0,2}(bold(?:er)?|lighter|[1-9]00 ))?)(?:(?:normal|\\1|\\2|\\3)\\s*){0,3}((?:xx?-)?(?:small|large)|medium|smaller|larger|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx]))(?:\\s*\\/\\s*(normal|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx])?))?\\s*([-,\\\"\\'\\sa-z0-9]+?)\\s*$", "i"), eu = [
	"style",
	"variant",
	"weight",
	"size",
	"lineHeight",
	"family"
], tu = {
	normal: 400,
	bold: 700
}, nu = function(e) {
	let t = e.match($l);
	if (!t) return null;
	let n = {
		lineHeight: "normal",
		size: "1.2em",
		style: "normal",
		weight: "400",
		variant: "normal"
	};
	for (let e = 0, r = eu.length; e < r; ++e) {
		let r = t[e + 1];
		r !== void 0 && (n[eu[e]] = typeof r == "string" ? r.trim() : r);
	}
	return isNaN(Number(n.weight)) && n.weight in tu && (n.weight = tu[n.weight]), n.families = n.family.split(/,\s?/).map((e) => e.trim().replace(/^['"]|['"]$/g, "")), n;
}, ru = class extends Dt {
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
		for (let e = 0, t = this.listenerKeys.length; e < t; ++e) Zt(this.listenerKeys[e]);
		if (this.listenerKeys.length = 0, this.map_ = e, e) {
			let t = this.target_ ?? e.getOverlayContainerStopEvent();
			this.element && t && t.appendChild(this.element), this.render !== gn && this.listenerKeys.push(B(e, Oc.POSTRENDER, this.render, this)), e.render();
		}
	}
	render(e) {}
	setTarget(e) {
		this.target_ = typeof e == "string" ? document.getElementById(e) : e;
	}
}, iu = class extends ru {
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
		this.toggleButton_ = document.createElement("button"), this.toggleButton_.setAttribute("type", "button"), this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)), this.toggleButton_.title = n, this.toggleButton_.appendChild(s), this.toggleButton_.addEventListener(V.CLICK, this.handleClick_.bind(this), !1);
		let c = t + " " + Xl + " " + Zl + (this.collapsed_ && this.collapsible_ ? " " + Ql : "") + (this.collapsible_ ? "" : " ol-uncollapsible"), l = this.element;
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
		let n = await Promise.all(this.collectSourceAttributions_(e).map((e) => H(() => e))), r = n.length > 0;
		if (this.renderedVisible_ != r && (t.style.display = r ? "" : "none", this.renderedVisible_ = r), !Mt(n, this.renderedAttributions_)) {
			Cn(this.ulElement_);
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
		e && (e.classList.toggle(Ql), this.collapsed_ ? fn(this.collapseLabel_, this.label_) : fn(this.label_, this.collapseLabel_), this.collapsed_ = !this.collapsed_, this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)));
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
}, au = class extends ru {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		});
		let t = e.className === void 0 ? "ol-rotate" : e.className, n = e.label === void 0 ? "⇧" : e.label, r = e.compassClassName === void 0 ? "ol-compass" : e.compassClassName;
		this.label_, typeof n == "string" ? (this.label_ = document.createElement("span"), this.label_.className = r, this.label_.textContent = n) : (this.label_ = n, this.label_.classList.add(r));
		let i = e.tipLabel ? e.tipLabel : "Reset rotation", a = document.createElement("button");
		a.className = t + "-reset", a.setAttribute("type", "button"), a.title = i, a.appendChild(this.label_), a.addEventListener(V.CLICK, this.handleClick_.bind(this), !1);
		let o = t + " " + Xl + " " + Zl, s = this.element;
		s.className = o, s.appendChild(a), this.callResetNorth_ = e.resetNorth ? e.resetNorth : void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.autoHide_ = e.autoHide === void 0 || e.autoHide, this.rotation_ = void 0, this.autoHide_ && this.element.classList.add(Jl);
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
			easing: en
		}) : t.setRotation(0));
	}
	render(e) {
		let t = e.frameState;
		if (!t) return;
		let n = t.viewState.rotation;
		if (n != this.rotation_) {
			let e = "rotate(" + n + "rad)", t = this.element;
			if (this.autoHide_ && t) {
				let e = t.classList.contains(Jl);
				!e && n === 0 ? t.classList.add(Jl) : e && n !== 0 && t.classList.remove(Jl);
			}
			this.label_.style.transform = e;
		}
		this.rotation_ = n;
	}
}, ou = class extends ru {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			target: e.target
		});
		let t = e.className === void 0 ? "ol-zoom" : e.className, n = e.delta === void 0 ? 1 : e.delta, r = e.zoomInClassName === void 0 ? t + "-in" : e.zoomInClassName, i = e.zoomOutClassName === void 0 ? t + "-out" : e.zoomOutClassName, a = e.zoomInLabel === void 0 ? "+" : e.zoomInLabel, o = e.zoomOutLabel === void 0 ? "–" : e.zoomOutLabel, s = e.zoomInTipLabel === void 0 ? "Zoom in" : e.zoomInTipLabel, c = e.zoomOutTipLabel === void 0 ? "Zoom out" : e.zoomOutTipLabel, l = document.createElement("button");
		l.className = r, l.setAttribute("type", "button"), l.title = s, l.appendChild(typeof a == "string" ? document.createTextNode(a) : a), l.addEventListener(V.CLICK, this.handleClick_.bind(this, n), !1);
		let u = document.createElement("button");
		u.className = i, u.setAttribute("type", "button"), u.title = c, u.appendChild(typeof o == "string" ? document.createTextNode(o) : o), u.addEventListener(V.CLICK, this.handleClick_.bind(this, -n), !1);
		let d = t + " " + Xl + " " + Zl, f = this.element;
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
				easing: en
			})) : n.setZoom(t);
		}
	}
};
// node_modules/ol/control/defaults.js
function su(e) {
	e ||= {};
	let t = new Cc();
	return (e.zoom === void 0 || e.zoom) && t.push(new ou(e.zoomOptions)), (e.rotate === void 0 || e.rotate) && t.push(new au(e.rotateOptions)), (e.attribution === void 0 || e.attribution) && t.push(new iu(e.attributionOptions)), t;
}
// node_modules/ol/interaction/Property.js
var cu = { ACTIVE: "active" }, lu = class extends Dt {
	constructor(e) {
		super(), this.on, this.once, this.un, e && e.handleEvent && (this.handleEvent = e.handleEvent), this.map_ = null, this.setActive(!0);
	}
	getActive() {
		return this.get(cu.ACTIVE);
	}
	getMap() {
		return this.map_;
	}
	handleEvent(e) {
		return !0;
	}
	setActive(e) {
		this.set(cu.ACTIVE, e);
	}
	setMap(e) {
		this.map_ = e;
	}
};
function uu(e, t, n) {
	let r = e.getCenterInternal();
	if (r) {
		let i = [r[0] + t[0], r[1] + t[1]];
		e.animateInternal({
			duration: n === void 0 ? 250 : n,
			easing: Gt,
			center: e.getConstrainedCenter(i)
		});
	}
}
function du(e, t, n, r) {
	let i = e.getZoom();
	if (i === void 0) return;
	let a = e.getConstrainedZoom(i + t);
	if (a === void 0) return;
	let o = e.getResolutionForZoom(a);
	o !== void 0 && (e.getAnimating() && e.cancelAnimations(), e.animate({
		resolution: o,
		anchor: n,
		duration: r === void 0 ? 250 : r,
		easing: en
	}));
}
// node_modules/ol/interaction/DoubleClickZoom.js
var fu = class extends lu {
	constructor(e) {
		super(), e ||= {}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == K.DBLCLICK) {
			let n = e.originalEvent, r = e.map, i = e.coordinate, a = n.shiftKey ? -this.delta_ : this.delta_;
			du(r.getView(), a, i, this.duration_), n.preventDefault(), t = !0;
		}
		return !t;
	}
};
// node_modules/ol/events/condition.js
function pu(e) {
	let t = arguments;
	return function(e) {
		let n = !0;
		for (let r = 0, i = t.length; r < i && (n &&= t[r](e), n); ++r);
		return n;
	};
}
var mu = function(e) {
	let t = e.originalEvent;
	return t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, hu = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !1;
	let n = t.getRootNode(), r = e.map.getOwnerDocument().activeElement;
	return n instanceof ShadowRoot ? n.host.contains(r) : t.contains(r);
}, gu = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !0;
	let n = t.getRootNode();
	return !(n instanceof ShadowRoot ? n.host : t).hasAttribute("tabindex") || hu(e);
}, _u = Wt, vu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.button == 0 && !(In && Ln && t.ctrlKey);
}, yu = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && !t.shiftKey;
}, bu = function(e) {
	let t = e.originalEvent;
	return Ln ? t.metaKey : t.ctrlKey;
}, xu = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, Su = function(e) {
	let t = e.originalEvent, n = t.target.tagName;
	return n !== "INPUT" && n !== "SELECT" && n !== "TEXTAREA" && !t.target.isContentEditable;
}, Cu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.pointerType == "mouse";
}, wu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.isPrimary && t.button === 0;
}, Tu = class extends lu {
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
			if (e.type == K.POINTERDRAG) this.handleDragEvent(e), e.originalEvent.preventDefault();
			else if (e.type == K.POINTERUP) {
				let t = this.handleUpEvent(e);
				this.handlingDownUpSequence = t && this.targetPointers.length > 0;
			}
		} else if (e.type == K.POINTERDOWN) {
			let n = this.handleDownEvent(e);
			this.handlingDownUpSequence = n, t = this.stopDown(n);
		} else e.type == K.POINTERMOVE && this.handleMoveEvent(e);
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
function Eu(e) {
	let t = e.length, n = 0, r = 0;
	for (let i = 0; i < t; i++) n += e[i].clientX, r += e[i].clientY;
	return {
		clientX: n / t,
		clientY: r / t
	};
}
// node_modules/ol/interaction/DragPan.js
var Du = class extends Tu {
	constructor(e) {
		super({ stopDown: kt }), e ||= {}, this.kinetic_ = e.kinetic, this.lastCentroid = null, this.lastPointersCount_, this.panning_ = !1;
		let t = e.condition ? e.condition : pu(yu, wu);
		this.condition_ = e.onFocusOnly ? pu(gu, t) : t, this.noKinetic_ = !1;
	}
	handleDragEvent(e) {
		let t = e.map;
		this.panning_ || (this.panning_ = !0, t.getView().beginInteraction());
		let n = this.targetPointers, r = t.getEventPixel(Eu(n));
		if (n.length == this.lastPointersCount_) {
			if (this.kinetic_ && this.kinetic_.update(r[0], r[1]), this.lastCentroid) {
				let t = [this.lastCentroid[0] - r[0], r[1] - this.lastCentroid[1]], n = e.map.getView(), i = n.getResolution();
				i !== void 0 && (Dn(t, i), xn(t, n.getRotation()), n.adjustCenterInternal(t));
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
						easing: en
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
}, Ou = class extends Tu {
	constructor(e) {
		e ||= {}, super({ stopDown: kt }), this.condition_ = e.condition ? e.condition : mu, this.lastAngle_ = void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		if (!Cu(e)) return;
		let t = e.map, n = t.getView();
		if (n.getConstraints().rotation === Il) return;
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
		return !Cu(e) || (e.map.getView().endInteraction(this.duration_), !1);
	}
	handleDownEvent(e) {
		return Cu(e) && vu(e) && this.condition_(e) ? (e.map.getView().beginInteraction(), this.lastAngle_ = void 0, !0) : !1;
	}
}, ku = class extends Tt {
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
		this.geometry_ ? this.geometry_.setCoordinates([o]) : this.geometry_ = new kl([o]);
	}
	getGeometry() {
		return this.geometry_;
	}
}, Au = {
	BOXSTART: "boxstart",
	BOXDRAG: "boxdrag",
	BOXEND: "boxend",
	BOXCANCEL: "boxcancel"
}, ju = class extends At {
	constructor(e, t, n) {
		super(e), this.coordinate = t, this.mapBrowserEvent = n;
	}
}, Mu = class extends Tu {
	constructor(e) {
		super(), this.on, this.once, this.un, e ??= {}, this.box_ = new ku(e.className || "ol-dragbox"), this.minArea_ = e.minArea ?? 64, e.onBoxEnd && (this.onBoxEnd = e.onBoxEnd), this.startPixel_ = null, this.condition_ = e.condition ?? vu, this.boxEndCondition_ = e.boxEndCondition ?? this.defaultBoxEndCondition;
	}
	defaultBoxEndCondition(e, t, n) {
		let r = n[0] - t[0], i = n[1] - t[1];
		return r * r + i * i >= this.minArea_;
	}
	getGeometry() {
		return this.box_.getGeometry();
	}
	handleDragEvent(e) {
		this.startPixel_ && (this.box_.setPixels(this.startPixel_, e.pixel), this.dispatchEvent(new ju(Au.BOXDRAG, e.coordinate, e)));
	}
	handleUpEvent(e) {
		if (!this.startPixel_) return !1;
		let t = this.boxEndCondition_(e, this.startPixel_, e.pixel);
		return t && this.onBoxEnd(e), this.dispatchEvent(new ju(t ? Au.BOXEND : Au.BOXCANCEL, e.coordinate, e)), this.box_.setMap(null), this.startPixel_ = null, !1;
	}
	handleDownEvent(e) {
		return this.condition_(e) ? (this.startPixel_ = e.pixel, this.box_.setMap(e.map), this.box_.setPixels(this.startPixel_, this.startPixel_), this.dispatchEvent(new ju(Au.BOXSTART, e.coordinate, e)), !0) : !1;
	}
	onBoxEnd(e) {}
	setActive(e) {
		e || (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new ju(Au.BOXCANCEL, this.startPixel_, null)), null)), super.setActive(e);
	}
	setMap(e) {
		this.getMap() && (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new ju(Au.BOXCANCEL, this.startPixel_, null)), null)), super.setMap(e);
	}
}, Nu = class extends Mu {
	constructor(e) {
		e ||= {};
		let t = e.condition ? e.condition : xu;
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
			easing: en
		});
	}
}, Pu = {
	LEFT: "ArrowLeft",
	UP: "ArrowUp",
	RIGHT: "ArrowRight",
	DOWN: "ArrowDown"
}, Fu = class extends lu {
	constructor(e) {
		super(), e ||= {}, this.defaultCondition_ = function(e) {
			return yu(e) && Su(e);
		}, this.condition_ = e.condition === void 0 ? this.defaultCondition_ : e.condition, this.duration_ = e.duration === void 0 ? 100 : e.duration, this.pixelDelta_ = e.pixelDelta === void 0 ? 128 : e.pixelDelta;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == V.KEYDOWN) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r == Pu.DOWN || r == Pu.LEFT || r == Pu.RIGHT || r == Pu.UP)) {
				let i = e.map.getView(), a = i.getResolution();
				if (a === void 0) return !0;
				let o = a * this.pixelDelta_, s = 0, c = 0;
				r == Pu.DOWN ? c = -o : r == Pu.LEFT ? s = -o : r == Pu.RIGHT ? s = o : c = o;
				let l = [s, c];
				xn(l, i.getRotation()), uu(i, l, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, Iu = class extends lu {
	constructor(e) {
		super(), e ||= {}, this.condition_ = e.condition ? e.condition : function(e) {
			return !bu(e) && Su(e);
		}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 100 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == V.KEYDOWN || e.type == V.KEYPRESS) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r === "+" || r === "-")) {
				let i = e.map, a = r === "+" ? this.delta_ : -this.delta_;
				du(i.getView(), a, void 0, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, Lu = 40, Ru = 300, zu = 3, Bu = class extends lu {
	constructor(e) {
		e ||= {}, super(e), this.totalDelta_ = 0, this.lastDelta_ = 0, this.maxDelta_ = e.maxDelta === void 0 ? 1 : e.maxDelta, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.timeout_ = e.timeout === void 0 ? 80 : e.timeout, this.useAnchor_ = e.useAnchor === void 0 || e.useAnchor, this.constrainResolution_ = e.constrainResolution !== void 0 && e.constrainResolution;
		let t = e.condition ? e.condition : _u;
		this.condition_ = e.onFocusOnly ? pu(gu, t) : t, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_, this.mode_ = void 0, this.trackpadEventGap_ = 400, this.trackpadTimeoutId_, this.deltaPerZoom_ = 300;
	}
	endInteraction_() {
		this.trackpadTimeoutId_ = void 0;
		let e = this.getMap();
		if (!e) return;
		let t = e.getView(), n = this.lastDelta_ ? this.lastDelta_ > 0 ? 1 : -1 : 0;
		t.endInteraction(this.constrainResolution_ || t.getConstrainResolution() ? 100 : void 0, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0);
	}
	handleEvent(e) {
		if (!this.condition_(e) || e.type !== V.WHEEL) return !0;
		let t = e.map, n = e.originalEvent;
		n.preventDefault();
		let r = n.ctrlKey && !e.ctrlKey;
		this.useAnchor_ && (this.lastAnchor_ = e.pixel);
		let i = n.deltaY;
		switch (n.deltaMode) {
			case WheelEvent.DOM_DELTA_LINE:
				i *= Lu;
				break;
			case WheelEvent.DOM_DELTA_PAGE: i *= Ru;
		}
		if (i === 0) return !1;
		this.lastDelta_ = i;
		let a = Date.now();
		this.startTime_ === void 0 && (this.startTime_ = a), (!this.mode_ || a - this.startTime_ > this.trackpadEventGap_) && (this.mode_ = Math.abs(i) < 4 ? "trackpad" : "wheel");
		let o = t.getView();
		if (this.mode_ === "trackpad") return this.trackpadTimeoutId_ ? clearTimeout(this.trackpadTimeoutId_) : (o.getAnimating() && o.cancelAnimations(), o.beginInteraction()), this.trackpadTimeoutId_ = setTimeout(this.endInteraction_.bind(this), this.timeout_), r && (i *= zu), o.adjustZoom(-i / this.deltaPerZoom_, this.lastAnchor_ ? t.getCoordinateFromPixel(this.lastAnchor_) : void 0), this.startTime_ = a, !1;
		this.totalDelta_ += i;
		let s = Math.max(this.timeout_ - (a - this.startTime_), 0);
		return clearTimeout(this.timeoutId_), this.timeoutId_ = setTimeout(this.handleWheelZoom_.bind(this, t), s), !1;
	}
	handleWheelZoom_(e) {
		let t = e.getView();
		t.getAnimating() && t.cancelAnimations();
		let n = -U(this.totalDelta_, -this.maxDelta_ * this.deltaPerZoom_, this.maxDelta_ * this.deltaPerZoom_) / this.deltaPerZoom_;
		(t.getConstrainResolution() || this.constrainResolution_) && (n = n ? n > 0 ? 1 : -1 : 0), du(t, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0, this.duration_), this.mode_ = void 0, this.totalDelta_ = 0, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_ = void 0;
	}
	setMouseAnchor(e) {
		this.useAnchor_ = e, e || (this.lastAnchor_ = null);
	}
}, Vu = class extends Tu {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= kt, super(t), this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.threshold_ = e.threshold === void 0 ? .3 : e.threshold, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		let t = 0, n = this.targetPointers[0], r = this.targetPointers[1], i = Math.atan2(r.clientY - n.clientY, r.clientX - n.clientX);
		if (this.lastAngle_ !== void 0) {
			let e = i - this.lastAngle_;
			this.rotationDelta_ += e, !this.rotating_ && Math.abs(this.rotationDelta_) > this.threshold_ && (this.rotating_ = !0), t = e;
		}
		this.lastAngle_ = i;
		let a = e.map, o = a.getView();
		o.getConstraints().rotation !== Il && (this.anchor_ = a.getCoordinateFromPixelInternal(a.getEventPixel(Eu(this.targetPointers))) ?? null, this.rotating_ && (a.render(), o.adjustRotationInternal(t, this.anchor_ ?? void 0)));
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
}, Hu = class extends Tu {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= kt, super(t), this.anchor_ = null, this.duration_ = e.duration === void 0 ? 400 : e.duration, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1;
	}
	handleDragEvent(e) {
		let t = 1, n = this.targetPointers[0], r = this.targetPointers[1], i = n.clientX - r.clientX, a = n.clientY - r.clientY, o = Math.sqrt(i * i + a * a);
		this.lastDistance_ !== void 0 && (t = this.lastDistance_ / o), this.lastDistance_ = o;
		let s = e.map, c = s.getView();
		t != 1 && (this.lastScaleDelta_ = t), this.anchor_ = s.getCoordinateFromPixelInternal(s.getEventPixel(Eu(this.targetPointers))) ?? null, s.render(), c.adjustResolutionInternal(t, this.anchor_ ?? void 0);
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
function Uu(e) {
	e ||= {};
	let t = new Cc(), n = new yc(-.005, .05, 100);
	return (e.altShiftDragRotate === void 0 || e.altShiftDragRotate) && t.push(new Ou()), (e.doubleClickZoom === void 0 || e.doubleClickZoom) && t.push(new fu({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	})), (e.dragPan === void 0 || e.dragPan) && t.push(new Du({
		onFocusOnly: e.onFocusOnly,
		kinetic: n
	})), (e.pinchRotate === void 0 || e.pinchRotate) && t.push(new Vu()), (e.pinchZoom === void 0 || e.pinchZoom) && t.push(new Hu({ duration: e.zoomDuration })), (e.keyboard === void 0 || e.keyboard) && (t.push(new Fu()), t.push(new Iu({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	}))), (e.mouseWheelZoom === void 0 || e.mouseWheelZoom) && t.push(new Bu({
		onFocusOnly: e.onFocusOnly,
		duration: e.zoomDuration
	})), (e.shiftDragZoom === void 0 || e.shiftDragZoom) && t.push(new Nu({ duration: e.zoomDuration })), t;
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
}, Wu = class extends Dt {
	constructor(e) {
		super(), this.on, this.once, this.un, this.background_ = e.background;
		let t = Object.assign({}, e);
		typeof e.properties == "object" && (delete t.properties, Object.assign(t, e.properties)), t[q.OPACITY] = e.opacity === void 0 ? 1 : e.opacity, dn(typeof t[q.OPACITY] == "number", "Layer opacity must be a number"), t[q.VISIBLE] = e.visible === void 0 || e.visible, t[q.Z_INDEX] = e.zIndex, t[q.MAX_RESOLUTION] = e.maxResolution === void 0 ? Infinity : e.maxResolution, t[q.MIN_RESOLUTION] = e.minResolution === void 0 ? 0 : e.minResolution, t[q.MIN_ZOOM] = e.minZoom === void 0 ? -Infinity : e.minZoom, t[q.MAX_ZOOM] = e.maxZoom === void 0 ? Infinity : e.maxZoom, this.className_ = t.className === void 0 ? "ol-layer" : t.className, delete t.className, this.setProperties(t), this.state_ = null;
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
		return t.opacity = U(Math.round(this.getOpacity() * 100) / 100, 0, 1), t.visible = this.getVisible(), t.extent = this.getExtent(), t.zIndex = n === void 0 && !t.managed ? Infinity : n, t.maxResolution = this.getMaxResolution(), t.minResolution = Math.max(this.getMinResolution(), 0), t.minZoom = this.getMinZoom(), t.maxZoom = this.getMaxZoom(), this.state_ = t, t;
	}
	getLayersArray(e) {
		return G();
	}
	getLayerStatesArray(e) {
		return G();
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
		return G();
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
		dn(typeof e == "number", "Layer opacity must be a number"), this.set(q.OPACITY, e);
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
}, Gu = {
	ADDLAYER: "addlayer",
	REMOVELAYER: "removelayer"
}, Ku = class extends At {
	constructor(e, t) {
		super(e), this.layer = t;
	}
}, qu = { LAYERS: "layers" }, Ju = class e extends Wu {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.layers;
		let n = e.layers;
		super(t), this.on, this.once, this.un, this.layersListenerKeys_ = [], this.listenerKeys_ = {}, this.addChangeListener(qu.LAYERS, this.handleLayersChanged_), n ? Array.isArray(n) ? n = new Cc(n.slice(), { unique: !0 }) : dn(typeof n.getArray == "function", "Expected `layers` to be an array or a `Collection`") : n = new Cc(void 0, { unique: !0 }), this.setLayers(n);
	}
	handleLayerChange_() {
		this.changed();
	}
	handleLayersChanged_() {
		this.layersListenerKeys_.forEach(Zt), this.layersListenerKeys_.length = 0;
		let e = this.getLayers();
		this.layersListenerKeys_.push(B(e, bc.ADD, this.handleLayersAdd_, this), B(e, bc.REMOVE, this.handleLayersRemove_, this));
		for (let e in this.listenerKeys_) this.listenerKeys_[e].forEach(Zt);
		$t(this.listenerKeys_);
		let t = e.getArray();
		for (let e = 0, n = t.length; e < n; e++) {
			let n = t[e];
			this.registerLayerListeners_(n), this.dispatchEvent(new Ku(Gu.ADDLAYER, n));
		}
		this.changed();
	}
	registerLayerListeners_(t) {
		let n = [B(t, zt.PROPERTYCHANGE, this.handleLayerChange_, this), B(t, V.CHANGE, this.handleLayerChange_, this)];
		t instanceof e && n.push(B(t, Gu.ADDLAYER, this.handleLayerGroupAdd_, this), B(t, Gu.REMOVELAYER, this.handleLayerGroupRemove_, this)), this.listenerKeys_[Un(t)] = n;
	}
	handleLayerGroupAdd_(e) {
		this.dispatchEvent(new Ku(Gu.ADDLAYER, e.layer));
	}
	handleLayerGroupRemove_(e) {
		this.dispatchEvent(new Ku(Gu.REMOVELAYER, e.layer));
	}
	handleLayersAdd_(e) {
		let t = e.element;
		this.registerLayerListeners_(t), this.dispatchEvent(new Ku(Gu.ADDLAYER, t)), this.changed();
	}
	handleLayersRemove_(e) {
		let t = e.element, n = Un(t);
		this.listenerKeys_[n].forEach(Zt), delete this.listenerKeys_[n], this.dispatchEvent(new Ku(Gu.REMOVELAYER, t)), this.changed();
	}
	getLayers() {
		return this.get(qu.LAYERS);
	}
	setLayers(e) {
		let t = this.getLayers();
		if (t) {
			let e = t.getArray();
			for (let t = 0, n = e.length; t < n; ++t) this.dispatchEvent(new Ku(Gu.REMOVELAYER, e[t]));
		}
		this.set(qu.LAYERS, e);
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
			n.opacity *= r.opacity, n.visible = n.visible && r.visible, n.maxResolution = Math.min(n.maxResolution, r.maxResolution), n.minResolution = Math.max(n.minResolution, r.minResolution), n.minZoom = Math.max(n.minZoom, r.minZoom), n.maxZoom = Math.min(n.maxZoom, r.maxZoom), r.extent !== void 0 && (n.extent = n.extent === void 0 ? r.extent : qn(n.extent, r.extent)), n.zIndex === void 0 && (n.zIndex = i);
		}
		return t;
	}
	getSourceState() {
		return "ready";
	}
}, Yu = {
	PRERENDER: "prerender",
	POSTRENDER: "postrender",
	PRECOMPOSE: "precompose",
	POSTCOMPOSE: "postcompose",
	RENDERCOMPLETE: "rendercomplete"
}, Xu = class extends Wu {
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
		this.sourceChangeKey_ &&= (Zt(this.sourceChangeKey_), null), this.sourceReady_ = !1;
		let e = this.getSource();
		e && (this.sourceChangeKey_ = B(e, V.CHANGE, this.handleSourceChange_, this), e.getState() === "ready" && (this.sourceReady_ = !0, setTimeout(() => {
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
		!e && n && (e = n.getView()), t = e instanceof Vl ? {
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
		return Zu(i, r.viewState) && (!a || Kn(a, r.extent));
	}
	getAttributions(e) {
		if (!this.isVisible(e)) return [];
		let t = this.getSource()?.getAttributions();
		if (!t) return [];
		let n = t(e instanceof Vl ? e.getViewStateAndExtent() : e);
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
		this.mapPrecomposeKey_ &&= (Zt(this.mapPrecomposeKey_), null), e || this.changed(), this.mapRenderKey_ &&= (Zt(this.mapRenderKey_), null), e && (this.mapPrecomposeKey_ = B(e, Yu.PRECOMPOSE, this.handlePrecompose_, this), this.mapRenderKey_ = B(this, V.CHANGE, e.render, e), this.changed());
	}
	handlePrecompose_(e) {
		let t = e.frameState?.layerStatesArray;
		if (!t) return;
		let n = this.getLayerState(!1);
		dn(!t.some((e) => e.layer === n.layer), "A layer can only be added to the map once. Use either `layer.setMap()` or `map.addLayer()`, not both."), t.push(n);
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
function Zu(e, t) {
	if (!e.visible) return !1;
	let n = t.resolution;
	if (n < e.minResolution || n >= e.maxResolution) return !1;
	let r = t.zoom;
	return r > e.minZoom && r <= e.maxZoom;
}
// node_modules/quickselect/index.js
function Qu(e, t, n = 0, r = e.length - 1, i = ed) {
	for (; r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1);
			Qu(e, t, Math.max(n, Math.floor(t - o * c / a + l)), Math.min(r, Math.floor(t + (a - o) * c / a + l)), i);
		}
		let a = e[t], o = n, s = r;
		for ($u(e, n, t), i(e[r], a) > 0 && $u(e, n, r); o < s;) {
			for ($u(e, o, s), o++, s--; i(e[o], a) < 0;) o++;
			for (; i(e[s], a) > 0;) s--;
		}
		i(e[n], a) === 0 ? $u(e, n, s) : (s++, $u(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
}
function $u(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function ed(e, t) {
	return e < t ? -1 : +(e > t);
}
// node_modules/rbush/index.js
var td = class {
	constructor(e = 9) {
		this._maxEntries = Math.max(4, e), this._minEntries = Math.max(2, Math.ceil(this._maxEntries * .4)), this.clear();
	}
	all() {
		return this._all(this.data, []);
	}
	search(e) {
		let t = this.data, n = [];
		if (!pd(e, t)) return n;
		let r = this.toBBox, i = [];
		for (; t;) {
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = t.leaf ? r(o) : o;
				pd(e, s) && (t.leaf ? n.push(o) : fd(e, s) ? this._all(o, n) : i.push(o));
			}
			t = i.pop();
		}
		return n;
	}
	collides(e) {
		let t = this.data;
		if (!pd(e, t)) return !1;
		let n = [];
		for (; t;) {
			for (let r = 0; r < t.children.length; r++) {
				let i = t.children[r], a = t.leaf ? this.toBBox(i) : i;
				if (pd(e, a)) {
					if (t.leaf || fd(e, a)) return !0;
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
		return this.data = md([]), this;
	}
	remove(e, t) {
		if (!e) return this;
		let n = this.data, r = this.toBBox(e), i = [], a = [], o, s, c;
		for (; n || i.length;) {
			if (n || (n = i.pop(), s = i[i.length - 1], o = a.pop(), c = !0), n.leaf) {
				let r = nd(e, n.children, t);
				if (r !== -1) return n.children.splice(r, 1), i.push(n), this._condense(i), this;
			}
			!c && !n.leaf && fd(n, r) ? (i.push(n), a.push(o), o = 0, s = n, n = n.children[0]) : s ? (o++, n = s.children[o], c = !1) : n = null;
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
		if (i <= a) return o = md(e.slice(t, n + 1)), rd(o, this.toBBox), o;
		r || (r = Math.ceil(Math.log(i) / Math.log(a)), a = Math.ceil(i / a ** (r - 1))), o = md([]), o.leaf = !1, o.height = r;
		let s = Math.ceil(i / a), c = s * Math.ceil(Math.sqrt(a));
		hd(e, t, n, c, this.compareMinX);
		for (let i = t; i <= n; i += c) {
			let t = Math.min(i + c - 1, n);
			hd(e, i, t, s, this.compareMinY);
			for (let n = i; n <= t; n += s) {
				let i = Math.min(n + s - 1, t);
				o.children.push(this._build(e, n, i, r - 1));
			}
		}
		return rd(o, this.toBBox), o;
	}
	_chooseSubtree(e, t, n, r) {
		for (; r.push(t), !(t.leaf || r.length - 1 === n);) {
			let n = Infinity, r = Infinity, i;
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = cd(o), c = ud(e, o) - s;
				c < r ? (r = c, n = s < n ? s : n, i = o) : c === r && s < n && (n = s, i = o);
			}
			t = i || t.children[0];
		}
		return t;
	}
	_insert(e, t, n) {
		let r = n ? e : this.toBBox(e), i = [], a = this._chooseSubtree(r, this.data, t, i);
		for (a.children.push(e), ad(a, r); t >= 0 && i[t].children.length > this._maxEntries;) this._split(i, t), t--;
		this._adjustParentBBoxes(r, i, t);
	}
	_split(e, t) {
		let n = e[t], r = n.children.length, i = this._minEntries;
		this._chooseSplitAxis(n, i, r);
		let a = this._chooseSplitIndex(n, i, r), o = md(n.children.splice(a, n.children.length - a));
		o.height = n.height, o.leaf = n.leaf, rd(n, this.toBBox), rd(o, this.toBBox), t ? e[t - 1].children.push(o) : this._splitRoot(n, o);
	}
	_splitRoot(e, t) {
		this.data = md([e, t]), this.data.height = e.height + 1, this.data.leaf = !1, rd(this.data, this.toBBox);
	}
	_chooseSplitIndex(e, t, n) {
		let r, i = Infinity, a = Infinity;
		for (let o = t; o <= n - t; o++) {
			let t = id(e, 0, o, this.toBBox), s = id(e, o, n, this.toBBox), c = dd(t, s), l = cd(t) + cd(s);
			c < i ? (i = c, r = o, a = l < a ? l : a) : c === i && l < a && (a = l, r = o);
		}
		return r || n - t;
	}
	_chooseSplitAxis(e, t, n) {
		let r = e.leaf ? this.compareMinX : od, i = e.leaf ? this.compareMinY : sd;
		this._allDistMargin(e, t, n, r) < this._allDistMargin(e, t, n, i) && e.children.sort(r);
	}
	_allDistMargin(e, t, n, r) {
		e.children.sort(r);
		let i = this.toBBox, a = id(e, 0, t, i), o = id(e, n - t, n, i), s = ld(a) + ld(o);
		for (let r = t; r < n - t; r++) {
			let t = e.children[r];
			ad(a, e.leaf ? i(t) : t), s += ld(a);
		}
		for (let r = n - t - 1; r >= t; r--) {
			let t = e.children[r];
			ad(o, e.leaf ? i(t) : t), s += ld(o);
		}
		return s;
	}
	_adjustParentBBoxes(e, t, n) {
		for (let r = n; r >= 0; r--) ad(t[r], e);
	}
	_condense(e) {
		for (let t = e.length - 1, n; t >= 0; t--) e[t].children.length === 0 ? t > 0 ? (n = e[t - 1].children, n.splice(n.indexOf(e[t]), 1)) : this.clear() : rd(e[t], this.toBBox);
	}
};
function nd(e, t, n) {
	if (!n) return t.indexOf(e);
	for (let r = 0; r < t.length; r++) if (n(e, t[r])) return r;
	return -1;
}
function rd(e, t) {
	id(e, 0, e.children.length, t, e);
}
function id(e, t, n, r, i) {
	i ||= md(null), i.minX = Infinity, i.minY = Infinity, i.maxX = -Infinity, i.maxY = -Infinity;
	for (let a = t; a < n; a++) {
		let t = e.children[a];
		ad(i, e.leaf ? r(t) : t);
	}
	return i;
}
function ad(e, t) {
	return e.minX = Math.min(e.minX, t.minX), e.minY = Math.min(e.minY, t.minY), e.maxX = Math.max(e.maxX, t.maxX), e.maxY = Math.max(e.maxY, t.maxY), e;
}
function od(e, t) {
	return e.minX - t.minX;
}
function sd(e, t) {
	return e.minY - t.minY;
}
function cd(e) {
	return (e.maxX - e.minX) * (e.maxY - e.minY);
}
function ld(e) {
	return e.maxX - e.minX + (e.maxY - e.minY);
}
function ud(e, t) {
	return (Math.max(t.maxX, e.maxX) - Math.min(t.minX, e.minX)) * (Math.max(t.maxY, e.maxY) - Math.min(t.minY, e.minY));
}
function dd(e, t) {
	let n = Math.max(e.minX, t.minX), r = Math.max(e.minY, t.minY), i = Math.min(e.maxX, t.maxX), a = Math.min(e.maxY, t.maxY);
	return Math.max(0, i - n) * Math.max(0, a - r);
}
function fd(e, t) {
	return e.minX <= t.minX && e.minY <= t.minY && t.maxX <= e.maxX && t.maxY <= e.maxY;
}
function pd(e, t) {
	return t.minX <= e.maxX && t.minY <= e.maxY && t.maxX >= e.minX && t.maxY >= e.minY;
}
function md(e) {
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
function hd(e, t, n, r, i) {
	let a = [t, n];
	for (; a.length;) {
		if (n = a.pop(), t = a.pop(), n - t <= r) continue;
		let o = t + Math.ceil((n - t) / r / 2) * r;
		Qu(e, o, t, n, i), a.push(t, o, o, n);
	}
}
// node_modules/ol/color.js
var gd = [
	NaN,
	NaN,
	NaN,
	0
], _d;
function vd() {
	return _d ||= Sn(1, 1, void 0, {
		willReadFrequently: !0,
		desynchronized: !0
	}), _d;
}
var yd = /^rgba?\(\s*(\d+%?)\s+(\d+%?)\s+(\d+%?)(?:\s*\/\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, bd = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, xd = /^rgba?\(\s*(\d+%)\s*,\s*(\d+%)\s*,\s*(\d+%)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Sd = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function Cd(e, t) {
	return e.endsWith("%") ? Number(e.substring(0, e.length - 1)) / t : Number(e);
}
function wd(e) {
	throw Error("failed to parse \"" + e + "\" as color");
}
function Td(e) {
	if (e.toLowerCase().startsWith("rgb")) {
		let t = e.match(bd) || e.match(yd) || e.match(xd);
		if (t) {
			let e = t[4], n = 100 / 255;
			return [
				U(Cd(t[1], n) + .5 | 0, 0, 255),
				U(Cd(t[2], n) + .5 | 0, 0, 255),
				U(Cd(t[3], n) + .5 | 0, 0, 255),
				e === void 0 ? 1 : U(Cd(e, 100), 0, 1)
			];
		}
		wd(e);
	}
	if (e.startsWith("#")) {
		if (Sd.test(e)) {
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
		wd(e);
	}
	let t = vd();
	t.fillStyle = "#abcdef";
	let n = t.fillStyle;
	t.fillStyle = e, t.fillStyle === n && (t.fillStyle = "#fedcba", n = t.fillStyle, t.fillStyle = e, t.fillStyle === n && wd(e));
	let r = t.fillStyle;
	if (r.startsWith("#") || r.startsWith("rgba")) return Td(r);
	t.clearRect(0, 0, 1, 1), t.fillRect(0, 0, 1, 1);
	let i = Array.from(t.getImageData(0, 0, 1, 1).data);
	return i[3] = bn(i[3] / 255, 3), i;
}
function Ed(e) {
	return typeof e == "string" ? e : zd(e);
}
var Dd = 1024, Od = {}, kd = 0;
function Ad(e) {
	if (e.length === 4) return e;
	let t = e.slice();
	return t[3] = 1, t;
}
function jd(e) {
	return e > .0031308 ? e ** (1 / 2.4) * 269.025 - 14.025 : e * 3294.6;
}
function Md(e) {
	return e > .2068965 ? e ** 3 : (e - 4 / 29) * (108 / 841);
}
function Nd(e) {
	return e > 10.314724 ? ((e + 14.025) / 269.025) ** 2.4 : e / 3294.6;
}
function Pd(e) {
	return e > .0088564 ? e ** (1 / 3) : e / (108 / 841) + 4 / 29;
}
function Fd(e) {
	let t = Nd(e[0]), n = Nd(e[1]), r = Nd(e[2]), i = Pd(t * .222488403 + n * .716873169 + r * .06060791), a = 500 * (Pd(t * .452247074 + n * .399439023 + r * .148375274) - i), o = 200 * (i - Pd(t * .016863605 + n * .117638439 + r * .865350722)), s = 180 / Math.PI * Math.atan2(o, a);
	return [
		116 * i - 16,
		Math.sqrt(a * a + o * o),
		s < 0 ? s + 360 : s,
		e[3]
	];
}
function Id(e) {
	let t = (e[0] + 16) / 116, n = e[1], r = e[2] * Math.PI / 180, i = Md(t), a = Md(t + n / 500 * Math.cos(r)), o = Md(t - n / 200 * Math.sin(r)), s = jd(a * 3.021973625 - i * 1.617392459 - o * .404875592), c = jd(a * -.943766287 + i * 1.916279586 + o * .027607165), l = jd(a * .069407491 - i * .22898585 + o * 1.159737864);
	return [
		U(s + .5 | 0, 0, 255),
		U(c + .5 | 0, 0, 255),
		U(l + .5 | 0, 0, 255),
		e[3]
	];
}
function Ld(e) {
	if (e === "none") return gd;
	if (Od.hasOwnProperty(e)) return Od[e];
	if (kd >= Dd) {
		let e = 0;
		for (let t in Od) e++ & 3 || (delete Od[t], --kd);
	}
	let t = Td(e);
	t.length !== 4 && wd(e);
	for (let n of t) isNaN(n) && wd(e);
	return Od[e] = t, ++kd, t;
}
function Rd(e) {
	return Array.isArray(e) ? e : Ld(e);
}
function zd(e) {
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
var Bd = 0, Vd = 1 << Bd++, J = 1 << Bd++, Hd = 1 << Bd++, Ud = 1 << Bd++, Wd = 1 << Bd++, Gd = 1 << Bd++, Kd = 2 ** Bd - 1, qd = {
	[Vd]: "boolean",
	[J]: "number",
	[Hd]: "string",
	[Ud]: "color",
	[Wd]: "number[]",
	[Gd]: "size"
}, Jd = Object.keys(qd).map(Number).sort(Vt);
function Yd(e) {
	return e in qd;
}
function Xd(e) {
	let t = [];
	for (let n of Jd) Zd(e, n) && t.push(qd[n]);
	return t.length === 0 ? "untyped" : t.length < 3 ? t.join(" or ") : t.slice(0, -1).join(", ") + ", or " + t[t.length - 1];
}
function Zd(e, t) {
	return (e & t) === t;
}
function Qd(e, t) {
	return !!(e & t);
}
function $d(e, t) {
	return e === t;
}
function ef(e) {
	return e instanceof Error ? e.message : String(e);
}
var tf = class {
	constructor(e, t) {
		if (!Yd(e)) throw Error(`literal expressions must have a specific type, got ${Xd(e)}`);
		this.type = e, this.value = t;
	}
}, nf = class {
	constructor(e, t, ...n) {
		this.type = e, this.operator = t, this.args = n;
	}
};
function rf(e) {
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
function af(e, t, n) {
	switch (typeof e) {
		case "boolean":
			if ($d(t, Hd)) return new tf(Hd, e ? "true" : "false");
			if (!Zd(t, Vd)) throw Error(`got a boolean, but expected ${Xd(t)}`);
			return new tf(Vd, e);
		case "number":
			if ($d(t, Gd)) return new tf(Gd, rn(e));
			if ($d(t, Vd)) return new tf(Vd, !!e);
			if ($d(t, Hd)) return new tf(Hd, e.toString());
			if (!Zd(t, J)) throw Error(`got a number, but expected ${Xd(t)}`);
			return new tf(J, e);
		case "string":
			if ($d(t, Ud)) return new tf(Ud, Ld(e));
			if ($d(t, Vd)) return new tf(Vd, !!e);
			if (!Zd(t, Hd)) throw Error(`got a string, but expected ${Xd(t)}`);
			return new tf(Hd, e);
	}
	if (!Array.isArray(e)) throw Error("expression must be an array or a primitive value");
	if (e.length === 0) throw Error("empty expression");
	if (typeof e[0] == "string") return wf(e, t, n);
	for (let t of e) if (typeof t != "number") throw Error("expected an array of numbers");
	if ($d(t, Gd)) {
		if (e.length !== 2) throw Error(`expected an array of two values for a size, got ${e.length}`);
		return new tf(Gd, e);
	}
	if ($d(t, Ud)) {
		if (e.length === 3) return new tf(Ud, [...e, 1]);
		if (e.length === 4) return new tf(Ud, e);
		throw Error(`expected an array of 3 or 4 values for a color, got ${e.length}`);
	}
	if (!Zd(t, Wd)) throw Error(`got an array of numbers, but expected ${Xd(t)}`);
	return new tf(Wd, e);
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
}, of = {
	[Y.Get]: Q(X(1, Infinity), sf),
	[Y.Var]: cf(),
	[Y.Has]: Q(X(1, Infinity), sf),
	[Y.Id]: Q(lf, pf),
	[Y.Concat]: Q(X(2, Infinity), Z(Hd)),
	[Y.GeometryType]: Q(uf, pf),
	[Y.LineMetric]: Q(df, pf),
	[Y.Resolution]: Q(ff, pf),
	[Y.Zoom]: Q(ff, pf),
	[Y.Time]: Q(ff, pf),
	[Y.Any]: Q(X(2, Infinity), Z(Vd)),
	[Y.All]: Q(X(2, Infinity), Z(Vd)),
	[Y.Not]: Q(X(1, 1), Z(Vd)),
	[Y.Equal]: Q(X(2, 2), hf()),
	[Y.NotEqual]: Q(X(2, 2), hf()),
	[Y.GreaterThan]: Q(X(2, 2), Z(J)),
	[Y.GreaterThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.LessThan]: Q(X(2, 2), Z(J)),
	[Y.LessThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.Multiply]: Q(X(2, Infinity), mf),
	[Y.Coalesce]: Q(X(2, Infinity), mf),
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
	[Y.Match]: Q(X(4, Infinity), _f, vf),
	[Y.Between]: Q(X(3, 3), Z(J)),
	[Y.Interpolate]: Q(X(6, Infinity), _f, bf),
	[Y.InterpolateHcl]: Q(X(6, Infinity), _f, yf, bf),
	[Y.Case]: Q(X(3, Infinity), gf, xf),
	[Y.In]: Q(X(2, 2), Sf),
	[Y.Number]: Q(X(1, Infinity), Z(Kd)),
	[Y.String]: Q(X(1, Infinity), Z(Kd)),
	[Y.Array]: Q(X(1, Infinity), Z(J)),
	[Y.Color]: Q(X(1, 4), Z(J)),
	[Y.Band]: Q(X(1, 3), Z(J)),
	[Y.Palette]: Q(X(2, 2), Cf),
	[Y.ToString]: Q(X(1, 1), Z(Vd | J | Hd | Ud))
};
function sf(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = e[a + 1];
		switch (typeof r) {
			case "number":
				i[a] = new tf(J, r);
				break;
			case "string":
				i[a] = new tf(Hd, r);
				break;
			default: throw Error(`expected a string key or numeric array index for a get operation, got ${r}`);
		}
		a === 0 && n.properties.set(String(r), t);
	}
	return i;
}
function cf() {
	return function(e, t, n) {
		let r = e[1];
		if (typeof r != "string") throw Error("expected a string argument for var operation");
		let i = t, a = n.inputVariables?.[r];
		if (a !== void 0) {
			let e = af(a, Kd, n);
			if (!(e instanceof tf)) throw Error(`style variables should only be literal values (no expressions!), variable name: ${r}`);
			let o = e.type;
			if (typeof a == "string" && Qd(i, Ud) && !Qd(i, Hd) ? o = Ud : Array.isArray(a) && a.length === 2 && Qd(i, Gd) && !Qd(i, Wd) && (o = Gd), i &= o, i === 0) throw Error(`the type expected from the var operator (${Xd(t)}) did not have any overlap with the type of the corresponding style variables (${Xd(o)}), variable name: ${r}`);
		}
		if (n.variables.has(r)) {
			let e = n.variables.get(r);
			if (i &= e, i === 0) throw Error(`a new type expected from the var operator (${Xd(t)}) did not have any overlap with the previous type expected for it (${Xd(e)}), variable name: ${r}`);
		}
		return n.variables.set(r, i), new nf(i, "var", new tf(Hd, r));
	};
}
function lf(e, t, n) {
	n.featureId = !0;
}
function uf(e, t, n) {
	n.geometryType = !0;
}
function df(e, t, n) {
	n.mCoordinate = !0;
}
function ff(e, t, n) {
	n.mapState = !0;
}
function pf(e, t, n) {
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
function mf(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = af(e[a + 1], t, n);
		i[a] = r;
	}
	return i;
}
function Z(e) {
	return function(t, n, r) {
		let i = t.length - 1, a = Array(i);
		for (let n = 0; n < i; ++n) {
			let i = af(t[n + 1], e, r);
			a[n] = i;
		}
		return a;
	};
}
function hf() {
	return function(e, t, n) {
		let r = e[0], i = e.length - 1, a = Array(i), o = Kd;
		for (let t = 0; t < i; ++t) {
			let r = af(e[t + 1], o, n);
			o &= r.type;
		}
		if (o === 0) throw Error(`no common type was found among the arguments of ${r}`);
		for (let t = 0; t < i; ++t) {
			let r = af(e[t + 1], o, n);
			a[t] = r;
		}
		return a;
	};
}
function gf(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 0) throw Error(`expected an odd number of arguments for ${r}, got ${i} instead`);
}
function _f(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 1) throw Error(`expected an even number of arguments for operation ${r}, got ${i} instead`);
}
function vf(e, t, n) {
	let r = e.length - 1, i = af(e[e.length - 1], t, n), a = Hd | J | Vd, o = Array(r - 2);
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = af(e[t + 2], a, n);
			a &= r.type;
		} catch (e) {
			let n = ef(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		if (a === 0) throw Error("no common type was found among the arguments of match expression");
	}
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = af(e[t + 2], a, n);
			o[t] = r;
		} catch (e) {
			let n = ef(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		try {
			let r = af(e[t + 3], i.type, n);
			o[t + 1] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 2} of match expression: ${ef(e)}`);
		}
	}
	return [
		af(e[1], a, n),
		...o,
		i
	];
}
function yf(e, t, n) {
	if (!Zd(t, Ud)) throw Error(`the ${e[0]} operator can only return a color, got ${Xd(t)}`);
}
function bf(e, t, n) {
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
	let a = new tf(J, i), o;
	try {
		o = af(e[2], J, n);
	} catch (e) {
		throw Error(`failed to parse argument 1 in interpolate expression: ${ef(e)}`);
	}
	let s = Array(e.length - 3);
	for (let r = 0; r < s.length; r += 2) {
		try {
			let t = af(e[r + 3], J, n);
			s[r] = t;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 2} for interpolate expression: ${ef(e)}`);
		}
		try {
			let i = af(e[r + 4], t, n);
			s[r + 1] = i;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 3} for interpolate expression: ${ef(e)}`);
		}
	}
	return [
		a,
		o,
		...s
	];
}
function xf(e, t, n) {
	let r = af(e[e.length - 1], t, n), i = Array(e.length - 1);
	for (let t = 0; t < i.length - 1; t += 2) {
		try {
			let r = af(e[t + 1], Vd, n);
			i[t] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t} of case expression: ${ef(e)}`);
		}
		try {
			let a = af(e[t + 2], r.type, n);
			i[t + 1] = a;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 1} of case expression: ${ef(e)}`);
		}
	}
	return i[i.length - 1] = r, i;
}
function Sf(e, t, n) {
	let r = e[2];
	if (!Array.isArray(r)) throw Error("the second argument for the \"in\" operator must be an array");
	let i;
	if (r[0] === "literal") {
		if (r = r[1], !Array.isArray(r)) throw Error("failed to parse \"in\" expression: the literal operator must be followed by an array");
	} else if (typeof r[0] == "string") throw Error("for the \"in\" operator, a string array should be wrapped in a \"literal\" operator to disambiguate from expressions");
	i = typeof r[0] == "string" ? Hd : J;
	let a = Array(r.length);
	for (let e = 0; e < a.length; e++) try {
		let t = af(r[e], i, n);
		a[e] = t;
	} catch (t) {
		throw Error(`failed to parse haystack item ${e} for "in" expression: ${ef(t)}`);
	}
	return [af(e[1], i, n), ...a];
}
function Cf(e, t, n) {
	let r;
	try {
		r = af(e[1], J, n);
	} catch (e) {
		throw Error(`failed to parse first argument in palette expression: ${ef(e)}`);
	}
	let i = e[2];
	if (!Array.isArray(i)) throw Error("the second argument of palette must be an array");
	let a = Array(i.length);
	for (let e = 0; e < a.length; e++) {
		let t;
		try {
			t = af(i[e], Ud, n);
		} catch (t) {
			throw Error(`failed to parse color at index ${e} in palette expression: ${ef(t)}`);
		}
		if (!(t instanceof tf)) throw Error(`the palette color at index ${e} must be a literal value`);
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
		return new nf(n, i, ...a);
	};
}
function wf(e, t, n) {
	let r = e[0], i = of[r];
	if (!i) throw Error(`unknown operator: ${r}`);
	return i(e, t, n);
}
function Tf(e) {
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
		case "GeometryCollection": return Tf(e.getGeometries()[0]);
		default: return "";
	}
}
// node_modules/ol/expr/cpu.js
function Ef() {
	return {
		variables: {},
		properties: {},
		resolution: NaN,
		featureId: null,
		geometryType: ""
	};
}
function Df(e, t, n) {
	return Of(af(e, t, n), n);
}
function Of(e, t) {
	if (e instanceof tf) {
		if (e.type === Ud && typeof e.value == "string") {
			let t = Ld(e.value);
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
		case Y.Coalesce: return jf(e, t);
		case Y.Get:
		case Y.Var:
		case Y.Has: return Mf(e, t);
		case Y.Id: return (e) => e.featureId ?? "";
		case Y.GeometryType: return (e) => e.geometryType;
		case Y.Concat: {
			let n = e.args.map((e) => Of(e, t));
			return (e) => "".concat(...n.map((t) => (t(e) ?? "").toString()));
		}
		case Y.Resolution: return (e) => e.resolution;
		case Y.Any:
		case Y.All:
		case Y.Between:
		case Y.In:
		case Y.Not: return Pf(e, t);
		case Y.Equal:
		case Y.NotEqual:
		case Y.LessThan:
		case Y.LessThanOrEqualTo:
		case Y.GreaterThan:
		case Y.GreaterThanOrEqualTo: return Nf(e, t);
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
		case Y.Sqrt: return Ff(e, t);
		case Y.Case: return If(e, t);
		case Y.Match: return Lf(e, t);
		case Y.Interpolate:
		case Y.InterpolateHcl: return Rf(e, t);
		case Y.ToString: return zf(e, t);
		case Y.Array: return kf(e, t);
		case Y.Color: return Af(e, t);
		default: throw Error(`Unsupported operator ${n}`);
	}
}
function kf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = Of(e.args[i], t);
	if (e.type === Ud && (n === 3 || n === 4)) {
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
function Af(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = Of(e.args[i], t);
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
function jf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = Of(e.args[n], t);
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
function Mf(e, t) {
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
function Nf(e, t) {
	let n = e.operator, r = Of(e.args[0], t), i = Of(e.args[1], t);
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
function Pf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = Of(e.args[n], t);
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
function Ff(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = Of(e.args[n], t);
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
function If(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = Of(e.args[i], t);
	return (e) => {
		for (let t = 0; t < n - 1; t += 2) if (r[t](e)) return r[t + 1](e);
		return r[n - 1](e);
	};
}
function Lf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = Of(e.args[i], t);
	return (e) => {
		let t = r[0](e);
		for (let i = 1; i < n - 1; i += 2) if (t === r[i](e)) return r[i + 1](e);
		return r[n - 1](e);
	};
}
function Rf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = Of(e.args[i], t);
	let i = e.operator === Y.InterpolateHcl ? Hf : Vf;
	return (e) => {
		let t = r[0](e), a = r[1](e), o, s;
		for (let c = 2; c < n; c += 2) {
			let n = r[c](e), l = r[c + 1](e), u = Array.isArray(l);
			if (u && (l = Ad(l)), n >= a) return c === 2 ? l : u ? i(t, a, o, s, n, l) : Bf(t, a, o, s, n, l);
			o = n, s = l;
		}
		return s;
	};
}
function zf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = Of(e.args[n], t);
	switch (n) {
		case Y.ToString: return (t) => {
			let n = i[0](t);
			return e.args[0].type === Ud ? zd(n) : n.toString();
		};
		default: throw Error(`Unsupported convert operator ${n}`);
	}
}
function Bf(e, t, n, r, i, a) {
	let o = i - n;
	if (o === 0) return r;
	let s = t - n;
	return r + (e === 1 ? s / o : (e ** +s - 1) / (e ** +o - 1)) * (a - r);
}
function Vf(e, t, n, r, i, a) {
	return i - n === 0 ? r : [
		Bf(e, t, n, r[0], i, a[0]),
		Bf(e, t, n, r[1], i, a[1]),
		Bf(e, t, n, r[2], i, a[2]),
		Bf(e, t, n, r[3], i, a[3])
	];
}
function Hf(e, t, n, r, i, a) {
	if (i - n === 0) return r;
	let o = Fd(r), s = Fd(a), c = s[2] - o[2];
	return c > 180 ? c -= 360 : c < -180 && (c += 360), Id([
		Bf(e, t, n, o[0], i, s[0]),
		Bf(e, t, n, o[1], i, s[1]),
		o[2] + Bf(e, t, n, 0, i, c),
		Bf(e, t, n, r[3], i, a[3])
	]);
}
// node_modules/ol/ImageState.js
var $ = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
}, Uf = class {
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
		let n = Wf(e, t);
		return n in this.cache_ ? this.cache_[n] : null;
	}
	getPattern(e, t) {
		let n = Wf(e, t);
		return n in this.patternCache_ ? this.patternCache_[n] : null;
	}
	set(e, t, n, r) {
		let i = Wf(e, t), a = i in this.cache_;
		if (n && (this.cache_[i] = n), r && n) {
			if (n.getImageState() === $.IDLE && n.load(), n.getImageState() === $.LOADING) n.ready().then(() => {
				let e = sn().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			});
			else {
				let e = sn().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			}
		}
		a || ++this.cacheSize_;
	}
	setSize(e) {
		this.maxCacheSize_ = e, this.expire();
	}
};
function Wf(e, t) {
	let n = t ? Rd(t) : "null";
	return e + ":" + n;
}
var Gf = new Uf(), Kf = null, qf = class extends Yt {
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
			Kf ||= Sn(1, 1, void 0, { willReadFrequently: !0 }), Kf.drawImage(e, 0, 0);
			try {
				Kf.getImageData(0, 0, 1, 1), this.tainted_ = !1;
			} catch {
				Kf = null, this.tainted_ = !0;
			}
		}
		return this.tainted_ === !0;
	}
	dispatchChangeEvent_() {
		this.dispatchEvent(V.CHANGE);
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
				let t = e[0], n = e[1], r = Sn(t, n);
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
			this.image_ instanceof HTMLImageElement && kn(this.image_, this.src_).then((e) => {
				this.image_ = e, this.handleImageLoad_();
			}).catch(this.handleImageError_.bind(this));
		}
	}
	replaceColor_(e) {
		if (!this.color_ || this.canvas_[e] || this.imageState_ !== $.LOADED) return;
		let t = this.image_;
		if (!t) return;
		let n = Sn(Math.ceil(t.width * e), Math.ceil(t.height * e)), r = n.canvas;
		n.scale(e, e), n.drawImage(t, 0, 0), n.globalCompositeOperation = "multiply", n.fillStyle = Ed(this.color_), n.fillRect(0, 0, r.width / e, r.height / e), n.globalCompositeOperation = "destination-in", n.drawImage(t, 0, 0), this.canvas_[e] = r;
	}
	ready() {
		return this.ready_ ||= new Promise((e) => {
			if (this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) e();
			else {
				let t = () => {
					(this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) && (this.removeEventListener(V.CHANGE, t), e());
				};
				this.addEventListener(V.CHANGE, t);
			}
		}), this.ready_;
	}
};
function Jf(e, t, n, r, i, a) {
	let o = t === void 0 ? void 0 : Gf.get(t, i);
	return o || (o = new qf(e, e && "src" in e ? e.src || void 0 : t, n, r, i), t !== void 0 && Gf.set(t, i, o, a)), a && o && t !== void 0 && !Gf.getPattern(t, i) && Gf.set(t, i, o, a), o;
}
// node_modules/ol/colorlike.js
function Yf(e) {
	return e ? Array.isArray(e) ? zd(e) : typeof e == "object" && "src" in e ? Xf(e) : e : null;
}
function Xf(e) {
	if (!e.offset || !e.size) return Gf.getPattern(e.src, e.color ?? null);
	let t = e.src + ":" + e.offset, n = Gf.getPattern(t, e.color ?? null);
	if (n) return n;
	let r = Gf.get(e.src, null);
	if (!r || r.getImageState() !== $.LOADED) return null;
	let i = Sn(e.size[0], e.size[1]);
	return i.drawImage(r.getImage(1), e.offset[0], e.offset[1], e.size[0], e.size[1], 0, 0, e.size[0], e.size[1]), Jf(i.canvas, t, {}, $.LOADED, e.color ?? null, !0), Gf.getPattern(t, e.color ?? null);
}
// node_modules/ol/render/canvas.js
var Zf = "10px sans-serif", Qf = "#000", $f = "round", ep = [], tp = "round", np = "#000", rp = "center", ip = "middle", ap = [
	0,
	0,
	0,
	0
], op = new Dt(), sp = null, cp, lp = {}, up = /* @__PURE__ */ new Set([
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
function dp(e, t, n) {
	return `${e} ${t} 16px "${n}"`;
}
var fp = (function() {
	let e, t;
	async function n(e) {
		await t.ready;
		let n = nu(e);
		if (!n) return !1;
		let r = n.families[0].toLowerCase(), i = n.weight, a = [];
		return t.forEach((e) => {
			let t = e.family.replace(/^['"]|['"]$/g, "").toLowerCase(), o = tu[e.weight] || e.weight;
			t === r && e.style === n.style && o == i && a.push(e);
		}), a.length !== 0 && (await Promise.all(a.map((e) => e.load().then(() => !0, () => !1)))).some((e) => e);
	}
	async function r() {
		await t.ready;
		let i = !0, a = op.getProperties(), o = Object.keys(a).filter((e) => a[e] < 100);
		for (let e = o.length - 1; e >= 0; --e) {
			let t = o[e], r = a[t];
			r < 100 && (await n(t) ? ($t(lp), op.set(t, 100)) : (r += 10, op.set(t, r, !0), r < 100 && (i = !1)));
		}
		e = void 0, i || (e = setTimeout(r, 100));
	}
	return async function(n) {
		t ||= qt ? self.fonts : document.fonts;
		let i = nu(n);
		if (!i) return;
		let a = i.families, o = !1;
		for (let e of a) {
			if (up.has(e)) continue;
			let t = dp(i.style, i.weight, e);
			op.get(t) === void 0 && (op.set(t, 0, !0), o = !0);
		}
		o && (clearTimeout(e), e = setTimeout(r, 100));
	};
})(), pp = (function() {
	let e;
	return function(t) {
		let n = lp[t];
		if (n == null) {
			if (qt) {
				let e = nu(t), r = mp(t, "Žg");
				n = (!e || isNaN(Number(e.lineHeight)) ? 1.2 : Number(e.lineHeight)) * (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent);
			} else e || (e = document.createElement("div"), e.innerHTML = "M", e.style.minHeight = "0", e.style.maxHeight = "none", e.style.height = "auto", e.style.padding = "0", e.style.border = "none", e.style.position = "absolute", e.style.display = "block", e.style.left = "-99999px"), e.style.font = t, document.body.appendChild(e), n = e.offsetHeight, document.body.removeChild(e);
			lp[t] = n;
		}
		return n;
	};
})();
function mp(e, t) {
	return sp ||= Sn(1, 1), e != cp && (sp.font = e, cp = sp.font), sp.measureText(t);
}
function hp(e, t) {
	return mp(e, t).width;
}
function gp(e, t, n) {
	if (t in n) return n[t];
	let r = t.split("\n").reduce((t, n) => Math.max(t, hp(e, n)), 0);
	return n[t] = r, r;
}
function _p(e, t) {
	let n = [], r = [], i = [], a = 0, o = 0, s = 0, c = 0;
	for (let l = 0, u = t.length; l <= u; l += 2) {
		let d = t[l];
		if (d === "\n" || l === u) {
			a = Math.max(a, o), i.push(o), o = 0, s += c, c = 0;
			continue;
		}
		let f = t[l + 1] || e.font, p = hp(f, d);
		n.push(p), o += p;
		let m = pp(f);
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
function vp(e, t, n, r, i, a, o, s, c, l, u) {
	e.save(), n !== 1 && (e.globalAlpha === void 0 ? e.globalAlpha = function(e) {
		return e.globalAlpha *= n;
	} : e.globalAlpha *= n), t && e.transform.apply(e, t), r.contextInstructions ? (e.translate(c, l), e.scale(u[0], u[1]), yp(r, e)) : u[0] < 0 || u[1] < 0 ? (e.translate(c, l), e.scale(u[0], u[1]), e.drawImage(r, i, a, o, s, 0, 0, o, s)) : e.drawImage(r, i, a, o, s, c, l, o * u[0], s * u[1]), e.restore();
}
function yp(e, t) {
	let n = t, r = e.contextInstructions;
	for (let e = 0, t = r.length; e < t; e += 2) if (Array.isArray(r[e + 1])) n[r[e]].apply(n, r[e + 1]);
	else {
		let t = r[e];
		n[t] = r[e + 1];
	}
}
// node_modules/ol/style/Image.js
var bp = class e {
	constructor(e) {
		this.opacity_ = e.opacity, this.rotateWithView_ = e.rotateWithView, this.rotation_ = e.rotation, this.scale_ = e.scale, this.scaleArray_ = rn(e.scale), this.displacement_ = e.displacement, this.declutterMode_ = e.declutterMode;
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
		return G();
	}
	getImage(e) {
		return G();
	}
	getHitDetectionImage() {
		return G();
	}
	getPixelRatio(e) {
		return 1;
	}
	getImageState() {
		return G();
	}
	getImageSize() {
		return G();
	}
	getOrigin() {
		return G();
	}
	getSize() {
		return G();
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
		this.scale_ = e, this.scaleArray_ = rn(e);
	}
	listenImageChange(e) {
		G();
	}
	load() {
		G();
	}
	unlistenImageChange(e) {
		G();
	}
	ready() {
		return Promise.resolve();
	}
}, xp = class e extends bp {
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
		let t = this.fill_?.getKey(), n = `${e},${this.angle_},${this.radius},${this.radius2_},${this.points_},${t}` + Object.values(this.renderOptions_).join(","), r = Gf.get(n, null)?.getImage(1);
		if (!r) {
			let t = this.renderOptions_, i = Math.ceil(t.size * e), a = Sn(i, i);
			this.draw_(t, a, e), r = a.canvas;
			let o = new qf(r, void 0, {}, $.LOADED, null);
			Gf.set(n, null, o), createImageBitmap(r).then((e) => {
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
		let e = $f, t = tp, n = 0, r = null, i = 0, a, o = 0;
		this.stroke_ && (a = Yf(this.stroke_.getColor() ?? "#000"), o = this.stroke_.getWidth() ?? 1, r = this.stroke_.getLineDash(), i = this.stroke_.getLineDashOffset() ?? 0, t = this.stroke_.getLineJoin() ?? "round", e = this.stroke_.getLineCap() ?? "round", n = this.stroke_.getMiterLimit() ?? 10);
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
			e === null && (e = Qf), t.fillStyle = Yf(e), t.fill();
		}
		e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineCap = e.lineCap, t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	createHitDetectionCanvas_(e) {
		let t;
		if (this.fill_) {
			let n = this.fill_.getColor(), r = 0;
			typeof n == "string" && (n = Rd(n)), n === null ? r = 1 : Array.isArray(n) && (r = n.length === 4 ? n[3] : 1), r === 0 && (t = Sn(e.size, e.size), this.drawHitDetectionCanvas_(e, t));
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
		t.translate(e.size / 2, e.size / 2), this.createPath_(t), t.fillStyle = Qf, t.fill(), e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	ready() {
		return this.fill_ ? this.fill_.ready() : Promise.resolve();
	}
}, Sp = class e extends xp {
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
}, Cp = class e {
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
			let t = Jf(null, e.src, { crossOrigin: "anonymous" }, void 0, e.offset ? null : e.color ? e.color : null, !(e.offset && e.size));
			t.ready().then(() => {
				this.patternImage_ = null;
			}), t.getImageState() === $.IDLE && t.load(), t.getImageState() === $.LOADING && (this.patternImage_ = t);
		}
		this.color_ = e;
	}
	getKey() {
		let e = this.getColor();
		return e ? e instanceof CanvasPattern || e instanceof CanvasGradient ? Un(e) : typeof e == "object" && "src" in e ? e.src + ":" + e.offset : Rd(e).toString() : "";
	}
	loading() {
		return !!this.patternImage_;
	}
	ready() {
		return this.patternImage_ ? this.patternImage_.ready() : Promise.resolve();
	}
};
// node_modules/ol/style/Icon.js
function wp(e, t, n, r) {
	return n !== void 0 && r !== void 0 ? [n / e, r / t] : n === void 0 ? r === void 0 ? 1 : r / t : n / e;
}
var Tp = class e extends bp {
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
		dn(!(o !== void 0 && a), "`image` and `src` cannot be provided at the same time"), (o === void 0 || o.length === 0) && a && (o = a.src || Un(a)), dn(o !== void 0 && o.length > 0, "A defined and non-empty `src` or `image` must be provided"), dn(e.width === void 0 && e.height === void 0 || e.scale === void 0, "`width` or `height` cannot be provided together with `scale`");
		let s;
		if (e.src === void 0 ? a !== void 0 && (s = "complete" in a ? a.complete ? a.src ? $.LOADED : $.IDLE : $.LOADING : $.LOADED) : s = $.IDLE, this.color_ = e.color === void 0 ? null : Rd(e.color), this.iconImage_ = Jf(a, o, {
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
						n && this.setScale(wp(n[0], n[1], e.width, e.height));
					};
					this.listenImageChange(t);
					return;
				}
			}
			t !== void 0 && this.setScale(wp(t, n, e.width, e.height));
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
		let t = e ? Rd(e) : null;
		if (this.color_ === t || this.color_ && t && this.color_.length === t.length && this.color_.every((e, n) => e === t[n])) return;
		this.color_ = t;
		let n = this.getSrc(), r = n === void 0 ? this.getHitDetectionImage() : null, i = n === void 0 ? this.iconImage_.getImageState() : $.IDLE;
		this.iconImage_ = Jf(r, n, {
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
		this.iconImage_ = Jf(null, e, {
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
		this.iconImage_.addEventListener(V.CHANGE, e);
	}
	load() {
		this.iconImage_.load();
	}
	unlistenImageChange(e) {
		this.iconImage_.removeEventListener(V.CHANGE, e);
	}
	ready() {
		return this.iconImage_.ready();
	}
}, Ep = class e {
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
}, Dp = class e {
	constructor(e) {
		e ||= {}, this.geometry_ = null, this.geometryFunction_ = jp, e.geometry !== void 0 && this.setGeometry(e.geometry), this.fill_ = e.fill === void 0 ? null : e.fill, this.image_ = e.image === void 0 ? null : e.image, this.renderer_ = e.renderer === void 0 ? null : e.renderer, this.hitDetectionRenderer_ = e.hitDetectionRenderer === void 0 ? null : e.hitDetectionRenderer, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.text_ = e.text === void 0 ? null : e.text, this.zIndex_ = e.zIndex;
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
		}) : this.geometryFunction_ = jp, this.geometry_ = e;
	}
	setZIndex(e) {
		this.zIndex_ = e;
	}
};
function Op(e) {
	let t;
	if (typeof e == "function") t = e;
	else {
		let n;
		Array.isArray(e) ? n = e : (dn(typeof e.getZIndex == "function", "Expected an `Style` or an array of `Style`"), n = [e]), t = function() {
			return n;
		};
	}
	return t;
}
var kp = null;
function Ap(e, t) {
	if (!kp) {
		let e = new Cp({ color: "rgba(255,255,255,0.4)" }), t = new Ep({
			color: "#3399CC",
			width: 1.25
		});
		kp = [new Dp({
			image: new Sp({
				fill: e,
				stroke: t,
				radius: 5
			}),
			fill: e,
			stroke: t
		})];
	}
	return kp;
}
function jp(e) {
	return e.getGeometry();
}
// node_modules/ol/style/Text.js
var Mp = "#333", Np = class e {
	constructor(e) {
		e ||= {}, this.font_ = e.font, this.rotation_ = e.rotation, this.rotateWithView_ = e.rotateWithView, this.keepUpright_ = e.keepUpright, this.scale_ = e.scale, this.scaleArray_ = rn(e.scale === void 0 ? 1 : e.scale), this.text_ = e.text, this.textAlign_ = e.textAlign, this.justify_ = e.justify, this.repeat_ = e.repeat, this.textBaseline_ = e.textBaseline, this.fill_ = e.fill === void 0 ? new Cp({ color: Mp }) : e.fill, this.maxAngle_ = e.maxAngle === void 0 ? Math.PI / 4 : e.maxAngle, this.placement_ = e.placement === void 0 ? "point" : e.placement, this.overflow_ = !!e.overflow, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.offsetX_ = e.offsetX === void 0 ? 0 : e.offsetX, this.offsetY_ = e.offsetY === void 0 ? 0 : e.offsetY, this.backgroundFill_ = e.backgroundFill ? e.backgroundFill : null, this.backgroundStroke_ = e.backgroundStroke ? e.backgroundStroke : null, this.padding_ = e.padding === void 0 ? null : e.padding, this.declutterMode_ = e.declutterMode;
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
			fill: this.getFill() instanceof Cp ? this.getFill().clone() : this.getFill(),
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
		this.scale_ = e, this.scaleArray_ = rn(e === void 0 ? 1 : e);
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
function Pp(e) {
	return !0;
}
function Fp(e, t) {
	t ??= rf();
	let n = Rp(e, t), r = Ef();
	return function(e, i) {
		if (r.properties = e.getPropertiesInternal() ?? {}, r.resolution = i, t.featureId) {
			let t = e.getId();
			t === void 0 ? r.featureId = null : r.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (r.geometryType = Tf(t));
		}
		return n(r);
	};
}
function Ip(e, t) {
	t ??= rf();
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = zp(e[i], t);
	let i = Ef(), a = Array(n);
	return function(e, o) {
		if (i.properties = e.getPropertiesInternal() ?? {}, i.resolution = o, t.featureId) {
			let t = e.getId();
			t === void 0 ? i.featureId = null : i.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (i.geometryType = Tf(t));
		}
		let s = 0;
		for (let e = 0; e < n; ++e) {
			let t = r[e](i);
			t && (a[s] = t, s += 1);
		}
		return a.length = s, a;
	};
}
function Lp(e, t) {
	if (t ??= rf(), !Array.isArray(e)) return Ip([e], t);
	let n = e.length;
	if ("style" in e[0]) {
		let r = Array(n);
		for (let t = 0; t < n; ++t) {
			let n = e[t];
			if (!("style" in n)) throw Error("Expected a list of rules with a style property");
			r[t] = n;
		}
		return Fp(r, t);
	}
	return Ip(e, t);
}
function Rp(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) {
		let n = e[i], a = "filter" in n && n.filter !== void 0 ? Df(n.filter, Vd, t) : Pp, o;
		if (Array.isArray(n.style)) {
			let e = n.style.length;
			o = Array(e);
			for (let r = 0; r < e; ++r) o[r] = zp(n.style[r], t);
		} else o = [zp(n.style, t)];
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
function zp(e, t) {
	let n = Bp(e, "", t), r = Vp(e, "", t), i = Hp(e, t), a = Up(e, t), o = Jp(e, "z-index", t);
	if (!n && !r && !i && !a && !Nt(e)) throw Error("No fill, stroke, point, or text symbolizer properties in style: " + JSON.stringify(e));
	let s = new Dp();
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
function Bp(e, t, n) {
	let r;
	if (t + "fill-pattern-src" in e) r = Xp(e, t + "fill-", n);
	else {
		if (qp(e, t + "fill-color") === "none") return (e) => null;
		r = Qp(e, t + "fill-color", n);
	}
	if (!r) return null;
	let i = new Cp();
	return function(e) {
		let t = r(e);
		return t === gd ? null : (i.setColor(t), i);
	};
}
function Vp(e, t, n) {
	let r = Jp(e, t + "stroke-width", n), i = Qp(e, t + "stroke-color", n);
	if (!r && !i) return null;
	let a = Yp(e, t + "stroke-line-cap", n), o = Yp(e, t + "stroke-line-join", n), s = $p(e, t + "stroke-line-dash", n), c = Jp(e, t + "stroke-line-dash-offset", n), l = Jp(e, t + "stroke-miter-limit", n), u = Jp(e, t + "stroke-offset", n), d = new Ep();
	return function(e) {
		if (i) {
			let t = i(e);
			if (t === gd) return null;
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
function Hp(e, t) {
	let n = "text-", r = Yp(e, "text-value", t);
	if (!r) return null;
	let i = Bp(e, n, t), a = Bp(e, "text-background-", t), o = Vp(e, n, t), s = Vp(e, "text-background-", t), c = Yp(e, "text-font", t), l = Jp(e, "text-max-angle", t), u = Jp(e, "text-offset-x", t), d = Jp(e, "text-offset-y", t), f = Zp(e, "text-overflow", t), p = Yp(e, "text-placement", t), m = Jp(e, "text-repeat", t), h = nm(e, "text-scale", t), g = Zp(e, "text-rotate-with-view", t), _ = Jp(e, "text-rotation", t), v = Yp(e, "text-align", t), y = Yp(e, "text-justify", t), b = Yp(e, "text-baseline", t), x = Zp(e, "text-keep-upright", t), S = $p(e, "text-padding", t), C = new Np({ declutterMode: lm(e, "text-declutter-mode") });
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
function Up(e, t) {
	return "icon-src" in e ? Wp(e, t) : "shape-points" in e ? Gp(e, t) : "circle-radius" in e ? Kp(e, t) : null;
}
function Wp(e, t) {
	let n = "icon-src", r = dm(qp(e, n), n), i = em(e, "icon-anchor", t), a = nm(e, "icon-scale", t), o = Jp(e, "icon-opacity", t), s = em(e, "icon-displacement", t), c = Jp(e, "icon-rotation", t), l = Zp(e, "icon-rotate-with-view", t), u = om(e, "icon-anchor-origin"), d = sm(e, "icon-anchor-x-units"), f = sm(e, "icon-anchor-y-units"), p = qp(e, "icon-color"), m, h = null;
	p !== void 0 && (Array.isArray(p) && p.length > 0 && typeof p[0] == "string" ? h = Qp(e, "icon-color", t) : m = pm(p, "icon-color"));
	let g = am(e, "icon-cross-origin"), _ = cm(e, "icon-offset"), v = om(e, "icon-offset-origin"), y = rm(e, "icon-width"), b = {
		src: r,
		anchorOrigin: u,
		anchorXUnits: d,
		anchorYUnits: f,
		crossOrigin: g,
		offset: _,
		offsetOrigin: v,
		height: rm(e, "icon-height"),
		width: y,
		size: im(e, "icon-size"),
		declutterMode: lm(e, "icon-declutter-mode")
	}, x = null;
	return function(e) {
		if (x) h && x.setColor(h(e));
		else {
			let t = h ? h(e) : m;
			x = new Tp(t === void 0 ? Object.assign({}, b) : Object.assign({}, b, { color: t }));
		}
		return o && x.setOpacity(o(e)), s && x.setDisplacement(s(e)), c && x.setRotation(c(e)), l && x.setRotateWithView(l(e)), a && x.setScale(a(e)), i && x.setAnchor(i(e)), x;
	};
}
function Gp(e, t) {
	let n = "shape-", r = "shape-points", i = "shape-radius", a = fm(qp(e, r), r);
	if (!(i in e)) throw Error(`Expected a number for ${i}`);
	let o = Jp(e, i, t), s = qp(e, i), c = typeof s == "number" ? s : 5, l = "shape-radius2", u = Jp(e, l, t), d = qp(e, l), f = typeof d == "number" ? d : void 0, p = Bp(e, n, t), m = Vp(e, n, t), h = nm(e, "shape-scale", t), g = em(e, "shape-displacement", t), _ = Jp(e, "shape-rotation", t), v = Zp(e, "shape-rotate-with-view", t), y = new xp({
		points: a,
		radius: c,
		radius2: f,
		angle: rm(e, "shape-angle"),
		declutterMode: lm(e, "shape-declutter-mode")
	});
	return function(e) {
		return o && y.setRadius(o(e)), u && y.setRadius2(u(e)), p && y.setFill(p(e)), m && y.setStroke(m(e)), g && y.setDisplacement(g(e)), _ && y.setRotation(_(e)), v && y.setRotateWithView(v(e)), h && y.setScale(h(e)), y;
	};
}
function Kp(e, t) {
	let n = "circle-", r = Bp(e, n, t), i = Vp(e, n, t), a = Jp(e, "circle-radius", t), o = nm(e, "circle-scale", t), s = em(e, "circle-displacement", t), c = Jp(e, "circle-rotation", t), l = Zp(e, "circle-rotate-with-view", t), u = new Sp({
		radius: 5,
		declutterMode: lm(e, "circle-declutter-mode")
	});
	return function(e) {
		return a && u.setRadius(a(e)), r && u.setFill(r(e)), i && u.setStroke(i(e)), s && u.setDisplacement(s(e)), c && u.setRotation(c(e)), l && u.setRotateWithView(l(e)), o && u.setScale(o(e)), u;
	};
}
function qp(e, t) {
	if (!(t in e)) return;
	let n = e[t];
	return n === void 0 ? void 0 : n;
}
function Jp(e, t, n) {
	let r = qp(e, t);
	if (r === void 0) return;
	let i = Df(r, J, n);
	return function(e) {
		return fm(i(e), t);
	};
}
function Yp(e, t, n) {
	let r = qp(e, t);
	if (r === void 0) return null;
	let i = Df(r, Hd, n);
	return function(e) {
		return dm(i(e), t);
	};
}
function Xp(e, t, n) {
	let r = Yp(e, t + "pattern-src", n), i = tm(e, t + "pattern-offset", n), a = tm(e, t + "pattern-size", n), o = Qp(e, t + "color", n);
	return function(e) {
		return r ? {
			src: r(e),
			offset: i ? i(e) : null,
			size: a ? a(e) : null,
			color: o ? o(e) : null
		} : null;
	};
}
function Zp(e, t, n) {
	let r = qp(e, t);
	if (r === void 0) return null;
	let i = Df(r, Vd, n);
	return function(e) {
		let n = i(e);
		if (typeof n != "boolean") throw Error(`Expected a boolean for ${t}`);
		return n;
	};
}
function Qp(e, t, n) {
	let r = qp(e, t);
	if (r === void 0) return null;
	let i = Df(r, Ud, n);
	return function(e) {
		return pm(i(e), t);
	};
}
function $p(e, t, n) {
	let r = qp(e, t);
	if (r === void 0) return null;
	if (Array.isArray(r) && (r.length === 0 || typeof r[0] != "string")) {
		let e = r.map((e, r) => {
			if (typeof e == "number") return () => e;
			let i = Df(e, J, n);
			return function(e) {
				return fm(i(e), `${t}[${r}]`);
			};
		});
		return function(t) {
			let n = Array(e.length);
			for (let r = 0; r < e.length; ++r) n[r] = e[r](t);
			return n;
		};
	}
	let i = Df(r, Wd, n);
	return function(e) {
		return um(i(e), t);
	};
}
function em(e, t, n) {
	let r = qp(e, t);
	if (r === void 0) return null;
	let i = Df(r, Wd, n);
	return function(e) {
		let n = um(i(e), t);
		if (n.length !== 2) throw Error(`Expected two numbers for ${t}`);
		return n;
	};
}
function tm(e, t, n) {
	let r = qp(e, t);
	if (r === void 0) return null;
	let i = Df(r, Wd, n);
	return function(e) {
		return mm(i(e), t);
	};
}
function nm(e, t, n) {
	let r = qp(e, t);
	if (r === void 0) return null;
	let i = Df(r, Wd | J, n);
	return function(e) {
		return hm(i(e), t);
	};
}
function rm(e, t) {
	let n = qp(e, t);
	if (n !== void 0) {
		if (typeof n != "number") throw Error(`Expected a number for ${t}`);
		return n;
	}
}
function im(e, t) {
	let n = qp(e, t);
	if (n !== void 0) {
		if (typeof n == "number") return rn(n);
		if (!Array.isArray(n) || n.length !== 2 || typeof n[0] != "number" || typeof n[1] != "number") throw Error(`Expected a number or size array for ${t}`);
		return n;
	}
}
function am(e, t) {
	let n = qp(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		return n;
	}
}
function om(e, t) {
	let n = qp(e, t);
	if (n !== void 0) {
		if (n !== "bottom-left" && n !== "bottom-right" && n !== "top-left" && n !== "top-right") throw Error(`Expected bottom-left, bottom-right, top-left, or top-right for ${t}`);
		return n;
	}
}
function sm(e, t) {
	let n = qp(e, t);
	if (n !== void 0) {
		if (n !== "pixels" && n !== "fraction") throw Error(`Expected pixels or fraction for ${t}`);
		return n;
	}
}
function cm(e, t) {
	let n = qp(e, t);
	if (n !== void 0) return um(n, t);
}
function lm(e, t) {
	let n = qp(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		if (n !== "declutter" && n !== "obstacle" && n !== "none") throw Error(`Expected declutter, obstacle, or none for ${t}`);
		return n;
	}
}
function um(e, t) {
	if (!Array.isArray(e)) throw Error(`Expected an array for ${t}`);
	let n = e.length;
	for (let r = 0; r < n; ++r) if (typeof e[r] != "number") throw Error(`Expected an array of numbers for ${t}`);
	return e;
}
function dm(e, t) {
	if (typeof e != "string") throw Error(`Expected a string for ${t}`);
	return e;
}
function fm(e, t) {
	if (typeof e != "number") throw Error(`Expected a number for ${t}`);
	return e;
}
function pm(e, t) {
	if (typeof e == "string") return e;
	let n = um(e, t), r = n.length;
	if (r < 3 || r > 4) throw Error(`Expected a color with 3 or 4 values for ${t}`);
	return n;
}
function mm(e, t) {
	let n = um(e, t);
	if (n.length !== 2) throw Error(`Expected an array of two numbers for ${t}`);
	return n;
}
function hm(e, t) {
	return typeof e == "number" ? e : mm(e, t);
}
// node_modules/ol/layer/BaseVector.js
var gm = { RENDER_ORDER: "renderOrder" }, _m = class extends Xu {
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
		return this.get(gm.RENDER_ORDER);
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
		e.declutter ||= {}, n in e.declutter || (e.declutter[n] = new td(9));
		let r = this.getRenderer();
		r && r.renderDeclutter(e, t);
	}
	setRenderOrder(e) {
		this.set(gm.RENDER_ORDER, e);
	}
	setStyle(e) {
		this.style_ = e === void 0 ? Ap : e ?? null;
		let t = vm(e);
		this.styleFunction_ = e === null || t === null ? void 0 : Op(t), this.changed();
	}
	setDeclutter(e) {
		this.declutter_ = e ? String(e) : void 0, this.changed();
	}
};
function vm(e) {
	if (e === void 0) return Ap;
	if (!e) return null;
	if (typeof e == "function" || e instanceof Dp) return e;
	if (Array.isArray(e) && e.length === 0) return [];
	if (Array.isArray(e) && e[0] instanceof Dp) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; ++r) {
			let t = e[r];
			if (!(t instanceof Dp)) throw Error("Expected a list of style instances");
			n[r] = t;
		}
		return n;
	}
	return Lp(e);
}
// node_modules/ol/render/Event.js
var ym = class extends At {
	constructor(e, t, n, r) {
		super(e), this.inversePixelTransform = t, this.frameState = n, this.context = r ?? void 0;
	}
}, bm = class extends Tt {
	constructor(e) {
		super(), this.map_ = e;
	}
	dispatchRenderEvent(e, t) {
		G();
	}
	calculateMatrices2D(e) {
		let t = e.viewState, n = e.coordinateToPixelTransform, r = e.pixelToCoordinateTransform;
		Fn(n, e.size[0] / 2, e.size[1] / 2, 1 / t.resolution, -1 / t.resolution, -t.rotation, -t.center[0], -t.center[1]), Ut(r, n);
	}
	forEachFeatureAtCoordinate(e, t, n, r, i, a, o, s) {
		let c, l = t.viewState;
		function u(e, t, n, r) {
			return i.call(a, t, e ? n : null, r);
		}
		let d = l.projection, f = mn(e.slice(), d), p = [[0, 0]];
		if (d.canWrapX() && r) {
			let e = d.getExtent(), t = Gn(e);
			p.push([-t, 0], [t, 0]);
		}
		let m = t.layerStatesArray, h = m.length, g = [], _ = [];
		for (let r = 0; r < p.length; r++) for (let i = h - 1; i >= 0; --i) {
			let a = m[i], d = a.layer;
			if (d.hasRenderer() && Zu(a, l) && o.call(s, d)) {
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
		return this.forEachFeatureAtCoordinate(e, t, n, r, Wt, this, i, a) !== void 0;
	}
	getMap() {
		return this.map_;
	}
	renderFrame(e) {
		G();
	}
	scheduleExpireIconCache(e) {
		Gf.canExpireCache() && e.postRenderFunctions.push(xm);
	}
};
function xm(e, t) {
	Gf.expire();
}
// node_modules/ol/renderer/Composite.js
var Sm = class extends bm {
	constructor(e) {
		super(e), this.fontChangeListenerKey_ = B(op, zt.PROPERTYCHANGE, e.redrawText, e), this.element_ = qt ? On() : document.createElement("div");
		let t = this.element_.style;
		t.position = "absolute", t.width = "100%", t.height = "100%", t.zIndex = "0", this.element_.className = Xl + " ol-layers";
		let n = e.getViewport();
		n && n.insertBefore(this.element_, n.firstChild || null), this.children_ = [], this.renderedVisible_ = !0;
	}
	dispatchRenderEvent(e, t) {
		let n = this.getMap();
		if (n.hasListener(e)) {
			let r = new ym(e, void 0, t);
			n.dispatchEvent(r);
		}
	}
	disposeInternal() {
		Zt(this.fontChangeListenerKey_), this.element_.remove(), super.disposeInternal();
	}
	renderFrame(e) {
		if (!e) {
			this.renderedVisible_ &&= (this.element_.style.display = "none", !1);
			return;
		}
		this.calculateMatrices2D(e), this.dispatchRenderEvent(Yu.PRECOMPOSE, e);
		let t = e.layerStatesArray.sort((e, t) => e.zIndex - t.zIndex);
		t.some((e) => e.layer instanceof _m && e.layer.getDeclutter()) && (e.declutter = {});
		let n = e.viewState;
		this.children_.length = 0;
		let r = this.getMap().getTargetElement(), i;
		_n(r) && (i = r.getContext("2d"), i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, r.width, r.height));
		let a = [], o = i ? r : null;
		for (let r = 0, i = t.length; r < i; ++r) {
			let i = t[r];
			e.layerIndex = r;
			let s = i.layer, c = s.getSourceState();
			if (!Zu(i, n) || c != "ready" && c != "undefined") {
				s.unrender();
				continue;
			}
			let l = s.render(e, o);
			l && (l !== o && (this.children_.push(l), o = l), a.push(i));
		}
		if (this.declutter(e, a), yn(this.element_, this.children_), i) for (let e of this.children_) {
			let t = e.firstElementChild || e, n = e.style.backgroundColor;
			if (n && (!_n(t) || t.width > 0) && (i.fillStyle = n, i.fillRect(0, 0, i.canvas.width, i.canvas.height)), !_n(t) || t.width === 0) continue;
			i.save();
			let r = e.style.opacity || t.style.opacity;
			i.globalAlpha = r === "" ? 1 : Number(r);
			let a = t.style.transform;
			if (a) i.transform(...Ot(a));
			else {
				let e = parseFloat(t.style.width) / t.width, n = parseFloat(t.style.height) / t.height;
				i.transform(e, 0, 0, n, 0, 0);
			}
			i.drawImage(t, 0, 0), i.restore();
		}
		this.dispatchRenderEvent(Yu.POSTCOMPOSE, e), this.renderedVisible_ ||= (this.element_.style.display = "", !0), this.scheduleExpireIconCache(e);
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
function Cm(e) {
	e instanceof Xu ? e.setMapInternal(null) : e instanceof Ju && e.getLayers().forEach(Cm);
}
function wm(e, t) {
	if (e instanceof Xu) e.setMapInternal(t);
	else if (e instanceof Ju) {
		let n = e.getLayers().getArray();
		for (let e = 0, r = n.length; e < r; ++e) wm(n[e], t);
	}
}
var Tm = class extends Dt {
	constructor(e) {
		super(), e ||= {}, this.on, this.once, this.un;
		let t = Em(e);
		this.renderComplete_ = !1, this.loaded_ = !0, this.boundHandleBrowserEvent_ = this.handleBrowserEvent.bind(this), this.ctrlKey_ = !1, this.boundHandleCtrlKey_ = this.handleCtrlKey_.bind(this), this.maxTilesLoading_ = e.maxTilesLoading === void 0 ? 16 : e.maxTilesLoading, this.pixelRatio_ = e.pixelRatio === void 0 ? Pn : e.pixelRatio, this.postRenderTimeoutHandle_, this.animationDelayKey_, this.animationDelay_ = this.animationDelay_.bind(this), this.coordinateToPixelTransform_ = Jt(), this.pixelToCoordinateTransform_ = Jt(), this.frameIndex_ = 0, this.frameState_ = null, this.previousExtent_ = null, this.viewPropertyListenerKey_ = null, this.viewChangeListenerKey_ = null, this.layerGroupPropertyListenerKeys_ = null, this.viewport_, this.overlayContainer_, this.overlayContainerStopEvent_, qt || (this.viewport_ = document.createElement("div"), this.viewport_.className = "ol-viewport" + ("ontouchstart" in window ? " ol-touch" : ""), this.viewport_.style.position = "relative", this.viewport_.style.overflow = "hidden", this.viewport_.style.width = "100%", this.viewport_.style.height = "100%", this.overlayContainer_ = document.createElement("div"), this.overlayContainer_.style.position = "absolute", this.overlayContainer_.style.zIndex = "0", this.overlayContainer_.style.width = "100%", this.overlayContainer_.style.height = "100%", this.overlayContainer_.style.pointerEvents = "none", this.overlayContainer_.className = "ol-overlaycontainer", this.viewport_.appendChild(this.overlayContainer_), this.overlayContainerStopEvent_ = document.createElement("div"), this.overlayContainerStopEvent_.style.position = "absolute", this.overlayContainerStopEvent_.style.zIndex = "0", this.overlayContainerStopEvent_.style.width = "100%", this.overlayContainerStopEvent_.style.height = "100%", this.overlayContainerStopEvent_.style.pointerEvents = "none", this.overlayContainerStopEvent_.className = "ol-overlaycontainer-stopevent", this.viewport_.appendChild(this.overlayContainerStopEvent_)), this.mapBrowserEventHandler_ = null, this.moveTolerance_ = e.moveTolerance, this.keyboardEventTarget_ = t.keyboardEventTarget, this.targetChangeHandlerKeys_ = null, this.targetElement_ = null, qt || (this.resizeObserver_ = new ResizeObserver(() => this.updateSize())), this.controls = t.controls || (qt ? new Cc() : su()), this.interactions = t.interactions || (qt ? new Cc() : Uu({ onFocusOnly: !0 })), this.overlays_ = t.overlays, this.overlayIdIndex_ = {}, this.renderer_ = null, this.postRenderFunctions_ = [], this.tileQueue_ = new Mc(this.getTilePriority.bind(this), this.handleTileChange_.bind(this)), this.addChangeListener(kc.LAYERGROUP, this.handleLayerGroupChanged_), this.addChangeListener(kc.VIEW, this.handleViewChanged_), this.addChangeListener(kc.SIZE, this.handleSizeChanged_), this.addChangeListener(kc.TARGET, this.handleTargetChanged_), this.setProperties(t.values);
		let n = this;
		e.view && !(e.view instanceof Vl) && e.view.then(function(e) {
			n.setView(new Vl(e));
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
		wm(e.layer, this);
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
		let i = n.hitTolerance === void 0 ? 0 : n.hitTolerance, a = n.layerFilter === void 0 ? Wt : n.layerFilter, o = n.checkWrapped !== !1;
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
				n instanceof Ju ? t(n.getLayers()) : e.push(n);
			});
		}
		return t(this.getLayers()), e;
	}
	hasFeatureAtPixel(e, t) {
		if (!this.frameState_ || !this.renderer_) return !1;
		let n = this.getCoordinateFromPixelInternal(e);
		t = t === void 0 ? {} : t;
		let r = t.layerFilter === void 0 ? Wt : t.layerFilter, i = t.hitTolerance === void 0 ? 0 : t.hitTolerance, a = t.checkWrapped !== !1;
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
		return this.get(kc.TARGET);
	}
	getTargetElement() {
		return this.targetElement_;
	}
	getCoordinateFromPixel(e, t) {
		let n = Pt(this.getCoordinateFromPixelInternal(e), this.getView().getProjection());
		if (t?.wrapX && n) {
			let e = Qt() || this.getView().getProjection();
			mn(n, e);
		}
		return n;
	}
	getCoordinateFromPixelInternal(e) {
		let t = this.frameState_;
		return t ? Et(t.pixelToCoordinateTransform, e.slice()) : null;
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
		return this.get(kc.LAYERGROUP);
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
		this.renderComplete_ = (this.hasListener(Oc.LOADSTART) || this.hasListener(Oc.LOADEND) || this.hasListener(Yu.RENDERCOMPLETE)) && !this.tileQueue_.getTilesLoading() && !this.tileQueue_.getCount() && !this.getLoadingOrNotReady();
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
		let n = this.getView().getProjection(), r = jt(e, n);
		return t?.wrapX && this.frameState_ && (r = an(r.slice(), n, this.frameState_.viewState.center[0])), this.getPixelFromCoordinateInternal(r);
	}
	getPixelFromCoordinateInternal(e) {
		let t = this.frameState_;
		return t ? Et(t.coordinateToPixelTransform, e.slice(0, 2)) : null;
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
		return this.get(kc.SIZE);
	}
	getView() {
		return this.get(kc.VIEW);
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
		return Nc(this.frameState_, e, t, n, r);
	}
	handleBrowserEvent(e, t) {
		t ||= e.type;
		let n = new Tc(t, this, e);
		this.handleMapBrowserEvent(n);
	}
	handleCtrlKey_(e) {
		let t = e;
		this.ctrlKey_ = t.key === "Control" ? t.type === V.KEYDOWN : t.ctrlKey;
	}
	handleMapBrowserEvent(e) {
		if (e.originalEvent.ctrlKey === !1 && (this.ctrlKey_ = !1), e.ctrlKey = this.ctrlKey_, !this.frameState_) return;
		let t = e.originalEvent, n = t.type;
		if (n === Ec.POINTERDOWN || n === V.WHEEL || n === V.KEYDOWN) {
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
			if (i && (i[Pc.ANIMATING] || i[Pc.INTERACTING])) {
				let t = Date.now() - e.time > 8;
				n = t ? 0 : 8, r = t ? 0 : 2;
			}
			if (t.getTilesLoading() < n) {
				let e = t.getCount();
				t.reprioritize(), t.getCount() < e && this.updateRenderComplete_(), t.loadMoreTiles(n, r);
			}
		}
		e && this.renderer_ && !e.animate && (this.renderComplete_ ? (this.hasListener(Yu.RENDERCOMPLETE) && this.renderer_.dispatchRenderEvent(Yu.RENDERCOMPLETE, e), this.loaded_ === !1 && (this.loaded_ = !0, this.dispatchEvent(new wc(Oc.LOADEND, this, e)))) : this.loaded_ === !0 && (this.loaded_ = !1, this.dispatchEvent(new wc(Oc.LOADSTART, this, e))));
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
			for (let t = 0, n = e.length; t < n; ++t) Zt(e[t]);
			this.targetChangeHandlerKeys_ = null;
			let t = this.getOwnerDocument();
			t.removeEventListener(V.KEYDOWN, this.boundHandleCtrlKey_, !0), t.removeEventListener(V.KEYUP, this.boundHandleCtrlKey_, !0), this.ctrlKey_ = !1, this.viewport_.removeEventListener(V.CONTEXTMENU, this.boundHandleBrowserEvent_), this.viewport_.removeEventListener(V.WHEEL, this.boundHandleBrowserEvent_), this.mapBrowserEventHandler_.dispose(), this.mapBrowserEventHandler_ = null, this.viewport_.remove();
		}
		if (this.targetElement_ && !_n(this.targetElement_)) {
			this.resizeObserver_?.unobserve(this.targetElement_);
			let e = this.targetElement_.getRootNode();
			e instanceof ShadowRoot && this.resizeObserver_.unobserve(e.host), this.setSize(void 0);
		}
		let e = this.getTarget(), t = typeof e == "string" ? document.getElementById(e) : e;
		if (this.targetElement_ = t, !t) this.renderer_ &&= (clearTimeout(this.postRenderTimeoutHandle_), this.postRenderTimeoutHandle_ = void 0, this.postRenderFunctions_.length = 0, this.renderer_.dispose(), null), this.animationDelayKey_ &&= (cancelAnimationFrame(this.animationDelayKey_), void 0);
		else {
			if (_n(t) || t.appendChild(this.viewport_), this.renderer_ ||= new Sm(this), !_n(t)) {
				this.mapBrowserEventHandler_ = new Dc(this, this.moveTolerance_);
				for (let e in K) this.mapBrowserEventHandler_.addEventListener(K[e], this.handleMapBrowserEvent.bind(this));
				this.viewport_.addEventListener(V.CONTEXTMENU, this.boundHandleBrowserEvent_, !1), this.viewport_.addEventListener(V.WHEEL, this.boundHandleBrowserEvent_, on ? { passive: !1 } : !1);
				let e = this.getOwnerDocument();
				e.addEventListener(V.KEYDOWN, this.boundHandleCtrlKey_, !0), e.addEventListener(V.KEYUP, this.boundHandleCtrlKey_, !0);
				let n;
				if (this.keyboardEventTarget_) n = this.keyboardEventTarget_;
				else {
					let e = t.getRootNode();
					n = e instanceof ShadowRoot ? e.host : t;
				}
				if (this.targetChangeHandlerKeys_ = [B(n, V.KEYDOWN, this.handleBrowserEvent, this), B(n, V.KEYPRESS, this.handleBrowserEvent, this)], !_n(t)) {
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
		this.viewPropertyListenerKey_ &&= (Zt(this.viewPropertyListenerKey_), null), this.viewChangeListenerKey_ &&= (Zt(this.viewChangeListenerKey_), null);
		let e = this.getView();
		e && (this.updateViewportSize_(this.getSize()), this.viewPropertyListenerKey_ = B(e, zt.PROPERTYCHANGE, this.handleViewPropertyChanged_, this), this.viewChangeListenerKey_ = B(e, V.CHANGE, this.handleViewPropertyChanged_, this), e.resolveConstraints(0)), this.render();
	}
	handleLayerGroupChanged_() {
		this.layerGroupPropertyListenerKeys_ &&= (this.layerGroupPropertyListenerKeys_.forEach(Zt), null);
		let e = this.getLayerGroup();
		e && (this.handleLayerAdd_(new Ku("addlayer", e)), this.layerGroupPropertyListenerKeys_ = [
			B(e, zt.PROPERTYCHANGE, this.render, this),
			B(e, V.CHANGE, this.render, this),
			B(e, "addlayer", this.handleLayerAdd_, this),
			B(e, "removelayer", this.handleLayerRemove_, this)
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
		Cm(e.layer);
	}
	removeOverlay(e) {
		return this.getOverlays().remove(e);
	}
	renderFrame_(e) {
		let t = this.getSize(), n = this.getView(), r = this.frameState_, i = null;
		if (t !== void 0 && En(t) && n && n.isDef()) {
			let r = n.getHints(this.frameState_ ? this.frameState_.viewHints : void 0), a = n.getState();
			if (i = {
				animate: !1,
				coordinateToPixelTransform: this.coordinateToPixelTransform_,
				declutter: null,
				extent: Vn(a.center, a.resolution, a.rotation, t),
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
				mapId: Un(this),
				renderTargets: {}
			}, a.nextCenter && a.nextResolution) {
				let e = isNaN(a.nextRotation) ? a.rotation : a.nextRotation;
				i.nextExtent = Vn(a.nextCenter, a.nextResolution, e, t);
			}
		}
		this.frameState_ = i, this.renderer_.renderFrame(i), i && (i.animate && this.render(), Array.prototype.push.apply(this.postRenderFunctions_, i.postRenderFunctions), r && (this.previousExtent_ && (Hn(this.previousExtent_) || Zn(i.extent, this.previousExtent_)) || (this.dispatchEvent(new wc(Oc.MOVESTART, this, r)), this.previousExtent_ = Xn(this.previousExtent_))), this.previousExtent_ && !i.viewHints[Pc.ANIMATING] && !i.viewHints[Pc.INTERACTING] && !Zn(i.extent, this.previousExtent_) && (this.dispatchEvent(new wc(Oc.MOVEEND, this, i)), Qn(i.extent, this.previousExtent_))), this.dispatchEvent(new wc(Oc.POSTRENDER, this, i)), this.updateRenderComplete_(), this.postRenderTimeoutHandle_ ||= setTimeout(() => {
			this.postRenderTimeoutHandle_ = void 0, this.handlePostRender();
		}, 0);
	}
	setLayerGroup(e) {
		let t = this.getLayerGroup();
		t && this.handleLayerRemove_(new Ku("removelayer", t)), this.set(kc.LAYERGROUP, e);
	}
	setSize(e) {
		this.set(kc.SIZE, e);
	}
	setTarget(e) {
		this.set(kc.TARGET, e);
	}
	setView(e) {
		if (!e || e instanceof Vl) {
			this.set(kc.VIEW, e);
			return;
		}
		this.set(kc.VIEW, new Vl());
		let t = this;
		e.then(function(e) {
			t.setView(new Vl(e));
		});
	}
	updateSize() {
		let e = this.getTargetElement(), t;
		if (e) {
			let n, r;
			if (_n(e)) {
				let t = e.getContext("2d").getTransform();
				n = e.width / t.a, r = e.height / t.d;
			} else {
				let t = getComputedStyle(e);
				n = e.offsetWidth - parseFloat(t.borderLeftWidth) - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight) - parseFloat(t.borderRightWidth), r = e.offsetHeight - parseFloat(t.borderTopWidth) - parseFloat(t.paddingTop) - parseFloat(t.paddingBottom) - parseFloat(t.borderBottomWidth);
			}
			!isNaN(n) && !isNaN(r) && (t = [Math.max(0, n), Math.max(0, r)], !En(t) && (e.offsetWidth || e.offsetHeight || e.getClientRects().length) && Lt("No map visible because the map container's width or height are 0."));
		}
		let n = this.getSize();
		!t || n && Mt(t, n) || (this.updateViewportSize_(t), this.setSize(t));
	}
	updateViewportSize_(e) {
		let t = this.getView();
		t && t.setViewportSize(e);
	}
};
function Em(e) {
	let t = null;
	e.keyboardEventTarget !== void 0 && (t = typeof e.keyboardEventTarget == "string" ? document.getElementById(e.keyboardEventTarget) : e.keyboardEventTarget);
	let n = {}, r = e.layers && typeof e.layers.getLayers == "function" ? e.layers : new Ju({ layers: e.layers });
	n[kc.LAYERGROUP] = r, n[kc.TARGET] = e.target, n[kc.VIEW] = e.view instanceof Vl ? e.view : new Vl();
	let i;
	e.controls !== void 0 && (Array.isArray(e.controls) ? i = new Cc(e.controls.slice()) : (dn(typeof e.controls.getArray == "function", "Expected `controls` to be an array or an `ol/Collection.js`"), i = e.controls));
	let a;
	e.interactions !== void 0 && (Array.isArray(e.interactions) ? a = new Cc(e.interactions.slice()) : (dn(typeof e.interactions.getArray == "function", "Expected `interactions` to be an array or an `ol/Collection.js`"), a = e.interactions));
	let o;
	return e.overlays === void 0 ? o = new Cc() : Array.isArray(e.overlays) ? o = new Cc(e.overlays.slice()) : (dn(typeof e.overlays.getArray == "function", "Expected `overlays` to be an array or an `ol/Collection.js`"), o = e.overlays), {
		controls: i,
		interactions: a,
		keyboardEventTarget: t,
		overlays: o,
		values: n
	};
}
// node_modules/ol/Overlay.js
var Dm = {
	ELEMENT: "element",
	MAP: "map",
	OFFSET: "offset",
	POSITION: "position",
	POSITIONING: "positioning"
}, Om = class extends Dt {
	constructor(e) {
		super(), this.on, this.once, this.un, this.options = e, this.id = e.id, this.insertFirst = e.insertFirst === void 0 || e.insertFirst, this.stopEvent = e.stopEvent === void 0 || e.stopEvent, this.element = document.createElement("div"), this.element.className = e.className === void 0 ? "ol-overlay-container " + Yl : e.className, this.element.style.position = "absolute", this.element.style.pointerEvents = "auto", this.autoPan = e.autoPan === !0 ? {} : e.autoPan || void 0, this.rendered = {
			transform_: "",
			visible: !0
		}, this.mapPostrenderListenerKey = null, this.addChangeListener(Dm.ELEMENT, this.handleElementChanged), this.addChangeListener(Dm.MAP, this.handleMapChanged), this.addChangeListener(Dm.OFFSET, this.handleOffsetChanged), this.addChangeListener(Dm.POSITION, this.handlePositionChanged), this.addChangeListener(Dm.POSITIONING, this.handlePositioningChanged), e.element !== void 0 && this.setElement(e.element), this.setOffset(e.offset === void 0 ? [0, 0] : e.offset), this.setPositioning(e.positioning || "top-left"), e.position !== void 0 && this.setPosition(e.position);
	}
	getElement() {
		return this.get(Dm.ELEMENT);
	}
	getId() {
		return this.id;
	}
	getMap() {
		return this.get(Dm.MAP) || null;
	}
	getOffset() {
		return this.get(Dm.OFFSET);
	}
	getPosition() {
		return this.get(Dm.POSITION);
	}
	getPositioning() {
		return this.get(Dm.POSITIONING);
	}
	handleElementChanged() {
		Cn(this.element);
		let e = this.getElement();
		e && this.element.appendChild(e);
	}
	handleMapChanged() {
		this.mapPostrenderListenerKey &&= (this.element?.remove(), Zt(this.mapPostrenderListenerKey), null);
		let e = this.getMap();
		if (e) {
			this.mapPostrenderListenerKey = B(e, Oc.POSTRENDER, this.render, this), this.updatePixelPosition();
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
		this.set(Dm.ELEMENT, e);
	}
	setMap(e) {
		this.set(Dm.MAP, e);
	}
	setOffset(e) {
		this.set(Dm.OFFSET, e);
	}
	setPosition(e) {
		this.set(Dm.POSITION, e);
	}
	performAutoPan() {
		this.autoPan && this.panIntoView(this.autoPan);
	}
	panIntoView(e) {
		let t = this.getMap();
		if (!t || !t.getTargetElement() || !this.get(Dm.POSITION)) return;
		let n = t.getSize(), r = this.getElement();
		if (!n || !r) return;
		let i = t.getTargetElement();
		if (!i) return;
		let a = this.getRect(i, n), o = this.getRect(r, [cn(r), jn(r)]);
		e ||= {};
		let s = e.margin === void 0 ? 20 : e.margin;
		if (!tr(a, o)) {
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
		this.set(Dm.POSITIONING, e);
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
}, km = new Rt({
	code: "trpg-scene",
	units: "pixels"
}), Am = (e) => [e.x, -e.y], jm = (e) => ({
	x: e[0],
	y: -e[1]
}), Mm = (e) => [
	e.minX,
	-e.maxY,
	e.maxX,
	-e.minY
], Nm = 250, Pm = (e) => new Vl({
	projection: km,
	center: e.center ?? [0, 0],
	resolution: e.resolution ?? 1,
	enableRotation: !1,
	constrainResolution: !1,
	smoothResolutionConstraint: !1,
	minResolution: 2 ** -(e.max ?? 20),
	maxResolution: 2 ** -(e.min ?? -20),
	...e.within ? {
		extent: Mm(e.within),
		constrainOnlyCenter: !0,
		smoothExtentConstraint: !0
	} : {}
});
function Fm(e, t) {
	e.tabIndex = 0;
	let n = new Tm({
		target: e,
		keyboardEventTarget: e,
		controls: [],
		view: Pm({}),
		moveTolerance: 3,
		interactions: Uu({
			altShiftDragRotate: !1,
			pinchRotate: !1,
			doubleClickZoom: !1,
			mouseWheelZoom: !1,
			shiftDragZoom: !1,
			dragPan: !1,
			keyboard: !1
		})
	}), r = new Du({ kinetic: new yc(-.005, .05, 100) });
	n.addInteraction(r), n.addInteraction(new Fu({ condition: (e) => t() && yu(e) && !Xm() })), n.addInteraction(new Iu({ condition: (e) => t() && !e.originalEvent.ctrlKey && !e.originalEvent.metaKey }));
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
	}, p = () => -Math.log2(d().getResolution() ?? 1), m = () => jm(d().getCenter() ?? [0, 0]), h = () => {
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
			...e.center ? { center: Am(e.center) } : {},
			...e.zoom === void 0 ? {} : { resolution: 2 ** -g(e.zoom) },
			...e.anchor ? { anchor: Am(e.anchor) } : {}
		};
		n.cancelAnimations(), t ? n.animate({
			...r,
			duration: Nm
		}) : (r.resolution && e.anchor ? n.adjustResolution(r.resolution / n.getResolution(), Am(e.anchor)) : r.resolution && n.setResolution(r.resolution), r.center && n.setCenter(r.center));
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
		n.setView(Pm({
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
	function ee(e) {
		e !== c && (c = e, l && s !== Math.max(u.max, c) && T(l, u));
	}
	let E = /* @__PURE__ */ new Set(), te = /* @__PURE__ */ new Set(), ne = null;
	n.on("click", (e) => {
		let t = e, [n, r] = t.pixel, i = Date.now(), a = t.originalEvent.pointerType === "touch" ? 20 : 6, o = !!ne && i - ne.t < 450 && Math.hypot(ne.x - n, ne.y - r) < a;
		ne = o ? null : {
			x: n,
			y: r,
			t: i
		};
		for (let e of E) if (e(t, o) === !0) return;
		if (o) for (let e of te) e(t);
	});
	let D = 0, re = null, ie = 0, ae, oe = /* @__PURE__ */ new Set(), O = (e) => {
		e.preventDefault();
		for (let e of oe) e();
		D += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1), re = y(e), ae ? clearTimeout(ae) : d().beginInteraction(), ae = setTimeout(() => {
			ae = void 0, d().getInteracting() && d().endInteraction(0);
		}, 120), ie ||= requestAnimationFrame(() => {
			ie = 0;
			let e = p() - D * .0015 / Math.LN2;
			D = 0, re && S({
				zoom: e,
				anchor: v(re)
			}, !1);
		});
	};
	e.addEventListener("wheel", O, { passive: !1 });
	let se = (e) => (t) => (e.add(t), () => {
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
		reach: ee,
		minZoom: () => o,
		maxZoom: () => s,
		onMove: se(i),
		onRest: se(a),
		onWheel: se(oe),
		onClick: se(E),
		onDouble: se(te),
		pointOf: (e) => jm(e.coordinate),
		panning: (e) => {
			r.setActive(e);
		},
		destroy: () => {
			cancelAnimationFrame(ie), clearTimeout(ae), E.clear(), te.clear(), e.removeEventListener("wheel", O), i.clear(), a.clear(), n.setTarget(void 0), n.dispose();
		}
	};
}
function Im(e, t, n) {
	let r = e;
	return e instanceof HTMLCanvasElement && (r = document.createElement("div"), r.className = "mn-paint", r.style.cssText = "inset:0;pointer-events:none", e.style.position = "absolute", r.append(e)), r.style.position = "absolute", new Xu({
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
function Lm(e, t, n) {
	let r = document.createElement("canvas"), i = r.getContext("2d");
	return r.className = e, r.style.cssText = "left:0;top:0;pointer-events:none", Im(r, t, (e) => {
		let t = window.devicePixelRatio || 1, a = Math.round(e.w * t), o = Math.round(e.h * t);
		(r.width !== a || r.height !== o) && (r.width = a, r.height = o), r.style.width = `${e.w}px`, r.style.height = `${e.h}px`, i.save();
		try {
			i.setTransform(t, 0, 0, t, 0, 0), i.clearRect(0, 0, e.w, e.h), n(i, e);
		} finally {
			i.restore();
		}
	});
}
var Rm = {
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
function zm(e, t, n, r) {
	let i = new Om({
		element: t,
		position: Am(n),
		offset: r,
		stopEvent: !0
	});
	return e.map.addOverlay(i), {
		move: (e) => i.setPosition(Am(e)),
		remove: () => {
			e.map.removeOverlay(i);
		}
	};
}
function Bm(e, t, n) {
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
var Vm = A(null), Hm = A(null);
function Um(e, t, n) {
	if (e.button > 0) return;
	let r = Hm.value, i = c(), a = Je(), o = Ty(), s = {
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
		}, l = re({
			x: 0,
			y: 0,
			...c
		}, O(n)), m = a.placeAt(n._id, s, c, o.snapFor(e.altKey)), h = w(n), g = {
			x: m.x - h.x,
			y: m.y - h.y
		}, _ = 2 ** r.zoom();
		u || (d = document.createElement("div"), d.className = "mn-tok-ghost", d.dataset.testid = "map-token-ghost", d.textContent = [...t.label][0] ?? "", u = zm(r, d, g, [0, 0]), (d.parentElement ?? d).style.pointerEvents = "none"), d.style.width = `${l.width * _}px`, d.style.height = `${l.height * _}px`, u.move(g);
	}
	let h = (t) => {
		t.pointerId === e.pointerId && (!l && (e.pointerType === "touch" || Math.hypot(t.clientX - s.x, t.clientY - s.y) < 6) || (l = !0, t.preventDefault(), m(t)));
	}, g = (i) => {
		if (!(i && i.pointerId !== e.pointerId)) {
			if (window.removeEventListener("pointermove", h), window.removeEventListener("pointerup", g), window.removeEventListener("pointercancel", g), window.removeEventListener("keydown", _, !0), p(), l) {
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
	}, _ = (e) => {
		e.key === "Escape" && (e.stopPropagation(), e.preventDefault(), g());
	};
	window.addEventListener("pointermove", h), window.addEventListener("pointerup", g), window.addEventListener("pointercancel", g), window.addEventListener("keydown", _, !0);
}
// src/ui/map-next/token/ruler.ts
var Wm = A([]), Gm = A(!1), Km = A(!1), qm = A(null);
function Jm(e, t) {
	let n = ks(e.units), r = n ? "尺" : e.units, i = [];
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
function Ym(e, t, n) {
	let r = !1, i = (r) => {
		r.code === "Space" ? (r.preventDefault(), r.stopPropagation(), r.repeat || e()) : r.key === "Backspace" ? (r.preventDefault(), r.stopPropagation(), t()) : !n || r.code !== "KeyE" && r.code !== "KeyQ" || r.ctrlKey || r.metaKey || (r.preventDefault(), r.stopPropagation(), n(r.code === "KeyE" ? 1 : -1, r.shiftKey));
	}, a = (t) => {
		let n = !!(t.buttons & 2);
		n && !r && e(), r = n;
	}, o = (e) => {
		e.preventDefault(), e.stopPropagation();
	};
	return window.addEventListener("keydown", i, !0), window.addEventListener("pointermove", a, !0), window.addEventListener("contextmenu", o, !0), Gm.value = !0, () => {
		window.removeEventListener("keydown", i, !0), window.removeEventListener("pointermove", a, !0), setTimeout(() => {
			window.removeEventListener("contextmenu", o, !0), Gm.value = !1;
		}, 50);
	};
}
// src/ui/map-next/token/keyboard-walk.ts
function Xm() {
	let e = c(), t = Je();
	if (e.readOnly || !e.current || e.local?.ui.tool || Vm.value || qm.value) return null;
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
var Zm = {
	KeyW: [0, -1],
	ArrowUp: [0, -1],
	KeyS: [0, 1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	ArrowLeft: [-1, 0],
	KeyD: [1, 0],
	ArrowRight: [1, 0]
};
function Qm(e, t, [n, r]) {
	let i = e ? le(e) : 50;
	if (!e || !v(e)) return {
		x: t.x + n * i,
		y: t.y + r * i
	};
	let a = e.type === 2 || e.type === 3, o = x(e, t), s = i * Math.sqrt(3) / 2;
	return a && r ? {
		x: t.x + (o.i % 2 ? -1 : 1) * i / 2,
		y: t.y + r * s
	} : !a && n ? {
		x: t.x + n * s,
		y: t.y + (o.j % 2 ? -1 : 1) * i / 2
	} : {
		x: t.x + n * i,
		y: t.y + r * i
	};
}
function $m(e) {
	let t = Hm.value;
	if (!t) return;
	let n = t.toScreen(e), { w: r, h: i } = t.size();
	(n.x < r * .15 || n.x > r * .85 || n.y < i * .15 || n.y > i * .85) && c().focusOn(e);
}
var eh;
async function th(e, t) {
	let n = c(), r = vc(), i = Je();
	if (!await r.rise(e, t)) return;
	let a = i.spot(n.current._id, e[0])?.token;
	if (!a) return;
	let o = i.centreOf(n.current._id, a), s = r.aboveOf(a), l = n.gridOn?.units === "ft" || !n.gridOn ? "尺" : n.gridOn.units, u = s ? `${s > 0 ? "升到" : "降到"} ${Math.abs(s)} ${l}` : "回到地面";
	Wm.value = [{
		path: [o],
		want: o,
		band: null,
		blocked: !1,
		label: u
	}], clearTimeout(eh), eh = setTimeout(() => {
		Wm.value = [];
	}, 1400);
}
var nh = Promise.resolve(), rh = 0;
function ih(e) {
	if ((e.code === "KeyE" || e.code === "KeyQ") && !e.ctrlKey && !e.metaKey && !e.altKey) {
		let t = Xm();
		if (t?.kind !== "tokens") return !1;
		let n = (e.shiftKey ? 1 : vc().heightStep) * (e.code === "KeyE" ? 1 : -1);
		return nh = nh.then(() => th(t.ids, n)), !0;
	}
	let t = Zm[e.code];
	if (!t || e.ctrlKey || e.metaKey || !Xm()) return !1;
	if (rh > 1) return !0;
	rh++;
	let n = e.altKey;
	return nh = nh.then(async () => {
		let e = c(), r = vc(), i = Je(), a = Xm(), o = e.gridOn;
		if (!a) return;
		let s = {
			tactical: r.style === "tactical" && !n,
			snap: !!o,
			route: !1
		};
		if (a.kind === "party") {
			let e = i.stateOfTeam(a.who).marker?.point;
			if (e) {
				await r.moveTeam(a.who, [Qm(o, e, t)], s);
				let n = i.stateOfTeam(a.who).marker?.point;
				n && $m(n);
			}
			return;
		}
		let l = a.ids.flatMap((n) => {
			let r = i.spot(e.current._id, n)?.token;
			return r ? [{
				id: n,
				points: [Qm(o, i.centreOf(e.current._id, r), t)]
			}] : [];
		}), u = await r.moveTokens(l, s);
		u?.actors[0] && $m(u.actors[0].to.at);
	}).finally(() => {
		rh--;
	}), !0;
}
// src/ui/map-next/LossList.vue?vue&type=script&setup=true&lang.ts
var ah = {
	class: "mn-loss",
	"data-testid": "loss-list"
}, oh = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, sh = {
	key: 1,
	class: "trpg-field__hint",
	role: "status"
}, ch = {
	key: 3,
	class: "trpg-field__hint mn-loss__names",
	"data-testid": "loss-note-names"
}, lh = /* @__PURE__ */ ke({
	__name: "LossList",
	props: /*@__PURE__*/ a({
		what: {},
		loss: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ a(["ready"], ["update:modelValue"]),
	setup(e, { emit: t }) {
		let n = e, r = ie(e, "modelValue"), i = t, a = c(), o = k(null), s = L(() => n.loss ?? o.value), l = k(""), u = 0;
		Le(() => JSON.stringify(n.what), async () => {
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
		let d = L(() => "table" in n.what), f = L(() => !("refs" in n.what) && !d.value), p = L(() => s.value?.notes.filter((e) => !e.elsewhere) ?? []), m = (e) => e.map((e) => `《${e.name || "没有名字的笔记"}》`).join(""), h = (e) => e.toLocaleString("en-US"), g = L(() => {
			let e = s.value;
			if (!e) return [];
			let t = [];
			return f.value && e.places && !("file" in n.what && n.what.all) && t.push(`图上的 ${h(e.places)} 个地点一起删掉。`), f.value && e.tables.length && t.push(`跟这张图一起导入的表一起删掉：${e.tables.map((e) => e.name).join("、")}。`), d.value && e.tables.length > 1 && t.push(`这几张表在同一份文件里，一起删掉：${e.tables.map((e) => e.name).join("、")}。`), e.extras && t.push("包内其余资料（角色、物品等原样存着的记录）一起删掉。"), e.rels && t.push(`${h(e.rels)} 条关联自动断开。`), e.tableNotes.length && t.push(d.value ? `有 ${e.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${m(e.tableNotes)}里放着这些表，只去掉那一块，字不动。`), t;
		});
		return (e, t) => (lt(), nt("div", ah, [
			l.value ? (lt(), nt("p", oh, [Be(He, {
				name: "warning",
				size: 14
			}), Ze("数不出会影响什么：" + mt(l.value), 1)])) : s.value ? Ye("", !0) : (lt(), nt("p", sh, "正在数会影响什么…")),
			(lt(!0), nt($e, null, at(g.value, (e) => (lt(), nt("p", {
				key: e,
				class: "mn-remove__keep"
			}, mt(e), 1))), 128)),
			p.value.length ? (lt(), xe(ot, {
				key: 2,
				modelValue: r.value,
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "mn-form__check",
				"data-testid": "loss-notes"
			}, {
				default: E(() => [Ze("上面的 " + mt(p.value.length) + " 篇笔记也删掉", 1)]),
				_: 1
			}, 8, ["modelValue"])) : Ye("", !0),
			p.value.length && f.value ? (lt(), nt("p", ch, "挂在要删的东西上的：" + mt(m(p.value)), 1)) : Ye("", !0)
		]));
	}
}), uh = {
	key: 0,
	class: "trpg-field__err mn-form__fail",
	role: "alert",
	"data-testid": "confirm-failure"
}, dh = {
	key: 1,
	"data-testid": "loss-also"
}, fh = { class: "mn-form__actions" }, ph = ["disabled"], mh = /* @__PURE__ */ ke({
	__name: "LossConfirm",
	props: {
		what: {},
		yes: {},
		run: { type: Function },
		also: {}
	},
	setup(e) {
		let t = e, n = ue(), r = k(""), i = k(!1), a = k(!1), o = k(!1);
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
		return (t, c) => (lt(), nt("form", {
			class: "mn-form",
			"data-testid": "loss-confirm",
			novalidate: "",
			onSubmit: ce(s, ["prevent"])
		}, [
			r.value ? (lt(), nt("p", uh, [Be(He, {
				name: "warning",
				size: 14
			}), Ze("没有成功：" + mt(r.value), 1)])) : Ye("", !0),
			e.also ? (lt(), nt("p", dh, mt(e.also), 1)) : Ye("", !0),
			Be(lh, {
				modelValue: o.value,
				"onUpdate:modelValue": c[0] ||= (e) => o.value = e,
				what: e.what,
				onReady: c[1] ||= (e) => a.value = e
			}, null, 8, ["modelValue", "what"]),
			c[3] ||= Ne("p", { class: "trpg-field__hint" }, "删完可以撤销。", -1),
			Ne("div", fh, [Ne("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "submit",
				disabled: i.value || !a.value,
				"data-testid": "confirm-yes"
			}, mt(e.yes), 9, ph), Ne("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				"data-testid": "confirm-no",
				onClick: c[2] ||= (e) => Ae(n).done()
			}, "取消")])
		], 32));
	}
});
// src/ui/map-next/delete-asking.ts
async function hh(e, t, n) {
	return (await c().deletionLoss({ refs: e })).notes.some((e) => !e.elsewhere) ? (ue().open({
		key: "delete-asking",
		title: t,
		component: r(mh),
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
var gh = [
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
], _h = (e) => gh.find((t) => t.id === e), vh = "general", yh = gh.map((e) => e.id), bh = [{
	id: vh,
	name: "通用",
	tools: [...yh],
	builtin: !0
}, {
	id: "all",
	name: "全部工具",
	tools: [...yh],
	builtin: !0
}], xh = [
	"通用",
	"全部工具",
	"跑团",
	"改图"
], Sh = "每个工具集至少保留 1 个工具", Ch = () => ({
	activeToolSetId: vh,
	customToolSets: []
}), wh = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Th(e) {
	let t = Ch();
	if (!wh(e)) return t;
	let n = /* @__PURE__ */ new Set();
	if (Array.isArray(e.customToolSets)) for (let r of e.customToolSets) {
		if (!wh(r) || typeof r.id != "string" || !r.id.startsWith("custom:") || typeof r.name != "string" || n.has(r.id)) continue;
		let e = r.name.trim();
		if (!e || e.length > 20 || xh.includes(e) || t.customToolSets.some((t) => t.name === e)) continue;
		let i = Array.isArray(r.tools) ? r.tools.map((e) => e === "walls" ? "draw" : e).filter((e) => yh.includes(e)) : [], a = i.filter((e, t) => i.indexOf(e) === t);
		a.length && (n.add(r.id), t.customToolSets.push({
			id: r.id,
			name: e,
			tools: a
		}));
	}
	return typeof e.activeToolSetId == "string" && [...bh, ...t.customToolSets].some((t) => t.id === e.activeToolSetId) && (t.activeToolSetId = e.activeToolSetId), t;
}
var Eh = (e) => [...bh.map((e) => ({
	...e,
	tools: [...e.tools]
})), ...e.customToolSets], Dh = (e, t) => Eh(e).find((e) => e.id === t) ?? Eh(e)[0];
function Oh(e, t, n) {
	let r = t.trim();
	return r ? r.length > 20 ? "名称最多 20 个字" : xh.includes(r) || e.customToolSets.some((e) => e.id !== n && e.name === r) ? "已有同名工具集，请换个名称" : "" : "工具集名称不能为空";
}
var kh = 0, Ah = () => `custom:${Date.now().toString(36)}${(kh++).toString(36)}`;
function jh(e, t, n = [...yh]) {
	let r = Oh(e, t);
	if (r) throw Error(r);
	let i = {
		id: Ah(),
		name: t.trim(),
		tools: n.length ? [...n] : [...yh]
	};
	return {
		activeToolSetId: i.id,
		customToolSets: [...e.customToolSets, i]
	};
}
function Mh(e, t, n) {
	let r = Oh(e, n, t);
	if (r) throw Error(r);
	return {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			name: n.trim()
		} : e)
	};
}
function Nh(e, t) {
	let n = Dh(e, t), r = `${n.name} 副本`.slice(0, 20), i = r, a = 2;
	for (; Oh(e, i);) i = `${r.slice(0, 20 - String(a).length - 1)} ${a++}`;
	return jh(e, i, n.tools);
}
function Ph(e, t) {
	return {
		customToolSets: e.customToolSets.filter((e) => e.id !== t),
		activeToolSetId: e.activeToolSetId === t ? vh : e.activeToolSetId
	};
}
function Fh(e, t, n) {
	let r = e.customToolSets.find((e) => e.id === t);
	if (!r) return {
		prefs: e,
		error: ""
	};
	let i = r.tools.includes(n);
	if (i && r.tools.length <= 1) return {
		prefs: e,
		error: Sh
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
function Ih(e, t, n, r) {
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
var Lh = "trpg-assistant:map-tools-v1", Rh = "trpg-assistant:map-scene-local-v1", zh = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Bh(e) {
	try {
		return typeof localStorage > "u" ? null : JSON.parse(localStorage.getItem(e) ?? "null");
	} catch (e) {
		return console.warn("[trpg-assistant] 读取地图本机偏好失败", e), null;
	}
}
function Vh(e, t) {
	try {
		typeof localStorage < "u" && localStorage.setItem(e, JSON.stringify(t));
	} catch (e) {
		console.warn("[trpg-assistant] 保存地图本机偏好失败", e);
	}
}
var Hh = tt(Th(Bh(Lh)));
function Uh(e) {
	Hh.activeToolSetId = e.activeToolSetId, Hh.customToolSets = e.customToolSets;
}
Le(Hh, () => Vh(Lh, {
	activeToolSetId: Hh.activeToolSetId,
	customToolSets: Hh.customToolSets
}), { deep: !0 });
function Wh() {
	let e = Bh(Rh), t = {};
	if (zh(e) && zh(e.grid)) for (let [n, r] of Object.entries(e.grid)) typeof r == "boolean" && (t[n] = r);
	return t;
}
var Gh = tt(Wh());
Le(Gh, () => Vh(Rh, { grid: Gh }), { deep: !0 });
var Kh = (e, t) => {
	Gh[e] = t;
}, qh = (e) => {
	delete Gh[e];
}, Jh = "trpg-assistant:map-light-v1", Yh = Bh(Jh), Xh = tt({
	on: !(zh(Yh) && Yh.on === !1),
	baked: zh(Yh) && Yh.baked === !0,
	quality: zh(Yh) && (Yh.quality === "saver" || Yh.quality === "high") ? Yh.quality : "balanced"
});
Le(Xh, () => Vh(Jh, {
	on: Xh.on,
	baked: Xh.baked,
	quality: Xh.quality
}), { deep: !0 });
var Zh = tt({
	unsupported: !1,
	failed: "",
	lowered: null,
	scene: ""
});
function Qh(e) {
	Zh.scene !== e && Object.assign(Zh, {
		scene: e,
		failed: "",
		lowered: null
	});
}
var $h = (e) => e?.baked ? "baked" : "on", eg = (e) => Zh.unsupported ? "这台设备画不出光影" : Zh.failed === e ? "这张图画不出光影" : "", tg = "添加底图或数据后可用", ng = "插件在另一个窗口里已打开，这个窗口只能查看", rg = ["插件在另一个窗口里已打开，", "这个窗口只能查看，不能新建或修改。"], ig = "添加底图或数据", ag = "导入图片或地图文件，也可以粘贴在线地址", og = "尚未放置（暂无底图）", sg = "尚未放置", cg = "当前地图还没有地点与数据", lg = "放置队伍后可用", ug = "添加地图", dg = "新建空白图，或导入地图与资料", fg = "当前战役还没有地图", pg = "暂无地图", mg = "暂无地图", hg = "添加地图后查看", gg = "添加底图后可用", _g = "当前格式暂不支持画布显示", vg = "只读模式下无法画图（另一个窗口正在使用助手）", yg = "只读模式下无法校准网格（另一个窗口正在使用助手）", bg = "添加底图后可画图", xg = "添加底图后可校准网格", Sg = "当前地图未校准网格，无法开启吸附", Cg = "已放弃未完成的绘制", wg = "已放弃未应用的网格调整", Tg = (e, t) => t ? `已删除「${e}」· 它挂的笔记还在笔记目录里` : `已删除「${e}」`, Eg = {
	cols: "整图列数",
	rows: "整图行数",
	size: "每格 px",
	shiftX: "偏移 X",
	shiftY: "偏移 Y",
	distance: "每格距离",
	units: "单位"
}, Dg = "只读模式下无法放置队伍（另一个窗口正在使用助手）", Og = "只读模式下无法清除队伍位置（另一个窗口正在使用助手）", kg = "只读模式下无法移动队伍（另一个窗口正在使用助手）", Ag = "只读模式下无法修改（另一个窗口正在使用助手）", jg = "只读模式下无法删除（另一个窗口正在使用助手）", Mg = "点击地图放置队伍（按住 Alt 自由落点）", Ng = "点击地图放置队伍", Pg = "这张地图还没有要素图层", Fg = "放置队伍后显示附近", Ig = "附近范围内暂无地点，可调大范围", Lg = (e) => `已筛选 ${e} 个类别，范围内暂无结果`, Rg = (e) => `附近没有「${e}」`, zg = (e) => `${e}使用中 · 队伍位置暂不显示`, Bg = "按名称排列中，先切到手动顺序", Vg = "这张图只有这一层：整张并进别的图用「并入其他地图作为一层…」，挪位置用「移到…」", Hg = "只有一层的图才能并成别的图的一层，可以先把其他层拆出去", Ug = [
	"#8A3529",
	"#3A5A78",
	"#3E6B48",
	"#A6752B",
	"#6B4C7A",
	"#5B4B3E"
], Wg = .12, Gg = (e, t) => typeof e.color == "string" && e.color ? e.color : Ug[t % Ug.length];
function Kg(e) {
	return new Map(e.map((e, t) => [e.id, Gg(e.style, t)]));
}
function qg(e) {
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
function Jg(e, t = Wg, n = 200) {
	let r = Math.max(e.maxX - e.minX, n * .2), i = Math.max(e.maxY - e.minY, n * .2), a = Math.max(r, n), o = Math.max(i, n), s = (e.minX + e.maxX) / 2, c = (e.minY + e.maxY) / 2;
	return {
		minX: s - a / 2 - a * t,
		maxX: s + a / 2 + a * t,
		minY: c - o / 2 - o * t,
		maxY: c + o / 2 + o * t
	};
}
function Yg(e) {
	return e.type === "Polygon" ? [e.coordinates] : e.type === "MultiPolygon" ? e.coordinates : [];
}
var Xg = {
	sm: 3.5,
	md: 5,
	lg: 7
}, Zg = "#F8F5EE";
function Qg(e) {
	return .6 + .4 * Math.min(1, Math.max(0, e) / .6);
}
var $g = {
	sm: 2,
	md: 3.5,
	lg: 5.5
}, e_ = {
	pointSize: "sm",
	strokeWidth: "sm",
	fillOpacity: .15,
	strokeStyle: "solid",
	borderStyle: "solid"
};
function t_(e, t, n) {
	return {
		radius: Xg[t?.pointSize ?? e_.pointSize],
		color: Zg,
		weight: 1.5,
		fillColor: t?.color ?? e,
		fillOpacity: 1,
		opacity: Math.max(.3, n)
	};
}
var n_ = {
	weight: 1,
	opacity: .6,
	fill: .01
};
function r_(e, t, n, r = !1) {
	return r && !t?.strokeWidth ? {
		color: t?.color ?? e,
		weight: n_.weight,
		opacity: Math.min(n_.opacity, Math.max(.3, n)),
		...t?.strokeStyle === "dashed" ? { dashArray: "8 6" } : {}
	} : {
		color: t?.color ?? e,
		weight: $g[t?.strokeWidth ?? e_.strokeWidth],
		opacity: Math.min(.85, Math.max(.3, n)),
		...(t?.strokeStyle ?? e_.strokeStyle) === "dashed" ? { dashArray: "8 6" } : {}
	};
}
function i_(e, t, n = !1) {
	let r = t?.color ?? e, i = t?.borderStyle ?? e_.borderStyle, a = n && t?.fillOpacity === void 0;
	return {
		color: r,
		weight: a ? n_.weight : 1.5,
		opacity: a ? n_.opacity : .72,
		fillColor: r,
		fillOpacity: a ? n_.fill : t?.fillOpacity ?? e_.fillOpacity,
		...i === "dashed" ? { dashArray: "8 6" } : {},
		...i === "none" ? { stroke: !1 } : {}
	};
}
// src/ui/map-next/tool-draw.ts
var a_ = [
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
], o_ = [
	{
		mode: "select",
		label: "选择",
		icon: "cursor"
	},
	...a_.map((e) => ({
		mode: e.kind,
		label: e.label,
		icon: e.icon
	})),
	{
		mode: "tile",
		label: "图块",
		icon: "image"
	}
], s_ = {
	point: 1,
	line: 2,
	area: 3
}, c_ = {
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
}, l_ = {
	point: "place",
	line: "custom",
	area: "custom"
}, u_ = {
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
}, d_ = "困难地形", f_ = (e) => e.map((e) => ({
	name: Fo.find((t) => t.id === e).label,
	layer: "custom",
	wall: e
})), p_ = {
	point: [],
	line: f_(Fo.map((e) => e.id)),
	area: [...f_([
		"wall",
		"terrain",
		"oneway",
		"ethereal"
	]), {
		name: d_,
		layer: "custom",
		difficult: !0
	}]
}, m_ = (e) => [
	"common",
	"tactic",
	"custom"
].filter((t) => t !== "tactic" || p_[e].length > 0), h_ = (e, t, n) => t === "common" ? c_[e] : t === "tactic" ? p_[e] : n.map((t) => ({
	name: t,
	layer: l_[e]
})), g_ = (e, t) => c_[e].find((e) => e.name === t)?.layer ?? l_[e];
function __(e) {
	let t = e.trim();
	return t && [...t].length <= 16 ? t : null;
}
var v_ = (e) => e ? e.type === "Point" || e.type === "MultiPoint" ? "point" : e.type === "LineString" || e.type === "MultiLineString" ? "line" : e.type === "Polygon" || e.type === "MultiPolygon" ? "area" : null : null;
function y_(e, t) {
	let n = new Set(c_[e].map((e) => e.name)), r = [];
	for (let i of t) i.kind === e && i.category && !n.has(i.category) && !(i.difficult && i.category === d_) && !r.includes(i.category) && r.push(i.category);
	return r;
}
var b_ = {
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
}, x_ = (e) => b_[e].map((e) => Ug[e]), S_ = (e) => e === "point" ? {
	color: x_("point")[0],
	pointSize: "md"
} : e === "line" ? {
	color: x_("line")[0],
	strokeWidth: "md",
	strokeStyle: "solid"
} : {
	color: x_("area")[0],
	fillOpacity: .3,
	borderStyle: "solid"
}, C_ = (e) => `新${e}`;
function w_(e, t) {
	let n = 0;
	for (let r of t) {
		let t = r.startsWith(`${e} `) && /^\d+$/.test(r.slice(e.length + 1)) ? Number(r.slice(e.length + 1)) : 0;
		t > n && (n = t);
	}
	return `${e} ${n + 1}`;
}
var T_ = (e, t) => t >= s_[e];
function E_(e, t) {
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
function D_(e, t, n, r) {
	if (!n || r || !e || e.type === 0) return {
		pt: t,
		snapped: !1
	};
	let i = ct(e, t, "vertex"), a = bt(e, x(e, t));
	return {
		pt: Math.hypot(i.x - t.x, i.y - t.y) <= Math.hypot(a.x - t.x, a.y - t.y) ? i : a,
		snapped: !0
	};
}
var O_ = (e, t) => e <= (t ? 18 : 12), k_ = (e) => e === "door" || e === "secret" || e === "window";
function A_(e, t) {
	let n = tt({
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
	}), r = A(null), i = k(""), a = (t) => {
		let n = e.current;
		n && (r.value = {
			owner: je().owner?.ownerKey ?? "",
			scene: n._id,
			level: e.level?._id ?? null,
			preset: t
		});
	}, o = () => {
		r.value = null, i.value = "";
	};
	function s(r, i, a) {
		if (a.alt) return r;
		let o = n.snapEnds ? Go(t().walls(), r, a.zoom, a.chain.slice(0, 1)) : null;
		if (o) return o;
		let s = a.grid ? e.gridOn : null;
		return s && s.type !== 0 && !(k_(i) && Ko(t().walls(), r, 12 / a.zoom)) ? ct(s, r, "vertex") : r;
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
function j_(e, t, n, r = (e) => new Worker(e, { type: "module" })) {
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
var M_ = {
	x: 1,
	y: 1
};
function N_(e, t, n) {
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
function P_(e, t, n) {
	let { cos: r, sin: i, corner: a } = N_(t.width, t.height, n), o = (e.x - (n.offset?.x ?? 0)) / n.x + a.x - t.width / 2, s = (e.y - (n.offset?.y ?? 0)) / n.y + a.y - t.height / 2;
	return {
		x: t.width / 2 + r * o - i * s,
		y: t.height / 2 + i * o + r * s
	};
}
var F_ = (e) => !!e && (e.gridType === "hex-horizontal" || e.gridType === "hex-vertical") && (e.confidence ?? 0) >= .3 && e.cellSize > 0;
function I_(e, t, n, r) {
	let i = e.gridType === "hex-vertical" ? r === 3 ? 3 : 2 : r === 5 ? 5 : 4, a = e.mapStretch ?? M_, o = i === 2 || i === 4 ? {
		i: 1,
		j: 1
	} : {
		i: 0,
		j: 0
	}, s = he({
		type: i,
		size: e.cellSize,
		exact: {
			type: i,
			size: e.cellSize,
			x: 0,
			y: 0,
			stretchX: 1,
			stretchY: 1,
			rotation: 0
		}
	}, o), c = P_({
		x: e.offsetX - s.x,
		y: e.offsetY - s.y
	}, t, a), l = n.width / t.width, u = n.height / t.height;
	return et(ye({
		type: i,
		size: e.cellSize,
		x: c.x * l,
		y: c.y * u,
		stretchX: l / a.x,
		stretchY: u / a.y,
		rotation: a.rotation ?? 0
	}));
}
// src/core/map/grid-detect/grayImage.ts
function L_(e, t, n, r, i = document.createElement("canvas")) {
	let a = Math.min(1, r / Math.max(t, n)), o = Math.max(1, Math.round(t * a)), s = Math.max(1, Math.round(n * a));
	i.width = o, i.height = s;
	let c = R_(i);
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
function R_(e) {
	return typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas, e.getContext("2d", { willReadFrequently: !0 });
}
// src/ui/map-next/grid-picture.ts
var z_ = 2048;
async function B_(e) {
	let t = new Image();
	t.crossOrigin = "anonymous", t.src = e;
	try {
		await t.decode();
		let e = t.naturalWidth, n = t.naturalHeight;
		if (e < 64 || n < 64) return null;
		let r = L_(t, e, n, z_);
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
var V_ = 2e3, H_ = [
	"尺",
	"米",
	"里",
	"公里",
	"格"
], U_ = {
	size: "请输入 10 到 2000 之间的整数",
	cells: "请输入 1 到 500 之间的数字",
	shift: "偏移量需为整数（单位：像素）",
	distance: "每格距离必须大于 0",
	units: "请填写距离单位（最多 6 字）"
}, W_ = [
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
], G_ = (e) => W_.find((t) => t.id === e) ?? W_[0], K_ = (e) => W_[(W_.findIndex((t) => t.id === e) + 1) % W_.length].id, q_ = (e, t) => (e % t + t) % t, J_ = (e) => e === 0 ? 0 : e, Y_ = (e) => Math.round(e * 10) / 10, X_ = (e) => Math.min(V_, Math.max(10, Math.round(e)));
function Z_(e, t) {
	let n = Math.min(t.w, t.h);
	return n >= 4 * e ? 4 : n >= 2 * e ? 2 : 1;
}
var Q_ = (e) => ({
	x: J_(Math.round(q_(e.ax, e.size) + (e.ox ?? 0))),
	y: J_(Math.round(q_(e.ay, e.size) + (e.oy ?? 0)))
}), $_ = (e) => {
	let t = Q_(e);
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
function ev(e) {
	let t = fe($_(e));
	return {
		x: e.ax - q_(e.ax, e.size) + t.x,
		y: e.ay - q_(e.ay, e.size) + t.y
	};
}
var tv = (e) => {
	let t = Q_(e);
	return {
		type: 1,
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		distance: e.distance,
		units: e.units.trim()
	};
};
function nv(e, t) {
	let n = Math.min(e.w, e.h), r = !!t && t.calibrated && t.type === 1, i = !!t && t.size >= 24 && t.size <= Math.max(24, n / 4), a = X_(r || i ? t.size : Math.min(120, Math.max(32, Math.round(n / 16)))), o = t ? fe(t) : {
		x: 0,
		y: 0
	}, s = r ? {
		x: q_(o.x, a),
		y: q_(o.y, a)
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
function rv(e, t) {
	let n = ev(e), r = Z_(e.size, t);
	return {
		x0: n.x,
		y0: n.y,
		x1: n.x + r * e.size,
		y1: n.y + r * e.size
	};
}
var iv = {
	top: 76,
	left: 44,
	bottom: 28,
	right: 44
}, av = (e, t) => Y_(t.w / e.size), ov = (e, t) => Y_(t.h / e.size), sv = (e, t) => {
	let n = Q_(e);
	return {
		cols: av(e, t).toFixed(1),
		rows: ov(e, t).toFixed(1),
		size: String(e.size),
		shiftX: String(n.x),
		shiftY: String(n.y),
		distance: String(e.distance),
		units: e.units
	};
};
function cv(e) {
	let t = {}, n = Number(e.size);
	(!e.size.trim() || !Number.isInteger(n) || n < 10 || n > 2e3) && (t.size = U_.size);
	for (let n of ["cols", "rows"]) {
		let r = Number(e[n]);
		(!e[n].trim() || !Number.isFinite(r) || r < 1 || r > 500 || Math.abs(r * 10 - Math.round(r * 10)) > 1e-6) && (t[n] = U_.cells);
	}
	for (let n of ["shiftX", "shiftY"]) /^-?\d+$/.test(e[n].trim()) || (t[n] = U_.shift);
	let r = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(r) || r <= 0 || Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) && (t.distance = U_.distance);
	let i = e.units.trim();
	return (!i || i.length > 6) && (t.units = U_.units), t;
}
function lv(e, t, n, r) {
	let i = Number(n);
	if (t === "size") return {
		...e,
		size: X_(i)
	};
	if (t === "cols") return {
		...e,
		size: X_(r.w / i),
		ax: 0,
		ay: 0
	};
	if (t === "rows") return {
		...e,
		size: X_(r.h / i),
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
var uv = (e, t) => ({
	...e,
	size: X_(t.size),
	ax: 0,
	ay: 0
}), dv = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n
});
function fv(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	return {
		...e,
		size: X_(i / Math.max(1, r))
	};
}
function pv(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	if (!(i >= e.size)) return e;
	let a = t === "x" ? r.x - n.x : r.y - n.y;
	return {
		...e,
		size: X_(e.size * (i + a) / i)
	};
}
function mv(e, t, n) {
	let r = n ? 5 : 1;
	return t === "ArrowLeft" ? dv(e, -r, 0) : t === "ArrowRight" ? dv(e, r, 0) : t === "ArrowUp" ? dv(e, 0, -r) : t === "ArrowDown" ? dv(e, 0, r) : t === "+" || t === "=" ? {
		...e,
		size: X_(e.size + 1)
	} : t === "-" || t === "_" ? {
		...e,
		size: X_(e.size - 1)
	} : null;
}
var hv = (e, t) => {
	let n = Q_(e), r = Q_(t);
	return e.size === t.size && n.x === r.x && n.y === r.y && e.distance === t.distance && e.units === t.units;
}, gv = 2e3, _v = 1.5, vv = (e) => Math.round(e * 100) / 100, yv = (e) => Math.min(gv, Math.max(10, e)), bv = (e) => e === 2 || e === 3;
function xv(e) {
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
function Sv(e, t, n) {
	let r = xv({
		exact: e,
		ox: 0,
		oy: 0
	}), i = he(r, {
		i: t,
		j: n
	}), { w: a, h: o } = D(r);
	return bv(e.type) ? {
		x: i.x,
		y: i.y + o / 4
	} : {
		x: i.x + a / 4,
		y: i.y
	};
}
var Cv = (e, t) => {
	let n = I(e, t);
	return {
		x: n.x + e.x,
		y: n.y + e.y
	};
};
function wv(e) {
	let t = xv({
		exact: e,
		ox: 0,
		oy: 0
	}), n = x(t, {
		x: 0,
		y: 0
	}), r = null, i = Infinity;
	for (let t = n.i - 1; t <= n.i + 3; t++) for (let a = n.j - 1; a <= n.j + 3; a++) {
		let n = Cv(e, Sv(e, t, a));
		if (n.x < -.5 || n.y < -.5) continue;
		let o = n.x + n.y;
		o < i && (i = o, r = n);
	}
	return r ?? Cv(e, Sv(e, 0, 0));
}
function Tv(e, t) {
	let n = xv(e), r = x(n, t), i = null, a = Infinity;
	for (let n = r.i - 2; n <= r.i + 2; n++) for (let o = r.j - 2; o <= r.j + 2; o++) {
		let r = Cv(e.exact, Sv(e.exact, n, o));
		if (r.x < -.5 || r.y < -.5) continue;
		let s = Math.hypot(r.x - t.x, r.y - t.y);
		s < a && (a = s, i = r);
	}
	return i ?? wv(e.exact);
}
function Ev(e, t) {
	let n = {
		...e,
		x: 0,
		y: 0
	}, r = I(n, Sv(n, 1, 1));
	return {
		...e,
		x: t.x - r.x,
		y: t.y - r.y
	};
}
function Dv(e) {
	let t = e.baseX ?? 0, n = e.baseY ?? 0, r = e.exact ?? {
		type: e.type,
		size: le(e),
		x: e.shiftX - t,
		y: e.shiftY - n,
		stretchX: 1,
		stretchY: 1,
		rotation: 0
	}, i = wv(r);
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
function Ov(e, t) {
	return {
		exact: Ev({
			type: e,
			size: yv(t.size),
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
var kv = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n,
	exact: {
		...e.exact,
		x: e.exact.x + t,
		y: e.exact.y + n
	}
});
function Av(e, t) {
	let n = vv(yv(t)), r = n / e.exact.size;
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
function jv(e) {
	let t = I(e, bv(e.type) ? {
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
function Mv(e, t = 4) {
	let { w: n, h: r } = D(xv(e)), i = I(e.exact, bv(e.exact.type) ? {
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
function Nv(e, t, n = 4) {
	let r = jv(e.exact), i = (t.x - e.ax) * r.x + (t.y - e.ay) * r.y, a = Mv(e, n), o = Math.hypot(a.x - e.ax, a.y - e.ay);
	return i > 0 && o > 0 ? Av(e, e.exact.size * i / o) : e;
}
function Pv(e, t, n, r) {
	let i = {
		x: t.x - e.ax,
		y: t.y - e.ay
	}, a = {
		x: n.x - e.ax,
		y: n.y - e.ay
	}, o = i.x * i.x + i.y * i.y;
	if (!(o > 0)) return e;
	if (r) return Av(e, e.exact.size * (a.x * i.x + a.y * i.y) / o);
	let s = {
		stretchX: 1,
		stretchY: 1,
		rotation: e.exact.rotation
	}, c = Ge(s, i), l = Ge(s, a), u = e.exact.size / 2, d = Math.abs(c.x) > u ? l.x / c.x : 1, f = Math.abs(c.y) > u ? l.y / c.y : 1, p = bv(e.exact.type);
	if (!(d > 0) || !(f > 0)) return e;
	let m = e.exact.size * (p ? d : f);
	if (m < 10 || m > 2e3) return e;
	let h = e.exact.stretchX * d / (e.exact.stretchY * f);
	if (h > _v || h < 1 / _v) return e;
	let g = Ge(s, {
		x: e.exact.x - e.ax,
		y: e.exact.y - e.ay
	}), _ = I(s, {
		x: g.x * d,
		y: g.y * f
	});
	return {
		...e,
		exact: ye({
			...e.exact,
			stretchX: e.exact.stretchX * d,
			stretchY: e.exact.stretchY * f,
			x: e.ax + _.x,
			y: e.ay + _.y
		})
	};
}
var Fv = (e, t) => {
	let n = Ge(e.exact, {
		x: t.x - e.ax,
		y: t.y - e.ay
	});
	return Math.hypot(n.x, n.y) >= 2 * e.exact.size - .5;
}, Iv = (e, t) => ct(xv(e), t, "vertex");
function Lv(e, t) {
	let n = [], r = Math.max(1, le(e) / 20), i = (e, t) => Math.hypot(e.x - t.x, e.y - t.y) < r;
	for (let a = 0; a < 12; a++) {
		let s = a * Math.PI / 6, c = o(e, x(e, {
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
var Rv = (e) => String(Math.round(e * 10) / 10 || 0);
function zv(e) {
	let t = et(e.exact);
	return {
		size: Rv(e.exact.size),
		shiftX: Rv(t.x + e.ox),
		shiftY: Rv(t.y + e.oy),
		distance: String(e.distance),
		units: e.units
	};
}
function Bv(e, t, n) {
	let r = {}, i = /^-?\d+(\.\d)?$/, a = Number(e.size);
	(!i.test(e.size.trim()) || a < 10 || a > 2e3) && (r.size = "请输入 10 到 2000 之间的数（最多一位小数）");
	for (let t of ["shiftX", "shiftY"]) i.test(e[t].trim()) || (r[t] = "偏移量最多一位小数（单位：像素）");
	let o = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(o) || o <= 0 || Math.abs(o * 100 - Math.round(o * 100)) > 1e-6) && (r.distance = t.distance);
	let s = e.units.trim();
	return (!s || s.length > n) && (r.units = t.units), r;
}
function Vv(e, t, n) {
	let r = Number(n);
	if (t === "size") return Av(e, r);
	if (t === "shiftX" || t === "shiftY") {
		let n = et(e.exact), i = t === "shiftX" ? {
			x: r - e.ox - n.x,
			y: 0
		} : {
			x: 0,
			y: r - e.oy - n.y
		};
		return kv(e, i.x, i.y);
	}
	return t === "distance" ? {
		...e,
		distance: r
	} : {
		...e,
		units: n
	};
}
function Hv(e, t, n, r, i) {
	let a = r ? 5 : 1;
	if (!i && t === "ArrowLeft") return kv(e, -a, 0);
	if (!i && t === "ArrowRight") return kv(e, a, 0);
	if (!i && t === "ArrowUp") return kv(e, 0, -a);
	if (!i && t === "ArrowDown") return kv(e, 0, a);
	let o = i ? .1 : 1;
	return n === "Equal" || n === "NumpadAdd" || t === "+" || t === "=" ? Av(e, e.exact.size + o) : n === "Minus" || n === "NumpadSubtract" || t === "-" || t === "_" ? Av(e, e.exact.size - o) : null;
}
var Uv = (e) => et(ye(e.exact));
function Wv(e, t) {
	let n = Uv(e), r = Uv(t), i = (e, t) => Math.abs(e - t) < .005;
	return n.type === r.type && i(n.size, r.size) && i(n.x, r.x) && i(n.y, r.y) && Math.abs(n.stretchX - r.stretchX) < 1e-5 && Math.abs(n.stretchY - r.stretchY) < 1e-5 && Math.abs(n.rotation - r.rotation) < 1e-4 && e.distance === t.distance && e.units === t.units;
}
// src/ui/map-next/grid-tool.ts
var Gv = [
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
], Kv = 40;
function qv(e) {
	let t = c(), n = Me(), r = _t(), i = L(() => ({
		w: t.current?.width ?? 0,
		h: t.current?.height ?? 0
	})), a = k("square"), o = "square", s = k(null), l = k(null), u = A(null), d = k(null), f = k(!0), p = k("orange"), m = k(!1), h = 1, g = k("equidistant");
	function _(e) {
		g.value = e, S();
	}
	let v = A([]), y = k(0), b = () => ({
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
		a.value = e.kind, o = e.left, g.value = e.diagonals, s.value = e.calib ? { ...e.calib } : null, l.value = s.value ? sv(s.value, i.value) : null, u.value = e.hex, d.value = e.hex ? zv(e.hex) : null;
	}
	let w = (e) => {
		let t = v.value[e];
		return t ? (y.value = e, C(t), j.value !== "running" && (j.value = "idle"), !0) : !1;
	}, T = () => w(y.value - 1), ee = () => w(y.value + 1), E = L(() => a.value === "rows" || a.value === "cols"), ne = L(() => a.value === "square" ? l.value ? cv(l.value) : {} : E.value && d.value ? Bv(d.value, {
		distance: U_.distance,
		units: U_.units
	}, 6) : {}), D = L(() => {
		let e = v.value[0];
		return e ? a.value !== e.kind || g.value !== e.diagonals ? !0 : a.value === "square" ? !!s.value && !!e.calib && !hv(s.value, e.calib) : E.value ? !!u.value && !!e.hex && !Wv(u.value, e.hex) : !1 : !1;
	}), re = L(() => e.active() && !Object.keys(ne.value).length && (a.value === "none" || !t.gridOn || D.value)), ie = L(() => e.active() ? a.value === "none" ? "none" : E.value ? u.value ? xv(u.value) : null : s.value ? {
		type: 1,
		distance: s.value.distance,
		units: s.value.units,
		visible: !0,
		calibrated: !0,
		...$_(s.value)
	} : null : null), ae = L(() => G_(p.value)), oe = () => {
		let e = t.grid;
		return !!e && e.type !== 0 && (e.calibrated || e.visible);
	}, O = L(() => {
		let e = t.current?._id;
		return e ? Gh[e] ?? oe() : !1;
	}), se, ce = !1;
	function le(e) {
		let n = t.current?._id;
		n && (ce = !0, Kh(n, e));
	}
	let ue = (e) => {
		s.value = e, l.value = sv(e, i.value);
	}, de = (e) => {
		u.value = e, d.value = zv(e);
	};
	function fe(e, t) {
		if (!s.value || !l.value) return;
		let n = {
			...l.value,
			[e]: t
		};
		l.value = n, cv(n)[e] || (s.value = lv(s.value, e, t, i.value), l.value = {
			...sv(s.value, i.value),
			[e]: t
		});
	}
	function pe(e, t) {
		if (!u.value || !d.value) return;
		let n = {
			...d.value,
			[e]: t
		};
		d.value = n, Bv(n, {
			distance: U_.distance,
			units: U_.units
		}, 6)[e] || (u.value = Vv(u.value, e, t), d.value = {
			...zv(u.value),
			[e]: t
		});
	}
	function me(e) {
		if (e === a.value) return;
		if (j.value === "running" && Oe(), e === "none") {
			o = a.value, a.value = e, j.value !== "running" && (j.value = "idle"), S();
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
			a: ev(s.value),
			distance: s.value.distance,
			units: s.value.units,
			ox: s.value.ox ?? 0,
			oy: s.value.oy ?? 0
		} : null;
		r && (e === "rows" || e === "cols") && de(Ov(e === "rows" ? h === 3 ? 3 : 2 : h === 5 ? 5 : 4, r)), r && e === "square" && n && ue({
			size: Math.min(2e3, Math.max(10, Math.round(r.size))),
			ax: r.a.x,
			ay: r.a.y,
			distance: r.distance,
			units: r.units || "尺",
			...r.ox || r.oy ? {
				ox: r.ox,
				oy: r.oy
			} : {}
		}), a.value = e, j.value !== "running" && (j.value = "idle"), S();
	}
	let he = (e, t) => {
		s.value && ue(dv(s.value, e, t));
	}, ge = (e, t) => {
		u.value && de(kv(u.value, e, t));
	}, _e = (e, t) => de(Nv(e, t)), ve = (e, t, n) => de(Pv(e, t, n, f.value));
	function ye(e, t, n, r) {
		if (a.value === "square" && s.value && !r) {
			let t = mv(s.value, e, n);
			if (!t) return !1;
			ue(t);
		} else if (E.value && u.value) {
			let i = Hv(u.value, e, t, n, r);
			if (!i) return !1;
			de(i);
		} else return !1;
		return S(), !0;
	}
	function xe() {
		let e = v.value[0];
		e && (Oe(), C(e), j.value = "idle", S());
	}
	let Se = (e) => {
		p.value = e;
	}, Ce = () => {
		p.value = K_(p.value);
	}, we = () => {
		m.value = !m.value;
	}, Te = L(() => {
		let n = t.current, r = t.level;
		if (!e.active() || a.value !== "square" || !n || !r || t.gridOn || D.value) return null;
		let o = St(t.mapSources, n._id, r._id, "base").find((e) => e.reader === "image");
		if (!o || !i.value.w || !i.value.h) return null;
		let s = te(o.name, i.value.w, i.value.h);
		return s ? {
			...s,
			fileName: o.name
		} : null;
	});
	function Ee() {
		let e = Te.value;
		e && s.value && (ue(uv(s.value, e)), S());
	}
	let j = k("idle"), M = k(!1), De = null, N = 0;
	function Oe() {
		De?.abort(), De = null, j.value === "running" && (j.value = "idle");
	}
	async function ke(e, r) {
		if (t.base.kind !== "image") return null;
		let i = await t.levelImage(e, r, { player: !1 });
		if (i.state === "asset") {
			let e = n.svc().assets.borrow(i.src);
			try {
				let t = await e.url;
				return t ? await B_(t) : null;
			} finally {
				e.release();
			}
		}
		if (i.state !== "cached" && i.state !== "fetched") return null;
		let a = URL.createObjectURL(i.blob);
		try {
			return await B_(a);
		} finally {
			URL.revokeObjectURL(a);
		}
	}
	async function Ae() {
		let r = t.current, i = t.level;
		if (!e.active() || !E.value || !r || !i || De) return;
		let o = De = new AbortController();
		S(), N = y.value, j.value = "running", M.value = !1;
		let s = () => De === o && !o.signal.aborted && e.active() && t.current?._id === r._id && t.level?._id === i._id;
		try {
			let e = await ke(r._id, i._id);
			if (!s()) return;
			if (!e) {
				j.value = "unreadable";
				return;
			}
			let t = {
				width: r.width ?? 0,
				height: r.height ?? 0
			}, c = await j_(n.svc().mapContent.fileUrl("map-reader-worker.js"), e, o.signal);
			if (!s() || !u.value) return;
			if (!F_(c)) {
				j.value = "notfound";
				return;
			}
			let l = u.value, d = a.value === "rows", f = I_(c, e.size, t, h), p = Tv({
				...l,
				exact: f
			}, {
				x: l.ax,
				y: l.ay
			});
			de({
				...l,
				exact: f,
				ax: p.x,
				ay: p.y
			}), a.value = f.type < 4 ? "rows" : "cols", j.value = a.value === "rows" === d ? "found" : "switched", S();
		} catch (e) {
			if (!s()) return;
			console.warn("[trpg-assistant] 自动对齐没跑成", e), j.value = "notfound";
		} finally {
			De === o && (De = null, j.value === "running" && (j.value = "idle"));
		}
	}
	let je = () => {
		w(N);
	}, Ne = () => {
		M.value = !0, j.value = "idle";
	};
	function Pe() {
		let n = t.current?._id, r = t.grid;
		h = r?.type ?? 1, g.value = r?.diagonals ?? "equidistant";
		let o = nv(i.value, r);
		if (s.value = o, l.value = sv(o, i.value), r && r.type >= 2) {
			let e = Dv({
				...r,
				distance: r.calibrated ? r.distance : 5,
				units: r.calibrated && r.units.trim() ? r.units : "尺"
			});
			a.value = r.type < 4 ? "rows" : "cols", de(e);
		} else a.value = "square", u.value = null, d.value = null;
		v.value = [b()], y.value = 0, p.value = "orange", m.value = !1, f.value = !0, j.value = "idle", M.value = !1, e.fold(e.narrow());
		let c = rv(o, i.value), _ = o.size;
		if (u.value) {
			let e = u.value, t = Mv(e);
			c = {
				x0: Math.min(e.ax, t.x),
				y0: Math.min(e.ay, t.y),
				x1: Math.max(e.ax, t.x),
				y1: Math.max(e.ay, t.y)
			}, _ = e.exact.size;
		}
		setTimeout(() => {
			e.active() && e.focus(c, _, u.value ? {
				...iv,
				top: iv.top + Kv,
				bottom: iv.bottom + Kv
			} : iv);
		}, 240), ce = !1, se = n ? Gh[n] : void 0, n && !O.value && Kh(n, !0);
	}
	function Fe() {
		Oe();
		let e = t.current?._id;
		e && !ce && (se === void 0 ? qh(e) : Kh(e, se)), s.value = null, l.value = null, u.value = null, d.value = null, v.value = [], y.value = 0, m.value = !1, j.value = "idle";
	}
	async function Ie() {
		if (!re.value || t.readOnly) return;
		Oe();
		let n = t.undoMark();
		try {
			if (a.value === "none") t.setGrid({ type: 0 });
			else if (a.value === "square") {
				if (!s.value) return;
				t.setGrid({
					...tv(s.value),
					...g.value === (t.grid?.diagonals ?? "equidistant") ? {} : { diagonals: g.value }
				});
			} else {
				let e = u.value;
				if (!e) return;
				let n = Uv(e);
				t.setGrid({
					...be(n, {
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
		setKind: me,
		isHex: E,
		diagonals: g,
		setDiagonals: _,
		calib: s,
		calibText: l,
		hex: u,
		hexText: d,
		errors: ne,
		touched: D,
		canApply: re,
		preview: ie,
		previewStyle: ae,
		lineColorId: p,
		moreOpen: m,
		locked: f,
		gridShown: O,
		setGridShown: le,
		setCalibField: fe,
		setHexField: pe,
		setCalib: ue,
		setHex: de,
		dragAnchor: he,
		dragHexAnchor: ge,
		dragHexEnd: _e,
		dragHexCorner: ve,
		record: S,
		undo: T,
		redo: ee,
		key: ye,
		reset: xe,
		setLineColor: Se,
		cycleLineColor: Ce,
		toggleMore: we,
		filenameGrid: Te,
		applyFilenameGrid: Ee,
		auto: j,
		tipClosed: M,
		startAuto: Ae,
		stopAuto: Oe,
		revertAuto: je,
		closeTip: Ne,
		enter: Pe,
		leave: Fe,
		apply: Ie,
		nearestCorner: Iv
	};
}
// src/ui/map-next/tool-measure.ts
var Jv = (e) => {
	let t = 0;
	for (let n = 1; n < e.length; n++) t += Math.hypot(e[n].x - e[n - 1].x, e[n].y - e[n - 1].y);
	return t;
}, Yv = (e, t) => t > 0 ? `占图宽 ${(e / t * 100).toFixed(1)}%` : "比例未校准";
function Xv(e, t, n, r, i = null) {
	if (e.length < 2) return "";
	if (t && i && i.from !== i.to) {
		let n = t.distance || 5, r = uc(t, e, t.diagonals ?? "equidistant", () => 1, !1, e.map((t, r) => (r === e.length - 1 ? i.to : i.from) / n)).cells;
		return `${h(r, t)}（高差 ${Math.abs(i.to - i.from)}）`;
	}
	return t ? h(dc(t, e), t, r) : Yv(Jv(e), n);
}
function Zv(e, t, n, r) {
	return n ? h(dc(n, [e, t]), n).replace(/^≈ /, "") : `${(Math.hypot(t.x - e.x, t.y - e.y) / Math.max(1, r) * 100).toFixed(1)}%`;
}
function Qv(e, t, n) {
	let r = [];
	for (let i = 1; i < e.length; i++) {
		let a = i === 1 ? "起点" : `拐点${i - 1}`, o = i === e.length - 1 ? "终点" : `拐点${i}`;
		r.push(`${"①②③④⑤⑥⑦⑧⑨⑩"[i - 1] ?? `(${i})`} ${a} → ${o}：${Zv(e[i - 1], e[i], t, n)}`);
	}
	return r;
}
// src/ui/map-next/lit-pins.ts
var $v = A(null), ey = (e, t) => {
	$v.value = {
		scene: e,
		ids: new Set(t),
		seen: !1
	};
}, ty = () => $v.value ? ($v.value = null, !0) : !1, ny = (e) => (e.meta?.group ?? []).join("\0");
function ry(e, t) {
	let n = e.find((e) => e.id === t), r = n?.meta?.exclusive;
	return !n || !r ? [] : e.filter((e) => e.id !== t && e.meta?.exclusive === r && ny(e) === ny(n)).map((e) => e.id);
}
function iy(e) {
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
var ay = {
	place: "point",
	road: "line",
	river: "line",
	region: "area",
	terrain: "area"
};
function oy(e) {
	if (e.kind && ay[e.kind]) return ay[e.kind];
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
var sy = (e) => e.meta?.geometry !== "no";
function cy(e, t) {
	return {
		id: e.id,
		name: e.name,
		geom: oy(e),
		color: t,
		count: e.count === void 0 ? e.features.length : e.count
	};
}
var ly = {
	point: "map-pin",
	line: "path",
	area: "polygon"
}, uy = (e) => e.normalize("NFKC").trim().toLowerCase(), dy = (e, t) => de(e, t) || "未命名";
function fy(e, t) {
	let n = dt(e, t), r = ve(e, t), i = ze(e, t, "");
	return {
		key: Fe(e.id, t.id),
		name: dy(e, t),
		...r !== null && r !== dy(e, t) ? { text: r } : {},
		...n ? {
			icon: n.icon,
			iconLevel: n.level
		} : {},
		...i ? { color: i } : {}
	};
}
var py = (e, t) => {
	let n = uy(t);
	return !n || uy(e).includes(n);
};
function my(e, t) {
	let n = Te(e.style.categoryIcons?.[t.id]);
	return {
		id: t.id === "未分类" ? null : t.id,
		name: t.name,
		count: t.count,
		...n ? { icon: n } : {},
		...t.color && !u(t) ? { color: t.color } : {}
	};
}
var hy = (e, t) => Xe(e, t ?? "未分类");
function gy(e, t) {
	if (e.name) return e.name;
	if (/^(data|blob):/.test(e.src)) return "内嵌的图片";
	let n = (e.src.split("/").pop() ?? "").trim();
	return n ? /^[0-9a-f]{32,}(\.\w+)?$/i.test(n) ? t(e.src) ?? "图库里的图" : n : "没有贴图";
}
var _y = "场景物件", vy = "数据图层", yy = (e) => `grp:${e.join("\0")}`;
function by(e, t) {
	let n = e.filter(sy), r = !!uy(t.q), i = (e) => t.found?.get(e) ?? t.open.has(e), a = (e) => t.found?.get(e) === !1, o = new Map(n.map((e) => [e.id, e])), s = /* @__PURE__ */ new Map(), c = (e) => {
		let n = s.get(e);
		return n || (n = Ve(e, t.hidden), s.set(e, n)), n;
	}, l = (e, n, r) => {
		let o = cy(e, t.colors.get(e.id) ?? ""), s = f(e), l = c(e), u = !!uy(n), d = (r, i, a) => r.filter((t) => i || py(dy(e, t), n)).map((n) => {
			let r = fy(e, n);
			return {
				kind: "item",
				key: r.key,
				layerId: e.id,
				item: r,
				ind: a,
				...M(e, n, t.hidden)
			};
		}), p = (r, o, s) => {
			let c = hy(e.id, r.id), f = o || py(r.name, n), m = i(c), h = m || u && !f ? [...r.children.flatMap((e) => p(e, f, s + 1)), ...d(r.own, f, s + 1)] : [];
			if (u && !f && !h.length) return [];
			let g = m || h.length > 0;
			return g && !h.length && h.push({
				kind: "empty",
				key: `empty:${c}`,
				text: "这一类没有要素"
			}), a(c) ? [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: my(e, r),
				open: !1,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}] : [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: my(e, r),
				open: g,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}, ...h];
		}, m = py(o.name, n), h = i(e.id), g = h || u && !m ? [...s.top.flatMap((e) => p(e, m, r + 1)), ...d(s.loose, m, r + 1)] : [];
		return u && !m && !g.length ? [] : (h && !g.length && g.push({
			kind: "empty",
			key: `empty:${e.id}`,
			text: "这一层没有要素"
		}), [{
			kind: "layer",
			key: `layer:${e.id}`,
			row: o,
			open: !a(e.id) && (h || u && !m),
			tri: l.layer,
			hasCats: s.top.length > 0,
			ind: r,
			exclusive: !!e.meta?.exclusive
		}, ...a(e.id) ? [] : g]);
	}, u = (e) => {
		let t = e.map((e) => c(o.get(e)).layer);
		return !t.length || t.every((e) => e === "on") ? "on" : t.every((e) => e === "off") ? "off" : "mixed";
	}, d = iy(n), p = !!t.tiles && t.tiles.rows.length > 0 || !!t.pins && t.pins.rows.length > 0, m = [...d.groups], h = m.find((e) => e.name === "场景物件" && e.path.length === 1);
	p && !h && (h = {
		name: _y,
		path: [_y],
		layers: [],
		children: []
	}, m.push(h)), h && d.root.length && m.unshift({
		name: vy,
		path: [vy],
		layers: d.root,
		children: []
	});
	let g = h ? [] : d.root, _ = [], v = (e) => [...e.layers, ...e.children.flatMap(v)], y = (e) => {
		let n = t.tiles, o = n.hiddenKey, s = (e) => py(e, t.q), c = n.rows.filter((e) => !r || s(e.name) || s("图块"));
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
	}, b = (e) => {
		let n = t.pins;
		if (!n || !n.rows.length) return [];
		let o = (e) => py(e, t.q), s = n.rows.filter((e) => !r || o(e.name) || o("笔记图钉"));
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
	}, x = (e, n) => {
		let i = v(e), s = r && py(e.name, t.q), c = e.layers.flatMap((e) => l(o.get(e), s ? "" : t.q, n + 1)), d = [], f = _.length;
		for (let t of e.children) x(t, n + 1);
		d.push(..._.splice(f));
		let m = h === e && p ? [...t.tiles && t.tiles.rows.length ? y(n + 1) : [], ...b(n + 1)] : [];
		if (r && !s && !c.length && !d.length && !m.length) return;
		let g = yy(e.path), S = !a(g) && (!t.closedGroups?.has(g) || r), C = e.layers.some((e) => o.get(e)?.meta?.exclusive);
		_.push({
			kind: "group",
			key: g,
			name: e.name,
			path: e.path,
			ind: n,
			open: S,
			tri: u(i),
			layerIds: i,
			exclusive: C,
			scene: h === e
		}), S && _.push(...c, ...d, ...m);
	};
	for (let e of m) x(e, 0);
	for (let e of g) _.push(...l(o.get(e), t.q, 0));
	return _;
}
function xy(e, t, n) {
	if (!n.size) return null;
	if (t) {
		if (n.has(e.id)) return "above";
		for (let r = t.parent; r; r = r.parent) if (n.has(hy(e.id, r.id))) return "above";
	}
	return n.has(t ? hy(e.id, t.id) : e.id) ? "own" : null;
}
// src/ui/map-next/tile-tools.ts
var Sy = /^(trpg-asset\/|https?:|data:|blob:)/, Cy = F("map-tile-tools", () => {
	let e = c(), t = Ty(), r = _t(), i = Me(), a = tt({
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
	}), o = k(null), l = k(null);
	function u(t) {
		let n = e.tileOf(t.id)?.name;
		return gy({
			src: t.src,
			...typeof n == "string" && n.trim() ? { name: n.trim() } : {}
		}, e.assetNameOf);
	}
	let d = L(() => t.active === "draw" && t.dMode === "tile"), f = L(() => {
		let t = e.selected;
		return t && t.kind === "tile" ? e.sceneTiles.find((e) => e.id === t.id) ?? null : null;
	}), p = L(() => t.active === "draw" && t.dMode === "select" && !!f.value && !e.readOnly), h = L(() => e.cellPx), _ = L(() => e.current ? w(e.current) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	});
	async function v(e, t = "") {
		a.src = e, a.name = t || u({
			id: "",
			src: e
		}), a.state = "loading", a.why = "";
		try {
			let t = Sy.test(e) ? await i.svc().assets.url(e) : null;
			if (!t) throw Error("这张贴图现在读不到");
			let n = await x(t, e);
			return a.src === e && (a.natW = n.w, a.natH = n.h, a.state = "ready", !0);
		} catch (t) {
			return a.src === e && (a.state = "failed", a.why = t instanceof Error ? t.message : String(t)), !1;
		}
	}
	async function b(e) {
		let t = await v(e.copy ?? e.src, e.name), n = m(e.settings.defaultSize);
		return a.cardSize = t ? n : null, a.note = "", t ? n ? n.unit === "grid" && !h.value ? (a.sizeMode = "orig", a.note = "网格没校准，按原图大小放", !0) : (a.sizeMode = "custom", a.unit = n.unit === "grid" ? "grid" : "px", a.w = n.width, a.h = n.height, !0) : (a.sizeMode = "orig", !0) : !1;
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
	let S = L(() => {
		if (a.state !== "ready") return null;
		if (a.sizeMode === "orig") return {
			width: a.natW,
			height: a.natH
		};
		let e = Number(a.w), t = Number(a.h);
		if (!(e > 0) || !(t > 0)) return null;
		let n = a.unit === "grid" ? h.value : 1;
		return n ? {
			width: e * n,
			height: t * n
		} : null;
	}), C = L(() => !!S.value && !e.readOnly), T = (e) => e instanceof Error ? e.message : String(e);
	async function ee(n, i = !1) {
		let s = S.value;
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
		let l = e.levels.length > 1 && e.level ? [e.level._id] : [], u = e.sceneTiles.filter((e) => e.order[0] === 0).reduce((e, t) => Math.max(e, t.order[1]), 0), d = We();
		try {
			let n = await e.addTile(y({
				id: d,
				src: a.src,
				cx: c.x,
				cy: c.y,
				width: s.width,
				height: s.height,
				rotation: a.rotation,
				levels: l,
				sort: u + 1
			}, _.value));
			o.value = n.key ?? d;
			for (let e of n.notes) r.push("info", e);
			return a.continuous || t.setDrawMode("select"), e.select("tile", d), !0;
		} catch (e) {
			return r.push("error", `没放成：${T(e)}`), !1;
		}
	}
	let E = A(null), te = (t) => e.tileOf(t);
	async function ne(t, n) {
		let i = te(t);
		if (!i) return r.push("error", "没改成：这个图块已经不在图上了"), !1;
		try {
			return await e.editTiles([{
				id: t,
				patch: pe(i, _.value, n)
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${T(e)}`), !1;
		}
	}
	let D = () => f.value;
	function re(t) {
		let n = e.sceneTiles.find((e) => e.id === t) ?? null;
		return n || r.push("error", "没改成：这个图块已经不在图上了"), n;
	}
	let ie = async (e, t) => {
		let n = re(e);
		return !!n && await ne(e, N(n, t));
	}, ae = async (e, t, n) => {
		let r = re(e);
		return !!r && await ne(e, st(r, t, n));
	}, oe = async (e, t, r) => {
		let i = re(e);
		return !!i && await ne(e, n(i, t, r));
	};
	function O(e, t, n) {
		let r = D();
		if (!r) return;
		let i = n ? h.value ?? 10 : 1;
		ne(r.id, {
			...r,
			x: r.x + e * i,
			y: r.y + t * i,
			px: r.px + e * i,
			py: r.py + t * i
		});
	}
	async function ce(t, n) {
		let i = re(t);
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
	let le = L(() => {
		let t = D();
		return t ? e.sceneTiles.filter((n) => n.order[0] === t.order[0] && (!n.levels.length || !e.level || n.levels.includes(e.level._id))).map((e) => ({
			id: e.id,
			sort: e.order[1]
		})) : [];
	}), ue = L(() => e.current ? se(e.current, e.level?._id) : null), de = L(() => {
		let e = D();
		return e ? s(e.order[0], ue.value) : null;
	});
	async function fe(t) {
		let n = D(), i = ue.value;
		if (!n || i === null || de.value === t) return !1;
		try {
			return await e.editTiles([{
				id: n.id,
				patch: { elevation: xt(t, i) }
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${T(e)}`), !1;
		}
	}
	let me = (e) => {
		let t = D();
		return !!t && ge(le.value, t.id, e).length > 0;
	};
	async function he(t) {
		let n = D();
		if (!n) return !1;
		let i = ge(le.value, n.id, t);
		if (!i.length) return !1;
		try {
			return await e.editTiles(i.map((e) => ({
				id: e.id,
				patch: { sort: e.sort }
			}))), !0;
		} catch (e) {
			return r.push("error", `没改成：${T(e)}`), !1;
		}
	}
	async function _e(t) {
		let n = re(t), i = n ? te(n.id) : null;
		if (!n || !i) return !1;
		let a = We();
		try {
			return await e.addTile(g(i, a, h.value ?? 20, n.order[1] + 1)), e.select("tile", a), !0;
		} catch (e) {
			return r.push("error", `没复制成：${T(e)}`), !1;
		}
	}
	async function ve(t) {
		let n = re(t);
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
			return i = await hh([{
				kind: "embedded",
				scene: e.current?._id ?? "",
				field: "tiles",
				id: n.id
			}], "删除这件图块？", a), !0;
		} catch (e) {
			return r.push("error", `没删成：${T(e)}`), !1;
		}
	}
	async function ye(n) {
		let r = re(n);
		r?.src && (a.sizeMode = "orig", a.rotation = 0, t.setDrawMode("tile"), e.clearSelection(), await v(r.src));
	}
	function be(n) {
		let r = f.value;
		if (e.readOnly || t.dMode !== "select" || !r) return !1;
		let i = n.ctrlKey || n.metaKey;
		if (!i && (n.key === "Delete" || n.key === "Backspace")) return ve(r.id), !0;
		if (!i && n.code === "BracketLeft") return he(n.shiftKey ? "bottom" : "down"), !0;
		if (!i && n.code === "BracketRight") return he(n.shiftKey ? "top" : "up"), !0;
		if (i && n.key.toLowerCase() === "d") return n.preventDefault(), _e(r.id), !0;
		let a = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[n.key];
		return !i && a ? (n.preventDefault(), O(a[0], a[1], n.shiftKey), !0) : !1;
	}
	return {
		pen: a,
		live: E,
		alphaPreview: l,
		labelOf: u,
		penSize: S,
		penReady: C,
		placing: d,
		adjusting: p,
		selTile: f,
		cell: h,
		rect: _,
		justPlaced: o,
		setTexture: v,
		applyPicked: b,
		measure: x,
		place: ee,
		commitGeom: ne,
		setRot: ie,
		setSizeOf: ae,
		setCentre: oe,
		nudge: O,
		setAlpha: ce,
		stack: he,
		canStack: me,
		band: de,
		fgElev: ue,
		setBand: fe,
		copy: _e,
		remove: ve,
		reuse: ye,
		clearPlaced: () => {
			o.value = null;
		},
		onKey: be
	};
}), wy = F("wall-select", () => {
	let e = c(), t = vc(), n = L(() => {
		if (e.multi.length >= 2) return e.multi.every((e) => e.kind === "wall") ? e.multi.map((e) => e.id) : [];
		let t = e.pickedThing;
		return t?.startsWith("walls:") ? [t.slice(6)] : [];
	}), r = L(() => {
		if (!n.value.length) return [];
		let e = new Set(n.value);
		return t.walls().filter((t) => e.has(t._id));
	}), i = L(() => n.value.length === 1 ? r.value[0] ?? null : null), a = A(null), o = A(null), s = A([]), l = () => {
		a.value = null, o.value = null, s.value = [];
	};
	Le(() => n.value.join(), l);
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
}), Ty = F("map-tools", () => {
	let t = c(), n = or(), i = ue(), a = _t(), o = tt({
		mode: "none",
		phase: "loading",
		viewportReady: !1,
		hasVector: !1,
		canvasW: 0,
		narrow: !1
	}), s = A(null), l = L(() => t.current?.width ?? 0), u = L(() => {
		let e = t.base.kind;
		return o.mode === "base" && o.phase === "ready" && (e === "image" || e === "canvas") && !!t.current?.width && !!t.current.height;
	});
	function d(e) {
		let r = (e) => ({
			ok: !1,
			reason: e
		});
		if (n.onMap) return r("正在挑东西，先收尾或取消");
		if (o.mode === "blank" && e === "draw") return t.readOnly ? r(vg) : t.current?.width && t.current.height ? {
			ok: !0,
			reason: ""
		} : r(gg);
		if (o.mode !== "base") return r(gg);
		let i = !!(t.current?.width && t.current.height);
		return o.phase === "unsupported" && !o.hasVector && !(e === "draw" && i) ? r(_g) : e === "measure" ? o.viewportReady ? {
			ok: !0,
			reason: ""
		} : r(gg) : t.readOnly ? r(e === "draw" ? vg : yg) : e === "draw" ? i ? {
			ok: !0,
			reason: ""
		} : r(bg) : u.value ? {
			ok: !0,
			reason: ""
		} : r(xg);
	}
	let f = L(() => Eh(Hh)), p = L(() => Dh(Hh, Hh.activeToolSetId)), m = L(() => p.value.tools.map(_h)), h = (e) => {
		f.value.some((t) => t.id === e) && Uh({
			...Hh,
			activeToolSetId: e
		});
	}, g = k(null), _ = k(!1), v = k(0), y = tt({
		measure: !0,
		draw: !1,
		grid: !1
	}), b = L(() => !!g.value && !y[g.value]), x = () => {
		g.value && (y[g.value] = !y[g.value]);
	}, S = k([]), C = k([]), w = k(!1), T = k(null), ee = k(void 0), E = k("center"), te = L(() => t.gridOn), ne = L(() => !!te.value), D = L(() => ne.value ? E.value : "free");
	function re(e) {
		e !== "free" && !ne.value ? a.push("info", Sg) : E.value = e;
	}
	function ie(e) {
		let t = te.value;
		return D.value === "free" || !t ? e : ct(t, e, D.value);
	}
	let ae = L(() => !w.value && T.value && S.value.length ? [...S.value, T.value] : S.value);
	function O(e) {
		let n = _e(t.sceneObjects.paint.filter((e) => e.collection === "tokens"), e.x, e.y, 0)[0], r = n && t.current ? Je().spot(t.current._id, n.id)?.token : null;
		return r ? Number(r.elevation ?? 0) : Qe(t.current, t.level?._id);
	}
	let se = L(() => Xv(ae.value, te.value, l.value, ee.value, ae.value.length > 1 ? {
		from: O(ae.value[0]),
		to: O(ae.value.at(-1))
	} : null)), ce = L(() => g.value === "measure" && S.value.length > 0 && !w.value), le = L(() => Math.max(0, S.value.length - 1)), fe = 0;
	Le([ae, te], async () => {
		let e = ++fe, n = te.value, r = t.measureRule;
		if (!n || !r || ae.value.length < 2) ee.value = void 0;
		else try {
			let t = await r(n, ae.value);
			e === fe && (ee.value = t);
		} catch {
			e === fe && (ee.value = void 0);
		}
	});
	function pe() {
		S.value = [], C.value = [], w.value = !1, T.value = null, ee.value = void 0;
	}
	let he = (e) => {
		T.value = ie(e);
	};
	function ge(e) {
		let t = ie(e);
		C.value = [], w.value ? (S.value = [t], w.value = !1) : S.value = [...S.value, t];
	}
	function ve(e) {
		C.value = [], w.value = !1, S.value = [ie(e)];
	}
	function ye(e) {
		if (!S.value.length) return;
		let t = ie(e);
		S.value = [S.value[0], t], C.value = [], w.value = !0, T.value = null;
	}
	function be() {
		let e = S.value[S.value.length - 1];
		e && (C.value = [...C.value, e], S.value = S.value.slice(0, -1), w.value = !1, T.value = null);
	}
	function xe() {
		let e = C.value[C.value.length - 1];
		e && (C.value = C.value.slice(0, -1), S.value = [...S.value, e]);
	}
	let Se = () => {
		S.value.length >= 2 && (w.value = !0, C.value = [], T.value = null);
	}, we = L(() => S.value.length > 0), j = L(() => C.value.length > 0), M = k("area"), N = k("area"), Oe = k(null), ke = A(null), Ae = tt({
		point: "common",
		line: "common",
		area: "common"
	}), Me = tt({
		point: {},
		line: {},
		area: {}
	}), Ne = (e) => h_(e, Ae[e], st(e)), Pe = (e) => {
		let t = Ne(e);
		return t.find((t) => t.name === Me[e][Ae[e]]) ?? t[0] ?? null;
	}, Fe = tt({
		point: L(() => Pe("point")?.name ?? ""),
		line: L(() => Pe("line")?.name ?? ""),
		area: L(() => Pe("area")?.name ?? "")
	}), Ie = tt({
		point: S_("point"),
		line: S_("line"),
		area: S_("area")
	}), P = L(() => Ie.point.icon ? "icon" : "dot"), Re = null, ze = "trpg-map-pen-icons", Be = k((() => {
		try {
			let e = JSON.parse(localStorage.getItem(ze) ?? "[]");
			return Array.isArray(e) ? e.map(Te).filter((e) => !!e).slice(0, 5) : [];
		} catch {
			return [];
		}
	})());
	function Ve(e) {
		if (!e) Ie.point.icon && (Re = Ie.point.icon), delete Ie.point.icon;
		else {
			Ie.point.icon = e, Re = e, Be.value = [e, ...Be.value.filter((t) => t.src !== e.src)].slice(0, 5);
			try {
				localStorage.setItem(ze, JSON.stringify(Be.value));
			} catch {}
		}
	}
	function He() {
		return Re ? (Ie.point.icon = Re, !0) : !1;
	}
	let We = L(() => {
		let e = Fe.point, n = g_("point", e), r = t.sceneLayers.find((e) => e.origin?.type === "drawn" && e.kind === n), i = r ? Te(r.style.categoryIcons?.[e]) : void 0;
		return i ? {
			name: e,
			icon: i
		} : null;
	}), Ge = tt({
		point: [],
		line: [],
		area: []
	}), Ke = k(!1), qe = k(!0), F = A_(t, vc), Ye = k("line"), Xe = L(() => g.value === "draw" && (M.value === "line" || M.value === "area") ? Pe(N.value)?.wall ?? null : null), Ze = L(() => Ye.value === "free" && !k_(Xe.value) && g.value === "draw" && (M.value === "line" || M.value === "area" && !!Xe.value)), $e = k(!1), et = L(() => g.value === "draw" && (!!Xe.value || M.value === "select" && $e.value)), I = 1, R = k([]), z = k([]), nt = k(!1), rt = k(null), it = L(() => qe.value && ne.value), at = L(() => g.value === "draw" && M.value !== "select" && M.value !== "tile" && N.value !== "point" ? R.value.length : 0), ot = L(() => t.allLayers.filter((e) => e.origin?.type === "drawn").flatMap((e) => e.features.map((t) => ({
		kind: v_(t.geometry),
		category: oe(e, t),
		difficult: t.properties[xs] === !0
	})))), st = (e) => {
		let t = y_(e, ot.value);
		return [...t, ...Ge[e].filter((n) => !t.includes(n) && !c_[e].some((e) => e.name === n))];
	}, lt = (e) => [...c_[e].map((e) => e.name), ...st(e)];
	function ut(e) {
		e && !ne.value ? a.push("info", Sg) : qe.value = e;
	}
	let dt = () => ut(!it.value), ft = (e) => ne.value && qe.value !== e;
	function pt(e) {
		M.value !== e && (jt(() => pt(e)) || (at.value > 0 && Ln(Cg), $e.value = e === "select" && !!Xe.value, F.clear(), R.value = [], z.value = [], H.value = null, Ke.value = !1, M.value = e, e !== "select" && e !== "tile" && (N.value = e)));
	}
	function mt(e, t) {
		let n = [Ae[e], ...m_(e)].find((n) => h_(e, n, st(e)).some((e) => e.name === t));
		!n || n === Ae[e] && Pe(e)?.name === t || e === N.value && jt(() => mt(e, t)) || vt(e, () => {
			Ae[e] = n, Me[e][n] = t;
		});
	}
	function gt(e, t) {
		Ae[e] !== t && (e === N.value && jt(() => gt(e, t)) || vt(e, () => {
			Ae[e] = t, Ke.value = !1;
		}));
	}
	function vt(e, t) {
		let n = Pe(e)?.wall;
		t();
		let r = Pe(e)?.wall;
		e === N.value && n !== r && ((n || r) && R.value.length && (Ln(Cg), R.value = [], z.value = []), F.clear());
	}
	let yt = (e, t) => {
		Object.assign(Ie[e], t);
	}, bt = () => {
		Ke.value = !0;
	}, xt = () => {
		Ke.value = !1;
	};
	function St(e, t) {
		let n = __(t);
		return n ? (lt(e).includes(n) || (Ge[e] = [...Ge[e], n]), Ke.value = !1, n) : null;
	}
	function Ct(e) {
		let t = St(N.value, e);
		if (!t) return;
		let n = N.value, r = c_[n].some((e) => e.name === t) ? "common" : "custom";
		Ae[n] = r, Me[n][r] = t;
	}
	function wt(e) {
		let n = t.current, r = t.level;
		if (!n) return [];
		let i = r && t.levels.length > 1 ? r._id : void 0, a = t.allLayers.find((t) => t.scene === n._id && t.level === i && t.source?.key === `drawn:${e}`);
		return a ? a.features.map((e) => String(e.properties?.name ?? "")) : [];
	}
	function Tt(e) {
		pt("select"), rt.value = null, T.value = null, nt.value = !1, xn(e);
	}
	function Et(e, t) {
		let n = D_(te.value, e, it.value, t);
		return nt.value = n.snapped, n.pt;
	}
	function Dt(e, t, n) {
		I = n;
		let r = Xe.value;
		if (!r) return Et(e, t);
		let i = F.snap(e, r, {
			alt: t,
			zoom: n,
			grid: it.value,
			chain: R.value
		});
		return nt.value = !t && i !== e, i;
	}
	let Ot = !1, kt = null, At = () => !!F.origin.value && !k_(F.origin.value.preset) && R.value.length >= 2;
	function jt(e) {
		return At() ? (Jt().then((t) => {
			t && e();
		}), !0) : !1;
	}
	let Mt = A(null), Nt = A(null), Pt = L(() => g.value === "draw" && M.value === "line" && k_(Xe.value) ? Xe.value : null), B = L(() => Ze.value || !!Pt.value), Ft = () => F.origin.value ?? (t.current ? {
		scene: t.current._id,
		level: t.level?._id ?? null
	} : null), It = (e, t) => ({
		at: e,
		tolerance: 12 / I,
		grid: it.value && !t
	}), Lt = L(() => {
		let e = Pt.value, t = Ft(), n = Nt.value, r = Mt.value, i = R.value[0];
		if (!e || !t) return null;
		let a;
		if (n) a = {
			from: Dt(n.from, n.alt, I),
			to: Dt(n.to, n.alt, I)
		};
		else if (!r) return null;
		else if (i) a = {
			from: i,
			to: Dt(r.p, r.alt, I)
		};
		else if (r.alt) return null;
		else a = { at: r.p };
		let o = vc().previewDoorway(a, e, It(t, !!(n?.alt ?? r?.alt)));
		return o ? "error" in o ? {
			...o.ghost,
			taken: [],
			why: ss[o.error]
		} : {
			...o.door,
			taken: o.path ?? [],
			why: ""
		} : null;
	});
	async function Rt(e, t) {
		let n = F.origin.value;
		if (n && !Ot && k_(n.preset)) {
			Ot = !0;
			try {
				let r = await vc().addDoorway(e, n.preset, {
					...It(n, t),
					locked: F.options.locked
				});
				if (!r) return;
				if ("error" in r) {
					r.error !== "failed" && (F.note.value = ss[r.error]);
					return;
				}
				R.value = [], z.value = [], F.clear(), Xt(r.id);
			} finally {
				Ot = !1;
			}
		}
	}
	function zt(e, t, n) {
		F.note.value = "";
		let r = R.value[0];
		if (r) {
			let n = Dt(e, t, I);
			Math.hypot(n.x - r.x, n.y - r.y) >= 2 && Rt({
				from: r,
				to: n
			}, t);
			return;
		}
		F.begin(n);
		let i = Ft();
		!t && i && vc().previewDoorway({ at: e }, n, It(i, t)) ? Rt({ at: e }, t) : (z.value = [], R.value = [Dt(e, t, I)]);
	}
	function Bt(e, t, n) {
		let r = Pt.value;
		Nt.value = null, r && !Ot && (F.note.value = "", F.begin(r), R.value = [], Rt({
			from: Dt(e, n, I),
			to: Dt(t, n, I)
		}, n));
	}
	let Vt = "wall";
	Le(Xe, (e) => {
		e && M.value === "line" && (Vt = e);
	});
	function Ht() {
		if (g.value !== "draw" && Hn("draw"), g.value !== "draw") return;
		pt("line"), gt("line", "tactic");
		let e = Ne("line").find((e) => e.wall === Vt);
		e && mt("line", e.name);
	}
	let Ut = (e) => {
		a.push("info", ss[e]);
	}, Wt = L(() => Xe.value ? At() : T_(N.value, at.value)), Gt = A(null), Kt;
	function qt(e) {
		Gt.value = [...e], clearTimeout(Kt), Kt = setTimeout(() => {
			Gt.value = null;
		}, 700);
	}
	function Jt() {
		return kt ??= Yt().finally(() => {
			kt = null;
		});
	}
	async function Yt() {
		let e = F.origin.value;
		if (!e || Ot) return !1;
		let t = [...R.value];
		if (t.length < 2 || e.owner !== (je().owner?.ownerKey ?? "")) return R.value = [], z.value = [], F.clear(), t.length < 2;
		Ot = !0;
		try {
			let n = e.preset === "oneway" ? N.value === "area" ? { area: F.options.side.area } : { line: F.options.side.line } : void 0;
			return await vc().drawWalls(t, e.preset, {
				at: e,
				...n ? { side: n } : {}
			}) ? (R.value = [], z.value = [], F.clear(), F.options.continuous[Ae[N.value]] && qt(t), !0) : !1;
		} finally {
			Ot = !1;
		}
	}
	function Xt(e = "") {
		T.value = null, nt.value = !1, !F.options.continuous[Ae[N.value]] && (pt("select"), e && t.openSceneObject("walls", e));
	}
	function Zt(e, t, n) {
		if (Ze.value || Ot) return;
		if (k_(n)) {
			I = t.zoom, zt(e, t.alt, n);
			return;
		}
		let r = Dt(e, t.alt, t.zoom), i = R.value.at(-1);
		F.note.value = "", i ? Math.hypot(r.x - i.x, r.y - i.y) < 2 || (z.value = [], R.value.length >= 3 && t.toFirst !== null && O_(t.toFirst, t.touch) ? (R.value = [...R.value, R.value[0]], Jt().then((e) => {
			e && Xt();
		})) : R.value = [...R.value, r]) : (F.begin(n), z.value = [], R.value = [r]);
	}
	function Qt(e, t) {
		let n = Xe.value, r = Ho(e, 5 / t);
		r.length < 2 || Ot || (n && F.begin(n), z.value = [], R.value = r, tn());
	}
	function V(e, t) {
		if (M.value === "select" || M.value === "tile") return;
		let n = Xe.value;
		if (n) {
			Zt(e, {
				...t,
				zoom: t.zoom ?? I
			}, n);
			return;
		}
		if (Ze.value) return;
		if (o.mode === "base" && !u.value) {
			a.push("info", `${bg}；现在只能画战术类型的墙`);
			return;
		}
		if (!Pe(N.value)) {
			a.push("info", "先新建一个类型，再画");
			return;
		}
		let r = Et(e, t.alt);
		N.value === "point" ? nn(en("point", [r]), [r]) : N.value === "area" && R.value.length >= 3 && t.toFirst !== null && O_(t.toFirst, t.touch) ? tn() : (z.value = [], R.value = [...R.value, r]);
	}
	let $t = (e) => {
		let t = JSON.parse(JSON.stringify(Ie[e]));
		return t.icon || delete t.icon, t;
	};
	function en(n, r) {
		let i = Pe(n);
		if (!i) return a.push("info", "先新建一个类型，再画"), null;
		let o = i.name, s = i.layer;
		try {
			let a = t.drawFeature(s, E_(n, r), {
				name: w_(C_(o), wt(s)),
				category: o,
				[e]: $t(n),
				...i.difficult ? { [xs]: !0 } : {}
			});
			return t.select(s, a), a;
		} catch (e) {
			return a.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), null;
		}
	}
	function tn() {
		let e = N.value;
		if (Xe.value) {
			At() && Jt().then((e) => {
				e && Xt();
			});
			return;
		}
		if (e === "point" || M.value === "select" || M.value === "tile" || !T_(e, R.value.length)) return;
		let t = [...R.value], n = en(e, t);
		R.value = [], z.value = [], nn(n, e === "area" ? [...t, t[0]] : t);
	}
	function nn(e, n) {
		e && (T.value = null, nt.value = !1, rt.value = null, F.options.continuous[Ae[N.value]] ? (t.clearSelection(), qt(n)) : (pt("select"), xn(e), matchMedia("(pointer: coarse)").matches || (Oe.value = e)));
	}
	let rn = () => {
		z.value = [...z.value, ...[...R.value].reverse()], R.value = [], F.note.value = "";
	};
	function an() {
		let e = R.value[R.value.length - 1];
		e && (z.value = [...z.value, e], R.value = R.value.slice(0, -1));
	}
	function on() {
		let e = z.value[z.value.length - 1];
		e && (z.value = z.value.slice(0, -1), R.value = [...R.value, e]);
	}
	function sn() {
		let e = t.selected;
		e && e.kind !== "party" && e.id.includes("/") && !t.featureAt(e.id) && t.clearSelection();
	}
	function cn(e) {
		let t = (e) => e.slice(0, Math.max(0, e.indexOf("/"))), n = H.value;
		e.key && n && t(e.key) !== t(n) && e.key.slice(t(e.key).length) === n.slice(t(n).length) && (H.value = e.key);
		for (let t of e.notes) a.push("info", t);
	}
	let ln = (e) => {
		if (H.value && e.length) {
			let t = H.value;
			for (let [n, r] of e) t = t.split(n).join(r);
			H.value = t;
		}
	};
	async function un() {
		try {
			ln((await t.undoDraw()).rekeyed);
		} catch (e) {
			a.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function dn() {
		try {
			ln((await t.redoDraw()).rekeyed);
		} catch (e) {
			a.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function fn() {
		R.value.length ? an() : (z.value = [], await un(), sn());
	}
	async function pn() {
		z.value.length ? on() : R.value.length || (await dn(), sn());
	}
	let mn = L(() => R.value.length > 0 || t.drawHistory.past.length > 0), hn = L(() => z.value.length > 0 || R.value.length === 0 && t.drawHistory.future.length > 0), H = k(null), gn = k(null), _n = k(!1), vn = k(!1);
	Le(H, () => {
		gn.value = null;
	});
	let yn = L(() => {
		let e = H.value, n = e ? t.featureAt(e) : null;
		return !e || !n ? null : {
			key: e,
			kind: v_(n.feature.geometry),
			name: de(n.layer, n.feature) || "未命名",
			layerName: n.layer.name,
			moved: t.featureMoved(e),
			hasNote: ht(n.feature.properties.note).length > 0,
			style: Ee(n.feature.properties._style) ?? {},
			follow: Ce(n.layer, n.feature, Kg(t.sceneLayers).get(n.layer.id) ?? Ug[0])
		};
	});
	Le(yn, (e) => {
		H.value && !e && (H.value = null);
	});
	let bn = (e) => {
		g.value === "draw" && M.value === "select" && (H.value = null, t.select("tile", e));
	}, xn = (e) => {
		if (g.value !== "draw" || M.value !== "select") return;
		H.value = e;
		let n = e ? t.featureAt(e) : null;
		e && n ? t.select(me(n.layer), e) : t.clearSelection();
	};
	Le(() => t.selected?.id ?? null, (e) => {
		if (g.value !== "draw" || M.value !== "select") return;
		let n = e ? t.paneOf(t.selected) : null, r = n?.kind === "feature" ? n.id : null;
		H.value !== r && (H.value = r);
	});
	let Sn = L(() => M.value === "select" ? yn.value?.kind ?? null : N.value);
	function Cn(n, r) {
		try {
			cn(t.editFeatureProps(n, { [e]: r }));
		} catch (e) {
			a.push("error", `没能改外观：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function wn(e) {
		let n = t.featureAt(e), r = t.base;
		if (!n || !r || !n.feature.geometry) return null;
		let i = Ue(r, n.layer);
		return i ? {
			geometry: n.feature.geometry,
			toPx: i,
			fromPx: De(r, n.layer)
		} : null;
	}
	function Tn(e, n) {
		try {
			cn(t.reshapeFeature(e, n));
		} catch (e) {
			a.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function En() {
		let e = H.value;
		if (e && yn.value?.moved) try {
			cn(t.restoreFeatureAt(e));
		} catch (e) {
			a.push("error", `没能恢复：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	let Dn = 0, On = () => {
		Dn &&= (a.dismiss(Dn), 0);
	};
	function U(e) {
		let n = t.featureAt(e);
		if (!n || t.readOnly) return;
		let r = de(n.layer, n.feature) || "未命名", i = ht(n.feature.properties.note).length > 0, o = t.heldOf({
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}), s = o.map((e) => e.note).filter((e) => t.visibleById.has(e)), c = (n) => {
			let o = t.undoMark();
			try {
				t.deleteFeatureAt(e, { withNotes: n });
			} catch (e) {
				a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			H.value === e && (H.value = null), On(), t.undoToast(Tg(r, i && !n), o, s.length && !n ? { actions: [{
				label: "看笔记",
				run: () => t.spotNotes(s)
			}] } : {});
		};
		!o.length && !i ? c(!1) : hh([{
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}], `删除「${r}」？`, c).catch((e) => a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	async function kn() {
		let e = t.multi.length;
		if (t.readOnly || e < 2) return;
		if (t.multi.some((e) => e.kind === "wall")) {
			t.multi.every((e) => e.kind === "wall") && await wy().remove();
			return;
		}
		let n = t.current?._id ?? "";
		await hh(t.multi.map((e) => e.kind === "tile" ? {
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
				a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			On(), t.undoToast(`已删除 ${e} 个`, r);
		}).catch((e) => a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	function An(e) {
		if (!t.featureAt(e) || t.readOnly || (g.value !== "draw" && Hn("draw"), g.value !== "draw")) return;
		pt("select"), xn(e);
		let n = t.featurePoint(e);
		n && t.focusOn(n);
	}
	function jn(e) {
		t.readOnly || (g.value !== "draw" && Hn("draw"), g.value === "draw" && (pt("select"), $e.value = !0, wy().select(e)));
	}
	function Mn(e) {
		t.readOnly || (g.value !== "draw" && Hn("draw"), g.value === "draw" && (pt("select"), bn(e)));
	}
	function Nn(e) {
		if (!t.readOnly) try {
			let n = t.undoMark(), r = t.duplicate(e.map((e) => ({
				kind: "feature",
				id: e
			})));
			for (let e of r.notes) a.push("info", e);
			let i = r.keys[0] ? t.featureAt(r.keys[0]) : null;
			r.keys.length === 1 && i ? g.value === "draw" && M.value === "select" ? xn(r.keys[0]) : t.select(me(i.layer), r.keys[0]) : t.setMulti(r.keys.map((e) => ({
				kind: "feature",
				id: e
			}))), t.undoToast(r.keys.length === 1 ? "已复制" : `已复制 ${r.keys.length} 个`, n);
		} catch (e) {
			a.push("error", `没能复制：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Pn() {
		H.value && U(H.value);
	}
	function Fn() {
		let e = H.value, t = gn.value, n = e ? wn(e) : null;
		if (!e || t === null || !n || !n.fromPx) return;
		let r = kr(n.geometry, t === "" ? [] : t.split(",").map(Number));
		"refused" in r ? a.push("info", r.refused) : (gn.value = null, Tn(e, r.geometry));
	}
	let W = qv({
		active: () => g.value === "grid",
		narrow: () => o.narrow,
		focus: (e, t, n) => {
			let r = s.value;
			r && !r.enlarge(t, 40, 48, e, n) && r.reveal(e, n);
		},
		fold: (e) => {
			y.grid = e;
		},
		exit: () => Bn()
	}), In = L(() => at.value > 0 ? "stroke" : g.value === "grid" && W.touched.value ? "grid" : null), Ln = (e) => {
		a.push("info", e, { ms: 2e3 });
	};
	function Rn() {
		if (jt(Rn)) return;
		let e = In.value;
		Bn(), e === "stroke" ? Ln(Cg) : e === "grid" && Ln(wg);
	}
	function zn() {
		pe(), F.clear(), $e.value = !1, R.value = [], z.value = [], H.value = null, Ke.value = !1, Ge.point = [], Ge.line = [], Ge.area = [], nt.value = !1, rt.value = null, _.value = !1, g.value === "grid" && W.leave();
	}
	function Bn() {
		g.value && (zn(), On(), g.value = null, t.local && (t.local.ui.tool = null), t.toolGate = null);
	}
	function Vn(e) {
		d(e).ok && t.local && (t.local.ui.picking && t.stopPicking(), zn(), g.value = e, t.local.ui.tool = e, t.toolGate = Wn, e === "grid" && W.enter());
	}
	function Hn(e) {
		if (g.value === e || !d(e).ok || jt(() => Hn(e))) return;
		let t = In.value;
		g.value &&= (zn(), On(), null), Vn(e), t === "stroke" ? Ln(Cg) : t === "grid" && Ln(wg);
	}
	function Un() {
		if (jt(Un)) return;
		let e = In.value;
		Bn(), e === "stroke" && Ln(Cg);
	}
	function Wn(e, t) {
		let n = g.value;
		return n ? jt(e) ? !1 : t === "level" ? n === "grid" ? (W.stopAuto(), !0) : n === "measure" ? (pe(), !0) : (H.value = null, at.value > 0 && (R.value = [], z.value = [], Ln(Cg)), !0) : (Rn(), !0) : !0;
	}
	Le(() => t.current?._id, () => {
		g.value && Rn();
	}), Le(() => g.value && o.phase !== "loading" ? d(g.value) : null, (e) => {
		e && !e.ok && Rn();
	});
	let Gn = (e) => {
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
	function Kn(e) {
		e.code === "Space" && (_.value = !1);
	}
	function qn(e, n, r) {
		if (n === "Escape") return t.local?.ui.picking ? (t.stopPicking(), !0) : ty() ? !0 : t.selected ? (t.clearSelection(), !0) : !1;
		if (n === "Delete" && !r) {
			let e = t.selected;
			return !e || e.kind === "party" || !e.id.includes("/") || !t.featureAt(e.id) || t.readOnly ? !1 : (U(e.id), !0);
		}
		return r && n.toLowerCase() === "z" ? e.shiftKey ? t.drawHistory.future.length ? (dn().then(sn), !0) : !1 : t.drawHistory.past.length ? (t.undoDraw().then(sn), !0) : !1 : r && n.toLowerCase() === "y" && t.drawHistory.future.length ? (dn().then(sn), !0) : !1;
	}
	function G(e) {
		if (e.defaultPrevented || i.isOpen || Gn(e)) return !1;
		let r = e.key;
		if (n.onMap) return r !== "Escape" || e.isComposing || e.keyCode === 229 ? !1 : (t.overlapCard ? t.closeOverlap() : n.cancel(), !0);
		let a = e.ctrlKey || e.metaKey;
		if (t.multi.length >= 2 && !a && !e.altKey && (r === "Escape" || r === "Delete" || r === "Backspace")) return r === "Escape" ? (t.clearMulti(), !0) : !t.readOnly && (kn(), !0);
		let o = g.value;
		if (!o && ih(e)) return !0;
		if (!a && !e.altKey) {
			let e = r.length === 1 ? r.toLowerCase() : "", n = e ? {
				m: "measure",
				d: "draw",
				g: "grid"
			}[e] : void 0;
			if (n) return !m.value.some((e) => e.id === n) || !d(n).ok ? !1 : (o === n ? Un() : Hn(n), !0);
			if (e === "w") return !m.value.some((e) => e.id === "draw") || !d("draw").ok ? !1 : (o === "draw" && M.value === "line" && Xe.value ? Un() : Ht(), !0);
			if (e === "v" && o === "draw") return pt("select"), !0;
			if (e === "t" && o === "draw" && !t.readOnly) return pt("tile"), !0;
		}
		if (!o) return qn(e, r, a);
		if (o === "draw" && Cy().onKey(e)) return !0;
		if (o === "draw" && M.value === "select" && wy().ids.length) {
			let t = wy();
			if (a && !e.shiftKey && r.toLowerCase() === "d") return e.preventDefault(), t.copy(), !0;
			if (r === "Delete" || r === "Backspace") return t.remove(), !0;
			if (r === "Escape") return t.select(null), !0;
		}
		if (o === "draw" && M.value === "select" && a && !e.shiftKey && r.toLowerCase() === "d") {
			e.preventDefault();
			let n = t.multi.length >= 2 ? t.multi.filter((e) => e.kind === "feature").map((e) => e.id) : H.value ? [H.value] : [];
			return n.length && Nn(n), !0;
		}
		if (e.code === "Space" && !a) return _.value = !0, !0;
		if (r === "Escape") return Ke.value ? (Ke.value = !1, !0) : o === "draw" && M.value === "tile" ? (pt("select"), !0) : (o === "draw" && at.value ? rn() : o === "draw" && gn.value !== null && yn.value?.kind !== "point" ? gn.value = null : o === "measure" && S.value.length ? pe() : Bn(), !0);
		if (r === "Enter") return o === "measure" && ce.value ? (Se(), !0) : o === "draw" && at.value ? (tn(), !0) : o === "grid" && (W.canApply.value && W.apply(), !0);
		if (r === "Backspace" || r === "Delete") return o === "measure" && r === "Backspace" && ce.value ? (be(), !0) : o === "draw" && at.value && r === "Backspace" ? (an(), !0) : o === "draw" && M.value === "select" && H.value ? (gn.value === null ? Pn() : Fn(), !0) : r === "Backspace";
		if (a && r.toLowerCase() === "z") {
			let t = e.shiftKey;
			return o === "draw" ? (t ? pn() : fn(), !0) : o === "measure" ? (t ? xe() : be(), !0) : (t ? W.redo() : W.undo(), !0);
		}
		return a && r.toLowerCase() === "y" ? o === "grid" ? (W.redo(), !0) : o === "draw" ? (pn(), !0) : o === "measure" && (xe(), !0) : !(o !== "grid" || a || !W.key(r, e.code, e.shiftKey, e.altKey));
	}
	let Jn = L(() => !!t.local?.ui.picking);
	return {
		env: o,
		setEnv: (e) => {
			Object.assign(o, e);
		},
		bridge: s,
		registerBridge: (e) => {
			s.value = e ? r(e) : null;
		},
		availability: d,
		sets: f,
		activeSet: p,
		visibleTools: m,
		chooseSet: h,
		active: g,
		spaceDown: _,
		viewTick: v,
		benchFolded: y,
		benchOpen: b,
		toggleBench: x,
		partyLocked: L(() => !!g.value),
		mPts: S,
		mDone: w,
		hover: T,
		mLive: ae,
		mText: se,
		mSnap: E,
		mSnapEff: D,
		mPending: ce,
		mSegs: le,
		canMeasureUndo: we,
		canMeasureRedo: j,
		setMeasureSnap: re,
		clearMeasure: pe,
		measureHover: he,
		measureClick: ge,
		measureBegin: ve,
		measureDragEnd: ye,
		measureUndo: be,
		measureRedo: xe,
		finishMeasure: Se,
		dMode: M,
		dKind: N,
		born: Oe,
		dragging: ke,
		hoverPointKey: rt,
		pickExistingPoint: Tt,
		benchKind: Sn,
		dType: Fe,
		dStyle: Ie,
		customOpen: Ke,
		drawnFound: ot,
		customTypes: st,
		typeNames: lt,
		dSet: Ae,
		setTypes: Ne,
		setType: mt,
		setTypeSet: gt,
		wallPen: F,
		wallPreset: Xe,
		dShape: Ye,
		freeDraw: Ze,
		showWalls: et,
		penPoint: Dt,
		drawFreehand: Qt,
		openingGhost: Lt,
		pointer: Mt,
		doorDrag: Nt,
		dragDraw: B,
		dragOpening: Bt,
		wallNote: Ut,
		canFinishStroke: Wt,
		flash: Gt,
		setStyle: yt,
		penLook: P,
		penRecent: Be,
		penFollow: We,
		setPenIcon: Ve,
		usePenIcon: He,
		openCustom: bt,
		closeCustom: xt,
		addDrawType: Ct,
		setSelStyle: Cn,
		snapOn: it,
		snapAvail: ne,
		snapFor: ft,
		snapHit: nt,
		dPts: R,
		strokeN: at,
		toggleSnap: dt,
		setSnap: ut,
		setDrawMode: pt,
		drawClick: V,
		finishStroke: tn,
		cancelStroke: rn,
		popPoint: an,
		undoStep: fn,
		redoStep: pn,
		canUndo: mn,
		canRedo: hn,
		snapped: Et,
		sel: H,
		selVertex: gn,
		boxMode: _n,
		addMode: vn,
		deleteMulti: kn,
		editObject: An,
		editWall: jn,
		editTile: Mn,
		duplicateFeatures: Nn,
		deleteVertex: Fn,
		selInfo: yn,
		selectTile: bn,
		selectFeature: xn,
		selFrame: wn,
		commitReshape: Tn,
		restoreSelected: En,
		deleteSelected: Pn,
		deleteFeature: U,
		placing: Jn,
		grid: W,
		calib: W.calib,
		calibText: W.calibText,
		hexText: W.hexText,
		calibErrors: W.errors,
		calibTouched: W.touched,
		canApply: W.canApply,
		preview: W.preview,
		previewStyle: W.previewStyle,
		lineColorId: W.lineColorId,
		moreOpen: W.moreOpen,
		img: W.img,
		filenameGrid: W.filenameGrid,
		gridShown: W.gridShown,
		setGridShown: W.setGridShown,
		setCalibField: W.setCalibField,
		setCalib: W.setCalib,
		dragAnchor: W.dragAnchor,
		setLineColor: W.setLineColor,
		cycleLineColor: W.cycleLineColor,
		toggleMore: W.toggleMore,
		resetCalib: W.reset,
		applyFilenameGrid: W.applyFilenameGrid,
		applyCalib: W.apply,
		pendingKind: In,
		select: Hn,
		exit: Un,
		forceExit: Bn,
		onKey: G,
		onKeyUp: Kn
	};
});
export { ug as $, ll as $n, Hr as $r, qm as $t, Z_ as A, ip as An, co as Ar, eg as At, Zg as B, Yu as Bn, Ai as Br, Ph as Bt, Mv as C, dr as Ci, Zf as Cn, as as Cr, jg as Ct, G_ as D, rr as Di, ap as Dn, lo as Dr, Sg as Dt, ev as E, ir as Ei, tp as En, go as Er, Dg as Et, __ as F, Yf as Fn, Ji as Fr, Uh as Ft, qg as G, bl as Gn, Rr as Gr, Fh as Gt, $g as H, Ol as Hn, Wr as Hr, Mh as Ht, v_ as I, $ as In, qi as Ir, Hh as It, t_ as J, fl as Jn, zr as Jr, mh as Jt, r_ as K, xl as Kn, Pr as Kr, _h as Kt, m_ as L, Rd as Ln, ea as Lr, gh as Lt, o_ as M, _p as Mn, ta as Mr, Xh as Mt, c_ as N, gp as Nn, Qi as Nr, Qh as Nt, fv as O, or as Oi, np as On, mo as Or, Lg as Ot, u_ as P, fp as Pn, Yi as Pr, Zh as Pt, ag as Q, ml as Qn, Vr as Qr, Km as Qt, x_ as R, td as Rn, $i as Rr, Nh as Rt, jv as S, hr as Si, Qf as Sn, Ko as Sr, Og as St, H_ as T, mr as Ti, ep as Tn, ho as Tr, kg as Tt, i_ as U, Tl as Un, qr as Ur, Dh as Ut, Xg as V, kl as Vn, ji as Vr, Ih as Vt, Kg as W, Dl as Wn, Gr as Wr, Oh as Wt, Yg as X, gl as Xn, Lr as Xr, Ym as Xt, Qg as Y, pl as Yn, Nr as Yr, lh as Yt, ig as Z, _l as Zn, jr as Zr, Gm as Zt, Gv as _, Er as _i, Dp as _n, xs as _r, zg as _t, ly as a, Fr as ai, km as an, nl as ar, cg as at, bv as b, Sr as bi, Cp as bn, os as br, rg as bt, by as c, Ur as ci, Im as cn, Zc as cr, sg as ct, ry as d, Qr as di, Lm as dn, zc as dr, Pg as dt, Kr as ei, Jm as en, ul as er, dg as et, ty as f, Xr as fi, zm as fn, Rc as fr, fg as ft, Zv as g, xr as gi, Np as gn, vc as gr, Vg as gt, Qv as h, br as hi, _m as hn, bc as hr, mg as ht, vy as i, Zr as ii, Um as in, il as ir, Bg as it, a_ as j, vp as jn, na as jr, $h as jt, pv as k, rp as kn, uo as kr, Rg as kt, oy as l, ti as li, Bm as ln, Gc as lr, og as lt, $v as m, Cr as mi, ym as mn, Cc as mr, hg as mt, wy as n, Mr as ni, Vm as nn, ol as nr, lg as nt, xy as o, $r as oi, Rm as on, $c as or, Ig as ot, ey as p, Yr as pi, Am as pn, Pc as pr, pg as pt, Jg as q, yl as qn, Jr as qr, hh as qt, Cy as r, Br as ri, Hm as rn, cl as rr, Hg as rt, hy as s, ni as si, Fm as sn, tl as sr, Fg as st, Ty as t, Ir as ti, Wm as tn, dl as tr, Eg as tt, gy as u, ei as ui, Mm as un, Jc as ur, tg as ut, Fv as v, Dr as vi, Ep as vn, Cs as vr, Mg as vt, W_ as w, Or as wi, $f as wn, Go as wr, Ag as wt, Iv as x, gr as xi, Sp as xn, ts as xr, ng as xt, Lv as y, wr as yi, Tp as yn, Fo as yr, Ng as yt, Ug as z, Xu as zn, Mi as zr, jh as zt };
