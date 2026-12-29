import { $ as e, $r as t, As as n, Br as r, Bs as i, Ca as a, Cc as o, Ci as s, Cr as c, Ct as l, D as u, Dl as d, Ds as f, Ed as p, Ei as m, El as h, Er as g, Es as _, Et as v, Fl as y, Gn as b, Gr as x, Hd as S, Ho as C, Hr as w, Id as T, Ir as E, J as D, Jr as O, Js as ee, K as te, Kr as ne, Ll as re, Lr as ie, Md as ae, Ol as k, Os as oe, Ou as se, Pl as ce, Q as le, Qr as A, R as ue, Sc as de, Si as fe, Su as pe, Tl as me, Tr as he, Ts as ge, Uu as _e, Vr as ve, Vs as ye, Wr as be, X as xe, Xr as Se, Xu as Ce, Yr as j, Zr as M, _c as we, _i as Te, _s as Ee, ai as De, bc as Oe, bd as ke, br as Ae, bs as je, ci as Me, cl as N, cn as Ne, dc as Pe, ds as Fe, ec as Ie, ei as Le, et as Re, gi as ze, gn as Be, gs as Ve, hc as He, hi as Ue, i as We, ii as Ge, it as Ke, js as P, kd as F, kn as qe, ks as Je, la as Ye, lc as Xe, li as Ze, mi as Qe, ml as $e, n as et, ni as I, nt as L, o as tt, oc as nt, oi as rt, pi as it, qr as at, qs as ot, ri as st, rt as ct, sc as lt, si as ut, su as dt, t as ft, td as pt, ti as mt, tt as ht, uc as gt, ui as _t, us as vt, vi as yt, vr as bt, wd as xt, wi as St, wl as R, xa as Ct, xc as wt, xi as Tt, xr as Et, yi as Dt, yr as Ot, zi as kt, zr as At, zs as jt } from "./Checkbox-wHOetfhH.js";
import { r as Mt } from "./data-OTiWca5F.js";
import { P as Nt } from "./home-DeOFzppD.js";
import { $ as Pt, At as Ft, Bt as It, C as Lt, Ct as Rt, D as zt, Dt as Bt, Et as Vt, F as Ht, Ft as Ut, Gt as Wt, H as Gt, Ht as z, I as Kt, It as qt, J as Jt, K as Yt, Kt as Xt, L as Zt, Mt as Qt, N as $t, O as en, Ot as tn, Q as nn, Rt as rn, St as an, T as on, Tt as sn, U as cn, Ut as B, V as ln, Vt as V, Wt as un, X as dn, Z as fn, _t as pn, a as mn, at as hn, bt as H, c as gn, d as _n, ft as vn, g as yn, gt as bn, h as xn, ht as Sn, it as Cn, j as wn, jt as Tn, kt as En, l as Dn, lt as On, m as kn, mt as An, nt as jn, o as Mn, p as Nn, pt as Pn, q as Fn, r as In, rt as Ln, s as U, st as W, t as Rn, tt as zn, u as Bn, ut as Vn, v as Hn, vt as Un, w as Wn, x as Gn, xt as Kn, yt as qn, z as Jn } from "./Image-BcYup0Pn.js";
import { C as Yn, D as Xn, E as Zn, F as Qn, H as $n, I as er, M as tr, N as nr, O as rr, V as G, a as ir, c as ar, f as or, h as sr, i as cr, m as lr, p as ur, s as dr, u as fr } from "./extent-D4JpcwEn.js";
// src/stores/pick.ts
function pr(e) {
	if (e.to.kind === "note" || e.to.kind === "spot" || e.to.kind === "quick") throw Error(`「${e.name}」不能关联`);
	return e.to;
}
var mr = (e, t) => new Promise((n) => {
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
function hr(e) {
	let t = F(null), n = F([]), r = p(!1), i = p(""), a = p(""), o = p(!1), s = null;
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
	let m = R(() => new Set(n.value.map((e) => e.key))), h = R(() => t.value?.lost() ?? null), g = R(() => !!t.value && n.value.length > 0 && !r.value && !h.value);
	function _(e) {
		n.value = n.value.filter((t) => t.key !== e), i.value = "";
	}
	function v(e) {
		let o = t.value;
		o && !r.value && (a.value = "", m.value.has(e.key) ? _(e.key) : f(e.key) || (n.value = o.many ? [...n.value, e] : [e], i.value = ""));
	}
	function y(e) {
		return !t.value || r.value || f(e.key) ? !1 : (n.value = [e], i.value = "", !0);
	}
	async function b() {
		let a = t.value, o = e.version.value;
		if (!a || !g.value) return !1;
		r.value = !0, i.value = "";
		try {
			await a.finish(n.value);
		} catch (e) {
			return t.value === a && (r.value = !1, i.value = `没存上：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		return t.value === a && e.version.value === o && u(), !0;
	}
	return Ce([e.version, e.page], () => {
		t.value && u();
	}, { flush: "sync" }), Ce(() => t.value?.has ? n.value.filter((e) => !t.value.has(e.key)) : [], (e) => {
		if (!e.length) return;
		let t = new Set(e.map((e) => e.key));
		n.value = n.value.filter((e) => !t.has(e.key)), a.value = `${e.map((e) => `「${e.name}」`).join("")}已经不在了，去掉了`;
	}), {
		job: t,
		onMap: o,
		picked: n,
		keys: m,
		busy: r,
		error: i,
		note: a,
		lost: h,
		ready: g,
		start: l,
		cancel: u,
		left: d,
		why: f,
		toggle: v,
		only: y,
		drop: _,
		finish: b
	};
}
var gr = m("pick", () => hr({
	version: ae(We(), "contextVersion"),
	page: ae(D(), "page")
})), _r = (e) => Array.isArray(e) && typeof e[0] == "number", vr = (e) => e.type === "Polygon" || e.type === "MultiPolygon", yr = (e) => JSON.parse(JSON.stringify(e));
function br(e, t) {
	if (e.type === "GeometryCollection") return;
	let n = (r, i, a, o) => {
		_r(r) ? t(r, i, vr(e) && a >= 4 && o === a - 1) : Array.isArray(r) && r.forEach((e, t) => n(e, [...i, t], r.length, t));
	};
	n(e.coordinates, [], 0, 0);
}
function xr(e, t) {
	let n = [];
	return br(e, (e, r, i) => {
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
function Sr(e, t, n) {
	if (!t.length) return n;
	let r = e;
	for (let e = 0; e < t.length - 1; e++) r = r[t[e]];
	return r[t[t.length - 1]] = n, e;
}
var Cr = (e, t) => t.reduce((e, t) => e[t], e);
function wr(e, t, n) {
	if (e.type === "GeometryCollection") return e;
	let r = yr(e), i = [...n], a = Sr(r.coordinates, t, i);
	if (vr(e) && t.length && t[t.length - 1] === 0) {
		let e = Cr(a, t.slice(0, -1));
		e.length >= 4 && (e[e.length - 1] = [...n]);
	}
	return {
		...r,
		coordinates: a
	};
}
function Tr(e, t, n, r, i) {
	if (e.type === "GeometryCollection") return {
		...e,
		geometries: e.geometries.map((e) => Tr(e, t, n, r, i))
	};
	let a = yr(e), o = a.coordinates, s = [];
	br(e, (e, a) => {
		let [o, c] = r(e[0], e[1]), [l, u] = i(o + t, c + n);
		s.push([a, [
			l,
			u,
			...e.slice(2)
		]]);
	});
	let c = o;
	for (let [e, t] of s) c = Sr(c, e, t);
	return {
		...a,
		coordinates: c
	};
}
function Er(e, t) {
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
var Dr = (e, t, n) => {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((e.x - t[0]) * r + (e.y - t[1]) * i) / a)) : 0;
	return Math.hypot(e.x - (t[0] + o * r), e.y - (t[1] + o * i));
}, Or = (e, t) => {
	let n = !1;
	for (let r of t) for (let t = 0, i = r.length - 1; t < r.length; i = t++) {
		let [a, o] = r[t], [s, c] = r[i];
		o > e.y != c > e.y && e.x < (s - a) * (e.y - o) / (c - o) + a && (n = !n);
	}
	return n;
}, kr = (e) => {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return Math.abs(t / 2);
};
function Ar(e, t, n, r = !1) {
	let a = (r ? 20 : 12) / (n || 1), o = null;
	for (let r of e.markers) {
		let e = Math.hypot(r.x - t.x, r.y - t.y);
		e <= (r.icon ? Math.max(a, (jt(i(r.style, r.iconLevel)) + 3) / (n || 1)) : a) && (!o || e < o.d) && (o = {
			m: r,
			d: e
		});
	}
	return o ? {
		key: o.m.key,
		x: o.m.x,
		y: o.m.y
	} : null;
}
function jr(e, t, n, r = !1) {
	let a = n || 1, o = (r ? 20 : 12) / a, s = (r ? 14 : 8) / a, c = e.markers.flatMap((e) => {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		return n <= (e.icon ? Math.max(o, (jt(i(e.style, e.iconLevel)) + 3) / a) : o) ? [{
			key: e.key,
			d: n
		}] : [];
	}).sort((e, t) => e.d - t.d).map((e) => e.key), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
	for (let n of e.streets) for (let e = 1; e < n.points.length; e++) {
		let r = Dr(t, n.points[e - 1], n.points[e]);
		r <= s && r < (l.get(n.key) ?? Infinity) && (l.set(n.key, r), n.name.trim() && u.add(n.key));
	}
	let d = [...l].sort((e, t) => e[1] - t[1]).map(([e]) => e), f = [];
	for (let n of e.regions) {
		if (!Or(t, n.geometry.type === "Polygon" ? n.geometry.coordinates : n.geometry.coordinates.flat())) continue;
		n.named !== !1 && u.add(n.key);
		let e = n.polygons.filter((e) => Or(t, [e])).map(kr).filter((e) => e > 0);
		f.push({
			key: n.key,
			a: Math.min(...e.length ? e : n.polygons.map(kr).filter((e) => e > 0), Infinity)
		});
	}
	f.sort((e, t) => e.a - t.a);
	let p = f.map((e) => e.key), m = (e) => u.has(e), h = (e) => !u.has(e);
	return {
		markers: c,
		lines: d,
		regions: p,
		order: [.../* @__PURE__ */ new Set([
			...c,
			...d.filter(m),
			...p.filter(m),
			...d.filter(h),
			...p.filter(h)
		])],
		first: d.some(m) ? d.filter(m) : p.some(m) ? [] : d
	};
}
var Mr = (e) => e.markers.length ? e.markers.length >= 2 ? e.markers : null : e.first.length >= 2 ? e.first : null, Nr = (e, t, n, r = !1) => jr(e, t, n, r).order[0] ?? null;
function Pr(e, t, n, r = !1) {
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
function Fr(e) {
	if (e.type === "GeometryCollection" || e.type === "Point" || e.type === "MultiPoint") return [];
	let t = [], n = (r, i) => {
		Array.isArray(r) && (r.length && _r(r[0]) ? t.push({
			path: i,
			pos: r,
			ring: vr(e)
		}) : r.forEach((e, t) => n(e, [...i, t])));
	};
	return n(e.coordinates, []), t;
}
function Ir(e, t) {
	let n = [];
	for (let r of Fr(e)) for (let e = 0; e + 1 < r.pos.length; e++) {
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
function Lr(e, t, n, r = !1) {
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
function Rr(e, t, n) {
	if (e.type === "GeometryCollection" || !t.length) return {
		geometry: e,
		ref: t
	};
	let r = yr(e), i = Cr(r.coordinates, t.slice(0, -1)), a = t[t.length - 1] + 1;
	return i.splice(a, 0, [...n]), {
		geometry: r,
		ref: [...t.slice(0, -1), a]
	};
}
function zr(e, t) {
	if (e.type === "GeometryCollection") return { refused: "这个形状比较复杂，只能整体移动" };
	if (e.type === "Point") return { refused: "点没有顶点可删，要删整个点请用「删除」" };
	let n = yr(e);
	if (e.type === "MultiPoint") {
		let e = n.coordinates;
		return e.length < 2 ? { refused: "多点至少要留 1 个，要删整个请用「删除」" } : (e.splice(t[0], 1), { geometry: n });
	}
	let r = Cr(n.coordinates, t.slice(0, -1)), i = t[t.length - 1];
	if (vr(e)) {
		if (r.length <= 4) return { refused: "面至少要 3 个点，不能再删了" };
		r.splice(i, 1), i === 0 && (r[r.length - 1] = [...r[0]]);
	} else {
		if (r.length <= 2) return { refused: "线至少要 2 个点，不能再删了" };
		r.splice(i, 1);
	}
	return { geometry: n };
}
// src/core/map/vendor/atlas-lighting/app/utils/guards.ts
function Br(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var Vr = 4096, Hr = 1 << 17, Ur = .3, Wr = 2.4;
function Gr(e, t, n) {
	let r = Math.min(e, t * .7), i = Math.min(1, Math.max(0, (t - n) / Math.max(t - r, .001)));
	return (i * (2 - i)) ** (1.5 * Wr);
}
var Kr = .4, qr = {
	bright: 1.25,
	dim: .4
}, Jr = .9, Yr = { reach: .35 }, Xr = .5, Zr = .12, Qr = .55;
function $r(e) {
	return Ur * e;
}
var ei = .25, ti = {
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
}, ni = {
	share: .4,
	cells: 3,
	level: .4,
	fade: .6,
	blur: .1
}, ri = {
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
}, ii = {
	gain: .8,
	size: .25
};
function ai(e, t = Vr) {
	return Math.max(2, Math.max(e.width, e.height) / t);
}
function oi(e) {
	return Math.max(3, e * Math.SQRT2 + .01);
}
function si(e) {
	return e * .75;
}
function ci(e) {
	return 1.5 * e;
}
function li(e) {
	return oi(e) + si(e);
}
function ui(e) {
	return oi(e) + si(e) + e;
}
function di(e) {
	return oi(e) + si(e) + 5 * e;
}
function fi(e) {
	return 2 * (oi(e) + si(e)) + 2 * e;
}
var pi = fi(2), mi = {
	together: () => !1,
	points: []
};
function hi(e) {
	if (e.length < 2) return mi;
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
		for (let n = e + 1; n < i.length && i[n].minX <= t.maxX + pi; n++) {
			let e = i[n];
			if (e.minY > t.maxY + pi || e.maxY < t.minY - pi) continue;
			let a = gi(t.wall, e.wall), o = a && gi(e.wall, t.wall);
			a && o && !vi(t.wall, e.wall) && (r(t.wall, e.wall, a), r(e.wall, t.wall, o));
		}
	}
	let a = (e, t) => !!e && t >= e[0] - 1e-9 && t <= e[1] + 1e-9;
	return {
		together: (e, n, r, i) => a(t.get(e)?.get(r), n) && a(t.get(r)?.get(e), i),
		points: n
	};
}
function gi(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(i, a), s = Infinity, c = -Infinity, l = (e, t) => {
		e > t || t < 0 || e > 1 || (s = Math.min(s, Math.max(0, e)), c = Math.max(c, Math.min(1, t)));
	};
	for (let i of [t.p1, t.p2]) {
		let t = n * n + r * r, a = 2 * ((e.p1.x - i.x) * n + (e.p1.y - i.y) * r), o = (e.p1.x - i.x) ** 2 + (e.p1.y - i.y) ** 2 - pi ** 2, s = a * a - 4 * t * o;
		t > 0 && s >= 0 && l((-a - Math.sqrt(s)) / (2 * t), (-a + Math.sqrt(s)) / (2 * t));
	}
	if (o > 0) {
		let s = _i(((e.p1.x - t.p1.x) * -a + (e.p1.y - t.p1.y) * i) / o, (n * -a + r * i) / o, -pi, pi), c = _i(((e.p1.x - t.p1.x) * i + (e.p1.y - t.p1.y) * a) / o, (n * i + r * a) / o, 0, o);
		s && c && l(Math.max(s[0], c[0]), Math.min(s[1], c[1]));
	}
	return s <= c ? [s, c] : null;
}
function _i(e, t, n, r) {
	if (Math.abs(t) < 1e-12) return e >= n && e <= r ? [-Infinity, Infinity] : null;
	let i = (n - e) / t, a = (r - e) / t;
	return [Math.min(i, a), Math.max(i, a)];
}
function vi(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < 1e-10) return !1;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 && [e.p1, e.p2].every((e) => yi(e, t)) && [t.p1, t.p2].every((t) => yi(t, e));
}
function yi(e, t) {
	let n = t.p2.x - t.p1.x, r = t.p2.y - t.p1.y, i = Math.max(0, Math.min(1, ((e.x - t.p1.x) * n + (e.y - t.p1.y) * r) / (n * n + r * r || 1)));
	return Math.hypot(e.x - t.p1.x - n * i, e.y - t.p1.y - r * i) > pi;
}
// src/core/map/vendor/atlas-lighting/app/vision/limitedRays.ts
var bi = 1e-10;
function xi(e, t, n, r) {
	let { p1: i, p2: a } = r, o = a.x - i.x, s = a.y - i.y, c = t * s - n * o;
	if (Math.abs(c) < bi) return null;
	let l = ((i.x - e.x) * s - (i.y - e.y) * o) / c, u = ((i.x - e.x) * n - (i.y - e.y) * t) / c;
	return l < bi || u < -1e-10 || u > 1.0000000001 ? null : {
		t: l,
		wall: r,
		u
	};
}
function Si(e, t) {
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
function Ci(e) {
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
			let a = wi(r.wall, e.wall);
			a && n.push(a);
		}
	}
	return n;
}
function wi(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < bi) return null;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 ? {
		x: e.p1.x + n * s,
		y: e.p1.y + r * s
	} : null;
}
// src/core/map/vendor/atlas-lighting/app/utils/numberInput.ts
function Ti(e) {
	return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : void 0;
}
// src/core/map/vendor/atlas-lighting/app/vision/outlineIndex.ts
var Ei = 2 * Math.PI, Di = 4096, Oi = 1e-6, ki = .001, Ai = 2e-4, ji = Math.PI - .001;
function Mi(e) {
	return Math.min(4095, Math.max(0, Math.floor((e + Math.PI) / Ei * Di)));
}
function Ni(e, t, n = Float64Array.from(t, (t) => Math.atan2(t.y - e.y, t.x - e.x))) {
	let r = t.length, i = new Float64Array(r);
	for (let n = 0; n < r; n++) {
		let r = t[n];
		if (i[n] = (r.x - e.x) ** 2 + (r.y - e.y) ** 2, i[n] < ki * ki) return null;
	}
	let a = new Int32Array(r), o = new Int32Array(r), s = /* @__PURE__ */ new Int32Array(4097);
	for (let e = 0; e < r; e++) {
		let c = (e + 1) % r, l = Ai * Ai * ((t[c].x - t[e].x) ** 2 + (t[c].y - t[e].y) ** 2);
		if (i[e] < l || i[c] < l) return null;
		let u = n[e], d = n[c] - u;
		if (d > Math.PI && (d -= Ei), d < -Math.PI && (d += Ei), d < 0 && (u = n[c], d = -d), d > ji) return null;
		let f = Math.floor((u - Oi + Math.PI) / Ei * Di), p = Math.floor((u + d + Oi + Math.PI) / Ei * Di);
		a[e] = f, o[e] = Math.min(Di, p - f + 1);
		for (let t = 0; t < o[e]; t++) s[((f + t) % Di + Di) % Di + 1]++;
	}
	for (let e = 0; e < Di; e++) s[e + 1] += s[e];
	let c = new Int32Array(s[Di]), l = s.slice(0, Di);
	for (let e = 0; e < r; e++) for (let t = 0; t < o[e]; t++) c[l[((a[e] + t) % Di + Di) % Di]++] = e;
	return {
		starts: s,
		edges: c
	};
}
function Pi(e, t, n, r) {
	let i = Math.cos(n), a = Math.sin(n), o = t.length, s = Math.atan2(a, i), c = Infinity;
	if (!r || Number.isNaN(s)) for (let n = 0; n < o; n++) c = Math.min(c, mt(e, i, a, t[n], t[(n + 1) % o]));
	else {
		let n = Mi(s);
		for (let s = r.starts[n]; s < r.starts[n + 1]; s++) {
			let n = r.edges[s];
			c = Math.min(c, mt(e, i, a, t[n], t[(n + 1) % o]));
		}
	}
	return Number.isFinite(c) ? {
		x: e.x + i * c,
		y: e.y + a * c
	} : { ...e };
}
// src/core/map/vendor/atlas-lighting/app/vision/visionCone.ts
var Fi = 2 * Math.PI, Ii = Math.PI / 180, Li = 360, Ri = 1e-9, zi = 2 * Math.PI / 64;
function Bi(e) {
	return ((e ?? 0) + 180) % 360;
}
function Vi(e, t, n = 0) {
	let r = Ui(t);
	if (r !== void 0) return {
		facing: ((e ?? 0) - 90) * Ii,
		angle: r * Ii,
		...n > 0 && { apex: n }
	};
}
function Hi(e, t) {
	return e === t || !!e && !!t && e.facing === t.facing && e.angle === t.angle && (e.apex ?? 0) === (t.apex ?? 0);
}
function Ui(e) {
	let t = Ti(e);
	return t !== void 0 && t < Li ? Math.max(1, t) : void 0;
}
function Wi(e, t, n) {
	let r = n.facing - n.angle / 2, i = r + n.angle, a = Float64Array.from(t, (t) => A(e, t)), o = Ni(e, t, a), s = [
		Pi(e, t, r, o),
		...Gi(e, t, r, n.angle, a),
		Pi(e, t, i, o)
	], c = n.apex ?? 0;
	return c > 0 ? Yi([...s, ...Ki(e, t, a, i, Fi - n.angle, c, o)]) : [{ ...e }, ...s];
}
function Gi(e, t, n, r, i) {
	return t.map((t, r) => ({
		point: t,
		rel: Zi((Number.isNaN(i[r]) ? A(e, t) : i[r]) - n)
	})).filter(({ rel: e }) => e > Ri && e < r - Ri).sort((e, t) => e.rel - t.rel).map(({ point: e }) => e);
}
function Ki(e, t, n, r, i, a, o) {
	let s = [], c = [];
	t.forEach((r, i) => {
		let o = qi(e, r, a);
		s.push(o), c.push(o === r ? n[i] : NaN);
		for (let n of Ji(e, r, t[(i + 1) % t.length], a)) s.push(n), c.push(NaN);
	});
	let l = Math.ceil(i / zi);
	for (let n = 1; n < l; n++) s.push(qi(e, Pi(e, t, r + i * n / l, o), a)), c.push(NaN);
	return [
		qi(e, Pi(e, t, r, o), a),
		...Gi(e, s, r, i, Float64Array.from(c)),
		qi(e, Pi(e, t, r + i, o), a)
	];
}
function qi(e, t, n) {
	let r = Math.hypot(t.x - e.x, t.y - e.y);
	return r <= n ? t : {
		x: e.x + (t.x - e.x) * n / r,
		y: e.y + (t.y - e.y) * n / r
	};
}
function Ji(e, t, n, r) {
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
function Yi(e) {
	let t = e.filter((t, n) => n === 0 || !Xi(t, e[n - 1]));
	return t.length > 1 && Xi(t[t.length - 1], t[0]) ? t.slice(0, -1) : t;
}
function Xi(e, t) {
	return Math.abs(e.x - t.x) < 1e-9 && Math.abs(e.y - t.y) < 1e-9;
}
function Zi(e) {
	let t = (e % Fi + Fi) % Fi;
	return t > Fi - Ri ? 0 : t;
}
// src/core/map/vendor/atlas-lighting/app/vision/angularSpans.ts
var Qi = 1e-4;
function $i(e, t) {
	let [n, r] = e < t ? [e, t] : [t, e], i = r - n > Math.PI;
	return {
		from: i ? r : n,
		to: i ? n : r,
		wraps: i
	};
}
function ea(e, t) {
	return t.map((t) => ({
		wall: t,
		...$i(A(e, t.p1), A(e, t.p2))
	}));
}
function ta(e, t, n, r) {
	return n ? r >= e - 1e-4 || r <= t + 1e-4 : e <= r + 1e-4 && t >= r - 1e-4;
}
function na(e, t) {
	return ta(e.from, e.to, e.wraps, t);
}
// src/core/map/vendor/atlas-lighting/app/lighting/segments.ts
function ra(e) {
	return [
		e.p1.x,
		e.p1.y,
		e.p2.x,
		e.p2.y
	];
}
function ia(e, t, [n, r, i, a]) {
	let o = i - n, s = a - r, c = Math.max(0, Math.min(1, ((e - n) * o + (t - r) * s) / Math.max(o * o + s * s, 1e-9)));
	return Math.hypot(e - n - o * c, t - r - s * c);
}
function aa(e, t, n, r, [i, a, o, s]) {
	let c = n - e, l = r - t, u = o - i, d = s - a, f = c * d - l * u;
	if (Math.abs(f) < 1e-12) return !1;
	let p = ((i - e) * d - (a - t) * u) / f, m = ((i - e) * l - (a - t) * c) / f;
	return p > 1e-6 && p <= 1 && m >= 0 && m <= 1;
}
function oa(e, t) {
	return e.blocks === void 0 || e.blocks === t;
}
function sa(e, t = 0) {
	return e.some((e) => e.band) ? e.filter((e) => !e.band || t >= e.band[0] && t < e.band[1]) : e;
}
function ca(e) {
	return (e.type === "door" || e.type === "secret-door") && !(e.closed ?? !0) || e.p1.x === e.p2.x && e.p1.y === e.p2.y;
}
function la(e) {
	return e.blocks === "movement" || ca(e);
}
function ua(e, t) {
	let n = [], r = [], i = [];
	for (let a of e) la(a) || t && !oa(a, t) || (a.limited ? i.push(a) : a.direction || a.seeThrough ? r.push(a) : n.push(ra(a)));
	return {
		twoWay: n,
		oneWay: r,
		limited: i
	};
}
function da({ twoWay: e, oneWay: t }) {
	return [...e, ...t.map(ra)];
}
function fa(e) {
	return [...da(e), ...e.limited.map(ra)];
}
// src/core/map/vendor/atlas-lighting/app/vision/wallReach.ts
function pa(e, n, r) {
	if (la(e) || r && !oa(e, r)) return !1;
	let i = e.seeThrough;
	if (i) {
		let r = Math.sqrt(t(n, e.p1, e.p2));
		if (i.near ? r < i.distance : r > i.distance) return !1;
	}
	return !e.direction || Le(n, e.p1, e.p2, e.direction);
}
function ma(e, n, r, i) {
	return pa(e, n, i) && t(n, e.p1, e.p2) <= r;
}
// src/core/map/vendor/atlas-lighting/app/vision/edgeOn.ts
var ha = 1e-5;
function ga(e, t) {
	let { p1: n, p2: r } = e, i = r.x - n.x, a = r.y - n.y, o = (n.x - t.x) * a - (n.y - t.y) * i;
	if (o === 0) return !1;
	let s = Math.max((n.x - t.x) ** 2 + (n.y - t.y) ** 2, (r.x - t.x) ** 2 + (r.y - t.y) ** 2);
	return o * o < ha * ha * s * (i * i + a * a);
}
function _a(e, t, n, r, i) {
	let { scratch: a, walls: o } = e.grid;
	for (let s of e.edgeOn) {
		if (!ta(a.from[s], a.to[s], a.wraps[s] === 1, t)) continue;
		let c = mt(e.origin, n, r, o[s].p1, o[s].p2);
		c < i.t && (i.t = c, i.wall = s);
	}
}
// src/core/map/vendor/atlas-lighting/app/vision/distinctEnds.ts
var va = /* @__PURE__ */ new Float64Array(2), ya = new Uint32Array(va.buffer);
function ba(e, t) {
	va[0] = e, va[1] = t;
	let n = Math.imul(ya[0] ^ 2654435769, 2246822507);
	return n = Math.imul(n ^ ya[1] ^ n >>> 13, 3266489909), n = Math.imul(n ^ ya[2] ^ n >>> 16, 2246822507), n = Math.imul(n ^ ya[3] ^ n >>> 13, 3266489909), (n ^ n >>> 16) >>> 0;
}
function xa(e) {
	let t = e.length / 2, n = 16;
	for (; n < t * 2;) n *= 2;
	let r = new Int32Array(n).fill(-1), i = new Int32Array(t), a = new Int32Array(t), o = 0;
	for (let s = 0; s < t; s++) {
		let t = e[s * 2], c = e[s * 2 + 1], l = ba(t, c) & n - 1;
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
var Sa = .001, Ca = 512, wa = 8, Ta = 4, Ea = 1e6, Da = 0x38d7ea4c68000;
function Oa(e, t, n, r, i, a, o) {
	let { minX: s, minY: c, cell: l, cols: u, rows: d } = e, f = Math.min(n, i), p = Math.max(n, i), m = ka(Math.floor((f - a - c) / l), d), h = ka(Math.floor((p + a - c) / l), d);
	for (let e = m; e <= h; e++) {
		let d = c + e * l, m = Math.min(p, Math.max(f, d - a)), h = Math.max(f, Math.min(p, d + l + a)), g, _;
		n === i ? (g = t, _ = r) : (g = t + (r - t) * Math.min(1, Math.max(0, (m - n) / (i - n))), _ = t + (r - t) * Math.min(1, Math.max(0, (h - n) / (i - n)))), o(e, ka(Math.floor((Math.min(g, _) - a - s) / l), u), ka(Math.floor((Math.max(g, _) + a - s) / l), u));
	}
}
function ka(e, t) {
	return e < 0 ? 0 : e >= t ? t - 1 : e;
}
function Aa(e, t, n, r) {
	let i = 0;
	for (let a = 0; a < e.length && i <= r; a += 4) Oa(t, e[a], e[a + 1], e[a + 2], e[a + 3], n, (e, t, n) => {
		i += n - t + 1;
	});
	return i;
}
function ja(e, t) {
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
	let l = i - n, u = a - r, d = Math.max(l, u), f = Math.max(o / s, d / Ca * (1 + 1e-9), d * 1e-12);
	for (;;) {
		let i = {
			minX: n,
			minY: r,
			cell: f,
			cols: Math.max(1, Math.ceil(l / f)),
			rows: Math.max(1, Math.ceil(u / f))
		};
		if (i.cols === 1 && i.rows === 1 || Aa(e, i, t, wa * s) <= wa * s) return i;
		f *= 2;
	}
}
function Ma(e) {
	let t = new Float64Array(e.length * 4);
	return e.forEach((e, n) => {
		t[n * 4] = e.p1.x, t[n * 4 + 1] = e.p1.y, t[n * 4 + 2] = e.p2.x, t[n * 4 + 3] = e.p2.y;
	}), t;
}
function Na(e, t = Sa) {
	let n = Ma(e), r = ja(n, t), i = r.cols * r.rows, a = new Int32Array(i + 1), o = (e, i) => Oa(r, n[e * 4], n[e * 4 + 1], n[e * 4 + 2], n[e * 4 + 3], t, i);
	for (let t = 0; t < e.length; t++) o(t, (e, t, n) => {
		for (let i = t; i <= n; i++) a[e * r.cols + i + 1]++;
	});
	for (let e = 0; e < i; e++) a[e + 1] += a[e];
	let s = new Int32Array(a[i]), c = a.slice(0, i);
	for (let t = 0; t < e.length; t++) o(t, (e, n, i) => {
		for (let a = n; a <= i; a++) s[c[e * r.cols + a]++] = t;
	});
	let { ends: l, count: u } = xa(n), d = e.length;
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
function Pa(e, t) {
	if (t.length !== e.kept.length) return !1;
	let { coords: n } = e;
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		if (i !== e.kept[r] || !Object.is(i.p1.x, n[r * 4]) || !Object.is(i.p1.y, n[r * 4 + 1]) || !Object.is(i.p2.x, n[r * 4 + 2]) || !Object.is(i.p2.y, n[r * 4 + 3])) return !1;
	}
	return !0;
}
function Fa(e) {
	return Math.abs(e) <= Ea;
}
function Ia(e) {
	return e >= 0 && e <= Da;
}
function La(e) {
	return e.every((e) => Fa(e.p1.x) && Fa(e.p1.y) && Fa(e.p2.x) && Fa(e.p2.y));
}
var Ra = [];
function za(e) {
	let t = Ra.findIndex((t) => t.walls === e);
	if (t >= 0) {
		let [n] = Ra.splice(t, 1);
		if (Pa(n, e)) return Ra.unshift(n), n;
	}
	if (!La(e)) return null;
	let n = Na(e);
	return Ra.unshift(n), Ra.length = Math.min(Ra.length, Ta), n;
}
// src/core/map/vendor/atlas-lighting/app/vision/gridRays.ts
function Ba(e) {
	return e >= 4294967294 ? 1 : e + 1;
}
function Va(e, t, n, r) {
	let { scratch: i, walls: a } = e;
	i.call = Ba(i.call), i.call === 1 && (i.inReach.fill(0), i.endCall.fill(0));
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
		if (i.inReach[e] === o.call || !(g ? pa(n, t, r) : ma(n, t, s, r))) return;
		i.inReach[e] = o.call, i.reach[o.reachCount++] = e, n.limited && (o.limited = !0), ga(n, t) && o.edgeOn.push(e);
		let c = $i(Ha(o, e * 2), Ha(o, e * 2 + 1));
		i.from[e] = c.from, i.to[e] = c.to, i.wraps[e] = +!!c.wraps;
	};
	if (t.x - n <= c && t.y - n <= l && t.x + n >= p && t.y + n >= m) for (let e = 0; e < a.length; e++) _(e);
	else Oa(e, t.x, t.y, t.x, t.y, n, (t, n, r) => {
		for (let i = t * d + n; i <= t * d + r; i++) for (let t = e.starts[i]; t < e.starts[i + 1]; t++) _(e.items[t]);
	});
	return o;
}
function Ha(e, t) {
	let { scratch: n, ends: r, coords: i } = e.grid, a = r[t];
	return n.endCall[a] !== e.call && (n.endCall[a] = e.call, n.endAngle[a] = A(e.origin, {
		x: i[t * 2],
		y: i[t * 2 + 1]
	}), n.endHidden[a] = 0), n.endAngle[a];
}
var Ua = {
	t: 0,
	wall: -1
};
function Wa(e, t, n, r, i, a) {
	Ua.t = n, Ua.wall = -1, Ga(e, t, r, i, a), e.edgeOn.length > 0 && !(r && Ua.wall >= 0) && _a(e, t, i, a, Ua);
}
function Ga(e, t, n, r, i) {
	let { grid: a, origin: o } = e, { scratch: s, walls: c, minX: l, minY: u, cell: d, cols: f, rows: p, starts: m, items: h } = a, g = Ua.t, _ = 0, v = Infinity, y = l + f * d, b = u + p * d;
	if (r !== 0) {
		let e = (l - o.x) / r, t = (y - o.x) / r;
		_ = Math.max(_, Math.min(e, t)), v = Math.min(v, Math.max(e, t));
	} else if (o.x < l || o.x > y) return;
	if (i !== 0) {
		let e = (u - o.y) / i, t = (b - o.y) / i;
		_ = Math.max(_, Math.min(e, t)), v = Math.min(v, Math.max(e, t));
	} else if (o.y < u || o.y > b) return;
	if (_ > v || _ > g) return;
	s.walk = Ba(s.walk), s.walk === 1 && s.seen.fill(0);
	let x = s.walk, S = Math.min(f - 1, Math.max(0, Math.floor((o.x + r * _ - l) / d))), C = Math.min(p - 1, Math.max(0, Math.floor((o.y + i * _ - u) / d))), w = r > 0 ? 1 : r < 0 ? -1 : 0, T = i > 0 ? 1 : i < 0 ? -1 : 0;
	for (;;) {
		let a = C * f + S;
		for (let l = m[a]; l < m[a + 1]; l++) {
			let a = h[l];
			if (s.seen[a] === x || (s.seen[a] = x, s.inReach[a] !== e.call || !ta(s.from[a], s.to[a], s.wraps[a] === 1, t))) continue;
			let u = c[a], d = mt(o, r, i, u.p1, u.p2);
			if (d < Ua.t && (Ua.t = d, Ua.wall = a, n)) return;
		}
		let g = w > 0 ? (l + (S + 1) * d - o.x) / r : w < 0 ? (l + S * d - o.x) / r : Infinity, _ = T > 0 ? (u + (C + 1) * d - o.y) / i : T < 0 ? (u + C * d - o.y) / i : Infinity, v = Math.min(g, _);
		if (Ua.t < v * .999999999 || (g <= _ ? S += w : C += T, S < 0 || S >= f || C < 0 || C >= p)) return;
	}
}
function Ka(e, t, n, r = Math.cos(t), i = Math.sin(t)) {
	return Wa(e, t, n, !1, r, i), {
		t: Ua.t,
		wall: Ua.wall
	};
}
function qa(e, t, n) {
	return Ja(e, t, n, Math.cos(t), Math.sin(t)) >= 0;
}
function Ja(e, t, n, r, i) {
	return Wa(e, t, n, !0, r, i), Ua.t < n ? Ua.wall : -1;
}
function Ya(e, t, n, r, i, a) {
	let { scratch: o, walls: s } = e.grid;
	return o.inReach[t] !== e.call || !ta(o.from[t], o.to[t], o.wraps[t] === 1, n) ? !1 : mt(e.origin, r, i, s[t].p1, s[t].p2) < a;
}
function Xa(e, t, n, r) {
	let { grid: i } = e, { scratch: a, walls: o, cols: s, starts: c, items: l } = i;
	a.walk = Ba(a.walk), a.walk === 1 && a.seen.fill(0);
	let u = a.walk, d = [];
	return Oa(i, t.x, t.y, n.x, n.y, r, (i, f, p) => {
		for (let m = i * s + f; m <= i * s + p; m++) for (let i = c[m]; i < c[m + 1]; i++) {
			let s = l[i];
			a.seen[s] !== u && (a.seen[s] = u, a.inReach[s] === e.call && Za(t, n, o[s], r) && d.push(s));
		}
	}), d;
}
function Za(e, n, r, i) {
	let { p1: a, p2: o } = r, s = (e, t, n) => (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x), c = s(e, n, a), l = s(e, n, o), u = s(a, o, e), d = s(a, o, n);
	if ((c > 0 && l < 0 || c < 0 && l > 0) && (u > 0 && d < 0 || u < 0 && d > 0)) return !0;
	let f = i * i;
	return t(a, e, n) <= f || t(o, e, n) <= f || t(e, a, o) <= f || t(n, a, o) <= f;
}
// src/core/map/vendor/atlas-lighting/app/vision/hiddenEnds.ts
var Qa = 64, $a = 2 * Math.PI / Qa;
function eo(e) {
	return {
		boundary: e,
		last: new Int32Array(Qa).fill(-1)
	};
}
function to(e, t, n, r, i) {
	let { origin: a, radius: o } = e, s = Math.min(o, Math.hypot(t - a.x, n - a.y) * .999999999);
	if (!i) return qa(e, r, s);
	let c = Math.cos(r), l = Math.sin(r), u = Math.min(63, Math.max(0, Math.floor((r + Math.PI) / $a)));
	for (let t of [
		i.boundary[u],
		i.boundary[(u + 1) % Qa],
		i.last[u]
	]) if (t >= 0 && Ya(e, t, r, c, l, s)) return !0;
	let d = Ja(e, r, s, c, l);
	return d >= 0 && (i.last[u] = d), d >= 0;
}
var no = 1e-5;
function ro(e) {
	return -Math.PI + 2 * Math.PI * e / 64;
}
function io(e) {
	let t = e.length, n = new Float64Array(3 * t), r = 0, i = 0, a = 0;
	for (let o = 0; o < n.length; o++) {
		let s = r < t ? e[r] - no : Infinity, c = i < t ? e[i] : Infinity, l = a < t ? e[a] + no : Infinity;
		s <= c && s <= l ? (n[o] = s, r++) : c <= l ? (n[o] = c, i++) : (n[o] = l, a++);
	}
	return n;
}
function ao(e, t, n, r) {
	let i = io(e.subarray(0, t).sort()), a = io(n.subarray(0, r).sort()), o = 64 + i.length + a.length, s = new Float64Array(o), c = new Uint32Array(o), l = new Uint8Array(o), u = 0, d = 0, f = 0, p = 0;
	for (let e = 0; e < o; e++) {
		let e = d < 64 ? ro(d) : Infinity, t = f < i.length ? i[f] : Infinity, n = p < a.length ? a[p] : Infinity, r, o;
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
function oo(e, t, n) {
	return t.wall < 0 || n.wall < 0 || !(t.t < e.radius) || !(n.t < e.radius) ? !1 : e.grid.walls[t.wall] === e.grid.walls[n.wall];
}
function so(e, t, n) {
	return !n && e >= -Math.PI && e <= Math.PI && t >= -Math.PI && t <= Math.PI;
}
function co(e, t, n) {
	let { scratch: r } = e.grid;
	return e.edgeOn.every((e) => {
		let i = r.from[e] - 2 * Qi, a = r.to[e] + 2 * Qi;
		return r.wraps[e] === 1 ? n < i && t > a : n < i || t > a;
	});
}
function lo(e, t, n, r) {
	let i = Xa(e, t, n, Sa);
	return i.includes(r) || i.push(r), i;
}
function uo(e, t, n, r = Math.cos(n), i = Math.sin(n)) {
	let { origin: a, radius: o, grid: s } = e, { scratch: c, walls: l } = s, u = o;
	for (let e of t) {
		if (!ta(c.from[e], c.to[e], c.wraps[e] === 1, n)) continue;
		let t = l[e];
		u = Math.min(u, mt(a, r, i, t.p1, t.p2));
	}
	return u;
}
// src/core/map/vendor/atlas-lighting/app/vision/culledSweep.ts
function fo(e, t, n, r) {
	if (!Fa(e.x) || !Fa(e.y) || !Ia(t)) return null;
	let i = za(n);
	if (!i) return null;
	let a = Va(i, e, t, r);
	if (a.limited) return null;
	let o = Array.from({ length: 64 }, (e, n) => Ka(a, ro(n), t)), s = mo(a, po(a, eo(Int32Array.from(o, (e) => e.wall))), o);
	return ho(a, s), _o(e, s);
}
function po(e, t) {
	let { grid: n, origin: r, reachCount: i } = e, { scratch: a, coords: o, ends: s } = n, c = new Float64Array(2 * i), l = new Float64Array(2 * i), u = 0, d = 0;
	for (let n = 0; n < i; n++) {
		let i = a.reach[n];
		for (let n = i * 2; n <= i * 2 + 1; n++) {
			let i = o[n * 2], f = o[n * 2 + 1];
			if (i === r.x && f === r.y) continue;
			let p = Ha(e, n), m = s[n];
			a.endHidden[m] === 0 && (a.endHidden[m] = to(e, i, f, p, t) ? 1 : 2), a.endHidden[m] === 1 ? l[d++] = p : c[u++] = p;
		}
	}
	return ao(c, u, l, d);
}
function mo(e, t, n) {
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
		let u = s < 64 && a === ro(s) ? n[s++] : Ka(e, a, e.radius, c, l);
		o.reach[t] = u.t, o.wall[t] = u.wall;
	}
	return o;
}
function ho(e, t) {
	let { cast: n, length: r } = t.plan, i = 0;
	for (; !n[i];) i++;
	let a = i;
	do {
		let o = a + 1;
		for (; o < r && !n[o];) o++;
		o >= r && (o = i), go(e, t, a, o), a = o;
	} while (a !== i);
}
function go(e, t, n, r) {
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
		if (oo(e, p, m) && so(o[n], o[t], t < n) && co(e, o[n], o[t])) {
			let r = lo(e, {
				x: i.x + c[n] * p.t,
				y: i.y + l[n] * p.t
			}, {
				x: i.x + c[t] * m.t,
				y: i.y + l[t] * m.t
			}, p.wall >= 0 ? p.wall : m.wall);
			for (let i = (n + 1) % s; i !== t; i = (i + 1) % s) u[i] = uo(e, r, o[i], c[i], l[i]);
			continue;
		}
		let h = (n + 1 + Math.floor((r - 1) / 2)) % s, g = Ka(e, o[h], a, c[h], l[h]);
		u[h] = g.t, d[h] = g.wall, f.push(n, h, h, t);
	}
}
function _o(e, { plan: t, dx: n, dy: r, reach: i }) {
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
var vo = 64, yo = 1e-5;
function bo(e, t, n, r) {
	let i = n * n;
	return e.filter((e) => ma(e, t, i, r));
}
function xo(e, t, n, r, i) {
	let a = fo(e, t, n, i) ?? Co(e, t, n, i).polygon;
	return r && r.angle < 2 * Math.PI ? Wi(e, a, r) : a;
}
function So(e, t, n, r) {
	return Co(e, t, n, r, !0);
}
function Co(e, t, n, r, i = !1) {
	let a = bo(n, e, t, r), o = a.some((e) => e.limited), s = [], c = [], l = [];
	for (let e = 0; e < vo; e++) l.push(-Math.PI + 2 * Math.PI * e / vo);
	for (let t of a) for (let n of [t.p1, t.p2]) {
		if (n.x === e.x && n.y === e.y) continue;
		let t = A(e, n);
		l.push(t - yo, t, t + yo);
	}
	let u = o ? hi(a.filter((e) => e.limited)) : null;
	if (u) for (let t of [...Ci(a), ...u.points]) {
		let n = A(e, t);
		l.push(n - yo, n, n + yo);
	}
	l.sort((e, t) => e - t);
	let d = ea(e, a), f = d.filter((e) => e.wraps), p = d.filter((e) => !e.wraps).sort((e, t) => e.from - t.from), m = 0, h = [];
	return {
		polygon: l.map((n) => {
			for (; m < p.length && p[m].from <= n + 1e-4;) h.push(p[m++]);
			h = h.filter((e) => e.to >= n - Qi);
			let r = Math.cos(n), a = Math.sin(n), o = t;
			s.length = 0;
			let l = (t) => {
				if (u && t.limited) {
					let n = xi(e, r, a, t);
					n && s.push(n);
				} else o = Math.min(o, I(e, n, t.p1, t.p2));
			};
			for (let e of h) l(e.wall);
			for (let e of f) na(e, n) && l(e.wall);
			let d = u ? Si(s, u) : null, g = null;
			if (d !== null && d.t < o && (o = d.t, g = d.walls), i) {
				let e = s.reduce((e, t) => t.t < e.t ? t : e, wo);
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
var wo = { t: Infinity };
function To(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let a = t[r], o = t[i];
		a.y > e.y != o.y > e.y && e.x < (o.x - a.x) * (e.y - a.y) / (o.y - a.y) + a.x && (n = !n);
	}
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightArea.ts
function Eo(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let { x: a, y: o } of e) t = Math.min(t, a), n = Math.min(n, o), r = Math.max(r, a), i = Math.max(i, o);
	return [
		t,
		n,
		r - t,
		i - n
	];
}
function Do(e, t) {
	let n = 0;
	for (let r of e) n = Math.max(n, Math.hypot(r.x - t.x, r.y - t.y));
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightingObjects.ts
var Oo = /* @__PURE__ */ new WeakMap(), ko = (e) => typeof e == "number" && Number.isFinite(e);
function Ao(e) {
	return Br(e) ? (Oo.has(e) || Oo.set(e, jo(e)), Oo.get(e) ?? null) : null;
}
function jo(e) {
	let t = (e) => Br(e) && ko(e.x) && ko(e.y);
	if (typeof e.id != "string" || !t(e.p1) || !t(e.p2)) return null;
	let { locked: n, blocks: r, limited: i, ...a } = e, o = (e) => e === void 0 || e === !0, s = r === "sight" || r === "light" || r === "movement";
	return o(n) && i === void 0 && (r === void 0 || s) ? e : {
		...a,
		...n === !0 && { locked: n },
		...s && { blocks: r }
	};
}
// src/core/map/vendor/atlas-lighting/app/vision/wallList.ts
var Mo = /* @__PURE__ */ new WeakMap();
function No(e) {
	let t = Mo.get(e);
	return t || (t = Object.values(e).flatMap((e) => Ao(e) ?? []), Mo.set(e, t)), t;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEnds.ts
var Po = 10;
function Fo(e, t, n, { skip: r, avoid: i = [], also: a = [] } = {}) {
	let o = No(t).flatMap((e) => r?.has(e.id) ? [] : [e.p1, e.p2]), s = null, c = Po / n;
	for (let t of [...o, ...a]) {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		n <= c && !i.some((e) => Lo(e, t)) && (c = n, s = t);
	}
	return s ? {
		x: s.x,
		y: s.y
	} : null;
}
function Io(e, t) {
	return No(t).flatMap((t) => [...Lo(t.p1, e) ? [{
		wallId: t.id,
		end: "p1"
	}] : [], ...Lo(t.p2, e) ? [{
		wallId: t.id,
		end: "p2"
	}] : []]);
}
function Lo(e, t) {
	return Math.abs(e.x - t.x) < 2 && Math.abs(e.y - t.y) < 2;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEdits.ts
function Ro(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = n * n + r * r;
	return i === 0 ? null : ((t.x - e.p1.x) * n + (t.y - e.p1.y) * r) / i;
}
function zo(e, n) {
	if (e.length <= 2) return [...e];
	let r = e[0], i = e[e.length - 1], a = 0, o = 0;
	for (let n = 1; n < e.length - 1; n++) {
		let s = Math.sqrt(t(e[n], r, i));
		s > a && (a = s, o = n);
	}
	if (a <= n) return [r, i];
	let s = zo(e.slice(0, o + 1), n), c = zo(e.slice(o), n);
	return [...s.slice(0, -1), ...c];
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallJoints.ts
var Bo = Math.sin(Math.PI / 180);
function Vo(e) {
	let { id: t, kind: n, ...r } = e;
	return r;
}
function Ho(e, t, n) {
	let r = Lo(t.p1, n) ? t.p2 : t.p1;
	return Lo(e.p2, n) ? {
		...e,
		p2: r
	} : {
		...e,
		p1: r
	};
}
function Uo(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(n, r) * Math.hypot(i, a);
	return o > 0 && Math.abs(n * a - r * i) / o < Bo;
}
function Wo(e, t) {
	let n = e[t];
	if (!n || n.type !== "door" && n.type !== "secret-door") return null;
	let { closed: r, locked: i, ...a } = Vo(n), o = {
		...a,
		type: "solid"
	}, s = [t];
	for (let r of [n.p1, n.p2]) {
		let n = Io(r, e).filter((e) => e.wallId !== t), i = n.length === 1 ? e[n[0].wallId] : void 0;
		i && i.type === "solid" && Uo(i, o) && (o = Ho(Vo(i), o, r), s.push(i.id));
	}
	return {
		remove: s,
		add: [o]
	};
}
// src/core/map/wall-edits.ts
var Go = () => ({
	create: [],
	update: [],
	remove: []
}), Ko = [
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
], qo = {
	door: 0,
	ds: 0,
	move: 20,
	sight: 20,
	light: 20,
	sound: 20,
	dir: 0
};
function Jo(e, t) {
	return e === "door" ? {
		...qo,
		door: 1
	} : e === "secret" ? {
		...qo,
		door: 2
	} : e === "window" ? {
		...qo,
		sight: 30,
		light: 30,
		threshold: {
			light: 2 * t,
			sight: 2 * t,
			attenuation: !0
		}
	} : e === "terrain" ? {
		...qo,
		sight: 10,
		light: 10,
		sound: 10
	} : e === "oneway" ? {
		...qo,
		dir: 1
	} : e === "ethereal" ? {
		...qo,
		move: 0,
		sound: 0
	} : { ...qo };
}
var Yo = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), Xo = (e, t) => [
	e.x,
	e.y,
	t.x,
	t.y
];
function Zo(e, t, n, r, i) {
	let a = e.map(Yo);
	return a.slice(1).flatMap((e, o) => {
		let s = a[o];
		return s.x === e.x && s.y === e.y ? [] : [{
			_id: r(),
			c: Xo(s, e),
			...Jo(t, n),
			...i ? { levels: [i] } : {}
		}];
	});
}
function Qo(e, t) {
	return e.map((e) => {
		let n = e.c[2] - e.c[0], r = e.c[3] - e.c[1], i = t === "left" ? {
			x: r,
			y: -n
		} : {
			x: -r,
			y: n
		}, a = x({
			...e,
			dir: 1
		});
		return {
			...e,
			dir: a && a.x * i.x + a.y * i.y > 0 ? 1 : 2
		};
	});
}
var $o = (e, t) => zo(e, t), es = (e, t = "solid") => {
	let n = Se(e);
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
}, ts = (e, t = () => "solid") => Object.fromEntries(e.flatMap((e) => {
	let n = es(e, t(e));
	return n ? [[e._id, n]] : [];
})), ns = (e, t, n, r = []) => Fo(t, ts(e), n, { also: r });
function rs(e, t, n) {
	let r = null, i = n;
	for (let n of e) {
		let e = es(n);
		if (!e) continue;
		let a = Math.max(0, Math.min(1, Ro(e, t) ?? 0)), o = {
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
var is = (e, t) => {
	let n = j(e).levels, r = j(t).levels;
	return !n.length || !r.length || n.some((e) => r.includes(e));
};
function as(e) {
	let { _id: t, c: n, door: r, ds: i, animation: a, doorSound: o, ...s } = e, { door: c, ds: l, levels: u, ...d } = j(e), f = (e) => Array.isArray(e) ? e.map(f) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, f(e[t])])) : e;
	return JSON.stringify(f({
		...s,
		...d,
		levels: [...u].sort()
	}));
}
var os = (e) => ({
	x: e.c[2] - e.c[0],
	y: e.c[3] - e.c[1]
}), ss = (e, t) => {
	let n = os(e), r = os(t), i = Math.hypot(n.x, n.y) * Math.hypot(r.x, r.y);
	return i > 0 && Math.abs(n.x * r.y - n.y * r.x) / i < Math.sin(Math.PI / 180);
};
function cs(e, t, n) {
	let r = e.find((e) => e._id === t), i = Go();
	if (!r || !es(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || is(e, r)), o = ts(a), s = o[t], c = [s.p1, s.p2].flatMap((e) => {
		let n = Io(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)).filter((e) => ss(e, r));
		return n.length ? [n] : [];
	});
	if (!c.length) return {
		...i,
		remove: [t]
	};
	let l = (e) => !j(e).door && !n.has(e._id) && as(e) === as(r) && (!j(r).dir || os(e).x * os(r).x + os(e).y * os(r).y > 0), { animation: u, doorSound: d, ...f } = r, p = {
		...f,
		door: 0,
		ds: 0
	};
	if (n.has(t) || !c.every((e) => e.length === 1 && l(e[0]))) return {
		...i,
		update: [p]
	};
	let m = new Set(c.map((e) => e[0]._id)), h = Wo(ts(a, (e) => m.has(e._id) ? "solid" : "door"), t), g = a.find((e) => e._id === h.remove.find((e) => e !== t)), _ = h.add[0];
	return {
		create: [],
		update: [{
			...g,
			c: Xo(_.p1, _.p2)
		}],
		remove: h.remove.filter((e) => e !== g._id)
	};
}
function ls(e, t, n) {
	let r = Yo(n), i = Go();
	for (let { wallId: n, end: a } of Io(t, ts(e))) {
		let t = e.find((e) => e._id === n), o = [...t.c];
		if (o.splice(a === "p1" ? 0 : 2, 2, r.x, r.y), Lo({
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
var us = (e) => ({
	...e,
	dir: j(e).dir === 1 ? 2 : 1
}), ds = (e) => Math.hypot(e.c[2] - e.c[0], e.c[3] - e.c[1]);
function fs(e, t, n) {
	let r = es(e);
	if (!r) return null;
	let i = r.p2.x - r.p1.x, a = r.p2.y - r.p1.y, o = (e) => Yo({
		x: r.p1.x + e * i,
		y: r.p1.y + e * a
	}), s = Math.max(0, Math.min(1, Ro(r, t) ?? 0));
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
function ps(e, t, n) {
	let r = fs(e, t, null);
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
function ms(e, t, n) {
	let r = Io(t, ts(e));
	if (r.length !== 2) return { error: "junction" };
	let [i, a] = r.map((t) => e.find((e) => e._id === t.wallId));
	if (n.has(i._id) && n.has(a._id)) return { error: "noted" };
	let o = n.has(i._id) ? i : n.has(a._id) ? a : ds(i) >= ds(a) ? i : a, s = o === i ? a : i, c = (e) => r.find((t) => t.wallId === e._id).end, l = (e) => c(e) === "p1" ? [e.c[2], e.c[3]] : [e.c[0], e.c[1]], u = c(o) === "p1" ? [...l(s), ...l(o)] : [...l(o), ...l(s)], d = (e, t) => {
		let n = j(e).dir;
		return !n || t ? n : 3 - n;
	}, f = as(i) === as(a) && j(i).door === j(a).door && j(i).ds === j(a).ds, p = (e, t) => ({
		...e,
		dir: d(e, t)
	}), m = p(o, !0), h = p(s, c(s) !== c(o));
	return (as(m) !== as(h) || j(m).door !== j(h).door || j(m).ds !== j(h).ds) && (!f || j(i).dir) || u[0] === u[2] && u[1] === u[3] ? { error: "differs" } : {
		create: [],
		update: [{
			...o,
			c: u
		}],
		remove: [s._id]
	};
}
function hs(e, t, n) {
	let r = e.find((e) => e._id === t), i = Go();
	if (!r || !es(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || is(e, r)), o = ts(a), s = o[t], c = [s.p1, s.p2].map((e) => Io(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)));
	if (!c[0].length && !c[1].length) return {
		...i,
		remove: [t]
	};
	let [l, u] = c.map((e) => e.length === 1 && ss(e[0], r) ? e[0] : null), { threshold: d, ...f } = r, p = {
		...f,
		...Jo("wall", 0)
	};
	if (n.has(t) || !l || !u || j(l).door || j(u).door || as(l) !== as(u) || n.has(l._id) && n.has(u._id)) return {
		...i,
		update: [p]
	};
	let m = n.has(l._id) ? l : n.has(u._id) ? u : ds(l) >= ds(u) ? l : u, h = m === l ? u : l, g = (e, t) => Math.hypot(e.c[0] - t.x, e.c[1] - t.y) > Math.hypot(e.c[2] - t.x, e.c[3] - t.y) ? [e.c[0], e.c[1]] : [e.c[2], e.c[3]], _ = m === l ? s.p1 : s.p2, v = m === l ? s.p2 : s.p1, y = g(m, _), b = g(h, v), x = y[0] === m.c[0] && y[1] === m.c[1];
	return {
		create: [],
		update: [{
			...m,
			c: x ? [...y, ...b] : [...b, ...y]
		}],
		remove: [t, h._id]
	};
}
function gs(e) {
	let t = j(e), n = (e) => [
		e.door,
		e.move,
		e.sight,
		e.light,
		e.sound,
		+!!e.dir
	].join();
	return Ko.find((e) => n(j(Jo(e.id, 0))) === n(t))?.id ?? null;
}
function _s(e, t) {
	let n = e.find((e) => e._id === t), r = ts(e);
	if (!n || !r[t]) return n ? [t] : [];
	let i = (e) => `${O(e)}|${M(e)}`, a = [t], o = new Set(a);
	for (let s of [r[t].p1, r[t].p2]) {
		let c = t, l = s;
		for (;;) {
			let t = Io(l, r);
			if (t.length !== 2) break;
			let s = t.find((e) => e.wallId !== c), u = s && e.find((e) => e._id === s.wallId);
			if (!u || o.has(u._id) || i(u) !== i(n)) break;
			o.add(u._id), a.push(u._id), c = u._id, l = s.end === "p1" ? r[u._id].p2 : r[u._id].p1;
		}
	}
	return a;
}
// src/core/map/wall-door.ts
var vs = {
	junction: "这里有岔口，门要避开它",
	opening: "这里已经有门窗，用【选择】改",
	noted: "这段墙挂着笔记，先解除或换个地方",
	differs: "这几段墙的设置不一样",
	apart: "两头要在同一串墙上",
	unclear: "这样放会和墙叠在一起，沿着墙拖，或换个地方"
}, ys = (e, t) => Math.hypot(t.x - e.x, t.y - e.y), bs = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
}), xs = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), Ss = (e) => Object.fromEntries(e.flatMap((e) => {
	let t = Se(e);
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
})), Cs = (e, t, n) => {
	let r = t.x - e.x, i = t.y - e.y, a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((n.x - e.x) * r + (n.y - e.y) * i) / a)) : 0;
	return {
		t: o,
		d: Math.hypot(n.x - e.x - o * r, n.y - e.y - o * i)
	};
};
function ws(e, t, n) {
	let r = new Map(e.map((e) => [e._id, e])), i = t[n], a = /* @__PURE__ */ new Set([n]), o = !1, s = (e, n) => {
		let i = [];
		for (;;) {
			let s = Io(e, t);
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
			let t = ys(e.from, e.to), n = {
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
var Ts = (e, t) => {
	let n = e.closed ? (t % e.total + e.total) % e.total : Math.max(0, Math.min(e.total, t)), r = e.links.find((e) => n <= e.s + e.len) ?? e.links.at(-1);
	return {
		p: bs(r.from, r.to, r.len ? (n - r.s) / r.len : 0),
		link: r
	};
};
function Es(e, t) {
	let n = {
		s: 0,
		d: Infinity
	};
	for (let r of e.links) {
		let e = Cs(r.from, r.to, t);
		e.d < n.d && (n = {
			s: r.s + e.t * r.len,
			d: e.d
		});
	}
	return n;
}
var Ds = (e, t, n, r) => e.flatMap((e) => {
	let i = t[e._id], a = i ? Cs(i.p1, i.p2, n).d : Infinity;
	return a <= r ? [{
		w: e,
		d: a
	}] : [];
}).sort((e, t) => e.d - t.d).map((e) => e.w);
function Os(e, t, n, r, i, a) {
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
			from: Ts(e, t).p,
			to: Ts(e, n).p
		}
	};
	if (!a) {
		let e = l[0], r = l.at(-1);
		t - e.s < o && (t = e.s), r.s + r.len - n < o && (n = r.s + r.len);
	}
	l = s.filter((e) => e.s + e.len > t + c && e.s < n - c);
	let u = xs(Ts(e, t).p), d = xs(Ts(e, n).p), f = {
		from: u,
		to: d
	}, p = (e) => ({
		error: e,
		ghost: f
	});
	if (l.some((e) => j(e.w).door || O(e.w) === "window")) return p(i.limited && l.some((e) => j(e.w).door === 2) ? "differs" : "opening");
	let m = (e) => {
		let t = e.w.c, n = Math.hypot(t[0] - e.from.x, t[1] - e.from.y) < 1, r = j(e.w).dir;
		return {
			...e.w,
			dir: !r || n ? r : 3 - r
		};
	};
	if (new Set(l.map((e) => as(m(e)))).size > 1) return p("differs");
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
		let r = [t - e.s > .5 ? [e.from, u] : null, e.s + e.len - n > .5 ? [d, e.to] : null].filter((e) => !!e).filter(([e, t]) => e.x !== t.x || e.y !== t.y).sort((e, t) => ys(t[0], t[1]) - ys(e[0], e[1]));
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
	let b = Jo(r, i.distance), x = r === "window" ? {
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
			...l.slice(1).map((e) => xs(e.from)),
			d
		]
	};
}
function ks(e, t, n, r) {
	let i = Ss(e);
	if ("run" in t) {
		let a = t.run.filter((e) => i[e]);
		if (!a.length) return null;
		let o = ws(e, i, a[0]), s = new Set(a), c = o.links.flatMap((e, t) => s.has(e.w._id) ? [t] : []), l = o.links[c[0]], u = o.links[c.at(-1)], d = {
			from: xs(l.from),
			to: xs(u.to)
		}, f = c.filter((e, t) => t > 0 && e !== c[t - 1] + 1).length, p = o.closed && f === 1 && c[0] === 0 && c.at(-1) === o.links.length - 1;
		if (c.length !== s.size || f && !p) return {
			error: "apart",
			ghost: d
		};
		if (!p) return Os(o, l.s, u.s + u.len, n, r, !0);
		let m = c.findIndex((e, t) => t > 0 && e !== c[t - 1] + 1), h = o.links[c[m]], g = o.links[c[m - 1]];
		return Os(o, h.s - o.total, g.s + g.len, n, r, !0);
	}
	if ("at" in t) {
		let a = Ds(e, i, t.at, r.tolerance)[0];
		if (!a) return null;
		let o = ws(e, i, a._id), s = Es(o, t.at).s, c = r.width, l = s - c / 2, u = s + c / 2;
		if (r.grid) {
			let e = (e) => {
				let { p: t, link: n } = Ts(o, e), i = fs(n.w, t, r.grid);
				return i ? n.s + ys(n.from, i) : e;
			}, t = e(l), n = e(u), i = (e, t) => ys(Ts(o, e).p, Ts(o, t).p);
			n - t > 1 && i(t, n) >= Math.min(c, i(l, u) * 1.2) * .75 && ([l, u] = [t, n]);
		}
		if (o.total <= u - l) return Os(o, 0, o.total, n, r, !0);
		if (!o.closed) {
			let e = u - l, t = e / 10;
			if (l < -t && o.head || u > o.total + t && o.tail) return {
				error: "junction",
				ghost: {
					from: xs(Ts(o, l).p),
					to: xs(Ts(o, u).p)
				}
			};
			l < 0 && ([l, u] = [0, e]), u > o.total && ([l, u] = [o.total - e, o.total]);
		}
		for (let e = 0; e < 12 && ys(Ts(o, l).p, Ts(o, u).p) < c * .6; e++) {
			let e = l - c * .05, t = u + c * .05;
			if (o.closed ? t - e >= o.total / 2 : e < 0 || t > o.total) break;
			l = e, u = t;
		}
		return Os(o, l, u, n, r, !1);
	}
	return As(e, i, t.from, t.to, n, r);
}
function As(e, t, n, r, i, a) {
	let o = ys(n, r), s = {
		from: xs(n),
		to: xs(r)
	};
	if (o < 1) return {
		error: "unclear",
		ghost: s
	};
	let c = (n) => Ds(e, t, n, a.tolerance).length > 0, l = a.tolerance * 1.5 / o, u = !1;
	for (let e = l; e <= 1 - l && !u; e += Math.max(l / 4, .001)) u = c(bs(n, r, e));
	let d = Ds(e, t, n, a.tolerance), f = Ds(e, t, r, a.tolerance), p = Object.values(t).flatMap((e) => [e.p1, e.p2]), m = (e) => p.find((t) => ys(t, e) <= a.tolerance) ?? null;
	for (let s of d) {
		let c = ws(e, t, s._id), l = Es(c, n), d = Es(c, r);
		if (l.d > a.tolerance || d.d > a.tolerance) continue;
		let [f, p] = l.s <= d.s ? [l.s, d.s] : [d.s, l.s];
		if (c.closed && p - f > c.total / 2 && ([f, p] = [p - c.total, f]), !u && (p - f > o * 2 || m(n) && m(r) && Io(m(n), t).length === 1 && Io(m(r), t).length === 1) || p - f < 1) continue;
		let h = (e) => {
			let { link: t } = Ts(c, e), n = ((e - t.s) % c.total + c.total) % c.total;
			return n < a.tolerance ? e - n : t.len - n < a.tolerance ? e + t.len - n : e;
		};
		return Os(c, h(f), h(p), i, a, !1);
	}
	if (u) return {
		error: d.length && f.length ? "apart" : "unclear",
		ghost: s
	};
	let h = (e, t) => t.length > 0 && !m(e);
	if (!d.some((n) => Es(ws(e, t, n._id), r).d <= a.tolerance) && h(n, d) && h(r, f)) return {
		error: "apart",
		ghost: s
	};
	let g = m(n) ?? n, _ = m(r) ?? r, v = Zo([g, _], i, a.distance, a.newId);
	return v.length ? {
		edit: {
			create: v,
			update: [],
			remove: []
		},
		door: {
			from: xs(g),
			to: xs(_)
		}
	} : {
		error: "unclear",
		ghost: s
	};
}
function js(e, t, n, r, i) {
	let a = e.find((e) => e._id === t);
	if (!a) return null;
	let [o, s, c, l] = a.c, u = Ss(e), d = [{
		x: o,
		y: s
	}, {
		x: c,
		y: l
	}].flatMap((n) => Io(n, u).filter((e) => e.wallId !== t).map((t) => e.find((e) => e._id === t.wallId))).find((e) => !j(e).door && O(e) !== "window");
	if (!d) return null;
	let f = j(a).door === 2 ? "secret" : j(a).door === 1 ? "door" : "window", p = "\0door", m = {
		...structuredClone(d),
		_id: p,
		c: [...a.c]
	}, h = e.map((e) => e._id === t ? m : e), g = Ss(h);
	if (!Ds(h, g, r, i.tolerance).length) return null;
	let _ = ws(h, g, p), v = _.links.find((e) => e.w._id === p), y = ys(v.from, n) <= ys(v.to, n), b = y ? v.s : v.s + v.len, x = y ? _.links.filter((e) => e.s >= v.s - 1e-6) : _.links.filter((e) => e.s <= v.s + 1e-6), S = _.closed ? _.links.filter((e) => !x.includes(e)).map((e) => ({
		...e,
		s: e.s + (y ? _.total : -_.total)
	})) : [], C = Es({
		..._,
		links: [...x, ...S]
	}, r);
	if (C.d > i.tolerance) return null;
	let w = Math.min(b, C.s), T = Math.max(b, C.s);
	if (T - w > Math.max(v.len, ys(n, r)) * 2) return {
		error: "unclear",
		ghost: {
			from: xs(n),
			to: xs(r)
		}
	};
	let E = Os(_, w, T, f, i, !0);
	if ("error" in E) return E;
	let D = (e, t) => e.c[0] === t.x && e.c[1] === t.y || e.c[2] === t.x && e.c[3] === t.y, ee = [...E.edit.create, ...E.edit.update], te = ee.find((e) => D(e, E.door.from) && D(e, E.door.to) && !!(j(e).door || O(e) === "window")), ne = {
		...structuredClone(a),
		c: te.c
	}, re = new Set(e.map((e) => e._id)), ie = new Set(E.edit.remove), ae = ee.filter((e) => e !== te).map((e) => e._id === p ? {
		...e,
		_id: i.newId()
	} : e), k = ae.find((e) => !re.has(e._id) && as(e) === as(d));
	if (k) {
		let n = [...e.filter((e) => e._id !== t && !ie.has(e._id) && !ae.some((t) => t._id === e._id)), ...ae], r = (e, t) => n.filter((n) => D(n, {
			x: e,
			y: t
		})).length > 2, a = n.find((e) => e !== k && !j(e).door && O(e) !== "window" && !i.noted.has(e._id) && as(e) === as(k) && ss(e, k) && [0, 2].some((t) => D(k, {
			x: e.c[t],
			y: e.c[t + 1]
		}) && !r(e.c[t], e.c[t + 1])));
		if (a) {
			let e = [0, 2].find((e) => D(k, {
				x: a.c[e],
				y: a.c[e + 1]
			})), t = k.c[0] === a.c[e] && k.c[1] === a.c[e + 1] ? [k.c[2], k.c[3]] : [k.c[0], k.c[1]], n = {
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
			ae = [...ae.filter((e) => e !== k && e._id !== a._id), n];
		}
	}
	return {
		door: E.door,
		path: E.path,
		edit: {
			update: [ne, ...ae.filter((e) => re.has(e._id))],
			create: ae.filter((e) => !re.has(e._id)),
			remove: E.edit.remove.filter((e) => e !== p && e !== t)
		}
	};
}
// src/core/map/move-cost.ts
var Ms = "difficultTerrain", Ns = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Ps(e) {
	if (!Ns(e) || !Array.isArray(e.behaviors)) return null;
	let t = {};
	for (let n of e.behaviors) if (Ns(n) && n.type === "modifyMovementCost" && n.disabled !== !0 && Ns(n.system) && Ns(n.system.difficulties)) for (let [e, r] of Object.entries(n.system.difficulties)) typeof r == "number" && Number.isFinite(r) && (t[e] = Math.max(t[e] ?? 0, r));
	return Object.values(t).some((e) => e !== 1) ? t : null;
}
function Fs(e, t, n) {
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
function Is(e, t, n, r) {
	let i = null;
	for (let a of e) {
		let e = a.by ? a.by[n] : r ? void 0 : 2;
		e !== void 0 && Fs(a.polygons, t.x, t.y) && (i = i === null ? e : Math.max(i, e));
	}
	return i ?? 1;
}
// src/core/map/vendor/atlas-lighting/app/online/movement/wallCollision.ts
var Ls = 1e-6;
function Rs(e, t) {
	let n = new Float64Array(e.length * 4);
	return e.forEach((e, t) => n.set(e, t * 4)), {
		lines: n,
		gap: t
	};
}
function zs(e, t, n, r, i, a, o) {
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
function Bs(e, t, n, r, i, a, o, s, c) {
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
		_(zs(e, t, n, r, o, s, c));
	}
	return _(zs(e, t, n, r, i, a, c)), g;
}
function Vs({ lines: e }, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y;
	if (!(Math.hypot(i, a) > Ls)) return null;
	let o = Math.min(t.x, n.x) - r, s = Math.max(t.x, n.x) + r, c = Math.min(t.y, n.y) - r, l = Math.max(t.y, n.y) + r, u = null;
	for (let n = 0; n < e.length; n += 4) {
		let d = e[n], f = e[n + 1], p = e[n + 2], m = e[n + 3];
		if (Math.max(d, p) < o || Math.min(d, p) > s || Math.max(f, m) < c || Math.min(f, m) > l) continue;
		let h = Bs(t.x, t.y, i, a, d, f, p, m, r);
		h !== null && (u === null || h.t < u.t) && (u = h);
	}
	return u;
}
function Hs(e, t, n) {
	return Vs(e, t, n, e.gap) === null;
}
// src/core/map/wall-collision.ts
function Us(e, t, n) {
	return e.flatMap((e) => {
		let r = be(e, n), i = Se(r);
		if (!i || !at(r, t) || !ne(r)) return [];
		let a = j(r), o = xe(r);
		return [{
			id: String(e._id),
			seg: i,
			side: x(r),
			door: a.door,
			ds: a.ds,
			...o ? {
				band: o,
				plain: !a.door && !a.dir && O(r) === "wall"
			} : {}
		}];
	});
}
function Ws(e, [t, n, r, i]) {
	let a = r - t, o = i - n, s = a * a + o * o, c = s ? Math.max(0, Math.min(1, ((e.x - t) * a + (e.y - n) * o) / s)) : 0;
	return Math.hypot(e.x - t - a * c, e.y - n - o * c);
}
var Gs = 1, Ks = 2;
function qs(t, n) {
	if (!t.some((e) => e.band)) return {
		hard: t,
		vaults: Js
	};
	let r = Ys.get(t);
	r || Ys.set(t, r = /* @__PURE__ */ new Map());
	let i = `${n.elevation}|${n.height}|${n.vault?.max}`, a = r.get(i);
	if (!a) {
		let o = [], s = [];
		for (let r of t) {
			let t = e(r.band, r.plain === !0, n);
			t === "block" ? o.push(r) : t === "vault" && s.push(r);
		}
		r.set(i, a = {
			hard: o,
			vaults: s
		});
	}
	return a;
}
var Js = [], Ys = /* @__PURE__ */ new WeakMap();
function Xs(e, t, n) {
	let r = n.x - t.x, i = n.y - t.y, a = [];
	for (let { seg: [n, o, s, c] } of e) {
		let e = s - n, l = c - o, u = r * l - i * e;
		if (Math.abs(u) < 1e-9) continue;
		let d = ((n - t.x) * l - (o - t.y) * e) / u, f = ((n - t.x) * i - (o - t.y) * r) / u;
		d > 1e-9 && d <= 1 + 1e-9 && f >= -1e-9 && f <= 1 + 1e-9 && !a.some((e) => Math.abs(e - d) < 1e-6) && a.push(d);
	}
	return a.length;
}
var Zs = 256, Qs = /* @__PURE__ */ new WeakMap();
function $s(e, t, n) {
	if (e.length < 48) return e;
	let r = (e, t) => [Math.floor((Math.min(e, t) - Ks) / Zs), Math.floor((Math.max(e, t) + Ks) / Zs)], i = Qs.get(e);
	if (!i) {
		i = /* @__PURE__ */ new Map();
		for (let t of e) {
			let [e, n] = r(t.seg[0], t.seg[2]), [a, o] = r(t.seg[1], t.seg[3]);
			for (let r = e; r <= n; r++) for (let e = a; e <= o; e++) {
				let n = `${r},${e}`, a = i.get(n);
				a ? a.push(t) : i.set(n, [t]);
			}
		}
		Qs.set(e, i);
	}
	let [a, o] = r(t.x, n.x), [s, c] = r(t.y, n.y), l = /* @__PURE__ */ new Set();
	for (let e = a; e <= o; e++) for (let t = s; t <= c; t++) for (let n of i.get(`${e},${t}`) ?? []) l.add(n);
	return [...l];
}
function ec(e, t) {
	return e.filter((e) => (!e.side || (t.x - e.seg[0]) * e.side.x + (t.y - e.seg[1]) * e.side.y > 0) && Ws(t, e.seg) >= Gs);
}
var tc = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
});
function nc(e, t, n) {
	let r = ec($s(e, t, n), t), i = Rs(r.map((e) => e.seg), Ks);
	if (!r.length || Hs(i, t, n)) return {
		at: n,
		by: null
	};
	let a = 0, o = 1;
	for (let e = 0; e < 32; e++) {
		let e = (a + o) / 2;
		Hs(i, t, tc(t, n, e)) ? a = e : o = e;
	}
	let s = tc(t, n, o);
	return {
		at: tc(t, n, a),
		by: r.find((e) => !Hs(Rs([e.seg], Ks), t, s)) ?? r[0]
	};
}
var rc = (e, t, n) => Hs(Rs(ec($s(e, t, n), t).map((e) => e.seg), Ks), t, n);
function ic(e, t, n, r, i = []) {
	let a = r * 3, o = $s(e, {
		x: n.x - a,
		y: n.y - a
	}, {
		x: n.x + a,
		y: n.y + a
	}), s = (e) => o.reduce((t, n) => Math.min(t, Ws(e, n.seg)), Infinity), c = r * .92, l = (n) => s(n) >= c && rc(e, t, n);
	if (l(n) && !i.length) return n;
	let u = i.find(l);
	if (u) return u;
	let d = Math.hypot(t.x - n.x, t.y - n.y) || 1, f = [n], p = n;
	for (let e = 0; e < 8; e++) {
		let e = null, r = c;
		for (let t of o) {
			let n = Ws(p, t.seg);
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
		r > g + .5 && rc(e, t, n) && (h = n, g = r);
	}
	return h;
}
// src/core/map/vendor/atlas-lighting/app/grid/hexGeometry.ts
var ac = Math.sqrt(3);
function oc(e) {
	return e === "hex-horizontal" || e === "hex-vertical";
}
function sc(e) {
	return e === "hex-horizontal" ? "flat" : "pointy";
}
function cc(e, t, n, r) {
	return {
		orientation: sc(e),
		size: t,
		originX: n,
		originY: r
	};
}
function lc(e) {
	return e / ac;
}
function uc(e) {
	let t = 2 * lc(e.size);
	return e.orientation === "pointy" ? {
		width: e.size,
		height: t
	} : {
		width: t,
		height: e.size
	};
}
function dc(e) {
	let { width: t, height: n } = uc(e);
	return {
		x: e.originX + t / 2,
		y: e.originY + n / 2
	};
}
function fc(e, t) {
	let n = lc(e.size), r = dc(e), i = t.x - r.x, a = t.y - r.y;
	return e.orientation === "pointy" ? {
		q: (ac / 3 * i - a / 3) / n,
		r: 2 / 3 * a / n
	} : {
		q: 2 / 3 * i / n,
		r: (-i / 3 + ac / 3 * a) / n
	};
}
function pc(e) {
	let t = -e.q - e.r, n = Math.round(e.q), r = Math.round(e.r), i = Math.round(t), a = Math.abs(n - e.q), o = Math.abs(r - e.r), s = Math.abs(i - t);
	return a > o && a > s ? n = -r - i : o > s && (r = -n - i), {
		q: n + 0,
		r: r + 0
	};
}
function mc(e, t) {
	return pc(fc(e, t));
}
function hc(e, t) {
	let n = e.q - t.q, r = e.r - t.r;
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
// src/core/map/vendor/atlas-lighting/app/grid/gridDistance.ts
var gc = 1e-6;
function _c(e, t, n) {
	let r = Math.abs(t - e) / n, i = Math.round(r);
	return Math.abs(r - i) < gc ? i : r;
}
function vc(e, t, n) {
	if (oc(e.type)) {
		let n = cc(e.type, e.size, e.offsetX ?? 0, e.offsetY ?? 0), r = t.map((e) => mc(n, e)), i = 0;
		for (let e = 1; e < r.length; e++) i += hc(r[e - 1], r[e]);
		return i;
	}
	let r = 0, i = 0, a = 0;
	for (let n = 1; n < t.length; n++) {
		let o = _c(t[n - 1].x, t[n].x, e.size), s = _c(t[n - 1].y, t[n].y, e.size);
		r += Math.abs(o - s), i += Math.min(o, s), a += Math.hypot(o, s);
	}
	switch (n) {
		case "euclidean": return a;
		case "alternating": return r + i + Math.floor(i / 2);
		case "equidistant": return r + i;
	}
}
// src/core/map/path-cost.ts
var yc = {
	type: "square",
	size: 1
};
function bc(e, t, n, r, i = 0) {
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
function xc(e, t, n, r, i = !1, a = [], o) {
	let s = 0, c = 0, l = 0, u = 0, d = Qe(e), f = ut(e), p = d && t[0] ? st(e, t[0]) : null;
	for (let i = 1; i < t.length; i++) {
		let m = t[i - 1], h = t[i], g = (a[i] ?? 0) - (a[i - 1] ?? 0), _ = (e) => ({
			x: m.x + (h.x - m.x) * e,
			y: m.y + (h.y - m.y) * e
		}), v = [], y;
		if (d) {
			let t = Math.max(1, Math.ceil(Math.hypot(h.x - m.x, h.y - m.y) / (f / 4)));
			for (let n = 1; n <= t; n++) {
				let i = st(e, _(n / t));
				p && i.i === p.i && i.j === p.j || (p = i, v.push(r(De(e, i))));
			}
			y = [v.length, 0];
		} else {
			let t = st(e, m), n = st(e, h);
			y = [Math.abs(n.j - t.j), Math.abs(n.i - t.i)];
			let i = Math.max(y[0], y[1]);
			for (let e = 1; e <= i; e++) v.push(r(_(e / i)));
		}
		let b = bc(y[0], y[1], g, n, l);
		l = b.walked, s += b.cells, v.length ? c += b.cells * (v.reduce((e, t) => e + t - 1, 0) / v.length) : b.cells && (c += b.cells * (r(h) - 1)), o && (u += o(m, h, i));
	}
	return {
		cells: s,
		cost: s + c + u + (i ? s : 0),
		extra: c,
		...u ? { vault: u } : {}
	};
}
function Sc(e, t) {
	if (Qe(e)) return Dt(e, t);
	let n = ut(e);
	return vc(yc, t.map((e) => ({
		x: e.x / n,
		y: e.y / n
	})), e.diagonals ?? "equidistant");
}
// src/core/map/vendor/routinglib/pathfinder.ts
var Cc = class {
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
}, wc = class {
	nextNodes = new Cc();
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
function Tc(e) {
	let { from: t, to: n, grid: r, rule: i, blockers: a, multiplier: o } = e, s = !!r && Qe(r), c = r ? ut(r) : e.cell, l = s ? st(r, n) : {
		i: 0,
		j: 0
	}, u = s ? (() => {
		let e = De(r, l);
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
			let a = s ? De(r, e) : {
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
	}, v = () => {
		if (s) {
			let e = st(r, {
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
	}, y = (e) => {
		let t = f.get(e.id);
		return t === void 0 && f.set(e.id, t = o(e.at)), t;
	}, b = (t) => r ? xc(r, t, i, o, !1, [], e.toll).cost : t.reduce((e, n, r) => r ? e + Math.hypot(n.x - t[r - 1].x, n.y - t[r - 1].y) / c : 0, 0), x = i === "euclidean" ? Math.SQRT2 : i === "alternating" ? 1.5 : 1.0001, S = new wc({
		id: (e) => e.id,
		neighbors: (e, t) => (e === m ? v() : _(e)).filter((n) => !t(n.id) && g(n.at) && rc(a, e.at, n.at)),
		cost: (t, n) => (t === m ? Math.hypot(n.at.x - t.at.x, n.at.y - t.at.y) / c : !s && t.i !== n.i && t.j !== n.j ? x : 1) * y(n) + (e.toll?.(t.at, n.at) ?? 0),
		estimate: (e) => {
			let t = Math.abs(e.at.x - n.x) / c, r = Math.abs(e.at.y - n.y) / c;
			return (s || i === "euclidean" ? Math.hypot(t, r) : Math.max(t, r) + (i === "alternating" ? Math.min(t, r) * .5 : 0)) * 1.001;
		},
		isTarget: (e) => e === h,
		shortcut: (e, t, n) => rc(a, e.at, n.at) && b([e.at, n.at]) <= b([
			e.at,
			t.at,
			n.at
		]) + 1e-6
	}, m), C = g(n) && _(l).some((e) => rc(a, e.at, n)) ? void 0 : null;
	return {
		get expanded() {
			return S.expanded;
		},
		run(e) {
			for (; C === void 0;) {
				for (let e = 0; e < 32 && C === void 0; e++) {
					let e = S.step();
					e === null || S.expanded >= 8e3 ? C = null : e && (C = S.postProcessResult(e).map((e) => e === h ? n : e.at));
				}
				if (e !== void 0 && performance.now() >= e) break;
			}
			return C;
		}
	};
}
// src/core/map/party-follow.ts
function Ec(e, t) {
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
function Dc(e, t, n = []) {
	let r = e.length - 1, i = r - t;
	if (i >= 0) return e.slice(0, i + 1);
	let a = n[t - r - 1];
	return r > 0 && a ? [a] : null;
}
// src/stores/map-movement.ts
var Oc = (e) => e instanceof Error ? e.message : String(e), kc = m("map-movement", () => {
	let e = u(), t = qe(), n = We(), i = St(), s = (t) => (e.current?.walls ?? []).find((e) => e._id === t) ?? null;
	async function l(n, r) {
		let i = s(n);
		if (!i) return !1;
		let a = j(i);
		if (!a.door || a.ds === r || a.door === 2 && e.local?.sight === "limited") return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能开关门"), !1;
		let o = e.undoMark();
		try {
			await e.editWall(n, { ds: r });
		} catch (e) {
			return t.error(`门没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		Tt({ kind: "door" });
		let c = r === 1 ? It.value?.actions.find((e) => e.door === n)?.go : void 0;
		if (c) {
			let t = e.undoMark(), n = await c();
			e.joinSteps(t);
			let r = e.undoMark();
			r && r !== t && n && jt.set(r, n);
		}
		return e.undoToast(r === 2 ? "门锁上了" : r === 1 ? "门开了" : a.ds === 2 ? "门解锁了" : "门关上了", o), !0;
	}
	let d = () => {
		let t = e.current?.grid;
		return {
			size: t?.size || 100,
			distance: t?.distance || 5
		};
	}, f = () => e.local?.sight === "limited", p = (t, n) => {
		let r = Ie(e.current);
		return {
			...t,
			c: [
				t.c[0] + n * r.x,
				t.c[1] + n * r.y,
				t.c[2] + n * r.x,
				t.c[3] + n * r.y
			]
		};
	}, m = () => (e.current?.walls ?? []).filter((t) => at(t, e.level?._id) && Se(t)).map((e) => p(e, -1));
	function h() {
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
	function _(t) {
		let n = e.scenes.find((e) => e._id === t.scene);
		if (!n) return [];
		let r = Ie(e.asWritten(n));
		return (n.walls ?? []).filter((e) => at(e, t.level) && Se(e)).map((e) => ({
			...e,
			c: [
				e.c[0] - r.x,
				e.c[1] - r.y,
				e.c[2] - r.x,
				e.c[3] - r.y
			]
		}));
	}
	async function v(n, r, i) {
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
		Tt({ kind: "walls" }), r && e.undoToast(r, a);
		let o = new Set([...n.create, ...n.update].map((e) => e._id)), s = e.sceneObjects.items.filter((e) => e.collection === "walls" && o.has(e.id) && !e.checked);
		return s.length && e.setHidden(s.reduce((e, t) => Be(new Set(e), t, !0), [...e.hiddenKeys])), !0;
	}
	let y = (e = [], t = [], n = []) => ({
		update: e,
		create: t,
		remove: n
	}), S = (t) => ((t ? e.scenes.find((e) => e._id === t.scene) : e.current)?.levels?.length ?? 0) > 1 ? (t ? t.level : e.level?._id) ?? void 0 : void 0, C = (t) => ie(t ? e.scenes.find((e) => e._id === t.scene) : e.current, t ? t.level : e.level?._id), T = (e, t) => ({
		bottom: e.bottom + C(t),
		top: e.top + C(t)
	}), D = (t) => t ? e.scenes.find((e) => e._id === t.scene)?.grid?.distance || 5 : d().distance, ee = (e, t, n = {}) => {
		let r = Zo(e, t, D(n.at), o, S(n.at));
		return n.side && (r = Qo(r, n.side)), n.locked && (r = r.map((e) => j(e).door ? {
			...e,
			ds: 2
		} : e)), n.height && (r = r.map((e) => Re(e, T(n.height, n.at)))), v(y([], r), null, n.at?.scene);
	};
	function te(t, n) {
		let r = e.scenes.find((e) => e._id === t.at.scene), i = r ? Ze(r) : null;
		return {
			tolerance: t.tolerance,
			width: i?.size || 100,
			distance: i?.distance || 5,
			noted: h(),
			limited: f(),
			grid: t.grid && i ? i : null,
			newId: n
		};
	}
	let ne = (e, t, n) => ks(_(n.at), e, t, te(n, () => "preview"));
	async function re(e, t, n) {
		if (!e) return null;
		if ("error" in e) return { error: e.error };
		let r = S(t.at), { from: i, to: a } = e.door, o = (e) => e.c[0] === i.x && e.c[1] === i.y && e.c[2] === a.x && e.c[3] === a.y, s = (e) => e.c[0] === a.x && e.c[1] === a.y && e.c[2] === i.x && e.c[3] === i.y, c = [...e.edit.create, ...e.edit.update].find((e) => o(e) || s(e)), l = (n) => ({
			...n,
			...t.locked && n === c && j(n).door ? { ds: 2 } : {},
			...r && !n.levels && e.edit.create.includes(n) ? { levels: [r] } : {}
		});
		return await v({
			...e.edit,
			create: e.edit.create.map(l),
			update: e.edit.update.map(l)
		}, n ?? null, t.at.scene) ? { id: c?._id ?? "" } : { error: "failed" };
	}
	let ae = (e, t, n) => re(ks(_(n.at), e, t, te(n, o)), n), k = (e, t, n, r) => js(_(r.at), e, t, n, te(r, () => "preview")), se = (e, t, n, r) => re(js(_(r.at), e, t, n, te(r, o)), r, "改了门的宽度");
	function ce(e, n) {
		let r = ls(m(), e, n);
		return r ? v(r, "挪了拐点") : (t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1));
	}
	function A(e) {
		let t = m().find((t) => t._id === e);
		if (!t) return Promise.resolve(!1);
		let n = be(t, f()), r = j(n).door, i = !r && O(n) === "window";
		return v(r ? cs(m(), e, h()) : i ? hs(m(), e, h()) : y([], [], [e]), r ? "删掉了门" : i ? "删掉了窗" : "删掉了一段墙");
	}
	let de = (e) => {
		let t = new Set(e);
		return m().filter((e) => t.has(e._id));
	}, fe = (e, t, n) => v(y(de(e).flatMap((e) => {
		let n = {
			...e,
			...t(e)
		};
		return JSON.stringify(n) === JSON.stringify(e) ? [] : [n];
	})), e.length > 1 ? `${n}（${e.length} 段）` : n);
	function pe(e, n) {
		let r = (e) => fe(e, () => Jo(n, d().distance), "换了墙的种类");
		if (e.length < 2 || n !== "door" && n !== "secret" && n !== "window") return r(e);
		let i = me(de(e));
		if (i.every((e) => e.length === 1)) return r(e);
		let a = m(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set();
		for (let e of i) {
			let r = e.length === 1 ? y(a.filter((t) => t._id === e[0]).map((e) => ({
				...e,
				...Jo(n, d().distance)
			}))) : (() => {
				let t = ks(a, { run: e }, n, {
					tolerance: 0,
					width: 0,
					distance: d().distance,
					noted: h(),
					limited: f(),
					grid: null,
					newId: o
				});
				return !t || "error" in t ? t ? t.error : "unclear" : t.edit;
			})();
			if (typeof r == "string") return t.push("info", vs[r]), Promise.resolve(!1);
			for (let e of r.create) c.set(e._id, e);
			for (let e of r.update) (c.has(e._id) ? c : s).set(e._id, e);
			for (let e of r.remove) l.add(e), s.delete(e), c.delete(e);
			let i = new Map([...r.update, ...r.create].map((e) => [e._id, e]));
			a = [...a.filter((e) => !r.remove.includes(e._id) && !i.has(e._id)), ...i.values()];
		}
		return v({
			create: [...c.values()],
			update: [...s.values()],
			remove: [...l]
		}, `换了墙的种类（${e.length} 段）`);
	}
	function me(e) {
		let t = (e) => [`${e.c[0]},${e.c[1]}`, `${e.c[2]},${e.c[3]}`], n = new Set(e), r = [];
		for (let i of e) {
			if (!n.delete(i)) continue;
			let e = [i];
			for (let r = 0; r < e.length; r++) for (let i of [...n]) t(i).some((n) => t(e[r]).includes(n)) && (n.delete(i), e.push(i));
			r.push(e.map((e) => e._id));
		}
		return r;
	}
	let ge = (e, t, n) => fe(e, (e) => {
		let r = (n === 30 || n === 40) && (t === "sight" || t === "light"), i = e.threshold ?? {};
		return {
			[t]: n,
			...r && i[t] == null ? { threshold: {
				attenuation: !0,
				...i,
				[t]: 2 * d().distance
			} } : {}
		};
	}, "改了墙的阻挡"), _e = (e, t) => fe(e, (e) => ({ flags: Re(e, t && T(t)).flags }), "改了墙高"), ye = (e) => {
		let t = xe(e), n = C();
		return t ? {
			bottom: t[0] - n,
			top: t[1] - n
		} : null;
	}, M = (e) => fe(e, (e) => j(e).dir ? { dir: us(e).dir } : {}, "换了挡路的一边"), we = (e, t) => fe(e, (e) => j(be(e, f())).door ? { ds: t } : {}, t === 2 ? "门锁上了" : t === 1 ? "门开了" : "门关上了");
	function Te(e, n, r) {
		let i = m().find((t) => t._id === e);
		if (!i) return Promise.resolve(!1);
		let a = ps(i, n, o);
		if ("error" in a) return t.push("info", "切口太靠端头了"), Promise.resolve(!1);
		if (!r) return v(a, "断开了墙");
		let s = [...a.update, ...a.create], c = a.create[0], l = ls(s, c.c[0] === i.c[0] && c.c[1] === i.c[1] ? {
			x: c.c[2],
			y: c.c[3]
		} : {
			x: c.c[0],
			y: c.c[1]
		}, r);
		if (!l) return t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1);
		let u = new Map(l.update.map((e) => [e._id, e]));
		return v({
			create: a.create.map((e) => u.get(e._id) ?? e),
			update: a.update.map((e) => u.get(e._id) ?? e),
			remove: []
		}, "拉出了一个拐点");
	}
	let Ee = {
		junction: "这里不是正好两段，并不了",
		differs: "两边设置不一样（种类、阻挡、楼层或朝向），没有并",
		noted: "两边都挂着笔记或关联，没有并"
	};
	function Oe(e) {
		let n = ms(m(), e, h());
		return "error" in n ? (t.push("info", Ee[n.error]), Promise.resolve(!1)) : v(n, "并成了一段");
	}
	function ke(e) {
		if (e.length === 1) return A(e[0]);
		let t = m(), n = new Set(e), r = y(), i = /* @__PURE__ */ new Map();
		for (let a of e) {
			let e = t.find((e) => e._id === a);
			if (!e) continue;
			let o = be(e, f()), s = j(o).door, c = !s && O(o) === "window", l = s || c ? (s ? cs : hs)(t.filter((e) => e._id === a || !n.has(e._id)), a, h()) : y([], [], [a]), u = l.update.some((e) => n.has(e._id)) ? y([], [], [a]) : l;
			for (let e of u.update) i.set(e._id, e);
			for (let e of u.remove) r.remove.push(e), i.delete(e);
			t = t.filter((e) => !u.remove.includes(e._id)).map((e) => i.get(e._id) ?? e);
		}
		return r.update = [...i.values()], v(r, `删掉了 ${e.length} 段墙`);
	}
	let je = (e) => {
		let t = d().size;
		return v(y([], de(e).map((e) => ({
			...structuredClone(e),
			_id: o(),
			c: e.c.map((e) => e + t)
		}))), "复制了墙");
	}, Me = R(() => {
		let t = e.current;
		if (!t) return [];
		let n = Ie(t), r = t.grid?.size || 100, i = e.level?._id, o = [];
		for (let e of t.regions ?? []) {
			let t = Ps(e), a = Array.isArray(e.levels) ? e.levels : [];
			if (!t || i && a.length && !a.includes(i)) continue;
			let s;
			try {
				s = b(Array.isArray(e.shapes) ? e.shapes : [], r, (e, t) => [e - n.x, t - n.y]);
			} catch (t) {
				console.warn("[trpg-assistant] 困难地形区域形状算不出，当没有", e._id, t);
				continue;
			}
			o.push({
				polygons: s,
				by: t,
				shown: !(f() && e.hidden === !0)
			});
		}
		for (let t of e.sceneLayers) {
			let n = t.features.filter((e) => e.properties?.[Ms] === !0), r = n.length ? a(e.base, t) : null;
			if (r) for (let i of n) {
				let n = i.geometry, a = n?.type === "Polygon" ? [n.coordinates] : n?.type === "MultiPolygon" ? n.coordinates : [];
				if (!a.length) continue;
				let s = t.secretField && i.properties?.[t.secretField] === !0 || oe(e.hiddenKeys, t, i);
				o.push({
					polygons: a.map((e) => e.map((e) => e.map((e) => r(e[0], e[1])))),
					by: null,
					shown: !s
				});
			}
		}
		return o;
	}), N = tt(), Ne = ue(), Pe = R(() => N.specs?.movement ?? null);
	function Fe(e) {
		let t = he(e);
		if (!t.personId) return t.runtime?.moves ?? null;
		let n = Ne.rows.find((e) => e.id === t.personId);
		return n?.moves ?? (n?.speed == null ? null : { [Pe.value?.modes[0]?.id ?? ""]: n.speed });
	}
	let Le = (e) => ct(Pe.value, Fe(e)), ze = (e) => ht(Le(e), Pe.value, e.movementAction), Ve = (t) => e.current ? N.spot(e.current._id, t)?.token ?? null : null;
	function He(e) {
		let t = e.flatMap((e) => {
			let t = Ve(e);
			return t ? [Le(t)] : [];
		});
		return (t[0] ?? []).filter((e) => t.every((t) => t.some((t) => t.id === e.id)));
	}
	async function Ue(n, r) {
		let i = e.current?._id, a = n.flatMap((e) => {
			let t = Ve(e);
			return t && i && ze(t)?.id !== r ? [{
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
			return t.error(`没改成：${Oc(e)}`), !1;
		}
	}
	let Ge = R(() => e.local?.moveStyle[e.current?._id ?? ""] ?? (m().length ? "tactical" : "free"));
	function P(t) {
		let n = e.current?._id;
		e.local && n && (e.local.moveStyle[n] = t);
	}
	let Je = {
		key: "",
		list: []
	}, Ye = R(() => {
		let t = e.current ? Us(m(), e.level?._id, f()) : [], n = `${e.current?._id}|${e.level?._id}|${f()}|${JSON.stringify(t)}`;
		return n !== Je.key && (Je = {
			key: n,
			list: t
		}), Je.list;
	}), Xe = R(() => e.gridOn?.diagonals ?? "equidistant"), Qe = (e) => ({
		width: Number(e.width ?? 1),
		height: Number(e.height ?? 1),
		...typeof e.shape == "number" ? { shape: e.shape } : {}
	}), $e = (e, t, n) => (i) => {
		let a = w({
			x: 0,
			y: 0,
			...t
		}, e), o = r({
			x: i.x - a.width / 2,
			y: i.y - a.height / 2,
			...t
		}, e).map((t) => Is(Me.value, De(e, t), n?.id ?? Pe.value?.modes[0]?.id ?? "", n?.airborne ?? !1));
		return o.length ? Math.max(...o) : 1;
	}, et = (t) => w({
		x: 0,
		y: 0,
		...t
	}, Ze(e.current));
	function I(t, n, r) {
		let i = e.current, a = Ie(i), o = N.placeAt(i._id, t, n, r), s = et(n);
		return {
			x: o.x - a.x + s.width / 2,
			y: o.y - a.y + s.height / 2
		};
	}
	let nt = R({
		get: () => e.local?.route !== !1,
		set: (t) => {
			e.local && (e.local.route = t);
		}
	}), rt = {
		for: [],
		byKey: /* @__PURE__ */ new Map()
	};
	function it(t, r) {
		let a = n.workspace ? i.svc().rules.get(n.workspace.ruleId)?.family ?? null : null, o = e.gridOn, s = le(kt(a), o?.units ?? "", r, Math.max(t.width, t.height)), { hard: c, vaults: l } = qs(Ye.value, s);
		if (!l.length || !s.vault || !o?.distance) return { hard: c };
		let u = s.vault.cost / o.distance;
		return {
			hard: c,
			toll: (e, t) => Xs(l, e, t) * u
		};
	}
	function ot(t, n, r, i, a) {
		let o = [
			Ye.value,
			Me.value,
			Xe.value,
			e.gridOn,
			e.current?._id
		];
		(o.some((e, t) => e !== rt.for[t]) || rt.byKey.size > 200) && (rt = {
			for: o,
			byKey: /* @__PURE__ */ new Map()
		});
		let s = et(r), c = [
			t.x,
			t.y,
			n.x,
			n.y,
			s.width,
			s.height,
			i?.id,
			a
		].join(), l = rt.byKey.get(c);
		if (!l) {
			let o = e.gridOn, u = Ie(e.current), d = it(r, a);
			l = Tc({
				from: t,
				to: n,
				grid: o,
				cell: Math.max(1, Math.min(s.width, s.height)),
				rule: Xe.value,
				blockers: d.hard,
				...d.toll ? { toll: d.toll } : {},
				width: u.width,
				height: u.height,
				multiplier: o ? $e(o, r, i) : () => 1
			}), rt.byKey.set(c, l);
		}
		return l;
	}
	function st(t, n, r, i, a, o) {
		let s = [t], c = !1;
		for (let t of n) {
			let n = s.at(-1), l = o + (t.up ?? 0), { hard: u } = it(r, l);
			if (rc(u, n, t)) {
				s.push(t);
				continue;
			}
			if (nt.value && a.route !== !1) {
				let e = ot({
					x: n.x,
					y: n.y
				}, {
					x: t.x,
					y: t.y
				}, r, i, l).run(a.deadline);
				if (e === void 0) c = !0;
				else if (e) {
					s.push(...e.slice(1, -1).map((e) => ({
						...e,
						...n.up ? { up: n.up } : {}
					})), t);
					continue;
				}
			}
			let d = nc(u, n, t), f = et(r), p = e.gridOn?.size ?? 0, m = [];
			if (a.snap && p) {
				for (let e = -2; e <= 2; e++) for (let t = -2; t <= 2; t++) {
					let n = I({
						x: d.at.x + e * p / 2,
						y: d.at.y + t * p / 2
					}, r, !0);
					m.some((e) => e.x === n.x && e.y === n.y) || m.push(n);
				}
				m.sort((e, t) => Math.hypot(e.x - d.at.x, e.y - d.at.y) - Math.hypot(t.x - d.at.x, t.y - d.at.y));
			}
			let h = ic(u, n, d.at, Math.min(f.width, f.height) / 2, m);
			return Math.hypot(h.x - n.x, h.y - n.y) > .5 && s.push({
				x: h.x,
				y: h.y,
				...t.up ? { up: t.up } : {}
			}), {
				path: s,
				by: d.by,
				...c ? { pending: c } : {}
			};
		}
		return {
			path: s,
			by: null
		};
	}
	function lt(t, n, r, i) {
		let a = e.gridOn;
		if (!a) return {
			cost: null,
			distance: null,
			units: "",
			band: null
		};
		let o = xc(a, t, Xe.value, $e(a, n, r), r?.surcharge ?? !1, t.map((e) => (e.up ?? 0) / (a.distance || 5)), (e, r, a) => it(n, i + (t[a].up ?? 0)).toll?.(e, r) ?? 0), s = Math.round(o.cost * a.distance * 10) / 10;
		return {
			cost: o,
			distance: s,
			units: a.units,
			band: r && L(a.units) ? Ke(s, r.feet) : null
		};
	}
	function ut(t, n, r) {
		let i = Ve(t);
		if (!i || !n.length) return null;
		let a = Qe(i), o = Ot(e.current, i), s = ze(i), c = n.at(-1).up ?? 0, l = {
			...I(n.at(-1), a, r.snap),
			...c ? { up: c } : {}
		};
		if (!r.tactical) return {
			subject: dt(i),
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
		let u = Number(i.elevation) || 0, d = st(o, [...n.slice(0, -1), l], a, s, r, u);
		return {
			subject: dt(i),
			token: i,
			box: a,
			path: d.path,
			want: l,
			mode: s,
			...lt(d.path, a, s, u),
			by: d.by,
			...d.pending ? { pending: !0 } : {}
		};
	}
	let dt = (e) => {
		let t = he(e).personId;
		return {
			kind: "token",
			tokenId: e._id,
			...t ? { personId: t } : {}
		};
	}, ft = R({
		get: () => !!e.local?.follow,
		set: (t) => {
			e.local && (e.local.follow = t);
		}
	});
	function pt() {
		ft.value && (ft.value = !1, t.push("info", "自动跟随已关"));
	}
	let mt = R(() => new Map(Ae(e.wholeMap ?? {}).flatMap((e) => {
		let t = he(e.token).personId;
		return t && !e.folded ? [[t, `${e.scene}|${e.token.level ?? ""}`]] : [];
	}))), gt = R(() => N.teams.flatMap((t) => {
		let n = /* @__PURE__ */ new Map();
		for (let e of t.ids) {
			let t = mt.value.get(e);
			t && n.set(t, [...n.get(t) ?? [], e]);
		}
		return [...n].flatMap(([n, r]) => r.length > 1 ? [[bt(e.wholeMap, t, (e) => r.includes(e)), n]] : []);
	}));
	Ce(gt, (t, n) => {
		!e.stepping && n.some(([e, t]) => {
			let n = mt.value.get(e);
			return !!n && n !== t;
		}) && pt();
	}, { flush: "sync" });
	function _t(t) {
		let n = t ? N.teams.find((e) => e.ids.includes(t)) : void 0;
		if (!n) return null;
		let r = N.stateOfTeam(n.who).here, i = n.ids.flatMap((e) => r.find((t) => he(t.token).personId === e)?.token ?? []);
		if (i.length < 2) return null;
		let a = bt(e.wholeMap, n, (e) => i.some((t) => he(t).personId === e));
		return {
			leader: a === t,
			followers: i.filter((e) => he(e).personId !== a)
		};
	}
	function vt(t, n) {
		let i = _t(he(t.token).personId), a = Ze(e.current), o = e.current, s = {
			plans: [],
			lagged: []
		};
		if (!i?.leader || !o) return s;
		let c = t.path[0], l = t.path.at(-1);
		if (Math.hypot(l.x - c.x, l.y - c.y) <= .5) return s;
		let u = Ec(t.path, a?.size ?? 100), d = i.followers.filter((e) => e.locked !== !0), f = d.map((e) => Ot(o, e)), p = (e, t) => {
			let n = et(t);
			return {
				...t,
				x: e.x - n.width / 2,
				y: e.y - n.height / 2
			};
		}, m = (e, t) => r(p(e, t), a).map((e) => `${e.i},${e.j}`), h = /* @__PURE__ */ new Set([t.token._id, ...d.map((e) => e._id)]), g = Mt(), _ = (o.tokens ?? []).filter((e) => !h.has(e._id) && (!g || !e.level || e.level === g)), v = /* @__PURE__ */ new Set([..._.flatMap((e) => m(Ot(o, e), Qe(e))), ...m(t.path.at(-1), t.box)]), y = [..._.map((e) => p(Ot(o, e), Qe(e))), p(t.path.at(-1), t.box)], b = (e, t) => m(e, t).every((e) => !v.has(e)), x = (e, t) => {
			for (let n of m(e, t)) v.add(n);
			y.push(p(e, t));
		};
		return d.forEach((e, t) => {
			let r = Qe(e), i = Ot(o, e), c = ze(e), l = Dc(u, t + 1, f), d = (t, a) => {
				let o = Number(e.elevation) || 0, s = n.tactical ? st(i, [...t.slice(0, -1), a], r, c, n, o) : {
					path: [i, a],
					by: null
				};
				return {
					subject: dt(e),
					token: e,
					box: r,
					path: s.path,
					want: a,
					mode: c,
					...n.tactical ? lt(s.path, r, c, o) : {
						cost: null,
						distance: null,
						units: "",
						band: null
					},
					by: s.by
				};
			}, p = l ? [l, ...Array.from({ length: Math.max(0, Math.min(l.length - 1, u.length - t - 2)) }, (e, n) => u.slice(0, u.length - t - 2 - n))] : [], m = null, h = null, _ = (e) => !e.by && b(e.path.at(-1), r) ? (m = e, !0) : (e.by && (h ??= e), !1);
			for (let e of p) {
				let t = I(e.at(-1), r, n.snap);
				if (b(t, r) && (_(d(e, t)) || n.tactical && e.length > 1 && _(d([t], t)))) break;
			}
			let v = (e) => {
				let t = Ie(o), n = et(r), [i] = At(e, 1, [r], ve(o, g, t), a, t, y);
				return !!i && !i.crowded && _(d([e, i], {
					x: i.x + n.width / 2,
					y: i.y + n.height / 2
				}));
			};
			if (!m && l && v(l.at(-1)), !m) {
				let e = h;
				if (e && b(e.path.at(-1), r) ? m = e : b(i, r) ? e && (m = {
					...e,
					path: [{
						x: i.x,
						y: i.y
					}]
				}) : v(i) || (m = e ?? (l ? d(l, I(l.at(-1), r, n.snap)) : null)), e && m && !s.lagged.includes(e)) {
					x(m.path.at(-1), r), s.plans.push(m), s.lagged.push({
						...e,
						path: m.path
					});
					return;
				}
			}
			m ? (s.plans.push(m), x(m.path.at(-1), r), m.by && s.lagged.push(m)) : x(i, r);
		}), s;
	}
	async function yt(n, r) {
		let i = e.current;
		if (!i || e.readOnly) return 0;
		let a = Ve(r), o = n.flatMap((e) => {
			let t = e === r ? null : Ve(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!a || !o.length) return 0;
		let s = Ze(i), c = Ie(i), l = Mt(), u = new Set(o.map((e) => e._id)), d = (i.tokens ?? []).filter((e) => !u.has(e._id) && (!l || !e.level || e.level === l)).map((e) => ({
			...Qe(e),
			x: Number(e.x) - c.x,
			y: Number(e.y) - c.y
		})), f = At(Ot(i, a), o.length, o.map(Qe), ve(i, l, c), s, c, d), p = o.flatMap((e, t) => f[t].crowded ? [] : [{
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
			return t.error(`没移动成：${Oc(e)}`), 0;
		}
		return m && t.info(`${m} 枚周围没有空位，留在原处`), m;
	}
	let xt = 0, Ct = F(null), wt = /* @__PURE__ */ new Set(), Tt = (e) => {
		for (let t of wt) t(e);
	}, Dt = (e) => (wt.add(e), () => wt.delete(e)), jt = /* @__PURE__ */ new WeakMap(), Mt = () => e.level?._id ?? null, Nt = (t, n) => ({
		sceneId: e.current._id,
		levelId: Mt(),
		at: t,
		elevation: n
	});
	function Pt(e) {
		let t = e.path.at(-1), n = Number(e.token.elevation ?? 0), r = n + (t.up ?? 0);
		return {
			subject: e.subject,
			from: Nt({
				x: e.path[0].x,
				y: e.path[0].y
			}, n),
			to: Nt({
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
			...e.by ? { blocked: Ft(e.by) } : {}
		};
	}
	let Ft = (e) => ({
		wallId: e.id,
		kind: e.door ? e.ds === 2 ? "locked-door" : "door" : "wall"
	}), It = F(null), Lt = () => {
		It.value = null;
	};
	function Rt(e, t, n = []) {
		It.value = {
			text: e,
			moved: n,
			actions: t.map((e) => ({
				...e,
				run: () => {
					Lt(), e.run();
				},
				...e.door ? { run: e.run } : {}
			}))
		};
	}
	let zt = (e, t, n, r) => {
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
			...et(t),
			name: n,
			looks: r
		};
	}, Bt = (e) => e.map((e) => zt(e, e.box, N.nameOf(e.token), [N.lookOf(e.token)])), Vt = (e, t) => ({
		label: e.ds === 2 ? "解锁并打开" : "开门",
		door: e.id,
		go: t,
		run: () => void l(e.id, 1)
	});
	function Ht(e) {
		let t = e[0];
		if (!t?.by) return null;
		let n = e.length > 1 ? `${e.length} 枚棋子` : N.nameOf(t.token), r = t.by, i = r.door ? r.ds === 2 ? "前面的门锁着" : "前面的门关着" : f() ? "前方受阻" : "被墙挡住了", a = () => Ut(e.flatMap((e) => ut(e.subject.tokenId, [e.want], {
			tactical: !0,
			snap: !1
		}) ?? []), "move"), o = [{
			label: e.length > 1 ? `${e.length} 枚一起直接过去` : "直接过去",
			ghosts: Bt(e),
			run: () => void Wt(e.map((e) => ({
				id: e.subject.tokenId,
				at: e.want
			})))
		}];
		for (let [t, n] of e.entries()) n.by?.door && e.findIndex((e) => e.by?.id === n.by.id) === t && o.push(Vt(n.by, a));
		return {
			text: `${n}：${i}`,
			actions: o
		};
	}
	async function Ut(n, r, i = []) {
		let a = e.current;
		if (!a) return null;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), null;
		Lt();
		let o = Ie(a), s = n.filter((e) => e.path.length > 1 && (!!e.path.at(-1).up || Math.hypot(e.path.at(-1).x - e.path[0].x, e.path.at(-1).y - e.path[0].y) > .5)), c = i.length ? {
			text: `${i.map((e) => N.nameOf(e.token)).join("、")}没跟上`,
			actions: [{
				label: i.length > 1 ? `叫回 ${i.length} 名队员` : "叫过来",
				ghosts: Bt(i),
				run: () => void Wt(i.map((e) => ({
					id: e.subject.tokenId,
					at: e.want
				})))
			}]
		} : null, l = Ht(n.filter((e) => e.by && !i.some((t) => t.token._id === e.token._id))), u = l && c ? {
			text: `${l.text}；${c.text}`,
			actions: [...l.actions, ...c.actions]
		} : l ?? c, d = () => {
			u && Rt(u.text, u.actions, n.map((e) => e.token._id));
		};
		if (!s.length) return d(), null;
		let f = s.map((e) => {
			let t = e.path.at(-1), n = et(e.box);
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
			id: ++xt,
			intent: r,
			actors: s.map(Pt)
		}, m = e.undoMark();
		sn = !0;
		try {
			await e.writeTokens(f);
		} catch (e) {
			return t.error(`没移动成：${Oc(e)}`), null;
		} finally {
			sn = !1, cn = B();
		}
		let h = e.undoMark();
		return h && h !== m && jt.set(h, p), Ct.value = p, Tt({
			kind: "move",
			move: p
		}), d(), p;
	}
	function Wt(e) {
		return Ut(e.flatMap(({ id: e, at: t }) => {
			let n = ut(e, [t], {
				tactical: !1,
				snap: !1
			});
			return n ? [{
				...n,
				path: [n.path[0], n.want]
			}] : [];
		}), "teleport");
	}
	function Gt(e, t) {
		let n = e.flatMap((e) => ut(e.id, e.points, t) ?? []), r = t.tactical ? "move" : "place";
		if (ft.value && n.length === 1) {
			let e = _t(he(n[0].token).personId);
			if (e?.leader) {
				let e = vt(n[0], t);
				return Ut([...n, ...e.plans], r, e.lagged);
			}
			e && pt();
		}
		return Ut(n, r);
	}
	let z = {
		width: 1,
		height: 1
	};
	function Kt(e) {
		return N.stateOfTeam(e).folded.flatMap((e) => Le(e.token).filter((e) => e.id === Pe.value?.modes[0]?.id)).sort((e, t) => e.feet - t.feet)[0] ?? null;
	}
	function qt(t, n, r) {
		let i = N.stateOfTeam(t).marker;
		if (!i?.point || !e.current || !n.length) return null;
		let a = i.point, o = I(n.at(-1), z, r.snap), s = Kt(t);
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
		let c = Jt(), l = st(a, [...n.slice(0, -1), o], z, s, r, c);
		return {
			from: a,
			path: l.path,
			want: o,
			mode: s,
			...lt(l.path, z, s, c),
			by: l.by,
			...l.pending ? { pending: !0 } : {}
		};
	}
	let Jt = () => ie(e.current, Mt());
	async function Yt(t, n, r) {
		let i = qt(t, n, r);
		if (!i) return;
		let a = i.path.at(-1), o = i.by;
		Lt();
		let s = o ? {
			text: `队伍：${o.door ? o.ds === 2 ? "前面的门锁着" : "前面的门关着" : f() ? "前方受阻" : "被墙挡住了"}`,
			actions: [{
				label: "直接过去",
				ghosts: [zt(i, z, "队伍", N.stateOfTeam(t).folded.slice(0, 1).map((e) => N.lookOf(e.token)))],
				run: () => void Yt(t, [i.want], {
					tactical: !1,
					snap: r.snap
				})
			}, ...o.door ? [Vt(o, () => Yt(t, [i.want], {
				tactical: !0,
				snap: !1
			}).then(() => Ct.value))] : []]
		} : null, c = () => {
			s && Rt(s.text, s.actions);
		};
		if (Math.hypot(a.x - i.from.x, a.y - i.from.y) <= .5) {
			c();
			return;
		}
		let l = e.undoMark();
		sn = !0;
		try {
			await e.dragTeamToken(t, a);
		} finally {
			sn = !1, cn = B();
		}
		let u = e.undoMark();
		if (!u || u === l) return;
		let d = {
			kind: "party-marker",
			who: t,
			memberIds: N.stateOfTeam(t).folded.flatMap((e) => he(e.token).personId ?? [])
		}, p = {
			id: ++xt,
			intent: r.tactical ? "move" : "place",
			actors: [{
				subject: d,
				from: Nt(i.from, Jt()),
				to: Nt(a, Jt()),
				path: [...i.path],
				cells: i.cost?.cells ?? 0,
				cost: i.cost?.cost ?? 0,
				difficultExtra: i.cost?.extra ?? 0,
				...i.mode ? { mode: i.mode.id } : {},
				...o ? { blocked: Ft(o) } : {}
			}]
		};
		jt.set(u, p), Ct.value = p, Tt({
			kind: "move",
			move: p
		}), c();
	}
	let Xt = R(() => e.gridOn?.distance || 5), Zt = (t) => ie(e.current, typeof t.level == "string" ? t.level : Mt()), Qt = (e) => Number(e.elevation ?? 0) - Zt(e);
	async function $t(n, r, i = !0) {
		let a = e.current;
		if (!a || e.readOnly) return !1;
		let o = n.flatMap((e) => {
			let t = Ve(e);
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
			let n = Ot(a, e), r = Number(e.elevation ?? 0), i = ze(e), o = s ? bc(0, 0, (t - r) / (s.distance || 5), Xe.value).cells : 0;
			return {
				subject: dt(e),
				from: Nt(n, r),
				to: Nt(n, t),
				path: [n],
				cells: o,
				cost: o * (i?.surcharge ? 2 : 1),
				difficultExtra: 0,
				...i ? { mode: i.id } : {}
			};
		}), l = e.undoMark();
		sn = !0;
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
			return t.error(`没改成：${Oc(e)}`), !1;
		} finally {
			sn = !1, cn = B();
		}
		let u = e.drawHistory.past.length, d = l ? jt.get(l) : void 0;
		i && e.mergeSteps(l, `elevation:${a._id}:${[...n].sort().join()}`);
		let f = {
			id: ++xt,
			intent: Ge.value === "tactical" ? "move" : "place",
			actors: c
		}, p = e.undoMark(), m = e.drawHistory.past.length < u, h = (e) => ({
			...e,
			from: d?.actors.find((t) => JSON.stringify(t.subject) === JSON.stringify(e.subject))?.from ?? e.from
		});
		return p && p !== l && jt.set(p, m ? {
			...f,
			actors: c.map(h)
		} : f), Ct.value = f, Tt({
			kind: "move",
			move: f
		}), !0;
	}
	let en = (e, t) => $t(e, (e) => Number(e.elevation ?? 0) + t), tn = (e, t) => $t(e, (e) => Zt(e) + t, !1);
	async function nn(n, r) {
		let i = e.current, a = n.flatMap((e) => {
			let t = Ve(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!i || !a.length || e.readOnly) return !1;
		let o = e.undoMark(), s = Mt();
		sn = !0;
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
			return t.error(`没移动成：${Oc(e)}`), !1;
		} finally {
			sn = !1, cn = B();
		}
		e.openLevel(r);
		let c = a.map((e) => {
			let t = Ot(i, e), n = Number(e.elevation ?? 0), a = {
				sceneId: i._id,
				at: t,
				elevation: n
			};
			return {
				subject: dt(e),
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
			id: ++xt,
			intent: "teleport",
			actors: c
		}, u = e.undoMark();
		return u && u !== o && jt.set(u, l), Ct.value = l, Tt({
			kind: "move",
			move: l
		}), !0;
	}
	async function rn(n, r, i = !0, a) {
		let s = e.current;
		if (!s) return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), !1;
		let l = n.flatMap((e) => {
			let t = N.spot(e.scene, e.id);
			return t && t.token.locked !== !0 ? [{
				from: e.scene,
				token: t.token
			}] : [];
		}), u = l[0];
		if (!u) return t.info(n.length ? "位置锁着，先解开" : "这枚棋子已经不在了"), !1;
		let d = Mt(), f = Ie(s), p = Ot(e.scenes.find((e) => e._id === u.from), u.token), m = e.wholeMap, h = {
			noteLinks: {
				remove: [],
				add: []
			},
			relLinks: {
				remove: [],
				add: []
			}
		}, _ = [], v = [];
		for (let [t, { from: n, token: u }] of l.entries()) {
			let l = e.scenes.find((e) => e._id === n), y = Ot(l, u), b = a?.[t], x = b ? {
				x: Math.round(b.x + f.x),
				y: Math.round(b.y + f.y)
			} : N.placeAt(s._id, {
				x: r.x + y.x - p.x,
				y: r.y + y.y - p.y
			}, Qe(u), i), S = E(u.elevation, ie(l, u.level), ie(s, d)), C = n !== s._id && N.spot(s._id, u._id) ? o() : u._id, w = {
				...u,
				_id: C,
				...x,
				elevation: S,
				...d ? { level: d } : {}
			};
			if (n !== s._id) {
				_.push({
					scene: n,
					id: u._id,
					token: null
				});
				let e = c(m, g(n, u._id), g(s._id, C));
				m = Et(m, e), h.noteLinks.remove.push(...e.noteLinks.remove), h.noteLinks.add.push(...e.noteLinks.add), h.relLinks.remove.push(...e.relLinks.remove), h.relLinks.add.push(...e.relLinks.add);
			}
			_.push({
				scene: s._id,
				id: C,
				token: w
			});
			let T = et(Qe(u)), D = {
				x: x.x - f.x + T.width / 2,
				y: x.y - f.y + T.height / 2
			};
			v.push({
				subject: dt(w),
				from: {
					sceneId: n,
					levelId: typeof u.level == "string" ? u.level : null,
					at: y,
					elevation: Number(u.elevation ?? 0)
				},
				to: Nt(D, S),
				path: [D],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			});
		}
		let y = e.undoMark();
		sn = !0;
		let b = l.some((e) => e.from !== s._id);
		try {
			await e.writeTokens(_, b ? h : void 0);
		} catch (e) {
			return t.error(`没移动成：${Oc(e)}`), !1;
		} finally {
			sn = !1, cn = B();
		}
		let x = {
			id: ++xt,
			intent: "teleport",
			actors: v
		}, S = e.undoMark();
		return S && S !== y && jt.set(S, x), Ct.value = x, Tt({
			kind: "move",
			move: x
		}), !0;
	}
	function an() {
		let t = e.current;
		if (!t) return [];
		let n = Mt(), r = (t.tokens ?? []).filter((e) => !n || !e.level || e.level === n).map((e) => ({
			subject: dt(e),
			sceneId: t._id,
			levelId: n,
			at: Ot(t, e),
			elevation: Number(e.elevation ?? 0),
			rotation: Number(e.rotation ?? 0)
		})), i = N.teams.flatMap((e) => {
			let r = N.stateOfTeam(e.who);
			return r.markerHere && r.marker?.point && r.folded.length ? [{
				subject: {
					kind: "party-marker",
					who: e.who,
					memberIds: r.folded.flatMap((e) => he(e.token).personId ?? [])
				},
				sceneId: t._id,
				levelId: n,
				at: r.marker.point,
				elevation: Jt(),
				rotation: 0
			}] : [];
		});
		return [...r, ...i];
	}
	let on = () => m().map((e) => {
		let t = j(e);
		return {
			id: e._id,
			c: e.c,
			sight: t.sight,
			light: t.light,
			side: x(e),
			open: t.door > 0 && t.ds === 1
		};
	}), sn = !1, cn = "", B = () => JSON.stringify(an().map((e) => [
		e.subject.kind === "token" ? e.subject.tokenId : e.subject.who,
		e.sceneId,
		e.levelId,
		Math.round(e.at.x),
		Math.round(e.at.y),
		e.elevation
	]));
	return Ce(() => `${e.current?._id}|${e.level?._id}`, () => {
		Lt(), cn = B(), Tt({ kind: "level" });
	}, { immediate: !0 }), Ce(() => e.wholeMap, () => {
		if (sn || e.stepping) return;
		let t = B();
		if (t === cn) return;
		let n = new Map(JSON.parse(cn || "[]").map((e) => [e[0], e]));
		cn = t;
		let r = an().flatMap((e) => {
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
		r.length && (Ct.value = {
			id: ++xt,
			intent: "teleport",
			actors: r
		}, Tt({
			kind: "move",
			move: Ct.value
		}));
	}, { flush: "post" }), Ce(() => e.drawHistory, (e, t) => {
		let n = t.past.length && e.future.at(-1) === t.past.at(-1) ? t.past.at(-1) : null, r = t.future.length && e.past.at(-1) === t.future.at(-1) ? t.future.at(-1) : null, i = n ?? r;
		i && (cn = B(), Tt({
			kind: n ? "undo" : "redo",
			move: jt.get(i) ?? null
		}));
	}, { flush: "sync" }), {
		terrain: Me,
		setDoor: l,
		wallById: s,
		walls: m,
		wallsAt: _,
		drawWalls: ee,
		previewDoorway: ne,
		addDoorway: ae,
		previewResize: k,
		resizeDoor: se,
		moveCorner: ce,
		removeWall: A,
		setPreset: pe,
		setSense: ge,
		setHeight: _e,
		heightOf: ye,
		flipWalls: M,
		setDoors: we,
		split: Te,
		merge: Oe,
		removeWalls: ke,
		copyWalls: je,
		autoRoute: nt,
		follow: ft,
		leading: _t,
		followPlans: vt,
		movesOf: Fe,
		optionsOf: Le,
		modeOf: ze,
		sharedOptions: He,
		setMode: Ue,
		style: Ge,
		setStyle: P,
		blockers: Ye,
		diagonals: Xe,
		plan: ut,
		planTeam: qt,
		teamMode: Kt,
		moveTokens: Gt,
		moveTeam: Yt,
		sendHere: rn,
		heightStep: Xt,
		aboveOf: Qt,
		setElevations: $t,
		rise: en,
		setAbove: tn,
		toLevel: nn,
		teleport: Wt,
		commitPlans: Ut,
		spread: yt,
		stuck: It,
		unstick: Lt,
		lastMove: Ct,
		onNotice: Dt,
		observers: an,
		sightWalls: on
	};
}), Ac = class {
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
}, jc = {
	ADD: "add",
	REMOVE: "remove"
}, Mc = { LENGTH: "length" }, Nc = class extends Vt {
	constructor(e, t, n) {
		super(e), this.element = t, this.index = n;
	}
}, Pc = class extends Rt {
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
		return this.get(Mc.LENGTH);
	}
	insertAt(e, t) {
		if (e < 0 || e > this.getLength()) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t), this.array_.splice(e, 0, t), this.updateLength_(), this.dispatchEvent(new Nc(jc.ADD, t, e));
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
		return this.array_.splice(e, 1), this.updateLength_(), this.dispatchEvent(new Nc(jc.REMOVE, t, e)), t;
	}
	setAt(e, t) {
		if (e >= this.getLength()) {
			this.insertAt(e, t);
			return;
		}
		if (e < 0) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t, e);
		let n = this.array_[e];
		this.array_[e] = t, this.dispatchEvent(new Nc(jc.REMOVE, n, e)), this.dispatchEvent(new Nc(jc.ADD, t, e));
	}
	updateLength_() {
		this.set(Mc.LENGTH, this.array_.length);
	}
	assertUnique_(e, t) {
		let n = this.array_;
		for (let r = 0, i = n.length; r < i; ++r) if (n[r] === e && r !== t) throw Error("Duplicate item added to a unique collection");
	}
}, Fc = class extends Vt {
	constructor(e, t, n) {
		super(e), this.map = t, this.frameState = n === void 0 ? null : n;
	}
}, Ic = class extends Fc {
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
}, Lc = {
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, Rc = class extends sn {
	constructor(e, t) {
		super(e), this.map_ = e, this.clickTimeoutId_, this.emulateClicks_ = !1, this.dragging_ = !1, this.dragListenerKeys_ = [], this.moveTolerance_ = t === void 0 ? 1 : t, this.down_ = null;
		let n = this.map_.getViewport();
		if (!n) throw Error("Map viewport is required");
		this.activePointers_ = [], this.trackedTouches_ = {}, this.element_ = n, this.pointerdownListenerKey_ = z(n, Lc.POINTERDOWN, this.handlePointerDown_, this), this.originalPointerMoveEvent_, this.relayedListenerKey_ = z(n, Lc.POINTERMOVE, this.relayMoveEvent_, this), this.boundHandleTouchMove_ = this.handleTouchMove_.bind(this), this.element_.addEventListener(V.TOUCHMOVE, this.boundHandleTouchMove_, H ? { passive: !1 } : !1);
	}
	emulateClick_(e) {
		let t = new Ic(K.CLICK, this.map_, e);
		this.dispatchEvent(t), this.clickTimeoutId_ === void 0 ? this.clickTimeoutId_ = setTimeout(() => {
			this.clickTimeoutId_ = void 0;
			let t = new Ic(K.SINGLECLICK, this.map_, e);
			this.dispatchEvent(t);
		}, 250) : (clearTimeout(this.clickTimeoutId_), this.clickTimeoutId_ = void 0, t = new Ic(K.DBLCLICK, this.map_, e), this.dispatchEvent(t));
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
		let t = new Ic(K.POINTERUP, this.map_, e, void 0, void 0, this.activePointers_);
		this.dispatchEvent(t), this.emulateClicks_ && !t.defaultPrevented && !this.dragging_ && this.isMouseActionButton_(e) && this.down_ && this.emulateClick_(this.down_), this.activePointers_.length === 0 && (this.dragListenerKeys_.forEach(B), this.dragListenerKeys_.length = 0, this.dragging_ = !1, this.down_ = null);
	}
	isMouseActionButton_(e) {
		return e.button === 0;
	}
	handlePointerDown_(e) {
		this.emulateClicks_ = this.activePointers_.length === 0, this.updateActivePointers_(e);
		let t = new Ic(K.POINTERDOWN, this.map_, e, void 0, void 0, this.activePointers_);
		if (this.dispatchEvent(t), this.down_ = new PointerEvent(e.type, e), Object.defineProperty(this.down_, "target", {
			writable: !1,
			value: e.target
		}), this.dragListenerKeys_.length === 0) {
			let e = this.map_.getOwnerDocument(), t = this.element_;
			if (!t) return;
			if (this.dragListenerKeys_.push(z(e, K.POINTERMOVE, this.handlePointerMove_, this), z(e, K.POINTERUP, this.handlePointerUp_, this), z(t, K.POINTERCANCEL, this.handlePointerUp_, this)), t.getRootNode && t.getRootNode() !== e) {
				let e = t.getRootNode();
				this.dragListenerKeys_.push(z(e, K.POINTERUP, this.handlePointerUp_, this));
			}
		}
	}
	handlePointerMove_(e) {
		if (this.isMoving_(e)) {
			this.updateActivePointers_(e), this.dragging_ = !0;
			let t = new Ic(K.POINTERDRAG, this.map_, e, this.dragging_, void 0, this.activePointers_);
			this.dispatchEvent(t);
		}
	}
	relayMoveEvent_(e) {
		this.originalPointerMoveEvent_ = e;
		let t = !!(this.down_ && this.isMoving_(e));
		this.dispatchEvent(new Ic(K.POINTERMOVE, this.map_, e, t));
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
		this.relayedListenerKey_ &&= (B(this.relayedListenerKey_), void 0), e && e.removeEventListener(V.TOUCHMOVE, this.boundHandleTouchMove_), this.pointerdownListenerKey_ &&= (B(this.pointerdownListenerKey_), void 0), this.dragListenerKeys_.forEach(B), this.dragListenerKeys_.length = 0, this.element_ = void 0, super.disposeInternal();
	}
}, zc = {
	POSTRENDER: "postrender",
	MOVESTART: "movestart",
	MOVEEND: "moveend",
	LOADSTART: "loadstart",
	LOADEND: "loadend"
}, Bc = {
	LAYERGROUP: "layergroup",
	SIZE: "size",
	TARGET: "target",
	VIEW: "view"
}, Vc = Infinity, Hc = class {
	constructor(e, t) {
		this.priorityFunction_ = e, this.keyFunction_ = t, this.elements_ = [], this.priorities_ = [], this.queuedElements_ = {};
	}
	clear() {
		this.elements_.length = 0, this.priorities_.length = 0, un(this.queuedElements_);
	}
	dequeue() {
		let e = this.elements_, t = this.priorities_, n = e[0];
		e.length == 1 ? (e.length = 0, t.length = 0) : (e[0] = e.pop(), t[0] = t.pop(), this.siftUp_(0));
		let r = this.keyFunction_(n);
		return delete this.queuedElements_[r], n;
	}
	enqueue(e) {
		bn(!(this.keyFunction_(e) in this.queuedElements_), "Tried to enqueue an `element` that was already added to the queue");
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
}, Uc = class extends Hc {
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
		if (n === pn.LOADED || n === pn.ERROR || n === pn.EMPTY) {
			n !== pn.ERROR && t.removeEventListener(V.CHANGE, this.boundHandleTileChange_);
			let e = t.getKey();
			e in this.tilesLoadingKeys_ && (delete this.tilesLoadingKeys_[e], --this.tilesLoading_), this.tileChangeCallback_();
		}
	}
	loadMoreTiles(e, t) {
		let n = 0;
		for (; this.tilesLoading_ < e && n < t && this.getCount() > 0;) {
			let e = this.dequeue()[0], t = e.getKey();
			e.getState() === pn.IDLE && !(t in this.tilesLoadingKeys_) && (this.tilesLoadingKeys_[t] = !0, ++this.tilesLoading_, ++n, e.load());
		}
	}
};
function Wc(e, t, n, r, i) {
	if (!e || !(n in e.wantedTiles) || !e.wantedTiles[n][t.getKey()]) return Vc;
	let a = e.viewState.center, o = r[0] - a[0], s = r[1] - a[1];
	return 65536 * Math.log(i) + Math.sqrt(o * o + s * s) / i;
}
// node_modules/ol/ViewHint.js
var Gc = {
	ANIMATING: 0,
	INTERACTING: 1
}, Kc = {
	CENTER: "center",
	RESOLUTION: "resolution",
	ROTATION: "rotation"
};
// node_modules/ol/centerconstraint.js
function qc(e, t, n) {
	return (function(r, i, a, o, s) {
		if (!r) return;
		if (!i && !t) return r;
		let c = t ? 0 : a[0] * (i ?? 0), l = t ? 0 : a[1] * (i ?? 0), u = s ? s[0] : 0, d = s ? s[1] : 0, f = e[0] + c / 2 + u, p = e[2] - c / 2 + u, m = e[1] + l / 2 + d, h = e[3] - l / 2 + d;
		f > p && (f = (p + f) / 2, p = f), m > h && (m = (h + m) / 2, h = m);
		let g = W(r[0], f, p), _ = W(r[1], m, h);
		if (o && n && i) {
			let e = 30 * i;
			g += -e * Math.log(1 + Math.max(0, f - r[0]) / e) + e * Math.log(1 + Math.max(0, r[0] - p) / e), _ += -e * Math.log(1 + Math.max(0, m - r[1]) / e) + e * Math.log(1 + Math.max(0, r[1] - h) / e);
		}
		return [g, _];
	});
}
function Jc(e) {
	return e;
}
// node_modules/ol/geom/flat/transform.js
function Yc(e, t, n, r, i, a, o) {
	a ||= [], o ||= 2;
	let s = 0;
	for (let c = t; c < n; c += r) {
		let t = e[c], n = e[c + 1];
		a[s++] = i[0] * t + i[2] * n + i[4], a[s++] = i[1] * t + i[3] * n + i[5];
		for (let t = 2; t < o; t++) a[s++] = e[c + t];
	}
	return a && a.length != s && (a.length = s), a;
}
function Xc(e, t, n, r, i, a, o) {
	o ||= [];
	let s = Math.cos(i), c = Math.sin(i), l = a[0], u = a[1], d = 0;
	for (let i = t; i < n; i += r) {
		let t = e[i] - l, n = e[i + 1] - u;
		o[d++] = l + t * s - n * c, o[d++] = u + t * c + n * s;
		for (let t = i + 2; t < i + r; ++t) o[d++] = e[t];
	}
	return o && o.length != d && (o.length = d), o;
}
function Zc(e, t, n, r, i, a, o, s) {
	s ||= [];
	let c = o[0], l = o[1], u = 0;
	for (let o = t; o < n; o += r) {
		let t = e[o] - c, n = e[o + 1] - l;
		s[u++] = c + i * t, s[u++] = l + a * n;
		for (let t = o + 2; t < o + r; ++t) s[u++] = e[t];
	}
	return s && s.length != u && (s.length = u), s;
}
function Qc(e, t, n, r, i, a, o) {
	o ||= [];
	let s = 0;
	for (let c = t; c < n; c += r) {
		o[s++] = e[c] + i, o[s++] = e[c + 1] + a;
		for (let t = c + 2; t < c + r; ++t) o[s++] = e[t];
	}
	return o && o.length != s && (o.length = s), o;
}
// node_modules/ol/geom/Geometry.js
var $c = on(), el = [NaN, NaN], tl = class extends Rt {
	constructor() {
		super(), this.extent_ = fr(), this.extentRevision_ = -1, this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = 0, this.simplifyTransformedInternal = Ft((e, t, n) => {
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
		return this.closestPointXY(e, t, el, Number.MIN_VALUE) === 0;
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
			(isNaN(e[0]) || isNaN(e[1])) && or(e), this.extentRevision_ = this.getRevision();
		}
		return er(this.extent_, e);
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
		let n = Zt(e);
		if (!n) return this;
		let r = n.getUnits() == "tile-pixels" ? function(e, r, i) {
			let a = n.getExtent(), o = n.getWorldExtent(), s = Xn(o) / Xn(a);
			Wn($c, o[0], o[3], s, -s, 0, 0, 0);
			let c = Yc(e, 0, e.length, i, $c, r), l = Jn(n, t);
			return l ? l(c, c, i) : c;
		} : Jn(n, t);
		return r && this.applyTransform(r), this;
	}
}, nl = class extends tl {
	constructor() {
		super(), this.layout = "XY", this.stride = 2, this.flatCoordinates;
	}
	computeExtent(e) {
		return lr(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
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
		this.stride = il(e), this.layout = e, this.flatCoordinates = t;
	}
	setCoordinates(e, t) {
		G();
	}
	setLayout(e, t, n) {
		let r;
		if (e) r = il(e);
		else {
			for (let e = 0; e < n; ++e) {
				if (t.length === 0) {
					this.layout = "XY", this.stride = 2;
					return;
				}
				t = t[0];
			}
			r = t.length, e = rl(r);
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
			Xc(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
	scale(e, t, n) {
		t === void 0 && (t = e), n ||= Yn(this.getExtent());
		let r = this.getFlatCoordinates();
		if (r) {
			let i = this.getStride();
			Zc(r, 0, r.length, i, e, t, n, r), this.changed();
		}
	}
	translate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			Qc(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
};
function rl(e) {
	let t;
	return e == 2 ? t = "XY" : e == 3 ? t = "XYZ" : e == 4 && (t = "XYZM"), t;
}
function il(e) {
	let t;
	return e == "XY" ? t = 2 : e == "XYZ" || e == "XYM" ? t = 3 : e == "XYZM" && (t = 4), t;
}
function al(e, t, n) {
	let r = e.getFlatCoordinates();
	if (!r) return null;
	let i = e.getStride();
	return Yc(r, 0, r.length, i, t, n);
}
// node_modules/ol/geom/flat/area.js
function ol(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1], s = 0, c = 0;
	for (; t < n; t += r) {
		let n = e[t] - a, r = e[t + 1] - o;
		i += c * n - s * r, s = n, c = r;
	}
	return i / 2;
}
function sl(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += ol(e, t, o, r), t = o;
	}
	return i;
}
function cl(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += sl(e, t, o, r), t = o[o.length - 1];
	}
	return i;
}
// node_modules/ol/geom/flat/closest.js
function ll(e, t, n, r, i, a, o) {
	let s = e[t], c = e[t + 1], l = e[n] - s, u = e[n + 1] - c, d;
	if (l === 0 && u === 0) d = t;
	else {
		let f = ((i - s) * l + (a - c) * u) / (l * l + u * u);
		if (f > 1) d = n;
		else if (f > 0) {
			for (let i = 0; i < r; ++i) o[i] = On(e[t + i], e[n + i], f);
			o.length = r;
			return;
		} else d = t;
	}
	for (let t = 0; t < r; ++t) o[t] = e[d + t];
	o.length = r;
}
function ul(e, t, n, r, i) {
	let a = e[t], o = e[t + 1];
	for (t += r; t < n; t += r) {
		let n = e[t], r = e[t + 1], s = vn(a, o, n, r);
		s > i && (i = s), a = n, o = r;
	}
	return i;
}
function dl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = ul(e, t, o, r, i), t = o;
	}
	return i;
}
function fl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = dl(e, t, o, r, i), t = o[o.length - 1];
	}
	return i;
}
function pl(e, t, n, r, i, a, o, s, c, l, u) {
	if (t == n) return l;
	let d, f;
	if (i === 0) {
		if (f = vn(o, s, e[t], e[t + 1]), f < l) {
			for (d = 0; d < r; ++d) c[d] = e[t + d];
			return c.length = r, f;
		}
		return l;
	}
	u ||= [NaN, NaN];
	let p = t + r;
	for (; p < n;) if (ll(e, p - r, p, r, o, s, u), f = vn(o, s, u[0], u[1]), f < l) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r, p += r;
	} else p += r * Math.max((Math.sqrt(f) - Math.sqrt(l)) / i | 0, 1);
	if (a && (ll(e, n - r, t, r, o, s, u), f = vn(o, s, u[0], u[1]), f < l)) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r;
	}
	return l;
}
function ml(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = pl(e, t, f, r, i, a, o, s, c, l, u), t = f;
	}
	return l;
}
function hl(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = ml(e, t, f, r, i, a, o, s, c, l, u), t = f[f.length - 1];
	}
	return l;
}
// node_modules/ol/geom/flat/deflate.js
function gl(e, t, n, r) {
	for (let i = 0; i < r; ++i) e[t++] = n[i];
	return t;
}
function _l(e, t, n, r) {
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (let n = 0; n < r; ++n) e[t++] = a[n];
	}
	return t;
}
function vl(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = _l(e, t, n[o], r);
		i[a++] = s, t = s;
	}
	return i.length = a, i;
}
function yl(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = vl(e, t, n[o], r, i[a]);
		s.length === 0 && (s[0] = t), i[a++] = s, t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/inflate.js
function bl(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = t; o < n; o += r) i[a++] = e.slice(o, o + r);
	return i.length = a, i;
}
function xl(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = bl(e, t, s, r, i[a]), t = s;
	}
	return i.length = a, i;
}
function Sl(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = s.length === 1 && s[0] === t ? [] : xl(e, t, s, r, i[a]), t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/simplify.js
function Cl(e, t, n, r, i, a, o) {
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
			let n = e[t], r = e[t + 1], i = Pn(n, r, s, d, f, p);
			i > o && (u = t, o = i);
		}
		o > i && (c[(u - t) / r] = 1, a + r < u && l.push(a, u), u + r < n && l.push(u, n));
	}
	for (let n = 0; n < s; ++n) c[n] && (a[o++] = e[t + n * r], a[o++] = e[t + n * r + 1]);
	return o;
}
function wl(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = Cl(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function Tl(e, t) {
	return t * Math.round(e / t);
}
function El(e, t, n, r, i, a, o) {
	if (t == n) return o;
	let s = Tl(e[t], i), c = Tl(e[t + 1], i);
	t += r, a[o++] = s, a[o++] = c;
	let l, u;
	do
		if (l = Tl(e[t], i), u = Tl(e[t + 1], i), t += r, t == n) return a[o++] = l, a[o++] = u, o;
	while (l == s && u == c);
	for (; t < n;) {
		let n = Tl(e[t], i), d = Tl(e[t + 1], i);
		if (t += r, n == l && d == u) continue;
		let f = l - s, p = u - c, m = n - s, h = d - c;
		f * h == p * m && (f < 0 && m < f || f == m || f > 0 && m > f) && (p < 0 && h < p || p == h || p > 0 && h > p) ? (l = n, u = d) : (a[o++] = l, a[o++] = u, s = l, c = u, l = n, u = d);
	}
	return a[o++] = l, a[o++] = u, o;
}
function Dl(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = El(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function Ol(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c], u = [];
		o = Dl(e, t, l, r, i, a, o, u), s.push(u), t = l[l.length - 1];
	}
	return o;
}
// node_modules/ol/geom/LinearRing.js
var kl = class e extends nl {
	constructor(e, t) {
		super(), this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, t !== void 0 && !Array.isArray(e[0]) ? this.setFlatCoordinates(t, e) : this.setCoordinates(e, t);
	}
	clone() {
		return new e(this.flatCoordinates.slice(), this.layout);
	}
	closestPointXY(e, t, n, r) {
		return r < ir(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(ul(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), pl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	getArea() {
		return ol(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getCoordinates() {
		return bl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getSimplifiedGeometryInternal(t) {
		let n = [];
		return n.length = Cl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, t, n, 0), new e(n, "XY");
	}
	getType() {
		return "LinearRing";
	}
	intersectsExtent(e) {
		return yn(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 1), this.flatCoordinates ||= [], this.flatCoordinates.length = _l(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
}, Al = class e extends nl {
	constructor(e, t) {
		super(), this.setCoordinates(e, t);
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout);
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		let i = this.flatCoordinates, a = vn(e, t, i[0], i[1]);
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
		return ur(this.flatCoordinates, e);
	}
	getType() {
		return "Point";
	}
	intersectsExtent(e) {
		return ar(e, this.flatCoordinates[0], this.flatCoordinates[1]);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 0), this.flatCoordinates ||= [], this.flatCoordinates.length = gl(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
};
// node_modules/ol/geom/flat/interiorpoint.js
function jl(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m = i[a + 1], h = [];
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (u = e[a - r], f = e[a - r + 1], s = t; s < a; s += r) d = e[s], p = e[s + 1], (m <= f && p <= m || f <= m && m <= p) && (l = (m - f) / (p - f) * (d - u) + u, h.push(l)), u = d, f = p;
	}
	let g = NaN, _ = -Infinity;
	for (h.sort(Qt), u = h[0], s = 1, c = h.length; s < c; ++s) {
		d = h[s];
		let i = Math.abs(d - u);
		i > _ && (l = (u + d) / 2, Gn(e, t, n, r, l, m) && (g = l, _ = i)), u = d;
	}
	return isNaN(g) && (g = i[a]), o ? (o.push(g, m, _), o) : [
		g,
		m,
		_
	];
}
function Ml(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		a = jl(e, t, s, r, i, 2 * o, a), t = s[s.length - 1];
	}
	return a;
}
// node_modules/ol/geom/flat/reverse.js
function Nl(e, t, n, r) {
	for (; t < n - r;) {
		for (let i = 0; i < r; ++i) {
			let a = e[t + i];
			e[t + i] = e[n - r + i], e[n - r + i] = a;
		}
		t += r, n -= r;
	}
}
// node_modules/ol/geom/flat/orient.js
function Pl(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		i += (n - a) * (r + o), a = n, o = r;
	}
	return i === 0 ? void 0 : i > 0;
}
function Fl(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = Pl(e, t, o, r);
		if (a === 0) {
			if (i && s || !i && !s) return !1;
		} else if (i && !s || !i && s) return !1;
		t = o;
	}
	return !0;
}
function Il(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (!Fl(e, t, o, r, i)) return !1;
		o.length && (t = o[o.length - 1]);
	}
	return !0;
}
function Ll(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = Pl(e, t, o, r);
		(a === 0 ? i && s || !i && !s : i && !s || !i && s) && Nl(e, t, o, r), t = o;
	}
	return t;
}
function Rl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) t = Ll(e, t, n[a], r, i);
	return t;
}
function zl(e, t) {
	let n = [], r = 0, i = 0, a;
	for (let o = 0, s = t.length; o < s; ++o) {
		let s = t[o], c = Pl(e, r, s, 2);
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
var Bl = class e extends nl {
	constructor(e, t, n) {
		super(), this.ends_ = [], this.flatInteriorPointRevision_ = -1, this.flatInteriorPoint_ = null, this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, this.orientedRevision_ = -1, this.orientedFlatCoordinates_ = null, t !== void 0 && n ? (this.setFlatCoordinates(t, e), this.ends_ = n) : this.setCoordinates(e, t);
	}
	appendLinearRing(e) {
		this.flatCoordinates ? qt(this.flatCoordinates, e.getFlatCoordinates()) : this.flatCoordinates = e.getFlatCoordinates().slice(), this.ends_.push(this.flatCoordinates.length), this.changed();
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout, this.ends_.slice());
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		return r < ir(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(dl(this.flatCoordinates, 0, this.ends_, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), ml(this.flatCoordinates, 0, this.ends_, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	containsXY(e, t) {
		return Gn(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, t);
	}
	getArea() {
		return sl(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride);
	}
	getCoordinates(e) {
		let t;
		return e === void 0 ? t = this.flatCoordinates : (t = this.getOrientedFlatCoordinates().slice(), Ll(t, 0, this.ends_, this.stride, e)), xl(t, 0, this.ends_, this.stride);
	}
	getEnds() {
		return this.ends_;
	}
	getFlatInteriorPoint() {
		if (this.flatInteriorPointRevision_ != this.getRevision()) {
			let e = Yn(this.getExtent());
			this.flatInteriorPoint_ = jl(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, 0), this.flatInteriorPointRevision_ = this.getRevision();
		}
		return this.flatInteriorPoint_;
	}
	getInteriorPoint() {
		return new Al(this.getFlatInteriorPoint(), "XYM");
	}
	getLinearRingCount() {
		return this.ends_.length;
	}
	getLinearRing(e) {
		return e < 0 || this.ends_.length <= e ? null : new kl(this.flatCoordinates.slice(e === 0 ? 0 : this.ends_[e - 1], this.ends_[e]), this.layout);
	}
	getLinearRings() {
		let e = this.layout, t = this.flatCoordinates, n = this.ends_, r = [], i = 0;
		for (let a = 0, o = n.length; a < o; ++a) {
			let o = n[a], s = new kl(t.slice(i, o), e);
			r.push(s), i = o;
		}
		return r;
	}
	getOrientedFlatCoordinates() {
		if (this.orientedRevision_ != this.getRevision()) {
			let e = this.flatCoordinates;
			Fl(e, 0, this.ends_, this.stride) ? this.orientedFlatCoordinates_ = e : (this.orientedFlatCoordinates_ = e.slice(), this.orientedFlatCoordinates_.length = Ll(this.orientedFlatCoordinates_, 0, this.ends_, this.stride)), this.orientedRevision_ = this.getRevision();
		}
		return this.orientedFlatCoordinates_;
	}
	getSimplifiedGeometryInternal(t) {
		let n = [], r = [];
		return n.length = Dl(this.flatCoordinates, 0, this.ends_, this.stride, Math.sqrt(t), n, 0, r), new e(n, "XY", r);
	}
	getType() {
		return "Polygon";
	}
	intersectsExtent(e) {
		return Hn(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 2), this.flatCoordinates ||= [];
		let n = vl(this.flatCoordinates, 0, e, this.stride, this.ends_);
		this.flatCoordinates.length = n.length === 0 ? 0 : n[n.length - 1], this.changed();
	}
};
function Vl(e) {
	if (Qn(e)) throw Error("Cannot create polygon from empty extent");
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
	return new Bl(a, "XY", [a.length]);
}
// node_modules/ol/resolutionconstraint.js
function Hl(e, t, n, r) {
	let i = tr(t) / n[0], a = Xn(t) / n[1];
	return r ? Math.min(e, Math.max(i, a)) : Math.min(e, Math.min(i, a));
}
function Ul(e, t, n) {
	let r = Math.min(e, t);
	return r *= Math.log(1 + 50 * Math.max(0, e / t - 1)) / 50 + 1, n && (r = Math.max(r, n), r /= Math.log(1 + 50 * Math.max(0, n / e - 1)) / 50 + 1), W(r, n / 2, t * 2);
}
function Wl(e, t, n, r) {
	return t = t === void 0 || t, (function(i, a, o, s) {
		if (i !== void 0) {
			let c = e[0], l = e[e.length - 1], u = n ? Hl(c, n, o, !!r) : c;
			if (s) return t ? Ul(i, u, l) : W(i, l, u);
			let d = Math.floor(rn(e, Math.min(u, i), a));
			return e[d] > u && d < e.length - 1 ? e[d + 1] : e[d];
		}
	});
}
function Gl(e, t, n, r, i, a) {
	return r = r === void 0 || r, n = n === void 0 ? 0 : n, (function(o, s, c, l) {
		if (o !== void 0) {
			let u = i ? Hl(t, i, c, !!a) : t;
			if (l) return r ? Ul(o, u, n) : W(o, n, u);
			let d = Math.ceil(Math.log(t / u) / Math.log(e) - 1e-9), f = -s * .499999999 + .5, p = Math.floor(Math.log(t / Math.min(u, o)) / Math.log(e) + f), m = t / e ** +Math.max(d, p);
			return W(m, n, u);
		}
	});
}
function Kl(e, t, n, r, i) {
	return n = n === void 0 || n, (function(a, o, s, c) {
		if (a !== void 0) {
			let o = r ? Hl(e, r, s, !!i) : e;
			return !n || !c ? W(a, t, o) : Ul(a, o, t);
		}
	});
}
// node_modules/ol/rotationconstraint.js
function ql(e) {
	if (e !== void 0) return 0;
}
function Jl(e) {
	if (e !== void 0) return e;
}
function Yl(e) {
	let t = 2 * Math.PI / e;
	return (function(e, n) {
		if (n) return e;
		if (e !== void 0) return e = Math.floor(e / t + .5) * t, e;
	});
}
function Xl(e) {
	let t = e === void 0 ? Sn(5) : e;
	return (function(e, n) {
		return n || e === void 0 ? e : Math.abs(e) <= t ? 0 : e;
	});
}
// node_modules/ol/View.js
var Zl = 0, Ql = class extends Rt {
	constructor(e) {
		super(), this.on, this.once, this.un, e = Object.assign({}, e), this.hints_ = [0, 0], this.animations_ = [], this.updateAnimationKey_, this.projection_ = wn(e.projection, "EPSG:3857"), this.viewportSize_ = [100, 100], this.targetCenter_ = null, this.targetResolution_, this.targetRotation_, this.nextCenter_ = null, this.nextResolution_, this.nextRotation_, this.cancelAnchor_ = void 0, e.projection && $t(), e.center && (e.center = Ht(e.center, this.projection_)), e.extent && (e.extent = Kt(e.extent, this.projection_)), this.applyOptions_(e);
	}
	applyOptions_(e) {
		let t = Object.assign({}, e);
		for (let e in Kc) delete t[e];
		this.setProperties(t, !0);
		let n = tu(e);
		this.maxResolution_ = n.maxResolution, this.minResolution_ = n.minResolution, this.zoomFactor_ = n.zoomFactor, this.resolutions_ = e.resolutions, this.padding_ = e.padding, this.minZoom_ = n.minZoom;
		let r = eu(e), i = n.constraint, a = nu(e);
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
			n.center && (n = Object.assign({}, n), n.center = Ht(n.center, this.getProjection())), n.anchor && (n = Object.assign({}, n), n.anchor = Ht(n.anchor, this.getProjection())), t[e] = n;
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
			n && $l(n, !0);
			return;
		}
		let i = Date.now(), a = this.targetCenter_.slice(), o = this.targetResolution_, s = this.targetRotation_, c = [];
		for (; r < t; ++r) {
			let e = arguments[r], t = {
				start: i,
				complete: !1,
				anchor: e.anchor,
				duration: e.duration === void 0 ? 1e3 : e.duration,
				easing: e.easing || fn,
				callback: n
			};
			if (e.center && (t.sourceCenter = a, t.targetCenter = e.center.slice(), a = t.targetCenter), e.zoom === void 0 ? e.resolution && (t.sourceResolution = o, t.targetResolution = e.resolution, o = t.targetResolution) : (t.sourceResolution = o, t.targetResolution = this.getResolutionForZoom(e.zoom), o = t.targetResolution), e.rotation !== void 0) {
				t.sourceRotation = s;
				let n = Vn(e.rotation - s + Math.PI, 2 * Math.PI) - Math.PI;
				t.targetRotation = s + n, s = t.targetRotation;
			}
			ru(t) ? t.complete = !0 : i += t.duration, c.push(t);
		}
		this.animations_.push(c), this.setHint(Gc.ANIMATING, 1), this.updateAnimations_();
	}
	getAnimating() {
		return this.hints_[Gc.ANIMATING] > 0;
	}
	getInteracting() {
		return this.hints_[Gc.INTERACTING] > 0;
	}
	cancelAnimations() {
		this.setHint(Gc.ANIMATING, -this.hints_[Gc.ANIMATING]);
		let e;
		for (let t = 0, n = this.animations_.length; t < n; ++t) {
			let n = this.animations_[t];
			if (n[0].callback && $l(n[0].callback, !1), !e) for (let t = 0, r = n.length; t < r; ++t) {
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
					let e = c === 1 ? Vn(a.targetRotation + Math.PI, 2 * Math.PI) - Math.PI : a.sourceRotation + c * (a.targetRotation - a.sourceRotation);
					if (a.anchor) {
						let t = this.constraints_.rotation(e, !0);
						this.targetCenter_ = this.calculateCenterRotate(t, a.anchor);
					}
					this.nextRotation_ = a.targetRotation, this.targetRotation_ = e;
				}
				if (this.applyTargetState_(!0), t = !0, !a.complete) break;
			}
			if (i) {
				this.animations_[n] = null, this.setHint(Gc.ANIMATING, -1), this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
				let e = r[0].callback;
				e && $l(e, !0);
			}
		}
		this.animations_ = this.animations_.filter(Boolean), t && this.updateAnimationKey_ === void 0 && (this.updateAnimationKey_ = requestAnimationFrame(this.updateAnimations_.bind(this)));
	}
	calculateCenterRotate(e, t) {
		let n, r = this.getCenterInternal();
		return r !== void 0 && (n = [r[0] - t[0], r[1] - t[1]], jn(n, e - this.getRotation()), Pt(n, t)), n;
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
		return e && Gt(e, this.getProjection());
	}
	getCenterInternal() {
		return this.get(Kc.CENTER);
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
		return cn(t, this.getProjection());
	}
	calculateExtentInternal(e) {
		e ||= this.getViewportSizeMinusPadding_();
		let t = this.getCenterInternal();
		bn(t, "The view center is not defined");
		let n = this.getResolution();
		bn(n !== void 0, "The view resolution is not defined");
		let r = this.getRotation();
		return bn(r !== void 0, "The view rotation is not defined"), Zn(t, n, r, e);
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
		return this.get(Kc.RESOLUTION);
	}
	getResolutions() {
		return this.resolutions_;
	}
	getResolutionForExtent(e, t) {
		return this.getResolutionForExtentInternal(Kt(e, this.getProjection()), t);
	}
	getResolutionForExtentInternal(e, t) {
		t ||= this.getViewportSizeMinusPadding_();
		let n = tr(e) / t[0], r = Xn(e) / t[1];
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
		return this.get(Kc.ROTATION);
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
			r = iu(r, this.getViewportSize_(), [e[0] / 2 + i[3], e[1] / 2 + i[0]], t, n);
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
			let i = rn(this.resolutions_, e, 1);
			t = i, n = this.resolutions_[i], r = i == this.resolutions_.length - 1 ? 2 : n / this.resolutions_[i + 1];
		} else n = this.maxResolution_, r = this.zoomFactor_;
		return t + Math.log(n / e) / Math.log(r);
	}
	getResolutionForZoom(e) {
		if (this.resolutions_?.length) {
			if (this.resolutions_.length === 1) return this.resolutions_[0];
			let t = W(Math.floor(e), 0, this.resolutions_.length - 2), n = this.resolutions_[t] / this.resolutions_[t + 1];
			return this.resolutions_[t] / n ** +W(e - t, 0, 1);
		}
		return this.maxResolution_ / this.zoomFactor_ ** +(e - this.minZoom_);
	}
	fit(e, t) {
		let n;
		if (bn(Array.isArray(e) || typeof e.getSimplifiedGeometry == "function", "Invalid extent or geometry provided as `geometry`"), Array.isArray(e)) bn(!Qn(e), "Cannot fit empty extent provided as `geometry`"), n = Vl(Kt(e, this.getProjection()));
		else if (e.getType() === "Circle") {
			let t = Kt(e.getExtent(), this.getProjection());
			n = Vl(t), n.rotate(this.getRotation(), Yn(t));
		} else {
			let t = ln();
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
		let c = this.getRotation(), l = Math.sin(c), u = Math.cos(c), d = Yn(o);
		d[0] += (r[1] - r[3]) / 2 * s, d[1] += (r[0] - r[2]) / 2 * s;
		let f = d[0] * u - d[1] * l, p = d[1] * u + d[0] * l, m = this.getConstrainedCenter([f, p], s), h = t.callback ? t.callback : En;
		t.duration === void 0 ? (this.targetResolution_ = s, this.targetCenter_ = m, this.applyTargetState_(!1, !0), $l(h, !0)) : this.animateInternal({
			resolution: s,
			center: m,
			duration: t.duration,
			easing: t.easing
		}, h);
	}
	centerOn(e, t, n) {
		this.centerOnInternal(Ht(e, this.getProjection()), t, n);
	}
	centerOnInternal(e, t, n) {
		this.setCenterInternal(iu(e, t, n, this.getResolution(), this.getRotation()));
	}
	calculateCenterShift(e, t, n, r) {
		let i, a = this.padding_;
		if (a && e) {
			let o = this.getViewportSizeMinusPadding_(-n), s = iu(e, r, [o[0] / 2 + a[3], o[1] / 2 + a[0]], t, n);
			i = [e[0] - s[0], e[1] - s[1]];
		}
		return i;
	}
	isDef() {
		return !!this.getCenterInternal() && this.getResolution() !== void 0;
	}
	adjustCenter(e) {
		let t = Gt(this.targetCenter_, this.getProjection());
		this.setCenter([t[0] + e[0], t[1] + e[1]]);
	}
	adjustCenterInternal(e) {
		let t = this.targetCenter_;
		this.setCenterInternal([t[0] + e[0], t[1] + e[1]]);
	}
	adjustResolution(e, t) {
		t &&= Ht(t, this.getProjection()), this.adjustResolutionInternal(e, t);
	}
	adjustResolutionInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.getViewportSize_(this.getRotation()), i = this.constraints_.resolution(this.targetResolution_ * e, 0, r, n);
		t && (this.targetCenter_ = this.calculateCenterZoom(i, t)), this.targetResolution_ *= e, this.applyTargetState_();
	}
	adjustZoom(e, t) {
		this.adjustResolution(this.zoomFactor_ ** +-e, t);
	}
	adjustRotation(e, t) {
		t &&= Ht(t, this.getProjection()), this.adjustRotationInternal(e, t);
	}
	adjustRotationInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.constraints_.rotation(this.targetRotation_ + e, n);
		t && (this.targetCenter_ = this.calculateCenterRotate(r, t)), this.targetRotation_ += e, this.applyTargetState_();
	}
	setCenter(e) {
		this.setCenterInternal(e && Ht(e, this.getProjection()));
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
		this.get(Kc.ROTATION) !== r && this.set(Kc.ROTATION, r), this.get(Kc.RESOLUTION) !== a && (this.set(Kc.RESOLUTION, a), this.set("zoom", this.getZoom(), !0)), o && this.get(Kc.CENTER) && zn(this.get(Kc.CENTER), o) || this.set(Kc.CENTER, o), this.getAnimating() && !e && this.cancelAnimations(), this.cancelAnchor_ = void 0;
	}
	resolveConstraints(e, t, n) {
		e = e === void 0 ? 200 : e;
		let r = t || 0, i = this.constraints_.rotation(this.targetRotation_), a = this.getViewportSize_(i), o = this.constraints_.resolution(this.targetResolution_, r, a), s = this.constraints_.center(this.targetCenter_, o, a, !1, this.calculateCenterShift(this.targetCenter_, o, i, a));
		e === 0 && !this.cancelAnchor_ ? (this.targetResolution_ = o, this.targetRotation_ = i, this.targetCenter_ = s, this.applyTargetState_()) : (n ||= e === 0 ? this.cancelAnchor_ : void 0, this.cancelAnchor_ = void 0, this.getResolution() === o && this.getRotation() === i && this.getCenterInternal() && zn(this.getCenterInternal(), s) || (this.getAnimating() && this.cancelAnimations(), this.animateInternal({
			rotation: i,
			center: s,
			resolution: o,
			duration: e,
			easing: dn,
			anchor: n
		})));
	}
	beginInteraction() {
		this.resolveConstraints(0), this.setHint(Gc.INTERACTING, 1);
	}
	endInteraction(e, t, n) {
		n &&= Ht(n, this.getProjection()), this.endInteractionInternal(e, t, n);
	}
	endInteractionInternal(e, t, n) {
		this.getInteracting() && (this.setHint(Gc.INTERACTING, -1), this.resolveConstraints(e, t, n));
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
function $l(e, t) {
	setTimeout(function() {
		e(t);
	}, 0);
}
function eu(e) {
	if (e.extent !== void 0) {
		let t = e.smoothExtentConstraint === void 0 || e.smoothExtentConstraint;
		return qc(e.extent, e.constrainOnlyCenter, t);
	}
	let t = wn(e.projection, "EPSG:3857");
	if (e.multiWorld !== !0 && t.isGlobal()) {
		let e = t.getExtent().slice();
		return e[0] = -Infinity, e[2] = Infinity, qc(e, !1, !1);
	}
	return Jc;
}
function tu(e) {
	let t, n, r, i = e.minZoom === void 0 ? Zl : e.minZoom, a = e.maxZoom === void 0 ? 28 : e.maxZoom, o = e.zoomFactor === void 0 ? 2 : e.zoomFactor, s = e.multiWorld !== void 0 && e.multiWorld, c = e.smoothResolutionConstraint === void 0 || e.smoothResolutionConstraint, l = e.showFullExtent !== void 0 && e.showFullExtent, u = wn(e.projection, "EPSG:3857"), d = u.getExtent(), f = e.constrainOnlyCenter, p = e.extent;
	if (!s && !p && u.isGlobal() && (f = !1, p = d), e.resolutions !== void 0) {
		let o = e.resolutions;
		n = o[i], r = o[a] === void 0 ? o[o.length - 1] : o[a], t = e.constrainResolution ? Wl(o, c, !f && p, l) : Kl(n, r, c, !f && p, l);
	} else {
		let s = (d ? Math.max(tr(d), Xn(d)) : 360 * Fn.degrees / u.getMetersPerUnit()) / 256 / 2 ** Zl, m = s / 2 ** 28;
		n = e.maxResolution, n === void 0 ? n = s / o ** +i : i = 0, r = e.minResolution, r === void 0 && (r = e.maxZoom === void 0 ? m : e.maxResolution === void 0 ? s / o ** +a : n / o ** +a), a = i + Math.floor(Math.log(n / r) / Math.log(o)), r = n / o ** +(a - i), t = e.constrainResolution ? Gl(o, n, r, c, !f && p, l) : Kl(n, r, c, !f && p, l);
	}
	return {
		constraint: t,
		maxResolution: n,
		minResolution: r,
		minZoom: i,
		zoomFactor: o
	};
}
function nu(e) {
	if (e.enableRotation === void 0 || e.enableRotation) {
		let t = e.constrainRotation;
		return t === void 0 || t === !0 ? Xl() : t === !1 ? Jl : typeof t == "number" ? Yl(t) : Jl;
	}
	return ql;
}
function ru(e) {
	return !(e.sourceCenter && e.targetCenter && !zn(e.sourceCenter, e.targetCenter) || e.sourceResolution !== e.targetResolution || e.sourceRotation !== e.targetRotation);
}
function iu(e, t, n, r, i) {
	let a = Math.cos(-i), o = Math.sin(-i), s = e[0] * a - e[1] * o, c = e[1] * a + e[0] * o;
	return s += (t[0] / 2 - n[0]) * r, c += (n[1] - t[1] / 2) * r, o = -o, [s * a - c * o, c * a + s * o];
}
// node_modules/ol/css.js
var au = "ol-hidden", ou = "ol-selectable", su = "ol-unselectable", cu = "ol-control", lu = "ol-collapsed", uu = /* @__PURE__ */ RegExp("^\\s*(?=(?:(?:[-a-z]+\\s*){0,2}(italic|oblique))?)(?=(?:(?:[-a-z]+\\s*){0,2}(small-caps))?)(?=(?:(?:[-a-z]+\\s*){0,2}(bold(?:er)?|lighter|[1-9]00 ))?)(?:(?:normal|\\1|\\2|\\3)\\s*){0,3}((?:xx?-)?(?:small|large)|medium|smaller|larger|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx]))(?:\\s*\\/\\s*(normal|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx])?))?\\s*([-,\\\"\\'\\sa-z0-9]+?)\\s*$", "i"), du = [
	"style",
	"variant",
	"weight",
	"size",
	"lineHeight",
	"family"
], fu = {
	normal: 400,
	bold: 700
}, pu = function(e) {
	let t = e.match(uu);
	if (!t) return null;
	let n = {
		lineHeight: "normal",
		size: "1.2em",
		style: "normal",
		weight: "400",
		variant: "normal"
	};
	for (let e = 0, r = du.length; e < r; ++e) {
		let r = t[e + 1];
		r !== void 0 && (n[du[e]] = typeof r == "string" ? r.trim() : r);
	}
	return isNaN(Number(n.weight)) && n.weight in fu && (n.weight = fu[n.weight]), n.families = n.family.split(/,\s?/).map((e) => e.trim().replace(/^['"]|['"]$/g, "")), n;
}, mu = class extends Rt {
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
		for (let e = 0, t = this.listenerKeys.length; e < t; ++e) B(this.listenerKeys[e]);
		if (this.listenerKeys.length = 0, this.map_ = e, e) {
			let t = this.target_ ?? e.getOverlayContainerStopEvent();
			this.element && t && t.appendChild(this.element), this.render !== En && this.listenerKeys.push(z(e, zc.POSTRENDER, this.render, this)), e.render();
		}
	}
	render(e) {}
	setTarget(e) {
		this.target_ = typeof e == "string" ? document.getElementById(e) : e;
	}
}, hu = class extends mu {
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
		let c = t + " " + su + " " + cu + (this.collapsed_ && this.collapsible_ ? " " + lu : "") + (this.collapsible_ ? "" : " ol-uncollapsible"), l = this.element;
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
		let n = await Promise.all(this.collectSourceAttributions_(e).map((e) => Tn(() => e))), r = n.length > 0;
		if (this.renderedVisible_ != r && (t.style.display = r ? "" : "none", this.renderedVisible_ = r), !Ut(n, this.renderedAttributions_)) {
			Nn(this.ulElement_);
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
		e && (e.classList.toggle(lu), this.collapsed_ ? xn(this.collapseLabel_, this.label_) : xn(this.label_, this.collapseLabel_), this.collapsed_ = !this.collapsed_, this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)));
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
}, gu = class extends mu {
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
		let o = t + " " + su + " " + cu, s = this.element;
		s.className = o, s.appendChild(a), this.callResetNorth_ = e.resetNorth ? e.resetNorth : void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.autoHide_ = e.autoHide === void 0 || e.autoHide, this.rotation_ = void 0, this.autoHide_ && this.element.classList.add(au);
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
			easing: dn
		}) : t.setRotation(0));
	}
	render(e) {
		let t = e.frameState;
		if (!t) return;
		let n = t.viewState.rotation;
		if (n != this.rotation_) {
			let e = "rotate(" + n + "rad)", t = this.element;
			if (this.autoHide_ && t) {
				let e = t.classList.contains(au);
				!e && n === 0 ? t.classList.add(au) : e && n !== 0 && t.classList.remove(au);
			}
			this.label_.style.transform = e;
		}
		this.rotation_ = n;
	}
}, _u = class extends mu {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			target: e.target
		});
		let t = e.className === void 0 ? "ol-zoom" : e.className, n = e.delta === void 0 ? 1 : e.delta, r = e.zoomInClassName === void 0 ? t + "-in" : e.zoomInClassName, i = e.zoomOutClassName === void 0 ? t + "-out" : e.zoomOutClassName, a = e.zoomInLabel === void 0 ? "+" : e.zoomInLabel, o = e.zoomOutLabel === void 0 ? "–" : e.zoomOutLabel, s = e.zoomInTipLabel === void 0 ? "Zoom in" : e.zoomInTipLabel, c = e.zoomOutTipLabel === void 0 ? "Zoom out" : e.zoomOutTipLabel, l = document.createElement("button");
		l.className = r, l.setAttribute("type", "button"), l.title = s, l.appendChild(typeof a == "string" ? document.createTextNode(a) : a), l.addEventListener(V.CLICK, this.handleClick_.bind(this, n), !1);
		let u = document.createElement("button");
		u.className = i, u.setAttribute("type", "button"), u.title = c, u.appendChild(typeof o == "string" ? document.createTextNode(o) : o), u.addEventListener(V.CLICK, this.handleClick_.bind(this, -n), !1);
		let d = t + " " + su + " " + cu, f = this.element;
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
				easing: dn
			})) : n.setZoom(t);
		}
	}
};
// node_modules/ol/control/defaults.js
function vu(e) {
	e ||= {};
	let t = new Pc();
	return (e.zoom === void 0 || e.zoom) && t.push(new _u(e.zoomOptions)), (e.rotate === void 0 || e.rotate) && t.push(new gu(e.rotateOptions)), (e.attribution === void 0 || e.attribution) && t.push(new hu(e.attributionOptions)), t;
}
// node_modules/ol/interaction/Property.js
var yu = { ACTIVE: "active" }, bu = class extends Rt {
	constructor(e) {
		super(), this.on, this.once, this.un, e && e.handleEvent && (this.handleEvent = e.handleEvent), this.map_ = null, this.setActive(!0);
	}
	getActive() {
		return this.get(yu.ACTIVE);
	}
	getMap() {
		return this.map_;
	}
	handleEvent(e) {
		return !0;
	}
	setActive(e) {
		this.set(yu.ACTIVE, e);
	}
	setMap(e) {
		this.map_ = e;
	}
};
function xu(e, t, n) {
	let r = e.getCenterInternal();
	if (r) {
		let i = [r[0] + t[0], r[1] + t[1]];
		e.animateInternal({
			duration: n === void 0 ? 250 : n,
			easing: nn,
			center: e.getConstrainedCenter(i)
		});
	}
}
function Su(e, t, n, r) {
	let i = e.getZoom();
	if (i === void 0) return;
	let a = e.getConstrainedZoom(i + t);
	if (a === void 0) return;
	let o = e.getResolutionForZoom(a);
	o !== void 0 && (e.getAnimating() && e.cancelAnimations(), e.animate({
		resolution: o,
		anchor: n,
		duration: r === void 0 ? 250 : r,
		easing: dn
	}));
}
// node_modules/ol/interaction/DoubleClickZoom.js
var Cu = class extends bu {
	constructor(e) {
		super(), e ||= {}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == K.DBLCLICK) {
			let n = e.originalEvent, r = e.map, i = e.coordinate, a = n.shiftKey ? -this.delta_ : this.delta_;
			Su(r.getView(), a, i, this.duration_), n.preventDefault(), t = !0;
		}
		return !t;
	}
};
// node_modules/ol/events/condition.js
function wu(e) {
	let t = arguments;
	return function(e) {
		let n = !0;
		for (let r = 0, i = t.length; r < i && (n &&= t[r](e), n); ++r);
		return n;
	};
}
var Tu = function(e) {
	let t = e.originalEvent;
	return t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, Eu = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !1;
	let n = t.getRootNode(), r = e.map.getOwnerDocument().activeElement;
	return n instanceof ShadowRoot ? n.host.contains(r) : t.contains(r);
}, Du = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !0;
	let n = t.getRootNode();
	return !(n instanceof ShadowRoot ? n.host : t).hasAttribute("tabindex") || Eu(e);
}, Ou = tn, ku = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.button == 0 && !(Kn && qn && t.ctrlKey);
}, Au = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && !t.shiftKey;
}, ju = function(e) {
	let t = e.originalEvent;
	return qn ? t.metaKey : t.ctrlKey;
}, Mu = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, Nu = function(e) {
	let t = e.originalEvent, n = t.target.tagName;
	return n !== "INPUT" && n !== "SELECT" && n !== "TEXTAREA" && !t.target.isContentEditable;
}, Pu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.pointerType == "mouse";
}, Fu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.isPrimary && t.button === 0;
}, Iu = class extends bu {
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
function Lu(e) {
	let t = e.length, n = 0, r = 0;
	for (let i = 0; i < t; i++) n += e[i].clientX, r += e[i].clientY;
	return {
		clientX: n / t,
		clientY: r / t
	};
}
// node_modules/ol/interaction/DragPan.js
var Ru = class extends Iu {
	constructor(e) {
		super({ stopDown: Bt }), e ||= {}, this.kinetic_ = e.kinetic, this.lastCentroid = null, this.lastPointersCount_, this.panning_ = !1;
		let t = e.condition ? e.condition : wu(Au, Fu);
		this.condition_ = e.onFocusOnly ? wu(Du, t) : t, this.noKinetic_ = !1;
	}
	handleDragEvent(e) {
		let t = e.map;
		this.panning_ || (this.panning_ = !0, t.getView().beginInteraction());
		let n = this.targetPointers, r = t.getEventPixel(Lu(n));
		if (n.length == this.lastPointersCount_) {
			if (this.kinetic_ && this.kinetic_.update(r[0], r[1]), this.lastCentroid) {
				let t = [this.lastCentroid[0] - r[0], r[1] - this.lastCentroid[1]], n = e.map.getView(), i = n.getResolution();
				i !== void 0 && (Ln(t, i), jn(t, n.getRotation()), n.adjustCenterInternal(t));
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
						easing: dn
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
}, zu = class extends Iu {
	constructor(e) {
		e ||= {}, super({ stopDown: Bt }), this.condition_ = e.condition ? e.condition : Tu, this.lastAngle_ = void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		if (!Pu(e)) return;
		let t = e.map, n = t.getView();
		if (n.getConstraints().rotation === ql) return;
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
		return !Pu(e) || (e.map.getView().endInteraction(this.duration_), !1);
	}
	handleDownEvent(e) {
		return Pu(e) && ku(e) && this.condition_(e) ? (e.map.getView().beginInteraction(), this.lastAngle_ = void 0, !0) : !1;
	}
}, Bu = class extends It {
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
		this.geometry_ ? this.geometry_.setCoordinates([o]) : this.geometry_ = new Bl([o]);
	}
	getGeometry() {
		return this.geometry_;
	}
}, Vu = {
	BOXSTART: "boxstart",
	BOXDRAG: "boxdrag",
	BOXEND: "boxend",
	BOXCANCEL: "boxcancel"
}, Hu = class extends Vt {
	constructor(e, t, n) {
		super(e), this.coordinate = t, this.mapBrowserEvent = n;
	}
}, Uu = class extends Iu {
	constructor(e) {
		super(), this.on, this.once, this.un, e ??= {}, this.box_ = new Bu(e.className || "ol-dragbox"), this.minArea_ = e.minArea ?? 64, e.onBoxEnd && (this.onBoxEnd = e.onBoxEnd), this.startPixel_ = null, this.condition_ = e.condition ?? ku, this.boxEndCondition_ = e.boxEndCondition ?? this.defaultBoxEndCondition;
	}
	defaultBoxEndCondition(e, t, n) {
		let r = n[0] - t[0], i = n[1] - t[1];
		return r * r + i * i >= this.minArea_;
	}
	getGeometry() {
		return this.box_.getGeometry();
	}
	handleDragEvent(e) {
		this.startPixel_ && (this.box_.setPixels(this.startPixel_, e.pixel), this.dispatchEvent(new Hu(Vu.BOXDRAG, e.coordinate, e)));
	}
	handleUpEvent(e) {
		if (!this.startPixel_) return !1;
		let t = this.boxEndCondition_(e, this.startPixel_, e.pixel);
		return t && this.onBoxEnd(e), this.dispatchEvent(new Hu(t ? Vu.BOXEND : Vu.BOXCANCEL, e.coordinate, e)), this.box_.setMap(null), this.startPixel_ = null, !1;
	}
	handleDownEvent(e) {
		return this.condition_(e) ? (this.startPixel_ = e.pixel, this.box_.setMap(e.map), this.box_.setPixels(this.startPixel_, this.startPixel_), this.dispatchEvent(new Hu(Vu.BOXSTART, e.coordinate, e)), !0) : !1;
	}
	onBoxEnd(e) {}
	setActive(e) {
		e || (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new Hu(Vu.BOXCANCEL, this.startPixel_, null)), null)), super.setActive(e);
	}
	setMap(e) {
		this.getMap() && (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new Hu(Vu.BOXCANCEL, this.startPixel_, null)), null)), super.setMap(e);
	}
}, Wu = class extends Uu {
	constructor(e) {
		e ||= {};
		let t = e.condition ? e.condition : Mu;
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
			easing: dn
		});
	}
}, Gu = {
	LEFT: "ArrowLeft",
	UP: "ArrowUp",
	RIGHT: "ArrowRight",
	DOWN: "ArrowDown"
}, Ku = class extends bu {
	constructor(e) {
		super(), e ||= {}, this.defaultCondition_ = function(e) {
			return Au(e) && Nu(e);
		}, this.condition_ = e.condition === void 0 ? this.defaultCondition_ : e.condition, this.duration_ = e.duration === void 0 ? 100 : e.duration, this.pixelDelta_ = e.pixelDelta === void 0 ? 128 : e.pixelDelta;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == V.KEYDOWN) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r == Gu.DOWN || r == Gu.LEFT || r == Gu.RIGHT || r == Gu.UP)) {
				let i = e.map.getView(), a = i.getResolution();
				if (a === void 0) return !0;
				let o = a * this.pixelDelta_, s = 0, c = 0;
				r == Gu.DOWN ? c = -o : r == Gu.LEFT ? s = -o : r == Gu.RIGHT ? s = o : c = o;
				let l = [s, c];
				jn(l, i.getRotation()), xu(i, l, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, qu = class extends bu {
	constructor(e) {
		super(), e ||= {}, this.condition_ = e.condition ? e.condition : function(e) {
			return !ju(e) && Nu(e);
		}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 100 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == V.KEYDOWN || e.type == V.KEYPRESS) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r === "+" || r === "-")) {
				let i = e.map, a = r === "+" ? this.delta_ : -this.delta_;
				Su(i.getView(), a, void 0, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, Ju = 40, Yu = 300, Xu = 3, Zu = class extends bu {
	constructor(e) {
		e ||= {}, super(e), this.totalDelta_ = 0, this.lastDelta_ = 0, this.maxDelta_ = e.maxDelta === void 0 ? 1 : e.maxDelta, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.timeout_ = e.timeout === void 0 ? 80 : e.timeout, this.useAnchor_ = e.useAnchor === void 0 || e.useAnchor, this.constrainResolution_ = e.constrainResolution !== void 0 && e.constrainResolution;
		let t = e.condition ? e.condition : Ou;
		this.condition_ = e.onFocusOnly ? wu(Du, t) : t, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_, this.mode_ = void 0, this.trackpadEventGap_ = 400, this.trackpadTimeoutId_, this.deltaPerZoom_ = 300;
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
				i *= Ju;
				break;
			case WheelEvent.DOM_DELTA_PAGE: i *= Yu;
		}
		if (i === 0) return !1;
		this.lastDelta_ = i;
		let a = Date.now();
		this.startTime_ === void 0 && (this.startTime_ = a), (!this.mode_ || a - this.startTime_ > this.trackpadEventGap_) && (this.mode_ = Math.abs(i) < 4 ? "trackpad" : "wheel");
		let o = t.getView();
		if (this.mode_ === "trackpad") return this.trackpadTimeoutId_ ? clearTimeout(this.trackpadTimeoutId_) : (o.getAnimating() && o.cancelAnimations(), o.beginInteraction()), this.trackpadTimeoutId_ = setTimeout(this.endInteraction_.bind(this), this.timeout_), r && (i *= Xu), o.adjustZoom(-i / this.deltaPerZoom_, this.lastAnchor_ ? t.getCoordinateFromPixel(this.lastAnchor_) : void 0), this.startTime_ = a, !1;
		this.totalDelta_ += i;
		let s = Math.max(this.timeout_ - (a - this.startTime_), 0);
		return clearTimeout(this.timeoutId_), this.timeoutId_ = setTimeout(this.handleWheelZoom_.bind(this, t), s), !1;
	}
	handleWheelZoom_(e) {
		let t = e.getView();
		t.getAnimating() && t.cancelAnimations();
		let n = -W(this.totalDelta_, -this.maxDelta_ * this.deltaPerZoom_, this.maxDelta_ * this.deltaPerZoom_) / this.deltaPerZoom_;
		(t.getConstrainResolution() || this.constrainResolution_) && (n = n ? n > 0 ? 1 : -1 : 0), Su(t, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0, this.duration_), this.mode_ = void 0, this.totalDelta_ = 0, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_ = void 0;
	}
	setMouseAnchor(e) {
		this.useAnchor_ = e, e || (this.lastAnchor_ = null);
	}
}, Qu = class extends Iu {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= Bt, super(t), this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.threshold_ = e.threshold === void 0 ? .3 : e.threshold, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		let t = 0, n = this.targetPointers[0], r = this.targetPointers[1], i = Math.atan2(r.clientY - n.clientY, r.clientX - n.clientX);
		if (this.lastAngle_ !== void 0) {
			let e = i - this.lastAngle_;
			this.rotationDelta_ += e, !this.rotating_ && Math.abs(this.rotationDelta_) > this.threshold_ && (this.rotating_ = !0), t = e;
		}
		this.lastAngle_ = i;
		let a = e.map, o = a.getView();
		o.getConstraints().rotation !== ql && (this.anchor_ = a.getCoordinateFromPixelInternal(a.getEventPixel(Lu(this.targetPointers))) ?? null, this.rotating_ && (a.render(), o.adjustRotationInternal(t, this.anchor_ ?? void 0)));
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
}, $u = class extends Iu {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= Bt, super(t), this.anchor_ = null, this.duration_ = e.duration === void 0 ? 400 : e.duration, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1;
	}
	handleDragEvent(e) {
		let t = 1, n = this.targetPointers[0], r = this.targetPointers[1], i = n.clientX - r.clientX, a = n.clientY - r.clientY, o = Math.sqrt(i * i + a * a);
		this.lastDistance_ !== void 0 && (t = this.lastDistance_ / o), this.lastDistance_ = o;
		let s = e.map, c = s.getView();
		t != 1 && (this.lastScaleDelta_ = t), this.anchor_ = s.getCoordinateFromPixelInternal(s.getEventPixel(Lu(this.targetPointers))) ?? null, s.render(), c.adjustResolutionInternal(t, this.anchor_ ?? void 0);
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
function ed(e) {
	e ||= {};
	let t = new Pc(), n = new Ac(-.005, .05, 100);
	return (e.altShiftDragRotate === void 0 || e.altShiftDragRotate) && t.push(new zu()), (e.doubleClickZoom === void 0 || e.doubleClickZoom) && t.push(new Cu({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	})), (e.dragPan === void 0 || e.dragPan) && t.push(new Ru({
		onFocusOnly: e.onFocusOnly,
		kinetic: n
	})), (e.pinchRotate === void 0 || e.pinchRotate) && t.push(new Qu()), (e.pinchZoom === void 0 || e.pinchZoom) && t.push(new $u({ duration: e.zoomDuration })), (e.keyboard === void 0 || e.keyboard) && (t.push(new Ku()), t.push(new qu({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	}))), (e.mouseWheelZoom === void 0 || e.mouseWheelZoom) && t.push(new Zu({
		onFocusOnly: e.onFocusOnly,
		duration: e.zoomDuration
	})), (e.shiftDragZoom === void 0 || e.shiftDragZoom) && t.push(new Wu({ duration: e.zoomDuration })), t;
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
}, td = class extends Rt {
	constructor(e) {
		super(), this.on, this.once, this.un, this.background_ = e.background;
		let t = Object.assign({}, e);
		typeof e.properties == "object" && (delete t.properties, Object.assign(t, e.properties)), t[q.OPACITY] = e.opacity === void 0 ? 1 : e.opacity, bn(typeof t[q.OPACITY] == "number", "Layer opacity must be a number"), t[q.VISIBLE] = e.visible === void 0 || e.visible, t[q.Z_INDEX] = e.zIndex, t[q.MAX_RESOLUTION] = e.maxResolution === void 0 ? Infinity : e.maxResolution, t[q.MIN_RESOLUTION] = e.minResolution === void 0 ? 0 : e.minResolution, t[q.MIN_ZOOM] = e.minZoom === void 0 ? -Infinity : e.minZoom, t[q.MAX_ZOOM] = e.maxZoom === void 0 ? Infinity : e.maxZoom, this.className_ = t.className === void 0 ? "ol-layer" : t.className, delete t.className, this.setProperties(t), this.state_ = null;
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
		return t.opacity = W(Math.round(this.getOpacity() * 100) / 100, 0, 1), t.visible = this.getVisible(), t.extent = this.getExtent(), t.zIndex = n === void 0 && !t.managed ? Infinity : n, t.maxResolution = this.getMaxResolution(), t.minResolution = Math.max(this.getMinResolution(), 0), t.minZoom = this.getMinZoom(), t.maxZoom = this.getMaxZoom(), this.state_ = t, t;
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
		bn(typeof e == "number", "Layer opacity must be a number"), this.set(q.OPACITY, e);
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
}, nd = {
	ADDLAYER: "addlayer",
	REMOVELAYER: "removelayer"
}, rd = class extends Vt {
	constructor(e, t) {
		super(e), this.layer = t;
	}
}, id = { LAYERS: "layers" }, ad = class e extends td {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.layers;
		let n = e.layers;
		super(t), this.on, this.once, this.un, this.layersListenerKeys_ = [], this.listenerKeys_ = {}, this.addChangeListener(id.LAYERS, this.handleLayersChanged_), n ? Array.isArray(n) ? n = new Pc(n.slice(), { unique: !0 }) : bn(typeof n.getArray == "function", "Expected `layers` to be an array or a `Collection`") : n = new Pc(void 0, { unique: !0 }), this.setLayers(n);
	}
	handleLayerChange_() {
		this.changed();
	}
	handleLayersChanged_() {
		this.layersListenerKeys_.forEach(B), this.layersListenerKeys_.length = 0;
		let e = this.getLayers();
		this.layersListenerKeys_.push(z(e, jc.ADD, this.handleLayersAdd_, this), z(e, jc.REMOVE, this.handleLayersRemove_, this));
		for (let e in this.listenerKeys_) this.listenerKeys_[e].forEach(B);
		un(this.listenerKeys_);
		let t = e.getArray();
		for (let e = 0, n = t.length; e < n; e++) {
			let n = t[e];
			this.registerLayerListeners_(n), this.dispatchEvent(new rd(nd.ADDLAYER, n));
		}
		this.changed();
	}
	registerLayerListeners_(t) {
		let n = [z(t, Xt.PROPERTYCHANGE, this.handleLayerChange_, this), z(t, V.CHANGE, this.handleLayerChange_, this)];
		t instanceof e && n.push(z(t, nd.ADDLAYER, this.handleLayerGroupAdd_, this), z(t, nd.REMOVELAYER, this.handleLayerGroupRemove_, this)), this.listenerKeys_[$n(t)] = n;
	}
	handleLayerGroupAdd_(e) {
		this.dispatchEvent(new rd(nd.ADDLAYER, e.layer));
	}
	handleLayerGroupRemove_(e) {
		this.dispatchEvent(new rd(nd.REMOVELAYER, e.layer));
	}
	handleLayersAdd_(e) {
		let t = e.element;
		this.registerLayerListeners_(t), this.dispatchEvent(new rd(nd.ADDLAYER, t)), this.changed();
	}
	handleLayersRemove_(e) {
		let t = e.element, n = $n(t);
		this.listenerKeys_[n].forEach(B), delete this.listenerKeys_[n], this.dispatchEvent(new rd(nd.REMOVELAYER, t)), this.changed();
	}
	getLayers() {
		return this.get(id.LAYERS);
	}
	setLayers(e) {
		let t = this.getLayers();
		if (t) {
			let e = t.getArray();
			for (let t = 0, n = e.length; t < n; ++t) this.dispatchEvent(new rd(nd.REMOVELAYER, e[t]));
		}
		this.set(id.LAYERS, e);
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
			n.opacity *= r.opacity, n.visible = n.visible && r.visible, n.maxResolution = Math.min(n.maxResolution, r.maxResolution), n.minResolution = Math.max(n.minResolution, r.minResolution), n.minZoom = Math.max(n.minZoom, r.minZoom), n.maxZoom = Math.min(n.maxZoom, r.maxZoom), r.extent !== void 0 && (n.extent = n.extent === void 0 ? r.extent : rr(n.extent, r.extent)), n.zIndex === void 0 && (n.zIndex = i);
		}
		return t;
	}
	getSourceState() {
		return "ready";
	}
}, od = {
	PRERENDER: "prerender",
	POSTRENDER: "postrender",
	PRECOMPOSE: "precompose",
	POSTCOMPOSE: "postcompose",
	RENDERCOMPLETE: "rendercomplete"
}, sd = class extends td {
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
		this.sourceChangeKey_ &&= (B(this.sourceChangeKey_), null), this.sourceReady_ = !1;
		let e = this.getSource();
		e && (this.sourceChangeKey_ = z(e, V.CHANGE, this.handleSourceChange_, this), e.getState() === "ready" && (this.sourceReady_ = !0, setTimeout(() => {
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
		!e && n && (e = n.getView()), t = e instanceof Ql ? {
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
		return cd(i, r.viewState) && (!a || nr(a, r.extent));
	}
	getAttributions(e) {
		if (!this.isVisible(e)) return [];
		let t = this.getSource()?.getAttributions();
		if (!t) return [];
		let n = t(e instanceof Ql ? e.getViewStateAndExtent() : e);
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
		this.mapPrecomposeKey_ &&= (B(this.mapPrecomposeKey_), null), e || this.changed(), this.mapRenderKey_ &&= (B(this.mapRenderKey_), null), e && (this.mapPrecomposeKey_ = z(e, od.PRECOMPOSE, this.handlePrecompose_, this), this.mapRenderKey_ = z(this, V.CHANGE, e.render, e), this.changed());
	}
	handlePrecompose_(e) {
		let t = e.frameState?.layerStatesArray;
		if (!t) return;
		let n = this.getLayerState(!1);
		bn(!t.some((e) => e.layer === n.layer), "A layer can only be added to the map once. Use either `layer.setMap()` or `map.addLayer()`, not both."), t.push(n);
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
function cd(e, t) {
	if (!e.visible) return !1;
	let n = t.resolution;
	if (n < e.minResolution || n >= e.maxResolution) return !1;
	let r = t.zoom;
	return r > e.minZoom && r <= e.maxZoom;
}
// node_modules/quickselect/index.js
function ld(e, t, n = 0, r = e.length - 1, i = dd) {
	for (; r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1);
			ld(e, t, Math.max(n, Math.floor(t - o * c / a + l)), Math.min(r, Math.floor(t + (a - o) * c / a + l)), i);
		}
		let a = e[t], o = n, s = r;
		for (ud(e, n, t), i(e[r], a) > 0 && ud(e, n, r); o < s;) {
			for (ud(e, o, s), o++, s--; i(e[o], a) < 0;) o++;
			for (; i(e[s], a) > 0;) s--;
		}
		i(e[n], a) === 0 ? ud(e, n, s) : (s++, ud(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
}
function ud(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function dd(e, t) {
	return e < t ? -1 : +(e > t);
}
// node_modules/rbush/index.js
var fd = class {
	constructor(e = 9) {
		this._maxEntries = Math.max(4, e), this._minEntries = Math.max(2, Math.ceil(this._maxEntries * .4)), this.clear();
	}
	all() {
		return this._all(this.data, []);
	}
	search(e) {
		let t = this.data, n = [];
		if (!wd(e, t)) return n;
		let r = this.toBBox, i = [];
		for (; t;) {
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = t.leaf ? r(o) : o;
				wd(e, s) && (t.leaf ? n.push(o) : Cd(e, s) ? this._all(o, n) : i.push(o));
			}
			t = i.pop();
		}
		return n;
	}
	collides(e) {
		let t = this.data;
		if (!wd(e, t)) return !1;
		let n = [];
		for (; t;) {
			for (let r = 0; r < t.children.length; r++) {
				let i = t.children[r], a = t.leaf ? this.toBBox(i) : i;
				if (wd(e, a)) {
					if (t.leaf || Cd(e, a)) return !0;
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
		return this.data = Td([]), this;
	}
	remove(e, t) {
		if (!e) return this;
		let n = this.data, r = this.toBBox(e), i = [], a = [], o, s, c;
		for (; n || i.length;) {
			if (n || (n = i.pop(), s = i[i.length - 1], o = a.pop(), c = !0), n.leaf) {
				let r = pd(e, n.children, t);
				if (r !== -1) return n.children.splice(r, 1), i.push(n), this._condense(i), this;
			}
			!c && !n.leaf && Cd(n, r) ? (i.push(n), a.push(o), o = 0, s = n, n = n.children[0]) : s ? (o++, n = s.children[o], c = !1) : n = null;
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
		if (i <= a) return o = Td(e.slice(t, n + 1)), md(o, this.toBBox), o;
		r || (r = Math.ceil(Math.log(i) / Math.log(a)), a = Math.ceil(i / a ** (r - 1))), o = Td([]), o.leaf = !1, o.height = r;
		let s = Math.ceil(i / a), c = s * Math.ceil(Math.sqrt(a));
		Ed(e, t, n, c, this.compareMinX);
		for (let i = t; i <= n; i += c) {
			let t = Math.min(i + c - 1, n);
			Ed(e, i, t, s, this.compareMinY);
			for (let n = i; n <= t; n += s) {
				let i = Math.min(n + s - 1, t);
				o.children.push(this._build(e, n, i, r - 1));
			}
		}
		return md(o, this.toBBox), o;
	}
	_chooseSubtree(e, t, n, r) {
		for (; r.push(t), !(t.leaf || r.length - 1 === n);) {
			let n = Infinity, r = Infinity, i;
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = yd(o), c = xd(e, o) - s;
				c < r ? (r = c, n = s < n ? s : n, i = o) : c === r && s < n && (n = s, i = o);
			}
			t = i || t.children[0];
		}
		return t;
	}
	_insert(e, t, n) {
		let r = n ? e : this.toBBox(e), i = [], a = this._chooseSubtree(r, this.data, t, i);
		for (a.children.push(e), gd(a, r); t >= 0 && i[t].children.length > this._maxEntries;) this._split(i, t), t--;
		this._adjustParentBBoxes(r, i, t);
	}
	_split(e, t) {
		let n = e[t], r = n.children.length, i = this._minEntries;
		this._chooseSplitAxis(n, i, r);
		let a = this._chooseSplitIndex(n, i, r), o = Td(n.children.splice(a, n.children.length - a));
		o.height = n.height, o.leaf = n.leaf, md(n, this.toBBox), md(o, this.toBBox), t ? e[t - 1].children.push(o) : this._splitRoot(n, o);
	}
	_splitRoot(e, t) {
		this.data = Td([e, t]), this.data.height = e.height + 1, this.data.leaf = !1, md(this.data, this.toBBox);
	}
	_chooseSplitIndex(e, t, n) {
		let r, i = Infinity, a = Infinity;
		for (let o = t; o <= n - t; o++) {
			let t = hd(e, 0, o, this.toBBox), s = hd(e, o, n, this.toBBox), c = Sd(t, s), l = yd(t) + yd(s);
			c < i ? (i = c, r = o, a = l < a ? l : a) : c === i && l < a && (a = l, r = o);
		}
		return r || n - t;
	}
	_chooseSplitAxis(e, t, n) {
		let r = e.leaf ? this.compareMinX : _d, i = e.leaf ? this.compareMinY : vd;
		this._allDistMargin(e, t, n, r) < this._allDistMargin(e, t, n, i) && e.children.sort(r);
	}
	_allDistMargin(e, t, n, r) {
		e.children.sort(r);
		let i = this.toBBox, a = hd(e, 0, t, i), o = hd(e, n - t, n, i), s = bd(a) + bd(o);
		for (let r = t; r < n - t; r++) {
			let t = e.children[r];
			gd(a, e.leaf ? i(t) : t), s += bd(a);
		}
		for (let r = n - t - 1; r >= t; r--) {
			let t = e.children[r];
			gd(o, e.leaf ? i(t) : t), s += bd(o);
		}
		return s;
	}
	_adjustParentBBoxes(e, t, n) {
		for (let r = n; r >= 0; r--) gd(t[r], e);
	}
	_condense(e) {
		for (let t = e.length - 1, n; t >= 0; t--) e[t].children.length === 0 ? t > 0 ? (n = e[t - 1].children, n.splice(n.indexOf(e[t]), 1)) : this.clear() : md(e[t], this.toBBox);
	}
};
function pd(e, t, n) {
	if (!n) return t.indexOf(e);
	for (let r = 0; r < t.length; r++) if (n(e, t[r])) return r;
	return -1;
}
function md(e, t) {
	hd(e, 0, e.children.length, t, e);
}
function hd(e, t, n, r, i) {
	i ||= Td(null), i.minX = Infinity, i.minY = Infinity, i.maxX = -Infinity, i.maxY = -Infinity;
	for (let a = t; a < n; a++) {
		let t = e.children[a];
		gd(i, e.leaf ? r(t) : t);
	}
	return i;
}
function gd(e, t) {
	return e.minX = Math.min(e.minX, t.minX), e.minY = Math.min(e.minY, t.minY), e.maxX = Math.max(e.maxX, t.maxX), e.maxY = Math.max(e.maxY, t.maxY), e;
}
function _d(e, t) {
	return e.minX - t.minX;
}
function vd(e, t) {
	return e.minY - t.minY;
}
function yd(e) {
	return (e.maxX - e.minX) * (e.maxY - e.minY);
}
function bd(e) {
	return e.maxX - e.minX + (e.maxY - e.minY);
}
function xd(e, t) {
	return (Math.max(t.maxX, e.maxX) - Math.min(t.minX, e.minX)) * (Math.max(t.maxY, e.maxY) - Math.min(t.minY, e.minY));
}
function Sd(e, t) {
	let n = Math.max(e.minX, t.minX), r = Math.max(e.minY, t.minY), i = Math.min(e.maxX, t.maxX), a = Math.min(e.maxY, t.maxY);
	return Math.max(0, i - n) * Math.max(0, a - r);
}
function Cd(e, t) {
	return e.minX <= t.minX && e.minY <= t.minY && t.maxX <= e.maxX && t.maxY <= e.maxY;
}
function wd(e, t) {
	return t.minX <= e.maxX && t.minY <= e.maxY && t.maxX >= e.minX && t.maxY >= e.minY;
}
function Td(e) {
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
function Ed(e, t, n, r, i) {
	let a = [t, n];
	for (; a.length;) {
		if (n = a.pop(), t = a.pop(), n - t <= r) continue;
		let o = t + Math.ceil((n - t) / r / 2) * r;
		ld(e, o, t, n, i), a.push(t, o, o, n);
	}
}
// node_modules/ol/color.js
var Dd = [
	NaN,
	NaN,
	NaN,
	0
], Od;
function kd() {
	return Od ||= Mn(1, 1, void 0, {
		willReadFrequently: !0,
		desynchronized: !0
	}), Od;
}
var Ad = /^rgba?\(\s*(\d+%?)\s+(\d+%?)\s+(\d+%?)(?:\s*\/\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, jd = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Md = /^rgba?\(\s*(\d+%)\s*,\s*(\d+%)\s*,\s*(\d+%)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Nd = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function Pd(e, t) {
	return e.endsWith("%") ? Number(e.substring(0, e.length - 1)) / t : Number(e);
}
function Fd(e) {
	throw Error("failed to parse \"" + e + "\" as color");
}
function Id(e) {
	if (e.toLowerCase().startsWith("rgb")) {
		let t = e.match(jd) || e.match(Ad) || e.match(Md);
		if (t) {
			let e = t[4], n = 100 / 255;
			return [
				W(Pd(t[1], n) + .5 | 0, 0, 255),
				W(Pd(t[2], n) + .5 | 0, 0, 255),
				W(Pd(t[3], n) + .5 | 0, 0, 255),
				e === void 0 ? 1 : W(Pd(e, 100), 0, 1)
			];
		}
		Fd(e);
	}
	if (e.startsWith("#")) {
		if (Nd.test(e)) {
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
		Fd(e);
	}
	let t = kd();
	t.fillStyle = "#abcdef";
	let n = t.fillStyle;
	t.fillStyle = e, t.fillStyle === n && (t.fillStyle = "#fedcba", n = t.fillStyle, t.fillStyle = e, t.fillStyle === n && Fd(e));
	let r = t.fillStyle;
	if (r.startsWith("#") || r.startsWith("rgba")) return Id(r);
	t.clearRect(0, 0, 1, 1), t.fillRect(0, 0, 1, 1);
	let i = Array.from(t.getImageData(0, 0, 1, 1).data);
	return i[3] = An(i[3] / 255, 3), i;
}
function Ld(e) {
	return typeof e == "string" ? e : Xd(e);
}
var Rd = 1024, zd = {}, Bd = 0;
function Vd(e) {
	if (e.length === 4) return e;
	let t = e.slice();
	return t[3] = 1, t;
}
function Hd(e) {
	return e > .0031308 ? e ** (1 / 2.4) * 269.025 - 14.025 : e * 3294.6;
}
function Ud(e) {
	return e > .2068965 ? e ** 3 : (e - 4 / 29) * (108 / 841);
}
function Wd(e) {
	return e > 10.314724 ? ((e + 14.025) / 269.025) ** 2.4 : e / 3294.6;
}
function Gd(e) {
	return e > .0088564 ? e ** (1 / 3) : e / (108 / 841) + 4 / 29;
}
function Kd(e) {
	let t = Wd(e[0]), n = Wd(e[1]), r = Wd(e[2]), i = Gd(t * .222488403 + n * .716873169 + r * .06060791), a = 500 * (Gd(t * .452247074 + n * .399439023 + r * .148375274) - i), o = 200 * (i - Gd(t * .016863605 + n * .117638439 + r * .865350722)), s = 180 / Math.PI * Math.atan2(o, a);
	return [
		116 * i - 16,
		Math.sqrt(a * a + o * o),
		s < 0 ? s + 360 : s,
		e[3]
	];
}
function qd(e) {
	let t = (e[0] + 16) / 116, n = e[1], r = e[2] * Math.PI / 180, i = Ud(t), a = Ud(t + n / 500 * Math.cos(r)), o = Ud(t - n / 200 * Math.sin(r)), s = Hd(a * 3.021973625 - i * 1.617392459 - o * .404875592), c = Hd(a * -.943766287 + i * 1.916279586 + o * .027607165), l = Hd(a * .069407491 - i * .22898585 + o * 1.159737864);
	return [
		W(s + .5 | 0, 0, 255),
		W(c + .5 | 0, 0, 255),
		W(l + .5 | 0, 0, 255),
		e[3]
	];
}
function Jd(e) {
	if (e === "none") return Dd;
	if (zd.hasOwnProperty(e)) return zd[e];
	if (Bd >= Rd) {
		let e = 0;
		for (let t in zd) e++ & 3 || (delete zd[t], --Bd);
	}
	let t = Id(e);
	t.length !== 4 && Fd(e);
	for (let n of t) isNaN(n) && Fd(e);
	return zd[e] = t, ++Bd, t;
}
function Yd(e) {
	return Array.isArray(e) ? e : Jd(e);
}
function Xd(e) {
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
var Zd = 0, Qd = 1 << Zd++, J = 1 << Zd++, $d = 1 << Zd++, ef = 1 << Zd++, tf = 1 << Zd++, nf = 1 << Zd++, rf = 2 ** Zd - 1, af = {
	[Qd]: "boolean",
	[J]: "number",
	[$d]: "string",
	[ef]: "color",
	[tf]: "number[]",
	[nf]: "size"
}, of = Object.keys(af).map(Number).sort(Qt);
function sf(e) {
	return e in af;
}
function cf(e) {
	let t = [];
	for (let n of of) lf(e, n) && t.push(af[n]);
	return t.length === 0 ? "untyped" : t.length < 3 ? t.join(" or ") : t.slice(0, -1).join(", ") + ", or " + t[t.length - 1];
}
function lf(e, t) {
	return (e & t) === t;
}
function uf(e, t) {
	return !!(e & t);
}
function df(e, t) {
	return e === t;
}
function ff(e) {
	return e instanceof Error ? e.message : String(e);
}
var pf = class {
	constructor(e, t) {
		if (!sf(e)) throw Error(`literal expressions must have a specific type, got ${cf(e)}`);
		this.type = e, this.value = t;
	}
}, mf = class {
	constructor(e, t, ...n) {
		this.type = e, this.operator = t, this.args = n;
	}
};
function hf(e) {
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
function gf(e, t, n) {
	switch (typeof e) {
		case "boolean":
			if (df(t, $d)) return new pf($d, e ? "true" : "false");
			if (!lf(t, Qd)) throw Error(`got a boolean, but expected ${cf(t)}`);
			return new pf(Qd, e);
		case "number":
			if (df(t, nf)) return new pf(nf, mn(e));
			if (df(t, Qd)) return new pf(Qd, !!e);
			if (df(t, $d)) return new pf($d, e.toString());
			if (!lf(t, J)) throw Error(`got a number, but expected ${cf(t)}`);
			return new pf(J, e);
		case "string":
			if (df(t, ef)) return new pf(ef, Jd(e));
			if (df(t, Qd)) return new pf(Qd, !!e);
			if (!lf(t, $d)) throw Error(`got a string, but expected ${cf(t)}`);
			return new pf($d, e);
	}
	if (!Array.isArray(e)) throw Error("expression must be an array or a primitive value");
	if (e.length === 0) throw Error("empty expression");
	if (typeof e[0] == "string") return Ff(e, t, n);
	for (let t of e) if (typeof t != "number") throw Error("expected an array of numbers");
	if (df(t, nf)) {
		if (e.length !== 2) throw Error(`expected an array of two values for a size, got ${e.length}`);
		return new pf(nf, e);
	}
	if (df(t, ef)) {
		if (e.length === 3) return new pf(ef, [...e, 1]);
		if (e.length === 4) return new pf(ef, e);
		throw Error(`expected an array of 3 or 4 values for a color, got ${e.length}`);
	}
	if (!lf(t, tf)) throw Error(`got an array of numbers, but expected ${cf(t)}`);
	return new pf(tf, e);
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
}, _f = {
	[Y.Get]: Q(X(1, Infinity), vf),
	[Y.Var]: yf(),
	[Y.Has]: Q(X(1, Infinity), vf),
	[Y.Id]: Q(bf, wf),
	[Y.Concat]: Q(X(2, Infinity), Z($d)),
	[Y.GeometryType]: Q(xf, wf),
	[Y.LineMetric]: Q(Sf, wf),
	[Y.Resolution]: Q(Cf, wf),
	[Y.Zoom]: Q(Cf, wf),
	[Y.Time]: Q(Cf, wf),
	[Y.Any]: Q(X(2, Infinity), Z(Qd)),
	[Y.All]: Q(X(2, Infinity), Z(Qd)),
	[Y.Not]: Q(X(1, 1), Z(Qd)),
	[Y.Equal]: Q(X(2, 2), Ef()),
	[Y.NotEqual]: Q(X(2, 2), Ef()),
	[Y.GreaterThan]: Q(X(2, 2), Z(J)),
	[Y.GreaterThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.LessThan]: Q(X(2, 2), Z(J)),
	[Y.LessThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.Multiply]: Q(X(2, Infinity), Tf),
	[Y.Coalesce]: Q(X(2, Infinity), Tf),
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
	[Y.Match]: Q(X(4, Infinity), Of, kf),
	[Y.Between]: Q(X(3, 3), Z(J)),
	[Y.Interpolate]: Q(X(6, Infinity), Of, jf),
	[Y.InterpolateHcl]: Q(X(6, Infinity), Of, Af, jf),
	[Y.Case]: Q(X(3, Infinity), Df, Mf),
	[Y.In]: Q(X(2, 2), Nf),
	[Y.Number]: Q(X(1, Infinity), Z(rf)),
	[Y.String]: Q(X(1, Infinity), Z(rf)),
	[Y.Array]: Q(X(1, Infinity), Z(J)),
	[Y.Color]: Q(X(1, 4), Z(J)),
	[Y.Band]: Q(X(1, 3), Z(J)),
	[Y.Palette]: Q(X(2, 2), Pf),
	[Y.ToString]: Q(X(1, 1), Z(Qd | J | $d | ef))
};
function vf(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = e[a + 1];
		switch (typeof r) {
			case "number":
				i[a] = new pf(J, r);
				break;
			case "string":
				i[a] = new pf($d, r);
				break;
			default: throw Error(`expected a string key or numeric array index for a get operation, got ${r}`);
		}
		a === 0 && n.properties.set(String(r), t);
	}
	return i;
}
function yf() {
	return function(e, t, n) {
		let r = e[1];
		if (typeof r != "string") throw Error("expected a string argument for var operation");
		let i = t, a = n.inputVariables?.[r];
		if (a !== void 0) {
			let e = gf(a, rf, n);
			if (!(e instanceof pf)) throw Error(`style variables should only be literal values (no expressions!), variable name: ${r}`);
			let o = e.type;
			if (typeof a == "string" && uf(i, ef) && !uf(i, $d) ? o = ef : Array.isArray(a) && a.length === 2 && uf(i, nf) && !uf(i, tf) && (o = nf), i &= o, i === 0) throw Error(`the type expected from the var operator (${cf(t)}) did not have any overlap with the type of the corresponding style variables (${cf(o)}), variable name: ${r}`);
		}
		if (n.variables.has(r)) {
			let e = n.variables.get(r);
			if (i &= e, i === 0) throw Error(`a new type expected from the var operator (${cf(t)}) did not have any overlap with the previous type expected for it (${cf(e)}), variable name: ${r}`);
		}
		return n.variables.set(r, i), new mf(i, "var", new pf($d, r));
	};
}
function bf(e, t, n) {
	n.featureId = !0;
}
function xf(e, t, n) {
	n.geometryType = !0;
}
function Sf(e, t, n) {
	n.mCoordinate = !0;
}
function Cf(e, t, n) {
	n.mapState = !0;
}
function wf(e, t, n) {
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
function Tf(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = gf(e[a + 1], t, n);
		i[a] = r;
	}
	return i;
}
function Z(e) {
	return function(t, n, r) {
		let i = t.length - 1, a = Array(i);
		for (let n = 0; n < i; ++n) {
			let i = gf(t[n + 1], e, r);
			a[n] = i;
		}
		return a;
	};
}
function Ef() {
	return function(e, t, n) {
		let r = e[0], i = e.length - 1, a = Array(i), o = rf;
		for (let t = 0; t < i; ++t) {
			let r = gf(e[t + 1], o, n);
			o &= r.type;
		}
		if (o === 0) throw Error(`no common type was found among the arguments of ${r}`);
		for (let t = 0; t < i; ++t) {
			let r = gf(e[t + 1], o, n);
			a[t] = r;
		}
		return a;
	};
}
function Df(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 0) throw Error(`expected an odd number of arguments for ${r}, got ${i} instead`);
}
function Of(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 1) throw Error(`expected an even number of arguments for operation ${r}, got ${i} instead`);
}
function kf(e, t, n) {
	let r = e.length - 1, i = gf(e[e.length - 1], t, n), a = $d | J | Qd, o = Array(r - 2);
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = gf(e[t + 2], a, n);
			a &= r.type;
		} catch (e) {
			let n = ff(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		if (a === 0) throw Error("no common type was found among the arguments of match expression");
	}
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = gf(e[t + 2], a, n);
			o[t] = r;
		} catch (e) {
			let n = ff(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		try {
			let r = gf(e[t + 3], i.type, n);
			o[t + 1] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 2} of match expression: ${ff(e)}`);
		}
	}
	return [
		gf(e[1], a, n),
		...o,
		i
	];
}
function Af(e, t, n) {
	if (!lf(t, ef)) throw Error(`the ${e[0]} operator can only return a color, got ${cf(t)}`);
}
function jf(e, t, n) {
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
	let a = new pf(J, i), o;
	try {
		o = gf(e[2], J, n);
	} catch (e) {
		throw Error(`failed to parse argument 1 in interpolate expression: ${ff(e)}`);
	}
	let s = Array(e.length - 3);
	for (let r = 0; r < s.length; r += 2) {
		try {
			let t = gf(e[r + 3], J, n);
			s[r] = t;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 2} for interpolate expression: ${ff(e)}`);
		}
		try {
			let i = gf(e[r + 4], t, n);
			s[r + 1] = i;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 3} for interpolate expression: ${ff(e)}`);
		}
	}
	return [
		a,
		o,
		...s
	];
}
function Mf(e, t, n) {
	let r = gf(e[e.length - 1], t, n), i = Array(e.length - 1);
	for (let t = 0; t < i.length - 1; t += 2) {
		try {
			let r = gf(e[t + 1], Qd, n);
			i[t] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t} of case expression: ${ff(e)}`);
		}
		try {
			let a = gf(e[t + 2], r.type, n);
			i[t + 1] = a;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 1} of case expression: ${ff(e)}`);
		}
	}
	return i[i.length - 1] = r, i;
}
function Nf(e, t, n) {
	let r = e[2];
	if (!Array.isArray(r)) throw Error("the second argument for the \"in\" operator must be an array");
	let i;
	if (r[0] === "literal") {
		if (r = r[1], !Array.isArray(r)) throw Error("failed to parse \"in\" expression: the literal operator must be followed by an array");
	} else if (typeof r[0] == "string") throw Error("for the \"in\" operator, a string array should be wrapped in a \"literal\" operator to disambiguate from expressions");
	i = typeof r[0] == "string" ? $d : J;
	let a = Array(r.length);
	for (let e = 0; e < a.length; e++) try {
		let t = gf(r[e], i, n);
		a[e] = t;
	} catch (t) {
		throw Error(`failed to parse haystack item ${e} for "in" expression: ${ff(t)}`);
	}
	return [gf(e[1], i, n), ...a];
}
function Pf(e, t, n) {
	let r;
	try {
		r = gf(e[1], J, n);
	} catch (e) {
		throw Error(`failed to parse first argument in palette expression: ${ff(e)}`);
	}
	let i = e[2];
	if (!Array.isArray(i)) throw Error("the second argument of palette must be an array");
	let a = Array(i.length);
	for (let e = 0; e < a.length; e++) {
		let t;
		try {
			t = gf(i[e], ef, n);
		} catch (t) {
			throw Error(`failed to parse color at index ${e} in palette expression: ${ff(t)}`);
		}
		if (!(t instanceof pf)) throw Error(`the palette color at index ${e} must be a literal value`);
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
		return new mf(n, i, ...a);
	};
}
function Ff(e, t, n) {
	let r = e[0], i = _f[r];
	if (!i) throw Error(`unknown operator: ${r}`);
	return i(e, t, n);
}
function If(e) {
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
		case "GeometryCollection": return If(e.getGeometries()[0]);
		default: return "";
	}
}
// node_modules/ol/expr/cpu.js
function Lf() {
	return {
		variables: {},
		properties: {},
		resolution: NaN,
		featureId: null,
		geometryType: ""
	};
}
function Rf(e, t, n) {
	return zf(gf(e, t, n), n);
}
function zf(e, t) {
	if (e instanceof pf) {
		if (e.type === ef && typeof e.value == "string") {
			let t = Jd(e.value);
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
		case Y.Coalesce: return Hf(e, t);
		case Y.Get:
		case Y.Var:
		case Y.Has: return Uf(e, t);
		case Y.Id: return (e) => e.featureId ?? "";
		case Y.GeometryType: return (e) => e.geometryType;
		case Y.Concat: {
			let n = e.args.map((e) => zf(e, t));
			return (e) => "".concat(...n.map((t) => (t(e) ?? "").toString()));
		}
		case Y.Resolution: return (e) => e.resolution;
		case Y.Any:
		case Y.All:
		case Y.Between:
		case Y.In:
		case Y.Not: return Gf(e, t);
		case Y.Equal:
		case Y.NotEqual:
		case Y.LessThan:
		case Y.LessThanOrEqualTo:
		case Y.GreaterThan:
		case Y.GreaterThanOrEqualTo: return Wf(e, t);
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
		case Y.Sqrt: return Kf(e, t);
		case Y.Case: return qf(e, t);
		case Y.Match: return Jf(e, t);
		case Y.Interpolate:
		case Y.InterpolateHcl: return Yf(e, t);
		case Y.ToString: return Xf(e, t);
		case Y.Array: return Bf(e, t);
		case Y.Color: return Vf(e, t);
		default: throw Error(`Unsupported operator ${n}`);
	}
}
function Bf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = zf(e.args[i], t);
	if (e.type === ef && (n === 3 || n === 4)) {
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
function Vf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = zf(e.args[i], t);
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
function Hf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = zf(e.args[n], t);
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
function Uf(e, t) {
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
function Wf(e, t) {
	let n = e.operator, r = zf(e.args[0], t), i = zf(e.args[1], t);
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
function Gf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = zf(e.args[n], t);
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
function Kf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = zf(e.args[n], t);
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
function qf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = zf(e.args[i], t);
	return (e) => {
		for (let t = 0; t < n - 1; t += 2) if (r[t](e)) return r[t + 1](e);
		return r[n - 1](e);
	};
}
function Jf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = zf(e.args[i], t);
	return (e) => {
		let t = r[0](e);
		for (let i = 1; i < n - 1; i += 2) if (t === r[i](e)) return r[i + 1](e);
		return r[n - 1](e);
	};
}
function Yf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = zf(e.args[i], t);
	let i = e.operator === Y.InterpolateHcl ? $f : Qf;
	return (e) => {
		let t = r[0](e), a = r[1](e), o, s;
		for (let c = 2; c < n; c += 2) {
			let n = r[c](e), l = r[c + 1](e), u = Array.isArray(l);
			if (u && (l = Vd(l)), n >= a) return c === 2 ? l : u ? i(t, a, o, s, n, l) : Zf(t, a, o, s, n, l);
			o = n, s = l;
		}
		return s;
	};
}
function Xf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = zf(e.args[n], t);
	switch (n) {
		case Y.ToString: return (t) => {
			let n = i[0](t);
			return e.args[0].type === ef ? Xd(n) : n.toString();
		};
		default: throw Error(`Unsupported convert operator ${n}`);
	}
}
function Zf(e, t, n, r, i, a) {
	let o = i - n;
	if (o === 0) return r;
	let s = t - n;
	return r + (e === 1 ? s / o : (e ** +s - 1) / (e ** +o - 1)) * (a - r);
}
function Qf(e, t, n, r, i, a) {
	return i - n === 0 ? r : [
		Zf(e, t, n, r[0], i, a[0]),
		Zf(e, t, n, r[1], i, a[1]),
		Zf(e, t, n, r[2], i, a[2]),
		Zf(e, t, n, r[3], i, a[3])
	];
}
function $f(e, t, n, r, i, a) {
	if (i - n === 0) return r;
	let o = Kd(r), s = Kd(a), c = s[2] - o[2];
	return c > 180 ? c -= 360 : c < -180 && (c += 360), qd([
		Zf(e, t, n, o[0], i, s[0]),
		Zf(e, t, n, o[1], i, s[1]),
		o[2] + Zf(e, t, n, 0, i, c),
		Zf(e, t, n, r[3], i, a[3])
	]);
}
// node_modules/ol/ImageState.js
var $ = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
}, ep = class {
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
		let n = tp(e, t);
		return n in this.cache_ ? this.cache_[n] : null;
	}
	getPattern(e, t) {
		let n = tp(e, t);
		return n in this.patternCache_ ? this.patternCache_[n] : null;
	}
	set(e, t, n, r) {
		let i = tp(e, t), a = i in this.cache_;
		if (n && (this.cache_[i] = n), r && n) {
			if (n.getImageState() === $.IDLE && n.load(), n.getImageState() === $.LOADING) n.ready().then(() => {
				let e = gn().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			});
			else {
				let e = gn().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			}
		}
		a || ++this.cacheSize_;
	}
	setSize(e) {
		this.maxCacheSize_ = e, this.expire();
	}
};
function tp(e, t) {
	let n = t ? Yd(t) : "null";
	return e + ":" + n;
}
var np = new ep(), rp = null, ip = class extends sn {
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
			rp ||= Mn(1, 1, void 0, { willReadFrequently: !0 }), rp.drawImage(e, 0, 0);
			try {
				rp.getImageData(0, 0, 1, 1), this.tainted_ = !1;
			} catch {
				rp = null, this.tainted_ = !0;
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
				let t = e[0], n = e[1], r = Mn(t, n);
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
			this.image_ instanceof HTMLImageElement && Rn(this.image_, this.src_).then((e) => {
				this.image_ = e, this.handleImageLoad_();
			}).catch(this.handleImageError_.bind(this));
		}
	}
	replaceColor_(e) {
		if (!this.color_ || this.canvas_[e] || this.imageState_ !== $.LOADED) return;
		let t = this.image_;
		if (!t) return;
		let n = Mn(Math.ceil(t.width * e), Math.ceil(t.height * e)), r = n.canvas;
		n.scale(e, e), n.drawImage(t, 0, 0), n.globalCompositeOperation = "multiply", n.fillStyle = Ld(this.color_), n.fillRect(0, 0, r.width / e, r.height / e), n.globalCompositeOperation = "destination-in", n.drawImage(t, 0, 0), this.canvas_[e] = r;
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
function ap(e, t, n, r, i, a) {
	let o = t === void 0 ? void 0 : np.get(t, i);
	return o || (o = new ip(e, e && "src" in e ? e.src || void 0 : t, n, r, i), t !== void 0 && np.set(t, i, o, a)), a && o && t !== void 0 && !np.getPattern(t, i) && np.set(t, i, o, a), o;
}
// node_modules/ol/colorlike.js
function op(e) {
	return e ? Array.isArray(e) ? Xd(e) : typeof e == "object" && "src" in e ? sp(e) : e : null;
}
function sp(e) {
	if (!e.offset || !e.size) return np.getPattern(e.src, e.color ?? null);
	let t = e.src + ":" + e.offset, n = np.getPattern(t, e.color ?? null);
	if (n) return n;
	let r = np.get(e.src, null);
	if (!r || r.getImageState() !== $.LOADED) return null;
	let i = Mn(e.size[0], e.size[1]);
	return i.drawImage(r.getImage(1), e.offset[0], e.offset[1], e.size[0], e.size[1], 0, 0, e.size[0], e.size[1]), ap(i.canvas, t, {}, $.LOADED, e.color ?? null, !0), np.getPattern(t, e.color ?? null);
}
// node_modules/ol/render/canvas.js
var cp = "10px sans-serif", lp = "#000", up = "round", dp = [], fp = "round", pp = "#000", mp = "center", hp = "middle", gp = [
	0,
	0,
	0,
	0
], _p = new Rt(), vp = null, yp, bp = {}, xp = /* @__PURE__ */ new Set([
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
function Sp(e, t, n) {
	return `${e} ${t} 16px "${n}"`;
}
var Cp = (function() {
	let e, t;
	async function n(e) {
		await t.ready;
		let n = pu(e);
		if (!n) return !1;
		let r = n.families[0].toLowerCase(), i = n.weight, a = [];
		return t.forEach((e) => {
			let t = e.family.replace(/^['"]|['"]$/g, "").toLowerCase(), o = fu[e.weight] || e.weight;
			t === r && e.style === n.style && o == i && a.push(e);
		}), a.length !== 0 && (await Promise.all(a.map((e) => e.load().then(() => !0, () => !1)))).some((e) => e);
	}
	async function r() {
		await t.ready;
		let i = !0, a = _p.getProperties(), o = Object.keys(a).filter((e) => a[e] < 100);
		for (let e = o.length - 1; e >= 0; --e) {
			let t = o[e], r = a[t];
			r < 100 && (await n(t) ? (un(bp), _p.set(t, 100)) : (r += 10, _p.set(t, r, !0), r < 100 && (i = !1)));
		}
		e = void 0, i || (e = setTimeout(r, 100));
	}
	return async function(n) {
		t ||= an ? self.fonts : document.fonts;
		let i = pu(n);
		if (!i) return;
		let a = i.families, o = !1;
		for (let e of a) {
			if (xp.has(e)) continue;
			let t = Sp(i.style, i.weight, e);
			_p.get(t) === void 0 && (_p.set(t, 0, !0), o = !0);
		}
		o && (clearTimeout(e), e = setTimeout(r, 100));
	};
})(), wp = (function() {
	let e;
	return function(t) {
		let n = bp[t];
		if (n == null) {
			if (an) {
				let e = pu(t), r = Tp(t, "Žg");
				n = (!e || isNaN(Number(e.lineHeight)) ? 1.2 : Number(e.lineHeight)) * (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent);
			} else e || (e = document.createElement("div"), e.innerHTML = "M", e.style.minHeight = "0", e.style.maxHeight = "none", e.style.height = "auto", e.style.padding = "0", e.style.border = "none", e.style.position = "absolute", e.style.display = "block", e.style.left = "-99999px"), e.style.font = t, document.body.appendChild(e), n = e.offsetHeight, document.body.removeChild(e);
			bp[t] = n;
		}
		return n;
	};
})();
function Tp(e, t) {
	return vp ||= Mn(1, 1), e != yp && (vp.font = e, yp = vp.font), vp.measureText(t);
}
function Ep(e, t) {
	return Tp(e, t).width;
}
function Dp(e, t, n) {
	if (t in n) return n[t];
	let r = t.split("\n").reduce((t, n) => Math.max(t, Ep(e, n)), 0);
	return n[t] = r, r;
}
function Op(e, t) {
	let n = [], r = [], i = [], a = 0, o = 0, s = 0, c = 0;
	for (let l = 0, u = t.length; l <= u; l += 2) {
		let d = t[l];
		if (d === "\n" || l === u) {
			a = Math.max(a, o), i.push(o), o = 0, s += c, c = 0;
			continue;
		}
		let f = t[l + 1] || e.font, p = Ep(f, d);
		n.push(p), o += p;
		let m = wp(f);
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
function kp(e, t, n, r, i, a, o, s, c, l, u) {
	e.save(), n !== 1 && (e.globalAlpha === void 0 ? e.globalAlpha = function(e) {
		return e.globalAlpha *= n;
	} : e.globalAlpha *= n), t && e.transform.apply(e, t), r.contextInstructions ? (e.translate(c, l), e.scale(u[0], u[1]), Ap(r, e)) : u[0] < 0 || u[1] < 0 ? (e.translate(c, l), e.scale(u[0], u[1]), e.drawImage(r, i, a, o, s, 0, 0, o, s)) : e.drawImage(r, i, a, o, s, c, l, o * u[0], s * u[1]), e.restore();
}
function Ap(e, t) {
	let n = t, r = e.contextInstructions;
	for (let e = 0, t = r.length; e < t; e += 2) if (Array.isArray(r[e + 1])) n[r[e]].apply(n, r[e + 1]);
	else {
		let t = r[e];
		n[t] = r[e + 1];
	}
}
// node_modules/ol/style/Image.js
var jp = class e {
	constructor(e) {
		this.opacity_ = e.opacity, this.rotateWithView_ = e.rotateWithView, this.rotation_ = e.rotation, this.scale_ = e.scale, this.scaleArray_ = mn(e.scale), this.displacement_ = e.displacement, this.declutterMode_ = e.declutterMode;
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
		this.scale_ = e, this.scaleArray_ = mn(e);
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
}, Mp = class e extends jp {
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
		let t = this.fill_?.getKey(), n = `${e},${this.angle_},${this.radius},${this.radius2_},${this.points_},${t}` + Object.values(this.renderOptions_).join(","), r = np.get(n, null)?.getImage(1);
		if (!r) {
			let t = this.renderOptions_, i = Math.ceil(t.size * e), a = Mn(i, i);
			this.draw_(t, a, e), r = a.canvas;
			let o = new ip(r, void 0, {}, $.LOADED, null);
			np.set(n, null, o), createImageBitmap(r).then((e) => {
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
		let e = up, t = fp, n = 0, r = null, i = 0, a, o = 0;
		this.stroke_ && (a = op(this.stroke_.getColor() ?? "#000"), o = this.stroke_.getWidth() ?? 1, r = this.stroke_.getLineDash(), i = this.stroke_.getLineDashOffset() ?? 0, t = this.stroke_.getLineJoin() ?? "round", e = this.stroke_.getLineCap() ?? "round", n = this.stroke_.getMiterLimit() ?? 10);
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
			e === null && (e = lp), t.fillStyle = op(e), t.fill();
		}
		e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineCap = e.lineCap, t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	createHitDetectionCanvas_(e) {
		let t;
		if (this.fill_) {
			let n = this.fill_.getColor(), r = 0;
			typeof n == "string" && (n = Yd(n)), n === null ? r = 1 : Array.isArray(n) && (r = n.length === 4 ? n[3] : 1), r === 0 && (t = Mn(e.size, e.size), this.drawHitDetectionCanvas_(e, t));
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
		t.translate(e.size / 2, e.size / 2), this.createPath_(t), t.fillStyle = lp, t.fill(), e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	ready() {
		return this.fill_ ? this.fill_.ready() : Promise.resolve();
	}
}, Np = class e extends Mp {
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
}, Pp = class e {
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
			let t = ap(null, e.src, { crossOrigin: "anonymous" }, void 0, e.offset ? null : e.color ? e.color : null, !(e.offset && e.size));
			t.ready().then(() => {
				this.patternImage_ = null;
			}), t.getImageState() === $.IDLE && t.load(), t.getImageState() === $.LOADING && (this.patternImage_ = t);
		}
		this.color_ = e;
	}
	getKey() {
		let e = this.getColor();
		return e ? e instanceof CanvasPattern || e instanceof CanvasGradient ? $n(e) : typeof e == "object" && "src" in e ? e.src + ":" + e.offset : Yd(e).toString() : "";
	}
	loading() {
		return !!this.patternImage_;
	}
	ready() {
		return this.patternImage_ ? this.patternImage_.ready() : Promise.resolve();
	}
};
// node_modules/ol/style/Icon.js
function Fp(e, t, n, r) {
	return n !== void 0 && r !== void 0 ? [n / e, r / t] : n === void 0 ? r === void 0 ? 1 : r / t : n / e;
}
var Ip = class e extends jp {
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
		bn(!(o !== void 0 && a), "`image` and `src` cannot be provided at the same time"), (o === void 0 || o.length === 0) && a && (o = a.src || $n(a)), bn(o !== void 0 && o.length > 0, "A defined and non-empty `src` or `image` must be provided"), bn(e.width === void 0 && e.height === void 0 || e.scale === void 0, "`width` or `height` cannot be provided together with `scale`");
		let s;
		if (e.src === void 0 ? a !== void 0 && (s = "complete" in a ? a.complete ? a.src ? $.LOADED : $.IDLE : $.LOADING : $.LOADED) : s = $.IDLE, this.color_ = e.color === void 0 ? null : Yd(e.color), this.iconImage_ = ap(a, o, {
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
						n && this.setScale(Fp(n[0], n[1], e.width, e.height));
					};
					this.listenImageChange(t);
					return;
				}
			}
			t !== void 0 && this.setScale(Fp(t, n, e.width, e.height));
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
		let t = e ? Yd(e) : null;
		if (this.color_ === t || this.color_ && t && this.color_.length === t.length && this.color_.every((e, n) => e === t[n])) return;
		this.color_ = t;
		let n = this.getSrc(), r = n === void 0 ? this.getHitDetectionImage() : null, i = n === void 0 ? this.iconImage_.getImageState() : $.IDLE;
		this.iconImage_ = ap(r, n, {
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
		this.iconImage_ = ap(null, e, {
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
}, Lp = class e {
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
}, Rp = class e {
	constructor(e) {
		e ||= {}, this.geometry_ = null, this.geometryFunction_ = Hp, e.geometry !== void 0 && this.setGeometry(e.geometry), this.fill_ = e.fill === void 0 ? null : e.fill, this.image_ = e.image === void 0 ? null : e.image, this.renderer_ = e.renderer === void 0 ? null : e.renderer, this.hitDetectionRenderer_ = e.hitDetectionRenderer === void 0 ? null : e.hitDetectionRenderer, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.text_ = e.text === void 0 ? null : e.text, this.zIndex_ = e.zIndex;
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
		}) : this.geometryFunction_ = Hp, this.geometry_ = e;
	}
	setZIndex(e) {
		this.zIndex_ = e;
	}
};
function zp(e) {
	let t;
	if (typeof e == "function") t = e;
	else {
		let n;
		Array.isArray(e) ? n = e : (bn(typeof e.getZIndex == "function", "Expected an `Style` or an array of `Style`"), n = [e]), t = function() {
			return n;
		};
	}
	return t;
}
var Bp = null;
function Vp(e, t) {
	if (!Bp) {
		let e = new Pp({ color: "rgba(255,255,255,0.4)" }), t = new Lp({
			color: "#3399CC",
			width: 1.25
		});
		Bp = [new Rp({
			image: new Np({
				fill: e,
				stroke: t,
				radius: 5
			}),
			fill: e,
			stroke: t
		})];
	}
	return Bp;
}
function Hp(e) {
	return e.getGeometry();
}
// node_modules/ol/style/Text.js
var Up = "#333", Wp = class e {
	constructor(e) {
		e ||= {}, this.font_ = e.font, this.rotation_ = e.rotation, this.rotateWithView_ = e.rotateWithView, this.keepUpright_ = e.keepUpright, this.scale_ = e.scale, this.scaleArray_ = mn(e.scale === void 0 ? 1 : e.scale), this.text_ = e.text, this.textAlign_ = e.textAlign, this.justify_ = e.justify, this.repeat_ = e.repeat, this.textBaseline_ = e.textBaseline, this.fill_ = e.fill === void 0 ? new Pp({ color: Up }) : e.fill, this.maxAngle_ = e.maxAngle === void 0 ? Math.PI / 4 : e.maxAngle, this.placement_ = e.placement === void 0 ? "point" : e.placement, this.overflow_ = !!e.overflow, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.offsetX_ = e.offsetX === void 0 ? 0 : e.offsetX, this.offsetY_ = e.offsetY === void 0 ? 0 : e.offsetY, this.backgroundFill_ = e.backgroundFill ? e.backgroundFill : null, this.backgroundStroke_ = e.backgroundStroke ? e.backgroundStroke : null, this.padding_ = e.padding === void 0 ? null : e.padding, this.declutterMode_ = e.declutterMode;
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
			fill: this.getFill() instanceof Pp ? this.getFill().clone() : this.getFill(),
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
		this.scale_ = e, this.scaleArray_ = mn(e === void 0 ? 1 : e);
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
function Gp(e) {
	return !0;
}
function Kp(e, t) {
	t ??= hf();
	let n = Yp(e, t), r = Lf();
	return function(e, i) {
		if (r.properties = e.getPropertiesInternal() ?? {}, r.resolution = i, t.featureId) {
			let t = e.getId();
			t === void 0 ? r.featureId = null : r.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (r.geometryType = If(t));
		}
		return n(r);
	};
}
function qp(e, t) {
	t ??= hf();
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = Xp(e[i], t);
	let i = Lf(), a = Array(n);
	return function(e, o) {
		if (i.properties = e.getPropertiesInternal() ?? {}, i.resolution = o, t.featureId) {
			let t = e.getId();
			t === void 0 ? i.featureId = null : i.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (i.geometryType = If(t));
		}
		let s = 0;
		for (let e = 0; e < n; ++e) {
			let t = r[e](i);
			t && (a[s] = t, s += 1);
		}
		return a.length = s, a;
	};
}
function Jp(e, t) {
	if (t ??= hf(), !Array.isArray(e)) return qp([e], t);
	let n = e.length;
	if ("style" in e[0]) {
		let r = Array(n);
		for (let t = 0; t < n; ++t) {
			let n = e[t];
			if (!("style" in n)) throw Error("Expected a list of rules with a style property");
			r[t] = n;
		}
		return Kp(r, t);
	}
	return qp(e, t);
}
function Yp(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) {
		let n = e[i], a = "filter" in n && n.filter !== void 0 ? Rf(n.filter, Qd, t) : Gp, o;
		if (Array.isArray(n.style)) {
			let e = n.style.length;
			o = Array(e);
			for (let r = 0; r < e; ++r) o[r] = Xp(n.style[r], t);
		} else o = [Xp(n.style, t)];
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
function Xp(e, t) {
	let n = Zp(e, "", t), r = Qp(e, "", t), i = $p(e, t), a = em(e, t), o = am(e, "z-index", t);
	if (!n && !r && !i && !a && !Wt(e)) throw Error("No fill, stroke, point, or text symbolizer properties in style: " + JSON.stringify(e));
	let s = new Rp();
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
function Zp(e, t, n) {
	let r;
	if (t + "fill-pattern-src" in e) r = sm(e, t + "fill-", n);
	else {
		if (im(e, t + "fill-color") === "none") return (e) => null;
		r = lm(e, t + "fill-color", n);
	}
	if (!r) return null;
	let i = new Pp();
	return function(e) {
		let t = r(e);
		return t === Dd ? null : (i.setColor(t), i);
	};
}
function Qp(e, t, n) {
	let r = am(e, t + "stroke-width", n), i = lm(e, t + "stroke-color", n);
	if (!r && !i) return null;
	let a = om(e, t + "stroke-line-cap", n), o = om(e, t + "stroke-line-join", n), s = um(e, t + "stroke-line-dash", n), c = am(e, t + "stroke-line-dash-offset", n), l = am(e, t + "stroke-miter-limit", n), u = am(e, t + "stroke-offset", n), d = new Lp();
	return function(e) {
		if (i) {
			let t = i(e);
			if (t === Dd) return null;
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
function $p(e, t) {
	let n = "text-", r = om(e, "text-value", t);
	if (!r) return null;
	let i = Zp(e, n, t), a = Zp(e, "text-background-", t), o = Qp(e, n, t), s = Qp(e, "text-background-", t), c = om(e, "text-font", t), l = am(e, "text-max-angle", t), u = am(e, "text-offset-x", t), d = am(e, "text-offset-y", t), f = cm(e, "text-overflow", t), p = om(e, "text-placement", t), m = am(e, "text-repeat", t), h = pm(e, "text-scale", t), g = cm(e, "text-rotate-with-view", t), _ = am(e, "text-rotation", t), v = om(e, "text-align", t), y = om(e, "text-justify", t), b = om(e, "text-baseline", t), x = cm(e, "text-keep-upright", t), S = um(e, "text-padding", t), C = new Wp({ declutterMode: bm(e, "text-declutter-mode") });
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
function em(e, t) {
	return "icon-src" in e ? tm(e, t) : "shape-points" in e ? nm(e, t) : "circle-radius" in e ? rm(e, t) : null;
}
function tm(e, t) {
	let n = "icon-src", r = Sm(im(e, n), n), i = dm(e, "icon-anchor", t), a = pm(e, "icon-scale", t), o = am(e, "icon-opacity", t), s = dm(e, "icon-displacement", t), c = am(e, "icon-rotation", t), l = cm(e, "icon-rotate-with-view", t), u = _m(e, "icon-anchor-origin"), d = vm(e, "icon-anchor-x-units"), f = vm(e, "icon-anchor-y-units"), p = im(e, "icon-color"), m, h = null;
	p !== void 0 && (Array.isArray(p) && p.length > 0 && typeof p[0] == "string" ? h = lm(e, "icon-color", t) : m = wm(p, "icon-color"));
	let g = gm(e, "icon-cross-origin"), _ = ym(e, "icon-offset"), v = _m(e, "icon-offset-origin"), y = mm(e, "icon-width"), b = {
		src: r,
		anchorOrigin: u,
		anchorXUnits: d,
		anchorYUnits: f,
		crossOrigin: g,
		offset: _,
		offsetOrigin: v,
		height: mm(e, "icon-height"),
		width: y,
		size: hm(e, "icon-size"),
		declutterMode: bm(e, "icon-declutter-mode")
	}, x = null;
	return function(e) {
		if (x) h && x.setColor(h(e));
		else {
			let t = h ? h(e) : m;
			x = new Ip(t === void 0 ? Object.assign({}, b) : Object.assign({}, b, { color: t }));
		}
		return o && x.setOpacity(o(e)), s && x.setDisplacement(s(e)), c && x.setRotation(c(e)), l && x.setRotateWithView(l(e)), a && x.setScale(a(e)), i && x.setAnchor(i(e)), x;
	};
}
function nm(e, t) {
	let n = "shape-", r = "shape-points", i = "shape-radius", a = Cm(im(e, r), r);
	if (!(i in e)) throw Error(`Expected a number for ${i}`);
	let o = am(e, i, t), s = im(e, i), c = typeof s == "number" ? s : 5, l = "shape-radius2", u = am(e, l, t), d = im(e, l), f = typeof d == "number" ? d : void 0, p = Zp(e, n, t), m = Qp(e, n, t), h = pm(e, "shape-scale", t), g = dm(e, "shape-displacement", t), _ = am(e, "shape-rotation", t), v = cm(e, "shape-rotate-with-view", t), y = new Mp({
		points: a,
		radius: c,
		radius2: f,
		angle: mm(e, "shape-angle"),
		declutterMode: bm(e, "shape-declutter-mode")
	});
	return function(e) {
		return o && y.setRadius(o(e)), u && y.setRadius2(u(e)), p && y.setFill(p(e)), m && y.setStroke(m(e)), g && y.setDisplacement(g(e)), _ && y.setRotation(_(e)), v && y.setRotateWithView(v(e)), h && y.setScale(h(e)), y;
	};
}
function rm(e, t) {
	let n = "circle-", r = Zp(e, n, t), i = Qp(e, n, t), a = am(e, "circle-radius", t), o = pm(e, "circle-scale", t), s = dm(e, "circle-displacement", t), c = am(e, "circle-rotation", t), l = cm(e, "circle-rotate-with-view", t), u = new Np({
		radius: 5,
		declutterMode: bm(e, "circle-declutter-mode")
	});
	return function(e) {
		return a && u.setRadius(a(e)), r && u.setFill(r(e)), i && u.setStroke(i(e)), s && u.setDisplacement(s(e)), c && u.setRotation(c(e)), l && u.setRotateWithView(l(e)), o && u.setScale(o(e)), u;
	};
}
function im(e, t) {
	if (!(t in e)) return;
	let n = e[t];
	return n === void 0 ? void 0 : n;
}
function am(e, t, n) {
	let r = im(e, t);
	if (r === void 0) return;
	let i = Rf(r, J, n);
	return function(e) {
		return Cm(i(e), t);
	};
}
function om(e, t, n) {
	let r = im(e, t);
	if (r === void 0) return null;
	let i = Rf(r, $d, n);
	return function(e) {
		return Sm(i(e), t);
	};
}
function sm(e, t, n) {
	let r = om(e, t + "pattern-src", n), i = fm(e, t + "pattern-offset", n), a = fm(e, t + "pattern-size", n), o = lm(e, t + "color", n);
	return function(e) {
		return r ? {
			src: r(e),
			offset: i ? i(e) : null,
			size: a ? a(e) : null,
			color: o ? o(e) : null
		} : null;
	};
}
function cm(e, t, n) {
	let r = im(e, t);
	if (r === void 0) return null;
	let i = Rf(r, Qd, n);
	return function(e) {
		let n = i(e);
		if (typeof n != "boolean") throw Error(`Expected a boolean for ${t}`);
		return n;
	};
}
function lm(e, t, n) {
	let r = im(e, t);
	if (r === void 0) return null;
	let i = Rf(r, ef, n);
	return function(e) {
		return wm(i(e), t);
	};
}
function um(e, t, n) {
	let r = im(e, t);
	if (r === void 0) return null;
	if (Array.isArray(r) && (r.length === 0 || typeof r[0] != "string")) {
		let e = r.map((e, r) => {
			if (typeof e == "number") return () => e;
			let i = Rf(e, J, n);
			return function(e) {
				return Cm(i(e), `${t}[${r}]`);
			};
		});
		return function(t) {
			let n = Array(e.length);
			for (let r = 0; r < e.length; ++r) n[r] = e[r](t);
			return n;
		};
	}
	let i = Rf(r, tf, n);
	return function(e) {
		return xm(i(e), t);
	};
}
function dm(e, t, n) {
	let r = im(e, t);
	if (r === void 0) return null;
	let i = Rf(r, tf, n);
	return function(e) {
		let n = xm(i(e), t);
		if (n.length !== 2) throw Error(`Expected two numbers for ${t}`);
		return n;
	};
}
function fm(e, t, n) {
	let r = im(e, t);
	if (r === void 0) return null;
	let i = Rf(r, tf, n);
	return function(e) {
		return Tm(i(e), t);
	};
}
function pm(e, t, n) {
	let r = im(e, t);
	if (r === void 0) return null;
	let i = Rf(r, tf | J, n);
	return function(e) {
		return Em(i(e), t);
	};
}
function mm(e, t) {
	let n = im(e, t);
	if (n !== void 0) {
		if (typeof n != "number") throw Error(`Expected a number for ${t}`);
		return n;
	}
}
function hm(e, t) {
	let n = im(e, t);
	if (n !== void 0) {
		if (typeof n == "number") return mn(n);
		if (!Array.isArray(n) || n.length !== 2 || typeof n[0] != "number" || typeof n[1] != "number") throw Error(`Expected a number or size array for ${t}`);
		return n;
	}
}
function gm(e, t) {
	let n = im(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		return n;
	}
}
function _m(e, t) {
	let n = im(e, t);
	if (n !== void 0) {
		if (n !== "bottom-left" && n !== "bottom-right" && n !== "top-left" && n !== "top-right") throw Error(`Expected bottom-left, bottom-right, top-left, or top-right for ${t}`);
		return n;
	}
}
function vm(e, t) {
	let n = im(e, t);
	if (n !== void 0) {
		if (n !== "pixels" && n !== "fraction") throw Error(`Expected pixels or fraction for ${t}`);
		return n;
	}
}
function ym(e, t) {
	let n = im(e, t);
	if (n !== void 0) return xm(n, t);
}
function bm(e, t) {
	let n = im(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		if (n !== "declutter" && n !== "obstacle" && n !== "none") throw Error(`Expected declutter, obstacle, or none for ${t}`);
		return n;
	}
}
function xm(e, t) {
	if (!Array.isArray(e)) throw Error(`Expected an array for ${t}`);
	let n = e.length;
	for (let r = 0; r < n; ++r) if (typeof e[r] != "number") throw Error(`Expected an array of numbers for ${t}`);
	return e;
}
function Sm(e, t) {
	if (typeof e != "string") throw Error(`Expected a string for ${t}`);
	return e;
}
function Cm(e, t) {
	if (typeof e != "number") throw Error(`Expected a number for ${t}`);
	return e;
}
function wm(e, t) {
	if (typeof e == "string") return e;
	let n = xm(e, t), r = n.length;
	if (r < 3 || r > 4) throw Error(`Expected a color with 3 or 4 values for ${t}`);
	return n;
}
function Tm(e, t) {
	let n = xm(e, t);
	if (n.length !== 2) throw Error(`Expected an array of two numbers for ${t}`);
	return n;
}
function Em(e, t) {
	return typeof e == "number" ? e : Tm(e, t);
}
// node_modules/ol/layer/BaseVector.js
var Dm = { RENDER_ORDER: "renderOrder" }, Om = class extends sd {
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
		return this.get(Dm.RENDER_ORDER);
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
		e.declutter ||= {}, n in e.declutter || (e.declutter[n] = new fd(9));
		let r = this.getRenderer();
		r && r.renderDeclutter(e, t);
	}
	setRenderOrder(e) {
		this.set(Dm.RENDER_ORDER, e);
	}
	setStyle(e) {
		this.style_ = e === void 0 ? Vp : e ?? null;
		let t = km(e);
		this.styleFunction_ = e === null || t === null ? void 0 : zp(t), this.changed();
	}
	setDeclutter(e) {
		this.declutter_ = e ? String(e) : void 0, this.changed();
	}
};
function km(e) {
	if (e === void 0) return Vp;
	if (!e) return null;
	if (typeof e == "function" || e instanceof Rp) return e;
	if (Array.isArray(e) && e.length === 0) return [];
	if (Array.isArray(e) && e[0] instanceof Rp) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; ++r) {
			let t = e[r];
			if (!(t instanceof Rp)) throw Error("Expected a list of style instances");
			n[r] = t;
		}
		return n;
	}
	return Jp(e);
}
// node_modules/ol/render/Event.js
var Am = class extends Vt {
	constructor(e, t, n, r) {
		super(e), this.inversePixelTransform = t, this.frameState = n, this.context = r ?? void 0;
	}
}, jm = class extends It {
	constructor(e) {
		super(), this.map_ = e;
	}
	dispatchRenderEvent(e, t) {
		G();
	}
	calculateMatrices2D(e) {
		let t = e.viewState, n = e.coordinateToPixelTransform, r = e.pixelToCoordinateTransform;
		Wn(n, e.size[0] / 2, e.size[1] / 2, 1 / t.resolution, -1 / t.resolution, -t.rotation, -t.center[0], -t.center[1]), en(r, n);
	}
	forEachFeatureAtCoordinate(e, t, n, r, i, a, o, s) {
		let c, l = t.viewState;
		function u(e, t, n, r) {
			return i.call(a, t, e ? n : null, r);
		}
		let d = l.projection, f = Cn(e.slice(), d), p = [[0, 0]];
		if (d.canWrapX() && r) {
			let e = d.getExtent(), t = tr(e);
			p.push([-t, 0], [t, 0]);
		}
		let m = t.layerStatesArray, h = m.length, g = [], _ = [];
		for (let r = 0; r < p.length; r++) for (let i = h - 1; i >= 0; --i) {
			let a = m[i], d = a.layer;
			if (d.hasRenderer() && cd(a, l) && o.call(s, d)) {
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
		return this.forEachFeatureAtCoordinate(e, t, n, r, tn, this, i, a) !== void 0;
	}
	getMap() {
		return this.map_;
	}
	renderFrame(e) {
		G();
	}
	scheduleExpireIconCache(e) {
		np.canExpireCache() && e.postRenderFunctions.push(Mm);
	}
};
function Mm(e, t) {
	np.expire();
}
// node_modules/ol/renderer/Composite.js
var Nm = class extends jm {
	constructor(e) {
		super(e), this.fontChangeListenerKey_ = z(_p, Xt.PROPERTYCHANGE, e.redrawText, e), this.element_ = an ? U() : document.createElement("div");
		let t = this.element_.style;
		t.position = "absolute", t.width = "100%", t.height = "100%", t.zIndex = "0", this.element_.className = su + " ol-layers";
		let n = e.getViewport();
		n && n.insertBefore(this.element_, n.firstChild || null), this.children_ = [], this.renderedVisible_ = !0;
	}
	dispatchRenderEvent(e, t) {
		let n = this.getMap();
		if (n.hasListener(e)) {
			let r = new Am(e, void 0, t);
			n.dispatchEvent(r);
		}
	}
	disposeInternal() {
		B(this.fontChangeListenerKey_), this.element_.remove(), super.disposeInternal();
	}
	renderFrame(e) {
		if (!e) {
			this.renderedVisible_ &&= (this.element_.style.display = "none", !1);
			return;
		}
		this.calculateMatrices2D(e), this.dispatchRenderEvent(od.PRECOMPOSE, e);
		let t = e.layerStatesArray.sort((e, t) => e.zIndex - t.zIndex);
		t.some((e) => e.layer instanceof Om && e.layer.getDeclutter()) && (e.declutter = {});
		let n = e.viewState;
		this.children_.length = 0;
		let r = this.getMap().getTargetElement(), i;
		Dn(r) && (i = r.getContext("2d"), i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, r.width, r.height));
		let a = [], o = i ? r : null;
		for (let r = 0, i = t.length; r < i; ++r) {
			let i = t[r];
			e.layerIndex = r;
			let s = i.layer, c = s.getSourceState();
			if (!cd(i, n) || c != "ready" && c != "undefined") {
				s.unrender();
				continue;
			}
			let l = s.render(e, o);
			l && (l !== o && (this.children_.push(l), o = l), a.push(i));
		}
		if (this.declutter(e, a), kn(this.element_, this.children_), i) for (let e of this.children_) {
			let t = e.firstElementChild || e, n = e.style.backgroundColor;
			if (n && (!Dn(t) || t.width > 0) && (i.fillStyle = n, i.fillRect(0, 0, i.canvas.width, i.canvas.height)), !Dn(t) || t.width === 0) continue;
			i.save();
			let r = e.style.opacity || t.style.opacity;
			i.globalAlpha = r === "" ? 1 : Number(r);
			let a = t.style.transform;
			if (a) i.transform(...zt(a));
			else {
				let e = parseFloat(t.style.width) / t.width, n = parseFloat(t.style.height) / t.height;
				i.transform(e, 0, 0, n, 0, 0);
			}
			i.drawImage(t, 0, 0), i.restore();
		}
		this.dispatchRenderEvent(od.POSTCOMPOSE, e), this.renderedVisible_ ||= (this.element_.style.display = "", !0), this.scheduleExpireIconCache(e);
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
function Pm(e) {
	e instanceof sd ? e.setMapInternal(null) : e instanceof ad && e.getLayers().forEach(Pm);
}
function Fm(e, t) {
	if (e instanceof sd) e.setMapInternal(t);
	else if (e instanceof ad) {
		let n = e.getLayers().getArray();
		for (let e = 0, r = n.length; e < r; ++e) Fm(n[e], t);
	}
}
var Im = class extends Rt {
	constructor(e) {
		super(), e ||= {}, this.on, this.once, this.un;
		let t = Lm(e);
		this.renderComplete_ = !1, this.loaded_ = !0, this.boundHandleBrowserEvent_ = this.handleBrowserEvent.bind(this), this.ctrlKey_ = !1, this.boundHandleCtrlKey_ = this.handleCtrlKey_.bind(this), this.maxTilesLoading_ = e.maxTilesLoading === void 0 ? 16 : e.maxTilesLoading, this.pixelRatio_ = e.pixelRatio === void 0 ? Un : e.pixelRatio, this.postRenderTimeoutHandle_, this.animationDelayKey_, this.animationDelay_ = this.animationDelay_.bind(this), this.coordinateToPixelTransform_ = on(), this.pixelToCoordinateTransform_ = on(), this.frameIndex_ = 0, this.frameState_ = null, this.previousExtent_ = null, this.viewPropertyListenerKey_ = null, this.viewChangeListenerKey_ = null, this.layerGroupPropertyListenerKeys_ = null, this.viewport_, this.overlayContainer_, this.overlayContainerStopEvent_, an || (this.viewport_ = document.createElement("div"), this.viewport_.className = "ol-viewport" + ("ontouchstart" in window ? " ol-touch" : ""), this.viewport_.style.position = "relative", this.viewport_.style.overflow = "hidden", this.viewport_.style.width = "100%", this.viewport_.style.height = "100%", this.overlayContainer_ = document.createElement("div"), this.overlayContainer_.style.position = "absolute", this.overlayContainer_.style.zIndex = "0", this.overlayContainer_.style.width = "100%", this.overlayContainer_.style.height = "100%", this.overlayContainer_.style.pointerEvents = "none", this.overlayContainer_.className = "ol-overlaycontainer", this.viewport_.appendChild(this.overlayContainer_), this.overlayContainerStopEvent_ = document.createElement("div"), this.overlayContainerStopEvent_.style.position = "absolute", this.overlayContainerStopEvent_.style.zIndex = "0", this.overlayContainerStopEvent_.style.width = "100%", this.overlayContainerStopEvent_.style.height = "100%", this.overlayContainerStopEvent_.style.pointerEvents = "none", this.overlayContainerStopEvent_.className = "ol-overlaycontainer-stopevent", this.viewport_.appendChild(this.overlayContainerStopEvent_)), this.mapBrowserEventHandler_ = null, this.moveTolerance_ = e.moveTolerance, this.keyboardEventTarget_ = t.keyboardEventTarget, this.targetChangeHandlerKeys_ = null, this.targetElement_ = null, an || (this.resizeObserver_ = new ResizeObserver(() => this.updateSize())), this.controls = t.controls || (an ? new Pc() : vu()), this.interactions = t.interactions || (an ? new Pc() : ed({ onFocusOnly: !0 })), this.overlays_ = t.overlays, this.overlayIdIndex_ = {}, this.renderer_ = null, this.postRenderFunctions_ = [], this.tileQueue_ = new Uc(this.getTilePriority.bind(this), this.handleTileChange_.bind(this)), this.addChangeListener(Bc.LAYERGROUP, this.handleLayerGroupChanged_), this.addChangeListener(Bc.VIEW, this.handleViewChanged_), this.addChangeListener(Bc.SIZE, this.handleSizeChanged_), this.addChangeListener(Bc.TARGET, this.handleTargetChanged_), this.setProperties(t.values);
		let n = this;
		e.view && !(e.view instanceof Ql) && e.view.then(function(e) {
			n.setView(new Ql(e));
		}), this.controls.addEventListener(jc.ADD, ((e) => {
			e.element.setMap(this);
		})), this.controls.addEventListener(jc.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.interactions.addEventListener(jc.ADD, ((e) => {
			e.element.setMap(this);
		})), this.interactions.addEventListener(jc.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.overlays_.addEventListener(jc.ADD, ((e) => {
			this.addOverlayInternal_(e.element);
		})), this.overlays_.addEventListener(jc.REMOVE, ((e) => {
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
		Fm(e.layer, this);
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
		let i = n.hitTolerance === void 0 ? 0 : n.hitTolerance, a = n.layerFilter === void 0 ? tn : n.layerFilter, o = n.checkWrapped !== !1;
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
				n instanceof ad ? t(n.getLayers()) : e.push(n);
			});
		}
		return t(this.getLayers()), e;
	}
	hasFeatureAtPixel(e, t) {
		if (!this.frameState_ || !this.renderer_) return !1;
		let n = this.getCoordinateFromPixelInternal(e);
		t = t === void 0 ? {} : t;
		let r = t.layerFilter === void 0 ? tn : t.layerFilter, i = t.hitTolerance === void 0 ? 0 : t.hitTolerance, a = t.checkWrapped !== !1;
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
		return this.get(Bc.TARGET);
	}
	getTargetElement() {
		return this.targetElement_;
	}
	getCoordinateFromPixel(e, t) {
		let n = Gt(this.getCoordinateFromPixelInternal(e), this.getView().getProjection());
		if (t?.wrapX && n) {
			let e = ln() || this.getView().getProjection();
			Cn(n, e);
		}
		return n;
	}
	getCoordinateFromPixelInternal(e) {
		let t = this.frameState_;
		return t ? Lt(t.pixelToCoordinateTransform, e.slice()) : null;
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
		return this.get(Bc.LAYERGROUP);
	}
	setLayers(e) {
		let t = this.getLayerGroup();
		if (e instanceof Pc) {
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
		this.renderComplete_ = (this.hasListener(zc.LOADSTART) || this.hasListener(zc.LOADEND) || this.hasListener(od.RENDERCOMPLETE)) && !this.tileQueue_.getTilesLoading() && !this.tileQueue_.getCount() && !this.getLoadingOrNotReady();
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
		let n = this.getView().getProjection(), r = Ht(e, n);
		return t?.wrapX && this.frameState_ && (r = hn(r.slice(), n, this.frameState_.viewState.center[0])), this.getPixelFromCoordinateInternal(r);
	}
	getPixelFromCoordinateInternal(e) {
		let t = this.frameState_;
		return t ? Lt(t.coordinateToPixelTransform, e.slice(0, 2)) : null;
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
		return this.get(Bc.SIZE);
	}
	getView() {
		return this.get(Bc.VIEW);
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
		return Wc(this.frameState_, e, t, n, r);
	}
	handleBrowserEvent(e, t) {
		t ||= e.type;
		let n = new Ic(t, this, e);
		this.handleMapBrowserEvent(n);
	}
	handleCtrlKey_(e) {
		let t = e;
		this.ctrlKey_ = t.key === "Control" ? t.type === V.KEYDOWN : t.ctrlKey;
	}
	handleMapBrowserEvent(e) {
		if (e.originalEvent.ctrlKey === !1 && (this.ctrlKey_ = !1), e.ctrlKey = this.ctrlKey_, !this.frameState_) return;
		let t = e.originalEvent, n = t.type;
		if (n === Lc.POINTERDOWN || n === V.WHEEL || n === V.KEYDOWN) {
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
			if (i && (i[Gc.ANIMATING] || i[Gc.INTERACTING])) {
				let t = Date.now() - e.time > 8;
				n = t ? 0 : 8, r = t ? 0 : 2;
			}
			if (t.getTilesLoading() < n) {
				let e = t.getCount();
				t.reprioritize(), t.getCount() < e && this.updateRenderComplete_(), t.loadMoreTiles(n, r);
			}
		}
		e && this.renderer_ && !e.animate && (this.renderComplete_ ? (this.hasListener(od.RENDERCOMPLETE) && this.renderer_.dispatchRenderEvent(od.RENDERCOMPLETE, e), this.loaded_ === !1 && (this.loaded_ = !0, this.dispatchEvent(new Fc(zc.LOADEND, this, e)))) : this.loaded_ === !0 && (this.loaded_ = !1, this.dispatchEvent(new Fc(zc.LOADSTART, this, e))));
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
			for (let t = 0, n = e.length; t < n; ++t) B(e[t]);
			this.targetChangeHandlerKeys_ = null;
			let t = this.getOwnerDocument();
			t.removeEventListener(V.KEYDOWN, this.boundHandleCtrlKey_, !0), t.removeEventListener(V.KEYUP, this.boundHandleCtrlKey_, !0), this.ctrlKey_ = !1, this.viewport_.removeEventListener(V.CONTEXTMENU, this.boundHandleBrowserEvent_), this.viewport_.removeEventListener(V.WHEEL, this.boundHandleBrowserEvent_), this.mapBrowserEventHandler_.dispose(), this.mapBrowserEventHandler_ = null, this.viewport_.remove();
		}
		if (this.targetElement_ && !Dn(this.targetElement_)) {
			this.resizeObserver_?.unobserve(this.targetElement_);
			let e = this.targetElement_.getRootNode();
			e instanceof ShadowRoot && this.resizeObserver_.unobserve(e.host), this.setSize(void 0);
		}
		let e = this.getTarget(), t = typeof e == "string" ? document.getElementById(e) : e;
		if (this.targetElement_ = t, !t) this.renderer_ &&= (clearTimeout(this.postRenderTimeoutHandle_), this.postRenderTimeoutHandle_ = void 0, this.postRenderFunctions_.length = 0, this.renderer_.dispose(), null), this.animationDelayKey_ &&= (cancelAnimationFrame(this.animationDelayKey_), void 0);
		else {
			if (Dn(t) || t.appendChild(this.viewport_), this.renderer_ ||= new Nm(this), !Dn(t)) {
				this.mapBrowserEventHandler_ = new Rc(this, this.moveTolerance_);
				for (let e in K) this.mapBrowserEventHandler_.addEventListener(K[e], this.handleMapBrowserEvent.bind(this));
				this.viewport_.addEventListener(V.CONTEXTMENU, this.boundHandleBrowserEvent_, !1), this.viewport_.addEventListener(V.WHEEL, this.boundHandleBrowserEvent_, H ? { passive: !1 } : !1);
				let e = this.getOwnerDocument();
				e.addEventListener(V.KEYDOWN, this.boundHandleCtrlKey_, !0), e.addEventListener(V.KEYUP, this.boundHandleCtrlKey_, !0);
				let n;
				if (this.keyboardEventTarget_) n = this.keyboardEventTarget_;
				else {
					let e = t.getRootNode();
					n = e instanceof ShadowRoot ? e.host : t;
				}
				if (this.targetChangeHandlerKeys_ = [z(n, V.KEYDOWN, this.handleBrowserEvent, this), z(n, V.KEYPRESS, this.handleBrowserEvent, this)], !Dn(t)) {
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
		this.viewPropertyListenerKey_ &&= (B(this.viewPropertyListenerKey_), null), this.viewChangeListenerKey_ &&= (B(this.viewChangeListenerKey_), null);
		let e = this.getView();
		e && (this.updateViewportSize_(this.getSize()), this.viewPropertyListenerKey_ = z(e, Xt.PROPERTYCHANGE, this.handleViewPropertyChanged_, this), this.viewChangeListenerKey_ = z(e, V.CHANGE, this.handleViewPropertyChanged_, this), e.resolveConstraints(0)), this.render();
	}
	handleLayerGroupChanged_() {
		this.layerGroupPropertyListenerKeys_ &&= (this.layerGroupPropertyListenerKeys_.forEach(B), null);
		let e = this.getLayerGroup();
		e && (this.handleLayerAdd_(new rd("addlayer", e)), this.layerGroupPropertyListenerKeys_ = [
			z(e, Xt.PROPERTYCHANGE, this.render, this),
			z(e, V.CHANGE, this.render, this),
			z(e, "addlayer", this.handleLayerAdd_, this),
			z(e, "removelayer", this.handleLayerRemove_, this)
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
		Pm(e.layer);
	}
	removeOverlay(e) {
		return this.getOverlays().remove(e);
	}
	renderFrame_(e) {
		let t = this.getSize(), n = this.getView(), r = this.frameState_, i = null;
		if (t !== void 0 && In(t) && n && n.isDef()) {
			let r = n.getHints(this.frameState_ ? this.frameState_.viewHints : void 0), a = n.getState();
			if (i = {
				animate: !1,
				coordinateToPixelTransform: this.coordinateToPixelTransform_,
				declutter: null,
				extent: Zn(a.center, a.resolution, a.rotation, t),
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
				mapId: $n(this),
				renderTargets: {}
			}, a.nextCenter && a.nextResolution) {
				let e = isNaN(a.nextRotation) ? a.rotation : a.nextRotation;
				i.nextExtent = Zn(a.nextCenter, a.nextResolution, e, t);
			}
		}
		this.frameState_ = i, this.renderer_.renderFrame(i), i && (i.animate && this.render(), Array.prototype.push.apply(this.postRenderFunctions_, i.postRenderFunctions), r && (this.previousExtent_ && (Qn(this.previousExtent_) || sr(i.extent, this.previousExtent_)) || (this.dispatchEvent(new Fc(zc.MOVESTART, this, r)), this.previousExtent_ = or(this.previousExtent_))), this.previousExtent_ && !i.viewHints[Gc.ANIMATING] && !i.viewHints[Gc.INTERACTING] && !sr(i.extent, this.previousExtent_) && (this.dispatchEvent(new Fc(zc.MOVEEND, this, i)), cr(i.extent, this.previousExtent_))), this.dispatchEvent(new Fc(zc.POSTRENDER, this, i)), this.updateRenderComplete_(), this.postRenderTimeoutHandle_ ||= setTimeout(() => {
			this.postRenderTimeoutHandle_ = void 0, this.handlePostRender();
		}, 0);
	}
	setLayerGroup(e) {
		let t = this.getLayerGroup();
		t && this.handleLayerRemove_(new rd("removelayer", t)), this.set(Bc.LAYERGROUP, e);
	}
	setSize(e) {
		this.set(Bc.SIZE, e);
	}
	setTarget(e) {
		this.set(Bc.TARGET, e);
	}
	setView(e) {
		if (!e || e instanceof Ql) {
			this.set(Bc.VIEW, e);
			return;
		}
		this.set(Bc.VIEW, new Ql());
		let t = this;
		e.then(function(e) {
			t.setView(new Ql(e));
		});
	}
	updateSize() {
		let e = this.getTargetElement(), t;
		if (e) {
			let n, r;
			if (Dn(e)) {
				let t = e.getContext("2d").getTransform();
				n = e.width / t.a, r = e.height / t.d;
			} else {
				let t = getComputedStyle(e);
				n = e.offsetWidth - parseFloat(t.borderLeftWidth) - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight) - parseFloat(t.borderRightWidth), r = e.offsetHeight - parseFloat(t.borderTopWidth) - parseFloat(t.paddingTop) - parseFloat(t.paddingBottom) - parseFloat(t.borderBottomWidth);
			}
			!isNaN(n) && !isNaN(r) && (t = [Math.max(0, n), Math.max(0, r)], !In(t) && (e.offsetWidth || e.offsetHeight || e.getClientRects().length) && Jt("No map visible because the map container's width or height are 0."));
		}
		let n = this.getSize();
		!t || n && Ut(t, n) || (this.updateViewportSize_(t), this.setSize(t));
	}
	updateViewportSize_(e) {
		let t = this.getView();
		t && t.setViewportSize(e);
	}
};
function Lm(e) {
	let t = null;
	e.keyboardEventTarget !== void 0 && (t = typeof e.keyboardEventTarget == "string" ? document.getElementById(e.keyboardEventTarget) : e.keyboardEventTarget);
	let n = {}, r = e.layers && typeof e.layers.getLayers == "function" ? e.layers : new ad({ layers: e.layers });
	n[Bc.LAYERGROUP] = r, n[Bc.TARGET] = e.target, n[Bc.VIEW] = e.view instanceof Ql ? e.view : new Ql();
	let i;
	e.controls !== void 0 && (Array.isArray(e.controls) ? i = new Pc(e.controls.slice()) : (bn(typeof e.controls.getArray == "function", "Expected `controls` to be an array or an `ol/Collection.js`"), i = e.controls));
	let a;
	e.interactions !== void 0 && (Array.isArray(e.interactions) ? a = new Pc(e.interactions.slice()) : (bn(typeof e.interactions.getArray == "function", "Expected `interactions` to be an array or an `ol/Collection.js`"), a = e.interactions));
	let o;
	return e.overlays === void 0 ? o = new Pc() : Array.isArray(e.overlays) ? o = new Pc(e.overlays.slice()) : (bn(typeof e.overlays.getArray == "function", "Expected `overlays` to be an array or an `ol/Collection.js`"), o = e.overlays), {
		controls: i,
		interactions: a,
		keyboardEventTarget: t,
		overlays: o,
		values: n
	};
}
// node_modules/ol/Overlay.js
var Rm = {
	ELEMENT: "element",
	MAP: "map",
	OFFSET: "offset",
	POSITION: "position",
	POSITIONING: "positioning"
}, zm = class extends Rt {
	constructor(e) {
		super(), this.on, this.once, this.un, this.options = e, this.id = e.id, this.insertFirst = e.insertFirst === void 0 || e.insertFirst, this.stopEvent = e.stopEvent === void 0 || e.stopEvent, this.element = document.createElement("div"), this.element.className = e.className === void 0 ? "ol-overlay-container " + ou : e.className, this.element.style.position = "absolute", this.element.style.pointerEvents = "auto", this.autoPan = e.autoPan === !0 ? {} : e.autoPan || void 0, this.rendered = {
			transform_: "",
			visible: !0
		}, this.mapPostrenderListenerKey = null, this.addChangeListener(Rm.ELEMENT, this.handleElementChanged), this.addChangeListener(Rm.MAP, this.handleMapChanged), this.addChangeListener(Rm.OFFSET, this.handleOffsetChanged), this.addChangeListener(Rm.POSITION, this.handlePositionChanged), this.addChangeListener(Rm.POSITIONING, this.handlePositioningChanged), e.element !== void 0 && this.setElement(e.element), this.setOffset(e.offset === void 0 ? [0, 0] : e.offset), this.setPositioning(e.positioning || "top-left"), e.position !== void 0 && this.setPosition(e.position);
	}
	getElement() {
		return this.get(Rm.ELEMENT);
	}
	getId() {
		return this.id;
	}
	getMap() {
		return this.get(Rm.MAP) || null;
	}
	getOffset() {
		return this.get(Rm.OFFSET);
	}
	getPosition() {
		return this.get(Rm.POSITION);
	}
	getPositioning() {
		return this.get(Rm.POSITIONING);
	}
	handleElementChanged() {
		Nn(this.element);
		let e = this.getElement();
		e && this.element.appendChild(e);
	}
	handleMapChanged() {
		this.mapPostrenderListenerKey &&= (this.element?.remove(), B(this.mapPostrenderListenerKey), null);
		let e = this.getMap();
		if (e) {
			this.mapPostrenderListenerKey = z(e, zc.POSTRENDER, this.render, this), this.updatePixelPosition();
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
		this.set(Rm.ELEMENT, e);
	}
	setMap(e) {
		this.set(Rm.MAP, e);
	}
	setOffset(e) {
		this.set(Rm.OFFSET, e);
	}
	setPosition(e) {
		this.set(Rm.POSITION, e);
	}
	performAutoPan() {
		this.autoPan && this.panIntoView(this.autoPan);
	}
	panIntoView(e) {
		let t = this.getMap();
		if (!t || !t.getTargetElement() || !this.get(Rm.POSITION)) return;
		let n = t.getSize(), r = this.getElement();
		if (!n || !r) return;
		let i = t.getTargetElement();
		if (!i) return;
		let a = this.getRect(i, n), o = this.getRect(r, [_n(r), Bn(r)]);
		e ||= {};
		let s = e.margin === void 0 ? 20 : e.margin;
		if (!dr(a, o)) {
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
		this.set(Rm.POSITIONING, e);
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
}, Bm = new Yt({
	code: "trpg-scene",
	units: "pixels"
}), Vm = (e) => [e.x, -e.y], Hm = (e) => ({
	x: e[0],
	y: -e[1]
}), Um = (e) => [
	e.minX,
	-e.maxY,
	e.maxX,
	-e.minY
], Wm = 250, Gm = (e) => new Ql({
	projection: Bm,
	center: e.center ?? [0, 0],
	resolution: e.resolution ?? 1,
	enableRotation: !1,
	constrainResolution: !1,
	smoothResolutionConstraint: !1,
	minResolution: 2 ** -(e.max ?? 20),
	maxResolution: 2 ** -(e.min ?? -20),
	...e.within ? {
		extent: Um(e.within),
		constrainOnlyCenter: !0,
		smoothExtentConstraint: !0
	} : {}
});
function Km(e, t) {
	e.tabIndex = 0;
	let n = new Im({
		target: e,
		keyboardEventTarget: e,
		controls: [],
		view: Gm({}),
		moveTolerance: 3,
		interactions: ed({
			altShiftDragRotate: !1,
			pinchRotate: !1,
			doubleClickZoom: !1,
			mouseWheelZoom: !1,
			shiftDragZoom: !1,
			dragPan: !1,
			keyboard: !1
		})
	}), r = new Ru({ kinetic: new Ac(-.005, .05, 100) });
	n.addInteraction(r), n.addInteraction(new Ku({ condition: (e) => t() && Au(e) && !sh() })), n.addInteraction(new qu({ condition: (e) => t() && !e.originalEvent.ctrlKey && !e.originalEvent.metaKey }));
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
	}, p = () => -Math.log2(d().getResolution() ?? 1), m = () => Hm(d().getCenter() ?? [0, 0]), h = () => {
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
			...e.center ? { center: Vm(e.center) } : {},
			...e.zoom === void 0 ? {} : { resolution: 2 ** -g(e.zoom) },
			...e.anchor ? { anchor: Vm(e.anchor) } : {}
		};
		n.cancelAnimations(), t ? n.animate({
			...r,
			duration: Wm
		}) : (r.resolution && e.anchor ? n.adjustResolution(r.resolution / n.getResolution(), Vm(e.anchor)) : r.resolution && n.setResolution(r.resolution), r.center && n.setCenter(r.center));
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
		n.setView(Gm({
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
	let te = 0, ne = null, re = 0, ie, ae = /* @__PURE__ */ new Set(), k = (e) => {
		e.preventDefault();
		for (let e of ae) e();
		te += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1), ne = y(e), ie ? clearTimeout(ie) : d().beginInteraction(), ie = setTimeout(() => {
			ie = void 0, d().getInteracting() && d().endInteraction(0);
		}, 120), re ||= requestAnimationFrame(() => {
			re = 0;
			let e = p() - te * .0015 / Math.LN2;
			te = 0, ne && S({
				zoom: e,
				anchor: v(ne)
			}, !1);
		});
	};
	e.addEventListener("wheel", k, { passive: !1 });
	let oe = (e) => (t) => (e.add(t), () => {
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
		onMove: oe(i),
		onRest: oe(a),
		onWheel: oe(ae),
		onClick: oe(D),
		onDouble: oe(O),
		pointOf: (e) => Hm(e.coordinate),
		panning: (e) => {
			r.setActive(e);
		},
		destroy: () => {
			cancelAnimationFrame(re), clearTimeout(ie), D.clear(), O.clear(), e.removeEventListener("wheel", k), i.clear(), a.clear(), n.setTarget(void 0), n.dispose();
		}
	};
}
function qm(e, t, n) {
	let r = e;
	return e instanceof HTMLCanvasElement && (r = document.createElement("div"), r.className = "mn-paint", r.style.cssText = "inset:0;pointer-events:none", e.style.position = "absolute", r.append(e)), r.style.position = "absolute", new sd({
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
function Jm(e, t, n) {
	let r = document.createElement("canvas"), i = r.getContext("2d");
	return r.className = e, r.style.cssText = "left:0;top:0;pointer-events:none", qm(r, t, (e) => {
		let t = window.devicePixelRatio || 1, a = Math.round(e.w * t), o = Math.round(e.h * t);
		(r.width !== a || r.height !== o) && (r.width = a, r.height = o), r.style.width = `${e.w}px`, r.style.height = `${e.h}px`, i.save();
		try {
			i.setTransform(t, 0, 0, t, 0, 0), i.clearRect(0, 0, e.w, e.h), n(i, e);
		} finally {
			i.restore();
		}
	});
}
var Ym = {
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
function Xm(e, t, n, r) {
	let i = new zm({
		element: t,
		position: Vm(n),
		offset: r,
		stopEvent: !0
	});
	return e.map.addOverlay(i), {
		move: (e) => i.setPosition(Vm(e)),
		remove: () => {
			e.map.removeOverlay(i);
		}
	};
}
function Zm(e, t, n) {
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
var Qm = F(null), $m = F(null);
function eh(e, t, n) {
	if (e.button > 0) return;
	let r = $m.value, i = u(), a = tt(), o = ib(), s = {
		x: e.clientX,
		y: e.clientY
	}, c = !1, l = null, d = null, f = (e) => {
		if (!r) return !1;
		let t = r.host.getBoundingClientRect();
		return e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom;
	}, p = () => {
		l?.remove(), l = null, d = null;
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
		}, u = w({
			x: 0,
			y: 0,
			...c
		}, Ze(n)), m = a.placeAt(n._id, s, c, o.snapFor(e.altKey)), h = Ie(n), g = {
			x: m.x - h.x,
			y: m.y - h.y
		}, _ = 2 ** r.zoom();
		l || (d = document.createElement("div"), d.className = "mn-tok-ghost", d.dataset.testid = "map-token-ghost", d.textContent = [...t.label][0] ?? "", l = Xm(r, d, g, [0, 0]), (d.parentElement ?? d).style.pointerEvents = "none"), d.style.width = `${u.width * _}px`, d.style.height = `${u.height * _}px`, l.move(g);
	}
	let h = (t) => {
		t.pointerId === e.pointerId && (!c && (e.pointerType === "touch" || Math.hypot(t.clientX - s.x, t.clientY - s.y) < 6) || (c = !0, t.preventDefault(), m(t)));
	}, g = (i) => {
		if (!(i && i.pointerId !== e.pointerId)) {
			if (window.removeEventListener("pointermove", h), window.removeEventListener("pointerup", g), window.removeEventListener("pointercancel", g), window.removeEventListener("keydown", _, !0), p(), c) {
				let e = (e) => {
					e.stopPropagation(), e.preventDefault();
				};
				window.addEventListener("click", e, {
					capture: !0,
					once: !0
				}), setTimeout(() => window.removeEventListener("click", e, !0), 0);
			}
			i && i.type === "pointerup" && (c ? r && f(i) && t.run(r.fromScreen(r.rel(i)), o.snapFor(i.altKey)) : Math.hypot(i.clientX - s.x, i.clientY - s.y) < 6 && n());
		}
	}, _ = (e) => {
		e.key === "Escape" && (e.stopPropagation(), e.preventDefault(), g());
	};
	window.addEventListener("pointermove", h), window.addEventListener("pointerup", g), window.addEventListener("pointercancel", g), window.addEventListener("keydown", _, !0);
}
// src/ui/map-next/token/ruler.ts
var th = F([]), nh = F(!1), rh = F(!1), ih = F(null);
function ah(e, t) {
	let n = L(e.units), r = n ? "尺" : e.units, i = [];
	e.distance !== null && i.push(e.mode && n ? `${e.mode.id === t ? "" : `${e.mode.label} `}${e.distance}/${e.mode.feet} ${r}` : `${e.distance} ${r}`), e.band === "dash" && i.push("需疾走"), e.band === "over" && i.push("超步速"), e.cost && e.cost.extra > 0 && i.push("含困难地形"), e.cost?.vault && i.push("含翻越");
	let a = e.path.at(-1)?.up ?? 0;
	return a && i.push(`${a > 0 ? "升" : "降"} ${Math.abs(a)}`), {
		path: e.path,
		want: e.want,
		band: e.band,
		blocked: !!e.by,
		label: i.join(" · ")
	};
}
function oh(e, t, n) {
	let r = !1, i = (r) => {
		r.code === "Space" ? (r.preventDefault(), r.stopPropagation(), r.repeat || e()) : r.key === "Backspace" ? (r.preventDefault(), r.stopPropagation(), t()) : !n || r.code !== "KeyE" && r.code !== "KeyQ" || r.ctrlKey || r.metaKey || (r.preventDefault(), r.stopPropagation(), n(r.code === "KeyE" ? 1 : -1, r.shiftKey));
	}, a = (t) => {
		let n = !!(t.buttons & 2);
		n && !r && e(), r = n;
	}, o = (e) => {
		e.preventDefault(), e.stopPropagation();
	};
	return window.addEventListener("keydown", i, !0), window.addEventListener("pointermove", a, !0), window.addEventListener("contextmenu", o, !0), nh.value = !0, () => {
		window.removeEventListener("keydown", i, !0), window.removeEventListener("pointermove", a, !0), setTimeout(() => {
			window.removeEventListener("contextmenu", o, !0), nh.value = !1;
		}, 50);
	};
}
// src/ui/map-next/token/keyboard-walk.ts
function sh() {
	let e = u(), t = tt();
	if (e.readOnly || !e.current || e.local?.ui.tool || Qm.value || ih.value) return null;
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
	return e.selected?.kind === "party" && kc().style === "tactical" ? {
		kind: "party",
		who: e.focused.who
	} : null;
}
var ch = {
	KeyW: [0, -1],
	ArrowUp: [0, -1],
	KeyS: [0, 1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	ArrowLeft: [-1, 0],
	KeyD: [1, 0],
	ArrowRight: [1, 0]
};
function lh(e, t, [n, r]) {
	let i = e ? ut(e) : 50;
	if (!e || !Qe(e)) return {
		x: t.x + n * i,
		y: t.y + r * i
	};
	let a = e.type === 2 || e.type === 3, o = st(e, t), s = i * Math.sqrt(3) / 2;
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
function uh(e) {
	let t = $m.value;
	if (!t) return;
	let n = t.toScreen(e), { w: r, h: i } = t.size();
	(n.x < r * .15 || n.x > r * .85 || n.y < i * .15 || n.y > i * .85) && u().focusOn(e);
}
var dh;
async function fh(e, t) {
	let n = u(), r = kc(), i = tt();
	if (!await r.rise(e, t)) return;
	let a = i.spot(n.current._id, e[0])?.token;
	if (!a) return;
	let o = i.centreOf(n.current._id, a), s = r.aboveOf(a), c = n.gridOn?.units === "ft" || !n.gridOn ? "尺" : n.gridOn.units, l = s ? `${s > 0 ? "升到" : "降到"} ${Math.abs(s)} ${c}` : "回到地面";
	th.value = [{
		path: [o],
		want: o,
		band: null,
		blocked: !1,
		label: l
	}], clearTimeout(dh), dh = setTimeout(() => {
		th.value = [];
	}, 1400);
}
var ph = Promise.resolve(), mh = 0;
function hh(e) {
	if ((e.code === "KeyE" || e.code === "KeyQ") && !e.ctrlKey && !e.metaKey && !e.altKey) {
		let t = sh();
		if (t?.kind !== "tokens") return !1;
		let n = (e.shiftKey ? 1 : kc().heightStep) * (e.code === "KeyE" ? 1 : -1);
		return ph = ph.then(() => fh(t.ids, n)), !0;
	}
	let t = ch[e.code];
	if (!t || e.ctrlKey || e.metaKey || !sh()) return !1;
	if (mh > 1) return !0;
	mh++;
	let n = e.altKey;
	return ph = ph.then(async () => {
		let e = u(), r = kc(), i = tt(), a = sh(), o = e.gridOn;
		if (!a) return;
		let s = {
			tactical: r.style === "tactical" && !n,
			snap: !!o,
			route: !1
		};
		if (a.kind === "party") {
			let e = i.stateOfTeam(a.who).marker?.point;
			if (e) {
				await r.moveTeam(a.who, [lh(o, e, t)], s);
				let n = i.stateOfTeam(a.who).marker?.point;
				n && uh(n);
			}
			return;
		}
		let c = a.ids.flatMap((n) => {
			let r = i.spot(e.current._id, n)?.token;
			return r ? [{
				id: n,
				points: [lh(o, i.centreOf(e.current._id, r), t)]
			}] : [];
		}), l = await r.moveTokens(c, s);
		l?.actors[0] && uh(l.actors[0].to.at);
	}).finally(() => {
		mh--;
	}), !0;
}
// src/ui/map-next/LossList.vue?vue&type=script&setup=true&lang.ts
var gh = {
	class: "mn-loss",
	"data-testid": "loss-list"
}, _h = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, vh = {
	key: 1,
	class: "trpg-field__hint",
	role: "status"
}, yh = {
	key: 3,
	class: "trpg-field__hint mn-loss__names",
	"data-testid": "loss-note-names"
}, bh = /* @__PURE__ */ re({
	__name: "LossList",
	props: /*@__PURE__*/ dt({
		what: {},
		loss: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ dt(["ready"], ["update:modelValue"]),
	setup(e, { emit: t }) {
		let n = e, r = _e(e, "modelValue"), i = t, a = u(), o = p(null), s = R(() => n.loss ?? o.value), c = p(""), l = 0;
		Ce(() => JSON.stringify(n.what), async () => {
			let e = ++l;
			if (o.value = null, c.value = "", n.loss) i("ready", !0);
			else {
				i("ready", !1);
				try {
					let t = await a.deletionLoss(n.what);
					e === l && (o.value = t, i("ready", !0));
				} catch (t) {
					e === l && (c.value = t instanceof Error ? t.message : String(t), i("ready", !0));
				}
			}
		}, { immediate: !0 });
		let f = R(() => "table" in n.what), m = R(() => !("refs" in n.what) && !f.value), g = R(() => s.value?.notes.filter((e) => !e.elsewhere) ?? []), _ = (e) => e.map((e) => `《${e.name || "没有名字的笔记"}》`).join(""), v = (e) => e.toLocaleString("en-US"), b = R(() => {
			let e = s.value;
			if (!e) return [];
			let t = [];
			return m.value && e.places && !("file" in n.what && n.what.all) && t.push(`图上的 ${v(e.places)} 个地点一起删掉。`), m.value && e.tables.length && t.push(`跟这张图一起导入的表一起删掉：${e.tables.map((e) => e.name).join("、")}。`), f.value && e.tables.length > 1 && t.push(`这几张表在同一份文件里，一起删掉：${e.tables.map((e) => e.name).join("、")}。`), e.extras && t.push("包内其余资料（角色、物品等原样存着的记录）一起删掉。"), e.rels && t.push(`${v(e.rels)} 条关联自动断开。`), e.tableNotes.length && t.push(f.value ? `有 ${e.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${_(e.tableNotes)}里放着这些表，只去掉那一块，字不动。`), t;
		});
		return (e, t) => (pe(), k("div", gh, [
			c.value ? (pe(), k("p", _h, [y(et, {
				name: "warning",
				size: 14
			}), ce("数不出会影响什么：" + S(c.value), 1)])) : s.value ? d("", !0) : (pe(), k("p", vh, "正在数会影响什么…")),
			(pe(!0), k($e, null, se(b.value, (e) => (pe(), k("p", {
				key: e,
				class: "mn-remove__keep"
			}, S(e), 1))), 128)),
			g.value.length ? (pe(), h(ft, {
				key: 2,
				modelValue: r.value,
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "mn-form__check",
				"data-testid": "loss-notes"
			}, {
				default: pt(() => [ce("上面的 " + S(g.value.length) + " 篇笔记也删掉", 1)]),
				_: 1
			}, 8, ["modelValue"])) : d("", !0),
			g.value.length && m.value ? (pe(), k("p", yh, "挂在要删的东西上的：" + S(_(g.value)), 1)) : d("", !0)
		]));
	}
}), xh = {
	key: 0,
	class: "trpg-field__err mn-form__fail",
	role: "alert",
	"data-testid": "confirm-failure"
}, Sh = {
	key: 1,
	"data-testid": "loss-also"
}, Ch = { class: "mn-form__actions" }, wh = ["disabled"], Th = /* @__PURE__ */ re({
	__name: "LossConfirm",
	props: {
		what: {},
		yes: {},
		run: { type: Function },
		also: {}
	},
	setup(e) {
		let t = e, n = te(), r = p(""), i = p(!1), a = p(!1), o = p(!1);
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
		return (t, c) => (pe(), k("form", {
			class: "mn-form",
			"data-testid": "loss-confirm",
			novalidate: "",
			onSubmit: N(s, ["prevent"])
		}, [
			r.value ? (pe(), k("p", xh, [y(et, {
				name: "warning",
				size: 14
			}), ce("没有成功：" + S(r.value), 1)])) : d("", !0),
			e.also ? (pe(), k("p", Sh, S(e.also), 1)) : d("", !0),
			y(bh, {
				modelValue: o.value,
				"onUpdate:modelValue": c[0] ||= (e) => o.value = e,
				what: e.what,
				onReady: c[1] ||= (e) => a.value = e
			}, null, 8, ["modelValue", "what"]),
			c[3] ||= me("p", { class: "trpg-field__hint" }, "删完可以撤销。", -1),
			me("div", Ch, [me("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "submit",
				disabled: i.value || !a.value,
				"data-testid": "confirm-yes"
			}, S(e.yes), 9, wh), me("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				"data-testid": "confirm-no",
				onClick: c[2] ||= (e) => T(n).done()
			}, "取消")])
		], 32));
	}
});
// src/ui/map-next/delete-asking.ts
async function Eh(e, t, n) {
	return (await u().deletionLoss({ refs: e })).notes.some((e) => !e.elsewhere) ? (te().open({
		key: "delete-asking",
		title: t,
		component: ke(Th),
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
var Dh = [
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
], Oh = (e) => Dh.find((t) => t.id === e), kh = "general", Ah = Dh.map((e) => e.id), jh = [{
	id: kh,
	name: "通用",
	tools: [...Ah],
	builtin: !0
}, {
	id: "all",
	name: "全部工具",
	tools: [...Ah],
	builtin: !0
}], Mh = [
	"通用",
	"全部工具",
	"跑团",
	"改图"
], Nh = "每个工具集至少保留 1 个工具", Ph = () => ({
	activeToolSetId: kh,
	customToolSets: []
}), Fh = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Ih(e) {
	let t = Ph();
	if (!Fh(e)) return t;
	let n = /* @__PURE__ */ new Set();
	if (Array.isArray(e.customToolSets)) for (let r of e.customToolSets) {
		if (!Fh(r) || typeof r.id != "string" || !r.id.startsWith("custom:") || typeof r.name != "string" || n.has(r.id)) continue;
		let e = r.name.trim();
		if (!e || e.length > 20 || Mh.includes(e) || t.customToolSets.some((t) => t.name === e)) continue;
		let i = Array.isArray(r.tools) ? r.tools.map((e) => e === "walls" ? "draw" : e).filter((e) => Ah.includes(e)) : [], a = i.filter((e, t) => i.indexOf(e) === t);
		a.length && (n.add(r.id), t.customToolSets.push({
			id: r.id,
			name: e,
			tools: a
		}));
	}
	return typeof e.activeToolSetId == "string" && [...jh, ...t.customToolSets].some((t) => t.id === e.activeToolSetId) && (t.activeToolSetId = e.activeToolSetId), t;
}
var Lh = (e) => [...jh.map((e) => ({
	...e,
	tools: [...e.tools]
})), ...e.customToolSets], Rh = (e, t) => Lh(e).find((e) => e.id === t) ?? Lh(e)[0];
function zh(e, t, n) {
	let r = t.trim();
	return r ? r.length > 20 ? "名称最多 20 个字" : Mh.includes(r) || e.customToolSets.some((e) => e.id !== n && e.name === r) ? "已有同名工具集，请换个名称" : "" : "工具集名称不能为空";
}
var Bh = 0, Vh = () => `custom:${Date.now().toString(36)}${(Bh++).toString(36)}`;
function Hh(e, t, n = [...Ah]) {
	let r = zh(e, t);
	if (r) throw Error(r);
	let i = {
		id: Vh(),
		name: t.trim(),
		tools: n.length ? [...n] : [...Ah]
	};
	return {
		activeToolSetId: i.id,
		customToolSets: [...e.customToolSets, i]
	};
}
function Uh(e, t, n) {
	let r = zh(e, n, t);
	if (r) throw Error(r);
	return {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			name: n.trim()
		} : e)
	};
}
function Wh(e, t) {
	let n = Rh(e, t), r = `${n.name} 副本`.slice(0, 20), i = r, a = 2;
	for (; zh(e, i);) i = `${r.slice(0, 20 - String(a).length - 1)} ${a++}`;
	return Hh(e, i, n.tools);
}
function Gh(e, t) {
	return {
		customToolSets: e.customToolSets.filter((e) => e.id !== t),
		activeToolSetId: e.activeToolSetId === t ? kh : e.activeToolSetId
	};
}
function Kh(e, t, n) {
	let r = e.customToolSets.find((e) => e.id === t);
	if (!r) return {
		prefs: e,
		error: ""
	};
	let i = r.tools.includes(n);
	if (i && r.tools.length <= 1) return {
		prefs: e,
		error: Nh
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
function qh(e, t, n, r) {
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
var Jh = "trpg-assistant:map-tools-v1", Yh = "trpg-assistant:map-scene-local-v1", Xh = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Zh(e) {
	try {
		return typeof localStorage > "u" ? null : JSON.parse(localStorage.getItem(e) ?? "null");
	} catch (e) {
		return console.warn("[trpg-assistant] 读取地图本机偏好失败", e), null;
	}
}
function Qh(e, t) {
	try {
		typeof localStorage < "u" && localStorage.setItem(e, JSON.stringify(t));
	} catch (e) {
		console.warn("[trpg-assistant] 保存地图本机偏好失败", e);
	}
}
var $h = xt(Ih(Zh(Jh)));
function eg(e) {
	$h.activeToolSetId = e.activeToolSetId, $h.customToolSets = e.customToolSets;
}
Ce($h, () => Qh(Jh, {
	activeToolSetId: $h.activeToolSetId,
	customToolSets: $h.customToolSets
}), { deep: !0 });
function tg() {
	let e = Zh(Yh), t = {};
	if (Xh(e) && Xh(e.grid)) for (let [n, r] of Object.entries(e.grid)) typeof r == "boolean" && (t[n] = r);
	return t;
}
var ng = xt(tg());
Ce(ng, () => Qh(Yh, { grid: ng }), { deep: !0 });
var rg = (e, t) => {
	ng[e] = t;
}, ig = (e) => {
	delete ng[e];
}, ag = "trpg-assistant:map-light-v1", og = Zh(ag), sg = xt({
	on: !(Xh(og) && og.on === !1),
	baked: Xh(og) && og.baked === !0,
	quality: Xh(og) && (og.quality === "saver" || og.quality === "high") ? og.quality : "balanced"
});
Ce(sg, () => Qh(ag, {
	on: sg.on,
	baked: sg.baked,
	quality: sg.quality
}), { deep: !0 });
var cg = xt({
	unsupported: !1,
	failed: "",
	lowered: null,
	scene: ""
});
function lg(e) {
	cg.scene !== e && Object.assign(cg, {
		scene: e,
		failed: "",
		lowered: null
	});
}
var ug = (e) => e?.baked ? "baked" : "on", dg = (e) => cg.unsupported ? "这台设备画不出光影" : cg.failed === e ? "这张图画不出光影" : "", fg = "添加底图或数据后可用", pg = "插件在另一个窗口里已打开，这个窗口只能查看", mg = ["插件在另一个窗口里已打开，", "这个窗口只能查看，不能新建或修改。"], hg = "添加底图或数据", gg = "导入图片或地图文件，也可以粘贴在线地址", _g = "尚未放置（暂无底图）", vg = "尚未放置", yg = "当前地图还没有地点与数据", bg = "放置队伍后可用", xg = "添加地图", Sg = "新建空白图，或导入地图与资料", Cg = "当前战役还没有地图", wg = "暂无地图", Tg = "暂无地图", Eg = "添加地图后查看", Dg = "添加底图后可用", Og = "当前格式暂不支持画布显示", kg = "只读模式下无法画图（另一个窗口正在使用助手）", Ag = "只读模式下无法校准网格（另一个窗口正在使用助手）", jg = "添加底图后可画图", Mg = "添加底图后可校准网格", Ng = "当前地图未校准网格，无法开启吸附", Pg = "已放弃未完成的绘制", Fg = "已放弃未应用的网格调整", Ig = (e, t) => t ? `已删除「${e}」· 它挂的笔记还在笔记目录里` : `已删除「${e}」`, Lg = {
	cols: "整图列数",
	rows: "整图行数",
	size: "每格 px",
	shiftX: "偏移 X",
	shiftY: "偏移 Y",
	distance: "每格距离",
	units: "单位"
}, Rg = "只读模式下无法放置队伍（另一个窗口正在使用助手）", zg = "只读模式下无法清除队伍位置（另一个窗口正在使用助手）", Bg = "只读模式下无法移动队伍（另一个窗口正在使用助手）", Vg = "只读模式下无法修改（另一个窗口正在使用助手）", Hg = "只读模式下无法删除（另一个窗口正在使用助手）", Ug = "点击地图放置队伍（按住 Alt 自由落点）", Wg = "点击地图放置队伍", Gg = "这张地图还没有要素图层", Kg = "放置队伍后显示附近", qg = "附近范围内暂无地点，可调大范围", Jg = (e) => `已筛选 ${e} 个类别，范围内暂无结果`, Yg = (e) => `附近没有「${e}」`, Xg = (e) => `${e}使用中 · 队伍位置暂不显示`, Zg = "按名称排列中，先切到手动顺序", Qg = "这张图只有这一层：整张并进别的图用「并入其他地图作为一层…」，挪位置用「移到…」", $g = "只有一层的图才能并成别的图的一层，可以先把其他层拆出去", e_ = [
	"#8A3529",
	"#3A5A78",
	"#3E6B48",
	"#A6752B",
	"#6B4C7A",
	"#5B4B3E"
], t_ = .12, n_ = (e, t) => typeof e.color == "string" && e.color ? e.color : e_[t % e_.length];
function r_(e) {
	return new Map(e.map((e, t) => [e.id, n_(e.style, t)]));
}
function i_(e) {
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
function a_(e, t = t_, n = 200) {
	let r = Math.max(e.maxX - e.minX, n * .2), i = Math.max(e.maxY - e.minY, n * .2), a = Math.max(r, n), o = Math.max(i, n), s = (e.minX + e.maxX) / 2, c = (e.minY + e.maxY) / 2;
	return {
		minX: s - a / 2 - a * t,
		maxX: s + a / 2 + a * t,
		minY: c - o / 2 - o * t,
		maxY: c + o / 2 + o * t
	};
}
function o_(e) {
	return e.type === "Polygon" ? [e.coordinates] : e.type === "MultiPolygon" ? e.coordinates : [];
}
var s_ = {
	sm: 3.5,
	md: 5,
	lg: 7
}, c_ = "#F8F5EE";
function l_(e) {
	return .6 + .4 * Math.min(1, Math.max(0, e) / .6);
}
var u_ = {
	sm: 2,
	md: 3.5,
	lg: 5.5
}, d_ = {
	pointSize: "sm",
	strokeWidth: "sm",
	fillOpacity: .15,
	strokeStyle: "solid",
	borderStyle: "solid"
};
function f_(e, t, n) {
	return {
		radius: s_[t?.pointSize ?? d_.pointSize],
		color: c_,
		weight: 1.5,
		fillColor: t?.color ?? e,
		fillOpacity: 1,
		opacity: Math.max(.3, n)
	};
}
var p_ = {
	weight: 1,
	opacity: .6,
	fill: .01
};
function m_(e, t, n, r = !1) {
	return r && !t?.strokeWidth ? {
		color: t?.color ?? e,
		weight: p_.weight,
		opacity: Math.min(p_.opacity, Math.max(.3, n)),
		...t?.strokeStyle === "dashed" ? { dashArray: "8 6" } : {}
	} : {
		color: t?.color ?? e,
		weight: u_[t?.strokeWidth ?? d_.strokeWidth],
		opacity: Math.min(.85, Math.max(.3, n)),
		...(t?.strokeStyle ?? d_.strokeStyle) === "dashed" ? { dashArray: "8 6" } : {}
	};
}
function h_(e, t, n = !1) {
	let r = t?.color ?? e, i = t?.borderStyle ?? d_.borderStyle, a = n && t?.fillOpacity === void 0;
	return {
		color: r,
		weight: a ? p_.weight : 1.5,
		opacity: a ? p_.opacity : .72,
		fillColor: r,
		fillOpacity: a ? p_.fill : t?.fillOpacity ?? d_.fillOpacity,
		...i === "dashed" ? { dashArray: "8 6" } : {},
		...i === "none" ? { stroke: !1 } : {}
	};
}
// src/ui/map-next/tool-draw.ts
var g_ = [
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
], __ = [
	{
		mode: "select",
		label: "选择",
		icon: "cursor"
	},
	...g_.map((e) => ({
		mode: e.kind,
		label: e.label,
		icon: e.icon
	})),
	{
		mode: "tile",
		label: "图块",
		icon: "image"
	},
	{
		mode: "light",
		label: "灯光",
		icon: "lightbulb"
	}
], v_ = {
	point: 1,
	line: 2,
	area: 3
}, y_ = {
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
}, b_ = {
	point: "place",
	line: "custom",
	area: "custom"
}, x_ = {
	common: {
		label: "常用",
		hint: "道路、河流、区块…"
	},
	tactic: {
		label: "战术",
		hint: "墙、门、地形…"
	},
	custom: {
		label: "自定",
		hint: "本战役自建的类型"
	}
}, S_ = "困难地形", C_ = {
	point: [],
	line: ((e) => e.map((e) => ({
		name: Ko.find((t) => t.id === e).label,
		layer: "custom",
		wall: e
	})))(Ko.map((e) => e.id)),
	area: [{
		name: S_,
		layer: "custom",
		difficult: !0
	}, {
		name: "明暗区",
		layer: "custom",
		darkness: !0
	}]
}, w_ = (e) => [
	"common",
	"tactic",
	"custom"
].filter((t) => t !== "tactic" || C_[e].length > 0), T_ = (e, t, n) => t === "common" ? y_[e] : t === "tactic" ? C_[e] : n.map((t) => ({
	name: t,
	layer: b_[e]
})), E_ = (e, t) => y_[e].find((e) => e.name === t)?.layer ?? b_[e];
function D_(e) {
	let t = e.trim();
	return t && [...t].length <= 16 ? t : null;
}
var O_ = (e) => e ? e.type === "Point" || e.type === "MultiPoint" ? "point" : e.type === "LineString" || e.type === "MultiLineString" ? "line" : e.type === "Polygon" || e.type === "MultiPolygon" ? "area" : null : null;
function k_(e, t) {
	let n = new Set(y_[e].map((e) => e.name)), r = [];
	for (let i of t) i.kind === e && i.category && !n.has(i.category) && !(i.difficult && i.category === S_) && !r.includes(i.category) && r.push(i.category);
	return r;
}
var A_ = {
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
}, j_ = (e) => A_[e].map((e) => e_[e]), M_ = (e) => e === "point" ? {
	color: j_("point")[0],
	pointSize: "md"
} : e === "line" ? {
	color: j_("line")[0],
	strokeWidth: "md",
	strokeStyle: "solid"
} : {
	color: j_("area")[0],
	fillOpacity: .3,
	borderStyle: "solid"
}, N_ = (e) => `新${e}`;
function P_(e, t) {
	let n = 0;
	for (let r of t) {
		let t = r.startsWith(`${e} `) && /^\d+$/.test(r.slice(e.length + 1)) ? Number(r.slice(e.length + 1)) : 0;
		t > n && (n = t);
	}
	return `${e} ${n + 1}`;
}
var F_ = (e, t) => t >= v_[e];
function I_(e, t) {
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
function L_(e, t, n, r) {
	if (!n || r || !e || e.type === 0) return {
		pt: t,
		snapped: !1
	};
	let i = Tt(e, t, "vertex"), a = De(e, st(e, t));
	return {
		pt: Math.hypot(i.x - t.x, i.y - t.y) <= Math.hypot(a.x - t.x, a.y - t.y) ? i : a,
		snapped: !0
	};
}
var R_ = (e, t) => e <= (t ? 18 : 12), z_ = (e) => e === "door" || e === "secret" || e === "window";
function B_(e, t) {
	let n = xt({
		continuous: {
			common: !1,
			tactic: !0,
			custom: !1
		},
		snapEnds: !0,
		height: null,
		side: "left",
		locked: !1
	}), r = F(null), i = p(""), a = (t) => {
		let n = e.current;
		n && (r.value = {
			owner: We().owner?.ownerKey ?? "",
			scene: n._id,
			level: e.level?._id ?? null,
			preset: t
		});
	}, o = () => {
		r.value = null, i.value = "";
	};
	function s(r, i, a) {
		if (a.alt) return r;
		let o = n.snapEnds ? ns(t().walls(), r, a.zoom, a.chain.slice(0, 1)) : null;
		if (o) return o;
		let s = a.grid ? e.gridOn : null;
		return s && s.type !== 0 && !(z_(i) && rs(t().walls(), r, 12 / a.zoom)) ? Tt(s, r, "vertex") : r;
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
function V_(e, t, n, r = (e) => new Worker(e, { type: "module" })) {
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
var H_ = {
	x: 1,
	y: 1
};
function U_(e, t, n) {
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
function W_(e, t, n) {
	let { cos: r, sin: i, corner: a } = U_(t.width, t.height, n), o = (e.x - (n.offset?.x ?? 0)) / n.x + a.x - t.width / 2, s = (e.y - (n.offset?.y ?? 0)) / n.y + a.y - t.height / 2;
	return {
		x: t.width / 2 + r * o - i * s,
		y: t.height / 2 + i * o + r * s
	};
}
var G_ = (e) => !!e && (e.gridType === "hex-horizontal" || e.gridType === "hex-vertical") && (e.confidence ?? 0) >= .3 && e.cellSize > 0;
function K_(e, t, n, r) {
	let i = e.gridType === "hex-vertical" ? r === 3 ? 3 : 2 : r === 5 ? 5 : 4, a = e.mapStretch ?? H_, o = i === 2 || i === 4 ? {
		i: 1,
		j: 1
	} : {
		i: 0,
		j: 0
	}, s = ze({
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
	}, o), c = W_({
		x: e.offsetX - s.x,
		y: e.offsetY - s.y
	}, t, a), l = n.width / t.width, u = n.height / t.height;
	return it(Ue({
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
function q_(e, t, n, r, i = document.createElement("canvas")) {
	let a = Math.min(1, r / Math.max(t, n)), o = Math.max(1, Math.round(t * a)), s = Math.max(1, Math.round(n * a));
	i.width = o, i.height = s;
	let c = J_(i);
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
function J_(e) {
	return typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas, e.getContext("2d", { willReadFrequently: !0 });
}
// src/ui/map-next/grid-picture.ts
var Y_ = 2048;
async function X_(e) {
	let t = new Image();
	t.crossOrigin = "anonymous", t.src = e;
	try {
		await t.decode();
		let e = t.naturalWidth, n = t.naturalHeight;
		if (e < 64 || n < 64) return null;
		let r = q_(t, e, n, Y_);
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
var Z_ = 2e3, Q_ = [
	"尺",
	"米",
	"里",
	"公里",
	"格"
], $_ = {
	size: "请输入 10 到 2000 之间的整数",
	cells: "请输入 1 到 500 之间的数字",
	shift: "偏移量需为整数（单位：像素）",
	distance: "每格距离必须大于 0",
	units: "请填写距离单位（最多 6 字）"
}, ev = [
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
], tv = (e) => ev.find((t) => t.id === e) ?? ev[0], nv = (e) => ev[(ev.findIndex((t) => t.id === e) + 1) % ev.length].id, rv = (e, t) => (e % t + t) % t, iv = (e) => e === 0 ? 0 : e, av = (e) => Math.round(e * 10) / 10, ov = (e) => Math.min(Z_, Math.max(10, Math.round(e)));
function sv(e, t) {
	let n = Math.min(t.w, t.h);
	return n >= 4 * e ? 4 : n >= 2 * e ? 2 : 1;
}
var cv = (e) => ({
	x: iv(Math.round(rv(e.ax, e.size) + (e.ox ?? 0))),
	y: iv(Math.round(rv(e.ay, e.size) + (e.oy ?? 0)))
}), lv = (e) => {
	let t = cv(e);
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
function uv(e) {
	let t = _t(lv(e));
	return {
		x: e.ax - rv(e.ax, e.size) + t.x,
		y: e.ay - rv(e.ay, e.size) + t.y
	};
}
var dv = (e) => {
	let t = cv(e);
	return {
		type: 1,
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		distance: e.distance,
		units: e.units.trim()
	};
};
function fv(e, t) {
	let n = Math.min(e.w, e.h), r = !!t && t.calibrated && t.type === 1, i = !!t && t.size >= 24 && t.size <= Math.max(24, n / 4), a = ov(r || i ? t.size : Math.min(120, Math.max(32, Math.round(n / 16)))), o = t ? _t(t) : {
		x: 0,
		y: 0
	}, s = r ? {
		x: rv(o.x, a),
		y: rv(o.y, a)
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
function pv(e, t) {
	let n = uv(e), r = sv(e.size, t);
	return {
		x0: n.x,
		y0: n.y,
		x1: n.x + r * e.size,
		y1: n.y + r * e.size
	};
}
var mv = {
	top: 76,
	left: 44,
	bottom: 28,
	right: 44
}, hv = (e, t) => av(t.w / e.size), gv = (e, t) => av(t.h / e.size), _v = (e, t) => {
	let n = cv(e);
	return {
		cols: hv(e, t).toFixed(1),
		rows: gv(e, t).toFixed(1),
		size: String(e.size),
		shiftX: String(n.x),
		shiftY: String(n.y),
		distance: String(e.distance),
		units: e.units
	};
};
function vv(e) {
	let t = {}, n = Number(e.size);
	(!e.size.trim() || !Number.isInteger(n) || n < 10 || n > 2e3) && (t.size = $_.size);
	for (let n of ["cols", "rows"]) {
		let r = Number(e[n]);
		(!e[n].trim() || !Number.isFinite(r) || r < 1 || r > 500 || Math.abs(r * 10 - Math.round(r * 10)) > 1e-6) && (t[n] = $_.cells);
	}
	for (let n of ["shiftX", "shiftY"]) /^-?\d+$/.test(e[n].trim()) || (t[n] = $_.shift);
	let r = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(r) || r <= 0 || Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) && (t.distance = $_.distance);
	let i = e.units.trim();
	return (!i || i.length > 6) && (t.units = $_.units), t;
}
function yv(e, t, n, r) {
	let i = Number(n);
	if (t === "size") return {
		...e,
		size: ov(i)
	};
	if (t === "cols") return {
		...e,
		size: ov(r.w / i),
		ax: 0,
		ay: 0
	};
	if (t === "rows") return {
		...e,
		size: ov(r.h / i),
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
var bv = (e, t) => ({
	...e,
	size: ov(t.size),
	ax: 0,
	ay: 0
}), xv = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n
});
function Sv(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	return {
		...e,
		size: ov(i / Math.max(1, r))
	};
}
function Cv(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	if (!(i >= e.size)) return e;
	let a = t === "x" ? r.x - n.x : r.y - n.y;
	return {
		...e,
		size: ov(e.size * (i + a) / i)
	};
}
function wv(e, t, n) {
	let r = n ? 5 : 1;
	return t === "ArrowLeft" ? xv(e, -r, 0) : t === "ArrowRight" ? xv(e, r, 0) : t === "ArrowUp" ? xv(e, 0, -r) : t === "ArrowDown" ? xv(e, 0, r) : t === "+" || t === "=" ? {
		...e,
		size: ov(e.size + 1)
	} : t === "-" || t === "_" ? {
		...e,
		size: ov(e.size - 1)
	} : null;
}
var Tv = (e, t) => {
	let n = cv(e), r = cv(t);
	return e.size === t.size && n.x === r.x && n.y === r.y && e.distance === t.distance && e.units === t.units;
}, Ev = 2e3, Dv = 1.5, Ov = (e) => Math.round(e * 100) / 100, kv = (e) => Math.min(Ev, Math.max(10, e)), Av = (e) => e === 2 || e === 3;
function jv(e) {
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
function Mv(e, t, n) {
	let r = jv({
		exact: e,
		ox: 0,
		oy: 0
	}), i = ze(r, {
		i: t,
		j: n
	}), { w: a, h: o } = Ge(r);
	return Av(e.type) ? {
		x: i.x,
		y: i.y + o / 4
	} : {
		x: i.x + a / 4,
		y: i.y
	};
}
var Nv = (e, t) => {
	let n = s(e, t);
	return {
		x: n.x + e.x,
		y: n.y + e.y
	};
};
function Pv(e) {
	let t = jv({
		exact: e,
		ox: 0,
		oy: 0
	}), n = st(t, {
		x: 0,
		y: 0
	}), r = null, i = Infinity;
	for (let t = n.i - 1; t <= n.i + 3; t++) for (let a = n.j - 1; a <= n.j + 3; a++) {
		let n = Nv(e, Mv(e, t, a));
		if (n.x < -.5 || n.y < -.5) continue;
		let o = n.x + n.y;
		o < i && (i = o, r = n);
	}
	return r ?? Nv(e, Mv(e, 0, 0));
}
function Fv(e, t) {
	let n = jv(e), r = st(n, t), i = null, a = Infinity;
	for (let n = r.i - 2; n <= r.i + 2; n++) for (let o = r.j - 2; o <= r.j + 2; o++) {
		let r = Nv(e.exact, Mv(e.exact, n, o));
		if (r.x < -.5 || r.y < -.5) continue;
		let s = Math.hypot(r.x - t.x, r.y - t.y);
		s < a && (a = s, i = r);
	}
	return i ?? Pv(e.exact);
}
function Iv(e, t) {
	let n = {
		...e,
		x: 0,
		y: 0
	}, r = s(n, Mv(n, 1, 1));
	return {
		...e,
		x: t.x - r.x,
		y: t.y - r.y
	};
}
function Lv(e) {
	let t = e.baseX ?? 0, n = e.baseY ?? 0, r = e.exact ?? {
		type: e.type,
		size: ut(e),
		x: e.shiftX - t,
		y: e.shiftY - n,
		stretchX: 1,
		stretchY: 1,
		rotation: 0
	}, i = Pv(r);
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
function Rv(e, t) {
	return {
		exact: Iv({
			type: e,
			size: kv(t.size),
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
var zv = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n,
	exact: {
		...e.exact,
		x: e.exact.x + t,
		y: e.exact.y + n
	}
});
function Bv(e, t) {
	let n = Ov(kv(t)), r = n / e.exact.size;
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
function Vv(e) {
	let t = s(e, Av(e.type) ? {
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
function Hv(e, t = 4) {
	let { w: n, h: r } = Ge(jv(e)), i = s(e.exact, Av(e.exact.type) ? {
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
function Uv(e, t, n = 4) {
	let r = Vv(e.exact), i = (t.x - e.ax) * r.x + (t.y - e.ay) * r.y, a = Hv(e, n), o = Math.hypot(a.x - e.ax, a.y - e.ay);
	return i > 0 && o > 0 ? Bv(e, e.exact.size * i / o) : e;
}
function Wv(e, t, n, r) {
	let i = {
		x: t.x - e.ax,
		y: t.y - e.ay
	}, a = {
		x: n.x - e.ax,
		y: n.y - e.ay
	}, o = i.x * i.x + i.y * i.y;
	if (!(o > 0)) return e;
	if (r) return Bv(e, e.exact.size * (a.x * i.x + a.y * i.y) / o);
	let c = {
		stretchX: 1,
		stretchY: 1,
		rotation: e.exact.rotation
	}, l = fe(c, i), u = fe(c, a), d = e.exact.size / 2, f = Math.abs(l.x) > d ? u.x / l.x : 1, p = Math.abs(l.y) > d ? u.y / l.y : 1, m = Av(e.exact.type);
	if (!(f > 0) || !(p > 0)) return e;
	let h = e.exact.size * (m ? f : p);
	if (h < 10 || h > 2e3) return e;
	let g = e.exact.stretchX * f / (e.exact.stretchY * p);
	if (g > Dv || g < 1 / Dv) return e;
	let _ = fe(c, {
		x: e.exact.x - e.ax,
		y: e.exact.y - e.ay
	}), v = s(c, {
		x: _.x * f,
		y: _.y * p
	});
	return {
		...e,
		exact: Ue({
			...e.exact,
			stretchX: e.exact.stretchX * f,
			stretchY: e.exact.stretchY * p,
			x: e.ax + v.x,
			y: e.ay + v.y
		})
	};
}
var Gv = (e, t) => {
	let n = fe(e.exact, {
		x: t.x - e.ax,
		y: t.y - e.ay
	});
	return Math.hypot(n.x, n.y) >= 2 * e.exact.size - .5;
}, Kv = (e, t) => Tt(jv(e), t, "vertex");
function qv(e, t) {
	let n = [], r = Math.max(1, ut(e) / 20), i = (e, t) => Math.hypot(e.x - t.x, e.y - t.y) < r;
	for (let a = 0; a < 12; a++) {
		let o = a * Math.PI / 6, s = rt(e, st(e, {
			x: t.x + Math.cos(o) * r * 2,
			y: t.y + Math.sin(o) * r * 2
		})), c = s.findIndex((e) => i(e, t));
		if (!(c < 0)) for (let e of [s[(c + 1) % s.length], s[(c + s.length - 1) % s.length]]) {
			let r = Math.hypot(e.x - t.x, e.y - t.y), i = {
				x: (e.x - t.x) / r,
				y: (e.y - t.y) / r
			};
			n.some((e) => Math.hypot(e.x - i.x, e.y - i.y) < .2) || n.push(i);
		}
	}
	return n;
}
var Jv = (e) => String(Math.round(e * 10) / 10 || 0);
function Yv(e) {
	let t = it(e.exact);
	return {
		size: Jv(e.exact.size),
		shiftX: Jv(t.x + e.ox),
		shiftY: Jv(t.y + e.oy),
		distance: String(e.distance),
		units: e.units
	};
}
function Xv(e, t, n) {
	let r = {}, i = /^-?\d+(\.\d)?$/, a = Number(e.size);
	(!i.test(e.size.trim()) || a < 10 || a > 2e3) && (r.size = "请输入 10 到 2000 之间的数（最多一位小数）");
	for (let t of ["shiftX", "shiftY"]) i.test(e[t].trim()) || (r[t] = "偏移量最多一位小数（单位：像素）");
	let o = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(o) || o <= 0 || Math.abs(o * 100 - Math.round(o * 100)) > 1e-6) && (r.distance = t.distance);
	let s = e.units.trim();
	return (!s || s.length > n) && (r.units = t.units), r;
}
function Zv(e, t, n) {
	let r = Number(n);
	if (t === "size") return Bv(e, r);
	if (t === "shiftX" || t === "shiftY") {
		let n = it(e.exact), i = t === "shiftX" ? {
			x: r - e.ox - n.x,
			y: 0
		} : {
			x: 0,
			y: r - e.oy - n.y
		};
		return zv(e, i.x, i.y);
	}
	return t === "distance" ? {
		...e,
		distance: r
	} : {
		...e,
		units: n
	};
}
function Qv(e, t, n, r, i) {
	let a = r ? 5 : 1;
	if (!i && t === "ArrowLeft") return zv(e, -a, 0);
	if (!i && t === "ArrowRight") return zv(e, a, 0);
	if (!i && t === "ArrowUp") return zv(e, 0, -a);
	if (!i && t === "ArrowDown") return zv(e, 0, a);
	let o = i ? .1 : 1;
	return n === "Equal" || n === "NumpadAdd" || t === "+" || t === "=" ? Bv(e, e.exact.size + o) : n === "Minus" || n === "NumpadSubtract" || t === "-" || t === "_" ? Bv(e, e.exact.size - o) : null;
}
var $v = (e) => it(Ue(e.exact));
function ey(e, t) {
	let n = $v(e), r = $v(t), i = (e, t) => Math.abs(e - t) < .005;
	return n.type === r.type && i(n.size, r.size) && i(n.x, r.x) && i(n.y, r.y) && Math.abs(n.stretchX - r.stretchX) < 1e-5 && Math.abs(n.stretchY - r.stretchY) < 1e-5 && Math.abs(n.rotation - r.rotation) < 1e-4 && e.distance === t.distance && e.units === t.units;
}
// src/ui/map-next/grid-tool.ts
var ty = [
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
], ny = 40;
function ry(e) {
	let t = u(), n = St(), r = qe(), i = R(() => ({
		w: t.current?.width ?? 0,
		h: t.current?.height ?? 0
	})), a = p("square"), o = "square", s = p(null), c = p(null), l = F(null), d = p(null), f = p(!0), m = p("orange"), h = p(!1), g = 1, _ = p("equidistant");
	function v(e) {
		_.value = e, C();
	}
	let y = F([]), b = p(0), x = () => ({
		kind: a.value,
		left: o,
		calib: s.value ? { ...s.value } : null,
		hex: l.value,
		diagonals: _.value
	}), S = (e, t) => JSON.stringify(e) === JSON.stringify(t);
	function C() {
		let e = x();
		y.value[b.value] && S(y.value[b.value], e) || (y.value = [...y.value.slice(0, b.value + 1), e], b.value = y.value.length - 1);
	}
	function w(e) {
		a.value = e.kind, o = e.left, _.value = e.diagonals, s.value = e.calib ? { ...e.calib } : null, c.value = s.value ? _v(s.value, i.value) : null, l.value = e.hex, d.value = e.hex ? Yv(e.hex) : null;
	}
	let T = (e) => {
		let t = y.value[e];
		return t ? (b.value = e, w(t), j.value !== "running" && (j.value = "idle"), !0) : !1;
	}, E = () => T(b.value - 1), D = () => T(b.value + 1), O = R(() => a.value === "rows" || a.value === "cols"), ee = R(() => a.value === "square" ? c.value ? vv(c.value) : {} : O.value && d.value ? Xv(d.value, {
		distance: $_.distance,
		units: $_.units
	}, 6) : {}), te = R(() => {
		let e = y.value[0];
		return e ? a.value !== e.kind || _.value !== e.diagonals ? !0 : a.value === "square" ? !!s.value && !!e.calib && !Tv(s.value, e.calib) : O.value ? !!l.value && !!e.hex && !ey(l.value, e.hex) : !1 : !1;
	}), ne = R(() => e.active() && !Object.keys(ee.value).length && (a.value === "none" || !t.gridOn || te.value)), re = R(() => e.active() ? a.value === "none" ? "none" : O.value ? l.value ? jv(l.value) : null : s.value ? {
		type: 1,
		distance: s.value.distance,
		units: s.value.units,
		visible: !0,
		calibrated: !0,
		...lv(s.value)
	} : null : null), ie = R(() => tv(m.value)), ae = () => {
		let e = t.grid;
		return !!e && e.type !== 0 && (e.calibrated || e.visible);
	}, k = R(() => {
		let e = t.current?._id;
		return e ? ng[e] ?? ae() : !1;
	}), oe, se = !1;
	function ce(e) {
		let n = t.current?._id;
		n && (se = !0, rg(n, e));
	}
	let le = (e) => {
		s.value = e, c.value = _v(e, i.value);
	}, A = (e) => {
		l.value = e, d.value = Yv(e);
	};
	function ue(e, t) {
		if (!s.value || !c.value) return;
		let n = {
			...c.value,
			[e]: t
		};
		c.value = n, vv(n)[e] || (s.value = yv(s.value, e, t, i.value), c.value = {
			..._v(s.value, i.value),
			[e]: t
		});
	}
	function de(e, t) {
		if (!l.value || !d.value) return;
		let n = {
			...d.value,
			[e]: t
		};
		d.value = n, Xv(n, {
			distance: $_.distance,
			units: $_.units
		}, 6)[e] || (l.value = Zv(l.value, e, t), d.value = {
			...Yv(l.value),
			[e]: t
		});
	}
	function fe(e) {
		if (e === a.value) return;
		if (j.value === "running" && De(), e === "none") {
			o = a.value, a.value = e, j.value !== "running" && (j.value = "idle"), C();
			return;
		}
		let t = a.value === "none" ? o : a.value, n = t === "rows" || t === "cols";
		if (e === t) {
			a.value = e, C();
			return;
		}
		let r = n && l.value ? {
			size: l.value.exact.size,
			a: {
				x: l.value.ax,
				y: l.value.ay
			},
			distance: l.value.distance,
			units: l.value.units,
			ox: l.value.ox,
			oy: l.value.oy
		} : s.value ? {
			size: s.value.size,
			a: uv(s.value),
			distance: s.value.distance,
			units: s.value.units,
			ox: s.value.ox ?? 0,
			oy: s.value.oy ?? 0
		} : null;
		r && (e === "rows" || e === "cols") && A(Rv(e === "rows" ? g === 3 ? 3 : 2 : g === 5 ? 5 : 4, r)), r && e === "square" && n && le({
			size: Math.min(2e3, Math.max(10, Math.round(r.size))),
			ax: r.a.x,
			ay: r.a.y,
			distance: r.distance,
			units: r.units || "尺",
			...r.ox || r.oy ? {
				ox: r.ox,
				oy: r.oy
			} : {}
		}), a.value = e, j.value !== "running" && (j.value = "idle"), C();
	}
	let pe = (e, t) => {
		s.value && le(xv(s.value, e, t));
	}, me = (e, t) => {
		l.value && A(zv(l.value, e, t));
	}, he = (e, t) => A(Uv(e, t)), ge = (e, t, n) => A(Wv(e, t, n, f.value));
	function _e(e, t, n, r) {
		if (a.value === "square" && s.value && !r) {
			let t = wv(s.value, e, n);
			if (!t) return !1;
			le(t);
		} else if (O.value && l.value) {
			let i = Qv(l.value, e, t, n, r);
			if (!i) return !1;
			A(i);
		} else return !1;
		return C(), !0;
	}
	function ve() {
		let e = y.value[0];
		e && (De(), w(e), j.value = "idle", C());
	}
	let ye = (e) => {
		m.value = e;
	}, be = () => {
		m.value = nv(m.value);
	}, xe = () => {
		h.value = !h.value;
	}, Se = R(() => {
		let n = t.current, r = t.level;
		if (!e.active() || a.value !== "square" || !n || !r || t.gridOn || te.value) return null;
		let o = Nt(t.mapSources, n._id, r._id, "base").find((e) => e.reader === "image");
		if (!o || !i.value.w || !i.value.h) return null;
		let s = yt(o.name, i.value.w, i.value.h);
		return s ? {
			...s,
			fileName: o.name
		} : null;
	});
	function Ce() {
		let e = Se.value;
		e && s.value && (le(bv(s.value, e)), C());
	}
	let j = p("idle"), M = p(!1), we = null, Ee = 0;
	function De() {
		we?.abort(), we = null, j.value === "running" && (j.value = "idle");
	}
	async function Oe(e, r) {
		if (t.base.kind !== "image") return null;
		let i = await t.levelImage(e, r, { player: !1 });
		if (i.state === "asset") {
			let e = n.svc().assets.borrow(i.src);
			try {
				let t = await e.url;
				return t ? await X_(t) : null;
			} finally {
				e.release();
			}
		}
		if (i.state !== "cached" && i.state !== "fetched") return null;
		let a = URL.createObjectURL(i.blob);
		try {
			return await X_(a);
		} finally {
			URL.revokeObjectURL(a);
		}
	}
	async function ke() {
		let r = t.current, i = t.level;
		if (!e.active() || !O.value || !r || !i || we) return;
		let o = we = new AbortController();
		C(), Ee = b.value, j.value = "running", M.value = !1;
		let s = () => we === o && !o.signal.aborted && e.active() && t.current?._id === r._id && t.level?._id === i._id;
		try {
			let e = await Oe(r._id, i._id);
			if (!s()) return;
			if (!e) {
				j.value = "unreadable";
				return;
			}
			let t = {
				width: r.width ?? 0,
				height: r.height ?? 0
			}, c = await V_(n.svc().mapContent.fileUrl("map-reader-worker.js"), e, o.signal);
			if (!s() || !l.value) return;
			if (!G_(c)) {
				j.value = "notfound";
				return;
			}
			let u = l.value, d = a.value === "rows", f = K_(c, e.size, t, g), p = Fv({
				...u,
				exact: f
			}, {
				x: u.ax,
				y: u.ay
			});
			A({
				...u,
				exact: f,
				ax: p.x,
				ay: p.y
			}), a.value = f.type < 4 ? "rows" : "cols", j.value = a.value === "rows" === d ? "found" : "switched", C();
		} catch (e) {
			if (!s()) return;
			console.warn("[trpg-assistant] 自动对齐没跑成", e), j.value = "notfound";
		} finally {
			we === o && (we = null, j.value === "running" && (j.value = "idle"));
		}
	}
	let Ae = () => {
		T(Ee);
	}, je = () => {
		M.value = !0, j.value = "idle";
	};
	function Me() {
		let n = t.current?._id, r = t.grid;
		g = r?.type ?? 1, _.value = r?.diagonals ?? "equidistant";
		let o = fv(i.value, r);
		if (s.value = o, c.value = _v(o, i.value), r && r.type >= 2) {
			let e = Lv({
				...r,
				distance: r.calibrated ? r.distance : 5,
				units: r.calibrated && r.units.trim() ? r.units : "尺"
			});
			a.value = r.type < 4 ? "rows" : "cols", A(e);
		} else a.value = "square", l.value = null, d.value = null;
		y.value = [x()], b.value = 0, m.value = "orange", h.value = !1, f.value = !0, j.value = "idle", M.value = !1, e.fold(e.narrow());
		let u = pv(o, i.value), p = o.size;
		if (l.value) {
			let e = l.value, t = Hv(e);
			u = {
				x0: Math.min(e.ax, t.x),
				y0: Math.min(e.ay, t.y),
				x1: Math.max(e.ax, t.x),
				y1: Math.max(e.ay, t.y)
			}, p = e.exact.size;
		}
		setTimeout(() => {
			e.active() && e.focus(u, p, l.value ? {
				...mv,
				top: mv.top + ny,
				bottom: mv.bottom + ny
			} : mv);
		}, 240), se = !1, oe = n ? ng[n] : void 0, n && !k.value && rg(n, !0);
	}
	function N() {
		De();
		let e = t.current?._id;
		e && !se && (oe === void 0 ? ig(e) : rg(e, oe)), s.value = null, c.value = null, l.value = null, d.value = null, y.value = [], b.value = 0, h.value = !1, j.value = "idle";
	}
	async function Ne() {
		if (!ne.value || t.readOnly) return;
		De();
		let n = t.undoMark();
		try {
			if (a.value === "none") t.setGrid({ type: 0 });
			else if (a.value === "square") {
				if (!s.value) return;
				t.setGrid({
					...dv(s.value),
					..._.value === (t.grid?.diagonals ?? "equidistant") ? {} : { diagonals: _.value }
				});
			} else {
				let e = l.value;
				if (!e) return;
				let n = $v(e);
				t.setGrid({
					...Te(n, {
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
		y.value = [x()], b.value = 0;
		let i = a.value === "none" ? "已改成无网格" : "网格已校准";
		t.undoToast(i, n) || r.push("success", i), e.exit();
	}
	return {
		img: i,
		kind: a,
		setKind: fe,
		isHex: O,
		diagonals: _,
		setDiagonals: v,
		calib: s,
		calibText: c,
		hex: l,
		hexText: d,
		errors: ee,
		touched: te,
		canApply: ne,
		preview: re,
		previewStyle: ie,
		lineColorId: m,
		moreOpen: h,
		locked: f,
		gridShown: k,
		setGridShown: ce,
		setCalibField: ue,
		setHexField: de,
		setCalib: le,
		setHex: A,
		dragAnchor: pe,
		dragHexAnchor: me,
		dragHexEnd: he,
		dragHexCorner: ge,
		record: C,
		undo: E,
		redo: D,
		key: _e,
		reset: ve,
		setLineColor: ye,
		cycleLineColor: be,
		toggleMore: xe,
		filenameGrid: Se,
		applyFilenameGrid: Ce,
		auto: j,
		tipClosed: M,
		startAuto: ke,
		stopAuto: De,
		revertAuto: Ae,
		closeTip: je,
		enter: Me,
		leave: N,
		apply: Ne,
		nearestCorner: Kv
	};
}
// src/ui/map-next/tool-measure.ts
var iy = (e) => {
	let t = 0;
	for (let n = 1; n < e.length; n++) t += Math.hypot(e[n].x - e[n - 1].x, e[n].y - e[n - 1].y);
	return t;
}, ay = (e, t) => t > 0 ? `占图宽 ${(e / t * 100).toFixed(1)}%` : "比例未校准";
function oy(e, t, n, r, i = null) {
	if (e.length < 2) return "";
	if (t && i && i.from !== i.to) {
		let n = t.distance || 5, r = xc(t, e, t.diagonals ?? "equidistant", () => 1, !1, e.map((t, r) => (r === e.length - 1 ? i.to : i.from) / n)).cells;
		return `${Me(r, t)}（高差 ${Math.abs(i.to - i.from)}）`;
	}
	return t ? Me(Sc(t, e), t, r) : ay(iy(e), n);
}
function sy(e, t, n, r) {
	return n ? Me(Sc(n, [e, t]), n).replace(/^≈ /, "") : `${(Math.hypot(t.x - e.x, t.y - e.y) / Math.max(1, r) * 100).toFixed(1)}%`;
}
function cy(e, t, n) {
	let r = [];
	for (let i = 1; i < e.length; i++) {
		let a = i === 1 ? "起点" : `拐点${i - 1}`, o = i === e.length - 1 ? "终点" : `拐点${i}`;
		r.push(`${"①②③④⑤⑥⑦⑧⑨⑩"[i - 1] ?? `(${i})`} ${a} → ${o}：${sy(e[i - 1], e[i], t, n)}`);
	}
	return r;
}
// src/ui/map-next/lit-pins.ts
var ly = F(null), uy = (e, t) => {
	ly.value = {
		scene: e,
		ids: new Set(t),
		seen: !1
	};
}, dy = () => ly.value ? (ly.value = null, !0) : !1, fy = (e) => (e.meta?.group ?? []).join("\0");
function py(e, t) {
	let n = e.find((e) => e.id === t), r = n?.meta?.exclusive;
	return !n || !r ? [] : e.filter((e) => e.id !== t && e.meta?.exclusive === r && fy(e) === fy(n)).map((e) => e.id);
}
function my(e) {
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
var hy = {
	place: "point",
	road: "line",
	river: "line",
	region: "area",
	terrain: "area"
};
function gy(e) {
	if (e.kind && hy[e.kind]) return hy[e.kind];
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
var _y = (e) => e.meta?.geometry !== "no";
function vy(e, t) {
	return {
		id: e.id,
		name: e.name,
		geom: gy(e),
		color: t,
		count: e.count === void 0 ? e.features.length : e.count
	};
}
var yy = {
	point: "map-pin",
	line: "path",
	area: "polygon"
}, by = (e) => e.normalize("NFKC").trim().toLowerCase(), xy = (e, t) => Fe(e, t) || "未命名";
function Sy(e, t) {
	let r = P(e, t), i = Ve(e, t), a = n(e, t, "");
	return {
		key: ge(e.id, t.id),
		name: xy(e, t),
		...i !== null && i !== xy(e, t) ? { text: i } : {},
		...r ? {
			icon: r.icon,
			iconLevel: r.level
		} : {},
		...a ? { color: a } : {}
	};
}
var Cy = (e, t) => {
	let n = by(t);
	return !n || by(e).includes(n);
};
function wy(e, t) {
	let n = ye(e.style.categoryIcons?.[t.id]);
	return {
		id: t.id === "未分类" ? null : t.id,
		name: t.name,
		count: t.count,
		...n ? { icon: n } : {},
		...t.color && !ee(t) ? { color: t.color } : {}
	};
}
var Ty = (e, t) => f(e, t ?? "未分类");
function Ey(e, t) {
	if (e.name) return e.name;
	if (/^(data|blob):/.test(e.src)) return "内嵌的图片";
	let n = (e.src.split("/").pop() ?? "").trim();
	return n ? /^[0-9a-f]{32,}(\.\w+)?$/i.test(n) ? t(e.src) ?? "图库里的图" : n : "没有贴图";
}
var Dy = "场景物件", Oy = "数据图层", ky = (e) => `grp:${e.join("\0")}`;
function Ay(e, t) {
	let n = e.filter(_y), r = !!by(t.q), i = (e) => t.found?.get(e) ?? t.open.has(e), a = (e) => t.found?.get(e) === !1, o = new Map(n.map((e) => [e.id, e])), s = /* @__PURE__ */ new Map(), c = (e) => {
		let n = s.get(e);
		return n || (n = v(e, t.hidden), s.set(e, n)), n;
	}, u = (e, n, r) => {
		let o = vy(e, t.colors.get(e.id) ?? ""), s = ot(e), u = c(e), d = !!by(n), f = (r, i, a) => r.filter((t) => i || Cy(xy(e, t), n)).map((n) => {
			let r = Sy(e, n);
			return {
				kind: "item",
				key: r.key,
				layerId: e.id,
				item: r,
				ind: a,
				...l(e, n, t.hidden)
			};
		}), p = (r, o, s) => {
			let c = Ty(e.id, r.id), l = o || Cy(r.name, n), m = i(c), h = m || d && !l ? [...r.children.flatMap((e) => p(e, l, s + 1)), ...f(r.own, l, s + 1)] : [];
			if (d && !l && !h.length) return [];
			let g = m || h.length > 0;
			return g && !h.length && h.push({
				kind: "empty",
				key: `empty:${c}`,
				text: "这一类没有要素"
			}), a(c) ? [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: wy(e, r),
				open: !1,
				tri: u.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}] : [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: wy(e, r),
				open: g,
				tri: u.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}, ...h];
		}, m = Cy(o.name, n), h = i(e.id), g = h || d && !m ? [...s.top.flatMap((e) => p(e, m, r + 1)), ...f(s.loose, m, r + 1)] : [];
		return d && !m && !g.length ? [] : (h && !g.length && g.push({
			kind: "empty",
			key: `empty:${e.id}`,
			text: "这一层没有要素"
		}), [{
			kind: "layer",
			key: `layer:${e.id}`,
			row: o,
			open: !a(e.id) && (h || d && !m),
			tri: u.layer,
			hasCats: s.top.length > 0,
			ind: r,
			exclusive: !!e.meta?.exclusive
		}, ...a(e.id) ? [] : g]);
	}, d = (e) => {
		let t = e.map((e) => c(o.get(e)).layer);
		return !t.length || t.every((e) => e === "on") ? "on" : t.every((e) => e === "off") ? "off" : "mixed";
	}, f = my(n), p = !!t.tiles && t.tiles.rows.length > 0 || !!t.pins && t.pins.rows.length > 0, m = [...f.groups], h = m.find((e) => e.name === "场景物件" && e.path.length === 1);
	p && !h && (h = {
		name: Dy,
		path: [Dy],
		layers: [],
		children: []
	}, m.push(h)), h && f.root.length && m.unshift({
		name: Oy,
		path: [Oy],
		layers: f.root,
		children: []
	});
	let g = h ? [] : f.root, _ = [], y = (e) => [...e.layers, ...e.children.flatMap(y)], b = (e) => {
		let n = t.tiles, o = n.hiddenKey, s = (e) => Cy(e, t.q), c = n.rows.filter((e) => !r || s(e.name) || s("图块"));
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
	}, x = (e) => {
		let n = t.pins;
		if (!n || !n.rows.length) return [];
		let o = (e) => Cy(e, t.q), s = n.rows.filter((e) => !r || o(e.name) || o("笔记图钉"));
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
	}, S = (e, n) => {
		let i = y(e), s = r && Cy(e.name, t.q), c = e.layers.flatMap((e) => u(o.get(e), s ? "" : t.q, n + 1)), l = [], f = _.length;
		for (let t of e.children) S(t, n + 1);
		l.push(..._.splice(f));
		let m = h === e && p ? [...t.tiles && t.tiles.rows.length ? b(n + 1) : [], ...x(n + 1)] : [];
		if (r && !s && !c.length && !l.length && !m.length) return;
		let g = ky(e.path), v = !a(g) && (!t.closedGroups?.has(g) || r), C = e.layers.some((e) => o.get(e)?.meta?.exclusive);
		_.push({
			kind: "group",
			key: g,
			name: e.name,
			path: e.path,
			ind: n,
			open: v,
			tri: d(i),
			layerIds: i,
			exclusive: C,
			scene: h === e
		}), v && _.push(...c, ...l, ...m);
	};
	for (let e of m) S(e, 0);
	for (let e of g) _.push(...u(o.get(e), t.q, 0));
	return _;
}
function jy(e, t, n) {
	if (!n.size) return null;
	if (t) {
		if (n.has(e.id)) return "above";
		for (let r = t.parent; r; r = r.parent) if (n.has(Ty(e.id, r.id))) return "above";
	}
	return n.has(t ? Ty(e.id, t.id) : e.id) ? "own" : null;
}
// src/ui/map-next/tile-tools.ts
var My = /^(trpg-asset\/|https?:|data:|blob:)/, Ny = m("map-tile-tools", () => {
	let e = u(), t = ib(), n = qe(), r = St(), i = xt({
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
	}), a = p(null), s = p(null);
	function c(t) {
		let n = e.tileOf(t.id)?.name;
		return Ey({
			src: t.src,
			...typeof n == "string" && n.trim() ? { name: n.trim() } : {}
		}, e.assetNameOf);
	}
	let l = R(() => t.active === "draw" && t.dMode === "tile"), d = R(() => {
		let t = e.selected;
		return t && t.kind === "tile" ? e.sceneTiles.find((e) => e.id === t.id) ?? null : null;
	}), f = R(() => t.active === "draw" && t.dMode === "select" && !!d.value && !e.readOnly), m = R(() => e.cellPx), h = R(() => e.current ? Ie(e.current) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	});
	async function g(e, t = "") {
		i.src = e, i.name = t || c({
			id: "",
			src: e
		}), i.state = "loading", i.why = "";
		try {
			let t = My.test(e) ? await r.svc().assets.url(e) : null;
			if (!t) throw Error("这张贴图现在读不到");
			let n = await v(t, e);
			return i.src === e && (i.natW = n.w, i.natH = n.h, i.state = "ready", !0);
		} catch (t) {
			return i.src === e && (i.state = "failed", i.why = t instanceof Error ? t.message : String(t)), !1;
		}
	}
	async function _(e) {
		let t = await g(e.copy ?? e.src, e.name), n = Ye(e.settings.defaultSize);
		return i.cardSize = t ? n : null, i.note = "", t ? n ? n.unit === "grid" && !m.value ? (i.sizeMode = "orig", i.note = "网格没校准，按原图大小放", !0) : (i.sizeMode = "custom", i.unit = n.unit === "grid" ? "grid" : "px", i.w = n.width, i.h = n.height, !0) : (i.sizeMode = "orig", !0) : !1;
	}
	function v(e, t) {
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
	let y = R(() => {
		if (i.state !== "ready") return null;
		if (i.sizeMode === "orig") return {
			width: i.natW,
			height: i.natH
		};
		let e = Number(i.w), t = Number(i.h);
		if (!(e > 0) || !(t > 0)) return null;
		let n = i.unit === "grid" ? m.value : 1;
		return n ? {
			width: e * n,
			height: t * n
		} : null;
	}), b = R(() => !!y.value && !e.readOnly), x = (e) => e instanceof Error ? e.message : String(e);
	async function S(r, s = !1) {
		let c = y.value;
		if (!c) return !1;
		let l = r;
		if (t.snapOn && !s) {
			let e = t.snapped({
				x: r.x - c.width / 2,
				y: r.y - c.height / 2
			}, s);
			l = {
				x: e.x + c.width / 2,
				y: e.y + c.height / 2
			};
		}
		let u = e.levels.length > 1 && e.level ? [e.level._id] : [], d = e.sceneTiles.filter((e) => e.order[0] === 0).reduce((e, t) => Math.max(e, t.order[1]), 0), f = o();
		try {
			let r = await e.addTile(He({
				id: f,
				src: i.src,
				cx: l.x,
				cy: l.y,
				width: c.width,
				height: c.height,
				rotation: i.rotation,
				levels: u,
				sort: d + 1
			}, h.value));
			a.value = r.key ?? f;
			for (let e of r.notes) n.push("info", e);
			return i.continuous || t.setDrawMode("select"), e.select("tile", f), !0;
		} catch (e) {
			return n.push("error", `没放成：${x(e)}`), !1;
		}
	}
	let C = F(null), w = (t) => e.tileOf(t);
	async function T(t, r) {
		let i = w(t);
		if (!i) return n.push("error", "没改成：这个图块已经不在图上了"), !1;
		try {
			return await e.editTiles([{
				id: t,
				patch: Pe(i, h.value, r)
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${x(e)}`), !1;
		}
	}
	let E = () => d.value;
	function D(t) {
		let r = e.sceneTiles.find((e) => e.id === t) ?? null;
		return r || n.push("error", "没改成：这个图块已经不在图上了"), r;
	}
	let O = async (e, t) => {
		let n = D(e);
		return !!n && await T(e, wt(n, t));
	}, ee = async (e, t, n) => {
		let r = D(e);
		return !!r && await T(e, de(r, t, n));
	}, te = async (e, t, n) => {
		let r = D(e);
		return !!r && await T(e, Oe(r, t, n));
	};
	function ne(e, t, n) {
		let r = E();
		if (!r) return;
		let i = n ? m.value ?? 10 : 1;
		T(r.id, {
			...r,
			x: r.x + e * i,
			y: r.y + t * i,
			px: r.px + e * i,
			py: r.py + t * i
		});
	}
	async function re(t, r) {
		let i = D(t);
		if (!i) return !1;
		let a = Math.min(1, Math.max(0, Math.round(r * 100) / 100));
		try {
			return await e.editTiles([{
				id: i.id,
				patch: { alpha: a }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${x(e)}`), !1;
		}
	}
	let ie = R(() => {
		let t = E();
		return t ? e.sceneTiles.filter((n) => n.order[0] === t.order[0] && (!n.levels.length || !e.level || n.levels.includes(e.level._id))).map((e) => ({
			id: e.id,
			sort: e.order[1]
		})) : [];
	}), ae = R(() => e.current ? gt(e.current, e.level?._id) : null), k = R(() => {
		let e = E();
		return e ? lt(e.order[0], ae.value) : null;
	});
	async function oe(t) {
		let r = E(), i = ae.value;
		if (!r || i === null || k.value === t) return !1;
		try {
			return await e.editTiles([{
				id: r.id,
				patch: { elevation: nt(t, i) }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${x(e)}`), !1;
		}
	}
	let se = (e) => {
		let t = E();
		return !!t && we(ie.value, t.id, e).length > 0;
	};
	async function ce(t) {
		let r = E();
		if (!r) return !1;
		let i = we(ie.value, r.id, t);
		if (!i.length) return !1;
		try {
			return await e.editTiles(i.map((e) => ({
				id: e.id,
				patch: { sort: e.sort }
			}))), !0;
		} catch (e) {
			return n.push("error", `没改成：${x(e)}`), !1;
		}
	}
	async function le(t) {
		let r = D(t), i = r ? w(r.id) : null;
		if (!r || !i) return !1;
		let a = o();
		try {
			return await e.addTile(Xe(i, a, m.value ?? 20, r.order[1] + 1)), e.select("tile", a), !0;
		} catch (e) {
			return n.push("error", `没复制成：${x(e)}`), !1;
		}
	}
	async function A(t) {
		let r = D(t);
		if (!r) return !1;
		let i = !1, a = async (t) => {
			let a = e.undoMark();
			try {
				await e.deleteTiles([r.id], { withNotes: t }), e.selected?.id === r.id && e.clearSelection(), i && e.undoToast("已删除这件图块", a);
			} catch (e) {
				n.push("error", `没删成：${x(e)}`);
			}
		};
		try {
			return i = await Eh([{
				kind: "embedded",
				scene: e.current?._id ?? "",
				field: "tiles",
				id: r.id
			}], "删除这件图块？", a), !0;
		} catch (e) {
			return n.push("error", `没删成：${x(e)}`), !1;
		}
	}
	async function ue(n) {
		let r = D(n);
		r?.src && (i.sizeMode = "orig", i.rotation = 0, t.setDrawMode("tile"), e.clearSelection(), await g(r.src));
	}
	function fe(n) {
		let r = d.value;
		if (e.readOnly || t.dMode !== "select" || !r) return !1;
		let i = n.ctrlKey || n.metaKey;
		if (!i && (n.key === "Delete" || n.key === "Backspace")) return A(r.id), !0;
		if (!i && n.code === "BracketLeft") return ce(n.shiftKey ? "bottom" : "down"), !0;
		if (!i && n.code === "BracketRight") return ce(n.shiftKey ? "top" : "up"), !0;
		if (i && n.key.toLowerCase() === "d") return n.preventDefault(), le(r.id), !0;
		let a = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[n.key];
		return !i && a ? (n.preventDefault(), ne(a[0], a[1], n.shiftKey), !0) : !1;
	}
	return {
		pen: i,
		live: C,
		alphaPreview: s,
		labelOf: c,
		penSize: y,
		penReady: b,
		placing: l,
		adjusting: f,
		selTile: d,
		cell: m,
		rect: h,
		justPlaced: a,
		setTexture: g,
		applyPicked: _,
		measure: v,
		place: S,
		commitGeom: T,
		setRot: O,
		setSizeOf: ee,
		setCentre: te,
		nudge: ne,
		setAlpha: re,
		stack: ce,
		canStack: se,
		band: k,
		fgElev: ae,
		setBand: oe,
		copy: le,
		remove: A,
		reuse: ue,
		clearPlaced: () => {
			a.value = null;
		},
		onKey: fe
	};
}), Py = m("wall-select", () => {
	let e = u(), t = kc(), n = R(() => {
		if (e.multi.length >= 2) return e.multi.every((e) => e.kind === "wall") ? e.multi.map((e) => e.id) : [];
		let t = e.pickedThing;
		return t?.startsWith("walls:") ? [t.slice(6)] : [];
	}), r = R(() => {
		if (!n.value.length) return [];
		let e = new Set(n.value);
		return t.walls().filter((t) => e.has(t._id));
	}), i = R(() => n.value.length === 1 ? r.value[0] ?? null : null), a = F(null), o = F(null), s = F([]), c = () => {
		a.value = null, o.value = null, s.value = [];
	};
	Ce(() => n.value.join(), c);
	function l(t) {
		e.clearMulti(), t ? e.openSceneObject("walls", t) : e.clearSelection();
	}
	function d(t) {
		if (t.length < 2) return l(t[0] ?? null);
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
		return await t.removeWalls(r) ? (l(null), !0) : !1;
	}
	return {
		ids: n,
		walls: r,
		one: i,
		dot: a,
		cut: o,
		preview: s,
		reset: c,
		select: l,
		selectMany: d,
		remove: f,
		copy: () => n.value.length && !e.readOnly ? t.copyWalls(n.value) : Promise.resolve(!1)
	};
}), Fy = (e) => !!e && typeof e == "object" && !Array.isArray(e), Iy = "adjustDarknessLevel", Ly = (e) => Array.isArray(e.behaviors) ? e.behaviors.filter(Fy) : [];
function Ry(e) {
	let t = e ? Ly(e).find((e) => e.type === Iy) : void 0;
	if (!t) return null;
	let n = Fy(t.system) ? t.system : {};
	return {
		mode: typeof n.mode == "number" ? n.mode : 0,
		modifier: typeof n.modifier == "number" ? n.modifier : 0
	};
}
function zy(e, t) {
	let n = !1;
	return {
		...e,
		behaviors: (e.behaviors ?? []).map((e) => n || !Fy(e) || e.type !== Iy ? e : (n = !0, {
			...e,
			system: {
				...Fy(e.system) ? e.system : {},
				...t
			}
		}))
	};
}
function By(e, t, n, r, i) {
	return {
		_id: e.region,
		name: r,
		color: "#5b5f8a",
		...i ? { levels: [i] } : {},
		shapes: [{
			type: "polygon",
			hole: !1,
			points: t.flatMap((e) => [Math.round(e.x), Math.round(e.y)])
		}],
		behaviors: [{
			_id: e.behavior,
			type: Iy,
			disabled: !1,
			system: {
				mode: 0,
				modifier: n
			}
		}]
	};
}
function Vy(e) {
	let t = Array.isArray(e?.shapes) ? e.shapes.filter(Fy) : [], n = t[0];
	if (t.length !== 1 || !n || n.hole === !0) return null;
	if (n.type === "polygon" && Array.isArray(n.points) && n.points.length >= 6) {
		let e = n.points, t = Array.from({ length: e.length >> 1 }, (t, n) => [e[n * 2], e[n * 2 + 1]]), [r, i] = [t[0], t.at(-1)];
		return r[0] === i[0] && r[1] === i[1] ? t : [...t, r];
	}
	let r = (e) => typeof e == "number" ? e : 0, { x: i, y: a, width: o, height: s } = n;
	return n.type === "rectangle" && r(o) > 0 && r(s) > 0 && !r(n.rotation) && !r(n.anchorX) && !r(n.anchorY) ? [
		[r(i), r(a)],
		[r(i) + r(o), r(a)],
		[r(i) + r(o), r(a) + r(s)],
		[r(i), r(a) + r(s)],
		[r(i), r(a)]
	] : null;
}
function Hy(e, t) {
	let { x: n, y: r, width: i, height: a, rotation: o, anchorX: s, anchorY: c, ...l } = e.shapes[0];
	return {
		...e,
		shapes: [{
			...l,
			type: "polygon",
			points: t.slice(0, -1).flatMap((e) => [Math.round(e[0]), Math.round(e[1])])
		}]
	};
}
// src/core/map/light-edits.ts
var Uy = (e) => !!e && typeof e == "object" && !Array.isArray(e), Wy = (e) => Uy(e) ? e : {}, Gy = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t;
function Ky(e, t) {
	let n = typeof t == "string" ? t.trim().toLowerCase() : "";
	return /^(m|meters?|metres?|米)$/.test(n) ? Math.round(e * .3 * 100) / 100 : e;
}
var qy = [
	{
		id: "none",
		label: "不动",
		official: null
	},
	{
		id: "torch",
		label: "火把",
		official: "torch"
	},
	{
		id: "candle",
		label: "烛焰",
		official: "flame"
	},
	{
		id: "smoulder",
		label: "阴燃",
		official: "flame"
	},
	{
		id: "pulse",
		label: "脉动",
		official: "pulse"
	},
	{
		id: "magic",
		label: "魔法",
		official: "energy"
	}
];
function Jy(e) {
	let t = Wy(Wy(e.flags)[Mt]).animation, n = Wy(Wy(e.config).animation).type;
	return t === "smoulder" && n === "flame" ? "smoulder" : qy.find((e) => e.official === n && e.id !== "smoulder")?.id ?? "none";
}
function Yy(e, t) {
	let n = Wy(e.config), r = Wy(e.flags), { animation: i, ...a } = Wy(r[Mt]), o = qy.find((e) => e.id === t).official;
	return {
		...e,
		config: {
			...n,
			animation: {
				...Wy(n.animation),
				type: o
			}
		},
		flags: {
			...r,
			[Mt]: t === "smoulder" ? {
				...a,
				animation: t
			} : a
		}
	};
}
var Xy = [
	{
		id: "always",
		label: "一直",
		min: 0
	},
	{
		id: "dusk",
		label: "黄昏起",
		min: .5
	},
	{
		id: "night",
		label: "夜里",
		min: .85
	}
];
function Zy(e) {
	let t = Wy(Wy(e.config).darkness), n = Gy(t.min, 0);
	return Gy(t.max, 1) === 1 ? Xy.find((e) => e.min === n)?.id ?? "custom" : "custom";
}
var Qy = (e) => {
	let t = e < 1 ? e - 1 : (e - 1) * 2;
	return Math.round((t + 1) / 2 * 1e3) / 1e3;
};
function $y(e, t, n) {
	let r = Wy(e.config);
	return Yy({
		...e,
		config: {
			...r,
			bright: Ky(t.bright, n),
			dim: Ky(t.dim, n),
			color: t.color,
			angle: t.angle ?? 360,
			luminosity: Qy(t.intensity ?? 1),
			negative: t.darkness === !0,
			priority: t.priority ?? 0
		}
	}, qy.find((e) => e.official === (t.animation ?? null) && e.id !== "smoulder")?.id ?? "none");
}
function eb(e, t, n) {
	let r = (e) => {
		let t = Wy(e.config);
		return JSON.stringify([
			Gy(t.bright, 0),
			Gy(t.dim, 0),
			String(t.color ?? "").toLowerCase(),
			Gy(t.angle, 360),
			Gy(t.luminosity, .5),
			t.negative === !0,
			Gy(t.priority, 0),
			Jy(e)
		]);
	};
	return t.find((t) => r($y(e, t, n)) === r(e))?.id ?? null;
}
function tb(e, t, n, r, i = {}) {
	let a = {
		_id: e,
		x: Math.round(t.x),
		y: Math.round(t.y),
		elevation: i.elevation ?? 0,
		rotation: 0,
		walls: !0,
		vision: !1,
		hidden: !1,
		...i.level ? { levels: [i.level] } : {},
		config: {
			bright: Ky(20, r),
			dim: Ky(40, r),
			color: null,
			alpha: .5,
			angle: 360,
			luminosity: .5,
			darkness: {
				min: 0,
				max: 1
			}
		}
	};
	return n ? $y(a, n, r) : a;
}
function nb(e, t) {
	let n = Wy(e.config), r = Gy(n.dim, 0), i = r > 0 ? Gy(n.bright, 0) / r : .5, a = Math.max(0, Math.round(t * 10) / 10);
	return {
		...e,
		config: {
			...n,
			dim: a,
			bright: Math.round(a * i * 10) / 10
		}
	};
}
// src/ui/map-next/light-tool.ts
var rb = m("light-tool", () => {
	let e = St(), t = u(), n = We(), r = qe(), i = R(() => kt(n.workspace ? e.svc().rules.get(n.workspace.ruleId)?.family ?? null : null)?.lights ?? []), a = p("dnd5e-torch"), s = R(() => i.value.find((e) => e.id === a.value) ?? i.value[0] ?? null), c = R(() => t.current ? Ze(t.current)?.units ?? "" : ""), l = R(() => {
		let e = t.current ? Ze(t.current) : null;
		return e && e.distance > 0 ? e.size / e.distance : 20;
	}), d = F(null), f = R(() => {
		let e = t.current, n = t.level?._id ?? "";
		if (!e) return [];
		let r = Ie(t.asWritten(e));
		return (e.lights ?? []).filter((e) => !Array.isArray(e.levels) || !e.levels.length || e.levels.includes(n)).map((e) => ({
			...e,
			x: e.x - r.x,
			y: e.y - r.y
		}));
	}), m = R(() => t.pickedThing?.startsWith("lights:") ? t.pickedThing.slice(7) : null), h = R(() => f.value.find((e) => e._id === m.value) ?? null), g = R(() => h.value ? eb(h.value, i.value, c.value) : null);
	async function _(e, n = []) {
		if (t.readOnly) return !1;
		try {
			return await t.applySceneBatch("lights", {
				put: e,
				remove: n
			}, { canvas: !0 }), !0;
		} catch (e) {
			return r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let v = (e) => h.value ? _([e(h.value)]) : Promise.resolve(!1), y = (e) => v((t) => $y(t, e, c.value)), b = (e) => tb(o(), e, s.value, c.value, {
		level: (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null,
		elevation: Number(t.level?.elevation?.bottom) || 0
	});
	async function x() {
		let e = m.value;
		return !e || !await _([], [e]) ? !1 : (t.clearSelection(), !0);
	}
	let S = p(.85), C = R(() => t.current?.regions ?? []), w = R(() => {
		let e = t.pickedThing?.startsWith("regions:") ? t.pickedThing.slice(8) : null, n = e ? C.value.find((t) => t._id === e) : void 0;
		return n && Ry(n) ? n : null;
	}), T = R(() => Ry(w.value));
	async function E(e, n = [], i = !1) {
		if (t.readOnly) return !1;
		try {
			return await t.applySceneBatch("regions", {
				put: e,
				remove: n
			}, { canvas: i }), !0;
		} catch (e) {
			return r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let D = R(() => {
		let e = Vy(w.value);
		if (!e || !t.current) return null;
		let n = Ie(t.asWritten(t.current));
		return e.map(([e, t]) => [e - n.x, t - n.y]);
	}), O = F(null), ee = (e) => {
		if (!w.value || !t.current) return Promise.resolve(!1);
		let n = Ie(t.asWritten(t.current));
		return E([Hy(w.value, e.map((e) => [e[0] + n.x, e[1] + n.y]))]);
	}, te = (e) => w.value ? E([zy(w.value, e)]) : Promise.resolve(!1);
	async function ne(e) {
		let n = C.value.filter((e) => Ry(e)).length + 1, r = By({
			region: o(),
			behavior: o()
		}, e, S.value, `明暗区 ${n}`, (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null);
		return await E([r], [], !0) ? r._id : null;
	}
	async function re() {
		let e = w.value;
		return !e || !await E([], [e._id]) ? !1 : (t.clearSelection(), !0);
	}
	return {
		zonePen: S,
		regions: C,
		zoneDoc: w,
		selectedZone: T,
		zoneRing: D,
		zonePreview: O,
		reshapeZone: ee,
		changeZone: te,
		addZone: ne,
		removeZone: re,
		presets: i,
		penId: a,
		pen: s,
		units: c,
		pxPerUnit: l,
		preview: d,
		lights: f,
		selectedId: m,
		selected: h,
		presetOfSelected: g,
		change: v,
		write: _,
		usePreset: y,
		make: b,
		remove: x
	};
}), ib = m("map-tools", () => {
	let e = u(), t = gr(), n = te(), r = qe(), i = xt({
		mode: "none",
		phase: "loading",
		viewportReady: !1,
		hasVector: !1,
		canvasW: 0,
		narrow: !1
	}), o = F(null), s = R(() => e.current?.width ?? 0), c = R(() => {
		let t = e.base.kind;
		return i.mode === "base" && i.phase === "ready" && (t === "image" || t === "canvas") && !!e.current?.width && !!e.current.height;
	});
	function l(n) {
		let r = (e) => ({
			ok: !1,
			reason: e
		});
		if (t.onMap) return r("正在挑东西，先收尾或取消");
		if (i.mode === "blank" && n === "draw") return e.readOnly ? r(kg) : e.current?.width && e.current.height ? {
			ok: !0,
			reason: ""
		} : r(Dg);
		if (i.mode !== "base") return r(Dg);
		let a = !!(e.current?.width && e.current.height);
		return i.phase === "unsupported" && !i.hasVector && !(n === "draw" && a) ? r(Og) : n === "measure" ? i.viewportReady ? {
			ok: !0,
			reason: ""
		} : r(Dg) : e.readOnly ? r(n === "draw" ? kg : Ag) : n === "draw" ? a ? {
			ok: !0,
			reason: ""
		} : r(jg) : c.value ? {
			ok: !0,
			reason: ""
		} : r(Mg);
	}
	let d = R(() => Lh($h)), f = R(() => Rh($h, $h.activeToolSetId)), m = R(() => f.value.tools.map(Oh)), h = (e) => {
		d.value.some((t) => t.id === e) && eg({
			...$h,
			activeToolSetId: e
		});
	}, g = p(null), v = p(!1), y = p(0), b = xt({
		measure: !0,
		draw: !1,
		grid: !1
	}), x = R(() => !!g.value && !b[g.value]), S = () => {
		g.value && (b[g.value] = !b[g.value]);
	}, w = p([]), T = p([]), E = p(!1), D = p(null), O = p(void 0), ee = p("center"), ne = R(() => e.gridOn), re = R(() => !!ne.value), ae = R(() => re.value ? ee.value : "free");
	function k(e) {
		e !== "free" && !re.value ? r.push("info", Ng) : ee.value = e;
	}
	function oe(e) {
		let t = ne.value;
		return ae.value === "free" || !t ? e : Tt(t, e, ae.value);
	}
	let se = R(() => !E.value && D.value && w.value.length ? [...w.value, D.value] : w.value);
	function ce(t) {
		let n = Ne(e.sceneObjects.paint.filter((e) => e.collection === "tokens"), t.x, t.y, 0)[0], r = n && e.current ? tt().spot(e.current._id, n.id)?.token : null;
		return r ? Number(r.elevation ?? 0) : ie(e.current, e.level?._id);
	}
	let le = R(() => oy(se.value, ne.value, s.value, O.value, se.value.length > 1 ? {
		from: ce(se.value[0]),
		to: ce(se.value.at(-1))
	} : null)), A = R(() => g.value === "measure" && w.value.length > 0 && !E.value), ue = R(() => Math.max(0, w.value.length - 1)), de = 0;
	Ce([se, ne], async () => {
		let t = ++de, n = ne.value, r = e.measureRule;
		if (!n || !r || se.value.length < 2) O.value = void 0;
		else try {
			let e = await r(n, se.value);
			t === de && (O.value = e);
		} catch {
			t === de && (O.value = void 0);
		}
	});
	function fe() {
		w.value = [], T.value = [], E.value = !1, D.value = null, O.value = void 0;
	}
	let pe = (e) => {
		D.value = oe(e);
	};
	function me(e) {
		let t = oe(e);
		T.value = [], E.value ? (w.value = [t], E.value = !1) : w.value = [...w.value, t];
	}
	function he(e) {
		T.value = [], E.value = !1, w.value = [oe(e)];
	}
	function ge(e) {
		if (!w.value.length) return;
		let t = oe(e);
		w.value = [w.value[0], t], T.value = [], E.value = !0, D.value = null;
	}
	function _e() {
		let e = w.value[w.value.length - 1];
		e && (T.value = [...T.value, e], w.value = w.value.slice(0, -1), E.value = !1, D.value = null);
	}
	function ve() {
		let e = T.value[T.value.length - 1];
		e && (T.value = T.value.slice(0, -1), w.value = [...w.value, e]);
	}
	let be = () => {
		w.value.length >= 2 && (E.value = !0, T.value = [], D.value = null);
	}, xe = R(() => w.value.length > 0), Se = R(() => T.value.length > 0), j = p("area"), M = p("area"), we = p(null), Te = F(null), De = xt({
		point: "common",
		line: "common",
		area: "common"
	}), Oe = xt({
		point: {},
		line: {},
		area: {}
	}), Ae = (e) => T_(e, De[e], st(e)), Me = (e) => {
		let t = Ae(e);
		return t.find((t) => t.name === Oe[e][De[e]]) ?? t[0] ?? null;
	}, N = xt({
		point: R(() => Me("point")?.name ?? ""),
		line: R(() => Me("line")?.name ?? ""),
		area: R(() => Me("area")?.name ?? "")
	}), Pe = xt({
		point: M_("point"),
		line: M_("line"),
		area: M_("area")
	}), Ie = R(() => Pe.point.icon ? "icon" : "dot"), Le = null, Re = "trpg-map-pen-icons", ze = p((() => {
		try {
			let e = JSON.parse(localStorage.getItem(Re) ?? "[]");
			return Array.isArray(e) ? e.map(ye).filter((e) => !!e).slice(0, 5) : [];
		} catch {
			return [];
		}
	})());
	function Be(e) {
		if (!e) Pe.point.icon && (Le = Pe.point.icon), delete Pe.point.icon;
		else {
			Pe.point.icon = e, Le = e, ze.value = [e, ...ze.value.filter((t) => t.src !== e.src)].slice(0, 5);
			try {
				localStorage.setItem(Re, JSON.stringify(ze.value));
			} catch {}
		}
	}
	function Ve() {
		return Le ? (Pe.point.icon = Le, !0) : !1;
	}
	let He = R(() => {
		let t = N.point, n = E_("point", t), r = e.sceneLayers.find((e) => e.origin?.type === "drawn" && e.kind === n), i = r ? ye(r.style.categoryIcons?.[t]) : void 0;
		return i ? {
			name: t,
			icon: i
		} : null;
	}), Ue = xt({
		point: [],
		line: [],
		area: []
	}), Ge = p(!1), Ke = p(!0), P = B_(e, kc), Ye = p("line"), Xe = R(() => g.value === "draw" && j.value === "line" ? Me("line")?.wall ?? null : null), Ze = R(() => Ye.value === "free" && !z_(Xe.value) && g.value === "draw" && j.value === "line"), Qe = p(!1), $e = R(() => g.value === "draw" && (!!Xe.value || j.value === "select" && Qe.value)), et = 1, I = p([]), L = p([]), nt = p(!1), rt = p(null), it = R(() => Ke.value && re.value), at = R(() => g.value === "draw" && j.value !== "select" && j.value !== "tile" && j.value !== "light" && M.value !== "point" ? I.value.length : 0), ot = R(() => e.allLayers.filter((e) => e.origin?.type === "drawn").flatMap((e) => e.features.map((t) => ({
		kind: O_(t.geometry),
		category: vt(e, t),
		difficult: t.properties[Ms] === !0
	})))), st = (e) => {
		let t = k_(e, ot.value);
		return [...t, ...Ue[e].filter((n) => !t.includes(n) && !y_[e].some((e) => e.name === n))];
	}, ct = (e) => [...y_[e].map((e) => e.name), ...st(e)];
	function lt(e) {
		e && !re.value ? r.push("info", Ng) : Ke.value = e;
	}
	let ut = () => lt(!it.value), dt = (e) => re.value && Ke.value !== e;
	function ft(e) {
		j.value !== e && (Mt(() => ft(e)) || (at.value > 0 && Rn(Pg), Qe.value = e === "select" && !!Xe.value, P.clear(), I.value = [], L.value = [], H.value = null, Ge.value = !1, j.value = e, e !== "select" && e !== "tile" && e !== "light" && (M.value = e)));
	}
	function pt(e, t) {
		let n = [De[e], ...w_(e)].find((n) => T_(e, n, st(e)).some((e) => e.name === t));
		!n || n === De[e] && Me(e)?.name === t || e === M.value && Mt(() => pt(e, t)) || ht(e, () => {
			De[e] = n, Oe[e][n] = t;
		});
	}
	function mt(e, t) {
		De[e] !== t && (e === M.value && Mt(() => mt(e, t)) || ht(e, () => {
			De[e] = t, Ge.value = !1;
		}));
	}
	function ht(e, t) {
		let n = Me(e)?.wall;
		t();
		let r = Me(e)?.wall;
		e === M.value && n !== r && ((n || r) && I.value.length && (Rn(Pg), I.value = [], L.value = []), P.clear());
	}
	let gt = (e, t) => {
		Object.assign(Pe[e], t);
	}, _t = () => {
		Ge.value = !0;
	}, yt = () => {
		Ge.value = !1;
	};
	function bt(e, t) {
		let n = D_(t);
		return n ? (ct(e).includes(n) || (Ue[e] = [...Ue[e], n]), Ge.value = !1, n) : null;
	}
	function St(e) {
		let t = bt(M.value, e);
		if (!t) return;
		let n = M.value, r = y_[n].some((e) => e.name === t) ? "common" : "custom";
		De[n] = r, Oe[n][r] = t;
	}
	function wt(t) {
		let n = e.current, r = e.level;
		if (!n) return [];
		let i = r && e.levels.length > 1 ? r._id : void 0, a = e.allLayers.find((e) => e.scene === n._id && e.level === i && e.source?.key === `drawn:${t}`);
		return a ? a.features.map((e) => String(e.properties?.name ?? "")) : [];
	}
	function Et(e) {
		ft("select"), rt.value = null, D.value = null, nt.value = !1, xn(e);
	}
	function Dt(e, t) {
		let n = L_(ne.value, e, it.value, t);
		return nt.value = n.snapped, n.pt;
	}
	function Ot(e, t, n) {
		et = n;
		let r = Xe.value;
		if (!r) return Dt(e, t);
		let i = P.snap(e, r, {
			alt: t,
			zoom: n,
			grid: it.value,
			chain: I.value
		});
		return nt.value = !t && i !== e, i;
	}
	let kt = !1, At = null, jt = () => !!P.origin.value && !z_(P.origin.value.preset) && I.value.length >= 2;
	function Mt(e) {
		return jt() ? (Yt().then((t) => {
			t && e();
		}), !0) : !1;
	}
	let Nt = F(null), Pt = F(null), Ft = R(() => g.value === "draw" && j.value === "line" && z_(Xe.value) ? Xe.value : null), It = R(() => Ze.value || !!Ft.value), Lt = () => P.origin.value ?? (e.current ? {
		scene: e.current._id,
		level: e.level?._id ?? null
	} : null), Rt = (e, t) => ({
		at: e,
		tolerance: 12 / et,
		grid: it.value && !t
	}), zt = R(() => {
		let e = Ft.value, t = Lt(), n = Pt.value, r = Nt.value, i = I.value[0];
		if (!e || !t) return null;
		let a;
		if (n) a = {
			from: Ot(n.from, n.alt, et),
			to: Ot(n.to, n.alt, et)
		};
		else if (!r) return null;
		else if (i) a = {
			from: i,
			to: Ot(r.p, r.alt, et)
		};
		else if (r.alt) return null;
		else a = { at: r.p };
		let o = kc().previewDoorway(a, e, Rt(t, !!(n?.alt ?? r?.alt)));
		return o ? "error" in o ? {
			...o.ghost,
			taken: [],
			why: vs[o.error]
		} : {
			...o.door,
			taken: o.path ?? [],
			why: ""
		} : null;
	});
	async function Bt(e, t) {
		let n = P.origin.value;
		if (n && !kt && z_(n.preset)) {
			kt = !0;
			try {
				let r = await kc().addDoorway(e, n.preset, {
					...Rt(n, t),
					locked: P.options.locked
				});
				if (!r) return;
				if ("error" in r) {
					r.error !== "failed" && (P.note.value = vs[r.error]);
					return;
				}
				I.value = [], L.value = [], P.clear(), Zt(r.id);
			} finally {
				kt = !1;
			}
		}
	}
	function Vt(e, t, n) {
		P.note.value = "";
		let r = I.value[0];
		if (r) {
			let n = Ot(e, t, et);
			Math.hypot(n.x - r.x, n.y - r.y) >= 2 && Bt({
				from: r,
				to: n
			}, t);
			return;
		}
		P.begin(n);
		let i = Lt();
		!t && i && kc().previewDoorway({ at: e }, n, Rt(i, t)) ? Bt({ at: e }, t) : (L.value = [], I.value = [Ot(e, t, et)]);
	}
	function Ht(e, t, n) {
		let r = Ft.value;
		Pt.value = null, r && !kt && (P.note.value = "", P.begin(r), I.value = [], Bt({
			from: Ot(e, n, et),
			to: Ot(t, n, et)
		}, n));
	}
	let Ut = "wall";
	Ce(Xe, (e) => {
		e && j.value === "line" && (Ut = e);
	});
	function Wt() {
		if (g.value !== "draw" && Un("draw"), g.value !== "draw") return;
		ft("line"), mt("line", "tactic");
		let e = Ae("line").find((e) => e.wall === Ut);
		e && pt("line", e.name);
	}
	let Gt = (e) => {
		r.push("info", vs[e]);
	}, z = R(() => Xe.value ? jt() : F_(M.value, at.value)), Kt = F(null), qt;
	function Jt(e) {
		Kt.value = [...e], clearTimeout(qt), qt = setTimeout(() => {
			Kt.value = null;
		}, 700);
	}
	function Yt() {
		return At ??= Xt().finally(() => {
			At = null;
		});
	}
	async function Xt() {
		let e = P.origin.value;
		if (!e || kt) return !1;
		let t = [...I.value];
		if (t.length < 2 || e.owner !== (We().owner?.ownerKey ?? "")) return I.value = [], L.value = [], P.clear(), t.length < 2;
		kt = !0;
		try {
			let n = e.preset === "oneway" ? P.options.side : void 0;
			return await kc().drawWalls(t, e.preset, {
				at: e,
				...n ? { side: n } : {},
				...P.options.height ? { height: P.options.height } : {}
			}) ? (I.value = [], L.value = [], P.clear(), P.options.continuous[De[M.value]] && Jt(t), !0) : !1;
		} finally {
			kt = !1;
		}
	}
	function Zt(t = "") {
		D.value = null, nt.value = !1, !P.options.continuous[De[M.value]] && (ft("select"), t && e.openSceneObject("walls", t));
	}
	function Qt(e, t, n) {
		if (Ze.value || kt) return;
		if (z_(n)) {
			et = t.zoom, Vt(e, t.alt, n);
			return;
		}
		let r = Ot(e, t.alt, t.zoom), i = I.value.at(-1);
		P.note.value = "", i ? Math.hypot(r.x - i.x, r.y - i.y) < 2 || (L.value = [], I.value.length >= 3 && t.toFirst !== null && R_(t.toFirst, t.touch) ? (I.value = [...I.value, I.value[0]], Yt().then((e) => {
			e && Zt();
		})) : I.value = [...I.value, r]) : (P.begin(n), L.value = [], I.value = [r]);
	}
	function $t(e, t) {
		let n = Xe.value, r = $o(e, 5 / t);
		r.length < 2 || kt || (n && P.begin(n), L.value = [], I.value = r, rn());
	}
	function en(e, t) {
		if (j.value === "select" || j.value === "tile" || j.value === "light") return;
		let n = Xe.value;
		if (n) {
			Qt(e, {
				...t,
				zoom: t.zoom ?? et
			}, n);
			return;
		}
		if (Ze.value) return;
		if (i.mode === "base" && !c.value) {
			r.push("info", `${jg}；现在只能画战术类型的墙`);
			return;
		}
		if (!Me(M.value)) {
			r.push("info", "先新建一个类型，再画");
			return;
		}
		let a = Dt(e, t.alt);
		M.value === "point" ? an(nn("point", [a]), [a]) : M.value === "area" && I.value.length >= 3 && t.toFirst !== null && R_(t.toFirst, t.touch) ? rn() : (L.value = [], I.value = [...I.value, a]);
	}
	let tn = (e) => {
		let t = JSON.parse(JSON.stringify(Pe[e]));
		return t.icon || delete t.icon, t;
	};
	function nn(t, n) {
		let i = Me(t);
		if (!i) return r.push("info", "先新建一个类型，再画"), null;
		let a = i.name, o = i.layer;
		if (i.darkness) return rb().addZone(n).then((t) => {
			t && (ft("select"), e.clearMulti(), e.openSceneObject("regions", t));
		}), null;
		try {
			let r = e.drawFeature(o, I_(t, n), {
				name: P_(N_(a), wt(o)),
				category: a,
				[je]: tn(t),
				...i.difficult ? { [Ms]: !0 } : {}
			});
			return e.select(o, r), r;
		} catch (e) {
			return r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), null;
		}
	}
	function rn() {
		let e = M.value;
		if (Xe.value) {
			jt() && Yt().then((e) => {
				e && Zt();
			});
			return;
		}
		if (e === "point" || j.value === "select" || j.value === "tile" || j.value === "light" || !F_(e, I.value.length)) return;
		let t = [...I.value], n = nn(e, t);
		I.value = [], L.value = [], an(n, e === "area" ? [...t, t[0]] : t);
	}
	function an(t, n) {
		t && (D.value = null, nt.value = !1, rt.value = null, P.options.continuous[De[M.value]] ? (e.clearSelection(), Jt(n)) : (ft("select"), xn(t), matchMedia("(pointer: coarse)").matches || (we.value = t)));
	}
	let on = () => {
		L.value = [...L.value, ...[...I.value].reverse()], I.value = [], P.note.value = "";
	};
	function sn() {
		let e = I.value[I.value.length - 1];
		e && (L.value = [...L.value, e], I.value = I.value.slice(0, -1));
	}
	function cn() {
		let e = L.value[L.value.length - 1];
		e && (L.value = L.value.slice(0, -1), I.value = [...I.value, e]);
	}
	function B() {
		let t = e.selected;
		t && t.kind !== "party" && t.id.includes("/") && !e.featureAt(t.id) && e.clearSelection();
	}
	function ln(e) {
		let t = (e) => e.slice(0, Math.max(0, e.indexOf("/"))), n = H.value;
		e.key && n && t(e.key) !== t(n) && e.key.slice(t(e.key).length) === n.slice(t(n).length) && (H.value = e.key);
		for (let t of e.notes) r.push("info", t);
	}
	let V = (e) => {
		if (H.value && e.length) {
			let t = H.value;
			for (let [n, r] of e) t = t.split(n).join(r);
			H.value = t;
		}
	};
	async function un() {
		try {
			V((await e.undoDraw()).rekeyed);
		} catch (e) {
			r.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function dn() {
		try {
			V((await e.redoDraw()).rekeyed);
		} catch (e) {
			r.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function fn() {
		I.value.length ? sn() : (L.value = [], await un(), B());
	}
	async function pn() {
		L.value.length ? cn() : I.value.length || (await dn(), B());
	}
	let mn = R(() => I.value.length > 0 || e.drawHistory.past.length > 0), hn = R(() => L.value.length > 0 || I.value.length === 0 && e.drawHistory.future.length > 0), H = p(null), gn = p(null), _n = p(!1), vn = p(!1);
	Ce(H, () => {
		gn.value = null;
	});
	let yn = R(() => {
		let t = H.value, n = t ? e.featureAt(t) : null;
		return !t || !n ? null : {
			key: t,
			kind: O_(n.feature.geometry),
			name: Fe(n.layer, n.feature) || "未命名",
			layerName: n.layer.name,
			moved: e.featureMoved(t),
			hasNote: C(n.feature.properties.note).length > 0,
			style: Je(n.feature.properties._style) ?? {},
			follow: _(n.layer, n.feature, r_(e.sceneLayers).get(n.layer.id) ?? e_[0])
		};
	});
	Ce(yn, (e) => {
		H.value && !e && (H.value = null);
	});
	let bn = (t) => {
		g.value === "draw" && j.value === "select" && (H.value = null, e.select("tile", t));
	}, xn = (t) => {
		if (g.value !== "draw" || j.value !== "select") return;
		H.value = t;
		let n = t ? e.featureAt(t) : null;
		t && n ? e.select(Ee(n.layer), t) : e.clearSelection();
	};
	Ce(() => e.selected?.id ?? null, (t) => {
		if (g.value !== "draw" || j.value !== "select") return;
		let n = t ? e.paneOf(e.selected) : null, r = n?.kind === "feature" ? n.id : null;
		H.value !== r && (H.value = r);
	});
	let Sn = R(() => j.value === "select" ? yn.value?.kind ?? null : M.value);
	function Cn(t, n) {
		try {
			ln(e.editFeatureProps(t, { [je]: n }));
		} catch (e) {
			r.push("error", `没能改外观：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function wn(t) {
		let n = e.featureAt(t), r = e.base;
		if (!n || !r || !n.feature.geometry) return null;
		let i = a(r, n.layer);
		return i ? {
			geometry: n.feature.geometry,
			toPx: i,
			fromPx: Ct(r, n.layer)
		} : null;
	}
	function Tn(t, n) {
		try {
			ln(e.reshapeFeature(t, n));
		} catch (e) {
			r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function En() {
		let t = H.value;
		if (t && yn.value?.moved) try {
			ln(e.restoreFeatureAt(t));
		} catch (e) {
			r.push("error", `没能恢复：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	let Dn = 0, On = () => {
		Dn &&= (r.dismiss(Dn), 0);
	};
	function kn(t) {
		let n = e.featureAt(t);
		if (!n || e.readOnly) return;
		let i = Fe(n.layer, n.feature) || "未命名", a = C(n.feature.properties.note).length > 0, o = e.heldOf({
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}), s = o.map((e) => e.note).filter((t) => e.visibleById.has(t)), c = (n) => {
			let o = e.undoMark();
			try {
				e.deleteFeatureAt(t, { withNotes: n });
			} catch (e) {
				r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			H.value === t && (H.value = null), On(), e.undoToast(Ig(i, a && !n), o, s.length && !n ? { actions: [{
				label: "看笔记",
				run: () => e.spotNotes(s)
			}] } : {});
		};
		!o.length && !a ? c(!1) : Eh([{
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}], `删除「${i}」？`, c).catch((e) => r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	async function An() {
		let t = e.multi.length;
		if (e.readOnly || t < 2) return;
		if (e.multi.some((e) => e.kind === "wall")) {
			e.multi.every((e) => e.kind === "wall") && await Py().remove();
			return;
		}
		let n = e.current?._id ?? "";
		await Eh(e.multi.map((e) => e.kind === "tile" ? {
			kind: "embedded",
			scene: n,
			field: "tiles",
			id: e.id
		} : {
			kind: "feature",
			layer: e.id.slice(0, e.id.indexOf("/")),
			feature: e.id.slice(e.id.indexOf("/") + 1)
		}), `删除 ${t} 个？`, async (n) => {
			let i = e.undoMark();
			try {
				await e.batchDelete({ withNotes: n });
			} catch (e) {
				r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			On(), e.undoToast(`已删除 ${t} 个`, i);
		}).catch((e) => r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	function jn(t) {
		if (!e.featureAt(t) || e.readOnly || (g.value !== "draw" && Un("draw"), g.value !== "draw")) return;
		ft("select"), xn(t);
		let n = e.featurePoint(t);
		n && e.focusOn(n);
	}
	function Mn(t) {
		e.readOnly || (g.value !== "draw" && Un("draw"), g.value === "draw" && (ft("select"), Qe.value = !0, Py().select(t)));
	}
	function Nn(t) {
		e.readOnly || (g.value !== "draw" && Un("draw"), g.value === "draw" && (ft("select"), e.clearMulti(), e.openSceneObject("lights", t)));
	}
	function Pn(t) {
		e.readOnly || (g.value !== "draw" && Un("draw"), g.value === "draw" && (ft("select"), bn(t)));
	}
	function Fn(t) {
		if (!e.readOnly) try {
			let n = e.undoMark(), i = e.duplicate(t.map((e) => ({
				kind: "feature",
				id: e
			})));
			for (let e of i.notes) r.push("info", e);
			let a = i.keys[0] ? e.featureAt(i.keys[0]) : null;
			i.keys.length === 1 && a ? g.value === "draw" && j.value === "select" ? xn(i.keys[0]) : e.select(Ee(a.layer), i.keys[0]) : e.setMulti(i.keys.map((e) => ({
				kind: "feature",
				id: e
			}))), e.undoToast(i.keys.length === 1 ? "已复制" : `已复制 ${i.keys.length} 个`, n);
		} catch (e) {
			r.push("error", `没能复制：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function In() {
		H.value && kn(H.value);
	}
	function Ln() {
		let e = H.value, t = gn.value, n = e ? wn(e) : null;
		if (!e || t === null || !n || !n.fromPx) return;
		let i = zr(n.geometry, t === "" ? [] : t.split(",").map(Number));
		"refused" in i ? r.push("info", i.refused) : (gn.value = null, Tn(e, i.geometry));
	}
	let U = ry({
		active: () => g.value === "grid",
		narrow: () => i.narrow,
		focus: (e, t, n) => {
			let r = o.value;
			r && !r.enlarge(t, 40, 48, e, n) && r.reveal(e, n);
		},
		fold: (e) => {
			b.grid = e;
		},
		exit: () => Vn()
	}), W = R(() => at.value > 0 ? "stroke" : g.value === "grid" && U.touched.value ? "grid" : null), Rn = (e) => {
		r.push("info", e, { ms: 2e3 });
	};
	function zn() {
		if (Mt(zn)) return;
		let e = W.value;
		Vn(), e === "stroke" ? Rn(Pg) : e === "grid" && Rn(Fg);
	}
	function Bn() {
		fe(), P.clear(), Qe.value = !1, I.value = [], L.value = [], H.value = null, Ge.value = !1, Ue.point = [], Ue.line = [], Ue.area = [], nt.value = !1, rt.value = null, v.value = !1, g.value === "grid" && U.leave();
	}
	function Vn() {
		g.value && (Bn(), On(), g.value = null, e.local && (e.local.ui.tool = null), e.toolGate = null);
	}
	function Hn(t) {
		l(t).ok && e.local && (e.local.ui.picking && e.stopPicking(), Bn(), g.value = t, e.local.ui.tool = t, e.toolGate = Gn, t === "grid" && U.enter());
	}
	function Un(e) {
		if (g.value === e || !l(e).ok || Mt(() => Un(e))) return;
		let t = W.value;
		g.value &&= (Bn(), On(), null), Hn(e), t === "stroke" ? Rn(Pg) : t === "grid" && Rn(Fg);
	}
	function Wn() {
		if (Mt(Wn)) return;
		let e = W.value;
		Vn(), e === "stroke" && Rn(Pg);
	}
	function Gn(e, t) {
		let n = g.value;
		return n ? Mt(e) ? !1 : t === "level" ? n === "grid" ? (U.stopAuto(), !0) : n === "measure" ? (fe(), !0) : (H.value = null, at.value > 0 && (I.value = [], L.value = [], Rn(Pg)), !0) : (zn(), !0) : !0;
	}
	Ce(() => e.current?._id, () => {
		g.value && zn();
	}), Ce(() => g.value && i.phase !== "loading" ? l(g.value) : null, (e) => {
		e && !e.ok && zn();
	});
	let Kn = (e) => {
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
	function qn(e) {
		e.code === "Space" && (v.value = !1);
	}
	function Jn(t, n, r) {
		if (n === "Escape") return e.local?.ui.picking ? (e.stopPicking(), !0) : dy() ? !0 : e.selected ? (e.clearSelection(), !0) : !1;
		if (n === "Delete" && !r) {
			let t = e.selected;
			return !t || t.kind === "party" || !t.id.includes("/") || !e.featureAt(t.id) || e.readOnly ? !1 : (kn(t.id), !0);
		}
		return r && n.toLowerCase() === "z" ? t.shiftKey ? e.drawHistory.future.length ? (dn().then(B), !0) : !1 : e.drawHistory.past.length ? (e.undoDraw().then(B), !0) : !1 : r && n.toLowerCase() === "y" && e.drawHistory.future.length ? (dn().then(B), !0) : !1;
	}
	function Yn(r) {
		if (r.defaultPrevented || n.isOpen || Kn(r)) return !1;
		let i = r.key;
		if (t.onMap) return i !== "Escape" || r.isComposing || r.keyCode === 229 ? !1 : (e.overlapCard ? e.closeOverlap() : t.cancel(), !0);
		let a = r.ctrlKey || r.metaKey;
		if (e.multi.length >= 2 && !a && !r.altKey && (i === "Escape" || i === "Delete" || i === "Backspace")) return i === "Escape" ? (e.clearMulti(), !0) : !e.readOnly && (An(), !0);
		let o = g.value;
		if (!o && hh(r)) return !0;
		if (!a && !r.altKey) {
			let t = i.length === 1 ? i.toLowerCase() : "", n = t ? {
				m: "measure",
				d: "draw",
				g: "grid"
			}[t] : void 0;
			if (n) return !m.value.some((e) => e.id === n) || !l(n).ok ? !1 : (o === n ? Wn() : Un(n), !0);
			if (t === "w") return !m.value.some((e) => e.id === "draw") || !l("draw").ok ? !1 : (o === "draw" && j.value === "line" && Xe.value ? Wn() : Wt(), !0);
			if (t === "v" && o === "draw") return ft("select"), !0;
			if (t === "t" && o === "draw" && !e.readOnly) return ft("tile"), !0;
		}
		if (!o) return Jn(r, i, a);
		if (o === "draw" && Ny().onKey(r)) return !0;
		if (o === "draw" && j.value === "select" && rb().selectedZone && (i === "Delete" || i === "Backspace")) return rb().removeZone(), !0;
		if (o === "draw" && j.value === "select" && rb().selectedId && (i === "Delete" || i === "Backspace")) return rb().remove(), !0;
		if (o === "draw" && j.value === "select" && Py().ids.length) {
			let e = Py();
			if (a && !r.shiftKey && i.toLowerCase() === "d") return r.preventDefault(), e.copy(), !0;
			if (i === "Delete" || i === "Backspace") return e.remove(), !0;
			if (i === "Escape") return e.select(null), !0;
		}
		if (o === "draw" && j.value === "select" && a && !r.shiftKey && i.toLowerCase() === "d") {
			r.preventDefault();
			let t = e.multi.length >= 2 ? e.multi.filter((e) => e.kind === "feature").map((e) => e.id) : H.value ? [H.value] : [];
			return t.length && Fn(t), !0;
		}
		if (r.code === "Space" && !a) return v.value = !0, !0;
		if (i === "Escape") return Ge.value ? (Ge.value = !1, !0) : o === "draw" && (j.value === "tile" || j.value === "light") ? (ft("select"), !0) : (o === "draw" && at.value ? on() : o === "draw" && gn.value !== null && yn.value?.kind !== "point" ? gn.value = null : o === "measure" && w.value.length ? fe() : Vn(), !0);
		if (i === "Enter") return o === "measure" && A.value ? (be(), !0) : o === "draw" && at.value ? (rn(), !0) : o === "grid" && (U.canApply.value && U.apply(), !0);
		if (i === "Backspace" || i === "Delete") return o === "measure" && i === "Backspace" && A.value ? (_e(), !0) : o === "draw" && at.value && i === "Backspace" ? (sn(), !0) : o === "draw" && j.value === "select" && H.value ? (gn.value === null ? In() : Ln(), !0) : i === "Backspace";
		if (a && i.toLowerCase() === "z") {
			let e = r.shiftKey;
			return o === "draw" ? (e ? pn() : fn(), !0) : o === "measure" ? (e ? ve() : _e(), !0) : (e ? U.redo() : U.undo(), !0);
		}
		return a && i.toLowerCase() === "y" ? o === "grid" ? (U.redo(), !0) : o === "draw" ? (pn(), !0) : o === "measure" && (ve(), !0) : !(o !== "grid" || a || !U.key(i, r.code, r.shiftKey, r.altKey));
	}
	let Xn = R(() => !!e.local?.ui.picking);
	return {
		env: i,
		setEnv: (e) => {
			Object.assign(i, e);
		},
		bridge: o,
		registerBridge: (e) => {
			o.value = e ? ke(e) : null;
		},
		availability: l,
		sets: d,
		activeSet: f,
		visibleTools: m,
		chooseSet: h,
		active: g,
		spaceDown: v,
		viewTick: y,
		benchFolded: b,
		benchOpen: x,
		toggleBench: S,
		partyLocked: R(() => !!g.value),
		mPts: w,
		mDone: E,
		hover: D,
		mLive: se,
		mText: le,
		mSnap: ee,
		mSnapEff: ae,
		mPending: A,
		mSegs: ue,
		canMeasureUndo: xe,
		canMeasureRedo: Se,
		setMeasureSnap: k,
		clearMeasure: fe,
		measureHover: pe,
		measureClick: me,
		measureBegin: he,
		measureDragEnd: ge,
		measureUndo: _e,
		measureRedo: ve,
		finishMeasure: be,
		dMode: j,
		dKind: M,
		born: we,
		dragging: Te,
		hoverPointKey: rt,
		pickExistingPoint: Et,
		benchKind: Sn,
		dType: N,
		dStyle: Pe,
		customOpen: Ge,
		drawnFound: ot,
		customTypes: st,
		typeNames: ct,
		dSet: De,
		setTypes: Ae,
		setType: pt,
		setTypeSet: mt,
		wallPen: P,
		wallPreset: Xe,
		dShape: Ye,
		freeDraw: Ze,
		showWalls: $e,
		penPoint: Ot,
		drawFreehand: $t,
		openingGhost: zt,
		pointer: Nt,
		doorDrag: Pt,
		dragDraw: It,
		dragOpening: Ht,
		wallNote: Gt,
		canFinishStroke: z,
		flash: Kt,
		setStyle: gt,
		penLook: Ie,
		penRecent: ze,
		penFollow: He,
		setPenIcon: Be,
		usePenIcon: Ve,
		openCustom: _t,
		closeCustom: yt,
		addDrawType: St,
		setSelStyle: Cn,
		snapOn: it,
		snapAvail: re,
		snapFor: dt,
		snapHit: nt,
		dPts: I,
		strokeN: at,
		toggleSnap: ut,
		setSnap: lt,
		setDrawMode: ft,
		drawClick: en,
		finishStroke: rn,
		cancelStroke: on,
		popPoint: sn,
		undoStep: fn,
		redoStep: pn,
		canUndo: mn,
		canRedo: hn,
		snapped: Dt,
		sel: H,
		selVertex: gn,
		boxMode: _n,
		addMode: vn,
		deleteMulti: An,
		editObject: jn,
		editWall: Mn,
		editLight: Nn,
		editTile: Pn,
		duplicateFeatures: Fn,
		deleteVertex: Ln,
		selInfo: yn,
		selectTile: bn,
		selectFeature: xn,
		selFrame: wn,
		commitReshape: Tn,
		restoreSelected: En,
		deleteSelected: In,
		deleteFeature: kn,
		placing: Xn,
		grid: U,
		calib: U.calib,
		calibText: U.calibText,
		hexText: U.hexText,
		calibErrors: U.errors,
		calibTouched: U.touched,
		canApply: U.canApply,
		preview: U.preview,
		previewStyle: U.previewStyle,
		lineColorId: U.lineColorId,
		moreOpen: U.moreOpen,
		img: U.img,
		filenameGrid: U.filenameGrid,
		gridShown: U.gridShown,
		setGridShown: U.setGridShown,
		setCalibField: U.setCalibField,
		setCalib: U.setCalib,
		dragAnchor: U.dragAnchor,
		setLineColor: U.setLineColor,
		cycleLineColor: U.cycleLineColor,
		toggleMore: U.toggleMore,
		resetCalib: U.reset,
		applyFilenameGrid: U.applyFilenameGrid,
		applyCalib: U.apply,
		pendingKind: W,
		select: Un,
		exit: Wn,
		forceExit: Vn,
		onKey: Yn,
		onKeyUp: qn
	};
});
export { r_ as $, Rl as $n, ri as $r, zh as $t, Kv as A, Mr as Ai, Np as An, fs as Ar, pg as At, g_ as B, kp as Bn, pa as Br, ug as Bt, ly as C, ai as Ci, Am as Cn, Pc as Cr, Eg as Ct, Gv as D, Ir as Di, Lp as Dn, Ps as Dr, Ug as Dt, ty as E, jr as Ei, Rp as En, Ms as Er, Xg as Et, uv as F, wr as Fi, fp as Fn, Do as Fr, Rg as Ft, O_ as G, $ as Gn, ra as Gr, $h as Gt, y_ as H, Dp as Hn, la as Hr, lg as Ht, tv as I, mr as Ii, gp as In, xo as Ir, Ng as It, e_ as J, sd as Jn, sa as Jr, Hh as Jt, w_ as K, Yd as Kn, da as Kr, Dh as Kt, Sv as L, pr as Li, pp as Ln, To as Lr, Jg as Lt, Hv as M, Tr as Mi, cp as Mn, gs as Mr, Hg as Mt, ev as N, xr as Ni, up as Nn, ns as Nr, Vg as Nt, qv as O, Lr as Oi, Ip as On, Ko as Or, Wg as Ot, Q_ as P, Rr as Pi, dp as Pn, Eo as Pr, Bg as Pt, h_ as Q, Il as Qn, ei as Qr, Rh as Qt, Cv as R, gr as Ri, mp as Rn, So as Rr, Yg as Rt, uy as S, oi as Si, Vm as Sn, Gc as Sr, wg as St, sy as T, Ar as Ti, Wp as Tn, kc as Tr, Qg as Tt, x_ as U, Cp as Un, aa as Ur, cg as Ut, __ as V, Op as Vn, fa as Vr, sg as Vt, D_ as W, op as Wn, ia as Wr, eg as Wt, s_ as X, Bl as Xn, Bi as Xr, qh as Xt, c_ as Y, od as Yn, Hi as Yr, Gh as Yt, u_ as Z, zl as Zn, Vi as Zr, Uh as Zt, Ay as _, fi as _i, qm as _n, cl as _r, vg as _t, Jy as a, Ur as ai, oh as an, Dl as ar, o_ as at, py as b, ui as bi, Jm as bn, Xc as br, Gg as bt, nb as c, Zr as ci, ih as cn, bl as cr, xg as ct, Py as d, Kr as di, Qm as dn, _l as dr, bg as dt, ti as ei, Kh as en, jl as er, i_ as et, Ny as f, Hr as fi, $m as fn, yl as fr, $g as ft, Ty as g, li as gi, Km as gn, fl as gr, Kg as gt, jy as h, Gr as hi, Ym as hn, ul as hr, qg as ht, Xy as i, Yr as ii, bh as in, wl as ir, l_ as it, Vv as j, Er as ji, lp as jn, rs as jr, zg as jt, Av as k, Pr as ki, Pp as kn, _s as kr, mg as kt, zy as l, Qr as li, ah as ln, xl as lr, Sg as lt, yy as m, si as mi, Bm as mn, pl as mr, yg as mt, rb as n, Wr as ni, Eh as nn, Al as nr, a_ as nt, Zy as o, qr as oi, nh as on, Ol as or, hg as ot, Oy as p, Xr as pi, eh as pn, hl as pr, Zg as pt, j_ as q, fd as qn, ua as qr, Wh as qt, qy as r, ii as ri, Th as rn, Cl as rr, f_ as rt, Yy as s, Vr as si, rh as sn, Tl as sr, gg as st, ib as t, Jr as ti, Oh as tn, Ml as tr, m_ as tt, Ry as u, ni as ui, th as un, Sl as ur, Lg as ut, gy as v, $r as vi, Zm as vn, nl as vr, _g as vt, cy as w, Nr as wi, Om as wn, jc as wr, Tg as wt, dy as x, ci as xi, Xm as xn, Yc as xr, Cg as xt, Ey as y, di as yi, Um as yn, al as yr, fg as yt, sv as z, hp as zn, bo as zr, dg as zt };
