import { $c as e, $l as t, $n as n, $o as r, Ar as i, Br as a, Bs as o, D as s, Dr as c, Er as l, Eu as u, Fo as d, Fr as f, Fs as p, Go as m, Gr as h, Gs as g, Gu as _, Ho as v, Hr as y, Hs as ee, Io as b, Ir as x, Is as S, Ji as C, Jr as w, Js as T, K as E, Ki as te, Ks as D, Ml as O, Mr as k, Ms as ne, Nc as A, Nr as re, Or as ie, Pi as ae, Pr as oe, Ps as se, Qc as j, Qn as ce, Qo as le, Qr as ue, R as de, Sr as fe, Tr as pe, Ts as me, Ur as he, Vo as ge, Vr as _e, W as ve, Wr as ye, Xc as be, Xo as xe, Xr as Se, Xt as Ce, Yc as M, Yr as N, Yu as P, Zc as F, Zn as we, Zo as Te, Zu as I, _r as Ee, al as De, cl as Oe, ds as ke, dt as Ae, ed as je, es as Me, fs as Ne, gr as Pe, hn as Fe, i as Ie, ir as Le, jr as Re, js as ze, kr as Be, mr as Ve, mt as He, mu as L, n as R, nn as Ue, ns as We, o as Ge, ol as Ke, pd as qe, po as Je, pr as Ye, ql as Xe, qr as Ze, qs as Qe, rd as $e, rn as et, rr as tt, sd as nt, t as rt, tr as it, ts as at, us as ot, vr as st, vs as ct, wr as lt, xr as ut, xu as dt, yr as ft, ys as pt, zc as mt, zr as ht } from "./Checkbox-LozrsZ1T.js";
import { f as gt } from "./data-OTiWca5F.js";
import { P as _t } from "./home-DeOFzppD.js";
import { $ as vt, At as yt, Bt as bt, C as xt, Ct as St, D as Ct, Dt as wt, Et as Tt, F as Et, Ft as Dt, Gt as Ot, H as kt, Ht as z, I as At, It as jt, J as Mt, K as Nt, Kt as Pt, L as Ft, Mt as It, N as Lt, O as Rt, Ot as zt, Q as Bt, Rt as Vt, St as Ht, T as Ut, Tt as Wt, U as Gt, Ut as Kt, V as qt, Vt as B, Wt as Jt, X as V, Z as Yt, _t as Xt, a as Zt, at as Qt, bt as $t, c as en, d as tn, ft as nn, g as rn, gt as an, h as on, ht as sn, it as cn, j as ln, jt as un, kt as dn, l as fn, lt as pn, m as mn, mt as hn, nt as gn, o as _n, p as vn, pt as yn, q as bn, r as xn, rt as Sn, s as Cn, st as wn, t as Tn, tt as En, u as Dn, ut as On, v as kn, vt as An, w as jn, x as Mn, xt as Nn, yt as Pn, z as Fn } from "./Image-BcYup0Pn.js";
import { C as In, D as Ln, E as Rn, F as zn, H as Bn, I as Vn, M as Hn, N as Un, O as Wn, V as H, a as Gn, c as Kn, f as qn, h as Jn, i as Yn, m as Xn, p as Zn, s as Qn, u as $n } from "./extent-D4JpcwEn.js";
// src/stores/pick.ts
function er(e) {
	if (e.to.kind === "note" || e.to.kind === "spot" || e.to.kind === "quick") throw Error(`「${e.name}」不能关联`);
	return e.to;
}
var tr = (e, t) => new Promise((n) => {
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
function nr(e) {
	let t = je(null), n = je([]), r = I(!1), i = I(""), a = I(""), o = I(!1), s = null;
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
	let p = M(() => new Set(n.value.map((e) => e.key))), m = M(() => t.value?.lost() ?? null), h = M(() => !!t.value && n.value.length > 0 && !r.value && !m.value);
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
	return dt([e.version, e.page], () => {
		t.value && u();
	}, { flush: "sync" }), dt(() => t.value?.has ? n.value.filter((e) => !t.value.has(e.key)) : [], (e) => {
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
var rr = ue("pick", () => nr({
	version: $e(Ie(), "contextVersion"),
	page: $e(E(), "page")
})), ir = (e) => Array.isArray(e) && typeof e[0] == "number", ar = (e) => e.type === "Polygon" || e.type === "MultiPolygon", or = (e) => JSON.parse(JSON.stringify(e));
function sr(e, t) {
	if (e.type === "GeometryCollection") return;
	let n = (r, i, a, o) => {
		ir(r) ? t(r, i, ar(e) && a >= 4 && o === a - 1) : Array.isArray(r) && r.forEach((e, t) => n(e, [...i, t], r.length, t));
	};
	n(e.coordinates, [], 0, 0);
}
function cr(e, t) {
	let n = [];
	return sr(e, (e, r, i) => {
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
function lr(e, t, n) {
	if (!t.length) return n;
	let r = e;
	for (let e = 0; e < t.length - 1; e++) r = r[t[e]];
	return r[t[t.length - 1]] = n, e;
}
var ur = (e, t) => t.reduce((e, t) => e[t], e);
function dr(e, t, n) {
	if (e.type === "GeometryCollection") return e;
	let r = or(e), i = [...n], a = lr(r.coordinates, t, i);
	if (ar(e) && t.length && t[t.length - 1] === 0) {
		let e = ur(a, t.slice(0, -1));
		e.length >= 4 && (e[e.length - 1] = [...n]);
	}
	return {
		...r,
		coordinates: a
	};
}
function fr(e, t, n, r, i) {
	if (e.type === "GeometryCollection") return {
		...e,
		geometries: e.geometries.map((e) => fr(e, t, n, r, i))
	};
	let a = or(e), o = a.coordinates, s = [];
	sr(e, (e, a) => {
		let [o, c] = r(e[0], e[1]), [l, u] = i(o + t, c + n);
		s.push([a, [
			l,
			u,
			...e.slice(2)
		]]);
	});
	let c = o;
	for (let [e, t] of s) c = lr(c, e, t);
	return {
		...a,
		coordinates: c
	};
}
function pr(e, t) {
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
var mr = (e, t, n) => {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((e.x - t[0]) * r + (e.y - t[1]) * i) / a)) : 0;
	return Math.hypot(e.x - (t[0] + o * r), e.y - (t[1] + o * i));
}, hr = (e, t) => {
	let n = !1;
	for (let r of t) for (let t = 0, i = r.length - 1; t < r.length; i = t++) {
		let [a, o] = r[t], [s, c] = r[i];
		o > e.y != c > e.y && e.x < (s - a) * (e.y - o) / (c - o) + a && (n = !n);
	}
	return n;
}, gr = (e) => {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return Math.abs(t / 2);
};
function _r(e, t, n, r = !1) {
	let i = (r ? 20 : 12) / (n || 1), a = null;
	for (let r of e.markers) {
		let e = Math.hypot(r.x - t.x, r.y - t.y);
		e <= (r.icon ? Math.max(i, (ot(ke(r.style, r.iconLevel)) + 3) / (n || 1)) : i) && (!a || e < a.d) && (a = {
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
function vr(e, t, n, r = !1) {
	let i = n || 1, a = (r ? 20 : 12) / i, o = (r ? 14 : 8) / i, s = e.markers.flatMap((e) => {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		return n <= (e.icon ? Math.max(a, (ot(ke(e.style, e.iconLevel)) + 3) / i) : a) ? [{
			key: e.key,
			d: n
		}] : [];
	}).sort((e, t) => e.d - t.d).map((e) => e.key), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set();
	for (let n of e.streets) for (let e = 1; e < n.points.length; e++) {
		let r = mr(t, n.points[e - 1], n.points[e]);
		r <= o && r < (c.get(n.key) ?? Infinity) && (c.set(n.key, r), n.name.trim() && l.add(n.key));
	}
	let u = [...c].sort((e, t) => e[1] - t[1]).map(([e]) => e), d = [];
	for (let n of e.regions) {
		if (!hr(t, n.geometry.type === "Polygon" ? n.geometry.coordinates : n.geometry.coordinates.flat())) continue;
		n.named !== !1 && l.add(n.key);
		let e = n.polygons.filter((e) => hr(t, [e])).map(gr).filter((e) => e > 0);
		d.push({
			key: n.key,
			a: Math.min(...e.length ? e : n.polygons.map(gr).filter((e) => e > 0), Infinity)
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
var yr = (e) => e.markers.length ? e.markers.length >= 2 ? e.markers : null : e.first.length >= 2 ? e.first : null, br = (e, t, n, r = !1) => vr(e, t, n, r).order[0] ?? null;
function xr(e, t, n, r = !1) {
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
function Sr(e) {
	if (e.type === "GeometryCollection" || e.type === "Point" || e.type === "MultiPoint") return [];
	let t = [], n = (r, i) => {
		Array.isArray(r) && (r.length && ir(r[0]) ? t.push({
			path: i,
			pos: r,
			ring: ar(e)
		}) : r.forEach((e, t) => n(e, [...i, t])));
	};
	return n(e.coordinates, []), t;
}
function Cr(e, t) {
	let n = [];
	for (let r of Sr(e)) for (let e = 0; e + 1 < r.pos.length; e++) {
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
function wr(e, t, n, r = !1) {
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
function Tr(e, t, n) {
	if (e.type === "GeometryCollection" || !t.length) return {
		geometry: e,
		ref: t
	};
	let r = or(e), i = ur(r.coordinates, t.slice(0, -1)), a = t[t.length - 1] + 1;
	return i.splice(a, 0, [...n]), {
		geometry: r,
		ref: [...t.slice(0, -1), a]
	};
}
function Er(e, t) {
	if (e.type === "GeometryCollection") return { refused: "这个形状比较复杂，只能整体移动" };
	if (e.type === "Point") return { refused: "点没有顶点可删，要删整个点请用「删除」" };
	let n = or(e);
	if (e.type === "MultiPoint") {
		let e = n.coordinates;
		return e.length < 2 ? { refused: "多点至少要留 1 个，要删整个请用「删除」" } : (e.splice(t[0], 1), { geometry: n });
	}
	let r = ur(n.coordinates, t.slice(0, -1)), i = t[t.length - 1];
	if (ar(e)) {
		if (r.length <= 4) return { refused: "面至少要 3 个点，不能再删了" };
		r.splice(i, 1), i === 0 && (r[r.length - 1] = [...r[0]]);
	} else {
		if (r.length <= 2) return { refused: "线至少要 2 个点，不能再删了" };
		r.splice(i, 1);
	}
	return { geometry: n };
}
// src/core/map/elevation.ts
function Dr(e, t) {
	let n = gt(e).find((e) => e._id === t);
	return Number(n?.elevation?.bottom) || 0;
}
var Or = (e, t, n) => (Number(e) || 0) - t + n, kr = (e) => e > 0 ? `↑${e}` : e < 0 ? `↓${-e}` : "";
function Ar(e, t) {
	let n = e.trim().replace(/−/g, "-");
	return /^(=-?|[+-])?\d+(\.\d+)?$/.test(n) ? n.startsWith("=") ? Number(n.slice(1)) : /^[+-]/.test(n) ? t + Number(n) : Number(n) : null;
}
// src/core/map/vendor/atlas-lighting/app/lighting/segments.ts
function jr(e) {
	return [
		e.p1.x,
		e.p1.y,
		e.p2.x,
		e.p2.y
	];
}
function Mr(e, t, [n, r, i, a]) {
	let o = i - n, s = a - r, c = Math.max(0, Math.min(1, ((e - n) * o + (t - r) * s) / Math.max(o * o + s * s, 1e-9)));
	return Math.hypot(e - n - o * c, t - r - s * c);
}
function Nr(e, t, n, r, [i, a, o, s]) {
	let c = n - e, l = r - t, u = o - i, d = s - a, f = c * d - l * u;
	if (Math.abs(f) < 1e-12) return !1;
	let p = ((i - e) * d - (a - t) * u) / f, m = ((i - e) * l - (a - t) * c) / f;
	return p > 1e-6 && p <= 1 && m >= 0 && m <= 1;
}
function Pr(e, t) {
	return e.blocks === void 0 || e.blocks === t;
}
function Fr(e) {
	return (e.type === "door" || e.type === "secret-door") && !(e.closed ?? !0) || e.p1.x === e.p2.x && e.p1.y === e.p2.y;
}
function Ir(e) {
	return e.blocks === "movement" || Fr(e);
}
function Lr(e, t) {
	let n = [], r = [], i = [];
	for (let a of e) Ir(a) || t && !Pr(a, t) || (a.limited ? i.push(a) : a.direction || a.seeThrough ? r.push(a) : n.push(jr(a)));
	return {
		twoWay: n,
		oneWay: r,
		limited: i
	};
}
function Rr({ twoWay: e, oneWay: t }) {
	return [...e, ...t.map(jr)];
}
function zr(e) {
	return [...Rr(e), ...e.limited.map(jr)];
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEdits.ts
var Br = .25;
function Vr(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = n * n + r * r;
	return i === 0 ? null : ((t.x - e.p1.x) * n + (t.y - e.p1.y) * r) / i;
}
function Hr(e, t, n) {
	if (e <= 0) return [0, 1];
	let r = Math.min(1, n / e), i = Math.min(1 - r, Math.max(0, t - r / 2)), a = i + r, o = n * Br / e;
	return [i < o ? 0 : i, 1 - a < o ? 1 : a];
}
function Ur(e, t) {
	if (e.length <= 2) return [...e];
	let n = e[0], r = e[e.length - 1], i = 0, a = 0;
	for (let t = 1; t < e.length - 1; t++) {
		let o = Math.sqrt(pe(e[t], n, r));
		o > i && (i = o, a = t);
	}
	if (i <= t) return [n, r];
	let o = Ur(e.slice(0, a + 1), t), s = Ur(e.slice(a), t);
	return [...o.slice(0, -1), ...s];
}
// src/core/map/vendor/atlas-lighting/app/utils/guards.ts
function Wr(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var Gr = 4096, Kr = 1 << 17, qr = .3, Jr = 2.4;
function Yr(e, t, n) {
	let r = Math.min(e, t * .7), i = Math.min(1, Math.max(0, (t - n) / Math.max(t - r, .001)));
	return (i * (2 - i)) ** (1.5 * Jr);
}
var Xr = .4, Zr = {
	bright: 1.25,
	dim: .4
}, Qr = .9, $r = { reach: .35 }, ei = .5, ti = .12, ni = .55;
function ri(e) {
	return qr * e;
}
var ii = .25, ai = {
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
}, oi = {
	share: .4,
	cells: 3,
	level: .4,
	fade: .6,
	blur: .1
}, si = {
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
}, ci = {
	gain: .8,
	size: .25
};
function li(e, t = Gr) {
	return Math.max(2, Math.max(e.width, e.height) / t);
}
function ui(e) {
	return Math.max(3, e * Math.SQRT2 + .01);
}
function di(e) {
	return e * .75;
}
function fi(e) {
	return 1.5 * e;
}
function pi(e) {
	return ui(e) + di(e);
}
function mi(e) {
	return ui(e) + di(e) + e;
}
function hi(e) {
	return ui(e) + di(e) + 5 * e;
}
function gi(e) {
	return 2 * (ui(e) + di(e)) + 2 * e;
}
var _i = gi(2), vi = {
	together: () => !1,
	points: []
};
function yi(e) {
	if (e.length < 2) return vi;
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
		for (let n = e + 1; n < i.length && i[n].minX <= t.maxX + _i; n++) {
			let e = i[n];
			if (e.minY > t.maxY + _i || e.maxY < t.minY - _i) continue;
			let a = bi(t.wall, e.wall), o = a && bi(e.wall, t.wall);
			a && o && !Si(t.wall, e.wall) && (r(t.wall, e.wall, a), r(e.wall, t.wall, o));
		}
	}
	let a = (e, t) => !!e && t >= e[0] - 1e-9 && t <= e[1] + 1e-9;
	return {
		together: (e, n, r, i) => a(t.get(e)?.get(r), n) && a(t.get(r)?.get(e), i),
		points: n
	};
}
function bi(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(i, a), s = Infinity, c = -Infinity, l = (e, t) => {
		e > t || t < 0 || e > 1 || (s = Math.min(s, Math.max(0, e)), c = Math.max(c, Math.min(1, t)));
	};
	for (let i of [t.p1, t.p2]) {
		let t = n * n + r * r, a = 2 * ((e.p1.x - i.x) * n + (e.p1.y - i.y) * r), o = (e.p1.x - i.x) ** 2 + (e.p1.y - i.y) ** 2 - _i ** 2, s = a * a - 4 * t * o;
		t > 0 && s >= 0 && l((-a - Math.sqrt(s)) / (2 * t), (-a + Math.sqrt(s)) / (2 * t));
	}
	if (o > 0) {
		let s = xi(((e.p1.x - t.p1.x) * -a + (e.p1.y - t.p1.y) * i) / o, (n * -a + r * i) / o, -_i, _i), c = xi(((e.p1.x - t.p1.x) * i + (e.p1.y - t.p1.y) * a) / o, (n * i + r * a) / o, 0, o);
		s && c && l(Math.max(s[0], c[0]), Math.min(s[1], c[1]));
	}
	return s <= c ? [s, c] : null;
}
function xi(e, t, n, r) {
	if (Math.abs(t) < 1e-12) return e >= n && e <= r ? [-Infinity, Infinity] : null;
	let i = (n - e) / t, a = (r - e) / t;
	return [Math.min(i, a), Math.max(i, a)];
}
function Si(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < 1e-10) return !1;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 && [e.p1, e.p2].every((e) => Ci(e, t)) && [t.p1, t.p2].every((t) => Ci(t, e));
}
function Ci(e, t) {
	let n = t.p2.x - t.p1.x, r = t.p2.y - t.p1.y, i = Math.max(0, Math.min(1, ((e.x - t.p1.x) * n + (e.y - t.p1.y) * r) / (n * n + r * r || 1)));
	return Math.hypot(e.x - t.p1.x - n * i, e.y - t.p1.y - r * i) > _i;
}
// src/core/map/vendor/atlas-lighting/app/vision/limitedRays.ts
var wi = 1e-10;
function Ti(e, t, n, r) {
	let { p1: i, p2: a } = r, o = a.x - i.x, s = a.y - i.y, c = t * s - n * o;
	if (Math.abs(c) < wi) return null;
	let l = ((i.x - e.x) * s - (i.y - e.y) * o) / c, u = ((i.x - e.x) * n - (i.y - e.y) * t) / c;
	return l < wi || u < -1e-10 || u > 1.0000000001 ? null : {
		t: l,
		wall: r,
		u
	};
}
function Ei(e, t) {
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
function Di(e) {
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
			let a = Oi(r.wall, e.wall);
			a && n.push(a);
		}
	}
	return n;
}
function Oi(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < wi) return null;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 ? {
		x: e.p1.x + n * s,
		y: e.p1.y + r * s
	} : null;
}
// src/core/map/vendor/atlas-lighting/app/utils/numberInput.ts
function ki(e) {
	return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : void 0;
}
// src/core/map/vendor/atlas-lighting/app/vision/outlineIndex.ts
var Ai = 2 * Math.PI, ji = 4096, Mi = 1e-6, Ni = .001, Pi = 2e-4, Fi = Math.PI - .001;
function Ii(e) {
	return Math.min(4095, Math.max(0, Math.floor((e + Math.PI) / Ai * ji)));
}
function Li(e, t, n = Float64Array.from(t, (t) => Math.atan2(t.y - e.y, t.x - e.x))) {
	let r = t.length, i = new Float64Array(r);
	for (let n = 0; n < r; n++) {
		let r = t[n];
		if (i[n] = (r.x - e.x) ** 2 + (r.y - e.y) ** 2, i[n] < Ni * Ni) return null;
	}
	let a = new Int32Array(r), o = new Int32Array(r), s = /* @__PURE__ */ new Int32Array(4097);
	for (let e = 0; e < r; e++) {
		let c = (e + 1) % r, l = Pi * Pi * ((t[c].x - t[e].x) ** 2 + (t[c].y - t[e].y) ** 2);
		if (i[e] < l || i[c] < l) return null;
		let u = n[e], d = n[c] - u;
		if (d > Math.PI && (d -= Ai), d < -Math.PI && (d += Ai), d < 0 && (u = n[c], d = -d), d > Fi) return null;
		let f = Math.floor((u - Mi + Math.PI) / Ai * ji), p = Math.floor((u + d + Mi + Math.PI) / Ai * ji);
		a[e] = f, o[e] = Math.min(ji, p - f + 1);
		for (let t = 0; t < o[e]; t++) s[((f + t) % ji + ji) % ji + 1]++;
	}
	for (let e = 0; e < ji; e++) s[e + 1] += s[e];
	let c = new Int32Array(s[ji]), l = s.slice(0, ji);
	for (let e = 0; e < r; e++) for (let t = 0; t < o[e]; t++) c[l[((a[e] + t) % ji + ji) % ji]++] = e;
	return {
		starts: s,
		edges: c
	};
}
function Ri(e, t, n, r) {
	let i = Math.cos(n), a = Math.sin(n), o = t.length, s = Math.atan2(a, i), l = Infinity;
	if (!r || Number.isNaN(s)) for (let n = 0; n < o; n++) l = Math.min(l, c(e, i, a, t[n], t[(n + 1) % o]));
	else {
		let n = Ii(s);
		for (let s = r.starts[n]; s < r.starts[n + 1]; s++) {
			let n = r.edges[s];
			l = Math.min(l, c(e, i, a, t[n], t[(n + 1) % o]));
		}
	}
	return Number.isFinite(l) ? {
		x: e.x + i * l,
		y: e.y + a * l
	} : { ...e };
}
// src/core/map/vendor/atlas-lighting/app/vision/visionCone.ts
var zi = 2 * Math.PI, Bi = Math.PI / 180, Vi = 360, Hi = 1e-9, Ui = 2 * Math.PI / 64;
function Wi(e) {
	return ((e ?? 0) + 180) % 360;
}
function Gi(e, t, n = 0) {
	let r = qi(t);
	if (r !== void 0) return {
		facing: ((e ?? 0) - 90) * Bi,
		angle: r * Bi,
		...n > 0 && { apex: n }
	};
}
function Ki(e, t) {
	return e === t || !!e && !!t && e.facing === t.facing && e.angle === t.angle && (e.apex ?? 0) === (t.apex ?? 0);
}
function qi(e) {
	let t = ki(e);
	return t !== void 0 && t < Vi ? Math.max(1, t) : void 0;
}
function Ji(e, t, n) {
	let r = n.facing - n.angle / 2, i = r + n.angle, a = Float64Array.from(t, (t) => lt(e, t)), o = Li(e, t, a), s = [
		Ri(e, t, r, o),
		...Yi(e, t, r, n.angle, a),
		Ri(e, t, i, o)
	], c = n.apex ?? 0;
	return c > 0 ? $i([...s, ...Xi(e, t, a, i, zi - n.angle, c, o)]) : [{ ...e }, ...s];
}
function Yi(e, t, n, r, i) {
	return t.map((t, r) => ({
		point: t,
		rel: ta((Number.isNaN(i[r]) ? lt(e, t) : i[r]) - n)
	})).filter(({ rel: e }) => e > Hi && e < r - Hi).sort((e, t) => e.rel - t.rel).map(({ point: e }) => e);
}
function Xi(e, t, n, r, i, a, o) {
	let s = [], c = [];
	t.forEach((r, i) => {
		let o = Zi(e, r, a);
		s.push(o), c.push(o === r ? n[i] : NaN);
		for (let n of Qi(e, r, t[(i + 1) % t.length], a)) s.push(n), c.push(NaN);
	});
	let l = Math.ceil(i / Ui);
	for (let n = 1; n < l; n++) s.push(Zi(e, Ri(e, t, r + i * n / l, o), a)), c.push(NaN);
	return [
		Zi(e, Ri(e, t, r, o), a),
		...Yi(e, s, r, i, Float64Array.from(c)),
		Zi(e, Ri(e, t, r + i, o), a)
	];
}
function Zi(e, t, n) {
	let r = Math.hypot(t.x - e.x, t.y - e.y);
	return r <= n ? t : {
		x: e.x + (t.x - e.x) * n / r,
		y: e.y + (t.y - e.y) * n / r
	};
}
function Qi(e, t, n, r) {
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
function $i(e) {
	let t = e.filter((t, n) => n === 0 || !ea(t, e[n - 1]));
	return t.length > 1 && ea(t[t.length - 1], t[0]) ? t.slice(0, -1) : t;
}
function ea(e, t) {
	return Math.abs(e.x - t.x) < 1e-9 && Math.abs(e.y - t.y) < 1e-9;
}
function ta(e) {
	let t = (e % zi + zi) % zi;
	return t > zi - Hi ? 0 : t;
}
// src/core/map/vendor/atlas-lighting/app/vision/angularSpans.ts
var na = 1e-4;
function ra(e, t) {
	let [n, r] = e < t ? [e, t] : [t, e], i = r - n > Math.PI;
	return {
		from: i ? r : n,
		to: i ? n : r,
		wraps: i
	};
}
function ia(e, t) {
	return t.map((t) => ({
		wall: t,
		...ra(lt(e, t.p1), lt(e, t.p2))
	}));
}
function aa(e, t, n, r) {
	return n ? r >= e - 1e-4 || r <= t + 1e-4 : e <= r + 1e-4 && t >= r - 1e-4;
}
function oa(e, t) {
	return aa(e.from, e.to, e.wraps, t);
}
// src/core/map/vendor/atlas-lighting/app/vision/wallReach.ts
function sa(e, t, n) {
	if (Ir(e) || n && !Pr(e, n)) return !1;
	let r = e.seeThrough;
	if (r) {
		let n = Math.sqrt(pe(t, e.p1, e.p2));
		if (r.near ? n < r.distance : n > r.distance) return !1;
	}
	return !e.direction || l(t, e.p1, e.p2, e.direction);
}
function ca(e, t, n, r) {
	return sa(e, t, r) && pe(t, e.p1, e.p2) <= n;
}
// src/core/map/vendor/atlas-lighting/app/vision/edgeOn.ts
var la = 1e-5;
function ua(e, t) {
	let { p1: n, p2: r } = e, i = r.x - n.x, a = r.y - n.y, o = (n.x - t.x) * a - (n.y - t.y) * i;
	if (o === 0) return !1;
	let s = Math.max((n.x - t.x) ** 2 + (n.y - t.y) ** 2, (r.x - t.x) ** 2 + (r.y - t.y) ** 2);
	return o * o < la * la * s * (i * i + a * a);
}
function da(e, t, n, r, i) {
	let { scratch: a, walls: o } = e.grid;
	for (let s of e.edgeOn) {
		if (!aa(a.from[s], a.to[s], a.wraps[s] === 1, t)) continue;
		let l = c(e.origin, n, r, o[s].p1, o[s].p2);
		l < i.t && (i.t = l, i.wall = s);
	}
}
// src/core/map/vendor/atlas-lighting/app/vision/distinctEnds.ts
var fa = /* @__PURE__ */ new Float64Array(2), pa = new Uint32Array(fa.buffer);
function ma(e, t) {
	fa[0] = e, fa[1] = t;
	let n = Math.imul(pa[0] ^ 2654435769, 2246822507);
	return n = Math.imul(n ^ pa[1] ^ n >>> 13, 3266489909), n = Math.imul(n ^ pa[2] ^ n >>> 16, 2246822507), n = Math.imul(n ^ pa[3] ^ n >>> 13, 3266489909), (n ^ n >>> 16) >>> 0;
}
function ha(e) {
	let t = e.length / 2, n = 16;
	for (; n < t * 2;) n *= 2;
	let r = new Int32Array(n).fill(-1), i = new Int32Array(t), a = new Int32Array(t), o = 0;
	for (let s = 0; s < t; s++) {
		let t = e[s * 2], c = e[s * 2 + 1], l = ma(t, c) & n - 1;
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
var ga = .001, _a = 512, va = 8, ya = 4, ba = 1e6, xa = 0x38d7ea4c68000;
function Sa(e, t, n, r, i, a, o) {
	let { minX: s, minY: c, cell: l, cols: u, rows: d } = e, f = Math.min(n, i), p = Math.max(n, i), m = Ca(Math.floor((f - a - c) / l), d), h = Ca(Math.floor((p + a - c) / l), d);
	for (let e = m; e <= h; e++) {
		let d = c + e * l, m = Math.min(p, Math.max(f, d - a)), h = Math.max(f, Math.min(p, d + l + a)), g, _;
		n === i ? (g = t, _ = r) : (g = t + (r - t) * Math.min(1, Math.max(0, (m - n) / (i - n))), _ = t + (r - t) * Math.min(1, Math.max(0, (h - n) / (i - n)))), o(e, Ca(Math.floor((Math.min(g, _) - a - s) / l), u), Ca(Math.floor((Math.max(g, _) + a - s) / l), u));
	}
}
function Ca(e, t) {
	return e < 0 ? 0 : e >= t ? t - 1 : e;
}
function wa(e, t, n, r) {
	let i = 0;
	for (let a = 0; a < e.length && i <= r; a += 4) Sa(t, e[a], e[a + 1], e[a + 2], e[a + 3], n, (e, t, n) => {
		i += n - t + 1;
	});
	return i;
}
function Ta(e, t) {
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
	let l = i - n, u = a - r, d = Math.max(l, u), f = Math.max(o / s, d / _a * (1 + 1e-9), d * 1e-12);
	for (;;) {
		let i = {
			minX: n,
			minY: r,
			cell: f,
			cols: Math.max(1, Math.ceil(l / f)),
			rows: Math.max(1, Math.ceil(u / f))
		};
		if (i.cols === 1 && i.rows === 1 || wa(e, i, t, va * s) <= va * s) return i;
		f *= 2;
	}
}
function Ea(e) {
	let t = new Float64Array(e.length * 4);
	return e.forEach((e, n) => {
		t[n * 4] = e.p1.x, t[n * 4 + 1] = e.p1.y, t[n * 4 + 2] = e.p2.x, t[n * 4 + 3] = e.p2.y;
	}), t;
}
function Da(e, t = ga) {
	let n = Ea(e), r = Ta(n, t), i = r.cols * r.rows, a = new Int32Array(i + 1), o = (e, i) => Sa(r, n[e * 4], n[e * 4 + 1], n[e * 4 + 2], n[e * 4 + 3], t, i);
	for (let t = 0; t < e.length; t++) o(t, (e, t, n) => {
		for (let i = t; i <= n; i++) a[e * r.cols + i + 1]++;
	});
	for (let e = 0; e < i; e++) a[e + 1] += a[e];
	let s = new Int32Array(a[i]), c = a.slice(0, i);
	for (let t = 0; t < e.length; t++) o(t, (e, n, i) => {
		for (let a = n; a <= i; a++) s[c[e * r.cols + a]++] = t;
	});
	let { ends: l, count: u } = ha(n), d = e.length;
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
function Oa(e, t) {
	if (t.length !== e.kept.length) return !1;
	let { coords: n } = e;
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		if (i !== e.kept[r] || !Object.is(i.p1.x, n[r * 4]) || !Object.is(i.p1.y, n[r * 4 + 1]) || !Object.is(i.p2.x, n[r * 4 + 2]) || !Object.is(i.p2.y, n[r * 4 + 3])) return !1;
	}
	return !0;
}
function ka(e) {
	return Math.abs(e) <= ba;
}
function Aa(e) {
	return e >= 0 && e <= xa;
}
function ja(e) {
	return e.every((e) => ka(e.p1.x) && ka(e.p1.y) && ka(e.p2.x) && ka(e.p2.y));
}
var Ma = [];
function Na(e) {
	let t = Ma.findIndex((t) => t.walls === e);
	if (t >= 0) {
		let [n] = Ma.splice(t, 1);
		if (Oa(n, e)) return Ma.unshift(n), n;
	}
	if (!ja(e)) return null;
	let n = Da(e);
	return Ma.unshift(n), Ma.length = Math.min(Ma.length, ya), n;
}
// src/core/map/vendor/atlas-lighting/app/vision/gridRays.ts
function Pa(e) {
	return e >= 4294967294 ? 1 : e + 1;
}
function Fa(e, t, n, r) {
	let { scratch: i, walls: a } = e;
	i.call = Pa(i.call), i.call === 1 && (i.inReach.fill(0), i.endCall.fill(0));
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
		if (i.inReach[e] === o.call || !(g ? sa(n, t, r) : ca(n, t, s, r))) return;
		i.inReach[e] = o.call, i.reach[o.reachCount++] = e, n.limited && (o.limited = !0), ua(n, t) && o.edgeOn.push(e);
		let c = ra(Ia(o, e * 2), Ia(o, e * 2 + 1));
		i.from[e] = c.from, i.to[e] = c.to, i.wraps[e] = +!!c.wraps;
	};
	if (t.x - n <= c && t.y - n <= l && t.x + n >= p && t.y + n >= m) for (let e = 0; e < a.length; e++) _(e);
	else Sa(e, t.x, t.y, t.x, t.y, n, (t, n, r) => {
		for (let i = t * d + n; i <= t * d + r; i++) for (let t = e.starts[i]; t < e.starts[i + 1]; t++) _(e.items[t]);
	});
	return o;
}
function Ia(e, t) {
	let { scratch: n, ends: r, coords: i } = e.grid, a = r[t];
	return n.endCall[a] !== e.call && (n.endCall[a] = e.call, n.endAngle[a] = lt(e.origin, {
		x: i[t * 2],
		y: i[t * 2 + 1]
	}), n.endHidden[a] = 0), n.endAngle[a];
}
var La = {
	t: 0,
	wall: -1
};
function Ra(e, t, n, r, i, a) {
	La.t = n, La.wall = -1, za(e, t, r, i, a), e.edgeOn.length > 0 && !(r && La.wall >= 0) && da(e, t, i, a, La);
}
function za(e, t, n, r, i) {
	let { grid: a, origin: o } = e, { scratch: s, walls: l, minX: u, minY: d, cell: f, cols: p, rows: m, starts: h, items: g } = a, _ = La.t, v = 0, y = Infinity, ee = u + p * f, b = d + m * f;
	if (r !== 0) {
		let e = (u - o.x) / r, t = (ee - o.x) / r;
		v = Math.max(v, Math.min(e, t)), y = Math.min(y, Math.max(e, t));
	} else if (o.x < u || o.x > ee) return;
	if (i !== 0) {
		let e = (d - o.y) / i, t = (b - o.y) / i;
		v = Math.max(v, Math.min(e, t)), y = Math.min(y, Math.max(e, t));
	} else if (o.y < d || o.y > b) return;
	if (v > y || v > _) return;
	s.walk = Pa(s.walk), s.walk === 1 && s.seen.fill(0);
	let x = s.walk, S = Math.min(p - 1, Math.max(0, Math.floor((o.x + r * v - u) / f))), C = Math.min(m - 1, Math.max(0, Math.floor((o.y + i * v - d) / f))), w = r > 0 ? 1 : r < 0 ? -1 : 0, T = i > 0 ? 1 : i < 0 ? -1 : 0;
	for (;;) {
		let a = C * p + S;
		for (let u = h[a]; u < h[a + 1]; u++) {
			let a = g[u];
			if (s.seen[a] === x || (s.seen[a] = x, s.inReach[a] !== e.call || !aa(s.from[a], s.to[a], s.wraps[a] === 1, t))) continue;
			let d = l[a], f = c(o, r, i, d.p1, d.p2);
			if (f < La.t && (La.t = f, La.wall = a, n)) return;
		}
		let _ = w > 0 ? (u + (S + 1) * f - o.x) / r : w < 0 ? (u + S * f - o.x) / r : Infinity, v = T > 0 ? (d + (C + 1) * f - o.y) / i : T < 0 ? (d + C * f - o.y) / i : Infinity, y = Math.min(_, v);
		if (La.t < y * .999999999 || (_ <= v ? S += w : C += T, S < 0 || S >= p || C < 0 || C >= m)) return;
	}
}
function Ba(e, t, n, r = Math.cos(t), i = Math.sin(t)) {
	return Ra(e, t, n, !1, r, i), {
		t: La.t,
		wall: La.wall
	};
}
function Va(e, t, n) {
	return Ha(e, t, n, Math.cos(t), Math.sin(t)) >= 0;
}
function Ha(e, t, n, r, i) {
	return Ra(e, t, n, !0, r, i), La.t < n ? La.wall : -1;
}
function Ua(e, t, n, r, i, a) {
	let { scratch: o, walls: s } = e.grid;
	return o.inReach[t] !== e.call || !aa(o.from[t], o.to[t], o.wraps[t] === 1, n) ? !1 : c(e.origin, r, i, s[t].p1, s[t].p2) < a;
}
function Wa(e, t, n, r) {
	let { grid: i } = e, { scratch: a, walls: o, cols: s, starts: c, items: l } = i;
	a.walk = Pa(a.walk), a.walk === 1 && a.seen.fill(0);
	let u = a.walk, d = [];
	return Sa(i, t.x, t.y, n.x, n.y, r, (i, f, p) => {
		for (let m = i * s + f; m <= i * s + p; m++) for (let i = c[m]; i < c[m + 1]; i++) {
			let s = l[i];
			a.seen[s] !== u && (a.seen[s] = u, a.inReach[s] === e.call && Ga(t, n, o[s], r) && d.push(s));
		}
	}), d;
}
function Ga(e, t, n, r) {
	let { p1: i, p2: a } = n, o = (e, t, n) => (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x), s = o(e, t, i), c = o(e, t, a), l = o(i, a, e), u = o(i, a, t);
	if ((s > 0 && c < 0 || s < 0 && c > 0) && (l > 0 && u < 0 || l < 0 && u > 0)) return !0;
	let d = r * r;
	return pe(i, e, t) <= d || pe(a, e, t) <= d || pe(e, i, a) <= d || pe(t, i, a) <= d;
}
// src/core/map/vendor/atlas-lighting/app/vision/hiddenEnds.ts
var Ka = 64, qa = 2 * Math.PI / Ka;
function Ja(e) {
	return {
		boundary: e,
		last: new Int32Array(Ka).fill(-1)
	};
}
function Ya(e, t, n, r, i) {
	let { origin: a, radius: o } = e, s = Math.min(o, Math.hypot(t - a.x, n - a.y) * .999999999);
	if (!i) return Va(e, r, s);
	let c = Math.cos(r), l = Math.sin(r), u = Math.min(63, Math.max(0, Math.floor((r + Math.PI) / qa)));
	for (let t of [
		i.boundary[u],
		i.boundary[(u + 1) % Ka],
		i.last[u]
	]) if (t >= 0 && Ua(e, t, r, c, l, s)) return !0;
	let d = Ha(e, r, s, c, l);
	return d >= 0 && (i.last[u] = d), d >= 0;
}
var Xa = 1e-5;
function Za(e) {
	return -Math.PI + 2 * Math.PI * e / 64;
}
function Qa(e) {
	let t = e.length, n = new Float64Array(3 * t), r = 0, i = 0, a = 0;
	for (let o = 0; o < n.length; o++) {
		let s = r < t ? e[r] - Xa : Infinity, c = i < t ? e[i] : Infinity, l = a < t ? e[a] + Xa : Infinity;
		s <= c && s <= l ? (n[o] = s, r++) : c <= l ? (n[o] = c, i++) : (n[o] = l, a++);
	}
	return n;
}
function $a(e, t, n, r) {
	let i = Qa(e.subarray(0, t).sort()), a = Qa(n.subarray(0, r).sort()), o = 64 + i.length + a.length, s = new Float64Array(o), c = new Uint32Array(o), l = new Uint8Array(o), u = 0, d = 0, f = 0, p = 0;
	for (let e = 0; e < o; e++) {
		let e = d < 64 ? Za(d) : Infinity, t = f < i.length ? i[f] : Infinity, n = p < a.length ? a[p] : Infinity, r, o;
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
function eo(e, t, n) {
	return t.wall < 0 || n.wall < 0 || !(t.t < e.radius) || !(n.t < e.radius) ? !1 : e.grid.walls[t.wall] === e.grid.walls[n.wall];
}
function to(e, t, n) {
	return !n && e >= -Math.PI && e <= Math.PI && t >= -Math.PI && t <= Math.PI;
}
function no(e, t, n) {
	let { scratch: r } = e.grid;
	return e.edgeOn.every((e) => {
		let i = r.from[e] - 2 * na, a = r.to[e] + 2 * na;
		return r.wraps[e] === 1 ? n < i && t > a : n < i || t > a;
	});
}
function ro(e, t, n, r) {
	let i = Wa(e, t, n, ga);
	return i.includes(r) || i.push(r), i;
}
function io(e, t, n, r = Math.cos(n), i = Math.sin(n)) {
	let { origin: a, radius: o, grid: s } = e, { scratch: l, walls: u } = s, d = o;
	for (let e of t) {
		if (!aa(l.from[e], l.to[e], l.wraps[e] === 1, n)) continue;
		let t = u[e];
		d = Math.min(d, c(a, r, i, t.p1, t.p2));
	}
	return d;
}
// src/core/map/vendor/atlas-lighting/app/vision/culledSweep.ts
function ao(e, t, n, r) {
	if (!ka(e.x) || !ka(e.y) || !Aa(t)) return null;
	let i = Na(n);
	if (!i) return null;
	let a = Fa(i, e, t, r);
	if (a.limited) return null;
	let o = Array.from({ length: 64 }, (e, n) => Ba(a, Za(n), t)), s = so(a, oo(a, Ja(Int32Array.from(o, (e) => e.wall))), o);
	return co(a, s), uo(e, s);
}
function oo(e, t) {
	let { grid: n, origin: r, reachCount: i } = e, { scratch: a, coords: o, ends: s } = n, c = new Float64Array(2 * i), l = new Float64Array(2 * i), u = 0, d = 0;
	for (let n = 0; n < i; n++) {
		let i = a.reach[n];
		for (let n = i * 2; n <= i * 2 + 1; n++) {
			let i = o[n * 2], f = o[n * 2 + 1];
			if (i === r.x && f === r.y) continue;
			let p = Ia(e, n), m = s[n];
			a.endHidden[m] === 0 && (a.endHidden[m] = Ya(e, i, f, p, t) ? 1 : 2), a.endHidden[m] === 1 ? l[d++] = p : c[u++] = p;
		}
	}
	return $a(c, u, l, d);
}
function so(e, t, n) {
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
		let u = s < 64 && a === Za(s) ? n[s++] : Ba(e, a, e.radius, c, l);
		o.reach[t] = u.t, o.wall[t] = u.wall;
	}
	return o;
}
function co(e, t) {
	let { cast: n, length: r } = t.plan, i = 0;
	for (; !n[i];) i++;
	let a = i;
	do {
		let o = a + 1;
		for (; o < r && !n[o];) o++;
		o >= r && (o = i), lo(e, t, a, o), a = o;
	} while (a !== i);
}
function lo(e, t, n, r) {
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
		if (eo(e, p, m) && to(o[n], o[t], t < n) && no(e, o[n], o[t])) {
			let r = ro(e, {
				x: i.x + c[n] * p.t,
				y: i.y + l[n] * p.t
			}, {
				x: i.x + c[t] * m.t,
				y: i.y + l[t] * m.t
			}, p.wall >= 0 ? p.wall : m.wall);
			for (let i = (n + 1) % s; i !== t; i = (i + 1) % s) u[i] = io(e, r, o[i], c[i], l[i]);
			continue;
		}
		let h = (n + 1 + Math.floor((r - 1) / 2)) % s, g = Ba(e, o[h], a, c[h], l[h]);
		u[h] = g.t, d[h] = g.wall, f.push(n, h, h, t);
	}
}
function uo(e, { plan: t, dx: n, dy: r, reach: i }) {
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
var fo = 64, po = 1e-5;
function mo(e, t, n, r) {
	let i = n * n;
	return e.filter((e) => ca(e, t, i, r));
}
function ho(e, t, n, r, i) {
	let a = ao(e, t, n, i) ?? _o(e, t, n, i).polygon;
	return r && r.angle < 2 * Math.PI ? Ji(e, a, r) : a;
}
function go(e, t, n, r) {
	return _o(e, t, n, r, !0);
}
function _o(e, t, n, r, i = !1) {
	let a = mo(n, e, t, r), o = a.some((e) => e.limited), s = [], c = [], l = [];
	for (let e = 0; e < fo; e++) l.push(-Math.PI + 2 * Math.PI * e / fo);
	for (let t of a) for (let n of [t.p1, t.p2]) {
		if (n.x === e.x && n.y === e.y) continue;
		let t = lt(e, n);
		l.push(t - po, t, t + po);
	}
	let u = o ? yi(a.filter((e) => e.limited)) : null;
	if (u) for (let t of [...Di(a), ...u.points]) {
		let n = lt(e, t);
		l.push(n - po, n, n + po);
	}
	l.sort((e, t) => e - t);
	let d = ia(e, a), f = d.filter((e) => e.wraps), p = d.filter((e) => !e.wraps).sort((e, t) => e.from - t.from), m = 0, h = [];
	return {
		polygon: l.map((n) => {
			for (; m < p.length && p[m].from <= n + 1e-4;) h.push(p[m++]);
			h = h.filter((e) => e.to >= n - na);
			let r = Math.cos(n), a = Math.sin(n), o = t;
			s.length = 0;
			let l = (t) => {
				if (u && t.limited) {
					let n = Ti(e, r, a, t);
					n && s.push(n);
				} else o = Math.min(o, ie(e, n, t.p1, t.p2));
			};
			for (let e of h) l(e.wall);
			for (let e of f) oa(e, n) && l(e.wall);
			let d = u ? Ei(s, u) : null, g = null;
			if (d !== null && d.t < o && (o = d.t, g = d.walls), i) {
				let e = s.reduce((e, t) => t.t < e.t ? t : e, vo);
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
var vo = { t: Infinity };
function yo(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let a = t[r], o = t[i];
		a.y > e.y != o.y > e.y && e.x < (o.x - a.x) * (e.y - a.y) / (o.y - a.y) + a.x && (n = !n);
	}
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightArea.ts
function bo(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let { x: a, y: o } of e) t = Math.min(t, a), n = Math.min(n, o), r = Math.max(r, a), i = Math.max(i, o);
	return [
		t,
		n,
		r - t,
		i - n
	];
}
function xo(e, t) {
	let n = 0;
	for (let r of e) n = Math.max(n, Math.hypot(r.x - t.x, r.y - t.y));
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightingObjects.ts
var So = /* @__PURE__ */ new WeakMap(), Co = (e) => typeof e == "number" && Number.isFinite(e);
function wo(e) {
	return Wr(e) ? (So.has(e) || So.set(e, To(e)), So.get(e) ?? null) : null;
}
function To(e) {
	let t = (e) => Wr(e) && Co(e.x) && Co(e.y);
	if (typeof e.id != "string" || !t(e.p1) || !t(e.p2)) return null;
	let { locked: n, blocks: r, limited: i, ...a } = e, o = (e) => e === void 0 || e === !0, s = r === "sight" || r === "light" || r === "movement";
	return o(n) && i === void 0 && (r === void 0 || s) ? e : {
		...a,
		...n === !0 && { locked: n },
		...s && { blocks: r }
	};
}
// src/core/map/vendor/atlas-lighting/app/vision/wallList.ts
var Eo = /* @__PURE__ */ new WeakMap();
function Do(e) {
	let t = Eo.get(e);
	return t || (t = Object.values(e).flatMap((e) => wo(e) ?? []), Eo.set(e, t)), t;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEnds.ts
var Oo = 10;
function ko(e, t, n, { skip: r, avoid: i = [], also: a = [] } = {}) {
	let o = Do(t).flatMap((e) => r?.has(e.id) ? [] : [e.p1, e.p2]), s = null, c = Oo / n;
	for (let t of [...o, ...a]) {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		n <= c && !i.some((e) => jo(e, t)) && (c = n, s = t);
	}
	return s ? {
		x: s.x,
		y: s.y
	} : null;
}
function Ao(e, t) {
	return Do(t).flatMap((t) => [...jo(t.p1, e) ? [{
		wallId: t.id,
		end: "p1"
	}] : [], ...jo(t.p2, e) ? [{
		wallId: t.id,
		end: "p2"
	}] : []]);
}
function jo(e, t) {
	return Math.abs(e.x - t.x) < 2 && Math.abs(e.y - t.y) < 2;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallJoints.ts
var Mo = Math.sin(Math.PI / 180);
function No(e) {
	let { id: t, kind: n, ...r } = e;
	return r;
}
function Po(e, t, n) {
	let r = jo(t.p1, n) ? t.p2 : t.p1;
	return jo(e.p2, n) ? {
		...e,
		p2: r
	} : {
		...e,
		p1: r
	};
}
function Fo(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(n, r) * Math.hypot(i, a);
	return o > 0 && Math.abs(n * a - r * i) / o < Mo;
}
function Io(e, t) {
	let n = e[t];
	if (!n || n.type !== "door" && n.type !== "secret-door") return null;
	let { closed: r, locked: i, ...a } = No(n), o = {
		...a,
		type: "solid"
	}, s = [t];
	for (let r of [n.p1, n.p2]) {
		let n = Ao(r, e).filter((e) => e.wallId !== t), i = n.length === 1 ? e[n[0].wallId] : void 0;
		i && i.type === "solid" && Fo(i, o) && (o = Po(No(i), o, r), s.push(i.id));
	}
	return {
		remove: s,
		add: [o]
	};
}
// src/core/map/wall-edits.ts
var Lo = () => ({
	create: [],
	update: [],
	remove: []
}), Ro = [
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
], zo = {
	door: 0,
	ds: 0,
	move: 20,
	sight: 20,
	light: 20,
	sound: 20,
	dir: 0
};
function Bo(e, t) {
	return e === "door" ? {
		...zo,
		door: 1
	} : e === "secret" ? {
		...zo,
		door: 2
	} : e === "window" ? {
		...zo,
		sight: 30,
		light: 30,
		threshold: {
			light: 2 * t,
			sight: 2 * t,
			attenuation: !0
		}
	} : e === "terrain" ? {
		...zo,
		sight: 10,
		light: 10,
		sound: 10
	} : e === "oneway" ? {
		...zo,
		dir: 1
	} : e === "ethereal" ? {
		...zo,
		move: 0,
		sound: 0
	} : { ...zo };
}
var Vo = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), Ho = (e, t) => [
	e.x,
	e.y,
	t.x,
	t.y
];
function Uo(e, t, n, r, i) {
	let a = e.map(Vo);
	return a.slice(1).flatMap((e, o) => {
		let s = a[o];
		return s.x === e.x && s.y === e.y ? [] : [{
			_id: r(),
			c: Ho(s, e),
			...Bo(t, n),
			...i ? { levels: [i] } : {}
		}];
	});
}
var Wo = (e, t) => Ur(e, t), Go = (e, t = "solid") => {
	let n = fe(e);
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
}, Ko = (e, t = () => "solid") => Object.fromEntries(e.flatMap((e) => {
	let n = Go(e, t(e));
	return n ? [[e._id, n]] : [];
})), qo = (e, t, n, r = []) => ko(t, Ko(e), n, { also: r });
function Jo(e, t, n) {
	let r = null, i = n;
	for (let n of e) {
		let e = Go(n);
		if (!e) continue;
		let a = Math.max(0, Math.min(1, Vr(e, t) ?? 0)), o = {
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
var Yo = [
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
	}
];
function Xo(e, t, n) {
	let r = Go(e);
	if (!r) return null;
	let i = Math.hypot(r.p2.x - r.p1.x, r.p2.y - r.p1.y);
	if (i < n * .5) return null;
	let [a, o] = Hr(i, Vr(r, t) ?? .5, n), s = (e) => Vo({
		x: r.p1.x + e * (r.p2.x - r.p1.x),
		y: r.p1.y + e * (r.p2.y - r.p1.y)
	});
	return {
		from: s(a),
		to: s(o),
		start: a,
		end: o
	};
}
function Zo(e, t, n, r, i, a) {
	if (ut(e).door) return { error: "这里已经是门了" };
	let o = Xo(e, t, n);
	if (!o) return { error: "墙段太短，抠不下" };
	let [s, c, l, u] = e.c, d = r === "window" ? (({ sight: e, light: t, threshold: n }) => ({
		sight: e,
		light: t,
		threshold: n
	}))(Bo("window", i)) : {
		door: r === "door" ? 1 : 2,
		ds: 0
	}, f = [
		...o.start > 0 ? [{
			c: [
				s,
				c,
				o.from.x,
				o.from.y
			],
			more: {}
		}] : [],
		{
			c: Ho(o.from, o.to),
			more: d
		},
		...o.end < 1 ? [{
			c: [
				o.to.x,
				o.to.y,
				l,
				u
			],
			more: {}
		}] : []
	], p = (e) => Math.hypot(e[2] - e[0], e[3] - e[1]), m = f.filter((e) => !Object.keys(e.more).length), h = m.length ? m.reduce((e, t) => p(t.c) > p(e.c) ? t : e) : f[0], g = Lo();
	for (let t of f) {
		let n = {
			...structuredClone(e),
			...t.more,
			c: t.c,
			_id: t === h ? e._id : a()
		};
		(t === h ? g.update : g.create).push(n);
	}
	return g;
}
var Qo = (e, t) => {
	let n = ut(e).levels, r = ut(t).levels;
	return !n.length || !r.length || n.some((e) => r.includes(e));
};
function $o(e) {
	let { _id: t, c: n, door: r, ds: i, animation: a, doorSound: o, ...s } = e, { door: c, ds: l, levels: u, ...d } = ut(e), f = (e) => Array.isArray(e) ? e.map(f) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, f(e[t])])) : e;
	return JSON.stringify(f({
		...s,
		...d,
		levels: [...u].sort()
	}));
}
var es = (e) => ({
	x: e.c[2] - e.c[0],
	y: e.c[3] - e.c[1]
}), ts = (e, t) => {
	let n = es(e), r = es(t), i = Math.hypot(n.x, n.y) * Math.hypot(r.x, r.y);
	return i > 0 && Math.abs(n.x * r.y - n.y * r.x) / i < Math.sin(Math.PI / 180);
};
function ns(e, t, n) {
	let r = e.find((e) => e._id === t), i = Lo();
	if (!r || !Go(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || Qo(e, r)), o = Ko(a), s = o[t], c = [s.p1, s.p2].flatMap((e) => {
		let n = Ao(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)).filter((e) => ts(e, r));
		return n.length ? [n] : [];
	});
	if (!c.length) return {
		...i,
		remove: [t]
	};
	let l = (e) => !ut(e).door && !n.has(e._id) && $o(e) === $o(r) && (!ut(r).dir || es(e).x * es(r).x + es(e).y * es(r).y > 0), { animation: u, doorSound: d, ...f } = r, p = {
		...f,
		door: 0,
		ds: 0
	};
	if (n.has(t) || !c.every((e) => e.length === 1 && l(e[0]))) return {
		...i,
		update: [p]
	};
	let m = new Set(c.map((e) => e[0]._id)), h = Io(Ko(a, (e) => m.has(e._id) ? "solid" : "door"), t), g = a.find((e) => e._id === h.remove.find((e) => e !== t)), _ = h.add[0];
	return {
		create: [],
		update: [{
			...g,
			c: Ho(_.p1, _.p2)
		}],
		remove: h.remove.filter((e) => e !== g._id)
	};
}
function rs(e, t, n) {
	let r = Vo(n), i = Lo();
	for (let { wallId: n, end: a } of Ao(t, Ko(e))) {
		let t = e.find((e) => e._id === n), o = [...t.c];
		if (o.splice(a === "p1" ? 0 : 2, 2, r.x, r.y), jo({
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
var is = (e) => ({
	...e,
	dir: ut(e).dir === 1 ? 2 : 1
}), as = "difficultTerrain", os = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function ss(e) {
	if (!os(e) || !Array.isArray(e.behaviors)) return null;
	let t = {};
	for (let n of e.behaviors) if (os(n) && n.type === "modifyMovementCost" && n.disabled !== !0 && os(n.system) && os(n.system.difficulties)) for (let [e, r] of Object.entries(n.system.difficulties)) typeof r == "number" && Number.isFinite(r) && (t[e] = Math.max(t[e] ?? 0, r));
	return Object.values(t).some((e) => e !== 1) ? t : null;
}
function cs(e, t, n) {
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
function ls(e, t, n, r) {
	let i = null;
	for (let a of e) {
		let e = a.by ? a.by[n] : r ? void 0 : 2;
		e !== void 0 && cs(a.polygons, t.x, t.y) && (i = i === null ? e : Math.max(i, e));
	}
	return i ?? 1;
}
// src/core/map/movement.ts
var us = (e) => typeof e == "number" && Number.isFinite(e) && e > 0 ? e : 0;
function ds(e, t) {
	if (!e || !t) return [];
	let n = us(t[e.modes[0]?.id ?? ""]);
	return e.modes.flatMap((e) => {
		let r = us(t[e.id]), i = r || (e.walkFallback ? n : 0);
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
function fs(e, t, n) {
	return e.find((e) => e.id === n) ?? e.find((e) => e.id === t?.modes[0]?.id) ?? [...e].sort((e, t) => t.feet - e.feet)[0] ?? null;
}
var ps = (e) => [
	"ft",
	"feet",
	"foot",
	"尺",
	"英尺"
].includes(e.trim().toLowerCase()), ms = (e, t) => e <= t + 1e-6 ? "normal" : e <= t * 2 + 1e-6 ? "dash" : "over", hs = 1e-6;
function gs(e, t) {
	let n = new Float64Array(e.length * 4);
	return e.forEach((e, t) => n.set(e, t * 4)), {
		lines: n,
		gap: t
	};
}
function _s(e, t, n, r, i, a, o) {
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
function vs(e, t, n, r, i, a, o, s, c) {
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
		_(_s(e, t, n, r, o, s, c));
	}
	return _(_s(e, t, n, r, i, a, c)), g;
}
function ys({ lines: e }, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y;
	if (!(Math.hypot(i, a) > hs)) return null;
	let o = Math.min(t.x, n.x) - r, s = Math.max(t.x, n.x) + r, c = Math.min(t.y, n.y) - r, l = Math.max(t.y, n.y) + r, u = null;
	for (let n = 0; n < e.length; n += 4) {
		let d = e[n], f = e[n + 1], p = e[n + 2], m = e[n + 3];
		if (Math.max(d, p) < o || Math.min(d, p) > s || Math.max(f, m) < c || Math.min(f, m) > l) continue;
		let h = vs(t.x, t.y, i, a, d, f, p, m, r);
		h !== null && (u === null || h.t < u.t) && (u = h);
	}
	return u;
}
function bs(e, t, n) {
	return ys(e, t, n, e.gap) === null;
}
// src/core/map/wall-collision.ts
function xs(e, t, n) {
	return e.flatMap((e) => {
		let r = Pe(e, n), i = fe(r);
		if (!i || !ft(r, t) || !st(r)) return [];
		let a = ut(r);
		return [{
			id: String(e._id),
			seg: i,
			side: Ee(r),
			door: a.door,
			ds: a.ds
		}];
	});
}
var Ss = (e) => Math.min(e.width, e.height) * .4;
function Cs(e, [t, n, r, i]) {
	let a = r - t, o = i - n, s = a * a + o * o, c = s ? Math.max(0, Math.min(1, ((e.x - t) * a + (e.y - n) * o) / s)) : 0;
	return Math.hypot(e.x - t - a * c, e.y - n - o * c);
}
var ws = 1, Ts = 2, Es = 1;
function Ds(e, t, n) {
	let r = [], i = [];
	for (let a of e) {
		if (a.side && (t.x - a.seg[0]) * a.side.x + (t.y - a.seg[1]) * a.side.y <= 0) continue;
		let e = Cs(t, a.seg);
		e >= n - Es ? r.push(a) : e >= ws && i.push(a);
	}
	return [{
		list: r,
		gap: n
	}, {
		list: i,
		gap: Ts
	}].filter((e) => e.list.length);
}
var Os = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
});
function ks(e, t, n, r) {
	let i = Ds(e, t, r).map((e) => ({
		...e,
		walls: gs(e.list.map((e) => e.seg), e.gap)
	})), a = (e) => i.every((n) => bs(n.walls, t, e));
	if (a(n)) return {
		at: n,
		by: null
	};
	let o = 0, s = 1;
	for (let e = 0; e < 32; e++) {
		let e = (o + s) / 2;
		a(Os(t, n, e)) ? o = e : s = e;
	}
	let c = Os(t, n, s), l = i.flatMap((e) => e.list.map((t) => ({
		b: t,
		gap: e.gap
	}))).find((e) => !bs(gs([e.b.seg], e.gap), t, c))?.b ?? i[0].list[0];
	return {
		at: Os(t, n, o),
		by: l
	};
}
var As = (e, t, n, r) => !ks(e, t, n, r).by, js = Math.sqrt(3);
function Ms(e) {
	return e === "hex-horizontal" || e === "hex-vertical";
}
function Ns(e) {
	return e === "hex-horizontal" ? "flat" : "pointy";
}
function Ps(e, t, n, r) {
	return {
		orientation: Ns(e),
		size: t,
		originX: n,
		originY: r
	};
}
function Fs(e) {
	return e / js;
}
function Is(e) {
	let t = 2 * Fs(e.size);
	return e.orientation === "pointy" ? {
		width: e.size,
		height: t
	} : {
		width: t,
		height: e.size
	};
}
function Ls(e) {
	let { width: t, height: n } = Is(e);
	return {
		x: e.originX + t / 2,
		y: e.originY + n / 2
	};
}
function Rs(e, t) {
	let n = Fs(e.size), r = Ls(e), i = t.x - r.x, a = t.y - r.y;
	return e.orientation === "pointy" ? {
		q: (js / 3 * i - a / 3) / n,
		r: 2 / 3 * a / n
	} : {
		q: 2 / 3 * i / n,
		r: (-i / 3 + js / 3 * a) / n
	};
}
function zs(e) {
	let t = -e.q - e.r, n = Math.round(e.q), r = Math.round(e.r), i = Math.round(t), a = Math.abs(n - e.q), o = Math.abs(r - e.r), s = Math.abs(i - t);
	return a > o && a > s ? n = -r - i : o > s && (r = -n - i), {
		q: n + 0,
		r: r + 0
	};
}
function Bs(e, t) {
	return zs(Rs(e, t));
}
function Vs(e, t) {
	let n = e.q - t.q, r = e.r - t.r;
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
// src/core/map/vendor/atlas-lighting/app/grid/gridDistance.ts
var Hs = 1e-6;
function Us(e, t, n) {
	let r = Math.abs(t - e) / n, i = Math.round(r);
	return Math.abs(r - i) < Hs ? i : r;
}
function Ws(e, t, n) {
	if (Ms(e.type)) {
		let n = Ps(e.type, e.size, e.offsetX ?? 0, e.offsetY ?? 0), r = t.map((e) => Bs(n, e)), i = 0;
		for (let e = 1; e < r.length; e++) i += Vs(r[e - 1], r[e]);
		return i;
	}
	let r = 0, i = 0, a = 0;
	for (let n = 1; n < t.length; n++) {
		let o = Us(t[n - 1].x, t[n].x, e.size), s = Us(t[n - 1].y, t[n].y, e.size);
		r += Math.abs(o - s), i += Math.min(o, s), a += Math.hypot(o, s);
	}
	switch (n) {
		case "euclidean": return a;
		case "alternating": return r + i + Math.floor(i / 2);
		case "equidistant": return r + i;
	}
}
// src/core/map/path-cost.ts
var Gs = {
	type: "square",
	size: 1
};
function Ks(e, t, n, r, i = 0) {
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
function qs(e, t, n, r, i = !1, o = []) {
	let s = 0, c = 0, l = 0, u = a(e), d = re(e), f = u && t[0] ? Be(e, t[0]) : null;
	for (let i = 1; i < t.length; i++) {
		let a = t[i - 1], p = t[i], m = (o[i] ?? 0) - (o[i - 1] ?? 0), h = (e) => ({
			x: a.x + (p.x - a.x) * e,
			y: a.y + (p.y - a.y) * e
		}), g = [], _;
		if (u) {
			let t = Math.max(1, Math.ceil(Math.hypot(p.x - a.x, p.y - a.y) / (d / 4)));
			for (let n = 1; n <= t; n++) {
				let i = Be(e, h(n / t));
				f && i.i === f.i && i.j === f.j || (f = i, g.push(r(Re(e, i))));
			}
			_ = [g.length, 0];
		} else {
			let t = Be(e, a), n = Be(e, p);
			_ = [Math.abs(n.j - t.j), Math.abs(n.i - t.i)];
			let i = Math.max(_[0], _[1]);
			for (let e = 1; e <= i; e++) g.push(r(h(e / i)));
		}
		let v = Ks(_[0], _[1], m, n, l);
		l = v.walked, s += v.cells, g.length ? c += v.cells * (g.reduce((e, t) => e + t - 1, 0) / g.length) : v.cells && (c += v.cells * (r(p) - 1));
	}
	return {
		cells: s,
		cost: s + c + (i ? s : 0),
		extra: c
	};
}
function Js(e, t) {
	if (a(e)) return h(e, t);
	let n = re(e);
	return Ws(Gs, t.map((e) => ({
		x: e.x / n,
		y: e.y / n
	})), e.diagonals ?? "equidistant");
}
// src/core/map/party-follow.ts
function Ys(e, t) {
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
function Xs(e, t, n = []) {
	let r = e.length - 1, i = r - t;
	if (i >= 0) return e.slice(0, i + 1);
	let a = n[t - r - 1];
	return r > 0 && a ? [a] : null;
}
// src/stores/map-movement.ts
var Zs = (e) => e instanceof Error ? e.message : String(e), Qs = ue("map-movement", () => {
	let e = s(), t = Fe(), i = (t) => (e.current?.walls ?? []).find((e) => e._id === t) ?? null;
	async function a(n, r) {
		let a = i(n);
		if (!a) return !1;
		let o = ut(a);
		if (!o.door || o.ds === r || o.door === 2 && e.local?.sight === "limited") return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能开关门"), !1;
		let s = e.undoMark();
		try {
			await e.editWall(n, { ds: r });
		} catch (e) {
			return t.error(`门没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		return De({ kind: "door" }), e.undoToast(r === 2 ? "门锁上了" : r === 1 ? "门开了" : o.ds === 2 ? "门解锁了" : "门关上了", s), !0;
	}
	let o = () => {
		let t = e.current?.grid;
		return {
			size: t?.size || 100,
			distance: t?.distance || 5
		};
	}, c = () => e.local?.sight === "limited", l = (t, n) => {
		let r = me(e.current);
		return {
			...t,
			c: [
				t.c[0] + n * r.x,
				t.c[1] + n * r.y,
				t.c[2] + n * r.x,
				t.c[3] + n * r.y
			]
		};
	}, u = () => (e.current?.walls ?? []).filter((t) => ft(t, e.level?._id) && fe(t)).map((e) => l(e, -1));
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
	async function p(n, r) {
		if (e.readOnly) return t.error("这个窗口只能查看，不能改墙"), !1;
		if (!n.create.length && !n.update.length && !n.remove.length) return !1;
		let i = e.undoMark();
		try {
			await e.applyWallBatch({
				create: n.create.map((e) => l(e, 1)),
				update: n.update.map((e) => l(e, 1)),
				remove: n.remove
			});
		} catch (e) {
			return t.error(`墙没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		De({ kind: "walls" }), e.undoToast(r, i);
		let a = new Set([...n.create, ...n.update].map((e) => e._id)), o = e.sceneObjects.items.filter((e) => e.collection === "walls" && a.has(e.id) && !e.checked);
		return o.length && e.setHidden(o.reduce((e, t) => Ue(new Set(e), t, !0), [...e.hiddenKeys])), !0;
	}
	let m = (e = [], t = [], n = []) => ({
		update: e,
		create: t,
		remove: n
	}), h = (t, n) => {
		let r = Uo(t, n, o().distance, T, (e.levels?.length ?? 0) > 1 ? e.level?._id : void 0);
		return p(m([], r), r.length > 1 ? `画了 ${r.length} 段墙` : "画了一段墙");
	};
	async function g(e, n, r, i) {
		let a = u().find((t) => t._id === e);
		if (!a) return !1;
		if (c() && ut(a).door === 2) return t.push("info", "这一段抠不了"), !1;
		let s = Zo(a, n, i * o().size, r, o().distance, T);
		return "error" in s ? (t.push("info", s.error), !1) : p(s, r === "window" ? "开了一扇窗" : "开了一扇门");
	}
	function _(e, n) {
		let r = rs(u(), e, n);
		return r ? p(r, "挪了拐点") : (t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1));
	}
	function v(e) {
		let t = u().find((t) => t._id === e);
		if (!t) return Promise.resolve(!1);
		let n = ut(Pe(t, c())).door;
		return p(n ? ns(u(), e, d()) : m([], [], [e]), n ? "删掉了门" : "删掉了一段墙");
	}
	function y(e, t, n) {
		let r = u().find((t) => t._id === e);
		return r ? p(m([{
			...r,
			...t(r)
		}]), n) : Promise.resolve(!1);
	}
	let ee = (e, t) => y(e, () => Bo(t, o().distance), "换了墙的种类"), b = (e) => y(e, (e) => ({ dir: is(e).dir }), "换了挡路的一边"), x = (e, t, n) => y(e, () => ({ [t]: n ? 20 : 0 }), "改了墙的阻挡"), S = M(() => {
		let t = e.current;
		if (!t) return [];
		let n = me(t), i = t.grid?.size || 100, a = e.level?._id, o = [];
		for (let e of t.regions ?? []) {
			let t = ss(e), r = Array.isArray(e.levels) ? e.levels : [];
			if (!t || a && r.length && !r.includes(a)) continue;
			let s;
			try {
				s = et(Array.isArray(e.shapes) ? e.shapes : [], i, (e, t) => [e - n.x, t - n.y]);
			} catch (t) {
				console.warn("[trpg-assistant] 困难地形区域形状算不出，当没有", e._id, t);
				continue;
			}
			o.push({
				polygons: s,
				by: t,
				shown: !(c() && e.hidden === !0)
			});
		}
		for (let t of e.sceneLayers) {
			let n = t.features.filter((e) => e.properties?.[as] === !0), i = n.length ? C(e.base, t) : null;
			if (i) for (let a of n) {
				let n = a.geometry, s = n?.type === "Polygon" ? [n.coordinates] : n?.type === "MultiPolygon" ? n.coordinates : [];
				if (!s.length) continue;
				let c = t.secretField && a.properties?.[t.secretField] === !0 || r(e.hiddenKeys, t, a);
				o.push({
					polygons: s.map((e) => e.map((e) => e.map((e) => i(e[0], e[1])))),
					by: null,
					shown: !c
				});
			}
		}
		return o;
	}), w = Ge(), E = de(), te = M(() => w.specs?.movement ?? null);
	function D(e) {
		let t = tt(e);
		if (!t.personId) return t.runtime?.moves ?? null;
		let n = E.rows.find((e) => e.id === t.personId);
		return n?.moves ?? (n?.speed == null ? null : { [te.value?.modes[0]?.id ?? ""]: n.speed });
	}
	let O = (e) => ds(te.value, D(e)), k = (e) => fs(O(e), te.value, e.movementAction), ne = (t) => e.current ? w.spot(e.current._id, t)?.token ?? null : null;
	function A(e) {
		let t = e.flatMap((e) => {
			let t = ne(e);
			return t ? [O(t)] : [];
		});
		return (t[0] ?? []).filter((e) => t.every((t) => t.some((t) => t.id === e.id)));
	}
	async function re(n, r) {
		let i = e.current?._id, a = n.flatMap((e) => {
			let t = ne(e);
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
			let t = e.undoMark();
			return await e.writeTokens(a), e.undoToast("换了移动方式", t), !0;
		} catch (e) {
			return t.error(`没改成：${Zs(e)}`), !1;
		}
	}
	let ie = M(() => e.local?.moveStyle[e.current?._id ?? ""] ?? (u().length ? "tactical" : "free"));
	function ae(t) {
		let n = e.current?._id;
		e.local && n && (e.local.moveStyle[n] = t);
	}
	let oe = {
		key: "",
		list: []
	}, se = M(() => {
		let t = e.current ? xs(u(), e.level?._id, c()) : [], n = `${e.current?._id}|${e.level?._id}|${c()}|${JSON.stringify(t)}`;
		return n !== oe.key && (oe = {
			key: n,
			list: t
		}), oe.list;
	}), j = M(() => e.gridOn?.diagonals ?? "equidistant"), le = (e) => ({
		width: Number(e.width ?? 1),
		height: Number(e.height ?? 1),
		...typeof e.shape == "number" ? { shape: e.shape } : {}
	}), ue = (e, t, n) => (r) => {
		let i = Ve({
			x: 0,
			y: 0,
			...t
		}, e), a = Ye({
			x: r.x - i.width / 2,
			y: r.y - i.height / 2,
			...t
		}, e).map((t) => ls(S.value, Re(e, t), n?.id ?? te.value?.modes[0]?.id ?? "", n?.airborne ?? !1));
		return a.length ? Math.max(...a) : 1;
	}, pe = (t) => Ve({
		x: 0,
		y: 0,
		...t
	}, f(e.current));
	function he(t, n, r) {
		let i = e.current, a = me(i), o = w.placeAt(i._id, t, n, r), s = pe(n);
		return {
			x: o.x - a.x + s.width / 2,
			y: o.y - a.y + s.height / 2
		};
	}
	function ge(t, n, r, i) {
		let a = Ss(pe(r)), o = [t];
		for (let t of n) {
			let n = o.at(-1), s = ks(se.value, n, t, a);
			if (!s.by) {
				o.push(t);
				continue;
			}
			let c = Math.hypot(s.at.x - n.x, s.at.y - n.y) || 1, l = (e.gridOn?.size ?? 0) / 2, u = (i && l ? [s.at, {
				x: s.at.x - (s.at.x - n.x) / c * l,
				y: s.at.y - (s.at.y - n.y) / c * l
			}].map((e) => he(e, r, !0)) : []).find((e) => As(se.value, n, e, a)) ?? s.at;
			return Math.hypot(u.x - n.x, u.y - n.y) > .5 && o.push({
				x: u.x,
				y: u.y,
				...t.up ? { up: t.up } : {}
			}), {
				path: o,
				by: s.by
			};
		}
		return {
			path: o,
			by: null
		};
	}
	function _e(t, n, r) {
		let i = e.gridOn;
		if (!i) return {
			cost: null,
			distance: null,
			units: "",
			band: null
		};
		let a = qs(i, t, j.value, ue(i, n, r), r?.surcharge ?? !1, t.map((e) => (e.up ?? 0) / (i.distance || 5))), o = Math.round(a.cost * i.distance * 10) / 10;
		return {
			cost: a,
			distance: o,
			units: i.units,
			band: r && ps(i.units) ? ms(o, r.feet) : null
		};
	}
	function ve(t, n, r) {
		let i = ne(t);
		if (!i || !n.length) return null;
		let a = le(i), o = we(e.current, i), s = k(i), c = n.at(-1).up ?? 0, l = {
			...he(n.at(-1), a, r.snap),
			...c ? { up: c } : {}
		};
		if (!r.tactical) return {
			subject: ye(i),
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
		let u = ge(o, [...n.slice(0, -1), l], a, r.snap);
		return {
			subject: ye(i),
			token: i,
			box: a,
			path: u.path,
			want: l,
			mode: s,
			..._e(u.path, a, s),
			by: u.by
		};
	}
	let ye = (e) => {
		let t = tt(e).personId;
		return {
			kind: "token",
			tokenId: e._id,
			...t ? { personId: t } : {}
		};
	}, be = M({
		get: () => !!e.local?.follow,
		set: (t) => {
			e.local && (e.local.follow = t);
		}
	});
	function xe() {
		be.value && (be.value = !1, t.push("info", "自动跟随已关"));
	}
	let Se = M(() => new Map(ce(e.wholeMap ?? {}).flatMap((e) => {
		let t = tt(e.token).personId;
		return t && !e.folded ? [[t, `${e.scene}|${e.token.level ?? ""}`]] : [];
	}))), Ce = M(() => w.teams.flatMap((e) => {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.ids) {
			let e = Se.value.get(n);
			e && t.set(e, [...t.get(e) ?? [], n]);
		}
		return [...t].flatMap(([e, t]) => t.length > 1 ? [[t[0], e]] : []);
	}));
	dt(Ce, (t, n) => {
		!e.stepping && n.some(([e, t]) => {
			let n = Se.value.get(e);
			return !!n && n !== t;
		}) && xe();
	}, { flush: "sync" });
	function N(e) {
		let t = e ? w.teams.find((t) => t.ids.includes(e)) : void 0;
		if (!t) return null;
		let n = w.stateOfTeam(t.who).here, r = t.ids.flatMap((e) => n.find((t) => tt(t.token).personId === e)?.token ?? []);
		return r.length < 2 ? null : {
			leader: tt(r[0]).personId === e,
			followers: r.slice(1)
		};
	}
	function P(t, n) {
		let r = N(tt(t.token).personId), i = f(e.current), a = {
			plans: [],
			lagged: []
		};
		if (!r?.leader) return a;
		let o = Ys(t.path, i?.size ?? 100), s = r.followers.filter((e) => e.locked !== !0), c = s.map((t) => we(e.current, t));
		return s.forEach((t, r) => {
			let i = Xs(o, r + 1, c);
			if (!i) return;
			let s = le(t), l = we(e.current, t), u = k(t), d = he(i.at(-1), s, n.snap), f = n.tactical ? ge(l, [...i.slice(0, -1), d], s, n.snap) : {
				path: [l, d],
				by: null
			}, p = {
				subject: ye(t),
				token: t,
				box: s,
				path: f.path,
				want: d,
				mode: u,
				...n.tactical ? _e(f.path, s, u) : {
					cost: null,
					distance: null,
					units: "",
					band: null
				},
				by: f.by
			};
			a.plans.push(p), f.by && a.lagged.push(p);
		}), a;
	}
	let F = 0, Te = je(null), I = /* @__PURE__ */ new Set(), De = (e) => {
		for (let t of I) t(e);
	}, Oe = (e) => (I.add(e), () => I.delete(e)), ke = /* @__PURE__ */ new WeakMap(), Ae = () => e.level?._id ?? null, Me = (t, n) => ({
		sceneId: e.current._id,
		levelId: Ae(),
		at: t,
		elevation: n
	});
	function Ne(e) {
		let t = e.path.at(-1), n = Number(e.token.elevation ?? 0), r = n + (t.up ?? 0);
		return {
			subject: e.subject,
			from: Me({
				x: e.path[0].x,
				y: e.path[0].y
			}, n),
			to: Me({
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
			...e.by ? { blocked: Ie(e.by) } : {}
		};
	}
	let Ie = (e) => ({
		wallId: e.id,
		kind: e.door ? e.ds === 2 ? "locked-door" : "door" : "wall"
	});
	function ze(e) {
		let t = e[0];
		if (!t?.by) return null;
		let n = e.length > 1 ? `${e.length} 枚棋子` : w.nameOf(t.token), r = t.by, i = r.door ? r.ds === 2 ? "前面的门锁着" : "前面的门关着" : c() ? "前方受阻" : "被墙挡住了", o = [{
			label: "直接过去",
			run: () => void He(e.map((e) => ({
				id: e.subject.tokenId,
				at: e.want
			})))
		}];
		return r.door && o.push({
			label: r.ds === 2 ? "解锁并打开" : "开门",
			run: () => void a(r.id, 1)
		}), {
			text: `${n}：${i}`,
			actions: o
		};
	}
	async function Be(n, r, i = []) {
		let a = e.current;
		if (!a) return null;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), null;
		let o = me(a), s = n.filter((e) => e.path.length > 1 && (!!e.path.at(-1).up || Math.hypot(e.path.at(-1).x - e.path[0].x, e.path.at(-1).y - e.path[0].y) > .5)), c = i.length ? {
			text: `${i.map((e) => w.nameOf(e.token)).join("、")}没跟上`,
			actions: [{
				label: "叫过来",
				run: () => void He(i.map((e) => ({
					id: e.subject.tokenId,
					at: e.want
				})))
			}]
		} : null, l = ze(n.filter((e) => e.by && !i.includes(e))), u = l && c ? {
			text: `${l.text}；${c.text}`,
			actions: [...l.actions, ...c.actions]
		} : l ?? c;
		if (!s.length) return u && t.push("info", u.text, {
			actions: u.actions,
			ms: 8e3
		}), null;
		let d = s.map((e) => {
			let t = e.path.at(-1), n = pe(e.box);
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
		}), f = {
			id: ++F,
			intent: r,
			actors: s.map(Ne)
		}, p = e.undoMark();
		lt = !0;
		try {
			await e.writeTokens(d);
		} catch (e) {
			return t.error(`没移动成：${Zs(e)}`), null;
		} finally {
			lt = !1, pt = mt();
		}
		let m = e.undoMark();
		return m && m !== p && ke.set(m, f), Te.value = f, De({
			kind: "move",
			move: f
		}), e.undoToast(u?.text ?? (s.length > 1 ? `移动了 ${s.length} 枚棋子` : "棋子已移动"), p, u ? { actions: u.actions } : {}), f;
	}
	function He(e) {
		return Be(e.flatMap(({ id: e, at: t }) => {
			let n = ve(e, [t], {
				tactical: !1,
				snap: !1
			});
			return n ? [{
				...n,
				path: [n.path[0], n.want]
			}] : [];
		}), "teleport");
	}
	function L(e, t) {
		let n = e.flatMap((e) => ve(e.id, e.points, t) ?? []), r = t.tactical ? "move" : "place";
		if (be.value && n.length === 1) {
			let e = N(tt(n[0].token).personId);
			if (e?.leader) {
				let e = P(n[0], t);
				return Be([...n, ...e.plans], r, e.lagged);
			}
			e && xe();
		}
		return Be(n, r);
	}
	let R = {
		width: 1,
		height: 1
	};
	function We(e) {
		return w.stateOfTeam(e).folded.flatMap((e) => O(e.token).filter((e) => e.id === te.value?.modes[0]?.id)).sort((e, t) => e.feet - t.feet)[0] ?? null;
	}
	function Ke(t, n, r) {
		let i = w.stateOfTeam(t).marker;
		if (!i?.point || !e.current || !n.length) return null;
		let a = i.point, o = he(n.at(-1), R, r.snap), s = We(t);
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
		let c = ge(a, [...n.slice(0, -1), o], R, r.snap);
		return {
			from: a,
			path: c.path,
			want: o,
			mode: s,
			..._e(c.path, R, s),
			by: c.by
		};
	}
	let qe = () => Dr(e.current, Ae());
	async function Je(n, r, i) {
		let o = Ke(n, r, i);
		if (!o) return;
		let s = o.path.at(-1), l = o.by, u = l ? {
			text: `队伍：${l.door ? l.ds === 2 ? "前面的门锁着" : "前面的门关着" : c() ? "前方受阻" : "被墙挡住了"}`,
			actions: [{
				label: "直接过去",
				run: () => void Je(n, [o.want], {
					tactical: !1,
					snap: i.snap
				})
			}, ...l.door ? [{
				label: l.ds === 2 ? "解锁并打开" : "开门",
				run: () => void a(l.id, 1)
			}] : []]
		} : null;
		if (Math.hypot(s.x - o.from.x, s.y - o.from.y) <= .5) {
			u && t.push("info", u.text, {
				actions: u.actions,
				ms: 8e3
			});
			return;
		}
		let d = e.undoMark();
		lt = !0;
		try {
			await e.dragTeamToken(n, s);
		} finally {
			lt = !1, pt = mt();
		}
		let f = e.undoMark();
		if (!f || f === d) return;
		let p = {
			kind: "party-marker",
			who: n,
			memberIds: w.stateOfTeam(n).folded.flatMap((e) => tt(e.token).personId ?? [])
		}, m = {
			id: ++F,
			intent: i.tactical ? "move" : "place",
			actors: [{
				subject: p,
				from: Me(o.from, qe()),
				to: Me(s, qe()),
				path: [...o.path],
				cells: o.cost?.cells ?? 0,
				cost: o.cost?.cost ?? 0,
				difficultExtra: o.cost?.extra ?? 0,
				...o.mode ? { mode: o.mode.id } : {},
				...l ? { blocked: Ie(l) } : {}
			}]
		};
		ke.set(f, m), Te.value = m, De({
			kind: "move",
			move: m
		}), u && e.undoToast(u.text, d, { actions: u.actions });
	}
	let Xe = M(() => e.gridOn?.distance || 5), Ze = (t) => Dr(e.current, typeof t.level == "string" ? t.level : Ae()), Qe = (e) => Number(e.elevation ?? 0) - Ze(e);
	async function $e(n, r, i = !0) {
		let a = e.current;
		if (!a || e.readOnly) return !1;
		let o = n.flatMap((e) => {
			let t = ne(e);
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
			let n = we(a, e), r = Number(e.elevation ?? 0), i = k(e), o = s ? Ks(0, 0, (t - r) / (s.distance || 5), j.value).cells : 0;
			return {
				subject: ye(e),
				from: Me(n, r),
				to: Me(n, t),
				path: [n],
				cells: o,
				cost: o * (i?.surcharge ? 2 : 1),
				difficultExtra: 0,
				...i ? { mode: i.id } : {}
			};
		}), l = e.undoMark();
		lt = !0;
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
			return t.error(`没改成：${Zs(e)}`), !1;
		} finally {
			lt = !1, pt = mt();
		}
		let u = e.drawHistory.past.length, d = l ? ke.get(l) : void 0;
		i && e.mergeSteps(l, `elevation:${a._id}:${[...n].sort().join()}`);
		let f = {
			id: ++F,
			intent: ie.value === "tactical" ? "move" : "place",
			actors: c
		}, p = e.undoMark(), m = e.drawHistory.past.length < u, h = (e) => ({
			...e,
			from: d?.actors.find((t) => JSON.stringify(t.subject) === JSON.stringify(e.subject))?.from ?? e.from
		});
		return p && p !== l && ke.set(p, m ? {
			...f,
			actors: c.map(h)
		} : f), Te.value = f, De({
			kind: "move",
			move: f
		}), !0;
	}
	let nt = (e, t) => $e(e, (e) => Number(e.elevation ?? 0) + t), rt = (e, t) => $e(e, (e) => Ze(e) + t, !1);
	async function at(n, r) {
		let i = e.current, a = n.flatMap((e) => {
			let t = ne(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!i || !a.length || e.readOnly) return !1;
		let o = e.undoMark(), s = Ae();
		lt = !0;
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
			return t.error(`没移动成：${Zs(e)}`), !1;
		} finally {
			lt = !1, pt = mt();
		}
		e.openLevel(r);
		let c = a.map((e) => {
			let t = we(i, e), n = Number(e.elevation ?? 0), a = {
				sceneId: i._id,
				at: t,
				elevation: n
			};
			return {
				subject: ye(e),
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
			id: ++F,
			intent: "teleport",
			actors: c
		}, u = e.undoMark();
		return u && u !== o && ke.set(u, l), Te.value = l, De({
			kind: "move",
			move: l
		}), e.undoToast("换到上一层了", o), !0;
	}
	async function ot(r, i, a = !0) {
		let o = e.current;
		if (!o) return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), !1;
		let s = r.flatMap((e) => {
			let t = w.spot(e.scene, e.id);
			return t && t.token.locked !== !0 ? [{
				from: e.scene,
				token: t.token
			}] : [];
		}), c = s[0];
		if (!c) return t.info(r.length ? "位置锁着，先解开" : "这枚棋子已经不在了"), !1;
		let l = Ae(), u = me(o), d = we(e.scenes.find((e) => e._id === c.from), c.token), f = e.wholeMap, p = {
			noteLinks: {
				remove: [],
				add: []
			},
			relLinks: {
				remove: [],
				add: []
			}
		}, m = [], h = [];
		for (let { from: t, token: r } of s) {
			let s = e.scenes.find((e) => e._id === t), c = we(s, r), g = w.placeAt(o._id, {
				x: i.x + c.x - d.x,
				y: i.y + c.y - d.y
			}, le(r), a), _ = Or(r.elevation, Dr(s, r.level), Dr(o, l)), v = t !== o._id && w.spot(o._id, r._id) ? T() : r._id, y = {
				...r,
				_id: v,
				...g,
				elevation: _,
				...l ? { level: l } : {}
			};
			if (t !== o._id) {
				m.push({
					scene: t,
					id: r._id,
					token: null
				});
				let e = it(f, Le(t, r._id), Le(o._id, v));
				f = n(f, e), p.noteLinks.remove.push(...e.noteLinks.remove), p.noteLinks.add.push(...e.noteLinks.add), p.relLinks.remove.push(...e.relLinks.remove), p.relLinks.add.push(...e.relLinks.add);
			}
			m.push({
				scene: o._id,
				id: v,
				token: y
			});
			let ee = pe(le(r)), b = {
				x: g.x - u.x + ee.width / 2,
				y: g.y - u.y + ee.height / 2
			};
			h.push({
				subject: ye(y),
				from: {
					sceneId: t,
					levelId: typeof r.level == "string" ? r.level : null,
					at: c,
					elevation: Number(r.elevation ?? 0)
				},
				to: Me(b, _),
				path: [b],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			});
		}
		let g = e.undoMark();
		lt = !0;
		let _ = s.some((e) => e.from !== o._id);
		try {
			await e.writeTokens(m, _ ? p : void 0);
		} catch (e) {
			return t.error(`没移动成：${Zs(e)}`), !1;
		} finally {
			lt = !1, pt = mt();
		}
		let v = {
			id: ++F,
			intent: "teleport",
			actors: h
		}, y = e.undoMark();
		return y && y !== g && ke.set(y, v), Te.value = v, De({
			kind: "move",
			move: v
		}), e.undoToast(s.length > 1 ? `移过来 ${s.length} 枚棋子` : `已把「${w.nameOf(c.token)}」移过来`, g), !0;
	}
	function st() {
		let t = e.current;
		if (!t) return [];
		let n = Ae(), r = (t.tokens ?? []).filter((e) => !n || !e.level || e.level === n).map((e) => ({
			subject: ye(e),
			sceneId: t._id,
			levelId: n,
			at: we(t, e),
			elevation: Number(e.elevation ?? 0),
			rotation: Number(e.rotation ?? 0)
		})), i = w.teams.flatMap((e) => {
			let r = w.stateOfTeam(e.who);
			return r.markerHere && r.marker?.point && r.folded.length ? [{
				subject: {
					kind: "party-marker",
					who: e.who,
					memberIds: r.folded.flatMap((e) => tt(e.token).personId ?? [])
				},
				sceneId: t._id,
				levelId: n,
				at: r.marker.point,
				elevation: qe(),
				rotation: 0
			}] : [];
		});
		return [...r, ...i];
	}
	let ct = () => u().map((e) => {
		let t = ut(e);
		return {
			id: e._id,
			c: e.c,
			sight: t.sight,
			light: t.light,
			side: Ee(e),
			open: t.door > 0 && t.ds === 1
		};
	}), lt = !1, pt = "", mt = () => JSON.stringify(st().map((e) => [
		e.subject.kind === "token" ? e.subject.tokenId : e.subject.who,
		e.sceneId,
		e.levelId,
		Math.round(e.at.x),
		Math.round(e.at.y),
		e.elevation
	]));
	return dt(() => `${e.current?._id}|${e.level?._id}`, () => {
		pt = mt(), De({ kind: "level" });
	}, { immediate: !0 }), dt(() => e.wholeMap, () => {
		if (lt || e.stepping) return;
		let t = mt();
		if (t === pt) return;
		let n = new Map(JSON.parse(pt || "[]").map((e) => [e[0], e]));
		pt = t;
		let r = st().flatMap((e) => {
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
		r.length && (Te.value = {
			id: ++F,
			intent: "teleport",
			actors: r
		}, De({
			kind: "move",
			move: Te.value
		}));
	}, { flush: "post" }), dt(() => e.drawHistory, (e, t) => {
		let n = t.past.length && e.future.at(-1) === t.past.at(-1) ? t.past.at(-1) : null, r = t.future.length && e.past.at(-1) === t.future.at(-1) ? t.future.at(-1) : null, i = n ?? r;
		i && (pt = mt(), De({
			kind: n ? "undo" : "redo",
			move: ke.get(i) ?? null
		}));
	}, { flush: "sync" }), {
		terrain: S,
		setDoor: a,
		wallById: i,
		walls: u,
		drawWalls: h,
		cut: g,
		moveCorner: _,
		removeWall: v,
		setKind: ee,
		flip: b,
		setBlock: x,
		follow: be,
		leading: N,
		followPlans: P,
		movesOf: D,
		optionsOf: O,
		modeOf: k,
		sharedOptions: A,
		setMode: re,
		style: ie,
		setStyle: ae,
		blockers: se,
		diagonals: j,
		plan: ve,
		planTeam: Ke,
		teamMode: We,
		moveTokens: L,
		moveTeam: Je,
		sendHere: ot,
		heightStep: Xe,
		aboveOf: Qe,
		setElevations: $e,
		rise: nt,
		setAbove: rt,
		toLevel: at,
		teleport: He,
		commitPlans: Be,
		lastMove: Te,
		onNotice: Oe,
		observers: st,
		sightWalls: ct
	};
}), $s = class {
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
}, ec = {
	ADD: "add",
	REMOVE: "remove"
}, tc = { LENGTH: "length" }, nc = class extends Tt {
	constructor(e, t, n) {
		super(e), this.element = t, this.index = n;
	}
}, rc = class extends St {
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
		return this.get(tc.LENGTH);
	}
	insertAt(e, t) {
		if (e < 0 || e > this.getLength()) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t), this.array_.splice(e, 0, t), this.updateLength_(), this.dispatchEvent(new nc(ec.ADD, t, e));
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
		return this.array_.splice(e, 1), this.updateLength_(), this.dispatchEvent(new nc(ec.REMOVE, t, e)), t;
	}
	setAt(e, t) {
		if (e >= this.getLength()) {
			this.insertAt(e, t);
			return;
		}
		if (e < 0) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t, e);
		let n = this.array_[e];
		this.array_[e] = t, this.dispatchEvent(new nc(ec.REMOVE, n, e)), this.dispatchEvent(new nc(ec.ADD, t, e));
	}
	updateLength_() {
		this.set(tc.LENGTH, this.array_.length);
	}
	assertUnique_(e, t) {
		let n = this.array_;
		for (let r = 0, i = n.length; r < i; ++r) if (n[r] === e && r !== t) throw Error("Duplicate item added to a unique collection");
	}
}, ic = class extends Tt {
	constructor(e, t, n) {
		super(e), this.map = t, this.frameState = n === void 0 ? null : n;
	}
}, ac = class extends ic {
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
}, U = {
	SINGLECLICK: "singleclick",
	CLICK: B.CLICK,
	DBLCLICK: B.DBLCLICK,
	POINTERDRAG: "pointerdrag",
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, oc = {
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, sc = class extends Wt {
	constructor(e, t) {
		super(e), this.map_ = e, this.clickTimeoutId_, this.emulateClicks_ = !1, this.dragging_ = !1, this.dragListenerKeys_ = [], this.moveTolerance_ = t === void 0 ? 1 : t, this.down_ = null;
		let n = this.map_.getViewport();
		if (!n) throw Error("Map viewport is required");
		this.activePointers_ = [], this.trackedTouches_ = {}, this.element_ = n, this.pointerdownListenerKey_ = z(n, oc.POINTERDOWN, this.handlePointerDown_, this), this.originalPointerMoveEvent_, this.relayedListenerKey_ = z(n, oc.POINTERMOVE, this.relayMoveEvent_, this), this.boundHandleTouchMove_ = this.handleTouchMove_.bind(this), this.element_.addEventListener(B.TOUCHMOVE, this.boundHandleTouchMove_, $t ? { passive: !1 } : !1);
	}
	emulateClick_(e) {
		let t = new ac(U.CLICK, this.map_, e);
		this.dispatchEvent(t), this.clickTimeoutId_ === void 0 ? this.clickTimeoutId_ = setTimeout(() => {
			this.clickTimeoutId_ = void 0;
			let t = new ac(U.SINGLECLICK, this.map_, e);
			this.dispatchEvent(t);
		}, 250) : (clearTimeout(this.clickTimeoutId_), this.clickTimeoutId_ = void 0, t = new ac(U.DBLCLICK, this.map_, e), this.dispatchEvent(t));
	}
	updateActivePointers_(e) {
		let t = e, n = t.pointerId;
		if (t.type == U.POINTERUP || t.type == U.POINTERCANCEL) {
			delete this.trackedTouches_[n];
			for (let e in this.trackedTouches_) if (this.trackedTouches_[e].target !== t.target) {
				delete this.trackedTouches_[e];
				break;
			}
		} else (t.type == U.POINTERDOWN || t.type == U.POINTERMOVE) && (this.trackedTouches_[n] = t);
		this.activePointers_ = Object.values(this.trackedTouches_);
	}
	handlePointerUp_(e) {
		this.updateActivePointers_(e);
		let t = new ac(U.POINTERUP, this.map_, e, void 0, void 0, this.activePointers_);
		this.dispatchEvent(t), this.emulateClicks_ && !t.defaultPrevented && !this.dragging_ && this.isMouseActionButton_(e) && this.down_ && this.emulateClick_(this.down_), this.activePointers_.length === 0 && (this.dragListenerKeys_.forEach(Kt), this.dragListenerKeys_.length = 0, this.dragging_ = !1, this.down_ = null);
	}
	isMouseActionButton_(e) {
		return e.button === 0;
	}
	handlePointerDown_(e) {
		this.emulateClicks_ = this.activePointers_.length === 0, this.updateActivePointers_(e);
		let t = new ac(U.POINTERDOWN, this.map_, e, void 0, void 0, this.activePointers_);
		if (this.dispatchEvent(t), this.down_ = new PointerEvent(e.type, e), Object.defineProperty(this.down_, "target", {
			writable: !1,
			value: e.target
		}), this.dragListenerKeys_.length === 0) {
			let e = this.map_.getOwnerDocument(), t = this.element_;
			if (!t) return;
			if (this.dragListenerKeys_.push(z(e, U.POINTERMOVE, this.handlePointerMove_, this), z(e, U.POINTERUP, this.handlePointerUp_, this), z(t, U.POINTERCANCEL, this.handlePointerUp_, this)), t.getRootNode && t.getRootNode() !== e) {
				let e = t.getRootNode();
				this.dragListenerKeys_.push(z(e, U.POINTERUP, this.handlePointerUp_, this));
			}
		}
	}
	handlePointerMove_(e) {
		if (this.isMoving_(e)) {
			this.updateActivePointers_(e), this.dragging_ = !0;
			let t = new ac(U.POINTERDRAG, this.map_, e, this.dragging_, void 0, this.activePointers_);
			this.dispatchEvent(t);
		}
	}
	relayMoveEvent_(e) {
		this.originalPointerMoveEvent_ = e;
		let t = !!(this.down_ && this.isMoving_(e));
		this.dispatchEvent(new ac(U.POINTERMOVE, this.map_, e, t));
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
		this.relayedListenerKey_ &&= (Kt(this.relayedListenerKey_), void 0), e && e.removeEventListener(B.TOUCHMOVE, this.boundHandleTouchMove_), this.pointerdownListenerKey_ &&= (Kt(this.pointerdownListenerKey_), void 0), this.dragListenerKeys_.forEach(Kt), this.dragListenerKeys_.length = 0, this.element_ = void 0, super.disposeInternal();
	}
}, cc = {
	POSTRENDER: "postrender",
	MOVESTART: "movestart",
	MOVEEND: "moveend",
	LOADSTART: "loadstart",
	LOADEND: "loadend"
}, lc = {
	LAYERGROUP: "layergroup",
	SIZE: "size",
	TARGET: "target",
	VIEW: "view"
}, uc = Infinity, dc = class {
	constructor(e, t) {
		this.priorityFunction_ = e, this.keyFunction_ = t, this.elements_ = [], this.priorities_ = [], this.queuedElements_ = {};
	}
	clear() {
		this.elements_.length = 0, this.priorities_.length = 0, Jt(this.queuedElements_);
	}
	dequeue() {
		let e = this.elements_, t = this.priorities_, n = e[0];
		e.length == 1 ? (e.length = 0, t.length = 0) : (e[0] = e.pop(), t[0] = t.pop(), this.siftUp_(0));
		let r = this.keyFunction_(n);
		return delete this.queuedElements_[r], n;
	}
	enqueue(e) {
		an(!(this.keyFunction_(e) in this.queuedElements_), "Tried to enqueue an `element` that was already added to the queue");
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
}, fc = class extends dc {
	constructor(e, t) {
		super((t) => e.apply(null, t), (e) => e[0].getKey()), this.boundHandleTileChange_ = this.handleTileChange.bind(this), this.tileChangeCallback_ = t, this.tilesLoading_ = 0, this.tilesLoadingKeys_ = {};
	}
	enqueue(e) {
		let t = super.enqueue(e);
		return t && e[0].addEventListener(B.CHANGE, this.boundHandleTileChange_), t;
	}
	getTilesLoading() {
		return this.tilesLoading_;
	}
	handleTileChange(e) {
		let t = e.target, n = t.getState();
		if (n === Xt.LOADED || n === Xt.ERROR || n === Xt.EMPTY) {
			n !== Xt.ERROR && t.removeEventListener(B.CHANGE, this.boundHandleTileChange_);
			let e = t.getKey();
			e in this.tilesLoadingKeys_ && (delete this.tilesLoadingKeys_[e], --this.tilesLoading_), this.tileChangeCallback_();
		}
	}
	loadMoreTiles(e, t) {
		let n = 0;
		for (; this.tilesLoading_ < e && n < t && this.getCount() > 0;) {
			let e = this.dequeue()[0], t = e.getKey();
			e.getState() === Xt.IDLE && !(t in this.tilesLoadingKeys_) && (this.tilesLoadingKeys_[t] = !0, ++this.tilesLoading_, ++n, e.load());
		}
	}
};
function pc(e, t, n, r, i) {
	if (!e || !(n in e.wantedTiles) || !e.wantedTiles[n][t.getKey()]) return uc;
	let a = e.viewState.center, o = r[0] - a[0], s = r[1] - a[1];
	return 65536 * Math.log(i) + Math.sqrt(o * o + s * s) / i;
}
// node_modules/ol/ViewHint.js
var mc = {
	ANIMATING: 0,
	INTERACTING: 1
}, hc = {
	CENTER: "center",
	RESOLUTION: "resolution",
	ROTATION: "rotation"
};
// node_modules/ol/centerconstraint.js
function gc(e, t, n) {
	return (function(r, i, a, o, s) {
		if (!r) return;
		if (!i && !t) return r;
		let c = t ? 0 : a[0] * (i ?? 0), l = t ? 0 : a[1] * (i ?? 0), u = s ? s[0] : 0, d = s ? s[1] : 0, f = e[0] + c / 2 + u, p = e[2] - c / 2 + u, m = e[1] + l / 2 + d, h = e[3] - l / 2 + d;
		f > p && (f = (p + f) / 2, p = f), m > h && (m = (h + m) / 2, h = m);
		let g = wn(r[0], f, p), _ = wn(r[1], m, h);
		if (o && n && i) {
			let e = 30 * i;
			g += -e * Math.log(1 + Math.max(0, f - r[0]) / e) + e * Math.log(1 + Math.max(0, r[0] - p) / e), _ += -e * Math.log(1 + Math.max(0, m - r[1]) / e) + e * Math.log(1 + Math.max(0, r[1] - h) / e);
		}
		return [g, _];
	});
}
function _c(e) {
	return e;
}
// node_modules/ol/geom/flat/transform.js
function vc(e, t, n, r, i, a, o) {
	a ||= [], o ||= 2;
	let s = 0;
	for (let c = t; c < n; c += r) {
		let t = e[c], n = e[c + 1];
		a[s++] = i[0] * t + i[2] * n + i[4], a[s++] = i[1] * t + i[3] * n + i[5];
		for (let t = 2; t < o; t++) a[s++] = e[c + t];
	}
	return a && a.length != s && (a.length = s), a;
}
function yc(e, t, n, r, i, a, o) {
	o ||= [];
	let s = Math.cos(i), c = Math.sin(i), l = a[0], u = a[1], d = 0;
	for (let i = t; i < n; i += r) {
		let t = e[i] - l, n = e[i + 1] - u;
		o[d++] = l + t * s - n * c, o[d++] = u + t * c + n * s;
		for (let t = i + 2; t < i + r; ++t) o[d++] = e[t];
	}
	return o && o.length != d && (o.length = d), o;
}
function bc(e, t, n, r, i, a, o, s) {
	s ||= [];
	let c = o[0], l = o[1], u = 0;
	for (let o = t; o < n; o += r) {
		let t = e[o] - c, n = e[o + 1] - l;
		s[u++] = c + i * t, s[u++] = l + a * n;
		for (let t = o + 2; t < o + r; ++t) s[u++] = e[t];
	}
	return s && s.length != u && (s.length = u), s;
}
function xc(e, t, n, r, i, a, o) {
	o ||= [];
	let s = 0;
	for (let c = t; c < n; c += r) {
		o[s++] = e[c] + i, o[s++] = e[c + 1] + a;
		for (let t = c + 2; t < c + r; ++t) o[s++] = e[t];
	}
	return o && o.length != s && (o.length = s), o;
}
// node_modules/ol/geom/Geometry.js
var Sc = Ut(), Cc = [NaN, NaN], wc = class extends St {
	constructor() {
		super(), this.extent_ = $n(), this.extentRevision_ = -1, this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = 0, this.simplifyTransformedInternal = yt((e, t, n) => {
			if (!n) return this.getSimplifiedGeometry(t);
			let r = this.clone();
			return r.applyTransform(n), r.getSimplifiedGeometry(t);
		});
	}
	simplifyTransformed(e, t) {
		return this.simplifyTransformedInternal(this.getRevision(), e, t);
	}
	clone() {
		return H();
	}
	closestPointXY(e, t, n, r) {
		return H();
	}
	containsXY(e, t) {
		return this.closestPointXY(e, t, Cc, Number.MIN_VALUE) === 0;
	}
	getClosestPoint(e, t) {
		return t ||= [NaN, NaN], this.closestPointXY(e[0], e[1], t, Infinity), t;
	}
	intersectsCoordinate(e) {
		return this.containsXY(e[0], e[1]);
	}
	computeExtent(e) {
		return H();
	}
	getExtent(e) {
		if (this.extentRevision_ != this.getRevision()) {
			let e = this.computeExtent(this.extent_);
			(isNaN(e[0]) || isNaN(e[1])) && qn(e), this.extentRevision_ = this.getRevision();
		}
		return Vn(this.extent_, e);
	}
	rotate(e, t) {
		H();
	}
	scale(e, t, n) {
		H();
	}
	simplify(e) {
		return this.getSimplifiedGeometry(e * e);
	}
	getSimplifiedGeometry(e) {
		return H();
	}
	getType() {
		return H();
	}
	applyTransform(e) {
		H();
	}
	intersectsExtent(e) {
		return H();
	}
	translate(e, t) {
		H();
	}
	transform(e, t) {
		let n = Ft(e);
		if (!n) return this;
		let r = n.getUnits() == "tile-pixels" ? function(e, r, i) {
			let a = n.getExtent(), o = n.getWorldExtent(), s = Ln(o) / Ln(a);
			jn(Sc, o[0], o[3], s, -s, 0, 0, 0);
			let c = vc(e, 0, e.length, i, Sc, r), l = Fn(n, t);
			return l ? l(c, c, i) : c;
		} : Fn(n, t);
		return r && this.applyTransform(r), this;
	}
}, Tc = class extends wc {
	constructor() {
		super(), this.layout = "XY", this.stride = 2, this.flatCoordinates;
	}
	computeExtent(e) {
		return Xn(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	getCoordinates() {
		return H();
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
		this.stride = Dc(e), this.layout = e, this.flatCoordinates = t;
	}
	setCoordinates(e, t) {
		H();
	}
	setLayout(e, t, n) {
		let r;
		if (e) r = Dc(e);
		else {
			for (let e = 0; e < n; ++e) {
				if (t.length === 0) {
					this.layout = "XY", this.stride = 2;
					return;
				}
				t = t[0];
			}
			r = t.length, e = Ec(r);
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
			yc(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
	scale(e, t, n) {
		t === void 0 && (t = e), n ||= In(this.getExtent());
		let r = this.getFlatCoordinates();
		if (r) {
			let i = this.getStride();
			bc(r, 0, r.length, i, e, t, n, r), this.changed();
		}
	}
	translate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			xc(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
};
function Ec(e) {
	let t;
	return e == 2 ? t = "XY" : e == 3 ? t = "XYZ" : e == 4 && (t = "XYZM"), t;
}
function Dc(e) {
	let t;
	return e == "XY" ? t = 2 : e == "XYZ" || e == "XYM" ? t = 3 : e == "XYZM" && (t = 4), t;
}
function Oc(e, t, n) {
	let r = e.getFlatCoordinates();
	if (!r) return null;
	let i = e.getStride();
	return vc(r, 0, r.length, i, t, n);
}
// node_modules/ol/geom/flat/area.js
function kc(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1], s = 0, c = 0;
	for (; t < n; t += r) {
		let n = e[t] - a, r = e[t + 1] - o;
		i += c * n - s * r, s = n, c = r;
	}
	return i / 2;
}
function Ac(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += kc(e, t, o, r), t = o;
	}
	return i;
}
function jc(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Ac(e, t, o, r), t = o[o.length - 1];
	}
	return i;
}
// node_modules/ol/geom/flat/closest.js
function Mc(e, t, n, r, i, a, o) {
	let s = e[t], c = e[t + 1], l = e[n] - s, u = e[n + 1] - c, d;
	if (l === 0 && u === 0) d = t;
	else {
		let f = ((i - s) * l + (a - c) * u) / (l * l + u * u);
		if (f > 1) d = n;
		else if (f > 0) {
			for (let i = 0; i < r; ++i) o[i] = pn(e[t + i], e[n + i], f);
			o.length = r;
			return;
		} else d = t;
	}
	for (let t = 0; t < r; ++t) o[t] = e[d + t];
	o.length = r;
}
function Nc(e, t, n, r, i) {
	let a = e[t], o = e[t + 1];
	for (t += r; t < n; t += r) {
		let n = e[t], r = e[t + 1], s = nn(a, o, n, r);
		s > i && (i = s), a = n, o = r;
	}
	return i;
}
function Pc(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = Nc(e, t, o, r, i), t = o;
	}
	return i;
}
function Fc(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = Pc(e, t, o, r, i), t = o[o.length - 1];
	}
	return i;
}
function Ic(e, t, n, r, i, a, o, s, c, l, u) {
	if (t == n) return l;
	let d, f;
	if (i === 0) {
		if (f = nn(o, s, e[t], e[t + 1]), f < l) {
			for (d = 0; d < r; ++d) c[d] = e[t + d];
			return c.length = r, f;
		}
		return l;
	}
	u ||= [NaN, NaN];
	let p = t + r;
	for (; p < n;) if (Mc(e, p - r, p, r, o, s, u), f = nn(o, s, u[0], u[1]), f < l) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r, p += r;
	} else p += r * Math.max((Math.sqrt(f) - Math.sqrt(l)) / i | 0, 1);
	if (a && (Mc(e, n - r, t, r, o, s, u), f = nn(o, s, u[0], u[1]), f < l)) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r;
	}
	return l;
}
function Lc(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Ic(e, t, f, r, i, a, o, s, c, l, u), t = f;
	}
	return l;
}
function Rc(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Lc(e, t, f, r, i, a, o, s, c, l, u), t = f[f.length - 1];
	}
	return l;
}
// node_modules/ol/geom/flat/deflate.js
function zc(e, t, n, r) {
	for (let i = 0; i < r; ++i) e[t++] = n[i];
	return t;
}
function Bc(e, t, n, r) {
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (let n = 0; n < r; ++n) e[t++] = a[n];
	}
	return t;
}
function Vc(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = Bc(e, t, n[o], r);
		i[a++] = s, t = s;
	}
	return i.length = a, i;
}
function Hc(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = Vc(e, t, n[o], r, i[a]);
		s.length === 0 && (s[0] = t), i[a++] = s, t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/inflate.js
function Uc(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = t; o < n; o += r) i[a++] = e.slice(o, o + r);
	return i.length = a, i;
}
function Wc(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = Uc(e, t, s, r, i[a]), t = s;
	}
	return i.length = a, i;
}
function Gc(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = s.length === 1 && s[0] === t ? [] : Wc(e, t, s, r, i[a]), t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/simplify.js
function Kc(e, t, n, r, i, a, o) {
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
			let n = e[t], r = e[t + 1], i = yn(n, r, s, d, f, p);
			i > o && (u = t, o = i);
		}
		o > i && (c[(u - t) / r] = 1, a + r < u && l.push(a, u), u + r < n && l.push(u, n));
	}
	for (let n = 0; n < s; ++n) c[n] && (a[o++] = e[t + n * r], a[o++] = e[t + n * r + 1]);
	return o;
}
function qc(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = Kc(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function Jc(e, t) {
	return t * Math.round(e / t);
}
function Yc(e, t, n, r, i, a, o) {
	if (t == n) return o;
	let s = Jc(e[t], i), c = Jc(e[t + 1], i);
	t += r, a[o++] = s, a[o++] = c;
	let l, u;
	do
		if (l = Jc(e[t], i), u = Jc(e[t + 1], i), t += r, t == n) return a[o++] = l, a[o++] = u, o;
	while (l == s && u == c);
	for (; t < n;) {
		let n = Jc(e[t], i), d = Jc(e[t + 1], i);
		if (t += r, n == l && d == u) continue;
		let f = l - s, p = u - c, m = n - s, h = d - c;
		f * h == p * m && (f < 0 && m < f || f == m || f > 0 && m > f) && (p < 0 && h < p || p == h || p > 0 && h > p) ? (l = n, u = d) : (a[o++] = l, a[o++] = u, s = l, c = u, l = n, u = d);
	}
	return a[o++] = l, a[o++] = u, o;
}
function Xc(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = Yc(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function Zc(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c], u = [];
		o = Xc(e, t, l, r, i, a, o, u), s.push(u), t = l[l.length - 1];
	}
	return o;
}
// node_modules/ol/geom/LinearRing.js
var Qc = class e extends Tc {
	constructor(e, t) {
		super(), this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, t !== void 0 && !Array.isArray(e[0]) ? this.setFlatCoordinates(t, e) : this.setCoordinates(e, t);
	}
	clone() {
		return new e(this.flatCoordinates.slice(), this.layout);
	}
	closestPointXY(e, t, n, r) {
		return r < Gn(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(Nc(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Ic(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	getArea() {
		return kc(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getCoordinates() {
		return Uc(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getSimplifiedGeometryInternal(t) {
		let n = [];
		return n.length = Kc(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, t, n, 0), new e(n, "XY");
	}
	getType() {
		return "LinearRing";
	}
	intersectsExtent(e) {
		return rn(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 1), this.flatCoordinates ||= [], this.flatCoordinates.length = Bc(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
}, $c = class e extends Tc {
	constructor(e, t) {
		super(), this.setCoordinates(e, t);
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout);
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		let i = this.flatCoordinates, a = nn(e, t, i[0], i[1]);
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
		return Zn(this.flatCoordinates, e);
	}
	getType() {
		return "Point";
	}
	intersectsExtent(e) {
		return Kn(e, this.flatCoordinates[0], this.flatCoordinates[1]);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 0), this.flatCoordinates ||= [], this.flatCoordinates.length = zc(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
};
// node_modules/ol/geom/flat/interiorpoint.js
function el(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m = i[a + 1], h = [];
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (u = e[a - r], f = e[a - r + 1], s = t; s < a; s += r) d = e[s], p = e[s + 1], (m <= f && p <= m || f <= m && m <= p) && (l = (m - f) / (p - f) * (d - u) + u, h.push(l)), u = d, f = p;
	}
	let g = NaN, _ = -Infinity;
	for (h.sort(It), u = h[0], s = 1, c = h.length; s < c; ++s) {
		d = h[s];
		let i = Math.abs(d - u);
		i > _ && (l = (u + d) / 2, Mn(e, t, n, r, l, m) && (g = l, _ = i)), u = d;
	}
	return isNaN(g) && (g = i[a]), o ? (o.push(g, m, _), o) : [
		g,
		m,
		_
	];
}
function tl(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		a = el(e, t, s, r, i, 2 * o, a), t = s[s.length - 1];
	}
	return a;
}
// node_modules/ol/geom/flat/reverse.js
function nl(e, t, n, r) {
	for (; t < n - r;) {
		for (let i = 0; i < r; ++i) {
			let a = e[t + i];
			e[t + i] = e[n - r + i], e[n - r + i] = a;
		}
		t += r, n -= r;
	}
}
// node_modules/ol/geom/flat/orient.js
function rl(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		i += (n - a) * (r + o), a = n, o = r;
	}
	return i === 0 ? void 0 : i > 0;
}
function il(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = rl(e, t, o, r);
		if (a === 0) {
			if (i && s || !i && !s) return !1;
		} else if (i && !s || !i && s) return !1;
		t = o;
	}
	return !0;
}
function al(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (!il(e, t, o, r, i)) return !1;
		o.length && (t = o[o.length - 1]);
	}
	return !0;
}
function ol(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = rl(e, t, o, r);
		(a === 0 ? i && s || !i && !s : i && !s || !i && s) && nl(e, t, o, r), t = o;
	}
	return t;
}
function sl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) t = ol(e, t, n[a], r, i);
	return t;
}
function cl(e, t) {
	let n = [], r = 0, i = 0, a;
	for (let o = 0, s = t.length; o < s; ++o) {
		let s = t[o], c = rl(e, r, s, 2);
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
var ll = class e extends Tc {
	constructor(e, t, n) {
		super(), this.ends_ = [], this.flatInteriorPointRevision_ = -1, this.flatInteriorPoint_ = null, this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, this.orientedRevision_ = -1, this.orientedFlatCoordinates_ = null, t !== void 0 && n ? (this.setFlatCoordinates(t, e), this.ends_ = n) : this.setCoordinates(e, t);
	}
	appendLinearRing(e) {
		this.flatCoordinates ? jt(this.flatCoordinates, e.getFlatCoordinates()) : this.flatCoordinates = e.getFlatCoordinates().slice(), this.ends_.push(this.flatCoordinates.length), this.changed();
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout, this.ends_.slice());
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		return r < Gn(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(Pc(this.flatCoordinates, 0, this.ends_, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Lc(this.flatCoordinates, 0, this.ends_, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	containsXY(e, t) {
		return Mn(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, t);
	}
	getArea() {
		return Ac(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride);
	}
	getCoordinates(e) {
		let t;
		return e === void 0 ? t = this.flatCoordinates : (t = this.getOrientedFlatCoordinates().slice(), ol(t, 0, this.ends_, this.stride, e)), Wc(t, 0, this.ends_, this.stride);
	}
	getEnds() {
		return this.ends_;
	}
	getFlatInteriorPoint() {
		if (this.flatInteriorPointRevision_ != this.getRevision()) {
			let e = In(this.getExtent());
			this.flatInteriorPoint_ = el(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, 0), this.flatInteriorPointRevision_ = this.getRevision();
		}
		return this.flatInteriorPoint_;
	}
	getInteriorPoint() {
		return new $c(this.getFlatInteriorPoint(), "XYM");
	}
	getLinearRingCount() {
		return this.ends_.length;
	}
	getLinearRing(e) {
		return e < 0 || this.ends_.length <= e ? null : new Qc(this.flatCoordinates.slice(e === 0 ? 0 : this.ends_[e - 1], this.ends_[e]), this.layout);
	}
	getLinearRings() {
		let e = this.layout, t = this.flatCoordinates, n = this.ends_, r = [], i = 0;
		for (let a = 0, o = n.length; a < o; ++a) {
			let o = n[a], s = new Qc(t.slice(i, o), e);
			r.push(s), i = o;
		}
		return r;
	}
	getOrientedFlatCoordinates() {
		if (this.orientedRevision_ != this.getRevision()) {
			let e = this.flatCoordinates;
			il(e, 0, this.ends_, this.stride) ? this.orientedFlatCoordinates_ = e : (this.orientedFlatCoordinates_ = e.slice(), this.orientedFlatCoordinates_.length = ol(this.orientedFlatCoordinates_, 0, this.ends_, this.stride)), this.orientedRevision_ = this.getRevision();
		}
		return this.orientedFlatCoordinates_;
	}
	getSimplifiedGeometryInternal(t) {
		let n = [], r = [];
		return n.length = Xc(this.flatCoordinates, 0, this.ends_, this.stride, Math.sqrt(t), n, 0, r), new e(n, "XY", r);
	}
	getType() {
		return "Polygon";
	}
	intersectsExtent(e) {
		return kn(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 2), this.flatCoordinates ||= [];
		let n = Vc(this.flatCoordinates, 0, e, this.stride, this.ends_);
		this.flatCoordinates.length = n.length === 0 ? 0 : n[n.length - 1], this.changed();
	}
};
function ul(e) {
	if (zn(e)) throw Error("Cannot create polygon from empty extent");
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
	return new ll(a, "XY", [a.length]);
}
// node_modules/ol/resolutionconstraint.js
function dl(e, t, n, r) {
	let i = Hn(t) / n[0], a = Ln(t) / n[1];
	return r ? Math.min(e, Math.max(i, a)) : Math.min(e, Math.min(i, a));
}
function fl(e, t, n) {
	let r = Math.min(e, t);
	return r *= Math.log(1 + 50 * Math.max(0, e / t - 1)) / 50 + 1, n && (r = Math.max(r, n), r /= Math.log(1 + 50 * Math.max(0, n / e - 1)) / 50 + 1), wn(r, n / 2, t * 2);
}
function pl(e, t, n, r) {
	return t = t === void 0 || t, (function(i, a, o, s) {
		if (i !== void 0) {
			let c = e[0], l = e[e.length - 1], u = n ? dl(c, n, o, !!r) : c;
			if (s) return t ? fl(i, u, l) : wn(i, l, u);
			let d = Math.floor(Vt(e, Math.min(u, i), a));
			return e[d] > u && d < e.length - 1 ? e[d + 1] : e[d];
		}
	});
}
function ml(e, t, n, r, i, a) {
	return r = r === void 0 || r, n = n === void 0 ? 0 : n, (function(o, s, c, l) {
		if (o !== void 0) {
			let u = i ? dl(t, i, c, !!a) : t;
			if (l) return r ? fl(o, u, n) : wn(o, n, u);
			let d = Math.ceil(Math.log(t / u) / Math.log(e) - 1e-9), f = -s * .499999999 + .5, p = Math.floor(Math.log(t / Math.min(u, o)) / Math.log(e) + f), m = t / e ** +Math.max(d, p);
			return wn(m, n, u);
		}
	});
}
function hl(e, t, n, r, i) {
	return n = n === void 0 || n, (function(a, o, s, c) {
		if (a !== void 0) {
			let o = r ? dl(e, r, s, !!i) : e;
			return !n || !c ? wn(a, t, o) : fl(a, o, t);
		}
	});
}
// node_modules/ol/rotationconstraint.js
function gl(e) {
	if (e !== void 0) return 0;
}
function _l(e) {
	if (e !== void 0) return e;
}
function vl(e) {
	let t = 2 * Math.PI / e;
	return (function(e, n) {
		if (n) return e;
		if (e !== void 0) return e = Math.floor(e / t + .5) * t, e;
	});
}
function yl(e) {
	let t = e === void 0 ? sn(5) : e;
	return (function(e, n) {
		return n || e === void 0 ? e : Math.abs(e) <= t ? 0 : e;
	});
}
// node_modules/ol/View.js
var bl = 0, xl = class extends St {
	constructor(e) {
		super(), this.on, this.once, this.un, e = Object.assign({}, e), this.hints_ = [0, 0], this.animations_ = [], this.updateAnimationKey_, this.projection_ = ln(e.projection, "EPSG:3857"), this.viewportSize_ = [100, 100], this.targetCenter_ = null, this.targetResolution_, this.targetRotation_, this.nextCenter_ = null, this.nextResolution_, this.nextRotation_, this.cancelAnchor_ = void 0, e.projection && Lt(), e.center && (e.center = Et(e.center, this.projection_)), e.extent && (e.extent = At(e.extent, this.projection_)), this.applyOptions_(e);
	}
	applyOptions_(e) {
		let t = Object.assign({}, e);
		for (let e in hc) delete t[e];
		this.setProperties(t, !0);
		let n = wl(e);
		this.maxResolution_ = n.maxResolution, this.minResolution_ = n.minResolution, this.zoomFactor_ = n.zoomFactor, this.resolutions_ = e.resolutions, this.padding_ = e.padding, this.minZoom_ = n.minZoom;
		let r = Cl(e), i = n.constraint, a = Tl(e);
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
			n.center && (n = Object.assign({}, n), n.center = Et(n.center, this.getProjection())), n.anchor && (n = Object.assign({}, n), n.anchor = Et(n.anchor, this.getProjection())), t[e] = n;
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
			n && Sl(n, !0);
			return;
		}
		let i = Date.now(), a = this.targetCenter_.slice(), o = this.targetResolution_, s = this.targetRotation_, c = [];
		for (; r < t; ++r) {
			let e = arguments[r], t = {
				start: i,
				complete: !1,
				anchor: e.anchor,
				duration: e.duration === void 0 ? 1e3 : e.duration,
				easing: e.easing || Yt,
				callback: n
			};
			if (e.center && (t.sourceCenter = a, t.targetCenter = e.center.slice(), a = t.targetCenter), e.zoom === void 0 ? e.resolution && (t.sourceResolution = o, t.targetResolution = e.resolution, o = t.targetResolution) : (t.sourceResolution = o, t.targetResolution = this.getResolutionForZoom(e.zoom), o = t.targetResolution), e.rotation !== void 0) {
				t.sourceRotation = s;
				let n = On(e.rotation - s + Math.PI, 2 * Math.PI) - Math.PI;
				t.targetRotation = s + n, s = t.targetRotation;
			}
			El(t) ? t.complete = !0 : i += t.duration, c.push(t);
		}
		this.animations_.push(c), this.setHint(mc.ANIMATING, 1), this.updateAnimations_();
	}
	getAnimating() {
		return this.hints_[mc.ANIMATING] > 0;
	}
	getInteracting() {
		return this.hints_[mc.INTERACTING] > 0;
	}
	cancelAnimations() {
		this.setHint(mc.ANIMATING, -this.hints_[mc.ANIMATING]);
		let e;
		for (let t = 0, n = this.animations_.length; t < n; ++t) {
			let n = this.animations_[t];
			if (n[0].callback && Sl(n[0].callback, !1), !e) for (let t = 0, r = n.length; t < r; ++t) {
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
					let e = c === 1 ? On(a.targetRotation + Math.PI, 2 * Math.PI) - Math.PI : a.sourceRotation + c * (a.targetRotation - a.sourceRotation);
					if (a.anchor) {
						let t = this.constraints_.rotation(e, !0);
						this.targetCenter_ = this.calculateCenterRotate(t, a.anchor);
					}
					this.nextRotation_ = a.targetRotation, this.targetRotation_ = e;
				}
				if (this.applyTargetState_(!0), t = !0, !a.complete) break;
			}
			if (i) {
				this.animations_[n] = null, this.setHint(mc.ANIMATING, -1), this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
				let e = r[0].callback;
				e && Sl(e, !0);
			}
		}
		this.animations_ = this.animations_.filter(Boolean), t && this.updateAnimationKey_ === void 0 && (this.updateAnimationKey_ = requestAnimationFrame(this.updateAnimations_.bind(this)));
	}
	calculateCenterRotate(e, t) {
		let n, r = this.getCenterInternal();
		return r !== void 0 && (n = [r[0] - t[0], r[1] - t[1]], gn(n, e - this.getRotation()), vt(n, t)), n;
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
		return e && kt(e, this.getProjection());
	}
	getCenterInternal() {
		return this.get(hc.CENTER);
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
		return Gt(t, this.getProjection());
	}
	calculateExtentInternal(e) {
		e ||= this.getViewportSizeMinusPadding_();
		let t = this.getCenterInternal();
		an(t, "The view center is not defined");
		let n = this.getResolution();
		an(n !== void 0, "The view resolution is not defined");
		let r = this.getRotation();
		return an(r !== void 0, "The view rotation is not defined"), Rn(t, n, r, e);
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
		return this.get(hc.RESOLUTION);
	}
	getResolutions() {
		return this.resolutions_;
	}
	getResolutionForExtent(e, t) {
		return this.getResolutionForExtentInternal(At(e, this.getProjection()), t);
	}
	getResolutionForExtentInternal(e, t) {
		t ||= this.getViewportSizeMinusPadding_();
		let n = Hn(e) / t[0], r = Ln(e) / t[1];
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
		return this.get(hc.ROTATION);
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
			r = Dl(r, this.getViewportSize_(), [e[0] / 2 + i[3], e[1] / 2 + i[0]], t, n);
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
			let i = Vt(this.resolutions_, e, 1);
			t = i, n = this.resolutions_[i], r = i == this.resolutions_.length - 1 ? 2 : n / this.resolutions_[i + 1];
		} else n = this.maxResolution_, r = this.zoomFactor_;
		return t + Math.log(n / e) / Math.log(r);
	}
	getResolutionForZoom(e) {
		if (this.resolutions_?.length) {
			if (this.resolutions_.length === 1) return this.resolutions_[0];
			let t = wn(Math.floor(e), 0, this.resolutions_.length - 2), n = this.resolutions_[t] / this.resolutions_[t + 1];
			return this.resolutions_[t] / n ** +wn(e - t, 0, 1);
		}
		return this.maxResolution_ / this.zoomFactor_ ** +(e - this.minZoom_);
	}
	fit(e, t) {
		let n;
		if (an(Array.isArray(e) || typeof e.getSimplifiedGeometry == "function", "Invalid extent or geometry provided as `geometry`"), Array.isArray(e)) an(!zn(e), "Cannot fit empty extent provided as `geometry`"), n = ul(At(e, this.getProjection()));
		else if (e.getType() === "Circle") {
			let t = At(e.getExtent(), this.getProjection());
			n = ul(t), n.rotate(this.getRotation(), In(t));
		} else {
			let t = qt();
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
		let c = this.getRotation(), l = Math.sin(c), u = Math.cos(c), d = In(o);
		d[0] += (r[1] - r[3]) / 2 * s, d[1] += (r[0] - r[2]) / 2 * s;
		let f = d[0] * u - d[1] * l, p = d[1] * u + d[0] * l, m = this.getConstrainedCenter([f, p], s), h = t.callback ? t.callback : dn;
		t.duration === void 0 ? (this.targetResolution_ = s, this.targetCenter_ = m, this.applyTargetState_(!1, !0), Sl(h, !0)) : this.animateInternal({
			resolution: s,
			center: m,
			duration: t.duration,
			easing: t.easing
		}, h);
	}
	centerOn(e, t, n) {
		this.centerOnInternal(Et(e, this.getProjection()), t, n);
	}
	centerOnInternal(e, t, n) {
		this.setCenterInternal(Dl(e, t, n, this.getResolution(), this.getRotation()));
	}
	calculateCenterShift(e, t, n, r) {
		let i, a = this.padding_;
		if (a && e) {
			let o = this.getViewportSizeMinusPadding_(-n), s = Dl(e, r, [o[0] / 2 + a[3], o[1] / 2 + a[0]], t, n);
			i = [e[0] - s[0], e[1] - s[1]];
		}
		return i;
	}
	isDef() {
		return !!this.getCenterInternal() && this.getResolution() !== void 0;
	}
	adjustCenter(e) {
		let t = kt(this.targetCenter_, this.getProjection());
		this.setCenter([t[0] + e[0], t[1] + e[1]]);
	}
	adjustCenterInternal(e) {
		let t = this.targetCenter_;
		this.setCenterInternal([t[0] + e[0], t[1] + e[1]]);
	}
	adjustResolution(e, t) {
		t &&= Et(t, this.getProjection()), this.adjustResolutionInternal(e, t);
	}
	adjustResolutionInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.getViewportSize_(this.getRotation()), i = this.constraints_.resolution(this.targetResolution_ * e, 0, r, n);
		t && (this.targetCenter_ = this.calculateCenterZoom(i, t)), this.targetResolution_ *= e, this.applyTargetState_();
	}
	adjustZoom(e, t) {
		this.adjustResolution(this.zoomFactor_ ** +-e, t);
	}
	adjustRotation(e, t) {
		t &&= Et(t, this.getProjection()), this.adjustRotationInternal(e, t);
	}
	adjustRotationInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.constraints_.rotation(this.targetRotation_ + e, n);
		t && (this.targetCenter_ = this.calculateCenterRotate(r, t)), this.targetRotation_ += e, this.applyTargetState_();
	}
	setCenter(e) {
		this.setCenterInternal(e && Et(e, this.getProjection()));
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
		this.get(hc.ROTATION) !== r && this.set(hc.ROTATION, r), this.get(hc.RESOLUTION) !== a && (this.set(hc.RESOLUTION, a), this.set("zoom", this.getZoom(), !0)), o && this.get(hc.CENTER) && En(this.get(hc.CENTER), o) || this.set(hc.CENTER, o), this.getAnimating() && !e && this.cancelAnimations(), this.cancelAnchor_ = void 0;
	}
	resolveConstraints(e, t, n) {
		e = e === void 0 ? 200 : e;
		let r = t || 0, i = this.constraints_.rotation(this.targetRotation_), a = this.getViewportSize_(i), o = this.constraints_.resolution(this.targetResolution_, r, a), s = this.constraints_.center(this.targetCenter_, o, a, !1, this.calculateCenterShift(this.targetCenter_, o, i, a));
		e === 0 && !this.cancelAnchor_ ? (this.targetResolution_ = o, this.targetRotation_ = i, this.targetCenter_ = s, this.applyTargetState_()) : (n ||= e === 0 ? this.cancelAnchor_ : void 0, this.cancelAnchor_ = void 0, this.getResolution() === o && this.getRotation() === i && this.getCenterInternal() && En(this.getCenterInternal(), s) || (this.getAnimating() && this.cancelAnimations(), this.animateInternal({
			rotation: i,
			center: s,
			resolution: o,
			duration: e,
			easing: V,
			anchor: n
		})));
	}
	beginInteraction() {
		this.resolveConstraints(0), this.setHint(mc.INTERACTING, 1);
	}
	endInteraction(e, t, n) {
		n &&= Et(n, this.getProjection()), this.endInteractionInternal(e, t, n);
	}
	endInteractionInternal(e, t, n) {
		this.getInteracting() && (this.setHint(mc.INTERACTING, -1), this.resolveConstraints(e, t, n));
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
function Sl(e, t) {
	setTimeout(function() {
		e(t);
	}, 0);
}
function Cl(e) {
	if (e.extent !== void 0) {
		let t = e.smoothExtentConstraint === void 0 || e.smoothExtentConstraint;
		return gc(e.extent, e.constrainOnlyCenter, t);
	}
	let t = ln(e.projection, "EPSG:3857");
	if (e.multiWorld !== !0 && t.isGlobal()) {
		let e = t.getExtent().slice();
		return e[0] = -Infinity, e[2] = Infinity, gc(e, !1, !1);
	}
	return _c;
}
function wl(e) {
	let t, n, r, i = e.minZoom === void 0 ? bl : e.minZoom, a = e.maxZoom === void 0 ? 28 : e.maxZoom, o = e.zoomFactor === void 0 ? 2 : e.zoomFactor, s = e.multiWorld !== void 0 && e.multiWorld, c = e.smoothResolutionConstraint === void 0 || e.smoothResolutionConstraint, l = e.showFullExtent !== void 0 && e.showFullExtent, u = ln(e.projection, "EPSG:3857"), d = u.getExtent(), f = e.constrainOnlyCenter, p = e.extent;
	if (!s && !p && u.isGlobal() && (f = !1, p = d), e.resolutions !== void 0) {
		let o = e.resolutions;
		n = o[i], r = o[a] === void 0 ? o[o.length - 1] : o[a], t = e.constrainResolution ? pl(o, c, !f && p, l) : hl(n, r, c, !f && p, l);
	} else {
		let s = (d ? Math.max(Hn(d), Ln(d)) : 360 * bn.degrees / u.getMetersPerUnit()) / 256 / 2 ** bl, m = s / 2 ** 28;
		n = e.maxResolution, n === void 0 ? n = s / o ** +i : i = 0, r = e.minResolution, r === void 0 && (r = e.maxZoom === void 0 ? m : e.maxResolution === void 0 ? s / o ** +a : n / o ** +a), a = i + Math.floor(Math.log(n / r) / Math.log(o)), r = n / o ** +(a - i), t = e.constrainResolution ? ml(o, n, r, c, !f && p, l) : hl(n, r, c, !f && p, l);
	}
	return {
		constraint: t,
		maxResolution: n,
		minResolution: r,
		minZoom: i,
		zoomFactor: o
	};
}
function Tl(e) {
	if (e.enableRotation === void 0 || e.enableRotation) {
		let t = e.constrainRotation;
		return t === void 0 || t === !0 ? yl() : t === !1 ? _l : typeof t == "number" ? vl(t) : _l;
	}
	return gl;
}
function El(e) {
	return !(e.sourceCenter && e.targetCenter && !En(e.sourceCenter, e.targetCenter) || e.sourceResolution !== e.targetResolution || e.sourceRotation !== e.targetRotation);
}
function Dl(e, t, n, r, i) {
	let a = Math.cos(-i), o = Math.sin(-i), s = e[0] * a - e[1] * o, c = e[1] * a + e[0] * o;
	return s += (t[0] / 2 - n[0]) * r, c += (n[1] - t[1] / 2) * r, o = -o, [s * a - c * o, c * a + s * o];
}
// node_modules/ol/css.js
var Ol = "ol-hidden", kl = "ol-selectable", Al = "ol-unselectable", jl = "ol-control", Ml = "ol-collapsed", Nl = /* @__PURE__ */ RegExp("^\\s*(?=(?:(?:[-a-z]+\\s*){0,2}(italic|oblique))?)(?=(?:(?:[-a-z]+\\s*){0,2}(small-caps))?)(?=(?:(?:[-a-z]+\\s*){0,2}(bold(?:er)?|lighter|[1-9]00 ))?)(?:(?:normal|\\1|\\2|\\3)\\s*){0,3}((?:xx?-)?(?:small|large)|medium|smaller|larger|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx]))(?:\\s*\\/\\s*(normal|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx])?))?\\s*([-,\\\"\\'\\sa-z0-9]+?)\\s*$", "i"), Pl = [
	"style",
	"variant",
	"weight",
	"size",
	"lineHeight",
	"family"
], Fl = {
	normal: 400,
	bold: 700
}, Il = function(e) {
	let t = e.match(Nl);
	if (!t) return null;
	let n = {
		lineHeight: "normal",
		size: "1.2em",
		style: "normal",
		weight: "400",
		variant: "normal"
	};
	for (let e = 0, r = Pl.length; e < r; ++e) {
		let r = t[e + 1];
		r !== void 0 && (n[Pl[e]] = typeof r == "string" ? r.trim() : r);
	}
	return isNaN(Number(n.weight)) && n.weight in Fl && (n.weight = Fl[n.weight]), n.families = n.family.split(/,\s?/).map((e) => e.trim().replace(/^['"]|['"]$/g, "")), n;
}, Ll = class extends St {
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
		for (let e = 0, t = this.listenerKeys.length; e < t; ++e) Kt(this.listenerKeys[e]);
		if (this.listenerKeys.length = 0, this.map_ = e, e) {
			let t = this.target_ ?? e.getOverlayContainerStopEvent();
			this.element && t && t.appendChild(this.element), this.render !== dn && this.listenerKeys.push(z(e, cc.POSTRENDER, this.render, this)), e.render();
		}
	}
	render(e) {}
	setTarget(e) {
		this.target_ = typeof e == "string" ? document.getElementById(e) : e;
	}
}, Rl = class extends Ll {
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
		this.toggleButton_ = document.createElement("button"), this.toggleButton_.setAttribute("type", "button"), this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)), this.toggleButton_.title = n, this.toggleButton_.appendChild(s), this.toggleButton_.addEventListener(B.CLICK, this.handleClick_.bind(this), !1);
		let c = t + " " + Al + " " + jl + (this.collapsed_ && this.collapsible_ ? " " + Ml : "") + (this.collapsible_ ? "" : " ol-uncollapsible"), l = this.element;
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
		let n = await Promise.all(this.collectSourceAttributions_(e).map((e) => un(() => e))), r = n.length > 0;
		if (this.renderedVisible_ != r && (t.style.display = r ? "" : "none", this.renderedVisible_ = r), !Dt(n, this.renderedAttributions_)) {
			vn(this.ulElement_);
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
		e && (e.classList.toggle(Ml), this.collapsed_ ? on(this.collapseLabel_, this.label_) : on(this.label_, this.collapseLabel_), this.collapsed_ = !this.collapsed_, this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)));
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
}, zl = class extends Ll {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		});
		let t = e.className === void 0 ? "ol-rotate" : e.className, n = e.label === void 0 ? "⇧" : e.label, r = e.compassClassName === void 0 ? "ol-compass" : e.compassClassName;
		this.label_, typeof n == "string" ? (this.label_ = document.createElement("span"), this.label_.className = r, this.label_.textContent = n) : (this.label_ = n, this.label_.classList.add(r));
		let i = e.tipLabel ? e.tipLabel : "Reset rotation", a = document.createElement("button");
		a.className = t + "-reset", a.setAttribute("type", "button"), a.title = i, a.appendChild(this.label_), a.addEventListener(B.CLICK, this.handleClick_.bind(this), !1);
		let o = t + " " + Al + " " + jl, s = this.element;
		s.className = o, s.appendChild(a), this.callResetNorth_ = e.resetNorth ? e.resetNorth : void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.autoHide_ = e.autoHide === void 0 || e.autoHide, this.rotation_ = void 0, this.autoHide_ && this.element.classList.add(Ol);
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
			easing: V
		}) : t.setRotation(0));
	}
	render(e) {
		let t = e.frameState;
		if (!t) return;
		let n = t.viewState.rotation;
		if (n != this.rotation_) {
			let e = "rotate(" + n + "rad)", t = this.element;
			if (this.autoHide_ && t) {
				let e = t.classList.contains(Ol);
				!e && n === 0 ? t.classList.add(Ol) : e && n !== 0 && t.classList.remove(Ol);
			}
			this.label_.style.transform = e;
		}
		this.rotation_ = n;
	}
}, Bl = class extends Ll {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			target: e.target
		});
		let t = e.className === void 0 ? "ol-zoom" : e.className, n = e.delta === void 0 ? 1 : e.delta, r = e.zoomInClassName === void 0 ? t + "-in" : e.zoomInClassName, i = e.zoomOutClassName === void 0 ? t + "-out" : e.zoomOutClassName, a = e.zoomInLabel === void 0 ? "+" : e.zoomInLabel, o = e.zoomOutLabel === void 0 ? "–" : e.zoomOutLabel, s = e.zoomInTipLabel === void 0 ? "Zoom in" : e.zoomInTipLabel, c = e.zoomOutTipLabel === void 0 ? "Zoom out" : e.zoomOutTipLabel, l = document.createElement("button");
		l.className = r, l.setAttribute("type", "button"), l.title = s, l.appendChild(typeof a == "string" ? document.createTextNode(a) : a), l.addEventListener(B.CLICK, this.handleClick_.bind(this, n), !1);
		let u = document.createElement("button");
		u.className = i, u.setAttribute("type", "button"), u.title = c, u.appendChild(typeof o == "string" ? document.createTextNode(o) : o), u.addEventListener(B.CLICK, this.handleClick_.bind(this, -n), !1);
		let d = t + " " + Al + " " + jl, f = this.element;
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
				easing: V
			})) : n.setZoom(t);
		}
	}
};
// node_modules/ol/control/defaults.js
function Vl(e) {
	e ||= {};
	let t = new rc();
	return (e.zoom === void 0 || e.zoom) && t.push(new Bl(e.zoomOptions)), (e.rotate === void 0 || e.rotate) && t.push(new zl(e.rotateOptions)), (e.attribution === void 0 || e.attribution) && t.push(new Rl(e.attributionOptions)), t;
}
// node_modules/ol/interaction/Property.js
var Hl = { ACTIVE: "active" }, Ul = class extends St {
	constructor(e) {
		super(), this.on, this.once, this.un, e && e.handleEvent && (this.handleEvent = e.handleEvent), this.map_ = null, this.setActive(!0);
	}
	getActive() {
		return this.get(Hl.ACTIVE);
	}
	getMap() {
		return this.map_;
	}
	handleEvent(e) {
		return !0;
	}
	setActive(e) {
		this.set(Hl.ACTIVE, e);
	}
	setMap(e) {
		this.map_ = e;
	}
};
function Wl(e, t, n) {
	let r = e.getCenterInternal();
	if (r) {
		let i = [r[0] + t[0], r[1] + t[1]];
		e.animateInternal({
			duration: n === void 0 ? 250 : n,
			easing: Bt,
			center: e.getConstrainedCenter(i)
		});
	}
}
function Gl(e, t, n, r) {
	let i = e.getZoom();
	if (i === void 0) return;
	let a = e.getConstrainedZoom(i + t);
	if (a === void 0) return;
	let o = e.getResolutionForZoom(a);
	o !== void 0 && (e.getAnimating() && e.cancelAnimations(), e.animate({
		resolution: o,
		anchor: n,
		duration: r === void 0 ? 250 : r,
		easing: V
	}));
}
// node_modules/ol/interaction/DoubleClickZoom.js
var Kl = class extends Ul {
	constructor(e) {
		super(), e ||= {}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == U.DBLCLICK) {
			let n = e.originalEvent, r = e.map, i = e.coordinate, a = n.shiftKey ? -this.delta_ : this.delta_;
			Gl(r.getView(), a, i, this.duration_), n.preventDefault(), t = !0;
		}
		return !t;
	}
};
// node_modules/ol/events/condition.js
function ql(e) {
	let t = arguments;
	return function(e) {
		let n = !0;
		for (let r = 0, i = t.length; r < i && (n &&= t[r](e), n); ++r);
		return n;
	};
}
var Jl = function(e) {
	let t = e.originalEvent;
	return t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, Yl = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !1;
	let n = t.getRootNode(), r = e.map.getOwnerDocument().activeElement;
	return n instanceof ShadowRoot ? n.host.contains(r) : t.contains(r);
}, Xl = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !0;
	let n = t.getRootNode();
	return !(n instanceof ShadowRoot ? n.host : t).hasAttribute("tabindex") || Yl(e);
}, Zl = zt, Ql = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.button == 0 && !(Nn && Pn && t.ctrlKey);
}, $l = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && !t.shiftKey;
}, eu = function(e) {
	let t = e.originalEvent;
	return Pn ? t.metaKey : t.ctrlKey;
}, tu = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, nu = function(e) {
	let t = e.originalEvent, n = t.target.tagName;
	return n !== "INPUT" && n !== "SELECT" && n !== "TEXTAREA" && !t.target.isContentEditable;
}, ru = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.pointerType == "mouse";
}, iu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.isPrimary && t.button === 0;
}, au = class extends Ul {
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
			if (e.type == U.POINTERDRAG) this.handleDragEvent(e), e.originalEvent.preventDefault();
			else if (e.type == U.POINTERUP) {
				let t = this.handleUpEvent(e);
				this.handlingDownUpSequence = t && this.targetPointers.length > 0;
			}
		} else if (e.type == U.POINTERDOWN) {
			let n = this.handleDownEvent(e);
			this.handlingDownUpSequence = n, t = this.stopDown(n);
		} else e.type == U.POINTERMOVE && this.handleMoveEvent(e);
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
function ou(e) {
	let t = e.length, n = 0, r = 0;
	for (let i = 0; i < t; i++) n += e[i].clientX, r += e[i].clientY;
	return {
		clientX: n / t,
		clientY: r / t
	};
}
// node_modules/ol/interaction/DragPan.js
var su = class extends au {
	constructor(e) {
		super({ stopDown: wt }), e ||= {}, this.kinetic_ = e.kinetic, this.lastCentroid = null, this.lastPointersCount_, this.panning_ = !1;
		let t = e.condition ? e.condition : ql($l, iu);
		this.condition_ = e.onFocusOnly ? ql(Xl, t) : t, this.noKinetic_ = !1;
	}
	handleDragEvent(e) {
		let t = e.map;
		this.panning_ || (this.panning_ = !0, t.getView().beginInteraction());
		let n = this.targetPointers, r = t.getEventPixel(ou(n));
		if (n.length == this.lastPointersCount_) {
			if (this.kinetic_ && this.kinetic_.update(r[0], r[1]), this.lastCentroid) {
				let t = [this.lastCentroid[0] - r[0], r[1] - this.lastCentroid[1]], n = e.map.getView(), i = n.getResolution();
				i !== void 0 && (Sn(t, i), gn(t, n.getRotation()), n.adjustCenterInternal(t));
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
						easing: V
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
}, cu = class extends au {
	constructor(e) {
		e ||= {}, super({ stopDown: wt }), this.condition_ = e.condition ? e.condition : Jl, this.lastAngle_ = void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		if (!ru(e)) return;
		let t = e.map, n = t.getView();
		if (n.getConstraints().rotation === gl) return;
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
		return !ru(e) || (e.map.getView().endInteraction(this.duration_), !1);
	}
	handleDownEvent(e) {
		return ru(e) && Ql(e) && this.condition_(e) ? (e.map.getView().beginInteraction(), this.lastAngle_ = void 0, !0) : !1;
	}
}, lu = class extends bt {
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
		this.geometry_ ? this.geometry_.setCoordinates([o]) : this.geometry_ = new ll([o]);
	}
	getGeometry() {
		return this.geometry_;
	}
}, uu = {
	BOXSTART: "boxstart",
	BOXDRAG: "boxdrag",
	BOXEND: "boxend",
	BOXCANCEL: "boxcancel"
}, du = class extends Tt {
	constructor(e, t, n) {
		super(e), this.coordinate = t, this.mapBrowserEvent = n;
	}
}, fu = class extends au {
	constructor(e) {
		super(), this.on, this.once, this.un, e ??= {}, this.box_ = new lu(e.className || "ol-dragbox"), this.minArea_ = e.minArea ?? 64, e.onBoxEnd && (this.onBoxEnd = e.onBoxEnd), this.startPixel_ = null, this.condition_ = e.condition ?? Ql, this.boxEndCondition_ = e.boxEndCondition ?? this.defaultBoxEndCondition;
	}
	defaultBoxEndCondition(e, t, n) {
		let r = n[0] - t[0], i = n[1] - t[1];
		return r * r + i * i >= this.minArea_;
	}
	getGeometry() {
		return this.box_.getGeometry();
	}
	handleDragEvent(e) {
		this.startPixel_ && (this.box_.setPixels(this.startPixel_, e.pixel), this.dispatchEvent(new du(uu.BOXDRAG, e.coordinate, e)));
	}
	handleUpEvent(e) {
		if (!this.startPixel_) return !1;
		let t = this.boxEndCondition_(e, this.startPixel_, e.pixel);
		return t && this.onBoxEnd(e), this.dispatchEvent(new du(t ? uu.BOXEND : uu.BOXCANCEL, e.coordinate, e)), this.box_.setMap(null), this.startPixel_ = null, !1;
	}
	handleDownEvent(e) {
		return this.condition_(e) ? (this.startPixel_ = e.pixel, this.box_.setMap(e.map), this.box_.setPixels(this.startPixel_, this.startPixel_), this.dispatchEvent(new du(uu.BOXSTART, e.coordinate, e)), !0) : !1;
	}
	onBoxEnd(e) {}
	setActive(e) {
		e || (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new du(uu.BOXCANCEL, this.startPixel_, null)), null)), super.setActive(e);
	}
	setMap(e) {
		this.getMap() && (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new du(uu.BOXCANCEL, this.startPixel_, null)), null)), super.setMap(e);
	}
}, pu = class extends fu {
	constructor(e) {
		e ||= {};
		let t = e.condition ? e.condition : tu;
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
			easing: V
		});
	}
}, mu = {
	LEFT: "ArrowLeft",
	UP: "ArrowUp",
	RIGHT: "ArrowRight",
	DOWN: "ArrowDown"
}, hu = class extends Ul {
	constructor(e) {
		super(), e ||= {}, this.defaultCondition_ = function(e) {
			return $l(e) && nu(e);
		}, this.condition_ = e.condition === void 0 ? this.defaultCondition_ : e.condition, this.duration_ = e.duration === void 0 ? 100 : e.duration, this.pixelDelta_ = e.pixelDelta === void 0 ? 128 : e.pixelDelta;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == B.KEYDOWN) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r == mu.DOWN || r == mu.LEFT || r == mu.RIGHT || r == mu.UP)) {
				let i = e.map.getView(), a = i.getResolution();
				if (a === void 0) return !0;
				let o = a * this.pixelDelta_, s = 0, c = 0;
				r == mu.DOWN ? c = -o : r == mu.LEFT ? s = -o : r == mu.RIGHT ? s = o : c = o;
				let l = [s, c];
				gn(l, i.getRotation()), Wl(i, l, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, gu = class extends Ul {
	constructor(e) {
		super(), e ||= {}, this.condition_ = e.condition ? e.condition : function(e) {
			return !eu(e) && nu(e);
		}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 100 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == B.KEYDOWN || e.type == B.KEYPRESS) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r === "+" || r === "-")) {
				let i = e.map, a = r === "+" ? this.delta_ : -this.delta_;
				Gl(i.getView(), a, void 0, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, _u = 40, vu = 300, yu = 3, bu = class extends Ul {
	constructor(e) {
		e ||= {}, super(e), this.totalDelta_ = 0, this.lastDelta_ = 0, this.maxDelta_ = e.maxDelta === void 0 ? 1 : e.maxDelta, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.timeout_ = e.timeout === void 0 ? 80 : e.timeout, this.useAnchor_ = e.useAnchor === void 0 || e.useAnchor, this.constrainResolution_ = e.constrainResolution !== void 0 && e.constrainResolution;
		let t = e.condition ? e.condition : Zl;
		this.condition_ = e.onFocusOnly ? ql(Xl, t) : t, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_, this.mode_ = void 0, this.trackpadEventGap_ = 400, this.trackpadTimeoutId_, this.deltaPerZoom_ = 300;
	}
	endInteraction_() {
		this.trackpadTimeoutId_ = void 0;
		let e = this.getMap();
		if (!e) return;
		let t = e.getView(), n = this.lastDelta_ ? this.lastDelta_ > 0 ? 1 : -1 : 0;
		t.endInteraction(this.constrainResolution_ || t.getConstrainResolution() ? 100 : void 0, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0);
	}
	handleEvent(e) {
		if (!this.condition_(e) || e.type !== B.WHEEL) return !0;
		let t = e.map, n = e.originalEvent;
		n.preventDefault();
		let r = n.ctrlKey && !e.ctrlKey;
		this.useAnchor_ && (this.lastAnchor_ = e.pixel);
		let i = n.deltaY;
		switch (n.deltaMode) {
			case WheelEvent.DOM_DELTA_LINE:
				i *= _u;
				break;
			case WheelEvent.DOM_DELTA_PAGE: i *= vu;
		}
		if (i === 0) return !1;
		this.lastDelta_ = i;
		let a = Date.now();
		this.startTime_ === void 0 && (this.startTime_ = a), (!this.mode_ || a - this.startTime_ > this.trackpadEventGap_) && (this.mode_ = Math.abs(i) < 4 ? "trackpad" : "wheel");
		let o = t.getView();
		if (this.mode_ === "trackpad") return this.trackpadTimeoutId_ ? clearTimeout(this.trackpadTimeoutId_) : (o.getAnimating() && o.cancelAnimations(), o.beginInteraction()), this.trackpadTimeoutId_ = setTimeout(this.endInteraction_.bind(this), this.timeout_), r && (i *= yu), o.adjustZoom(-i / this.deltaPerZoom_, this.lastAnchor_ ? t.getCoordinateFromPixel(this.lastAnchor_) : void 0), this.startTime_ = a, !1;
		this.totalDelta_ += i;
		let s = Math.max(this.timeout_ - (a - this.startTime_), 0);
		return clearTimeout(this.timeoutId_), this.timeoutId_ = setTimeout(this.handleWheelZoom_.bind(this, t), s), !1;
	}
	handleWheelZoom_(e) {
		let t = e.getView();
		t.getAnimating() && t.cancelAnimations();
		let n = -wn(this.totalDelta_, -this.maxDelta_ * this.deltaPerZoom_, this.maxDelta_ * this.deltaPerZoom_) / this.deltaPerZoom_;
		(t.getConstrainResolution() || this.constrainResolution_) && (n = n ? n > 0 ? 1 : -1 : 0), Gl(t, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0, this.duration_), this.mode_ = void 0, this.totalDelta_ = 0, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_ = void 0;
	}
	setMouseAnchor(e) {
		this.useAnchor_ = e, e || (this.lastAnchor_ = null);
	}
}, xu = class extends au {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= wt, super(t), this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.threshold_ = e.threshold === void 0 ? .3 : e.threshold, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		let t = 0, n = this.targetPointers[0], r = this.targetPointers[1], i = Math.atan2(r.clientY - n.clientY, r.clientX - n.clientX);
		if (this.lastAngle_ !== void 0) {
			let e = i - this.lastAngle_;
			this.rotationDelta_ += e, !this.rotating_ && Math.abs(this.rotationDelta_) > this.threshold_ && (this.rotating_ = !0), t = e;
		}
		this.lastAngle_ = i;
		let a = e.map, o = a.getView();
		o.getConstraints().rotation !== gl && (this.anchor_ = a.getCoordinateFromPixelInternal(a.getEventPixel(ou(this.targetPointers))) ?? null, this.rotating_ && (a.render(), o.adjustRotationInternal(t, this.anchor_ ?? void 0)));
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
}, Su = class extends au {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= wt, super(t), this.anchor_ = null, this.duration_ = e.duration === void 0 ? 400 : e.duration, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1;
	}
	handleDragEvent(e) {
		let t = 1, n = this.targetPointers[0], r = this.targetPointers[1], i = n.clientX - r.clientX, a = n.clientY - r.clientY, o = Math.sqrt(i * i + a * a);
		this.lastDistance_ !== void 0 && (t = this.lastDistance_ / o), this.lastDistance_ = o;
		let s = e.map, c = s.getView();
		t != 1 && (this.lastScaleDelta_ = t), this.anchor_ = s.getCoordinateFromPixelInternal(s.getEventPixel(ou(this.targetPointers))) ?? null, s.render(), c.adjustResolutionInternal(t, this.anchor_ ?? void 0);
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
function Cu(e) {
	e ||= {};
	let t = new rc(), n = new $s(-.005, .05, 100);
	return (e.altShiftDragRotate === void 0 || e.altShiftDragRotate) && t.push(new cu()), (e.doubleClickZoom === void 0 || e.doubleClickZoom) && t.push(new Kl({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	})), (e.dragPan === void 0 || e.dragPan) && t.push(new su({
		onFocusOnly: e.onFocusOnly,
		kinetic: n
	})), (e.pinchRotate === void 0 || e.pinchRotate) && t.push(new xu()), (e.pinchZoom === void 0 || e.pinchZoom) && t.push(new Su({ duration: e.zoomDuration })), (e.keyboard === void 0 || e.keyboard) && (t.push(new hu()), t.push(new gu({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	}))), (e.mouseWheelZoom === void 0 || e.mouseWheelZoom) && t.push(new bu({
		onFocusOnly: e.onFocusOnly,
		duration: e.zoomDuration
	})), (e.shiftDragZoom === void 0 || e.shiftDragZoom) && t.push(new pu({ duration: e.zoomDuration })), t;
}
// node_modules/ol/layer/Property.js
var W = {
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
}, wu = class extends St {
	constructor(e) {
		super(), this.on, this.once, this.un, this.background_ = e.background;
		let t = Object.assign({}, e);
		typeof e.properties == "object" && (delete t.properties, Object.assign(t, e.properties)), t[W.OPACITY] = e.opacity === void 0 ? 1 : e.opacity, an(typeof t[W.OPACITY] == "number", "Layer opacity must be a number"), t[W.VISIBLE] = e.visible === void 0 || e.visible, t[W.Z_INDEX] = e.zIndex, t[W.MAX_RESOLUTION] = e.maxResolution === void 0 ? Infinity : e.maxResolution, t[W.MIN_RESOLUTION] = e.minResolution === void 0 ? 0 : e.minResolution, t[W.MIN_ZOOM] = e.minZoom === void 0 ? -Infinity : e.minZoom, t[W.MAX_ZOOM] = e.maxZoom === void 0 ? Infinity : e.maxZoom, this.className_ = t.className === void 0 ? "ol-layer" : t.className, delete t.className, this.setProperties(t), this.state_ = null;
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
		return t.opacity = wn(Math.round(this.getOpacity() * 100) / 100, 0, 1), t.visible = this.getVisible(), t.extent = this.getExtent(), t.zIndex = n === void 0 && !t.managed ? Infinity : n, t.maxResolution = this.getMaxResolution(), t.minResolution = Math.max(this.getMinResolution(), 0), t.minZoom = this.getMinZoom(), t.maxZoom = this.getMaxZoom(), this.state_ = t, t;
	}
	getLayersArray(e) {
		return H();
	}
	getLayerStatesArray(e) {
		return H();
	}
	getExtent() {
		return this.get(W.EXTENT);
	}
	getMaxResolution() {
		return this.get(W.MAX_RESOLUTION);
	}
	getMinResolution() {
		return this.get(W.MIN_RESOLUTION);
	}
	getMinZoom() {
		return this.get(W.MIN_ZOOM);
	}
	getMaxZoom() {
		return this.get(W.MAX_ZOOM);
	}
	getOpacity() {
		return this.get(W.OPACITY);
	}
	getSourceState() {
		return H();
	}
	getVisible() {
		return this.get(W.VISIBLE);
	}
	getZIndex() {
		return this.get(W.Z_INDEX);
	}
	setBackground(e) {
		this.background_ = e, this.changed();
	}
	setExtent(e) {
		this.set(W.EXTENT, e);
	}
	setMaxResolution(e) {
		this.set(W.MAX_RESOLUTION, e);
	}
	setMinResolution(e) {
		this.set(W.MIN_RESOLUTION, e);
	}
	setMaxZoom(e) {
		this.set(W.MAX_ZOOM, e);
	}
	setMinZoom(e) {
		this.set(W.MIN_ZOOM, e);
	}
	setOpacity(e) {
		an(typeof e == "number", "Layer opacity must be a number"), this.set(W.OPACITY, e);
	}
	setVisible(e) {
		this.set(W.VISIBLE, e);
	}
	setZIndex(e) {
		this.set(W.Z_INDEX, e);
	}
	disposeInternal() {
		this.state_ &&= (this.state_.layer = null, null), super.disposeInternal();
	}
}, Tu = {
	ADDLAYER: "addlayer",
	REMOVELAYER: "removelayer"
}, Eu = class extends Tt {
	constructor(e, t) {
		super(e), this.layer = t;
	}
}, Du = { LAYERS: "layers" }, Ou = class e extends wu {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.layers;
		let n = e.layers;
		super(t), this.on, this.once, this.un, this.layersListenerKeys_ = [], this.listenerKeys_ = {}, this.addChangeListener(Du.LAYERS, this.handleLayersChanged_), n ? Array.isArray(n) ? n = new rc(n.slice(), { unique: !0 }) : an(typeof n.getArray == "function", "Expected `layers` to be an array or a `Collection`") : n = new rc(void 0, { unique: !0 }), this.setLayers(n);
	}
	handleLayerChange_() {
		this.changed();
	}
	handleLayersChanged_() {
		this.layersListenerKeys_.forEach(Kt), this.layersListenerKeys_.length = 0;
		let e = this.getLayers();
		this.layersListenerKeys_.push(z(e, ec.ADD, this.handleLayersAdd_, this), z(e, ec.REMOVE, this.handleLayersRemove_, this));
		for (let e in this.listenerKeys_) this.listenerKeys_[e].forEach(Kt);
		Jt(this.listenerKeys_);
		let t = e.getArray();
		for (let e = 0, n = t.length; e < n; e++) {
			let n = t[e];
			this.registerLayerListeners_(n), this.dispatchEvent(new Eu(Tu.ADDLAYER, n));
		}
		this.changed();
	}
	registerLayerListeners_(t) {
		let n = [z(t, Pt.PROPERTYCHANGE, this.handleLayerChange_, this), z(t, B.CHANGE, this.handleLayerChange_, this)];
		t instanceof e && n.push(z(t, Tu.ADDLAYER, this.handleLayerGroupAdd_, this), z(t, Tu.REMOVELAYER, this.handleLayerGroupRemove_, this)), this.listenerKeys_[Bn(t)] = n;
	}
	handleLayerGroupAdd_(e) {
		this.dispatchEvent(new Eu(Tu.ADDLAYER, e.layer));
	}
	handleLayerGroupRemove_(e) {
		this.dispatchEvent(new Eu(Tu.REMOVELAYER, e.layer));
	}
	handleLayersAdd_(e) {
		let t = e.element;
		this.registerLayerListeners_(t), this.dispatchEvent(new Eu(Tu.ADDLAYER, t)), this.changed();
	}
	handleLayersRemove_(e) {
		let t = e.element, n = Bn(t);
		this.listenerKeys_[n].forEach(Kt), delete this.listenerKeys_[n], this.dispatchEvent(new Eu(Tu.REMOVELAYER, t)), this.changed();
	}
	getLayers() {
		return this.get(Du.LAYERS);
	}
	setLayers(e) {
		let t = this.getLayers();
		if (t) {
			let e = t.getArray();
			for (let t = 0, n = e.length; t < n; ++t) this.dispatchEvent(new Eu(Tu.REMOVELAYER, e[t]));
		}
		this.set(Du.LAYERS, e);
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
			n.opacity *= r.opacity, n.visible = n.visible && r.visible, n.maxResolution = Math.min(n.maxResolution, r.maxResolution), n.minResolution = Math.max(n.minResolution, r.minResolution), n.minZoom = Math.max(n.minZoom, r.minZoom), n.maxZoom = Math.min(n.maxZoom, r.maxZoom), r.extent !== void 0 && (n.extent = n.extent === void 0 ? r.extent : Wn(n.extent, r.extent)), n.zIndex === void 0 && (n.zIndex = i);
		}
		return t;
	}
	getSourceState() {
		return "ready";
	}
}, ku = {
	PRERENDER: "prerender",
	POSTRENDER: "postrender",
	PRECOMPOSE: "precompose",
	POSTCOMPOSE: "postcompose",
	RENDERCOMPLETE: "rendercomplete"
}, Au = class extends wu {
	constructor(e) {
		let t = Object.assign({}, e);
		delete t.source, super(t), this.on, this.once, this.un, this.mapPrecomposeKey_ = null, this.mapRenderKey_ = null, this.sourceChangeKey_ = null, this.renderer_ = null, this.sourceReady_ = !1, this.rendered = !1, e.render && (this.render = e.render), e.map && this.setMap(e.map), this.addChangeListener(W.SOURCE, this.handleSourcePropertyChange_);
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
		return this.get(W.SOURCE) || null;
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
		this.sourceChangeKey_ &&= (Kt(this.sourceChangeKey_), null), this.sourceReady_ = !1;
		let e = this.getSource();
		e && (this.sourceChangeKey_ = z(e, B.CHANGE, this.handleSourceChange_, this), e.getState() === "ready" && (this.sourceReady_ = !0, setTimeout(() => {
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
		!e && n && (e = n.getView()), t = e instanceof xl ? {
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
		return ju(i, r.viewState) && (!a || Un(a, r.extent));
	}
	getAttributions(e) {
		if (!this.isVisible(e)) return [];
		let t = this.getSource()?.getAttributions();
		if (!t) return [];
		let n = t(e instanceof xl ? e.getViewStateAndExtent() : e);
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
		e || this.unrender(), this.set(W.MAP, e);
	}
	getMapInternal() {
		return this.get(W.MAP);
	}
	setMap(e) {
		this.mapPrecomposeKey_ &&= (Kt(this.mapPrecomposeKey_), null), e || this.changed(), this.mapRenderKey_ &&= (Kt(this.mapRenderKey_), null), e && (this.mapPrecomposeKey_ = z(e, ku.PRECOMPOSE, this.handlePrecompose_, this), this.mapRenderKey_ = z(this, B.CHANGE, e.render, e), this.changed());
	}
	handlePrecompose_(e) {
		let t = e.frameState?.layerStatesArray;
		if (!t) return;
		let n = this.getLayerState(!1);
		an(!t.some((e) => e.layer === n.layer), "A layer can only be added to the map once. Use either `layer.setMap()` or `map.addLayer()`, not both."), t.push(n);
	}
	setSource(e) {
		this.set(W.SOURCE, e);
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
function ju(e, t) {
	if (!e.visible) return !1;
	let n = t.resolution;
	if (n < e.minResolution || n >= e.maxResolution) return !1;
	let r = t.zoom;
	return r > e.minZoom && r <= e.maxZoom;
}
// node_modules/quickselect/index.js
function Mu(e, t, n = 0, r = e.length - 1, i = Pu) {
	for (; r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1);
			Mu(e, t, Math.max(n, Math.floor(t - o * c / a + l)), Math.min(r, Math.floor(t + (a - o) * c / a + l)), i);
		}
		let a = e[t], o = n, s = r;
		for (Nu(e, n, t), i(e[r], a) > 0 && Nu(e, n, r); o < s;) {
			for (Nu(e, o, s), o++, s--; i(e[o], a) < 0;) o++;
			for (; i(e[s], a) > 0;) s--;
		}
		i(e[n], a) === 0 ? Nu(e, n, s) : (s++, Nu(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
}
function Nu(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function Pu(e, t) {
	return e < t ? -1 : +(e > t);
}
// node_modules/rbush/index.js
var Fu = class {
	constructor(e = 9) {
		this._maxEntries = Math.max(4, e), this._minEntries = Math.max(2, Math.ceil(this._maxEntries * .4)), this.clear();
	}
	all() {
		return this._all(this.data, []);
	}
	search(e) {
		let t = this.data, n = [];
		if (!qu(e, t)) return n;
		let r = this.toBBox, i = [];
		for (; t;) {
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = t.leaf ? r(o) : o;
				qu(e, s) && (t.leaf ? n.push(o) : Ku(e, s) ? this._all(o, n) : i.push(o));
			}
			t = i.pop();
		}
		return n;
	}
	collides(e) {
		let t = this.data;
		if (!qu(e, t)) return !1;
		let n = [];
		for (; t;) {
			for (let r = 0; r < t.children.length; r++) {
				let i = t.children[r], a = t.leaf ? this.toBBox(i) : i;
				if (qu(e, a)) {
					if (t.leaf || Ku(e, a)) return !0;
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
		return this.data = Ju([]), this;
	}
	remove(e, t) {
		if (!e) return this;
		let n = this.data, r = this.toBBox(e), i = [], a = [], o, s, c;
		for (; n || i.length;) {
			if (n || (n = i.pop(), s = i[i.length - 1], o = a.pop(), c = !0), n.leaf) {
				let r = Iu(e, n.children, t);
				if (r !== -1) return n.children.splice(r, 1), i.push(n), this._condense(i), this;
			}
			!c && !n.leaf && Ku(n, r) ? (i.push(n), a.push(o), o = 0, s = n, n = n.children[0]) : s ? (o++, n = s.children[o], c = !1) : n = null;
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
		if (i <= a) return o = Ju(e.slice(t, n + 1)), Lu(o, this.toBBox), o;
		r || (r = Math.ceil(Math.log(i) / Math.log(a)), a = Math.ceil(i / a ** (r - 1))), o = Ju([]), o.leaf = !1, o.height = r;
		let s = Math.ceil(i / a), c = s * Math.ceil(Math.sqrt(a));
		Yu(e, t, n, c, this.compareMinX);
		for (let i = t; i <= n; i += c) {
			let t = Math.min(i + c - 1, n);
			Yu(e, i, t, s, this.compareMinY);
			for (let n = i; n <= t; n += s) {
				let i = Math.min(n + s - 1, t);
				o.children.push(this._build(e, n, i, r - 1));
			}
		}
		return Lu(o, this.toBBox), o;
	}
	_chooseSubtree(e, t, n, r) {
		for (; r.push(t), !(t.leaf || r.length - 1 === n);) {
			let n = Infinity, r = Infinity, i;
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = Hu(o), c = Wu(e, o) - s;
				c < r ? (r = c, n = s < n ? s : n, i = o) : c === r && s < n && (n = s, i = o);
			}
			t = i || t.children[0];
		}
		return t;
	}
	_insert(e, t, n) {
		let r = n ? e : this.toBBox(e), i = [], a = this._chooseSubtree(r, this.data, t, i);
		for (a.children.push(e), zu(a, r); t >= 0 && i[t].children.length > this._maxEntries;) this._split(i, t), t--;
		this._adjustParentBBoxes(r, i, t);
	}
	_split(e, t) {
		let n = e[t], r = n.children.length, i = this._minEntries;
		this._chooseSplitAxis(n, i, r);
		let a = this._chooseSplitIndex(n, i, r), o = Ju(n.children.splice(a, n.children.length - a));
		o.height = n.height, o.leaf = n.leaf, Lu(n, this.toBBox), Lu(o, this.toBBox), t ? e[t - 1].children.push(o) : this._splitRoot(n, o);
	}
	_splitRoot(e, t) {
		this.data = Ju([e, t]), this.data.height = e.height + 1, this.data.leaf = !1, Lu(this.data, this.toBBox);
	}
	_chooseSplitIndex(e, t, n) {
		let r, i = Infinity, a = Infinity;
		for (let o = t; o <= n - t; o++) {
			let t = Ru(e, 0, o, this.toBBox), s = Ru(e, o, n, this.toBBox), c = Gu(t, s), l = Hu(t) + Hu(s);
			c < i ? (i = c, r = o, a = l < a ? l : a) : c === i && l < a && (a = l, r = o);
		}
		return r || n - t;
	}
	_chooseSplitAxis(e, t, n) {
		let r = e.leaf ? this.compareMinX : Bu, i = e.leaf ? this.compareMinY : Vu;
		this._allDistMargin(e, t, n, r) < this._allDistMargin(e, t, n, i) && e.children.sort(r);
	}
	_allDistMargin(e, t, n, r) {
		e.children.sort(r);
		let i = this.toBBox, a = Ru(e, 0, t, i), o = Ru(e, n - t, n, i), s = Uu(a) + Uu(o);
		for (let r = t; r < n - t; r++) {
			let t = e.children[r];
			zu(a, e.leaf ? i(t) : t), s += Uu(a);
		}
		for (let r = n - t - 1; r >= t; r--) {
			let t = e.children[r];
			zu(o, e.leaf ? i(t) : t), s += Uu(o);
		}
		return s;
	}
	_adjustParentBBoxes(e, t, n) {
		for (let r = n; r >= 0; r--) zu(t[r], e);
	}
	_condense(e) {
		for (let t = e.length - 1, n; t >= 0; t--) e[t].children.length === 0 ? t > 0 ? (n = e[t - 1].children, n.splice(n.indexOf(e[t]), 1)) : this.clear() : Lu(e[t], this.toBBox);
	}
};
function Iu(e, t, n) {
	if (!n) return t.indexOf(e);
	for (let r = 0; r < t.length; r++) if (n(e, t[r])) return r;
	return -1;
}
function Lu(e, t) {
	Ru(e, 0, e.children.length, t, e);
}
function Ru(e, t, n, r, i) {
	i ||= Ju(null), i.minX = Infinity, i.minY = Infinity, i.maxX = -Infinity, i.maxY = -Infinity;
	for (let a = t; a < n; a++) {
		let t = e.children[a];
		zu(i, e.leaf ? r(t) : t);
	}
	return i;
}
function zu(e, t) {
	return e.minX = Math.min(e.minX, t.minX), e.minY = Math.min(e.minY, t.minY), e.maxX = Math.max(e.maxX, t.maxX), e.maxY = Math.max(e.maxY, t.maxY), e;
}
function Bu(e, t) {
	return e.minX - t.minX;
}
function Vu(e, t) {
	return e.minY - t.minY;
}
function Hu(e) {
	return (e.maxX - e.minX) * (e.maxY - e.minY);
}
function Uu(e) {
	return e.maxX - e.minX + (e.maxY - e.minY);
}
function Wu(e, t) {
	return (Math.max(t.maxX, e.maxX) - Math.min(t.minX, e.minX)) * (Math.max(t.maxY, e.maxY) - Math.min(t.minY, e.minY));
}
function Gu(e, t) {
	let n = Math.max(e.minX, t.minX), r = Math.max(e.minY, t.minY), i = Math.min(e.maxX, t.maxX), a = Math.min(e.maxY, t.maxY);
	return Math.max(0, i - n) * Math.max(0, a - r);
}
function Ku(e, t) {
	return e.minX <= t.minX && e.minY <= t.minY && t.maxX <= e.maxX && t.maxY <= e.maxY;
}
function qu(e, t) {
	return t.minX <= e.maxX && t.minY <= e.maxY && t.maxX >= e.minX && t.maxY >= e.minY;
}
function Ju(e) {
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
function Yu(e, t, n, r, i) {
	let a = [t, n];
	for (; a.length;) {
		if (n = a.pop(), t = a.pop(), n - t <= r) continue;
		let o = t + Math.ceil((n - t) / r / 2) * r;
		Mu(e, o, t, n, i), a.push(t, o, o, n);
	}
}
// node_modules/ol/color.js
var Xu = [
	NaN,
	NaN,
	NaN,
	0
], Zu;
function Qu() {
	return Zu ||= _n(1, 1, void 0, {
		willReadFrequently: !0,
		desynchronized: !0
	}), Zu;
}
var $u = /^rgba?\(\s*(\d+%?)\s+(\d+%?)\s+(\d+%?)(?:\s*\/\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, ed = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, td = /^rgba?\(\s*(\d+%)\s*,\s*(\d+%)\s*,\s*(\d+%)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, nd = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function rd(e, t) {
	return e.endsWith("%") ? Number(e.substring(0, e.length - 1)) / t : Number(e);
}
function id(e) {
	throw Error("failed to parse \"" + e + "\" as color");
}
function ad(e) {
	if (e.toLowerCase().startsWith("rgb")) {
		let t = e.match(ed) || e.match($u) || e.match(td);
		if (t) {
			let e = t[4], n = 100 / 255;
			return [
				wn(rd(t[1], n) + .5 | 0, 0, 255),
				wn(rd(t[2], n) + .5 | 0, 0, 255),
				wn(rd(t[3], n) + .5 | 0, 0, 255),
				e === void 0 ? 1 : wn(rd(e, 100), 0, 1)
			];
		}
		id(e);
	}
	if (e.startsWith("#")) {
		if (nd.test(e)) {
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
		id(e);
	}
	let t = Qu();
	t.fillStyle = "#abcdef";
	let n = t.fillStyle;
	t.fillStyle = e, t.fillStyle === n && (t.fillStyle = "#fedcba", n = t.fillStyle, t.fillStyle = e, t.fillStyle === n && id(e));
	let r = t.fillStyle;
	if (r.startsWith("#") || r.startsWith("rgba")) return ad(r);
	t.clearRect(0, 0, 1, 1), t.fillRect(0, 0, 1, 1);
	let i = Array.from(t.getImageData(0, 0, 1, 1).data);
	return i[3] = hn(i[3] / 255, 3), i;
}
function od(e) {
	return typeof e == "string" ? e : yd(e);
}
var sd = 1024, cd = {}, ld = 0;
function ud(e) {
	if (e.length === 4) return e;
	let t = e.slice();
	return t[3] = 1, t;
}
function dd(e) {
	return e > .0031308 ? e ** (1 / 2.4) * 269.025 - 14.025 : e * 3294.6;
}
function fd(e) {
	return e > .2068965 ? e ** 3 : (e - 4 / 29) * (108 / 841);
}
function pd(e) {
	return e > 10.314724 ? ((e + 14.025) / 269.025) ** 2.4 : e / 3294.6;
}
function md(e) {
	return e > .0088564 ? e ** (1 / 3) : e / (108 / 841) + 4 / 29;
}
function hd(e) {
	let t = pd(e[0]), n = pd(e[1]), r = pd(e[2]), i = md(t * .222488403 + n * .716873169 + r * .06060791), a = 500 * (md(t * .452247074 + n * .399439023 + r * .148375274) - i), o = 200 * (i - md(t * .016863605 + n * .117638439 + r * .865350722)), s = 180 / Math.PI * Math.atan2(o, a);
	return [
		116 * i - 16,
		Math.sqrt(a * a + o * o),
		s < 0 ? s + 360 : s,
		e[3]
	];
}
function gd(e) {
	let t = (e[0] + 16) / 116, n = e[1], r = e[2] * Math.PI / 180, i = fd(t), a = fd(t + n / 500 * Math.cos(r)), o = fd(t - n / 200 * Math.sin(r)), s = dd(a * 3.021973625 - i * 1.617392459 - o * .404875592), c = dd(a * -.943766287 + i * 1.916279586 + o * .027607165), l = dd(a * .069407491 - i * .22898585 + o * 1.159737864);
	return [
		wn(s + .5 | 0, 0, 255),
		wn(c + .5 | 0, 0, 255),
		wn(l + .5 | 0, 0, 255),
		e[3]
	];
}
function _d(e) {
	if (e === "none") return Xu;
	if (cd.hasOwnProperty(e)) return cd[e];
	if (ld >= sd) {
		let e = 0;
		for (let t in cd) e++ & 3 || (delete cd[t], --ld);
	}
	let t = ad(e);
	t.length !== 4 && id(e);
	for (let n of t) isNaN(n) && id(e);
	return cd[e] = t, ++ld, t;
}
function vd(e) {
	return Array.isArray(e) ? e : _d(e);
}
function yd(e) {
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
var bd = 0, xd = 1 << bd++, G = 1 << bd++, Sd = 1 << bd++, Cd = 1 << bd++, wd = 1 << bd++, Td = 1 << bd++, Ed = 2 ** bd - 1, Dd = {
	[xd]: "boolean",
	[G]: "number",
	[Sd]: "string",
	[Cd]: "color",
	[wd]: "number[]",
	[Td]: "size"
}, Od = Object.keys(Dd).map(Number).sort(It);
function kd(e) {
	return e in Dd;
}
function Ad(e) {
	let t = [];
	for (let n of Od) jd(e, n) && t.push(Dd[n]);
	return t.length === 0 ? "untyped" : t.length < 3 ? t.join(" or ") : t.slice(0, -1).join(", ") + ", or " + t[t.length - 1];
}
function jd(e, t) {
	return (e & t) === t;
}
function Md(e, t) {
	return !!(e & t);
}
function Nd(e, t) {
	return e === t;
}
function Pd(e) {
	return e instanceof Error ? e.message : String(e);
}
var K = class {
	constructor(e, t) {
		if (!kd(e)) throw Error(`literal expressions must have a specific type, got ${Ad(e)}`);
		this.type = e, this.value = t;
	}
}, Fd = class {
	constructor(e, t, ...n) {
		this.type = e, this.operator = t, this.args = n;
	}
};
function Id(e) {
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
function q(e, t, n) {
	switch (typeof e) {
		case "boolean":
			if (Nd(t, Sd)) return new K(Sd, e ? "true" : "false");
			if (!jd(t, xd)) throw Error(`got a boolean, but expected ${Ad(t)}`);
			return new K(xd, e);
		case "number":
			if (Nd(t, Td)) return new K(Td, Zt(e));
			if (Nd(t, xd)) return new K(xd, !!e);
			if (Nd(t, Sd)) return new K(Sd, e.toString());
			if (!jd(t, G)) throw Error(`got a number, but expected ${Ad(t)}`);
			return new K(G, e);
		case "string":
			if (Nd(t, Cd)) return new K(Cd, _d(e));
			if (Nd(t, xd)) return new K(xd, !!e);
			if (!jd(t, Sd)) throw Error(`got a string, but expected ${Ad(t)}`);
			return new K(Sd, e);
	}
	if (!Array.isArray(e)) throw Error("expression must be an array or a primitive value");
	if (e.length === 0) throw Error("empty expression");
	if (typeof e[0] == "string") return tf(e, t, n);
	for (let t of e) if (typeof t != "number") throw Error("expected an array of numbers");
	if (Nd(t, Td)) {
		if (e.length !== 2) throw Error(`expected an array of two values for a size, got ${e.length}`);
		return new K(Td, e);
	}
	if (Nd(t, Cd)) {
		if (e.length === 3) return new K(Cd, [...e, 1]);
		if (e.length === 4) return new K(Cd, e);
		throw Error(`expected an array of 3 or 4 values for a color, got ${e.length}`);
	}
	if (!jd(t, wd)) throw Error(`got an array of numbers, but expected ${Ad(t)}`);
	return new K(wd, e);
}
var J = {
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
}, Ld = {
	[J.Get]: Z(Y(1, Infinity), Rd),
	[J.Var]: zd(),
	[J.Has]: Z(Y(1, Infinity), Rd),
	[J.Id]: Z(Bd, Wd),
	[J.Concat]: Z(Y(2, Infinity), X(Sd)),
	[J.GeometryType]: Z(Vd, Wd),
	[J.LineMetric]: Z(Hd, Wd),
	[J.Resolution]: Z(Ud, Wd),
	[J.Zoom]: Z(Ud, Wd),
	[J.Time]: Z(Ud, Wd),
	[J.Any]: Z(Y(2, Infinity), X(xd)),
	[J.All]: Z(Y(2, Infinity), X(xd)),
	[J.Not]: Z(Y(1, 1), X(xd)),
	[J.Equal]: Z(Y(2, 2), Kd()),
	[J.NotEqual]: Z(Y(2, 2), Kd()),
	[J.GreaterThan]: Z(Y(2, 2), X(G)),
	[J.GreaterThanOrEqualTo]: Z(Y(2, 2), X(G)),
	[J.LessThan]: Z(Y(2, 2), X(G)),
	[J.LessThanOrEqualTo]: Z(Y(2, 2), X(G)),
	[J.Multiply]: Z(Y(2, Infinity), Gd),
	[J.Coalesce]: Z(Y(2, Infinity), Gd),
	[J.Divide]: Z(Y(2, 2), X(G)),
	[J.Add]: Z(Y(2, Infinity), X(G)),
	[J.Subtract]: Z(Y(2, 2), X(G)),
	[J.Clamp]: Z(Y(3, 3), X(G)),
	[J.Mod]: Z(Y(2, 2), X(G)),
	[J.Pow]: Z(Y(2, 2), X(G)),
	[J.Abs]: Z(Y(1, 1), X(G)),
	[J.Floor]: Z(Y(1, 1), X(G)),
	[J.Ceil]: Z(Y(1, 1), X(G)),
	[J.Round]: Z(Y(1, 1), X(G)),
	[J.Sin]: Z(Y(1, 1), X(G)),
	[J.Cos]: Z(Y(1, 1), X(G)),
	[J.Atan]: Z(Y(1, 2), X(G)),
	[J.Sqrt]: Z(Y(1, 1), X(G)),
	[J.Match]: Z(Y(4, Infinity), Jd, Yd),
	[J.Between]: Z(Y(3, 3), X(G)),
	[J.Interpolate]: Z(Y(6, Infinity), Jd, Zd),
	[J.InterpolateHcl]: Z(Y(6, Infinity), Jd, Xd, Zd),
	[J.Case]: Z(Y(3, Infinity), qd, Qd),
	[J.In]: Z(Y(2, 2), $d),
	[J.Number]: Z(Y(1, Infinity), X(Ed)),
	[J.String]: Z(Y(1, Infinity), X(Ed)),
	[J.Array]: Z(Y(1, Infinity), X(G)),
	[J.Color]: Z(Y(1, 4), X(G)),
	[J.Band]: Z(Y(1, 3), X(G)),
	[J.Palette]: Z(Y(2, 2), ef),
	[J.ToString]: Z(Y(1, 1), X(xd | G | Sd | Cd))
};
function Rd(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = e[a + 1];
		switch (typeof r) {
			case "number":
				i[a] = new K(G, r);
				break;
			case "string":
				i[a] = new K(Sd, r);
				break;
			default: throw Error(`expected a string key or numeric array index for a get operation, got ${r}`);
		}
		a === 0 && n.properties.set(String(r), t);
	}
	return i;
}
function zd() {
	return function(e, t, n) {
		let r = e[1];
		if (typeof r != "string") throw Error("expected a string argument for var operation");
		let i = t, a = n.inputVariables?.[r];
		if (a !== void 0) {
			let e = q(a, Ed, n);
			if (!(e instanceof K)) throw Error(`style variables should only be literal values (no expressions!), variable name: ${r}`);
			let o = e.type;
			if (typeof a == "string" && Md(i, Cd) && !Md(i, Sd) ? o = Cd : Array.isArray(a) && a.length === 2 && Md(i, Td) && !Md(i, wd) && (o = Td), i &= o, i === 0) throw Error(`the type expected from the var operator (${Ad(t)}) did not have any overlap with the type of the corresponding style variables (${Ad(o)}), variable name: ${r}`);
		}
		if (n.variables.has(r)) {
			let e = n.variables.get(r);
			if (i &= e, i === 0) throw Error(`a new type expected from the var operator (${Ad(t)}) did not have any overlap with the previous type expected for it (${Ad(e)}), variable name: ${r}`);
		}
		return n.variables.set(r, i), new Fd(i, "var", new K(Sd, r));
	};
}
function Bd(e, t, n) {
	n.featureId = !0;
}
function Vd(e, t, n) {
	n.geometryType = !0;
}
function Hd(e, t, n) {
	n.mCoordinate = !0;
}
function Ud(e, t, n) {
	n.mapState = !0;
}
function Wd(e, t, n) {
	let r = e[0];
	if (e.length !== 1) throw Error(`expected no arguments for ${r} operation`);
	return [];
}
function Y(e, t) {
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
function Gd(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = q(e[a + 1], t, n);
		i[a] = r;
	}
	return i;
}
function X(e) {
	return function(t, n, r) {
		let i = t.length - 1, a = Array(i);
		for (let n = 0; n < i; ++n) {
			let i = q(t[n + 1], e, r);
			a[n] = i;
		}
		return a;
	};
}
function Kd() {
	return function(e, t, n) {
		let r = e[0], i = e.length - 1, a = Array(i), o = Ed;
		for (let t = 0; t < i; ++t) {
			let r = q(e[t + 1], o, n);
			o &= r.type;
		}
		if (o === 0) throw Error(`no common type was found among the arguments of ${r}`);
		for (let t = 0; t < i; ++t) {
			let r = q(e[t + 1], o, n);
			a[t] = r;
		}
		return a;
	};
}
function qd(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 0) throw Error(`expected an odd number of arguments for ${r}, got ${i} instead`);
}
function Jd(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 1) throw Error(`expected an even number of arguments for operation ${r}, got ${i} instead`);
}
function Yd(e, t, n) {
	let r = e.length - 1, i = q(e[e.length - 1], t, n), a = Sd | G | xd, o = Array(r - 2);
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = q(e[t + 2], a, n);
			a &= r.type;
		} catch (e) {
			let n = Pd(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		if (a === 0) throw Error("no common type was found among the arguments of match expression");
	}
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = q(e[t + 2], a, n);
			o[t] = r;
		} catch (e) {
			let n = Pd(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		try {
			let r = q(e[t + 3], i.type, n);
			o[t + 1] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 2} of match expression: ${Pd(e)}`);
		}
	}
	return [
		q(e[1], a, n),
		...o,
		i
	];
}
function Xd(e, t, n) {
	if (!jd(t, Cd)) throw Error(`the ${e[0]} operator can only return a color, got ${Ad(t)}`);
}
function Zd(e, t, n) {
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
	let a = new K(G, i), o;
	try {
		o = q(e[2], G, n);
	} catch (e) {
		throw Error(`failed to parse argument 1 in interpolate expression: ${Pd(e)}`);
	}
	let s = Array(e.length - 3);
	for (let r = 0; r < s.length; r += 2) {
		try {
			let t = q(e[r + 3], G, n);
			s[r] = t;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 2} for interpolate expression: ${Pd(e)}`);
		}
		try {
			let i = q(e[r + 4], t, n);
			s[r + 1] = i;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 3} for interpolate expression: ${Pd(e)}`);
		}
	}
	return [
		a,
		o,
		...s
	];
}
function Qd(e, t, n) {
	let r = q(e[e.length - 1], t, n), i = Array(e.length - 1);
	for (let t = 0; t < i.length - 1; t += 2) {
		try {
			let r = q(e[t + 1], xd, n);
			i[t] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t} of case expression: ${Pd(e)}`);
		}
		try {
			let a = q(e[t + 2], r.type, n);
			i[t + 1] = a;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 1} of case expression: ${Pd(e)}`);
		}
	}
	return i[i.length - 1] = r, i;
}
function $d(e, t, n) {
	let r = e[2];
	if (!Array.isArray(r)) throw Error("the second argument for the \"in\" operator must be an array");
	let i;
	if (r[0] === "literal") {
		if (r = r[1], !Array.isArray(r)) throw Error("failed to parse \"in\" expression: the literal operator must be followed by an array");
	} else if (typeof r[0] == "string") throw Error("for the \"in\" operator, a string array should be wrapped in a \"literal\" operator to disambiguate from expressions");
	i = typeof r[0] == "string" ? Sd : G;
	let a = Array(r.length);
	for (let e = 0; e < a.length; e++) try {
		let t = q(r[e], i, n);
		a[e] = t;
	} catch (t) {
		throw Error(`failed to parse haystack item ${e} for "in" expression: ${Pd(t)}`);
	}
	return [q(e[1], i, n), ...a];
}
function ef(e, t, n) {
	let r;
	try {
		r = q(e[1], G, n);
	} catch (e) {
		throw Error(`failed to parse first argument in palette expression: ${Pd(e)}`);
	}
	let i = e[2];
	if (!Array.isArray(i)) throw Error("the second argument of palette must be an array");
	let a = Array(i.length);
	for (let e = 0; e < a.length; e++) {
		let t;
		try {
			t = q(i[e], Cd, n);
		} catch (t) {
			throw Error(`failed to parse color at index ${e} in palette expression: ${Pd(t)}`);
		}
		if (!(t instanceof K)) throw Error(`the palette color at index ${e} must be a literal value`);
		a[e] = t;
	}
	return [r, ...a];
}
function Z(...e) {
	return function(t, n, r) {
		let i = t[0], a = [];
		for (let i = 0; i < e.length; i++) {
			let o = e[i](t, n, r);
			if (i == e.length - 1) {
				if (!o) throw Error("expected last argument validator to return the parsed args");
				a = o;
			}
		}
		return new Fd(n, i, ...a);
	};
}
function tf(e, t, n) {
	let r = e[0], i = Ld[r];
	if (!i) throw Error(`unknown operator: ${r}`);
	return i(e, t, n);
}
function nf(e) {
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
		case "GeometryCollection": return nf(e.getGeometries()[0]);
		default: return "";
	}
}
// node_modules/ol/expr/cpu.js
function rf() {
	return {
		variables: {},
		properties: {},
		resolution: NaN,
		featureId: null,
		geometryType: ""
	};
}
function af(e, t, n) {
	return of(q(e, t, n), n);
}
function of(e, t) {
	if (e instanceof K) {
		if (e.type === Cd && typeof e.value == "string") {
			let t = _d(e.value);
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
		case J.Number:
		case J.String:
		case J.Coalesce: return lf(e, t);
		case J.Get:
		case J.Var:
		case J.Has: return uf(e, t);
		case J.Id: return (e) => e.featureId ?? "";
		case J.GeometryType: return (e) => e.geometryType;
		case J.Concat: {
			let n = e.args.map((e) => of(e, t));
			return (e) => "".concat(...n.map((t) => (t(e) ?? "").toString()));
		}
		case J.Resolution: return (e) => e.resolution;
		case J.Any:
		case J.All:
		case J.Between:
		case J.In:
		case J.Not: return ff(e, t);
		case J.Equal:
		case J.NotEqual:
		case J.LessThan:
		case J.LessThanOrEqualTo:
		case J.GreaterThan:
		case J.GreaterThanOrEqualTo: return df(e, t);
		case J.Multiply:
		case J.Divide:
		case J.Add:
		case J.Subtract:
		case J.Clamp:
		case J.Mod:
		case J.Pow:
		case J.Abs:
		case J.Floor:
		case J.Ceil:
		case J.Round:
		case J.Sin:
		case J.Cos:
		case J.Atan:
		case J.Sqrt: return pf(e, t);
		case J.Case: return mf(e, t);
		case J.Match: return hf(e, t);
		case J.Interpolate:
		case J.InterpolateHcl: return gf(e, t);
		case J.ToString: return _f(e, t);
		case J.Array: return sf(e, t);
		case J.Color: return cf(e, t);
		default: throw Error(`Unsupported operator ${n}`);
	}
}
function sf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = of(e.args[i], t);
	if (e.type === Cd && (n === 3 || n === 4)) {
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
function cf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = of(e.args[i], t);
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
function lf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = of(e.args[n], t);
	switch (n) {
		case J.Coalesce: return (e) => {
			for (let t = 0; t < r; ++t) {
				let n = i[t](e);
				if (n != null) return n;
			}
			throw Error("Expected one of the values to be non-null");
		};
		case J.Number:
		case J.String: return (e) => {
			for (let t = 0; t < r; ++t) {
				let r = i[t](e);
				if (typeof r === n) return r;
			}
			throw Error(`Expected one of the values to be a ${n}`);
		};
		default: throw Error(`Unsupported assertion operator ${n}`);
	}
}
function uf(e, t) {
	let n = e.args[0].value;
	switch (e.operator) {
		case J.Get: return (t) => {
			let r = e.args, i = t.properties[n];
			for (let e = 1, t = r.length; e < t; ++e) {
				let t = r[e].value;
				i = i[t];
			}
			return i;
		};
		case J.Var: return (e) => e.variables[n];
		case J.Has: return (t) => {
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
function df(e, t) {
	let n = e.operator, r = of(e.args[0], t), i = of(e.args[1], t);
	switch (n) {
		case J.Equal: return (e) => r(e) === i(e);
		case J.NotEqual: return (e) => r(e) !== i(e);
		case J.LessThan: return (e) => r(e) < i(e);
		case J.LessThanOrEqualTo: return (e) => r(e) <= i(e);
		case J.GreaterThan: return (e) => r(e) > i(e);
		case J.GreaterThanOrEqualTo: return (e) => r(e) >= i(e);
		default: throw Error(`Unsupported comparison operator ${n}`);
	}
}
function ff(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = of(e.args[n], t);
	switch (n) {
		case J.Any: return (e) => {
			for (let t = 0; t < r; ++t) if (i[t](e)) return !0;
			return !1;
		};
		case J.All: return (e) => {
			for (let t = 0; t < r; ++t) if (!i[t](e)) return !1;
			return !0;
		};
		case J.Between: return (e) => {
			let t = i[0](e), n = i[1](e), r = i[2](e);
			return t >= n && t <= r;
		};
		case J.In: return (e) => {
			let t = i[0](e);
			for (let n = 1; n < r; ++n) if (t === i[n](e)) return !0;
			return !1;
		};
		case J.Not: return (e) => !i[0](e);
		default: throw Error(`Unsupported logical operator ${n}`);
	}
}
function pf(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = of(e.args[n], t);
	switch (n) {
		case J.Multiply: return (e) => {
			let t = 1;
			for (let n = 0; n < r; ++n) t *= i[n](e);
			return t;
		};
		case J.Divide: return (e) => i[0](e) / i[1](e);
		case J.Add: return (e) => {
			let t = 0;
			for (let n = 0; n < r; ++n) t += i[n](e);
			return t;
		};
		case J.Subtract: return (e) => i[0](e) - i[1](e);
		case J.Clamp: return (e) => {
			let t = i[0](e), n = i[1](e);
			if (t < n) return n;
			let r = i[2](e);
			return t > r ? r : t;
		};
		case J.Mod: return (e) => i[0](e) % i[1](e);
		case J.Pow: return (e) => i[0](e) ** +i[1](e);
		case J.Abs: return (e) => Math.abs(i[0](e));
		case J.Floor: return (e) => Math.floor(i[0](e));
		case J.Ceil: return (e) => Math.ceil(i[0](e));
		case J.Round: return (e) => Math.round(i[0](e));
		case J.Sin: return (e) => Math.sin(i[0](e));
		case J.Cos: return (e) => Math.cos(i[0](e));
		case J.Atan: return r === 2 ? (e) => Math.atan2(i[0](e), i[1](e)) : (e) => Math.atan(i[0](e));
		case J.Sqrt: return (e) => Math.sqrt(i[0](e));
		default: throw Error(`Unsupported numeric operator ${n}`);
	}
}
function mf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = of(e.args[i], t);
	return (e) => {
		for (let t = 0; t < n - 1; t += 2) if (r[t](e)) return r[t + 1](e);
		return r[n - 1](e);
	};
}
function hf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = of(e.args[i], t);
	return (e) => {
		let t = r[0](e);
		for (let i = 1; i < n - 1; i += 2) if (t === r[i](e)) return r[i + 1](e);
		return r[n - 1](e);
	};
}
function gf(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = of(e.args[i], t);
	let i = e.operator === J.InterpolateHcl ? bf : yf;
	return (e) => {
		let t = r[0](e), a = r[1](e), o, s;
		for (let c = 2; c < n; c += 2) {
			let n = r[c](e), l = r[c + 1](e), u = Array.isArray(l);
			if (u && (l = ud(l)), n >= a) return c === 2 ? l : u ? i(t, a, o, s, n, l) : vf(t, a, o, s, n, l);
			o = n, s = l;
		}
		return s;
	};
}
function _f(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = of(e.args[n], t);
	switch (n) {
		case J.ToString: return (t) => {
			let n = i[0](t);
			return e.args[0].type === Cd ? yd(n) : n.toString();
		};
		default: throw Error(`Unsupported convert operator ${n}`);
	}
}
function vf(e, t, n, r, i, a) {
	let o = i - n;
	if (o === 0) return r;
	let s = t - n;
	return r + (e === 1 ? s / o : (e ** +s - 1) / (e ** +o - 1)) * (a - r);
}
function yf(e, t, n, r, i, a) {
	return i - n === 0 ? r : [
		vf(e, t, n, r[0], i, a[0]),
		vf(e, t, n, r[1], i, a[1]),
		vf(e, t, n, r[2], i, a[2]),
		vf(e, t, n, r[3], i, a[3])
	];
}
function bf(e, t, n, r, i, a) {
	if (i - n === 0) return r;
	let o = hd(r), s = hd(a), c = s[2] - o[2];
	return c > 180 ? c -= 360 : c < -180 && (c += 360), gd([
		vf(e, t, n, o[0], i, s[0]),
		vf(e, t, n, o[1], i, s[1]),
		o[2] + vf(e, t, n, 0, i, c),
		vf(e, t, n, r[3], i, a[3])
	]);
}
// node_modules/ol/ImageState.js
var Q = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
}, xf = class {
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
		let n = Sf(e, t);
		return n in this.cache_ ? this.cache_[n] : null;
	}
	getPattern(e, t) {
		let n = Sf(e, t);
		return n in this.patternCache_ ? this.patternCache_[n] : null;
	}
	set(e, t, n, r) {
		let i = Sf(e, t), a = i in this.cache_;
		if (n && (this.cache_[i] = n), r && n) {
			if (n.getImageState() === Q.IDLE && n.load(), n.getImageState() === Q.LOADING) n.ready().then(() => {
				let e = en().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			});
			else {
				let e = en().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			}
		}
		a || ++this.cacheSize_;
	}
	setSize(e) {
		this.maxCacheSize_ = e, this.expire();
	}
};
function Sf(e, t) {
	let n = t ? vd(t) : "null";
	return e + ":" + n;
}
var Cf = new xf(), wf = null, Tf = class extends Wt {
	constructor(e, t, n, r, i) {
		super(), this.hitDetectionImage_ = null, this.image_ = e, this.crossOrigin_ = n?.crossOrigin ?? null, this.referrerPolicy_ = n?.referrerPolicy, this.canvas_ = {}, this.color_ = i, this.imageState_ = r === void 0 ? Q.IDLE : r, this.size_ = e && e.width && e.height ? [e.width, e.height] : null, this.src_ = t, this.tainted_, this.ready_ = null;
	}
	initializeImage_() {
		this.image_ = new Image(), this.crossOrigin_ !== null && (this.image_.crossOrigin = this.crossOrigin_), this.referrerPolicy_ !== void 0 && (this.image_.referrerPolicy = this.referrerPolicy_);
	}
	isTainted_() {
		if (this.tainted_ === void 0 && this.imageState_ === Q.LOADED) {
			let e = this.image_;
			if (!e) return !1;
			wf ||= _n(1, 1, void 0, { willReadFrequently: !0 }), wf.drawImage(e, 0, 0);
			try {
				wf.getImageData(0, 0, 1, 1), this.tainted_ = !1;
			} catch {
				wf = null, this.tainted_ = !0;
			}
		}
		return this.tainted_ === !0;
	}
	dispatchChangeEvent_() {
		this.dispatchEvent(B.CHANGE);
	}
	handleImageError_() {
		this.imageState_ = Q.ERROR, this.dispatchChangeEvent_();
	}
	handleImageLoad_() {
		this.imageState_ = Q.LOADED;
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
				let t = e[0], n = e[1], r = _n(t, n);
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
		if (this.imageState_ === Q.IDLE) {
			this.image_ || this.initializeImage_(), this.imageState_ = Q.LOADING;
			try {
				this.src_ !== void 0 && (this.image_.src = this.src_);
			} catch {
				this.handleImageError_();
			}
			this.image_ instanceof HTMLImageElement && Tn(this.image_, this.src_).then((e) => {
				this.image_ = e, this.handleImageLoad_();
			}).catch(this.handleImageError_.bind(this));
		}
	}
	replaceColor_(e) {
		if (!this.color_ || this.canvas_[e] || this.imageState_ !== Q.LOADED) return;
		let t = this.image_;
		if (!t) return;
		let n = _n(Math.ceil(t.width * e), Math.ceil(t.height * e)), r = n.canvas;
		n.scale(e, e), n.drawImage(t, 0, 0), n.globalCompositeOperation = "multiply", n.fillStyle = od(this.color_), n.fillRect(0, 0, r.width / e, r.height / e), n.globalCompositeOperation = "destination-in", n.drawImage(t, 0, 0), this.canvas_[e] = r;
	}
	ready() {
		return this.ready_ ||= new Promise((e) => {
			if (this.imageState_ === Q.LOADED || this.imageState_ === Q.ERROR) e();
			else {
				let t = () => {
					(this.imageState_ === Q.LOADED || this.imageState_ === Q.ERROR) && (this.removeEventListener(B.CHANGE, t), e());
				};
				this.addEventListener(B.CHANGE, t);
			}
		}), this.ready_;
	}
};
function Ef(e, t, n, r, i, a) {
	let o = t === void 0 ? void 0 : Cf.get(t, i);
	return o || (o = new Tf(e, e && "src" in e ? e.src || void 0 : t, n, r, i), t !== void 0 && Cf.set(t, i, o, a)), a && o && t !== void 0 && !Cf.getPattern(t, i) && Cf.set(t, i, o, a), o;
}
// node_modules/ol/colorlike.js
function Df(e) {
	return e ? Array.isArray(e) ? yd(e) : typeof e == "object" && "src" in e ? Of(e) : e : null;
}
function Of(e) {
	if (!e.offset || !e.size) return Cf.getPattern(e.src, e.color ?? null);
	let t = e.src + ":" + e.offset, n = Cf.getPattern(t, e.color ?? null);
	if (n) return n;
	let r = Cf.get(e.src, null);
	if (!r || r.getImageState() !== Q.LOADED) return null;
	let i = _n(e.size[0], e.size[1]);
	return i.drawImage(r.getImage(1), e.offset[0], e.offset[1], e.size[0], e.size[1], 0, 0, e.size[0], e.size[1]), Ef(i.canvas, t, {}, Q.LOADED, e.color ?? null, !0), Cf.getPattern(t, e.color ?? null);
}
// node_modules/ol/render/canvas.js
var kf = "10px sans-serif", Af = "#000", jf = "round", Mf = [], Nf = "round", Pf = "#000", Ff = "center", If = "middle", Lf = [
	0,
	0,
	0,
	0
], Rf = new St(), zf = null, Bf, Vf = {}, Hf = /* @__PURE__ */ new Set([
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
function Uf(e, t, n) {
	return `${e} ${t} 16px "${n}"`;
}
var Wf = (function() {
	let e, t;
	async function n(e) {
		await t.ready;
		let n = Il(e);
		if (!n) return !1;
		let r = n.families[0].toLowerCase(), i = n.weight, a = [];
		return t.forEach((e) => {
			let t = e.family.replace(/^['"]|['"]$/g, "").toLowerCase(), o = Fl[e.weight] || e.weight;
			t === r && e.style === n.style && o == i && a.push(e);
		}), a.length !== 0 && (await Promise.all(a.map((e) => e.load().then(() => !0, () => !1)))).some((e) => e);
	}
	async function r() {
		await t.ready;
		let i = !0, a = Rf.getProperties(), o = Object.keys(a).filter((e) => a[e] < 100);
		for (let e = o.length - 1; e >= 0; --e) {
			let t = o[e], r = a[t];
			r < 100 && (await n(t) ? (Jt(Vf), Rf.set(t, 100)) : (r += 10, Rf.set(t, r, !0), r < 100 && (i = !1)));
		}
		e = void 0, i || (e = setTimeout(r, 100));
	}
	return async function(n) {
		t ||= Ht ? self.fonts : document.fonts;
		let i = Il(n);
		if (!i) return;
		let a = i.families, o = !1;
		for (let e of a) {
			if (Hf.has(e)) continue;
			let t = Uf(i.style, i.weight, e);
			Rf.get(t) === void 0 && (Rf.set(t, 0, !0), o = !0);
		}
		o && (clearTimeout(e), e = setTimeout(r, 100));
	};
})(), Gf = (function() {
	let e;
	return function(t) {
		let n = Vf[t];
		if (n == null) {
			if (Ht) {
				let e = Il(t), r = Kf(t, "Žg");
				n = (!e || isNaN(Number(e.lineHeight)) ? 1.2 : Number(e.lineHeight)) * (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent);
			} else e || (e = document.createElement("div"), e.innerHTML = "M", e.style.minHeight = "0", e.style.maxHeight = "none", e.style.height = "auto", e.style.padding = "0", e.style.border = "none", e.style.position = "absolute", e.style.display = "block", e.style.left = "-99999px"), e.style.font = t, document.body.appendChild(e), n = e.offsetHeight, document.body.removeChild(e);
			Vf[t] = n;
		}
		return n;
	};
})();
function Kf(e, t) {
	return zf ||= _n(1, 1), e != Bf && (zf.font = e, Bf = zf.font), zf.measureText(t);
}
function qf(e, t) {
	return Kf(e, t).width;
}
function Jf(e, t, n) {
	if (t in n) return n[t];
	let r = t.split("\n").reduce((t, n) => Math.max(t, qf(e, n)), 0);
	return n[t] = r, r;
}
function Yf(e, t) {
	let n = [], r = [], i = [], a = 0, o = 0, s = 0, c = 0;
	for (let l = 0, u = t.length; l <= u; l += 2) {
		let d = t[l];
		if (d === "\n" || l === u) {
			a = Math.max(a, o), i.push(o), o = 0, s += c, c = 0;
			continue;
		}
		let f = t[l + 1] || e.font, p = qf(f, d);
		n.push(p), o += p;
		let m = Gf(f);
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
function Xf(e, t, n, r, i, a, o, s, c, l, u) {
	e.save(), n !== 1 && (e.globalAlpha === void 0 ? e.globalAlpha = function(e) {
		return e.globalAlpha *= n;
	} : e.globalAlpha *= n), t && e.transform.apply(e, t), r.contextInstructions ? (e.translate(c, l), e.scale(u[0], u[1]), Zf(r, e)) : u[0] < 0 || u[1] < 0 ? (e.translate(c, l), e.scale(u[0], u[1]), e.drawImage(r, i, a, o, s, 0, 0, o, s)) : e.drawImage(r, i, a, o, s, c, l, o * u[0], s * u[1]), e.restore();
}
function Zf(e, t) {
	let n = t, r = e.contextInstructions;
	for (let e = 0, t = r.length; e < t; e += 2) if (Array.isArray(r[e + 1])) n[r[e]].apply(n, r[e + 1]);
	else {
		let t = r[e];
		n[t] = r[e + 1];
	}
}
// node_modules/ol/style/Image.js
var Qf = class e {
	constructor(e) {
		this.opacity_ = e.opacity, this.rotateWithView_ = e.rotateWithView, this.rotation_ = e.rotation, this.scale_ = e.scale, this.scaleArray_ = Zt(e.scale), this.displacement_ = e.displacement, this.declutterMode_ = e.declutterMode;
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
		return H();
	}
	getImage(e) {
		return H();
	}
	getHitDetectionImage() {
		return H();
	}
	getPixelRatio(e) {
		return 1;
	}
	getImageState() {
		return H();
	}
	getImageSize() {
		return H();
	}
	getOrigin() {
		return H();
	}
	getSize() {
		return H();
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
		this.scale_ = e, this.scaleArray_ = Zt(e);
	}
	listenImageChange(e) {
		H();
	}
	load() {
		H();
	}
	unlistenImageChange(e) {
		H();
	}
	ready() {
		return Promise.resolve();
	}
}, $f = class e extends Qf {
	constructor(e) {
		super({
			opacity: 1,
			rotateWithView: e.rotateWithView !== void 0 && e.rotateWithView,
			rotation: e.rotation === void 0 ? 0 : e.rotation,
			scale: e.scale === void 0 ? 1 : e.scale,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			declutterMode: e.declutterMode
		}), this.hitDetectionCanvas_ = null, this.fill_ = e.fill === void 0 ? null : e.fill, this.origin_ = [0, 0], this.points_ = e.points, this.radius = e.radius, this.radius2_ = e.radius2, this.angle_ = e.angle === void 0 ? 0 : e.angle, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.size_, this.renderOptions_, this.imageState_ = this.fill_ && this.fill_.loading() ? Q.LOADING : Q.LOADED, this.imageState_ === Q.LOADING && this.ready().then(() => this.imageState_ = Q.LOADED), this.render();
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
		let t = this.fill_?.getKey(), n = `${e},${this.angle_},${this.radius},${this.radius2_},${this.points_},${t}` + Object.values(this.renderOptions_).join(","), r = Cf.get(n, null)?.getImage(1);
		if (!r) {
			let t = this.renderOptions_, i = Math.ceil(t.size * e), a = _n(i, i);
			this.draw_(t, a, e), r = a.canvas;
			let o = new Tf(r, void 0, {}, Q.LOADED, null);
			Cf.set(n, null, o), createImageBitmap(r).then((e) => {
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
		let e = jf, t = Nf, n = 0, r = null, i = 0, a, o = 0;
		this.stroke_ && (a = Df(this.stroke_.getColor() ?? "#000"), o = this.stroke_.getWidth() ?? 1, r = this.stroke_.getLineDash(), i = this.stroke_.getLineDashOffset() ?? 0, t = this.stroke_.getLineJoin() ?? "round", e = this.stroke_.getLineCap() ?? "round", n = this.stroke_.getMiterLimit() ?? 10);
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
			e === null && (e = Af), t.fillStyle = Df(e), t.fill();
		}
		e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineCap = e.lineCap, t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	createHitDetectionCanvas_(e) {
		let t;
		if (this.fill_) {
			let n = this.fill_.getColor(), r = 0;
			typeof n == "string" && (n = vd(n)), n === null ? r = 1 : Array.isArray(n) && (r = n.length === 4 ? n[3] : 1), r === 0 && (t = _n(e.size, e.size), this.drawHitDetectionCanvas_(e, t));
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
		t.translate(e.size / 2, e.size / 2), this.createPath_(t), t.fillStyle = Af, t.fill(), e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	ready() {
		return this.fill_ ? this.fill_.ready() : Promise.resolve();
	}
}, ep = class e extends $f {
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
}, tp = class e {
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
			let t = Ef(null, e.src, { crossOrigin: "anonymous" }, void 0, e.offset ? null : e.color ? e.color : null, !(e.offset && e.size));
			t.ready().then(() => {
				this.patternImage_ = null;
			}), t.getImageState() === Q.IDLE && t.load(), t.getImageState() === Q.LOADING && (this.patternImage_ = t);
		}
		this.color_ = e;
	}
	getKey() {
		let e = this.getColor();
		return e ? e instanceof CanvasPattern || e instanceof CanvasGradient ? Bn(e) : typeof e == "object" && "src" in e ? e.src + ":" + e.offset : vd(e).toString() : "";
	}
	loading() {
		return !!this.patternImage_;
	}
	ready() {
		return this.patternImage_ ? this.patternImage_.ready() : Promise.resolve();
	}
};
// node_modules/ol/style/Icon.js
function np(e, t, n, r) {
	return n !== void 0 && r !== void 0 ? [n / e, r / t] : n === void 0 ? r === void 0 ? 1 : r / t : n / e;
}
var rp = class e extends Qf {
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
		an(!(o !== void 0 && a), "`image` and `src` cannot be provided at the same time"), (o === void 0 || o.length === 0) && a && (o = a.src || Bn(a)), an(o !== void 0 && o.length > 0, "A defined and non-empty `src` or `image` must be provided"), an(e.width === void 0 && e.height === void 0 || e.scale === void 0, "`width` or `height` cannot be provided together with `scale`");
		let s;
		if (e.src === void 0 ? a !== void 0 && (s = "complete" in a ? a.complete ? a.src ? Q.LOADED : Q.IDLE : Q.LOADING : Q.LOADED) : s = Q.IDLE, this.color_ = e.color === void 0 ? null : vd(e.color), this.iconImage_ = Ef(a, o, {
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
						n && this.setScale(np(n[0], n[1], e.width, e.height));
					};
					this.listenImageChange(t);
					return;
				}
			}
			t !== void 0 && this.setScale(np(t, n, e.width, e.height));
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
		let t = e ? vd(e) : null;
		if (this.color_ === t || this.color_ && t && this.color_.length === t.length && this.color_.every((e, n) => e === t[n])) return;
		this.color_ = t;
		let n = this.getSrc(), r = n === void 0 ? this.getHitDetectionImage() : null, i = n === void 0 ? this.iconImage_.getImageState() : Q.IDLE;
		this.iconImage_ = Ef(r, n, {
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
		this.iconImage_ = Ef(null, e, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, Q.IDLE, this.color_);
	}
	getSize() {
		return this.size_ ? this.size_ : this.iconImage_.getSize();
	}
	getWidth() {
		let e = this.getScaleArray();
		if (this.size_) return this.size_[0] * e[0];
		if (this.iconImage_.getImageState() == Q.LOADED) {
			let t = this.iconImage_.getSize();
			if (t) return t[0] * e[0];
		}
	}
	getHeight() {
		let e = this.getScaleArray();
		if (this.size_) return this.size_[1] * e[1];
		if (this.iconImage_.getImageState() == Q.LOADED) {
			let t = this.iconImage_.getSize();
			if (t) return t[1] * e[1];
		}
	}
	setScale(e) {
		delete this.initialOptions_, super.setScale(e);
	}
	listenImageChange(e) {
		this.iconImage_.addEventListener(B.CHANGE, e);
	}
	load() {
		this.iconImage_.load();
	}
	unlistenImageChange(e) {
		this.iconImage_.removeEventListener(B.CHANGE, e);
	}
	ready() {
		return this.iconImage_.ready();
	}
}, ip = class e {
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
}, ap = class e {
	constructor(e) {
		e ||= {}, this.geometry_ = null, this.geometryFunction_ = lp, e.geometry !== void 0 && this.setGeometry(e.geometry), this.fill_ = e.fill === void 0 ? null : e.fill, this.image_ = e.image === void 0 ? null : e.image, this.renderer_ = e.renderer === void 0 ? null : e.renderer, this.hitDetectionRenderer_ = e.hitDetectionRenderer === void 0 ? null : e.hitDetectionRenderer, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.text_ = e.text === void 0 ? null : e.text, this.zIndex_ = e.zIndex;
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
		}) : this.geometryFunction_ = lp, this.geometry_ = e;
	}
	setZIndex(e) {
		this.zIndex_ = e;
	}
};
function op(e) {
	let t;
	if (typeof e == "function") t = e;
	else {
		let n;
		Array.isArray(e) ? n = e : (an(typeof e.getZIndex == "function", "Expected an `Style` or an array of `Style`"), n = [e]), t = function() {
			return n;
		};
	}
	return t;
}
var sp = null;
function cp(e, t) {
	if (!sp) {
		let e = new tp({ color: "rgba(255,255,255,0.4)" }), t = new ip({
			color: "#3399CC",
			width: 1.25
		});
		sp = [new ap({
			image: new ep({
				fill: e,
				stroke: t,
				radius: 5
			}),
			fill: e,
			stroke: t
		})];
	}
	return sp;
}
function lp(e) {
	return e.getGeometry();
}
// node_modules/ol/style/Text.js
var up = "#333", dp = class e {
	constructor(e) {
		e ||= {}, this.font_ = e.font, this.rotation_ = e.rotation, this.rotateWithView_ = e.rotateWithView, this.keepUpright_ = e.keepUpright, this.scale_ = e.scale, this.scaleArray_ = Zt(e.scale === void 0 ? 1 : e.scale), this.text_ = e.text, this.textAlign_ = e.textAlign, this.justify_ = e.justify, this.repeat_ = e.repeat, this.textBaseline_ = e.textBaseline, this.fill_ = e.fill === void 0 ? new tp({ color: up }) : e.fill, this.maxAngle_ = e.maxAngle === void 0 ? Math.PI / 4 : e.maxAngle, this.placement_ = e.placement === void 0 ? "point" : e.placement, this.overflow_ = !!e.overflow, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.offsetX_ = e.offsetX === void 0 ? 0 : e.offsetX, this.offsetY_ = e.offsetY === void 0 ? 0 : e.offsetY, this.backgroundFill_ = e.backgroundFill ? e.backgroundFill : null, this.backgroundStroke_ = e.backgroundStroke ? e.backgroundStroke : null, this.padding_ = e.padding === void 0 ? null : e.padding, this.declutterMode_ = e.declutterMode;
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
			fill: this.getFill() instanceof tp ? this.getFill().clone() : this.getFill(),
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
		this.scale_ = e, this.scaleArray_ = Zt(e === void 0 ? 1 : e);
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
function fp(e) {
	return !0;
}
function pp(e, t) {
	t ??= Id();
	let n = gp(e, t), r = rf();
	return function(e, i) {
		if (r.properties = e.getPropertiesInternal() ?? {}, r.resolution = i, t.featureId) {
			let t = e.getId();
			t === void 0 ? r.featureId = null : r.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (r.geometryType = nf(t));
		}
		return n(r);
	};
}
function mp(e, t) {
	t ??= Id();
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = _p(e[i], t);
	let i = rf(), a = Array(n);
	return function(e, o) {
		if (i.properties = e.getPropertiesInternal() ?? {}, i.resolution = o, t.featureId) {
			let t = e.getId();
			t === void 0 ? i.featureId = null : i.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (i.geometryType = nf(t));
		}
		let s = 0;
		for (let e = 0; e < n; ++e) {
			let t = r[e](i);
			t && (a[s] = t, s += 1);
		}
		return a.length = s, a;
	};
}
function hp(e, t) {
	if (t ??= Id(), !Array.isArray(e)) return mp([e], t);
	let n = e.length;
	if ("style" in e[0]) {
		let r = Array(n);
		for (let t = 0; t < n; ++t) {
			let n = e[t];
			if (!("style" in n)) throw Error("Expected a list of rules with a style property");
			r[t] = n;
		}
		return pp(r, t);
	}
	return mp(e, t);
}
function gp(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) {
		let n = e[i], a = "filter" in n && n.filter !== void 0 ? af(n.filter, xd, t) : fp, o;
		if (Array.isArray(n.style)) {
			let e = n.style.length;
			o = Array(e);
			for (let r = 0; r < e; ++r) o[r] = _p(n.style[r], t);
		} else o = [_p(n.style, t)];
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
function _p(e, t) {
	let n = vp(e, "", t), r = yp(e, "", t), i = bp(e, t), a = xp(e, t), o = Tp(e, "z-index", t);
	if (!n && !r && !i && !a && !Ot(e)) throw Error("No fill, stroke, point, or text symbolizer properties in style: " + JSON.stringify(e));
	let s = new ap();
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
function vp(e, t, n) {
	let r;
	if (t + "fill-pattern-src" in e) r = Dp(e, t + "fill-", n);
	else {
		if ($(e, t + "fill-color") === "none") return (e) => null;
		r = kp(e, t + "fill-color", n);
	}
	if (!r) return null;
	let i = new tp();
	return function(e) {
		let t = r(e);
		return t === Xu ? null : (i.setColor(t), i);
	};
}
function yp(e, t, n) {
	let r = Tp(e, t + "stroke-width", n), i = kp(e, t + "stroke-color", n);
	if (!r && !i) return null;
	let a = Ep(e, t + "stroke-line-cap", n), o = Ep(e, t + "stroke-line-join", n), s = Ap(e, t + "stroke-line-dash", n), c = Tp(e, t + "stroke-line-dash-offset", n), l = Tp(e, t + "stroke-miter-limit", n), u = Tp(e, t + "stroke-offset", n), d = new ip();
	return function(e) {
		if (i) {
			let t = i(e);
			if (t === Xu) return null;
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
function bp(e, t) {
	let n = "text-", r = Ep(e, "text-value", t);
	if (!r) return null;
	let i = vp(e, n, t), a = vp(e, "text-background-", t), o = yp(e, n, t), s = yp(e, "text-background-", t), c = Ep(e, "text-font", t), l = Tp(e, "text-max-angle", t), u = Tp(e, "text-offset-x", t), d = Tp(e, "text-offset-y", t), f = Op(e, "text-overflow", t), p = Ep(e, "text-placement", t), m = Tp(e, "text-repeat", t), h = Np(e, "text-scale", t), g = Op(e, "text-rotate-with-view", t), _ = Tp(e, "text-rotation", t), v = Ep(e, "text-align", t), y = Ep(e, "text-justify", t), ee = Ep(e, "text-baseline", t), b = Op(e, "text-keep-upright", t), x = Ap(e, "text-padding", t), S = new dp({ declutterMode: Bp(e, "text-declutter-mode") });
	return function(e) {
		if (S.setText(r(e)), i && S.setFill(i(e)), a && S.setBackgroundFill(a(e)), o && S.setStroke(o(e)), s && S.setBackgroundStroke(s(e)), c && S.setFont(c(e)), l && S.setMaxAngle(l(e)), u && S.setOffsetX(u(e)), d && S.setOffsetY(d(e)), f && S.setOverflow(f(e)), p) {
			let t = p(e);
			if (t !== "point" && t !== "line") throw Error("Expected point or line for text-placement");
			S.setPlacement(t);
		}
		if (m && S.setRepeat(m(e)), h && S.setScale(h(e)), g && S.setRotateWithView(g(e)), _ && S.setRotation(_(e)), v) {
			let t = v(e);
			if (t !== "left" && t !== "center" && t !== "right" && t !== "end" && t !== "start") throw Error("Expected left, right, center, start, or end for text-align");
			S.setTextAlign(t);
		}
		if (y) {
			let t = y(e);
			if (t !== "left" && t !== "right" && t !== "center") throw Error("Expected left, right, or center for text-justify");
			S.setJustify(t);
		}
		if (ee) {
			let t = ee(e);
			if (t !== "bottom" && t !== "top" && t !== "middle" && t !== "alphabetic" && t !== "hanging") throw Error("Expected bottom, top, middle, alphabetic, or hanging for text-baseline");
			S.setTextBaseline(t);
		}
		return x && S.setPadding(x(e)), b && S.setKeepUpright(b(e)), S;
	};
}
function xp(e, t) {
	return "icon-src" in e ? Sp(e, t) : "shape-points" in e ? Cp(e, t) : "circle-radius" in e ? wp(e, t) : null;
}
function Sp(e, t) {
	let n = "icon-src", r = Hp($(e, n), n), i = jp(e, "icon-anchor", t), a = Np(e, "icon-scale", t), o = Tp(e, "icon-opacity", t), s = jp(e, "icon-displacement", t), c = Tp(e, "icon-rotation", t), l = Op(e, "icon-rotate-with-view", t), u = Lp(e, "icon-anchor-origin"), d = Rp(e, "icon-anchor-x-units"), f = Rp(e, "icon-anchor-y-units"), p = $(e, "icon-color"), m, h = null;
	p !== void 0 && (Array.isArray(p) && p.length > 0 && typeof p[0] == "string" ? h = kp(e, "icon-color", t) : m = Wp(p, "icon-color"));
	let g = Ip(e, "icon-cross-origin"), _ = zp(e, "icon-offset"), v = Lp(e, "icon-offset-origin"), y = Pp(e, "icon-width"), ee = {
		src: r,
		anchorOrigin: u,
		anchorXUnits: d,
		anchorYUnits: f,
		crossOrigin: g,
		offset: _,
		offsetOrigin: v,
		height: Pp(e, "icon-height"),
		width: y,
		size: Fp(e, "icon-size"),
		declutterMode: Bp(e, "icon-declutter-mode")
	}, b = null;
	return function(e) {
		if (b) h && b.setColor(h(e));
		else {
			let t = h ? h(e) : m;
			b = new rp(t === void 0 ? Object.assign({}, ee) : Object.assign({}, ee, { color: t }));
		}
		return o && b.setOpacity(o(e)), s && b.setDisplacement(s(e)), c && b.setRotation(c(e)), l && b.setRotateWithView(l(e)), a && b.setScale(a(e)), i && b.setAnchor(i(e)), b;
	};
}
function Cp(e, t) {
	let n = "shape-", r = "shape-points", i = "shape-radius", a = Up($(e, r), r);
	if (!(i in e)) throw Error(`Expected a number for ${i}`);
	let o = Tp(e, i, t), s = $(e, i), c = typeof s == "number" ? s : 5, l = "shape-radius2", u = Tp(e, l, t), d = $(e, l), f = typeof d == "number" ? d : void 0, p = vp(e, n, t), m = yp(e, n, t), h = Np(e, "shape-scale", t), g = jp(e, "shape-displacement", t), _ = Tp(e, "shape-rotation", t), v = Op(e, "shape-rotate-with-view", t), y = new $f({
		points: a,
		radius: c,
		radius2: f,
		angle: Pp(e, "shape-angle"),
		declutterMode: Bp(e, "shape-declutter-mode")
	});
	return function(e) {
		return o && y.setRadius(o(e)), u && y.setRadius2(u(e)), p && y.setFill(p(e)), m && y.setStroke(m(e)), g && y.setDisplacement(g(e)), _ && y.setRotation(_(e)), v && y.setRotateWithView(v(e)), h && y.setScale(h(e)), y;
	};
}
function wp(e, t) {
	let n = "circle-", r = vp(e, n, t), i = yp(e, n, t), a = Tp(e, "circle-radius", t), o = Np(e, "circle-scale", t), s = jp(e, "circle-displacement", t), c = Tp(e, "circle-rotation", t), l = Op(e, "circle-rotate-with-view", t), u = new ep({
		radius: 5,
		declutterMode: Bp(e, "circle-declutter-mode")
	});
	return function(e) {
		return a && u.setRadius(a(e)), r && u.setFill(r(e)), i && u.setStroke(i(e)), s && u.setDisplacement(s(e)), c && u.setRotation(c(e)), l && u.setRotateWithView(l(e)), o && u.setScale(o(e)), u;
	};
}
function $(e, t) {
	if (!(t in e)) return;
	let n = e[t];
	return n === void 0 ? void 0 : n;
}
function Tp(e, t, n) {
	let r = $(e, t);
	if (r === void 0) return;
	let i = af(r, G, n);
	return function(e) {
		return Up(i(e), t);
	};
}
function Ep(e, t, n) {
	let r = $(e, t);
	if (r === void 0) return null;
	let i = af(r, Sd, n);
	return function(e) {
		return Hp(i(e), t);
	};
}
function Dp(e, t, n) {
	let r = Ep(e, t + "pattern-src", n), i = Mp(e, t + "pattern-offset", n), a = Mp(e, t + "pattern-size", n), o = kp(e, t + "color", n);
	return function(e) {
		return r ? {
			src: r(e),
			offset: i ? i(e) : null,
			size: a ? a(e) : null,
			color: o ? o(e) : null
		} : null;
	};
}
function Op(e, t, n) {
	let r = $(e, t);
	if (r === void 0) return null;
	let i = af(r, xd, n);
	return function(e) {
		let n = i(e);
		if (typeof n != "boolean") throw Error(`Expected a boolean for ${t}`);
		return n;
	};
}
function kp(e, t, n) {
	let r = $(e, t);
	if (r === void 0) return null;
	let i = af(r, Cd, n);
	return function(e) {
		return Wp(i(e), t);
	};
}
function Ap(e, t, n) {
	let r = $(e, t);
	if (r === void 0) return null;
	if (Array.isArray(r) && (r.length === 0 || typeof r[0] != "string")) {
		let e = r.map((e, r) => {
			if (typeof e == "number") return () => e;
			let i = af(e, G, n);
			return function(e) {
				return Up(i(e), `${t}[${r}]`);
			};
		});
		return function(t) {
			let n = Array(e.length);
			for (let r = 0; r < e.length; ++r) n[r] = e[r](t);
			return n;
		};
	}
	let i = af(r, wd, n);
	return function(e) {
		return Vp(i(e), t);
	};
}
function jp(e, t, n) {
	let r = $(e, t);
	if (r === void 0) return null;
	let i = af(r, wd, n);
	return function(e) {
		let n = Vp(i(e), t);
		if (n.length !== 2) throw Error(`Expected two numbers for ${t}`);
		return n;
	};
}
function Mp(e, t, n) {
	let r = $(e, t);
	if (r === void 0) return null;
	let i = af(r, wd, n);
	return function(e) {
		return Gp(i(e), t);
	};
}
function Np(e, t, n) {
	let r = $(e, t);
	if (r === void 0) return null;
	let i = af(r, wd | G, n);
	return function(e) {
		return Kp(i(e), t);
	};
}
function Pp(e, t) {
	let n = $(e, t);
	if (n !== void 0) {
		if (typeof n != "number") throw Error(`Expected a number for ${t}`);
		return n;
	}
}
function Fp(e, t) {
	let n = $(e, t);
	if (n !== void 0) {
		if (typeof n == "number") return Zt(n);
		if (!Array.isArray(n) || n.length !== 2 || typeof n[0] != "number" || typeof n[1] != "number") throw Error(`Expected a number or size array for ${t}`);
		return n;
	}
}
function Ip(e, t) {
	let n = $(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		return n;
	}
}
function Lp(e, t) {
	let n = $(e, t);
	if (n !== void 0) {
		if (n !== "bottom-left" && n !== "bottom-right" && n !== "top-left" && n !== "top-right") throw Error(`Expected bottom-left, bottom-right, top-left, or top-right for ${t}`);
		return n;
	}
}
function Rp(e, t) {
	let n = $(e, t);
	if (n !== void 0) {
		if (n !== "pixels" && n !== "fraction") throw Error(`Expected pixels or fraction for ${t}`);
		return n;
	}
}
function zp(e, t) {
	let n = $(e, t);
	if (n !== void 0) return Vp(n, t);
}
function Bp(e, t) {
	let n = $(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		if (n !== "declutter" && n !== "obstacle" && n !== "none") throw Error(`Expected declutter, obstacle, or none for ${t}`);
		return n;
	}
}
function Vp(e, t) {
	if (!Array.isArray(e)) throw Error(`Expected an array for ${t}`);
	let n = e.length;
	for (let r = 0; r < n; ++r) if (typeof e[r] != "number") throw Error(`Expected an array of numbers for ${t}`);
	return e;
}
function Hp(e, t) {
	if (typeof e != "string") throw Error(`Expected a string for ${t}`);
	return e;
}
function Up(e, t) {
	if (typeof e != "number") throw Error(`Expected a number for ${t}`);
	return e;
}
function Wp(e, t) {
	if (typeof e == "string") return e;
	let n = Vp(e, t), r = n.length;
	if (r < 3 || r > 4) throw Error(`Expected a color with 3 or 4 values for ${t}`);
	return n;
}
function Gp(e, t) {
	let n = Vp(e, t);
	if (n.length !== 2) throw Error(`Expected an array of two numbers for ${t}`);
	return n;
}
function Kp(e, t) {
	return typeof e == "number" ? e : Gp(e, t);
}
// node_modules/ol/layer/BaseVector.js
var qp = { RENDER_ORDER: "renderOrder" }, Jp = class extends Au {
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
		return this.get(qp.RENDER_ORDER);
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
		e.declutter ||= {}, n in e.declutter || (e.declutter[n] = new Fu(9));
		let r = this.getRenderer();
		r && r.renderDeclutter(e, t);
	}
	setRenderOrder(e) {
		this.set(qp.RENDER_ORDER, e);
	}
	setStyle(e) {
		this.style_ = e === void 0 ? cp : e ?? null;
		let t = Yp(e);
		this.styleFunction_ = e === null || t === null ? void 0 : op(t), this.changed();
	}
	setDeclutter(e) {
		this.declutter_ = e ? String(e) : void 0, this.changed();
	}
};
function Yp(e) {
	if (e === void 0) return cp;
	if (!e) return null;
	if (typeof e == "function" || e instanceof ap) return e;
	if (Array.isArray(e) && e.length === 0) return [];
	if (Array.isArray(e) && e[0] instanceof ap) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; ++r) {
			let t = e[r];
			if (!(t instanceof ap)) throw Error("Expected a list of style instances");
			n[r] = t;
		}
		return n;
	}
	return hp(e);
}
// node_modules/ol/render/Event.js
var Xp = class extends Tt {
	constructor(e, t, n, r) {
		super(e), this.inversePixelTransform = t, this.frameState = n, this.context = r ?? void 0;
	}
}, Zp = class extends bt {
	constructor(e) {
		super(), this.map_ = e;
	}
	dispatchRenderEvent(e, t) {
		H();
	}
	calculateMatrices2D(e) {
		let t = e.viewState, n = e.coordinateToPixelTransform, r = e.pixelToCoordinateTransform;
		jn(n, e.size[0] / 2, e.size[1] / 2, 1 / t.resolution, -1 / t.resolution, -t.rotation, -t.center[0], -t.center[1]), Rt(r, n);
	}
	forEachFeatureAtCoordinate(e, t, n, r, i, a, o, s) {
		let c, l = t.viewState;
		function u(e, t, n, r) {
			return i.call(a, t, e ? n : null, r);
		}
		let d = l.projection, f = cn(e.slice(), d), p = [[0, 0]];
		if (d.canWrapX() && r) {
			let e = d.getExtent(), t = Hn(e);
			p.push([-t, 0], [t, 0]);
		}
		let m = t.layerStatesArray, h = m.length, g = [], _ = [];
		for (let r = 0; r < p.length; r++) for (let i = h - 1; i >= 0; --i) {
			let a = m[i], d = a.layer;
			if (d.hasRenderer() && ju(a, l) && o.call(s, d)) {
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
		return this.forEachFeatureAtCoordinate(e, t, n, r, zt, this, i, a) !== void 0;
	}
	getMap() {
		return this.map_;
	}
	renderFrame(e) {
		H();
	}
	scheduleExpireIconCache(e) {
		Cf.canExpireCache() && e.postRenderFunctions.push(Qp);
	}
};
function Qp(e, t) {
	Cf.expire();
}
// node_modules/ol/renderer/Composite.js
var $p = class extends Zp {
	constructor(e) {
		super(e), this.fontChangeListenerKey_ = z(Rf, Pt.PROPERTYCHANGE, e.redrawText, e), this.element_ = Ht ? Cn() : document.createElement("div");
		let t = this.element_.style;
		t.position = "absolute", t.width = "100%", t.height = "100%", t.zIndex = "0", this.element_.className = Al + " ol-layers";
		let n = e.getViewport();
		n && n.insertBefore(this.element_, n.firstChild || null), this.children_ = [], this.renderedVisible_ = !0;
	}
	dispatchRenderEvent(e, t) {
		let n = this.getMap();
		if (n.hasListener(e)) {
			let r = new Xp(e, void 0, t);
			n.dispatchEvent(r);
		}
	}
	disposeInternal() {
		Kt(this.fontChangeListenerKey_), this.element_.remove(), super.disposeInternal();
	}
	renderFrame(e) {
		if (!e) {
			this.renderedVisible_ &&= (this.element_.style.display = "none", !1);
			return;
		}
		this.calculateMatrices2D(e), this.dispatchRenderEvent(ku.PRECOMPOSE, e);
		let t = e.layerStatesArray.sort((e, t) => e.zIndex - t.zIndex);
		t.some((e) => e.layer instanceof Jp && e.layer.getDeclutter()) && (e.declutter = {});
		let n = e.viewState;
		this.children_.length = 0;
		let r = this.getMap().getTargetElement(), i;
		fn(r) && (i = r.getContext("2d"), i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, r.width, r.height));
		let a = [], o = i ? r : null;
		for (let r = 0, i = t.length; r < i; ++r) {
			let i = t[r];
			e.layerIndex = r;
			let s = i.layer, c = s.getSourceState();
			if (!ju(i, n) || c != "ready" && c != "undefined") {
				s.unrender();
				continue;
			}
			let l = s.render(e, o);
			l && (l !== o && (this.children_.push(l), o = l), a.push(i));
		}
		if (this.declutter(e, a), mn(this.element_, this.children_), i) for (let e of this.children_) {
			let t = e.firstElementChild || e, n = e.style.backgroundColor;
			if (n && (!fn(t) || t.width > 0) && (i.fillStyle = n, i.fillRect(0, 0, i.canvas.width, i.canvas.height)), !fn(t) || t.width === 0) continue;
			i.save();
			let r = e.style.opacity || t.style.opacity;
			i.globalAlpha = r === "" ? 1 : Number(r);
			let a = t.style.transform;
			if (a) i.transform(...Ct(a));
			else {
				let e = parseFloat(t.style.width) / t.width, n = parseFloat(t.style.height) / t.height;
				i.transform(e, 0, 0, n, 0, 0);
			}
			i.drawImage(t, 0, 0), i.restore();
		}
		this.dispatchRenderEvent(ku.POSTCOMPOSE, e), this.renderedVisible_ ||= (this.element_.style.display = "", !0), this.scheduleExpireIconCache(e);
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
function em(e) {
	e instanceof Au ? e.setMapInternal(null) : e instanceof Ou && e.getLayers().forEach(em);
}
function tm(e, t) {
	if (e instanceof Au) e.setMapInternal(t);
	else if (e instanceof Ou) {
		let n = e.getLayers().getArray();
		for (let e = 0, r = n.length; e < r; ++e) tm(n[e], t);
	}
}
var nm = class extends St {
	constructor(e) {
		super(), e ||= {}, this.on, this.once, this.un;
		let t = rm(e);
		this.renderComplete_ = !1, this.loaded_ = !0, this.boundHandleBrowserEvent_ = this.handleBrowserEvent.bind(this), this.ctrlKey_ = !1, this.boundHandleCtrlKey_ = this.handleCtrlKey_.bind(this), this.maxTilesLoading_ = e.maxTilesLoading === void 0 ? 16 : e.maxTilesLoading, this.pixelRatio_ = e.pixelRatio === void 0 ? An : e.pixelRatio, this.postRenderTimeoutHandle_, this.animationDelayKey_, this.animationDelay_ = this.animationDelay_.bind(this), this.coordinateToPixelTransform_ = Ut(), this.pixelToCoordinateTransform_ = Ut(), this.frameIndex_ = 0, this.frameState_ = null, this.previousExtent_ = null, this.viewPropertyListenerKey_ = null, this.viewChangeListenerKey_ = null, this.layerGroupPropertyListenerKeys_ = null, this.viewport_, this.overlayContainer_, this.overlayContainerStopEvent_, Ht || (this.viewport_ = document.createElement("div"), this.viewport_.className = "ol-viewport" + ("ontouchstart" in window ? " ol-touch" : ""), this.viewport_.style.position = "relative", this.viewport_.style.overflow = "hidden", this.viewport_.style.width = "100%", this.viewport_.style.height = "100%", this.overlayContainer_ = document.createElement("div"), this.overlayContainer_.style.position = "absolute", this.overlayContainer_.style.zIndex = "0", this.overlayContainer_.style.width = "100%", this.overlayContainer_.style.height = "100%", this.overlayContainer_.style.pointerEvents = "none", this.overlayContainer_.className = "ol-overlaycontainer", this.viewport_.appendChild(this.overlayContainer_), this.overlayContainerStopEvent_ = document.createElement("div"), this.overlayContainerStopEvent_.style.position = "absolute", this.overlayContainerStopEvent_.style.zIndex = "0", this.overlayContainerStopEvent_.style.width = "100%", this.overlayContainerStopEvent_.style.height = "100%", this.overlayContainerStopEvent_.style.pointerEvents = "none", this.overlayContainerStopEvent_.className = "ol-overlaycontainer-stopevent", this.viewport_.appendChild(this.overlayContainerStopEvent_)), this.mapBrowserEventHandler_ = null, this.moveTolerance_ = e.moveTolerance, this.keyboardEventTarget_ = t.keyboardEventTarget, this.targetChangeHandlerKeys_ = null, this.targetElement_ = null, Ht || (this.resizeObserver_ = new ResizeObserver(() => this.updateSize())), this.controls = t.controls || (Ht ? new rc() : Vl()), this.interactions = t.interactions || (Ht ? new rc() : Cu({ onFocusOnly: !0 })), this.overlays_ = t.overlays, this.overlayIdIndex_ = {}, this.renderer_ = null, this.postRenderFunctions_ = [], this.tileQueue_ = new fc(this.getTilePriority.bind(this), this.handleTileChange_.bind(this)), this.addChangeListener(lc.LAYERGROUP, this.handleLayerGroupChanged_), this.addChangeListener(lc.VIEW, this.handleViewChanged_), this.addChangeListener(lc.SIZE, this.handleSizeChanged_), this.addChangeListener(lc.TARGET, this.handleTargetChanged_), this.setProperties(t.values);
		let n = this;
		e.view && !(e.view instanceof xl) && e.view.then(function(e) {
			n.setView(new xl(e));
		}), this.controls.addEventListener(ec.ADD, ((e) => {
			e.element.setMap(this);
		})), this.controls.addEventListener(ec.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.interactions.addEventListener(ec.ADD, ((e) => {
			e.element.setMap(this);
		})), this.interactions.addEventListener(ec.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.overlays_.addEventListener(ec.ADD, ((e) => {
			this.addOverlayInternal_(e.element);
		})), this.overlays_.addEventListener(ec.REMOVE, ((e) => {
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
		tm(e.layer, this);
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
		let i = n.hitTolerance === void 0 ? 0 : n.hitTolerance, a = n.layerFilter === void 0 ? zt : n.layerFilter, o = n.checkWrapped !== !1;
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
				n instanceof Ou ? t(n.getLayers()) : e.push(n);
			});
		}
		return t(this.getLayers()), e;
	}
	hasFeatureAtPixel(e, t) {
		if (!this.frameState_ || !this.renderer_) return !1;
		let n = this.getCoordinateFromPixelInternal(e);
		t = t === void 0 ? {} : t;
		let r = t.layerFilter === void 0 ? zt : t.layerFilter, i = t.hitTolerance === void 0 ? 0 : t.hitTolerance, a = t.checkWrapped !== !1;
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
		return this.get(lc.TARGET);
	}
	getTargetElement() {
		return this.targetElement_;
	}
	getCoordinateFromPixel(e, t) {
		let n = kt(this.getCoordinateFromPixelInternal(e), this.getView().getProjection());
		if (t?.wrapX && n) {
			let e = qt() || this.getView().getProjection();
			cn(n, e);
		}
		return n;
	}
	getCoordinateFromPixelInternal(e) {
		let t = this.frameState_;
		return t ? xt(t.pixelToCoordinateTransform, e.slice()) : null;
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
		return this.get(lc.LAYERGROUP);
	}
	setLayers(e) {
		let t = this.getLayerGroup();
		if (e instanceof rc) {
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
		this.renderComplete_ = (this.hasListener(cc.LOADSTART) || this.hasListener(cc.LOADEND) || this.hasListener(ku.RENDERCOMPLETE)) && !this.tileQueue_.getTilesLoading() && !this.tileQueue_.getCount() && !this.getLoadingOrNotReady();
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
		let n = this.getView().getProjection(), r = Et(e, n);
		return t?.wrapX && this.frameState_ && (r = Qt(r.slice(), n, this.frameState_.viewState.center[0])), this.getPixelFromCoordinateInternal(r);
	}
	getPixelFromCoordinateInternal(e) {
		let t = this.frameState_;
		return t ? xt(t.coordinateToPixelTransform, e.slice(0, 2)) : null;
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
		return this.get(lc.SIZE);
	}
	getView() {
		return this.get(lc.VIEW);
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
		return pc(this.frameState_, e, t, n, r);
	}
	handleBrowserEvent(e, t) {
		t ||= e.type;
		let n = new ac(t, this, e);
		this.handleMapBrowserEvent(n);
	}
	handleCtrlKey_(e) {
		let t = e;
		this.ctrlKey_ = t.key === "Control" ? t.type === B.KEYDOWN : t.ctrlKey;
	}
	handleMapBrowserEvent(e) {
		if (e.originalEvent.ctrlKey === !1 && (this.ctrlKey_ = !1), e.ctrlKey = this.ctrlKey_, !this.frameState_) return;
		let t = e.originalEvent, n = t.type;
		if (n === oc.POINTERDOWN || n === B.WHEEL || n === B.KEYDOWN) {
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
			if (i && (i[mc.ANIMATING] || i[mc.INTERACTING])) {
				let t = Date.now() - e.time > 8;
				n = t ? 0 : 8, r = t ? 0 : 2;
			}
			if (t.getTilesLoading() < n) {
				let e = t.getCount();
				t.reprioritize(), t.getCount() < e && this.updateRenderComplete_(), t.loadMoreTiles(n, r);
			}
		}
		e && this.renderer_ && !e.animate && (this.renderComplete_ ? (this.hasListener(ku.RENDERCOMPLETE) && this.renderer_.dispatchRenderEvent(ku.RENDERCOMPLETE, e), this.loaded_ === !1 && (this.loaded_ = !0, this.dispatchEvent(new ic(cc.LOADEND, this, e)))) : this.loaded_ === !0 && (this.loaded_ = !1, this.dispatchEvent(new ic(cc.LOADSTART, this, e))));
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
			for (let t = 0, n = e.length; t < n; ++t) Kt(e[t]);
			this.targetChangeHandlerKeys_ = null;
			let t = this.getOwnerDocument();
			t.removeEventListener(B.KEYDOWN, this.boundHandleCtrlKey_, !0), t.removeEventListener(B.KEYUP, this.boundHandleCtrlKey_, !0), this.ctrlKey_ = !1, this.viewport_.removeEventListener(B.CONTEXTMENU, this.boundHandleBrowserEvent_), this.viewport_.removeEventListener(B.WHEEL, this.boundHandleBrowserEvent_), this.mapBrowserEventHandler_.dispose(), this.mapBrowserEventHandler_ = null, this.viewport_.remove();
		}
		if (this.targetElement_ && !fn(this.targetElement_)) {
			this.resizeObserver_?.unobserve(this.targetElement_);
			let e = this.targetElement_.getRootNode();
			e instanceof ShadowRoot && this.resizeObserver_.unobserve(e.host), this.setSize(void 0);
		}
		let e = this.getTarget(), t = typeof e == "string" ? document.getElementById(e) : e;
		if (this.targetElement_ = t, !t) this.renderer_ &&= (clearTimeout(this.postRenderTimeoutHandle_), this.postRenderTimeoutHandle_ = void 0, this.postRenderFunctions_.length = 0, this.renderer_.dispose(), null), this.animationDelayKey_ &&= (cancelAnimationFrame(this.animationDelayKey_), void 0);
		else {
			if (fn(t) || t.appendChild(this.viewport_), this.renderer_ ||= new $p(this), !fn(t)) {
				this.mapBrowserEventHandler_ = new sc(this, this.moveTolerance_);
				for (let e in U) this.mapBrowserEventHandler_.addEventListener(U[e], this.handleMapBrowserEvent.bind(this));
				this.viewport_.addEventListener(B.CONTEXTMENU, this.boundHandleBrowserEvent_, !1), this.viewport_.addEventListener(B.WHEEL, this.boundHandleBrowserEvent_, $t ? { passive: !1 } : !1);
				let e = this.getOwnerDocument();
				e.addEventListener(B.KEYDOWN, this.boundHandleCtrlKey_, !0), e.addEventListener(B.KEYUP, this.boundHandleCtrlKey_, !0);
				let n;
				if (this.keyboardEventTarget_) n = this.keyboardEventTarget_;
				else {
					let e = t.getRootNode();
					n = e instanceof ShadowRoot ? e.host : t;
				}
				if (this.targetChangeHandlerKeys_ = [z(n, B.KEYDOWN, this.handleBrowserEvent, this), z(n, B.KEYPRESS, this.handleBrowserEvent, this)], !fn(t)) {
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
		this.viewPropertyListenerKey_ &&= (Kt(this.viewPropertyListenerKey_), null), this.viewChangeListenerKey_ &&= (Kt(this.viewChangeListenerKey_), null);
		let e = this.getView();
		e && (this.updateViewportSize_(this.getSize()), this.viewPropertyListenerKey_ = z(e, Pt.PROPERTYCHANGE, this.handleViewPropertyChanged_, this), this.viewChangeListenerKey_ = z(e, B.CHANGE, this.handleViewPropertyChanged_, this), e.resolveConstraints(0)), this.render();
	}
	handleLayerGroupChanged_() {
		this.layerGroupPropertyListenerKeys_ &&= (this.layerGroupPropertyListenerKeys_.forEach(Kt), null);
		let e = this.getLayerGroup();
		e && (this.handleLayerAdd_(new Eu("addlayer", e)), this.layerGroupPropertyListenerKeys_ = [
			z(e, Pt.PROPERTYCHANGE, this.render, this),
			z(e, B.CHANGE, this.render, this),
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
		em(e.layer);
	}
	removeOverlay(e) {
		return this.getOverlays().remove(e);
	}
	renderFrame_(e) {
		let t = this.getSize(), n = this.getView(), r = this.frameState_, i = null;
		if (t !== void 0 && xn(t) && n && n.isDef()) {
			let r = n.getHints(this.frameState_ ? this.frameState_.viewHints : void 0), a = n.getState();
			if (i = {
				animate: !1,
				coordinateToPixelTransform: this.coordinateToPixelTransform_,
				declutter: null,
				extent: Rn(a.center, a.resolution, a.rotation, t),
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
				mapId: Bn(this),
				renderTargets: {}
			}, a.nextCenter && a.nextResolution) {
				let e = isNaN(a.nextRotation) ? a.rotation : a.nextRotation;
				i.nextExtent = Rn(a.nextCenter, a.nextResolution, e, t);
			}
		}
		this.frameState_ = i, this.renderer_.renderFrame(i), i && (i.animate && this.render(), Array.prototype.push.apply(this.postRenderFunctions_, i.postRenderFunctions), r && (this.previousExtent_ && (zn(this.previousExtent_) || Jn(i.extent, this.previousExtent_)) || (this.dispatchEvent(new ic(cc.MOVESTART, this, r)), this.previousExtent_ = qn(this.previousExtent_))), this.previousExtent_ && !i.viewHints[mc.ANIMATING] && !i.viewHints[mc.INTERACTING] && !Jn(i.extent, this.previousExtent_) && (this.dispatchEvent(new ic(cc.MOVEEND, this, i)), Yn(i.extent, this.previousExtent_))), this.dispatchEvent(new ic(cc.POSTRENDER, this, i)), this.updateRenderComplete_(), this.postRenderTimeoutHandle_ ||= setTimeout(() => {
			this.postRenderTimeoutHandle_ = void 0, this.handlePostRender();
		}, 0);
	}
	setLayerGroup(e) {
		let t = this.getLayerGroup();
		t && this.handleLayerRemove_(new Eu("removelayer", t)), this.set(lc.LAYERGROUP, e);
	}
	setSize(e) {
		this.set(lc.SIZE, e);
	}
	setTarget(e) {
		this.set(lc.TARGET, e);
	}
	setView(e) {
		if (!e || e instanceof xl) {
			this.set(lc.VIEW, e);
			return;
		}
		this.set(lc.VIEW, new xl());
		let t = this;
		e.then(function(e) {
			t.setView(new xl(e));
		});
	}
	updateSize() {
		let e = this.getTargetElement(), t;
		if (e) {
			let n, r;
			if (fn(e)) {
				let t = e.getContext("2d").getTransform();
				n = e.width / t.a, r = e.height / t.d;
			} else {
				let t = getComputedStyle(e);
				n = e.offsetWidth - parseFloat(t.borderLeftWidth) - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight) - parseFloat(t.borderRightWidth), r = e.offsetHeight - parseFloat(t.borderTopWidth) - parseFloat(t.paddingTop) - parseFloat(t.paddingBottom) - parseFloat(t.borderBottomWidth);
			}
			!isNaN(n) && !isNaN(r) && (t = [Math.max(0, n), Math.max(0, r)], !xn(t) && (e.offsetWidth || e.offsetHeight || e.getClientRects().length) && Mt("No map visible because the map container's width or height are 0."));
		}
		let n = this.getSize();
		!t || n && Dt(t, n) || (this.updateViewportSize_(t), this.setSize(t));
	}
	updateViewportSize_(e) {
		let t = this.getView();
		t && t.setViewportSize(e);
	}
};
function rm(e) {
	let t = null;
	e.keyboardEventTarget !== void 0 && (t = typeof e.keyboardEventTarget == "string" ? document.getElementById(e.keyboardEventTarget) : e.keyboardEventTarget);
	let n = {}, r = e.layers && typeof e.layers.getLayers == "function" ? e.layers : new Ou({ layers: e.layers });
	n[lc.LAYERGROUP] = r, n[lc.TARGET] = e.target, n[lc.VIEW] = e.view instanceof xl ? e.view : new xl();
	let i;
	e.controls !== void 0 && (Array.isArray(e.controls) ? i = new rc(e.controls.slice()) : (an(typeof e.controls.getArray == "function", "Expected `controls` to be an array or an `ol/Collection.js`"), i = e.controls));
	let a;
	e.interactions !== void 0 && (Array.isArray(e.interactions) ? a = new rc(e.interactions.slice()) : (an(typeof e.interactions.getArray == "function", "Expected `interactions` to be an array or an `ol/Collection.js`"), a = e.interactions));
	let o;
	return e.overlays === void 0 ? o = new rc() : Array.isArray(e.overlays) ? o = new rc(e.overlays.slice()) : (an(typeof e.overlays.getArray == "function", "Expected `overlays` to be an array or an `ol/Collection.js`"), o = e.overlays), {
		controls: i,
		interactions: a,
		keyboardEventTarget: t,
		overlays: o,
		values: n
	};
}
// node_modules/ol/Overlay.js
var im = {
	ELEMENT: "element",
	MAP: "map",
	OFFSET: "offset",
	POSITION: "position",
	POSITIONING: "positioning"
}, am = class extends St {
	constructor(e) {
		super(), this.on, this.once, this.un, this.options = e, this.id = e.id, this.insertFirst = e.insertFirst === void 0 || e.insertFirst, this.stopEvent = e.stopEvent === void 0 || e.stopEvent, this.element = document.createElement("div"), this.element.className = e.className === void 0 ? "ol-overlay-container " + kl : e.className, this.element.style.position = "absolute", this.element.style.pointerEvents = "auto", this.autoPan = e.autoPan === !0 ? {} : e.autoPan || void 0, this.rendered = {
			transform_: "",
			visible: !0
		}, this.mapPostrenderListenerKey = null, this.addChangeListener(im.ELEMENT, this.handleElementChanged), this.addChangeListener(im.MAP, this.handleMapChanged), this.addChangeListener(im.OFFSET, this.handleOffsetChanged), this.addChangeListener(im.POSITION, this.handlePositionChanged), this.addChangeListener(im.POSITIONING, this.handlePositioningChanged), e.element !== void 0 && this.setElement(e.element), this.setOffset(e.offset === void 0 ? [0, 0] : e.offset), this.setPositioning(e.positioning || "top-left"), e.position !== void 0 && this.setPosition(e.position);
	}
	getElement() {
		return this.get(im.ELEMENT);
	}
	getId() {
		return this.id;
	}
	getMap() {
		return this.get(im.MAP) || null;
	}
	getOffset() {
		return this.get(im.OFFSET);
	}
	getPosition() {
		return this.get(im.POSITION);
	}
	getPositioning() {
		return this.get(im.POSITIONING);
	}
	handleElementChanged() {
		vn(this.element);
		let e = this.getElement();
		e && this.element.appendChild(e);
	}
	handleMapChanged() {
		this.mapPostrenderListenerKey &&= (this.element?.remove(), Kt(this.mapPostrenderListenerKey), null);
		let e = this.getMap();
		if (e) {
			this.mapPostrenderListenerKey = z(e, cc.POSTRENDER, this.render, this), this.updatePixelPosition();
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
		this.set(im.ELEMENT, e);
	}
	setMap(e) {
		this.set(im.MAP, e);
	}
	setOffset(e) {
		this.set(im.OFFSET, e);
	}
	setPosition(e) {
		this.set(im.POSITION, e);
	}
	performAutoPan() {
		this.autoPan && this.panIntoView(this.autoPan);
	}
	panIntoView(e) {
		let t = this.getMap();
		if (!t || !t.getTargetElement() || !this.get(im.POSITION)) return;
		let n = t.getSize(), r = this.getElement();
		if (!n || !r) return;
		let i = t.getTargetElement();
		if (!i) return;
		let a = this.getRect(i, n), o = this.getRect(r, [tn(r), Dn(r)]);
		e ||= {};
		let s = e.margin === void 0 ? 20 : e.margin;
		if (!Qn(a, o)) {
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
		this.set(im.POSITIONING, e);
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
}, om = new Nt({
	code: "trpg-scene",
	units: "pixels"
}), sm = (e) => [e.x, -e.y], cm = (e) => ({
	x: e[0],
	y: -e[1]
}), lm = (e) => [
	e.minX,
	-e.maxY,
	e.maxX,
	-e.minY
], um = 250, dm = (e) => new xl({
	projection: om,
	center: e.center ?? [0, 0],
	resolution: e.resolution ?? 1,
	enableRotation: !1,
	constrainResolution: !1,
	smoothResolutionConstraint: !1,
	minResolution: 2 ** -(e.max ?? 20),
	maxResolution: 2 ** -(e.min ?? -20),
	...e.within ? {
		extent: lm(e.within),
		constrainOnlyCenter: !0,
		smoothExtentConstraint: !0
	} : {}
});
function fm(e, t) {
	e.tabIndex = 0;
	let n = new nm({
		target: e,
		keyboardEventTarget: e,
		controls: [],
		view: dm({}),
		moveTolerance: 3,
		interactions: Cu({
			altShiftDragRotate: !1,
			pinchRotate: !1,
			doubleClickZoom: !1,
			mouseWheelZoom: !1,
			shiftDragZoom: !1,
			dragPan: !1,
			keyboard: !1
		})
	}), r = new su({ kinetic: new $s(-.005, .05, 100) });
	n.addInteraction(r), n.addInteraction(new hu({ condition: (e) => t() && $l(e) && !Dm() })), n.addInteraction(new gu({ condition: (e) => t() && !e.originalEvent.ctrlKey && !e.originalEvent.metaKey }));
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
	}, p = () => -Math.log2(d().getResolution() ?? 1), m = () => cm(d().getCenter() ?? [0, 0]), h = () => {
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
	}, ee = "", b = "";
	n.on("postrender", () => {
		let e = d().getCenter(), t = n.getSize(), r = `${e}|${d().getResolution()}|${t}`;
		if (r !== ee) {
			ee = r;
			for (let e of i) e();
		}
		if (r !== b && !d().getAnimating() && !d().getInteracting()) {
			b = r;
			for (let e of a) e();
		}
	});
	function x(e, t = !0) {
		let n = d(), r = {
			...e.center ? { center: sm(e.center) } : {},
			...e.zoom === void 0 ? {} : { resolution: 2 ** -g(e.zoom) },
			...e.anchor ? { anchor: sm(e.anchor) } : {}
		};
		n.cancelAnimations(), t ? n.animate({
			...r,
			duration: um
		}) : (r.resolution && e.anchor ? n.adjustResolution(r.resolution / n.getResolution(), sm(e.anchor)) : r.resolution && n.setResolution(r.resolution), r.center && n.setCenter(r.center));
	}
	let S = (e, t) => {
		let { w: n, h: r } = f();
		return Math.log2(Math.min(Math.max(1, n - t * 2) / Math.max(1e-9, e.maxX - e.minX), Math.max(1, r - t * 2) / Math.max(1e-9, e.maxY - e.minY)));
	}, C = (e, t, n = !0) => x({
		center: {
			x: (e.minX + e.maxX) / 2,
			y: (e.minY + e.maxY) / 2
		},
		zoom: S(e, t)
	}, n);
	function w(e, t) {
		l = e, u = t, o = t.min, s = Math.max(t.max, c);
		let r = e.maxX - e.minX, i = e.maxY - e.minY;
		n.setView(dm({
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
	function T(e) {
		e !== c && (c = e, l && s !== Math.max(u.max, c) && w(l, u));
	}
	let E = /* @__PURE__ */ new Set(), te = /* @__PURE__ */ new Set(), D = null;
	n.on("click", (e) => {
		let t = e, [n, r] = t.pixel, i = Date.now(), a = t.originalEvent.pointerType === "touch" ? 20 : 6, o = !!D && i - D.t < 450 && Math.hypot(D.x - n, D.y - r) < a;
		D = o ? null : {
			x: n,
			y: r,
			t: i
		};
		for (let e of E) if (e(t, o) === !0) return;
		if (o) for (let e of te) e(t);
	});
	let O = 0, k = null, ne = 0, A, re = /* @__PURE__ */ new Set(), ie = (e) => {
		e.preventDefault();
		for (let e of re) e();
		O += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1), k = y(e), A ? clearTimeout(A) : d().beginInteraction(), A = setTimeout(() => {
			A = void 0, d().getInteracting() && d().endInteraction(0);
		}, 120), ne ||= requestAnimationFrame(() => {
			ne = 0;
			let e = p() - O * .0015 / Math.LN2;
			O = 0, k && x({
				zoom: e,
				anchor: v(k)
			}, !1);
		});
	};
	e.addEventListener("wheel", ie, { passive: !1 });
	let ae = (e) => (t) => (e.add(t), () => {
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
		moveTo: x,
		fit: C,
		zoomFor: S,
		limit: w,
		reach: T,
		minZoom: () => o,
		maxZoom: () => s,
		onMove: ae(i),
		onRest: ae(a),
		onWheel: ae(re),
		onClick: ae(E),
		onDouble: ae(te),
		pointOf: (e) => cm(e.coordinate),
		panning: (e) => {
			r.setActive(e);
		},
		destroy: () => {
			cancelAnimationFrame(ne), clearTimeout(A), E.clear(), te.clear(), e.removeEventListener("wheel", ie), i.clear(), a.clear(), n.setTarget(void 0), n.dispose();
		}
	};
}
function pm(e, t, n) {
	let r = e;
	return e instanceof HTMLCanvasElement && (r = document.createElement("div"), r.className = "mn-paint", r.style.cssText = "inset:0;pointer-events:none", e.style.position = "absolute", r.append(e)), r.style.position = "absolute", new Au({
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
function mm(e, t, n) {
	let r = document.createElement("canvas"), i = r.getContext("2d");
	return r.className = e, r.style.cssText = "left:0;top:0;pointer-events:none", pm(r, t, (e) => {
		let t = window.devicePixelRatio || 1, a = Math.round(e.w * t), o = Math.round(e.h * t);
		(r.width !== a || r.height !== o) && (r.width = a, r.height = o), r.style.width = `${e.w}px`, r.style.height = `${e.h}px`, i.save();
		try {
			i.setTransform(t, 0, 0, t, 0, 0), i.clearRect(0, 0, e.w, e.h), n(i, e);
		} finally {
			i.restore();
		}
	});
}
var hm = {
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
function gm(e, t, n, r) {
	let i = new am({
		element: t,
		position: sm(n),
		offset: r,
		stopEvent: !0
	});
	return e.map.addOverlay(i), {
		move: (e) => i.setPosition(sm(e)),
		remove: () => {
			e.map.removeOverlay(i);
		}
	};
}
function _m(e, t, n) {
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
var vm = je(null), ym = je(null);
function bm(e, t, n) {
	if (e.button > 0) return;
	let r = ym.value, i = s(), a = Ge(), o = Yv(), c = {
		x: e.clientX,
		y: e.clientY
	}, l = !1, u = null, d = null, p = (e) => {
		if (!r) return !1;
		let t = r.host.getBoundingClientRect();
		return e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom;
	}, m = () => {
		u?.remove(), u = null, d = null;
	};
	function h(e) {
		let n = i.current;
		if (!r || !n || !p(e)) {
			m();
			return;
		}
		let s = r.fromScreen(r.rel(e)), c = {
			width: t.size,
			height: t.size
		}, l = Ve({
			x: 0,
			y: 0,
			...c
		}, f(n)), h = a.placeAt(n._id, s, c, o.snapFor(e.altKey)), g = me(n), _ = {
			x: h.x - g.x,
			y: h.y - g.y
		}, v = 2 ** r.zoom();
		u || (d = document.createElement("div"), d.className = "mn-tok-ghost", d.dataset.testid = "map-token-ghost", d.textContent = [...t.label][0] ?? "", u = gm(r, d, _, [0, 0]), (d.parentElement ?? d).style.pointerEvents = "none"), d.style.width = `${l.width * v}px`, d.style.height = `${l.height * v}px`, u.move(_);
	}
	let g = (t) => {
		t.pointerId === e.pointerId && (!l && (e.pointerType === "touch" || Math.hypot(t.clientX - c.x, t.clientY - c.y) < 6) || (l = !0, t.preventDefault(), h(t)));
	}, _ = (i) => {
		if (!(i && i.pointerId !== e.pointerId)) {
			if (window.removeEventListener("pointermove", g), window.removeEventListener("pointerup", _), window.removeEventListener("pointercancel", _), window.removeEventListener("keydown", v, !0), m(), l) {
				let e = (e) => {
					e.stopPropagation(), e.preventDefault();
				};
				window.addEventListener("click", e, {
					capture: !0,
					once: !0
				}), setTimeout(() => window.removeEventListener("click", e, !0), 0);
			}
			i && i.type === "pointerup" && (l ? r && p(i) && t.run(r.fromScreen(r.rel(i)), o.snapFor(i.altKey)) : Math.hypot(i.clientX - c.x, i.clientY - c.y) < 6 && n());
		}
	}, v = (e) => {
		e.key === "Escape" && (e.stopPropagation(), e.preventDefault(), _());
	};
	window.addEventListener("pointermove", g), window.addEventListener("pointerup", _), window.addEventListener("pointercancel", _), window.addEventListener("keydown", v, !0);
}
// src/ui/map-next/token/ruler.ts
var xm = je([]), Sm = je(!1), Cm = je(!1), wm = je(null);
function Tm(e, t) {
	let n = ps(e.units), r = n ? "尺" : e.units, i = [];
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
function Em(e, t, n) {
	let r = !1, i = (r) => {
		r.code === "Space" ? (r.preventDefault(), r.stopPropagation(), r.repeat || e()) : r.key === "Backspace" ? (r.preventDefault(), r.stopPropagation(), t()) : !n || r.code !== "KeyE" && r.code !== "KeyQ" || r.ctrlKey || r.metaKey || (r.preventDefault(), r.stopPropagation(), n(r.code === "KeyE" ? 1 : -1, r.shiftKey));
	}, a = (t) => {
		let n = !!(t.buttons & 2);
		n && !r && e(), r = n;
	}, o = (e) => {
		e.preventDefault(), e.stopPropagation();
	};
	return window.addEventListener("keydown", i, !0), window.addEventListener("pointermove", a, !0), window.addEventListener("contextmenu", o, !0), Sm.value = !0, () => {
		window.removeEventListener("keydown", i, !0), window.removeEventListener("pointermove", a, !0), setTimeout(() => {
			window.removeEventListener("contextmenu", o, !0), Sm.value = !1;
		}, 50);
	};
}
// src/ui/map-next/token/keyboard-walk.ts
function Dm() {
	let e = s(), t = Ge();
	if (e.readOnly || !e.current || e.local?.ui.tool || vm.value || wm.value) return null;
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
	return e.selected?.kind === "party" && Qs().style === "tactical" ? {
		kind: "party",
		who: e.focused.who
	} : null;
}
var Om = {
	KeyW: [0, -1],
	ArrowUp: [0, -1],
	KeyS: [0, 1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	ArrowLeft: [-1, 0],
	KeyD: [1, 0],
	ArrowRight: [1, 0]
};
function km(e, t, [n, r]) {
	let i = e ? re(e) : 50;
	if (!e || !a(e)) return {
		x: t.x + n * i,
		y: t.y + r * i
	};
	let o = e.type === 2 || e.type === 3, s = Be(e, t), c = i * Math.sqrt(3) / 2;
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
function Am(e) {
	let t = ym.value;
	if (!t) return;
	let n = t.toScreen(e), { w: r, h: i } = t.size();
	(n.x < r * .15 || n.x > r * .85 || n.y < i * .15 || n.y > i * .85) && s().focusOn(e);
}
var jm;
async function Mm(e, t) {
	let n = s(), r = Qs(), i = Ge();
	if (!await r.rise(e, t)) return;
	let a = i.spot(n.current._id, e[0])?.token;
	if (!a) return;
	let o = i.centreOf(n.current._id, a), c = r.aboveOf(a), l = n.gridOn?.units === "ft" || !n.gridOn ? "尺" : n.gridOn.units, u = c ? `${c > 0 ? "升到" : "降到"} ${Math.abs(c)} ${l}` : "回到地面";
	xm.value = [{
		path: [o],
		want: o,
		band: null,
		blocked: !1,
		label: u
	}], clearTimeout(jm), jm = setTimeout(() => {
		xm.value = [];
	}, 1400);
}
var Nm = Promise.resolve(), Pm = 0;
function Fm(e) {
	if ((e.code === "KeyE" || e.code === "KeyQ") && !e.ctrlKey && !e.metaKey && !e.altKey) {
		let t = Dm();
		if (t?.kind !== "tokens") return !1;
		let n = (e.shiftKey ? 1 : Qs().heightStep) * (e.code === "KeyE" ? 1 : -1);
		return Nm = Nm.then(() => Mm(t.ids, n)), !0;
	}
	let t = Om[e.code];
	if (!t || e.ctrlKey || e.metaKey || !Dm()) return !1;
	if (Pm > 1) return !0;
	Pm++;
	let n = e.altKey;
	return Nm = Nm.then(async () => {
		let e = s(), r = Qs(), i = Ge(), a = Dm(), o = e.gridOn;
		if (!a) return;
		let c = {
			tactical: r.style === "tactical" && !n,
			snap: !!o
		};
		if (a.kind === "party") {
			let e = i.stateOfTeam(a.who).marker?.point;
			if (e) {
				await r.moveTeam(a.who, [km(o, e, t)], c);
				let n = i.stateOfTeam(a.who).marker?.point;
				n && Am(n);
			}
			return;
		}
		let l = a.ids.flatMap((n) => {
			let r = i.spot(e.current._id, n)?.token;
			return r ? [{
				id: n,
				points: [km(o, i.centreOf(e.current._id, r), t)]
			}] : [];
		}), u = await r.moveTokens(l, c);
		u?.actors[0] && Am(u.actors[0].to.at);
	}).finally(() => {
		Pm--;
	}), !0;
}
// src/ui/map-next/LossList.vue?vue&type=script&setup=true&lang.ts
var Im = {
	class: "mn-loss",
	"data-testid": "loss-list"
}, Lm = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, Rm = {
	key: 1,
	class: "trpg-field__hint",
	role: "status"
}, zm = {
	key: 3,
	class: "trpg-field__hint mn-loss__names",
	"data-testid": "loss-note-names"
}, Bm = /* @__PURE__ */ Oe({
	__name: "LossList",
	props: /*@__PURE__*/ O({
		what: {},
		loss: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ O(["ready"], ["update:modelValue"]),
	setup(n, { emit: r }) {
		let i = n, a = L(n, "modelValue"), o = r, c = s(), l = I(null), d = M(() => i.loss ?? l.value), f = I(""), p = 0;
		dt(() => JSON.stringify(i.what), async () => {
			let e = ++p;
			if (l.value = null, f.value = "", i.loss) o("ready", !0);
			else {
				o("ready", !1);
				try {
					let t = await c.deletionLoss(i.what);
					e === p && (l.value = t, o("ready", !0));
				} catch (t) {
					e === p && (f.value = t instanceof Error ? t.message : String(t), o("ready", !0));
				}
			}
		}, { immediate: !0 });
		let m = M(() => "table" in i.what), h = M(() => !("refs" in i.what) && !m.value), g = M(() => d.value?.notes.filter((e) => !e.elsewhere) ?? []), _ = (e) => e.map((e) => `《${e.name || "没有名字的笔记"}》`).join(""), v = (e) => e.toLocaleString("en-US"), y = M(() => {
			let e = d.value;
			if (!e) return [];
			let t = [];
			return h.value && e.places && !("file" in i.what && i.what.all) && t.push(`图上的 ${v(e.places)} 个地点一起删掉。`), h.value && e.tables.length && t.push(`跟这张图一起导入的表一起删掉：${e.tables.map((e) => e.name).join("、")}。`), m.value && e.tables.length > 1 && t.push(`这几张表在同一份文件里，一起删掉：${e.tables.map((e) => e.name).join("、")}。`), e.extras && t.push("包内其余资料（角色、物品等原样存着的记录）一起删掉。"), e.rels && t.push(`${v(e.rels)} 条关联自动断开。`), e.tableNotes.length && t.push(m.value ? `有 ${e.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${_(e.tableNotes)}里放着这些表，只去掉那一块，字不动。`), t;
		});
		return (n, r) => (Xe(), e("div", Im, [
			f.value ? (Xe(), e("p", Lm, [Ke(R, {
				name: "warning",
				size: 14
			}), De("数不出会影响什么：" + qe(f.value), 1)])) : d.value ? j("", !0) : (Xe(), e("p", Rm, "正在数会影响什么…")),
			(Xe(!0), e(mt, null, t(y.value, (t) => (Xe(), e("p", {
				key: t,
				class: "mn-remove__keep"
			}, qe(t), 1))), 128)),
			g.value.length ? (Xe(), F(rt, {
				key: 2,
				modelValue: a.value,
				"onUpdate:modelValue": r[0] ||= (e) => a.value = e,
				class: "mn-form__check",
				"data-testid": "loss-notes"
			}, {
				default: u(() => [De("上面的 " + qe(g.value.length) + " 篇笔记也删掉", 1)]),
				_: 1
			}, 8, ["modelValue"])) : j("", !0),
			g.value.length && h.value ? (Xe(), e("p", zm, "挂在要删的东西上的：" + qe(_(g.value)), 1)) : j("", !0)
		]));
	}
}), Vm = {
	key: 0,
	class: "trpg-field__err mn-form__fail",
	role: "alert",
	"data-testid": "confirm-failure"
}, Hm = {
	key: 1,
	"data-testid": "loss-also"
}, Um = { class: "mn-form__actions" }, Wm = ["disabled"], Gm = /* @__PURE__ */ Oe({
	__name: "LossConfirm",
	props: {
		what: {},
		yes: {},
		run: { type: Function },
		also: {}
	},
	setup(t) {
		let n = t, r = ve(), i = I(""), a = I(!1), o = I(!1), s = I(!1);
		async function c() {
			if (!a.value && o.value) {
				a.value = !0, i.value = "";
				try {
					await n.run(s.value), r.done();
				} catch (e) {
					i.value = e instanceof Error ? e.message : String(e);
				} finally {
					a.value = !1;
				}
			}
		}
		return (n, l) => (Xe(), e("form", {
			class: "mn-form",
			"data-testid": "loss-confirm",
			novalidate: "",
			onSubmit: A(c, ["prevent"])
		}, [
			i.value ? (Xe(), e("p", Vm, [Ke(R, {
				name: "warning",
				size: 14
			}), De("没有成功：" + qe(i.value), 1)])) : j("", !0),
			t.also ? (Xe(), e("p", Hm, qe(t.also), 1)) : j("", !0),
			Ke(Bm, {
				modelValue: s.value,
				"onUpdate:modelValue": l[0] ||= (e) => s.value = e,
				what: t.what,
				onReady: l[1] ||= (e) => o.value = e
			}, null, 8, ["modelValue", "what"]),
			l[3] ||= be("p", { class: "trpg-field__hint" }, "删完可以撤销。", -1),
			be("div", Um, [be("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "submit",
				disabled: a.value || !o.value,
				"data-testid": "confirm-yes"
			}, qe(t.yes), 9, Wm), be("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				"data-testid": "confirm-no",
				onClick: l[2] ||= (e) => nt(r).done()
			}, "取消")])
		], 32));
	}
});
// src/ui/map-next/delete-asking.ts
async function Km(e, t, n) {
	return (await s().deletionLoss({ refs: e })).notes.some((e) => !e.elsewhere) ? (ve().open({
		key: "delete-asking",
		title: t,
		component: _(Gm),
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
var qm = [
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
	},
	{
		id: "walls",
		label: "墙门",
		icon: "wall",
		key: "W",
		desc: "画墙、抠门窗、改墙"
	}
], Jm = (e) => qm.find((t) => t.id === e), Ym = "general", Xm = qm.map((e) => e.id), Zm = [{
	id: Ym,
	name: "通用",
	tools: [...Xm],
	builtin: !0
}, {
	id: "all",
	name: "全部工具",
	tools: [...Xm],
	builtin: !0
}], Qm = [
	"通用",
	"全部工具",
	"跑团",
	"改图"
], $m = "每个工具集至少保留 1 个工具", eh = () => ({
	activeToolSetId: Ym,
	customToolSets: []
}), th = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function nh(e) {
	let t = eh();
	if (!th(e)) return t;
	let n = /* @__PURE__ */ new Set();
	if (Array.isArray(e.customToolSets)) for (let r of e.customToolSets) {
		if (!th(r) || typeof r.id != "string" || !r.id.startsWith("custom:") || typeof r.name != "string" || n.has(r.id)) continue;
		let e = r.name.trim();
		if (!e || e.length > 20 || Qm.includes(e) || t.customToolSets.some((t) => t.name === e)) continue;
		let i = Array.isArray(r.tools) ? r.tools.filter((e) => Xm.includes(e)) : [], a = i.filter((e, t) => i.indexOf(e) === t);
		a.length && (n.add(r.id), t.customToolSets.push({
			id: r.id,
			name: e,
			tools: a
		}));
	}
	return typeof e.activeToolSetId == "string" && [...Zm, ...t.customToolSets].some((t) => t.id === e.activeToolSetId) && (t.activeToolSetId = e.activeToolSetId), t;
}
var rh = (e) => [...Zm.map((e) => ({
	...e,
	tools: [...e.tools]
})), ...e.customToolSets], ih = (e, t) => rh(e).find((e) => e.id === t) ?? rh(e)[0];
function ah(e, t, n) {
	let r = t.trim();
	return r ? r.length > 20 ? "名称最多 20 个字" : Qm.includes(r) || e.customToolSets.some((e) => e.id !== n && e.name === r) ? "已有同名工具集，请换个名称" : "" : "工具集名称不能为空";
}
var oh = 0, sh = () => `custom:${Date.now().toString(36)}${(oh++).toString(36)}`;
function ch(e, t, n = [...Xm]) {
	let r = ah(e, t);
	if (r) throw Error(r);
	let i = {
		id: sh(),
		name: t.trim(),
		tools: n.length ? [...n] : [...Xm]
	};
	return {
		activeToolSetId: i.id,
		customToolSets: [...e.customToolSets, i]
	};
}
function lh(e, t, n) {
	let r = ah(e, n, t);
	if (r) throw Error(r);
	return {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			name: n.trim()
		} : e)
	};
}
function uh(e, t) {
	let n = ih(e, t), r = `${n.name} 副本`.slice(0, 20), i = r, a = 2;
	for (; ah(e, i);) i = `${r.slice(0, 20 - String(a).length - 1)} ${a++}`;
	return ch(e, i, n.tools);
}
function dh(e, t) {
	return {
		customToolSets: e.customToolSets.filter((e) => e.id !== t),
		activeToolSetId: e.activeToolSetId === t ? Ym : e.activeToolSetId
	};
}
function fh(e, t, n) {
	let r = e.customToolSets.find((e) => e.id === t);
	if (!r) return {
		prefs: e,
		error: ""
	};
	let i = r.tools.includes(n);
	if (i && r.tools.length <= 1) return {
		prefs: e,
		error: $m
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
function ph(e, t, n, r) {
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
var mh = "trpg-assistant:map-tools-v1", hh = "trpg-assistant:map-scene-local-v1", gh = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function _h(e) {
	try {
		return typeof localStorage > "u" ? null : JSON.parse(localStorage.getItem(e) ?? "null");
	} catch (e) {
		return console.warn("[trpg-assistant] 读取地图本机偏好失败", e), null;
	}
}
function vh(e, t) {
	try {
		typeof localStorage < "u" && localStorage.setItem(e, JSON.stringify(t));
	} catch (e) {
		console.warn("[trpg-assistant] 保存地图本机偏好失败", e);
	}
}
var yh = P(nh(_h(mh)));
function bh(e) {
	yh.activeToolSetId = e.activeToolSetId, yh.customToolSets = e.customToolSets;
}
dt(yh, () => vh(mh, {
	activeToolSetId: yh.activeToolSetId,
	customToolSets: yh.customToolSets
}), { deep: !0 });
function xh() {
	let e = _h(hh), t = {};
	if (gh(e) && gh(e.grid)) for (let [n, r] of Object.entries(e.grid)) typeof r == "boolean" && (t[n] = r);
	return t;
}
var Sh = P(xh());
dt(Sh, () => vh(hh, { grid: Sh }), { deep: !0 });
var Ch = (e, t) => {
	Sh[e] = t;
}, wh = (e) => {
	delete Sh[e];
}, Th = "trpg-assistant:map-light-v1", Eh = _h(Th), Dh = P({
	on: !(gh(Eh) && Eh.on === !1),
	baked: gh(Eh) && Eh.baked === !0,
	quality: gh(Eh) && (Eh.quality === "saver" || Eh.quality === "high") ? Eh.quality : "balanced"
});
dt(Dh, () => vh(Th, {
	on: Dh.on,
	baked: Dh.baked,
	quality: Dh.quality
}), { deep: !0 });
var Oh = P({
	unsupported: !1,
	failed: "",
	lowered: null,
	scene: ""
});
function kh(e) {
	Oh.scene !== e && Object.assign(Oh, {
		scene: e,
		failed: "",
		lowered: null
	});
}
var Ah = (e) => e?.baked ? "baked" : "on", jh = (e) => Oh.unsupported ? "这台设备画不出光影" : Oh.failed === e ? "这张图画不出光影" : "", Mh = "添加底图或数据后可用", Nh = "插件在另一个窗口里已打开，这个窗口只能查看", Ph = ["插件在另一个窗口里已打开，", "这个窗口只能查看，不能新建或修改。"], Fh = "添加底图或数据", Ih = "导入图片或地图文件，也可以粘贴在线地址", Lh = "尚未放置（暂无底图）", Rh = "尚未放置", zh = "当前地图还没有地点与数据", Bh = "放置队伍后可用", Vh = "添加地图", Hh = "新建空白图，或导入地图与资料", Uh = "当前战役还没有地图", Wh = "暂无地图", Gh = "暂无地图", Kh = "添加地图后查看", qh = "添加底图后可用", Jh = "当前格式暂不支持画布显示", Yh = "只读模式下无法画图（另一个窗口正在使用助手）", Xh = "只读模式下无法校准网格（另一个窗口正在使用助手）", Zh = "添加底图后可画图", Qh = "添加底图后可校准网格", $h = "当前地图未校准网格，无法开启吸附", eg = "已放弃未完成的绘制", tg = "已放弃未应用的网格调整", ng = (e, t) => t ? `已删除「${e}」· 它挂的笔记还在笔记目录里` : `已删除「${e}」`, rg = {
	cols: "整图列数",
	rows: "整图行数",
	size: "每格 px",
	shiftX: "偏移 X",
	shiftY: "偏移 Y",
	distance: "每格距离",
	units: "单位"
}, ig = "只读模式下无法放置队伍（另一个窗口正在使用助手）", ag = "只读模式下无法清除队伍位置（另一个窗口正在使用助手）", og = "只读模式下无法移动队伍（另一个窗口正在使用助手）", sg = "只读模式下无法修改（另一个窗口正在使用助手）", cg = "只读模式下无法删除（另一个窗口正在使用助手）", lg = "点击地图放置队伍（按住 Alt 自由落点）", ug = "点击地图放置队伍", dg = "这张地图还没有要素图层", fg = "放置队伍后显示附近", pg = "附近范围内暂无地点，可调大范围", mg = (e) => `已筛选 ${e} 个类别，范围内暂无结果`, hg = (e) => `附近没有「${e}」`, gg = (e) => `${e}使用中 · 队伍位置暂不显示`, _g = "按名称排列中，先切到手动顺序", vg = "这张图只有这一层：整张并进别的图用「并入其他地图作为一层…」，挪位置用「移到…」", yg = "只有一层的图才能并成别的图的一层，可以先把其他层拆出去", bg = [
	"#8A3529",
	"#3A5A78",
	"#3E6B48",
	"#A6752B",
	"#6B4C7A",
	"#5B4B3E"
], xg = .12, Sg = (e, t) => typeof e.color == "string" && e.color ? e.color : bg[t % bg.length];
function Cg(e) {
	return new Map(e.map((e, t) => [e.id, Sg(e.style, t)]));
}
function wg(e) {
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
function Tg(e, t = xg, n = 200) {
	let r = Math.max(e.maxX - e.minX, n * .2), i = Math.max(e.maxY - e.minY, n * .2), a = Math.max(r, n), o = Math.max(i, n), s = (e.minX + e.maxX) / 2, c = (e.minY + e.maxY) / 2;
	return {
		minX: s - a / 2 - a * t,
		maxX: s + a / 2 + a * t,
		minY: c - o / 2 - o * t,
		maxY: c + o / 2 + o * t
	};
}
function Eg(e) {
	return e.type === "Polygon" ? [e.coordinates] : e.type === "MultiPolygon" ? e.coordinates : [];
}
var Dg = {
	sm: 3.5,
	md: 5,
	lg: 7
}, Og = "#F8F5EE";
function kg(e) {
	return .6 + .4 * Math.min(1, Math.max(0, e) / .6);
}
var Ag = {
	sm: 2,
	md: 3.5,
	lg: 5.5
}, jg = {
	pointSize: "sm",
	strokeWidth: "sm",
	fillOpacity: .15,
	strokeStyle: "solid",
	borderStyle: "solid"
};
function Mg(e, t, n) {
	return {
		radius: Dg[t?.pointSize ?? jg.pointSize],
		color: Og,
		weight: 1.5,
		fillColor: t?.color ?? e,
		fillOpacity: 1,
		opacity: Math.max(.3, n)
	};
}
var Ng = {
	weight: 1,
	opacity: .6,
	fill: .01
};
function Pg(e, t, n, r = !1) {
	return r && !t?.strokeWidth ? {
		color: t?.color ?? e,
		weight: Ng.weight,
		opacity: Math.min(Ng.opacity, Math.max(.3, n)),
		...t?.strokeStyle === "dashed" ? { dashArray: "8 6" } : {}
	} : {
		color: t?.color ?? e,
		weight: Ag[t?.strokeWidth ?? jg.strokeWidth],
		opacity: Math.min(.85, Math.max(.3, n)),
		...(t?.strokeStyle ?? jg.strokeStyle) === "dashed" ? { dashArray: "8 6" } : {}
	};
}
function Fg(e, t, n = !1) {
	let r = t?.color ?? e, i = t?.borderStyle ?? jg.borderStyle, a = n && t?.fillOpacity === void 0;
	return {
		color: r,
		weight: a ? Ng.weight : 1.5,
		opacity: a ? Ng.opacity : .72,
		fillColor: r,
		fillOpacity: a ? Ng.fill : t?.fillOpacity ?? jg.fillOpacity,
		...i === "dashed" ? { dashArray: "8 6" } : {},
		...i === "none" ? { stroke: !1 } : {}
	};
}
// src/ui/map-next/tool-draw.ts
var Ig = [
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
], Lg = [
	{
		mode: "select",
		label: "选择",
		icon: "cursor"
	},
	...Ig.map((e) => ({
		mode: e.kind,
		label: e.label,
		icon: e.icon
	})),
	{
		mode: "tile",
		label: "图块",
		icon: "image"
	}
], Rg = {
	point: 1,
	line: 2,
	area: 3
}, zg = {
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
}, Bg = {
	point: "place",
	line: "custom",
	area: "custom"
}, Vg = (e, t) => zg[e].find((e) => e.name === t)?.layer ?? Bg[e];
function Hg(e) {
	let t = e.trim();
	return t && [...t].length <= 16 ? t : null;
}
var Ug = (e) => e ? e.type === "Point" || e.type === "MultiPoint" ? "point" : e.type === "LineString" || e.type === "MultiLineString" ? "line" : e.type === "Polygon" || e.type === "MultiPolygon" ? "area" : null : null;
function Wg(e, t) {
	let n = new Set(zg[e].map((e) => e.name)), r = [];
	for (let i of t) i.kind === e && i.category && !n.has(i.category) && !r.includes(i.category) && r.push(i.category);
	return r;
}
var Gg = {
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
}, Kg = (e) => Gg[e].map((e) => bg[e]), qg = (e) => e === "point" ? {
	color: Kg("point")[0],
	pointSize: "md"
} : e === "line" ? {
	color: Kg("line")[0],
	strokeWidth: "md",
	strokeStyle: "solid"
} : {
	color: Kg("area")[0],
	fillOpacity: .3,
	borderStyle: "solid"
}, Jg = (e) => `新${e}`;
function Yg(e, t) {
	let n = 0;
	for (let r of t) {
		let t = r.startsWith(`${e} `) && /^\d+$/.test(r.slice(e.length + 1)) ? Number(r.slice(e.length + 1)) : 0;
		t > n && (n = t);
	}
	return `${e} ${n + 1}`;
}
var Xg = (e, t) => t >= Rg[e];
function Zg(e, t) {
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
function Qg(e, t, n, r) {
	if (!n || r || !e || e.type === 0) return {
		pt: t,
		snapped: !1
	};
	let i = Ze(e, t, "vertex"), a = Re(e, Be(e, t));
	return {
		pt: Math.hypot(i.x - t.x, i.y - t.y) <= Math.hypot(a.x - t.x, a.y - t.y) ? i : a,
		snapped: !0
	};
}
var $g = (e, t) => e <= (t ? 18 : 12);
// src/core/map/grid-detect/client.ts
function e_(e, t, n, r = (e) => new Worker(e, { type: "module" })) {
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
var t_ = {
	x: 1,
	y: 1
};
function n_(e, t, n) {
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
function r_(e, t, n) {
	let { cos: r, sin: i, corner: a } = n_(t.width, t.height, n), o = (e.x - (n.offset?.x ?? 0)) / n.x + a.x - t.width / 2, s = (e.y - (n.offset?.y ?? 0)) / n.y + a.y - t.height / 2;
	return {
		x: t.width / 2 + r * o - i * s,
		y: t.height / 2 + i * o + r * s
	};
}
var i_ = (e) => !!e && (e.gridType === "hex-horizontal" || e.gridType === "hex-vertical") && (e.confidence ?? 0) >= .3 && e.cellSize > 0;
function a_(e, t, n, r) {
	let i = e.gridType === "hex-vertical" ? r === 3 ? 3 : 2 : r === 5 ? 5 : 4, a = e.mapStretch ?? t_, o = i === 2 || i === 4 ? {
		i: 1,
		j: 1
	} : {
		i: 0,
		j: 0
	}, s = y({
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
	}, o), c = r_({
		x: e.offsetX - s.x,
		y: e.offsetY - s.y
	}, t, a), l = n.width / t.width, u = n.height / t.height;
	return ht(_e({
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
function o_(e, t, n, r, i = document.createElement("canvas")) {
	let a = Math.min(1, r / Math.max(t, n)), o = Math.max(1, Math.round(t * a)), s = Math.max(1, Math.round(n * a));
	i.width = o, i.height = s;
	let c = s_(i);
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
function s_(e) {
	return typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas, e.getContext("2d", { willReadFrequently: !0 });
}
// src/ui/map-next/grid-picture.ts
var c_ = 2048;
async function l_(e) {
	let t = new Image();
	t.crossOrigin = "anonymous", t.src = e;
	try {
		await t.decode();
		let e = t.naturalWidth, n = t.naturalHeight;
		if (e < 64 || n < 64) return null;
		let r = o_(t, e, n, c_);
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
var u_ = 2e3, d_ = [
	"尺",
	"米",
	"里",
	"公里",
	"格"
], f_ = {
	size: "请输入 10 到 2000 之间的整数",
	cells: "请输入 1 到 500 之间的数字",
	shift: "偏移量需为整数（单位：像素）",
	distance: "每格距离必须大于 0",
	units: "请填写距离单位（最多 6 字）"
}, p_ = [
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
], m_ = (e) => p_.find((t) => t.id === e) ?? p_[0], h_ = (e) => p_[(p_.findIndex((t) => t.id === e) + 1) % p_.length].id, g_ = (e, t) => (e % t + t) % t, __ = (e) => e === 0 ? 0 : e, v_ = (e) => Math.round(e * 10) / 10, y_ = (e) => Math.min(u_, Math.max(10, Math.round(e)));
function b_(e, t) {
	let n = Math.min(t.w, t.h);
	return n >= 4 * e ? 4 : n >= 2 * e ? 2 : 1;
}
var x_ = (e) => ({
	x: __(Math.round(g_(e.ax, e.size) + (e.ox ?? 0))),
	y: __(Math.round(g_(e.ay, e.size) + (e.oy ?? 0)))
}), S_ = (e) => {
	let t = x_(e);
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
function C_(e) {
	let t = x(S_(e));
	return {
		x: e.ax - g_(e.ax, e.size) + t.x,
		y: e.ay - g_(e.ay, e.size) + t.y
	};
}
var w_ = (e) => {
	let t = x_(e);
	return {
		type: 1,
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		distance: e.distance,
		units: e.units.trim()
	};
};
function T_(e, t) {
	let n = Math.min(e.w, e.h), r = !!t && t.calibrated && t.type === 1, i = !!t && t.size >= 24 && t.size <= Math.max(24, n / 4), a = y_(r || i ? t.size : Math.min(120, Math.max(32, Math.round(n / 16)))), o = t ? x(t) : {
		x: 0,
		y: 0
	}, s = r ? {
		x: g_(o.x, a),
		y: g_(o.y, a)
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
function E_(e, t) {
	let n = C_(e), r = b_(e.size, t);
	return {
		x0: n.x,
		y0: n.y,
		x1: n.x + r * e.size,
		y1: n.y + r * e.size
	};
}
var D_ = {
	top: 76,
	left: 44,
	bottom: 28,
	right: 44
}, O_ = (e, t) => v_(t.w / e.size), k_ = (e, t) => v_(t.h / e.size), A_ = (e, t) => {
	let n = x_(e);
	return {
		cols: O_(e, t).toFixed(1),
		rows: k_(e, t).toFixed(1),
		size: String(e.size),
		shiftX: String(n.x),
		shiftY: String(n.y),
		distance: String(e.distance),
		units: e.units
	};
};
function j_(e) {
	let t = {}, n = Number(e.size);
	(!e.size.trim() || !Number.isInteger(n) || n < 10 || n > 2e3) && (t.size = f_.size);
	for (let n of ["cols", "rows"]) {
		let r = Number(e[n]);
		(!e[n].trim() || !Number.isFinite(r) || r < 1 || r > 500 || Math.abs(r * 10 - Math.round(r * 10)) > 1e-6) && (t[n] = f_.cells);
	}
	for (let n of ["shiftX", "shiftY"]) /^-?\d+$/.test(e[n].trim()) || (t[n] = f_.shift);
	let r = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(r) || r <= 0 || Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) && (t.distance = f_.distance);
	let i = e.units.trim();
	return (!i || i.length > 6) && (t.units = f_.units), t;
}
function M_(e, t, n, r) {
	let i = Number(n);
	if (t === "size") return {
		...e,
		size: y_(i)
	};
	if (t === "cols") return {
		...e,
		size: y_(r.w / i),
		ax: 0,
		ay: 0
	};
	if (t === "rows") return {
		...e,
		size: y_(r.h / i),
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
var N_ = (e, t) => ({
	...e,
	size: y_(t.size),
	ax: 0,
	ay: 0
}), P_ = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n
});
function F_(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	return {
		...e,
		size: y_(i / Math.max(1, r))
	};
}
function I_(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	if (!(i >= e.size)) return e;
	let a = t === "x" ? r.x - n.x : r.y - n.y;
	return {
		...e,
		size: y_(e.size * (i + a) / i)
	};
}
function L_(e, t, n) {
	let r = n ? 5 : 1;
	return t === "ArrowLeft" ? P_(e, -r, 0) : t === "ArrowRight" ? P_(e, r, 0) : t === "ArrowUp" ? P_(e, 0, -r) : t === "ArrowDown" ? P_(e, 0, r) : t === "+" || t === "=" ? {
		...e,
		size: y_(e.size + 1)
	} : t === "-" || t === "_" ? {
		...e,
		size: y_(e.size - 1)
	} : null;
}
var R_ = (e, t) => {
	let n = x_(e), r = x_(t);
	return e.size === t.size && n.x === r.x && n.y === r.y && e.distance === t.distance && e.units === t.units;
}, z_ = 2e3, B_ = 1.5, V_ = (e) => Math.round(e * 100) / 100, H_ = (e) => Math.min(z_, Math.max(10, e)), U_ = (e) => e === 2 || e === 3;
function W_(e) {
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
function G_(e, t, n) {
	let r = W_({
		exact: e,
		ox: 0,
		oy: 0
	}), a = y(r, {
		i: t,
		j: n
	}), { w: o, h: s } = i(r);
	return U_(e.type) ? {
		x: a.x,
		y: a.y + s / 4
	} : {
		x: a.x + o / 4,
		y: a.y
	};
}
var K_ = (e, t) => {
	let n = N(e, t);
	return {
		x: n.x + e.x,
		y: n.y + e.y
	};
};
function q_(e) {
	let t = W_({
		exact: e,
		ox: 0,
		oy: 0
	}), n = Be(t, {
		x: 0,
		y: 0
	}), r = null, i = Infinity;
	for (let t = n.i - 1; t <= n.i + 3; t++) for (let a = n.j - 1; a <= n.j + 3; a++) {
		let n = K_(e, G_(e, t, a));
		if (n.x < -.5 || n.y < -.5) continue;
		let o = n.x + n.y;
		o < i && (i = o, r = n);
	}
	return r ?? K_(e, G_(e, 0, 0));
}
function J_(e, t) {
	let n = W_(e), r = Be(n, t), i = null, a = Infinity;
	for (let n = r.i - 2; n <= r.i + 2; n++) for (let o = r.j - 2; o <= r.j + 2; o++) {
		let r = K_(e.exact, G_(e.exact, n, o));
		if (r.x < -.5 || r.y < -.5) continue;
		let s = Math.hypot(r.x - t.x, r.y - t.y);
		s < a && (a = s, i = r);
	}
	return i ?? q_(e.exact);
}
function Y_(e, t) {
	let n = {
		...e,
		x: 0,
		y: 0
	}, r = N(n, G_(n, 1, 1));
	return {
		...e,
		x: t.x - r.x,
		y: t.y - r.y
	};
}
function X_(e) {
	let t = e.baseX ?? 0, n = e.baseY ?? 0, r = e.exact ?? {
		type: e.type,
		size: re(e),
		x: e.shiftX - t,
		y: e.shiftY - n,
		stretchX: 1,
		stretchY: 1,
		rotation: 0
	}, i = q_(r);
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
function Z_(e, t) {
	return {
		exact: Y_({
			type: e,
			size: H_(t.size),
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
var Q_ = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n,
	exact: {
		...e.exact,
		x: e.exact.x + t,
		y: e.exact.y + n
	}
});
function $_(e, t) {
	let n = V_(H_(t)), r = n / e.exact.size;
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
function ev(e) {
	let t = N(e, U_(e.type) ? {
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
function tv(e, t = 4) {
	let { w: n, h: r } = i(W_(e)), a = N(e.exact, U_(e.exact.type) ? {
		x: t * n,
		y: 0
	} : {
		x: 0,
		y: t * r
	});
	return {
		x: e.ax + a.x,
		y: e.ay + a.y
	};
}
function nv(e, t, n = 4) {
	let r = ev(e.exact), i = (t.x - e.ax) * r.x + (t.y - e.ay) * r.y, a = tv(e, n), o = Math.hypot(a.x - e.ax, a.y - e.ay);
	return i > 0 && o > 0 ? $_(e, e.exact.size * i / o) : e;
}
function rv(e, t, n, r) {
	let i = {
		x: t.x - e.ax,
		y: t.y - e.ay
	}, a = {
		x: n.x - e.ax,
		y: n.y - e.ay
	}, o = i.x * i.x + i.y * i.y;
	if (!(o > 0)) return e;
	if (r) return $_(e, e.exact.size * (a.x * i.x + a.y * i.y) / o);
	let s = {
		stretchX: 1,
		stretchY: 1,
		rotation: e.exact.rotation
	}, c = w(s, i), l = w(s, a), u = e.exact.size / 2, d = Math.abs(c.x) > u ? l.x / c.x : 1, f = Math.abs(c.y) > u ? l.y / c.y : 1, p = U_(e.exact.type);
	if (!(d > 0) || !(f > 0)) return e;
	let m = e.exact.size * (p ? d : f);
	if (m < 10 || m > 2e3) return e;
	let h = e.exact.stretchX * d / (e.exact.stretchY * f);
	if (h > B_ || h < 1 / B_) return e;
	let g = w(s, {
		x: e.exact.x - e.ax,
		y: e.exact.y - e.ay
	}), _ = N(s, {
		x: g.x * d,
		y: g.y * f
	});
	return {
		...e,
		exact: _e({
			...e.exact,
			stretchX: e.exact.stretchX * d,
			stretchY: e.exact.stretchY * f,
			x: e.ax + _.x,
			y: e.ay + _.y
		})
	};
}
var iv = (e, t) => {
	let n = w(e.exact, {
		x: t.x - e.ax,
		y: t.y - e.ay
	});
	return Math.hypot(n.x, n.y) >= 2 * e.exact.size - .5;
}, av = (e, t) => Ze(W_(e), t, "vertex");
function ov(e, t) {
	let n = [], r = Math.max(1, re(e) / 20), i = (e, t) => Math.hypot(e.x - t.x, e.y - t.y) < r;
	for (let a = 0; a < 12; a++) {
		let o = a * Math.PI / 6, s = k(e, Be(e, {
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
var sv = (e) => String(Math.round(e * 10) / 10 || 0);
function cv(e) {
	let t = ht(e.exact);
	return {
		size: sv(e.exact.size),
		shiftX: sv(t.x + e.ox),
		shiftY: sv(t.y + e.oy),
		distance: String(e.distance),
		units: e.units
	};
}
function lv(e, t, n) {
	let r = {}, i = /^-?\d+(\.\d)?$/, a = Number(e.size);
	(!i.test(e.size.trim()) || a < 10 || a > 2e3) && (r.size = "请输入 10 到 2000 之间的数（最多一位小数）");
	for (let t of ["shiftX", "shiftY"]) i.test(e[t].trim()) || (r[t] = "偏移量最多一位小数（单位：像素）");
	let o = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(o) || o <= 0 || Math.abs(o * 100 - Math.round(o * 100)) > 1e-6) && (r.distance = t.distance);
	let s = e.units.trim();
	return (!s || s.length > n) && (r.units = t.units), r;
}
function uv(e, t, n) {
	let r = Number(n);
	if (t === "size") return $_(e, r);
	if (t === "shiftX" || t === "shiftY") {
		let n = ht(e.exact), i = t === "shiftX" ? {
			x: r - e.ox - n.x,
			y: 0
		} : {
			x: 0,
			y: r - e.oy - n.y
		};
		return Q_(e, i.x, i.y);
	}
	return t === "distance" ? {
		...e,
		distance: r
	} : {
		...e,
		units: n
	};
}
function dv(e, t, n, r, i) {
	let a = r ? 5 : 1;
	if (!i && t === "ArrowLeft") return Q_(e, -a, 0);
	if (!i && t === "ArrowRight") return Q_(e, a, 0);
	if (!i && t === "ArrowUp") return Q_(e, 0, -a);
	if (!i && t === "ArrowDown") return Q_(e, 0, a);
	let o = i ? .1 : 1;
	return n === "Equal" || n === "NumpadAdd" || t === "+" || t === "=" ? $_(e, e.exact.size + o) : n === "Minus" || n === "NumpadSubtract" || t === "-" || t === "_" ? $_(e, e.exact.size - o) : null;
}
var fv = (e) => ht(_e(e.exact));
function pv(e, t) {
	let n = fv(e), r = fv(t), i = (e, t) => Math.abs(e - t) < .005;
	return n.type === r.type && i(n.size, r.size) && i(n.x, r.x) && i(n.y, r.y) && Math.abs(n.stretchX - r.stretchX) < 1e-5 && Math.abs(n.stretchY - r.stretchY) < 1e-5 && Math.abs(n.rotation - r.rotation) < 1e-4 && e.distance === t.distance && e.units === t.units;
}
// src/ui/map-next/grid-tool.ts
var mv = [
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
], hv = 40;
function gv(e) {
	let t = s(), n = Se(), r = Fe(), i = M(() => ({
		w: t.current?.width ?? 0,
		h: t.current?.height ?? 0
	})), a = I("square"), o = "square", c = I(null), l = I(null), u = je(null), d = I(null), f = I(!0), p = I("orange"), m = I(!1), h = 1, g = I("equidistant");
	function _(e) {
		g.value = e, x();
	}
	let v = je([]), y = I(0), ee = () => ({
		kind: a.value,
		left: o,
		calib: c.value ? { ...c.value } : null,
		hex: u.value,
		diagonals: g.value
	}), b = (e, t) => JSON.stringify(e) === JSON.stringify(t);
	function x() {
		let e = ee();
		v.value[y.value] && b(v.value[y.value], e) || (v.value = [...v.value.slice(0, y.value + 1), e], y.value = v.value.length - 1);
	}
	function S(e) {
		a.value = e.kind, o = e.left, g.value = e.diagonals, c.value = e.calib ? { ...e.calib } : null, l.value = c.value ? A_(c.value, i.value) : null, u.value = e.hex, d.value = e.hex ? cv(e.hex) : null;
	}
	let C = (e) => {
		let t = v.value[e];
		return t ? (y.value = e, S(t), P.value !== "running" && (P.value = "idle"), !0) : !1;
	}, w = () => C(y.value - 1), T = () => C(y.value + 1), E = M(() => a.value === "rows" || a.value === "cols"), te = M(() => a.value === "square" ? l.value ? j_(l.value) : {} : E.value && d.value ? lv(d.value, {
		distance: f_.distance,
		units: f_.units
	}, 6) : {}), D = M(() => {
		let e = v.value[0];
		return e ? a.value !== e.kind || g.value !== e.diagonals ? !0 : a.value === "square" ? !!c.value && !!e.calib && !R_(c.value, e.calib) : E.value ? !!u.value && !!e.hex && !pv(u.value, e.hex) : !1 : !1;
	}), O = M(() => e.active() && !Object.keys(te.value).length && (a.value === "none" || !t.gridOn || D.value)), k = M(() => e.active() ? a.value === "none" ? "none" : E.value ? u.value ? W_(u.value) : null : c.value ? {
		type: 1,
		distance: c.value.distance,
		units: c.value.units,
		visible: !0,
		calibrated: !0,
		...S_(c.value)
	} : null : null), ne = M(() => m_(p.value)), A = () => {
		let e = t.grid;
		return !!e && e.type !== 0 && (e.calibrated || e.visible);
	}, re = M(() => {
		let e = t.current?._id;
		return e ? Sh[e] ?? A() : !1;
	}), ie, ae = !1;
	function oe(e) {
		let n = t.current?._id;
		n && (ae = !0, Ch(n, e));
	}
	let se = (e) => {
		c.value = e, l.value = A_(e, i.value);
	}, j = (e) => {
		u.value = e, d.value = cv(e);
	};
	function ce(e, t) {
		if (!c.value || !l.value) return;
		let n = {
			...l.value,
			[e]: t
		};
		l.value = n, j_(n)[e] || (c.value = M_(c.value, e, t, i.value), l.value = {
			...A_(c.value, i.value),
			[e]: t
		});
	}
	function le(e, t) {
		if (!u.value || !d.value) return;
		let n = {
			...d.value,
			[e]: t
		};
		d.value = n, lv(n, {
			distance: f_.distance,
			units: f_.units
		}, 6)[e] || (u.value = uv(u.value, e, t), d.value = {
			...cv(u.value),
			[e]: t
		});
	}
	function ue(e) {
		if (e === a.value) return;
		if (P.value === "running" && Ee(), e === "none") {
			o = a.value, a.value = e, P.value !== "running" && (P.value = "idle"), x();
			return;
		}
		let t = a.value === "none" ? o : a.value, n = t === "rows" || t === "cols";
		if (e === t) {
			a.value = e, x();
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
		} : c.value ? {
			size: c.value.size,
			a: C_(c.value),
			distance: c.value.distance,
			units: c.value.units,
			ox: c.value.ox ?? 0,
			oy: c.value.oy ?? 0
		} : null;
		r && (e === "rows" || e === "cols") && j(Z_(e === "rows" ? h === 3 ? 3 : 2 : h === 5 ? 5 : 4, r)), r && e === "square" && n && se({
			size: Math.min(2e3, Math.max(10, Math.round(r.size))),
			ax: r.a.x,
			ay: r.a.y,
			distance: r.distance,
			units: r.units || "尺",
			...r.ox || r.oy ? {
				ox: r.ox,
				oy: r.oy
			} : {}
		}), a.value = e, P.value !== "running" && (P.value = "idle"), x();
	}
	let de = (e, t) => {
		c.value && se(P_(c.value, e, t));
	}, fe = (e, t) => {
		u.value && j(Q_(u.value, e, t));
	}, pe = (e, t) => j(nv(e, t)), me = (e, t, n) => j(rv(e, t, n, f.value));
	function ge(e, t, n, r) {
		if (a.value === "square" && c.value && !r) {
			let t = L_(c.value, e, n);
			if (!t) return !1;
			se(t);
		} else if (E.value && u.value) {
			let i = dv(u.value, e, t, n, r);
			if (!i) return !1;
			j(i);
		} else return !1;
		return x(), !0;
	}
	function _e() {
		let e = v.value[0];
		e && (Ee(), S(e), P.value = "idle", x());
	}
	let ve = (e) => {
		p.value = e;
	}, be = () => {
		p.value = h_(p.value);
	}, xe = () => {
		m.value = !m.value;
	}, Ce = M(() => {
		let n = t.current, r = t.level;
		if (!e.active() || a.value !== "square" || !n || !r || t.gridOn || D.value) return null;
		let o = _t(t.mapSources, n._id, r._id, "base").find((e) => e.reader === "image");
		if (!o || !i.value.w || !i.value.h) return null;
		let s = ye(o.name, i.value.w, i.value.h);
		return s ? {
			...s,
			fileName: o.name
		} : null;
	});
	function N() {
		let e = Ce.value;
		e && c.value && (se(N_(c.value, e)), x());
	}
	let P = I("idle"), F = I(!1), we = null, Te = 0;
	function Ee() {
		we?.abort(), we = null, P.value === "running" && (P.value = "idle");
	}
	async function De(e, r) {
		if (t.base.kind !== "image") return null;
		let i = await t.levelImage(e, r, { player: !1 });
		if (i.state === "asset") {
			let e = n.svc().assets.borrow(i.src);
			try {
				let t = await e.url;
				return t ? await l_(t) : null;
			} finally {
				e.release();
			}
		}
		if (i.state !== "cached" && i.state !== "fetched") return null;
		let a = URL.createObjectURL(i.blob);
		try {
			return await l_(a);
		} finally {
			URL.revokeObjectURL(a);
		}
	}
	async function Oe() {
		let r = t.current, i = t.level;
		if (!e.active() || !E.value || !r || !i || we) return;
		let o = we = new AbortController();
		x(), Te = y.value, P.value = "running", F.value = !1;
		let s = () => we === o && !o.signal.aborted && e.active() && t.current?._id === r._id && t.level?._id === i._id;
		try {
			let e = await De(r._id, i._id);
			if (!s()) return;
			if (!e) {
				P.value = "unreadable";
				return;
			}
			let t = {
				width: r.width ?? 0,
				height: r.height ?? 0
			}, c = await e_(n.svc().mapContent.fileUrl("map-reader-worker.js"), e, o.signal);
			if (!s() || !u.value) return;
			if (!i_(c)) {
				P.value = "notfound";
				return;
			}
			let l = u.value, d = a.value === "rows", f = a_(c, e.size, t, h), p = J_({
				...l,
				exact: f
			}, {
				x: l.ax,
				y: l.ay
			});
			j({
				...l,
				exact: f,
				ax: p.x,
				ay: p.y
			}), a.value = f.type < 4 ? "rows" : "cols", P.value = a.value === "rows" === d ? "found" : "switched", x();
		} catch (e) {
			if (!s()) return;
			console.warn("[trpg-assistant] 自动对齐没跑成", e), P.value = "notfound";
		} finally {
			we === o && (we = null, P.value === "running" && (P.value = "idle"));
		}
	}
	let ke = () => {
		C(Te);
	}, Ae = () => {
		F.value = !0, P.value = "idle";
	};
	function Me() {
		let n = t.current?._id, r = t.grid;
		h = r?.type ?? 1, g.value = r?.diagonals ?? "equidistant";
		let o = T_(i.value, r);
		if (c.value = o, l.value = A_(o, i.value), r && r.type >= 2) {
			let e = X_({
				...r,
				distance: r.calibrated ? r.distance : 5,
				units: r.calibrated && r.units.trim() ? r.units : "尺"
			});
			a.value = r.type < 4 ? "rows" : "cols", j(e);
		} else a.value = "square", u.value = null, d.value = null;
		v.value = [ee()], y.value = 0, p.value = "orange", m.value = !1, f.value = !0, P.value = "idle", F.value = !1, e.fold(e.narrow());
		let s = E_(o, i.value), _ = o.size;
		if (u.value) {
			let e = u.value, t = tv(e);
			s = {
				x0: Math.min(e.ax, t.x),
				y0: Math.min(e.ay, t.y),
				x1: Math.max(e.ax, t.x),
				y1: Math.max(e.ay, t.y)
			}, _ = e.exact.size;
		}
		setTimeout(() => {
			e.active() && e.focus(s, _, u.value ? {
				...D_,
				top: D_.top + hv,
				bottom: D_.bottom + hv
			} : D_);
		}, 240), ae = !1, ie = n ? Sh[n] : void 0, n && !re.value && Ch(n, !0);
	}
	function Ne() {
		Ee();
		let e = t.current?._id;
		e && !ae && (ie === void 0 ? wh(e) : Ch(e, ie)), c.value = null, l.value = null, u.value = null, d.value = null, v.value = [], y.value = 0, m.value = !1, P.value = "idle";
	}
	async function Pe() {
		if (!O.value || t.readOnly) return;
		Ee();
		let n = t.undoMark();
		try {
			if (a.value === "none") t.setGrid({ type: 0 });
			else if (a.value === "square") {
				if (!c.value) return;
				t.setGrid({
					...w_(c.value),
					...g.value === (t.grid?.diagonals ?? "equidistant") ? {} : { diagonals: g.value }
				});
			} else {
				let e = u.value;
				if (!e) return;
				let n = fv(e);
				t.setGrid({
					...he(n, {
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
		v.value = [ee()], y.value = 0;
		let i = a.value === "none" ? "已改成无网格" : "网格已校准";
		t.undoToast(i, n) || r.push("success", i), e.exit();
	}
	return {
		img: i,
		kind: a,
		setKind: ue,
		isHex: E,
		diagonals: g,
		setDiagonals: _,
		calib: c,
		calibText: l,
		hex: u,
		hexText: d,
		errors: te,
		touched: D,
		canApply: O,
		preview: k,
		previewStyle: ne,
		lineColorId: p,
		moreOpen: m,
		locked: f,
		gridShown: re,
		setGridShown: oe,
		setCalibField: ce,
		setHexField: le,
		setCalib: se,
		setHex: j,
		dragAnchor: de,
		dragHexAnchor: fe,
		dragHexEnd: pe,
		dragHexCorner: me,
		record: x,
		undo: w,
		redo: T,
		key: ge,
		reset: _e,
		setLineColor: ve,
		cycleLineColor: be,
		toggleMore: xe,
		filenameGrid: Ce,
		applyFilenameGrid: N,
		auto: P,
		tipClosed: F,
		startAuto: Oe,
		stopAuto: Ee,
		revertAuto: ke,
		closeTip: Ae,
		enter: Me,
		leave: Ne,
		apply: Pe,
		nearestCorner: av
	};
}
// src/ui/map-next/tool-measure.ts
var _v = (e) => {
	let t = 0;
	for (let n = 1; n < e.length; n++) t += Math.hypot(e[n].x - e[n - 1].x, e[n].y - e[n - 1].y);
	return t;
}, vv = (e, t) => t > 0 ? `占图宽 ${(e / t * 100).toFixed(1)}%` : "比例未校准";
function yv(e, t, n, r, i = null) {
	if (e.length < 2) return "";
	if (t && i && i.from !== i.to) {
		let n = t.distance || 5, r = qs(t, e, t.diagonals ?? "equidistant", () => 1, !1, e.map((t, r) => (r === e.length - 1 ? i.to : i.from) / n)).cells;
		return `${oe(r, t)}（高差 ${Math.abs(i.to - i.from)}）`;
	}
	return t ? oe(Js(t, e), t, r) : vv(_v(e), n);
}
function bv(e, t, n, r) {
	return n ? oe(Js(n, [e, t]), n).replace(/^≈ /, "") : `${(Math.hypot(t.x - e.x, t.y - e.y) / Math.max(1, r) * 100).toFixed(1)}%`;
}
function xv(e, t, n) {
	let r = [];
	for (let i = 1; i < e.length; i++) {
		let a = i === 1 ? "起点" : `拐点${i - 1}`, o = i === e.length - 1 ? "终点" : `拐点${i}`;
		r.push(`${"①②③④⑤⑥⑦⑧⑨⑩"[i - 1] ?? `(${i})`} ${a} → ${o}：${bv(e[i - 1], e[i], t, n)}`);
	}
	return r;
}
// src/ui/map-next/lit-pins.ts
var Sv = je(null), Cv = (e, t) => {
	Sv.value = {
		scene: e,
		ids: new Set(t),
		seen: !1
	};
}, wv = () => Sv.value ? (Sv.value = null, !0) : !1, Tv = (e) => (e.meta?.group ?? []).join("\0");
function Ev(e, t) {
	let n = e.find((e) => e.id === t), r = n?.meta?.exclusive;
	return !n || !r ? [] : e.filter((e) => e.id !== t && e.meta?.exclusive === r && Tv(e) === Tv(n)).map((e) => e.id);
}
function Dv(e) {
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
var Ov = {
	place: "point",
	road: "line",
	river: "line",
	region: "area",
	terrain: "area"
};
function kv(e) {
	if (e.kind && Ov[e.kind]) return Ov[e.kind];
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
var Av = (e) => e.meta?.geometry !== "no";
function jv(e, t) {
	return {
		id: e.id,
		name: e.name,
		geom: kv(e),
		color: t,
		count: e.count === void 0 ? e.features.length : e.count
	};
}
var Mv = {
	point: "map-pin",
	line: "path",
	area: "polygon"
}, Nv = (e) => e.normalize("NFKC").trim().toLowerCase(), Pv = (e, t) => b(e, t) || "未命名";
function Fv(e, t) {
	let n = We(e, t), r = ge(e, t), i = at(e, t, "");
	return {
		key: xe(e.id, t.id),
		name: Pv(e, t),
		...r !== null && r !== Pv(e, t) ? { text: r } : {},
		...n ? {
			icon: n.icon,
			iconLevel: n.level
		} : {},
		...i ? { color: i } : {}
	};
}
var Iv = (e, t) => {
	let n = Nv(t);
	return !n || Nv(e).includes(n);
};
function Lv(e, t) {
	let n = Ne(e.style.categoryIcons?.[t.id]);
	return {
		id: t.id === "未分类" ? null : t.id,
		name: t.name,
		count: t.count,
		...n ? { icon: n } : {},
		...t.color && !pt(t) ? { color: t.color } : {}
	};
}
var Rv = (e, t) => le(e, t ?? "未分类");
function zv(e, t) {
	if (e.name) return e.name;
	if (/^(data|blob):/.test(e.src)) return "内嵌的图片";
	let n = (e.src.split("/").pop() ?? "").trim();
	return n ? /^[0-9a-f]{32,}(\.\w+)?$/i.test(n) ? t(e.src) ?? "图库里的图" : n : "没有贴图";
}
var Bv = "场景物件", Vv = "数据图层", Hv = (e) => `grp:${e.join("\0")}`;
function Uv(e, t) {
	let n = e.filter(Av), r = !!Nv(t.q), i = (e) => t.found?.get(e) ?? t.open.has(e), a = (e) => t.found?.get(e) === !1, o = new Map(n.map((e) => [e.id, e])), s = /* @__PURE__ */ new Map(), c = (e) => {
		let n = s.get(e);
		return n || (n = He(e, t.hidden), s.set(e, n)), n;
	}, l = (e, n, r) => {
		let o = jv(e, t.colors.get(e.id) ?? ""), s = ct(e), l = c(e), u = !!Nv(n), d = (r, i, a) => r.filter((t) => i || Iv(Pv(e, t), n)).map((n) => {
			let r = Fv(e, n);
			return {
				kind: "item",
				key: r.key,
				layerId: e.id,
				item: r,
				ind: a,
				...Ae(e, n, t.hidden)
			};
		}), f = (r, o, s) => {
			let c = Rv(e.id, r.id), p = o || Iv(r.name, n), m = i(c), h = m || u && !p ? [...r.children.flatMap((e) => f(e, p, s + 1)), ...d(r.own, p, s + 1)] : [];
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
				cat: Lv(e, r),
				open: !1,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}] : [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: Lv(e, r),
				open: g,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}, ...h];
		}, p = Iv(o.name, n), m = i(e.id), h = m || u && !p ? [...s.top.flatMap((e) => f(e, p, r + 1)), ...d(s.loose, p, r + 1)] : [];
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
	}, d = Dv(n), f = !!t.tiles && t.tiles.rows.length > 0 || !!t.pins && t.pins.rows.length > 0, p = [...d.groups], m = p.find((e) => e.name === "场景物件" && e.path.length === 1);
	f && !m && (m = {
		name: Bv,
		path: [Bv],
		layers: [],
		children: []
	}, p.push(m)), m && d.root.length && p.unshift({
		name: Vv,
		path: [Vv],
		layers: d.root,
		children: []
	});
	let h = m ? [] : d.root, g = [], _ = (e) => [...e.layers, ...e.children.flatMap(_)], v = (e) => {
		let n = t.tiles, o = n.hiddenKey, s = (e) => Iv(e, t.q), c = n.rows.filter((e) => !r || s(e.name) || s("图块"));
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
		let o = (e) => Iv(e, t.q), s = n.rows.filter((e) => !r || o(e.name) || o("笔记图钉"));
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
	}, ee = (e, n) => {
		let i = _(e), s = r && Iv(e.name, t.q), c = e.layers.flatMap((e) => l(o.get(e), s ? "" : t.q, n + 1)), d = [], p = g.length;
		for (let t of e.children) ee(t, n + 1);
		d.push(...g.splice(p));
		let h = m === e && f ? [...t.tiles && t.tiles.rows.length ? v(n + 1) : [], ...y(n + 1)] : [];
		if (r && !s && !c.length && !d.length && !h.length) return;
		let b = Hv(e.path), x = !a(b) && (!t.closedGroups?.has(b) || r), S = e.layers.some((e) => o.get(e)?.meta?.exclusive);
		g.push({
			kind: "group",
			key: b,
			name: e.name,
			path: e.path,
			ind: n,
			open: x,
			tri: u(i),
			layerIds: i,
			exclusive: S,
			scene: m === e
		}), x && g.push(...c, ...d, ...h);
	};
	for (let e of p) ee(e, 0);
	for (let e of h) g.push(...l(o.get(e), t.q, 0));
	return g;
}
function Wv(e, t, n) {
	if (!n.size) return null;
	if (t) {
		if (n.has(e.id)) return "above";
		for (let r = t.parent; r; r = r.parent) if (n.has(Rv(e.id, r.id))) return "above";
	}
	return n.has(t ? Rv(e.id, t.id) : e.id) ? "own" : null;
}
// src/ui/map-next/tile-tools.ts
var Gv = /^(trpg-asset\/|https?:|data:|blob:)/, Kv = ue("map-tile-tools", () => {
	let e = s(), t = Yv(), n = Fe(), r = Se(), i = P({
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
	}), a = I(null), c = I(null);
	function l(t) {
		let n = e.tileOf(t.id)?.name;
		return zv({
			src: t.src,
			...typeof n == "string" && n.trim() ? { name: n.trim() } : {}
		}, e.assetNameOf);
	}
	let u = M(() => t.active === "draw" && t.dMode === "tile"), d = M(() => {
		let t = e.selected;
		return t && t.kind === "tile" ? e.sceneTiles.find((e) => e.id === t.id) ?? null : null;
	}), f = M(() => t.active === "draw" && t.dMode === "select" && !!d.value && !e.readOnly), m = M(() => e.cellPx), h = M(() => e.current ? me(e.current) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	});
	async function _(e, t = "") {
		i.src = e, i.name = t || l({
			id: "",
			src: e
		}), i.state = "loading", i.why = "";
		try {
			let t = Gv.test(e) ? await r.svc().assets.url(e) : null;
			if (!t) throw Error("这张贴图现在读不到");
			let n = await y(t, e);
			return i.src === e && (i.natW = n.w, i.natH = n.h, i.state = "ready", !0);
		} catch (t) {
			return i.src === e && (i.state = "failed", i.why = t instanceof Error ? t.message : String(t)), !1;
		}
	}
	async function v(e) {
		let t = await _(e.copy ?? e.src, e.name), n = ae(e.settings.defaultSize);
		return i.cardSize = t ? n : null, i.note = "", t ? n ? n.unit === "grid" && !m.value ? (i.sizeMode = "orig", i.note = "网格没校准，按原图大小放", !0) : (i.sizeMode = "custom", i.unit = n.unit === "grid" ? "grid" : "px", i.w = n.width, i.h = n.height, !0) : (i.sizeMode = "orig", !0) : !1;
	}
	function y(e, t) {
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
	let b = M(() => {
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
	}), x = M(() => !!b.value && !e.readOnly), C = (e) => e instanceof Error ? e.message : String(e);
	async function w(r, s = !1) {
		let c = b.value;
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
		let u = e.levels.length > 1 && e.level ? [e.level._id] : [], d = e.sceneTiles.filter((e) => e.order[0] === 0).reduce((e, t) => Math.max(e, t.order[1]), 0), f = T();
		try {
			let r = await e.addTile(o({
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
			return n.push("error", `没放成：${C(e)}`), !1;
		}
	}
	let E = je(null), te = (t) => e.tileOf(t);
	async function O(t, r) {
		let i = te(t);
		if (!i) return n.push("error", "没改成：这个图块已经不在图上了"), !1;
		try {
			return await e.editTiles([{
				id: t,
				patch: S(i, h.value, r)
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${C(e)}`), !1;
		}
	}
	let k = () => d.value;
	function A(t) {
		let r = e.sceneTiles.find((e) => e.id === t) ?? null;
		return r || n.push("error", "没改成：这个图块已经不在图上了"), r;
	}
	let re = async (e, t) => {
		let n = A(e);
		return !!n && await O(e, D(n, t));
	}, ie = async (e, t, n) => {
		let r = A(e);
		return !!r && await O(e, Qe(r, t, n));
	}, oe = async (e, t, n) => {
		let r = A(e);
		return !!r && await O(e, g(r, t, n));
	};
	function j(e, t, n) {
		let r = k();
		if (!r) return;
		let i = n ? m.value ?? 10 : 1;
		O(r.id, {
			...r,
			x: r.x + e * i,
			y: r.y + t * i,
			px: r.px + e * i,
			py: r.py + t * i
		});
	}
	async function ce(t, r) {
		let i = A(t);
		if (!i) return !1;
		let a = Math.min(1, Math.max(0, Math.round(r * 100) / 100));
		try {
			return await e.editTiles([{
				id: i.id,
				patch: { alpha: a }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${C(e)}`), !1;
		}
	}
	let le = M(() => {
		let t = k();
		return t ? e.sceneTiles.filter((n) => n.order[0] === t.order[0] && (!n.levels.length || !e.level || n.levels.includes(e.level._id))).map((e) => ({
			id: e.id,
			sort: e.order[1]
		})) : [];
	}), ue = M(() => e.current ? p(e.current, e.level?._id) : null), de = M(() => {
		let e = k();
		return e ? ne(e.order[0], ue.value) : null;
	});
	async function fe(t) {
		let r = k(), i = ue.value;
		if (!r || i === null || de.value === t) return !1;
		try {
			return await e.editTiles([{
				id: r.id,
				patch: { elevation: ze(t, i) }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${C(e)}`), !1;
		}
	}
	let pe = (e) => {
		let t = k();
		return !!t && ee(le.value, t.id, e).length > 0;
	};
	async function he(t) {
		let r = k();
		if (!r) return !1;
		let i = ee(le.value, r.id, t);
		if (!i.length) return !1;
		try {
			return await e.editTiles(i.map((e) => ({
				id: e.id,
				patch: { sort: e.sort }
			}))), !0;
		} catch (e) {
			return n.push("error", `没改成：${C(e)}`), !1;
		}
	}
	async function ge(t) {
		let r = A(t), i = r ? te(r.id) : null;
		if (!r || !i) return !1;
		let a = T();
		try {
			return await e.addTile(se(i, a, m.value ?? 20, r.order[1] + 1)), e.select("tile", a), !0;
		} catch (e) {
			return n.push("error", `没复制成：${C(e)}`), !1;
		}
	}
	async function _e(t) {
		let r = A(t);
		if (!r) return !1;
		let i = !1, a = async (t) => {
			let a = e.undoMark();
			try {
				await e.deleteTiles([r.id], { withNotes: t }), e.selected?.id === r.id && e.clearSelection(), i && e.undoToast("已删除这件图块", a);
			} catch (e) {
				n.push("error", `没删成：${C(e)}`);
			}
		};
		try {
			return i = await Km([{
				kind: "embedded",
				scene: e.current?._id ?? "",
				field: "tiles",
				id: r.id
			}], "删除这件图块？", a), !0;
		} catch (e) {
			return n.push("error", `没删成：${C(e)}`), !1;
		}
	}
	async function ve(n) {
		let r = A(n);
		r?.src && (i.sizeMode = "orig", i.rotation = 0, t.setDrawMode("tile"), e.clearSelection(), await _(r.src));
	}
	function ye(n) {
		let r = d.value;
		if (e.readOnly || t.dMode !== "select" || !r) return !1;
		let i = n.ctrlKey || n.metaKey;
		if (!i && (n.key === "Delete" || n.key === "Backspace")) return _e(r.id), !0;
		if (!i && n.code === "BracketLeft") return he(n.shiftKey ? "bottom" : "down"), !0;
		if (!i && n.code === "BracketRight") return he(n.shiftKey ? "top" : "up"), !0;
		if (i && n.key.toLowerCase() === "d") return n.preventDefault(), ge(r.id), !0;
		let a = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[n.key];
		return !i && a ? (n.preventDefault(), j(a[0], a[1], n.shiftKey), !0) : !1;
	}
	return {
		pen: i,
		live: E,
		alphaPreview: c,
		labelOf: l,
		penSize: b,
		penReady: x,
		placing: u,
		adjusting: f,
		selTile: d,
		cell: m,
		rect: h,
		justPlaced: a,
		setTexture: _,
		applyPicked: v,
		measure: y,
		place: w,
		commitGeom: O,
		setRot: re,
		setSizeOf: ie,
		setCentre: oe,
		nudge: j,
		setAlpha: ce,
		stack: he,
		canStack: pe,
		band: de,
		fgElev: ue,
		setBand: fe,
		copy: ge,
		remove: _e,
		reuse: ve,
		clearPlaced: () => {
			a.value = null;
		},
		onKey: ye
	};
}), qv = [
	{
		id: "line",
		label: "折线"
	},
	{
		id: "free",
		label: "手绘"
	},
	{
		id: "cut",
		label: "抠门窗"
	},
	{
		id: "edit",
		label: "编辑"
	}
], Jv = ue("wall-tool", () => {
	let e = s(), t = Qs(), n = I("line"), r = I("wall"), i = I("door"), a = I(1), o = I(!0), c = I(!0), l = je([]), u = je(null), d = je([]), f = I(null), p = je(null);
	function m() {
		l.value = [], u.value = null, d.value = [], f.value = null, p.value = null;
	}
	function h(e) {
		m(), n.value = e;
	}
	dt(() => [e.current?._id, e.level?._id], m);
	function g(n, r, i, a) {
		if (i) return n;
		let s = o.value ? qo(t.walls(), n, r, l.value.slice(0, 1)) : null, c = e.gridOn;
		return s ?? (a && c ? Ze(c, n, "vertex") : n);
	}
	let _ = !1;
	async function v(e) {
		if (_) return;
		let n = l.value.at(-1);
		if (!n) l.value = [e];
		else if (!(Math.hypot(e.x - n.x, e.y - n.y) < 2)) {
			_ = !0;
			try {
				await t.drawWalls([n, e], r.value) && (l.value = c.value ? [...l.value, e] : []);
			} finally {
				_ = !1;
			}
		}
	}
	let y = () => {
		l.value = [], u.value = null;
	};
	async function ee() {
		l.value.length > 1 && await e.undoDraw(), l.value = l.value.slice(0, -1);
	}
	async function b(e) {
		let n = Wo(d.value, 5 / e);
		d.value = [], n.length > 1 && await t.drawWalls(n, r.value);
	}
	let x = (e, n) => Jo(t.walls(), e, 12 / n);
	function S(e, n) {
		let r = qo(t.walls(), e, n);
		return r && Ao(r, Object.fromEntries(t.walls().map((e) => [e._id, {
			id: e._id,
			kind: "wall",
			type: "solid",
			p1: {
				x: e.c[0],
				y: e.c[1]
			},
			p2: {
				x: e.c[2],
				y: e.c[3]
			}
		}]))).length ? r : null;
	}
	async function C() {
		let e = p.value;
		p.value = null, e && Math.hypot(e.to.x - e.from.x, e.to.y - e.from.y) >= 1 && await t.moveCorner(e.from, e.to);
	}
	async function w() {
		let e = f.value;
		e && await t.removeWall(e) && (f.value = null);
	}
	return {
		mode: n,
		preset: r,
		opening: i,
		cells: a,
		snapEnds: o,
		continuous: c,
		chain: l,
		hover: u,
		stroke: d,
		selected: f,
		drag: p,
		reset: m,
		setMode: h,
		snapped: g,
		click: v,
		finish: y,
		back: ee,
		strokeEnd: b,
		near: x,
		jointAt: S,
		dragEnd: C,
		removeSelected: w
	};
}), Yv = ue("map-tools", () => {
	let e = s(), t = rr(), n = ve(), r = Fe(), i = P({
		mode: "none",
		phase: "loading",
		viewportReady: !1,
		hasVector: !1,
		canvasW: 0,
		narrow: !1
	}), a = je(null), o = M(() => e.current?.width ?? 0), c = M(() => {
		let t = e.base.kind;
		return i.mode === "base" && i.phase === "ready" && (t === "image" || t === "canvas") && !!e.current?.width && !!e.current.height;
	});
	function l(n) {
		let r = (e) => ({
			ok: !1,
			reason: e
		});
		return t.onMap ? r("正在挑东西，先收尾或取消") : i.mode === "blank" && (n === "draw" || n === "walls") ? e.readOnly ? r(n === "draw" ? Yh : "这个窗口只能查看，不能改墙") : e.current?.width && e.current.height ? {
			ok: !0,
			reason: ""
		} : r(qh) : i.mode === "base" ? i.phase === "unsupported" && !i.hasVector ? r(Jh) : n === "measure" ? i.viewportReady ? {
			ok: !0,
			reason: ""
		} : r(qh) : e.readOnly ? r(n === "draw" ? Yh : n === "walls" ? "这个窗口只能查看，不能改墙" : Xh) : n === "walls" ? e.current?.width && e.current.height ? {
			ok: !0,
			reason: ""
		} : r(Zh) : c.value ? {
			ok: !0,
			reason: ""
		} : r(n === "draw" ? Zh : Qh) : r(qh);
	}
	let u = M(() => rh(yh)), f = M(() => ih(yh, yh.activeToolSetId)), p = M(() => f.value.tools.map(Jm)), h = (e) => {
		u.value.some((t) => t.id === e) && bh({
			...yh,
			activeToolSetId: e
		});
	}, g = I(null), y = I(!1), ee = I(0), x = P({
		measure: !0,
		draw: !1,
		grid: !1,
		walls: !1
	}), S = M(() => !!g.value && !x[g.value]), w = () => {
		g.value && (x[g.value] = !x[g.value]);
	}, T = I([]), E = I([]), D = I(!1), O = I(null), k = I(void 0), ne = I("center"), A = M(() => e.gridOn), re = M(() => !!A.value), ie = M(() => re.value ? ne.value : "free");
	function ae(e) {
		e !== "free" && !re.value ? r.push("info", $h) : ne.value = e;
	}
	function oe(e) {
		let t = A.value;
		return ie.value === "free" || !t ? e : Ze(t, e, ie.value);
	}
	let se = M(() => !D.value && O.value && T.value.length ? [...T.value, O.value] : T.value);
	function j(t) {
		let n = Ce(e.sceneObjects.paint.filter((e) => e.collection === "tokens"), t.x, t.y, 0)[0], r = n && e.current ? Ge().spot(e.current._id, n.id)?.token : null;
		return r ? Number(r.elevation ?? 0) : Dr(e.current, e.level?._id);
	}
	let ce = M(() => yv(se.value, A.value, o.value, k.value, se.value.length > 1 ? {
		from: j(se.value[0]),
		to: j(se.value.at(-1))
	} : null)), le = M(() => g.value === "measure" && T.value.length > 0 && !D.value), ue = M(() => Math.max(0, T.value.length - 1)), de = 0;
	dt([se, A], async () => {
		let t = ++de, n = A.value, r = e.measureRule;
		if (!n || !r || se.value.length < 2) k.value = void 0;
		else try {
			let e = await r(n, se.value);
			t === de && (k.value = e);
		} catch {
			t === de && (k.value = void 0);
		}
	});
	function fe() {
		T.value = [], E.value = [], D.value = !1, O.value = null, k.value = void 0;
	}
	let pe = (e) => {
		O.value = oe(e);
	};
	function me(e) {
		let t = oe(e);
		E.value = [], D.value ? (T.value = [t], D.value = !1) : T.value = [...T.value, t];
	}
	function he(e) {
		E.value = [], D.value = !1, T.value = [oe(e)];
	}
	function ge(e) {
		if (!T.value.length) return;
		let t = oe(e);
		T.value = [T.value[0], t], E.value = [], D.value = !0, O.value = null;
	}
	function _e() {
		let e = T.value[T.value.length - 1];
		e && (E.value = [...E.value, e], T.value = T.value.slice(0, -1), D.value = !1, O.value = null);
	}
	function ye() {
		let e = E.value[E.value.length - 1];
		e && (E.value = E.value.slice(0, -1), T.value = [...T.value, e]);
	}
	let be = () => {
		T.value.length >= 2 && (D.value = !0, E.value = [], O.value = null);
	}, xe = M(() => T.value.length > 0), Se = M(() => E.value.length > 0), N = I("area"), F = I("area"), we = I(null), Ee = je(null), De = P({
		point: zg.point[0].name,
		line: zg.line[0].name,
		area: zg.area[0].name
	}), Oe = P({
		point: qg("point"),
		line: qg("line"),
		area: qg("area")
	}), ke = M(() => Oe.point.icon ? "icon" : "dot"), Ae = null, Pe = "trpg-map-pen-icons", Ie = I((() => {
		try {
			let e = JSON.parse(localStorage.getItem(Pe) ?? "[]");
			return Array.isArray(e) ? e.map(Ne).filter((e) => !!e).slice(0, 5) : [];
		} catch {
			return [];
		}
	})());
	function Le(e) {
		if (!e) Oe.point.icon && (Ae = Oe.point.icon), delete Oe.point.icon;
		else {
			Oe.point.icon = e, Ae = e, Ie.value = [e, ...Ie.value.filter((t) => t.src !== e.src)].slice(0, 5);
			try {
				localStorage.setItem(Pe, JSON.stringify(Ie.value));
			} catch {}
		}
	}
	function Re() {
		return Ae ? (Oe.point.icon = Ae, !0) : !1;
	}
	let ze = M(() => {
		let t = De.point, n = Vg("point", t), r = e.sceneLayers.find((e) => e.origin?.type === "drawn" && e.kind === n), i = r ? Ne(r.style.categoryIcons?.[t]) : void 0;
		return i ? {
			name: t,
			icon: i
		} : null;
	}), Be = P({
		point: [],
		line: [],
		area: []
	}), Ve = I(!1), He = I(!0), L = I([]), R = I([]), Ue = I(!1), We = I(null), Ke = M(() => He.value && re.value), qe = M(() => g.value === "draw" && N.value !== "select" && N.value !== "tile" && F.value !== "point" ? L.value.length : 0), Ye = M(() => {
		let t = e.current;
		return t ? e.allLayers.filter((e) => e.scene === t._id && e.origin?.type === "drawn").flatMap((e) => e.features.map((t) => ({
			kind: Ug(t.geometry),
			category: d(e, t)
		}))) : [];
	}), Xe = (e) => {
		let t = Wg(e, Ye.value);
		return [...t, ...Be[e].filter((n) => !t.includes(n) && !zg[e].some((e) => e.name === n))];
	}, Qe = (e) => [...zg[e].map((e) => e.name), ...Xe(e)];
	function $e(e) {
		e && !re.value ? r.push("info", $h) : He.value = e;
	}
	let et = () => $e(!Ke.value), tt = (e) => re.value && He.value !== e;
	function nt(e) {
		N.value !== e && (qe.value > 0 && Xt(eg), L.value = [], R.value = [], z.value = null, Ve.value = !1, N.value = e, e !== "select" && e !== "tile" && (F.value = e));
	}
	let rt = (e, t) => {
		Qe(e).includes(t) && (De[e] = t);
	}, it = (e, t) => {
		Object.assign(Oe[e], t);
	}, at = () => {
		Ve.value = !0;
	}, ot = () => {
		Ve.value = !1;
	};
	function st(e, t) {
		let n = Hg(t);
		return n ? (Qe(e).includes(n) || (Be[e] = [...Be[e], n]), Ve.value = !1, n) : null;
	}
	function ct(e) {
		let t = st(F.value, e);
		t && (De[F.value] = t);
	}
	function lt(t) {
		let n = e.current, r = e.level;
		if (!n) return [];
		let i = r && e.levels.length > 1 ? r._id : void 0, a = e.allLayers.find((e) => e.scene === n._id && e.level === i && e.source?.key === `drawn:${t}`);
		return a ? a.features.map((e) => String(e.properties?.name ?? "")) : [];
	}
	function ut(e) {
		nt("select"), We.value = null, O.value = null, Ue.value = !1, Ft(e);
	}
	function ft(e, t) {
		let n = Qg(A.value, e, Ke.value, t);
		return Ue.value = n.snapped, n.pt;
	}
	function pt(e, t) {
		if (N.value === "select" || N.value === "tile") return;
		let n = ft(e, t.alt);
		F.value === "point" ? _t(ht("point", [n])) : F.value === "area" && L.value.length >= 3 && t.toFirst !== null && $g(t.toFirst, t.touch) ? gt() : (R.value = [], L.value = [...L.value, n]);
	}
	let mt = (e) => {
		let t = JSON.parse(JSON.stringify(Oe[e]));
		return t.icon || delete t.icon, t;
	};
	function ht(t, n) {
		let i = De[t], a = Vg(t, i);
		try {
			let r = e.drawFeature(a, Zg(t, n), {
				name: Yg(Jg(i), lt(a)),
				category: i,
				[m]: mt(t)
			});
			return e.select(a, r), r;
		} catch (e) {
			return r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), null;
		}
	}
	function gt() {
		let e = F.value;
		if (e === "point" || N.value === "select" || N.value === "tile" || !Xg(e, L.value.length)) return;
		let t = ht(e, L.value);
		L.value = [], R.value = [], _t(t);
	}
	function _t(e) {
		e && (O.value = null, Ue.value = !1, We.value = null, nt("select"), Ft(e), matchMedia("(pointer: coarse)").matches || (we.value = e));
	}
	let vt = () => {
		L.value = [], R.value = [];
	};
	function yt() {
		let e = L.value[L.value.length - 1];
		e && (R.value = [...R.value, e], L.value = L.value.slice(0, -1));
	}
	function bt() {
		let e = R.value[R.value.length - 1];
		e && (R.value = R.value.slice(0, -1), L.value = [...L.value, e]);
	}
	function xt() {
		let t = e.selected;
		t && t.kind !== "party" && t.id.includes("/") && !e.featureAt(t.id) && e.clearSelection();
	}
	function St(e) {
		let t = (e) => e.slice(0, Math.max(0, e.indexOf("/"))), n = z.value;
		e.key && n && t(e.key) !== t(n) && e.key.slice(t(e.key).length) === n.slice(t(n).length) && (z.value = e.key);
		for (let t of e.notes) r.push("info", t);
	}
	let Ct = (e) => {
		if (z.value && e.length) {
			let t = z.value;
			for (let [n, r] of e) t = t.split(n).join(r);
			z.value = t;
		}
	};
	async function wt() {
		try {
			Ct((await e.undoDraw()).rekeyed);
		} catch (e) {
			r.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function Tt() {
		try {
			Ct((await e.redoDraw()).rekeyed);
		} catch (e) {
			r.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function Et() {
		L.value.length ? yt() : (R.value = [], await wt(), xt());
	}
	async function Dt() {
		R.value.length ? bt() : L.value.length || (await Tt(), xt());
	}
	let Ot = M(() => L.value.length > 0 || e.drawHistory.past.length > 0), kt = M(() => R.value.length > 0 || L.value.length === 0 && e.drawHistory.future.length > 0), z = I(null), At = I(null), jt = I(!1), Mt = I(!1);
	dt(z, () => {
		At.value = null;
	});
	let Nt = M(() => {
		let t = z.value, n = t ? e.featureAt(t) : null;
		return !t || !n ? null : {
			key: t,
			kind: Ug(n.feature.geometry),
			name: b(n.layer, n.feature) || "未命名",
			layerName: n.layer.name,
			moved: e.featureMoved(t),
			hasNote: Je(n.feature.properties.note).length > 0,
			style: Me(n.feature.properties._style) ?? {},
			follow: Te(n.layer, n.feature, Cg(e.sceneLayers).get(n.layer.id) ?? bg[0])
		};
	});
	dt(Nt, (e) => {
		z.value && !e && (z.value = null);
	});
	let Pt = (t) => {
		g.value === "draw" && N.value === "select" && (z.value = null, e.select("tile", t));
	}, Ft = (t) => {
		if (g.value !== "draw" || N.value !== "select") return;
		z.value = t;
		let n = t ? e.featureAt(t) : null;
		t && n ? e.select(v(n.layer), t) : e.clearSelection();
	};
	dt(() => e.selected?.id ?? null, (t) => {
		if (g.value !== "draw" || N.value !== "select") return;
		let n = t ? e.paneOf(e.selected) : null, r = n?.kind === "feature" ? n.id : null;
		z.value !== r && (z.value = r);
	});
	let It = M(() => N.value === "select" ? Nt.value?.kind ?? null : F.value);
	function Lt(t, n) {
		try {
			St(e.editFeatureProps(t, { [m]: n }));
		} catch (e) {
			r.push("error", `没能改外观：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Rt(t) {
		let n = e.featureAt(t), r = e.base;
		if (!n || !r || !n.feature.geometry) return null;
		let i = C(r, n.layer);
		return i ? {
			geometry: n.feature.geometry,
			toPx: i,
			fromPx: te(r, n.layer)
		} : null;
	}
	function zt(t, n) {
		try {
			St(e.reshapeFeature(t, n));
		} catch (e) {
			r.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Bt() {
		let t = z.value;
		if (t && Nt.value?.moved) try {
			St(e.restoreFeatureAt(t));
		} catch (e) {
			r.push("error", `没能恢复：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	let Vt = 0, Ht = () => {
		Vt &&= (r.dismiss(Vt), 0);
	};
	function Ut(t) {
		let n = e.featureAt(t);
		if (!n || e.readOnly) return;
		let i = b(n.layer, n.feature) || "未命名", a = Je(n.feature.properties.note).length > 0, o = e.heldOf({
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
			z.value === t && (z.value = null), Ht(), e.undoToast(ng(i, a && !n), o, s.length && !n ? { actions: [{
				label: "看笔记",
				run: () => e.spotNotes(s)
			}] } : {});
		};
		!o.length && !a ? c(!1) : Km([{
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}], `删除「${i}」？`, c).catch((e) => r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	async function Wt() {
		let t = e.multi.length;
		if (e.readOnly || t < 2) return;
		let n = e.current?._id ?? "";
		await Km(e.multi.map((e) => e.kind === "tile" ? {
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
			Ht(), e.undoToast(`已删除 ${t} 个`, i);
		}).catch((e) => r.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	function Gt(t) {
		if (!e.featureAt(t) || e.readOnly || (g.value !== "draw" && tn("draw"), g.value !== "draw")) return;
		nt("select"), Ft(t);
		let n = e.featurePoint(t);
		n && e.focusOn(n);
	}
	function Kt(t) {
		e.readOnly || (g.value !== "draw" && tn("draw"), g.value === "draw" && (nt("select"), Pt(t)));
	}
	function qt(t) {
		if (!e.readOnly) try {
			let n = e.undoMark(), i = e.duplicate(t.map((e) => ({
				kind: "feature",
				id: e
			})));
			for (let e of i.notes) r.push("info", e);
			let a = i.keys[0] ? e.featureAt(i.keys[0]) : null;
			i.keys.length === 1 && a ? g.value === "draw" && N.value === "select" ? Ft(i.keys[0]) : e.select(v(a.layer), i.keys[0]) : e.setMulti(i.keys.map((e) => ({
				kind: "feature",
				id: e
			}))), e.undoToast(i.keys.length === 1 ? "已复制" : `已复制 ${i.keys.length} 个`, n);
		} catch (e) {
			r.push("error", `没能复制：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function B() {
		z.value && Ut(z.value);
	}
	function Jt() {
		let e = z.value, t = At.value, n = e ? Rt(e) : null;
		if (!e || t === null || !n || !n.fromPx) return;
		let i = Er(n.geometry, t === "" ? [] : t.split(",").map(Number));
		"refused" in i ? r.push("info", i.refused) : (At.value = null, zt(e, i.geometry));
	}
	let V = gv({
		active: () => g.value === "grid",
		narrow: () => i.narrow,
		focus: (e, t, n) => {
			let r = a.value;
			r && !r.enlarge(t, 40, 48, e, n) && r.reveal(e, n);
		},
		fold: (e) => {
			x.grid = e;
		},
		exit: () => $t()
	}), Yt = M(() => qe.value > 0 ? "stroke" : g.value === "grid" && V.touched.value ? "grid" : null), Xt = (e) => {
		r.push("info", e, { ms: 2e3 });
	};
	function Zt() {
		let e = Yt.value;
		$t(), e === "stroke" ? Xt(eg) : e === "grid" && Xt(tg);
	}
	function Qt() {
		fe(), L.value = [], R.value = [], z.value = null, Ve.value = !1, Be.point = [], Be.line = [], Be.area = [], Ue.value = !1, We.value = null, y.value = !1, g.value === "grid" && V.leave(), g.value === "walls" && Jv().reset();
	}
	function $t() {
		g.value && (Qt(), Ht(), g.value = null, e.local && (e.local.ui.tool = null), e.toolGate = null);
	}
	function en(t) {
		l(t).ok && e.local && (e.local.ui.picking && e.stopPicking(), Qt(), g.value = t, e.local.ui.tool = t, e.toolGate = rn, t === "grid" && V.enter());
	}
	function tn(e) {
		if (g.value === e || !l(e).ok) return;
		let t = Yt.value;
		g.value &&= (Qt(), Ht(), null), en(e), t === "stroke" ? Xt(eg) : t === "grid" && Xt(tg);
	}
	function nn() {
		let e = Yt.value;
		$t(), e === "stroke" && Xt(eg);
	}
	function rn(e, t) {
		let n = g.value;
		return n ? t === "level" ? n === "grid" ? (V.stopAuto(), !0) : n === "measure" ? (fe(), !0) : (z.value = null, n === "walls" && Jv().reset(), qe.value > 0 && (L.value = [], R.value = [], Xt(eg)), !0) : (Zt(), !0) : !0;
	}
	dt(() => e.current?._id, () => {
		g.value && Zt();
	}), dt(() => g.value && i.phase !== "loading" ? l(g.value) : null, (e) => {
		e && !e.ok && Zt();
	});
	let an = (e) => {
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
	function on(e) {
		e.code === "Space" && (y.value = !1);
	}
	function sn(t, n, r) {
		if (n === "Escape") return e.local?.ui.picking ? (e.stopPicking(), !0) : wv() ? !0 : e.selected ? (e.clearSelection(), !0) : !1;
		if (n === "Delete" && !r) {
			let t = e.selected;
			return !t || t.kind === "party" || !t.id.includes("/") || !e.featureAt(t.id) || e.readOnly ? !1 : (Ut(t.id), !0);
		}
		return r && n.toLowerCase() === "z" ? t.shiftKey ? e.drawHistory.future.length ? (Tt().then(xt), !0) : !1 : e.drawHistory.past.length ? (e.undoDraw().then(xt), !0) : !1 : r && n.toLowerCase() === "y" && e.drawHistory.future.length ? (Tt().then(xt), !0) : !1;
	}
	function cn(t, n, r) {
		let i = Jv();
		return r && (n.toLowerCase() === "z" || n.toLowerCase() === "y") ? (i.finish(), t.shiftKey || n.toLowerCase() === "y" ? e.drawHistory.future.length && Tt() : e.drawHistory.past.length && e.undoDraw(), !0) : t.code === "Space" && !r ? (y.value = !0, !0) : n === "Escape" ? (i.chain.length ? i.finish() : i.selected ? (i.selected = null, e.clearSelection()) : $t(), !0) : n === "Enter" ? i.chain.length ? (i.finish(), !0) : !1 : n === "Backspace" || n === "Delete" ? (n === "Backspace" && i.chain.length ? i.back() : i.selected && i.removeSelected(), !0) : !1;
	}
	function ln(r) {
		if (r.defaultPrevented || n.isOpen || an(r)) return !1;
		let i = r.key;
		if (t.onMap) return i !== "Escape" || r.isComposing || r.keyCode === 229 ? !1 : (e.overlapCard ? e.closeOverlap() : t.cancel(), !0);
		let a = r.ctrlKey || r.metaKey;
		if (e.multi.length >= 2 && !a && !r.altKey && (i === "Escape" || i === "Delete" || i === "Backspace")) return i === "Escape" ? (e.clearMulti(), !0) : !e.readOnly && (Wt(), !0);
		let o = g.value;
		if (!o && Fm(r)) return !0;
		if (!a && !r.altKey) {
			let t = i.length === 1 ? i.toLowerCase() : "", n = t ? {
				m: "measure",
				d: "draw",
				g: "grid",
				w: "walls"
			}[t] : void 0;
			if (n) return !p.value.some((e) => e.id === n) || !l(n).ok ? !1 : (o === n ? nn() : tn(n), !0);
			if (t === "v" && o === "draw") return nt("select"), !0;
			if (t === "t" && o === "draw" && !e.readOnly) return nt("tile"), !0;
		}
		if (!o) return sn(r, i, a);
		if (o === "walls") return cn(r, i, a);
		if (o === "draw" && Kv().onKey(r)) return !0;
		if (o === "draw" && N.value === "select" && a && !r.shiftKey && i.toLowerCase() === "d") {
			r.preventDefault();
			let t = e.multi.length >= 2 ? e.multi.filter((e) => e.kind === "feature").map((e) => e.id) : z.value ? [z.value] : [];
			return t.length && qt(t), !0;
		}
		if (r.code === "Space" && !a) return y.value = !0, !0;
		if (i === "Escape") return Ve.value ? (Ve.value = !1, !0) : o === "draw" && N.value === "tile" ? (nt("select"), !0) : (o === "draw" && qe.value ? vt() : o === "draw" && At.value !== null && Nt.value?.kind !== "point" ? At.value = null : o === "measure" && T.value.length ? fe() : $t(), !0);
		if (i === "Enter") return o === "measure" && le.value ? (be(), !0) : o === "draw" && qe.value ? (gt(), !0) : o === "grid" && (V.canApply.value && V.apply(), !0);
		if (i === "Backspace" || i === "Delete") return o === "measure" && i === "Backspace" && le.value ? (_e(), !0) : o === "draw" && qe.value && i === "Backspace" ? (yt(), !0) : o === "draw" && N.value === "select" && z.value ? (At.value === null ? B() : Jt(), !0) : i === "Backspace";
		if (a && i.toLowerCase() === "z") {
			let e = r.shiftKey;
			return o === "draw" ? (e ? Dt() : Et(), !0) : o === "measure" ? (e ? ye() : _e(), !0) : (e ? V.redo() : V.undo(), !0);
		}
		return a && i.toLowerCase() === "y" ? o === "grid" ? (V.redo(), !0) : o === "draw" ? (Dt(), !0) : o === "measure" && (ye(), !0) : !(o !== "grid" || a || !V.key(i, r.code, r.shiftKey, r.altKey));
	}
	let un = M(() => !!e.local?.ui.picking);
	return {
		env: i,
		setEnv: (e) => {
			Object.assign(i, e);
		},
		bridge: a,
		registerBridge: (e) => {
			a.value = e ? _(e) : null;
		},
		availability: l,
		sets: u,
		activeSet: f,
		visibleTools: p,
		chooseSet: h,
		active: g,
		spaceDown: y,
		viewTick: ee,
		benchFolded: x,
		benchOpen: S,
		toggleBench: w,
		partyLocked: M(() => !!g.value),
		mPts: T,
		mDone: D,
		hover: O,
		mLive: se,
		mText: ce,
		mSnap: ne,
		mSnapEff: ie,
		mPending: le,
		mSegs: ue,
		canMeasureUndo: xe,
		canMeasureRedo: Se,
		setMeasureSnap: ae,
		clearMeasure: fe,
		measureHover: pe,
		measureClick: me,
		measureBegin: he,
		measureDragEnd: ge,
		measureUndo: _e,
		measureRedo: ye,
		finishMeasure: be,
		dMode: N,
		dKind: F,
		born: we,
		dragging: Ee,
		hoverPointKey: We,
		pickExistingPoint: ut,
		benchKind: It,
		dType: De,
		dStyle: Oe,
		customOpen: Ve,
		drawnFound: Ye,
		customTypes: Xe,
		typeNames: Qe,
		setType: rt,
		setStyle: it,
		penLook: ke,
		penRecent: Ie,
		penFollow: ze,
		setPenIcon: Le,
		usePenIcon: Re,
		openCustom: at,
		closeCustom: ot,
		addDrawType: ct,
		setSelStyle: Lt,
		snapOn: Ke,
		snapAvail: re,
		snapFor: tt,
		snapHit: Ue,
		dPts: L,
		strokeN: qe,
		toggleSnap: et,
		setSnap: $e,
		setDrawMode: nt,
		drawClick: pt,
		finishStroke: gt,
		cancelStroke: vt,
		popPoint: yt,
		undoStep: Et,
		redoStep: Dt,
		canUndo: Ot,
		canRedo: kt,
		snapped: ft,
		sel: z,
		selVertex: At,
		boxMode: jt,
		addMode: Mt,
		deleteMulti: Wt,
		editObject: Gt,
		editTile: Kt,
		duplicateFeatures: qt,
		deleteVertex: Jt,
		selInfo: Nt,
		selectTile: Pt,
		selectFeature: Ft,
		selFrame: Rt,
		commitReshape: zt,
		restoreSelected: Bt,
		deleteSelected: B,
		deleteFeature: Ut,
		placing: un,
		grid: V,
		calib: V.calib,
		calibText: V.calibText,
		hexText: V.hexText,
		calibErrors: V.errors,
		calibTouched: V.touched,
		canApply: V.canApply,
		preview: V.preview,
		previewStyle: V.previewStyle,
		lineColorId: V.lineColorId,
		moreOpen: V.moreOpen,
		img: V.img,
		filenameGrid: V.filenameGrid,
		gridShown: V.gridShown,
		setGridShown: V.setGridShown,
		setCalibField: V.setCalibField,
		setCalib: V.setCalib,
		dragAnchor: V.dragAnchor,
		setLineColor: V.setLineColor,
		cycleLineColor: V.cycleLineColor,
		toggleMore: V.toggleMore,
		resetCalib: V.reset,
		applyFilenameGrid: V.applyFilenameGrid,
		applyCalib: V.apply,
		pendingKind: Yt,
		select: tn,
		exit: nn,
		forceExit: $t,
		onKey: ln,
		onKeyUp: on
	};
});
export { Vh as $, Uc as $n, hi as $r, wm as $t, I_ as A, If as An, Wi as Ar, jh as At, Og as B, ku as Bn, Zr as Br, dh as Bt, ev as C, cr as Ci, kf as Cn, xo as Cr, cg as Ct, C_ as D, er as Di, Lf as Dn, mo as Dr, $h as Dt, d_ as E, tr as Ei, Nf as En, go as Er, ig as Et, Xg as F, Df as Fn, Qr as Fr, bh as Ft, wg as G, el as Gn, Xr as Gr, fh as Gt, Ag as H, cl as Hn, ti as Hr, lh as Ht, Hg as I, Q as In, Jr as Ir, yh as It, Mg as J, Kc as Jn, di as Jr, Gm as Jt, Pg as K, tl as Kn, Kr, Jm as Kt, Ug as L, vd as Ln, ci as Lr, qm as Lt, Ig as M, Yf as Mn, ii as Mr, Dh as Mt, Lg as N, Jf as Nn, si as Nr, kh as Nt, m_ as O, rr as Oi, Pf as On, sa as Or, mg as Ot, zg as P, Wf as Pn, ai as Pr, Oh as Pt, Ih as Q, Jc as Qn, ri as Qr, Cm as Qt, Kg as R, Fu as Rn, $r as Rr, uh as Rt, av as S, fr as Si, Af as Sn, bo as Sr, ag as St, p_ as T, dr as Ti, Mf as Tn, yo as Tr, og as Tt, Fg as U, al as Un, ni as Ur, ih as Ut, Dg as V, ll as Vn, Gr as Vr, ph as Vt, Cg as W, sl as Wn, oi as Wr, ah as Wt, Eg as X, Xc as Xn, pi as Xr, Em as Xt, kg as Y, qc as Yn, Yr, Bm as Yt, Fh as Z, Zc as Zn, gi as Zr, Sm as Zt, bv as _, Cr as _i, ap as _n, as as _r, gg as _t, Vv as a, Ir as ai, om as an, Ic as ar, zh as at, ov as b, yr as bi, tp as bn, Ro as br, Ph as bt, Rv as c, jr as ci, pm as cn, jc as cr, Rh as ct, zv as d, kr as di, mm as dn, yc as dr, dg as dt, mi as ei, Tm as en, Wc as er, Hh as et, Ev as f, Dr as fi, gm as fn, vc as fr, Uh as ft, xv as g, vr as gi, dp as gn, Qs as gr, vg as gt, Sv as h, _r as hi, Jp as hn, ec as hr, Gh as ht, Kv as i, zr as ii, bm as in, Rc as ir, _g as it, b_ as j, Xf as jn, Gi as jr, Ah as jt, F_ as k, Ff as kn, Ki as kr, hg as kt, Uv as l, Rr as li, _m as ln, Tc as lr, Lh as lt, Cv as m, br as mi, Xp as mn, rc as mr, Kh as mt, qv as n, ui as ni, vm as nn, Bc as nr, Bh as nt, Mv as o, Nr as oi, hm as on, Nc as or, pg as ot, wv as p, Ar as pi, sm as pn, mc as pr, Wh as pt, Tg as q, $c as qn, ei as qr, Km as qt, Jv as r, li as ri, ym as rn, Hc as rr, yg as rt, Wv as s, Mr as si, fm as sn, Fc as sr, fg as st, Yv as t, fi as ti, xm as tn, Gc as tr, rg as tt, kv as u, Lr as ui, lm as un, Oc as ur, Mh as ut, mv as v, wr as vi, ip as vn, ss as vr, lg as vt, tv as w, Tr as wi, jf as wn, ho as wr, sg as wt, U_ as x, pr as xi, ep as xn, Xo as xr, Nh as xt, iv as y, xr as yi, rp as yn, Yo as yr, ug as yt, bg as z, Au as zn, qr as zr, ch as zt };
