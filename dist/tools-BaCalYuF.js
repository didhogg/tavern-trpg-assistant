import { $ as e, $r as t, Ad as n, As as r, Bd as i, Bi as a, Br as o, Bs as s, Cc as c, Ci as l, Ct as u, Cu as d, D as f, Dd as p, Di as m, Dl as h, Dr as g, Ds as _, El as v, Er as y, Es as b, Et as x, Fl as S, G as C, Gr as w, Hd as T, Hr as E, Hs as D, Il as O, J as k, Jr as ee, Js as te, K as ne, Kn as re, Kr as A, Ld as ie, Lr as ae, Ms as oe, Nd as se, Ol as ce, Os as le, Q as ue, Qr as de, Qs as fe, R as pe, Rl as me, Rr as he, Sa as ge, Sc as _e, Si as ve, Sr as ye, Td as be, Ti as xe, Tl as j, Ud as M, Un as Se, Uo as Ce, Ur as we, Vn as N, Vr as P, Vs as F, Wn as Te, Wu as I, X as Ee, Xr as L, Xs as De, Yr as Oe, Ys as ke, Zr as Ae, Zu as je, _i as Me, _s as Ne, _u as Pe, ai as Fe, bi as Ie, br as Le, cc as Re, ci as ze, cn as Be, cu as Ve, dc as He, di as R, ds as Ue, ei as We, et as Ge, fc as Ke, fs as qe, gc as Je, gi as Ye, gn as Xe, hi as z, hl as B, i as Ze, id as Qe, ii as $e, il as et, it as tt, js as nt, kl as V, kn as rt, ks as it, ku as at, li as ot, ll as st, mi as ct, n as lt, nd as ut, ni as dt, nl as ft, nt as pt, o as mt, oi as ht, ol as gt, qr as _t, ri as vt, rt as yt, sc as bt, si as xt, t as St, tc as Ct, ti as wt, tt as Tt, ua as Et, uc as Dt, ui as Ot, uu as kt, vc as At, vi as jt, vs as Mt, wa as Nt, wc as Pt, wi as Ft, wr as It, xc as Lt, xd as Rt, xr as zt, xs as Bt, yi as Vt, yr as Ht } from "./Checkbox-CcLTy_LK.js";
import { f as Ut, r as Wt } from "./data-OTiWca5F.js";
import { P as Gt } from "./home-DeOFzppD.js";
import { $ as Kt, At as qt, Bt as Jt, C as Yt, Ct as Xt, D as Zt, Dt as Qt, Et as $t, F as en, Ft as tn, Gt as nn, H as rn, Ht as H, I as an, It as on, J as sn, K as cn, Kt as ln, L as un, Mt as dn, N as fn, O as pn, Ot as mn, Q as U, Rt as hn, St as gn, T as _n, Tt as vn, U as yn, Ut as bn, V as xn, Vt as W, Wt as Sn, X as Cn, Z as wn, _t as Tn, a as En, at as Dn, bt as On, c as kn, d as An, ft as jn, g as Mn, gt as Nn, h as Pn, ht as Fn, it as G, j as In, jt as Ln, kt as Rn, l as zn, lt as Bn, m as Vn, mt as Hn, nt as Un, o as Wn, p as Gn, pt as Kn, q as qn, r as Jn, rt as Yn, s as Xn, st as Zn, t as Qn, tt as $n, u as er, ut as tr, v as nr, vt as rr, w as ir, x as ar, xt as or, yt as sr, z as cr } from "./Image-BcYup0Pn.js";
import { C as lr, D as ur, E as dr, F as fr, H as pr, I as mr, M as hr, N as gr, O as _r, V as K, a as vr, c as yr, f as br, h as xr, i as Sr, m as Cr, p as wr, s as Tr, u as Er } from "./extent-D4JpcwEn.js";
// src/stores/pick.ts
function Dr(e) {
	if (e.to.kind === "note" || e.to.kind === "spot" || e.to.kind === "quick") throw Error(`「${e.name}」不能关联`);
	return e.to;
}
var Or = (e, t) => new Promise((n) => {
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
function kr(e) {
	let t = n(null), r = n([]), i = p(!1), a = p(""), o = p(""), s = p(!1), c = null;
	function l() {
		let e = t.value;
		t.value = null, r.value = [], i.value = !1, a.value = "", o.value = "", c = null, s.value = !1, e?.ended?.();
	}
	function u(e, n, r = "page") {
		d(), t.value = e, c = n, s.value = r === "map";
	}
	function d() {
		let e = c;
		l(), e?.();
	}
	function f(e) {
		t.value === e && l();
	}
	function m(e) {
		let n = t.value?.state(e) ?? null;
		return n === null ? "" : n === "here" ? "已经在这里" : n === "self" ? "就是它自己" : n.no;
	}
	let h = j(() => new Set(r.value.map((e) => e.key))), g = j(() => t.value?.lost() ?? null), _ = j(() => !!t.value && r.value.length > 0 && !i.value && !g.value);
	function v(e) {
		r.value = r.value.filter((t) => t.key !== e), a.value = "";
	}
	function y(e) {
		let n = t.value;
		n && !i.value && (o.value = "", h.value.has(e.key) ? v(e.key) : m(e.key) || (r.value = n.many ? [...r.value, e] : [e], a.value = ""));
	}
	function b(e) {
		return !t.value || i.value || m(e.key) ? !1 : (r.value = [e], a.value = "", !0);
	}
	async function x() {
		let n = t.value, o = e.version.value;
		if (!n || !_.value) return !1;
		i.value = !0, a.value = "";
		try {
			await n.finish(r.value);
		} catch (e) {
			return t.value === n && (i.value = !1, a.value = `没存上：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		return t.value === n && e.version.value === o && d(), !0;
	}
	return je([e.version, e.page], () => {
		t.value && d();
	}, { flush: "sync" }), je(() => t.value?.has ? r.value.filter((e) => !t.value.has(e.key)) : [], (e) => {
		if (!e.length) return;
		let t = new Set(e.map((e) => e.key));
		r.value = r.value.filter((e) => !t.has(e.key)), o.value = `${e.map((e) => `「${e.name}」`).join("")}已经不在了，去掉了`;
	}), {
		job: t,
		onMap: s,
		picked: r,
		keys: h,
		busy: i,
		error: a,
		note: o,
		lost: g,
		ready: _,
		start: u,
		cancel: d,
		left: f,
		why: m,
		toggle: y,
		only: b,
		drop: v,
		finish: x
	};
}
var Ar = m("pick", () => kr({
	version: se(Ze(), "contextVersion"),
	page: se(k(), "page")
})), jr = (e) => Array.isArray(e) && typeof e[0] == "number", Mr = (e) => e.type === "Polygon" || e.type === "MultiPolygon", Nr = (e) => JSON.parse(JSON.stringify(e));
function Pr(e, t) {
	if (e.type === "GeometryCollection") return;
	let n = (r, i, a, o) => {
		jr(r) ? t(r, i, Mr(e) && a >= 4 && o === a - 1) : Array.isArray(r) && r.forEach((e, t) => n(e, [...i, t], r.length, t));
	};
	n(e.coordinates, [], 0, 0);
}
function Fr(e, t) {
	let n = [];
	return Pr(e, (e, r, i) => {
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
function Ir(e, t, n) {
	if (!t.length) return n;
	let r = e;
	for (let e = 0; e < t.length - 1; e++) r = r[t[e]];
	return r[t[t.length - 1]] = n, e;
}
var Lr = (e, t) => t.reduce((e, t) => e[t], e);
function Rr(e, t, n) {
	if (e.type === "GeometryCollection") return e;
	let r = Nr(e), i = [...n], a = Ir(r.coordinates, t, i);
	if (Mr(e) && t.length && t[t.length - 1] === 0) {
		let e = Lr(a, t.slice(0, -1));
		e.length >= 4 && (e[e.length - 1] = [...n]);
	}
	return {
		...r,
		coordinates: a
	};
}
function zr(e, t, n, r, i) {
	if (e.type === "GeometryCollection") return {
		...e,
		geometries: e.geometries.map((e) => zr(e, t, n, r, i))
	};
	let a = Nr(e), o = a.coordinates, s = [];
	Pr(e, (e, a) => {
		let [o, c] = r(e[0], e[1]), [l, u] = i(o + t, c + n);
		s.push([a, [
			l,
			u,
			...e.slice(2)
		]]);
	});
	let c = o;
	for (let [e, t] of s) c = Ir(c, e, t);
	return {
		...a,
		coordinates: c
	};
}
function Br(e, t) {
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
var Vr = (e, t, n) => {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((e.x - t[0]) * r + (e.y - t[1]) * i) / a)) : 0;
	return Math.hypot(e.x - (t[0] + o * r), e.y - (t[1] + o * i));
}, Hr = (e, t) => {
	let n = !1;
	for (let r of t) for (let t = 0, i = r.length - 1; t < r.length; i = t++) {
		let [a, o] = r[t], [s, c] = r[i];
		o > e.y != c > e.y && e.x < (s - a) * (e.y - o) / (c - o) + a && (n = !n);
	}
	return n;
}, Ur = (e) => {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return Math.abs(t / 2);
};
function Wr(e, t, n, r = !1) {
	let i = (r ? 20 : 12) / (n || 1), a = null;
	for (let r of e.markers) {
		let e = Math.hypot(r.x - t.x, r.y - t.y);
		e <= (r.icon ? Math.max(i, (s(F(r.style, r.iconLevel)) + 3) / (n || 1)) : i) && (!a || e < a.d) && (a = {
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
function Gr(e, t, n, r = !1) {
	let i = n || 1, a = (r ? 20 : 12) / i, o = (r ? 14 : 8) / i, c = e.markers.flatMap((e) => {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		return n <= (e.icon ? Math.max(a, (s(F(e.style, e.iconLevel)) + 3) / i) : a) ? [{
			key: e.key,
			d: n
		}] : [];
	}).sort((e, t) => e.d - t.d).map((e) => e.key), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
	for (let n of e.streets) for (let e = 1; e < n.points.length; e++) {
		let r = Vr(t, n.points[e - 1], n.points[e]);
		r <= o && r < (l.get(n.key) ?? Infinity) && (l.set(n.key, r), n.name.trim() && u.add(n.key));
	}
	let d = [...l].sort((e, t) => e[1] - t[1]).map(([e]) => e), f = [];
	for (let n of e.regions) {
		if (!Hr(t, n.geometry.type === "Polygon" ? n.geometry.coordinates : n.geometry.coordinates.flat())) continue;
		n.named !== !1 && u.add(n.key);
		let e = n.polygons.filter((e) => Hr(t, [e])).map(Ur).filter((e) => e > 0);
		f.push({
			key: n.key,
			a: Math.min(...e.length ? e : n.polygons.map(Ur).filter((e) => e > 0), Infinity)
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
var Kr = (e) => e.markers.length ? e.markers.length >= 2 ? e.markers : null : e.first.length >= 2 ? e.first : null, qr = (e, t, n, r = !1) => Gr(e, t, n, r).order[0] ?? null;
function Jr(e, t, n, r = !1) {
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
function Yr(e) {
	if (e.type === "GeometryCollection" || e.type === "Point" || e.type === "MultiPoint") return [];
	let t = [], n = (r, i) => {
		Array.isArray(r) && (r.length && jr(r[0]) ? t.push({
			path: i,
			pos: r,
			ring: Mr(e)
		}) : r.forEach((e, t) => n(e, [...i, t])));
	};
	return n(e.coordinates, []), t;
}
function Xr(e, t) {
	let n = [];
	for (let r of Yr(e)) for (let e = 0; e + 1 < r.pos.length; e++) {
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
function Zr(e, t, n, r = !1) {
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
function Qr(e, t, n) {
	if (e.type === "GeometryCollection" || !t.length) return {
		geometry: e,
		ref: t
	};
	let r = Nr(e), i = Lr(r.coordinates, t.slice(0, -1)), a = t[t.length - 1] + 1;
	return i.splice(a, 0, [...n]), {
		geometry: r,
		ref: [...t.slice(0, -1), a]
	};
}
function $r(e, t) {
	if (e.type === "GeometryCollection") return { refused: "这个形状比较复杂，只能整体移动" };
	if (e.type === "Point") return { refused: "点没有顶点可删，要删整个点请用「删除」" };
	let n = Nr(e);
	if (e.type === "MultiPoint") {
		let e = n.coordinates;
		return e.length < 2 ? { refused: "多点至少要留 1 个，要删整个请用「删除」" } : (e.splice(t[0], 1), { geometry: n });
	}
	let r = Lr(n.coordinates, t.slice(0, -1)), i = t[t.length - 1];
	if (Mr(e)) {
		if (r.length <= 4) return { refused: "面至少要 3 个点，不能再删了" };
		r.splice(i, 1), i === 0 && (r[r.length - 1] = [...r[0]]);
	} else {
		if (r.length <= 2) return { refused: "线至少要 2 个点，不能再删了" };
		r.splice(i, 1);
	}
	return { geometry: n };
}
// src/core/map/vendor/atlas-lighting/app/utils/guards.ts
function ei(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var ti = 4096, ni = 1 << 17, ri = .3, ii = 2.4;
function ai(e, t, n) {
	let r = Math.min(e, t * .7), i = Math.min(1, Math.max(0, (t - n) / Math.max(t - r, .001)));
	return (i * (2 - i)) ** (1.5 * ii);
}
var oi = .4, si = {
	bright: 1.25,
	dim: .4
}, ci = .9, li = { reach: .35 }, ui = .5, di = .12, fi = .55;
function pi(e) {
	return ri * e;
}
var mi = .25, hi = {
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
}, gi = {
	share: .4,
	cells: 3,
	level: .4,
	fade: .6,
	blur: .1
}, _i = {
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
}, vi = {
	gain: .8,
	size: .25
};
function yi(e, t = ti) {
	return Math.max(2, Math.max(e.width, e.height) / t);
}
function bi(e) {
	return Math.max(3, e * Math.SQRT2 + .01);
}
function xi(e) {
	return e * .75;
}
function Si(e) {
	return 1.5 * e;
}
function Ci(e) {
	return bi(e) + xi(e);
}
function wi(e) {
	return bi(e) + xi(e) + e;
}
function Ti(e) {
	return bi(e) + xi(e) + 5 * e;
}
function Ei(e) {
	return 2 * (bi(e) + xi(e)) + 2 * e;
}
var Di = Ei(2), Oi = {
	together: () => !1,
	points: []
};
function ki(e) {
	if (e.length < 2) return Oi;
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
		for (let n = e + 1; n < i.length && i[n].minX <= t.maxX + Di; n++) {
			let e = i[n];
			if (e.minY > t.maxY + Di || e.maxY < t.minY - Di) continue;
			let a = Ai(t.wall, e.wall), o = a && Ai(e.wall, t.wall);
			a && o && !Mi(t.wall, e.wall) && (r(t.wall, e.wall, a), r(e.wall, t.wall, o));
		}
	}
	let a = (e, t) => !!e && t >= e[0] - 1e-9 && t <= e[1] + 1e-9;
	return {
		together: (e, n, r, i) => a(t.get(e)?.get(r), n) && a(t.get(r)?.get(e), i),
		points: n
	};
}
function Ai(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(i, a), s = Infinity, c = -Infinity, l = (e, t) => {
		e > t || t < 0 || e > 1 || (s = Math.min(s, Math.max(0, e)), c = Math.max(c, Math.min(1, t)));
	};
	for (let i of [t.p1, t.p2]) {
		let t = n * n + r * r, a = 2 * ((e.p1.x - i.x) * n + (e.p1.y - i.y) * r), o = (e.p1.x - i.x) ** 2 + (e.p1.y - i.y) ** 2 - Di ** 2, s = a * a - 4 * t * o;
		t > 0 && s >= 0 && l((-a - Math.sqrt(s)) / (2 * t), (-a + Math.sqrt(s)) / (2 * t));
	}
	if (o > 0) {
		let s = ji(((e.p1.x - t.p1.x) * -a + (e.p1.y - t.p1.y) * i) / o, (n * -a + r * i) / o, -Di, Di), c = ji(((e.p1.x - t.p1.x) * i + (e.p1.y - t.p1.y) * a) / o, (n * i + r * a) / o, 0, o);
		s && c && l(Math.max(s[0], c[0]), Math.min(s[1], c[1]));
	}
	return s <= c ? [s, c] : null;
}
function ji(e, t, n, r) {
	if (Math.abs(t) < 1e-12) return e >= n && e <= r ? [-Infinity, Infinity] : null;
	let i = (n - e) / t, a = (r - e) / t;
	return [Math.min(i, a), Math.max(i, a)];
}
function Mi(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < 1e-10) return !1;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 && [e.p1, e.p2].every((e) => Ni(e, t)) && [t.p1, t.p2].every((t) => Ni(t, e));
}
function Ni(e, t) {
	let n = t.p2.x - t.p1.x, r = t.p2.y - t.p1.y, i = Math.max(0, Math.min(1, ((e.x - t.p1.x) * n + (e.y - t.p1.y) * r) / (n * n + r * r || 1)));
	return Math.hypot(e.x - t.p1.x - n * i, e.y - t.p1.y - r * i) > Di;
}
// src/core/map/vendor/atlas-lighting/app/vision/limitedRays.ts
var Pi = 1e-10;
function Fi(e, t, n, r) {
	let { p1: i, p2: a } = r, o = a.x - i.x, s = a.y - i.y, c = t * s - n * o;
	if (Math.abs(c) < Pi) return null;
	let l = ((i.x - e.x) * s - (i.y - e.y) * o) / c, u = ((i.x - e.x) * n - (i.y - e.y) * t) / c;
	return l < Pi || u < -1e-10 || u > 1.0000000001 ? null : {
		t: l,
		wall: r,
		u
	};
}
function Ii(e, t) {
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
function Li(e) {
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
			let a = Ri(r.wall, e.wall);
			a && n.push(a);
		}
	}
	return n;
}
function Ri(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = n * a - r * i;
	if (Math.abs(o) < Pi) return null;
	let s = ((t.p1.x - e.p1.x) * a - (t.p1.y - e.p1.y) * i) / o, c = ((t.p1.x - e.p1.x) * r - (t.p1.y - e.p1.y) * n) / o;
	return s > 0 && s < 1 && c > 0 && c < 1 ? {
		x: e.p1.x + n * s,
		y: e.p1.y + r * s
	} : null;
}
// src/core/map/vendor/atlas-lighting/app/utils/numberInput.ts
function zi(e) {
	return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : void 0;
}
// src/core/map/vendor/atlas-lighting/app/vision/outlineIndex.ts
var Bi = 2 * Math.PI, Vi = 4096, Hi = 1e-6, Ui = .001, Wi = 2e-4, Gi = Math.PI - .001;
function Ki(e) {
	return Math.min(4095, Math.max(0, Math.floor((e + Math.PI) / Bi * Vi)));
}
function qi(e, t, n = Float64Array.from(t, (t) => Math.atan2(t.y - e.y, t.x - e.x))) {
	let r = t.length, i = new Float64Array(r);
	for (let n = 0; n < r; n++) {
		let r = t[n];
		if (i[n] = (r.x - e.x) ** 2 + (r.y - e.y) ** 2, i[n] < Ui * Ui) return null;
	}
	let a = new Int32Array(r), o = new Int32Array(r), s = /* @__PURE__ */ new Int32Array(4097);
	for (let e = 0; e < r; e++) {
		let c = (e + 1) % r, l = Wi * Wi * ((t[c].x - t[e].x) ** 2 + (t[c].y - t[e].y) ** 2);
		if (i[e] < l || i[c] < l) return null;
		let u = n[e], d = n[c] - u;
		if (d > Math.PI && (d -= Bi), d < -Math.PI && (d += Bi), d < 0 && (u = n[c], d = -d), d > Gi) return null;
		let f = Math.floor((u - Hi + Math.PI) / Bi * Vi), p = Math.floor((u + d + Hi + Math.PI) / Bi * Vi);
		a[e] = f, o[e] = Math.min(Vi, p - f + 1);
		for (let t = 0; t < o[e]; t++) s[((f + t) % Vi + Vi) % Vi + 1]++;
	}
	for (let e = 0; e < Vi; e++) s[e + 1] += s[e];
	let c = new Int32Array(s[Vi]), l = s.slice(0, Vi);
	for (let e = 0; e < r; e++) for (let t = 0; t < o[e]; t++) c[l[((a[e] + t) % Vi + Vi) % Vi]++] = e;
	return {
		starts: s,
		edges: c
	};
}
function Ji(e, t, n, r) {
	let i = Math.cos(n), a = Math.sin(n), o = t.length, s = Math.atan2(a, i), c = Infinity;
	if (!r || Number.isNaN(s)) for (let n = 0; n < o; n++) c = Math.min(c, dt(e, i, a, t[n], t[(n + 1) % o]));
	else {
		let n = Ki(s);
		for (let s = r.starts[n]; s < r.starts[n + 1]; s++) {
			let n = r.edges[s];
			c = Math.min(c, dt(e, i, a, t[n], t[(n + 1) % o]));
		}
	}
	return Number.isFinite(c) ? {
		x: e.x + i * c,
		y: e.y + a * c
	} : { ...e };
}
// src/core/map/vendor/atlas-lighting/app/vision/visionCone.ts
var Yi = 2 * Math.PI, Xi = Math.PI / 180, Zi = 360, Qi = 1e-9, $i = 2 * Math.PI / 64;
function ea(e) {
	return ((e ?? 0) + 180) % 360;
}
function ta(e, t, n = 0) {
	let r = ra(t);
	if (r !== void 0) return {
		facing: ((e ?? 0) - 90) * Xi,
		angle: r * Xi,
		...n > 0 && { apex: n }
	};
}
function na(e, t) {
	return e === t || !!e && !!t && e.facing === t.facing && e.angle === t.angle && (e.apex ?? 0) === (t.apex ?? 0);
}
function ra(e) {
	let t = zi(e);
	return t !== void 0 && t < Zi ? Math.max(1, t) : void 0;
}
function ia(e, n, r) {
	let i = r.facing - r.angle / 2, a = i + r.angle, o = Float64Array.from(n, (n) => t(e, n)), s = qi(e, n, o), c = [
		Ji(e, n, i, s),
		...aa(e, n, i, r.angle, o),
		Ji(e, n, a, s)
	], l = r.apex ?? 0;
	return l > 0 ? la([...c, ...oa(e, n, o, a, Yi - r.angle, l, s)]) : [{ ...e }, ...c];
}
function aa(e, n, r, i, a) {
	return n.map((n, i) => ({
		point: n,
		rel: da((Number.isNaN(a[i]) ? t(e, n) : a[i]) - r)
	})).filter(({ rel: e }) => e > Qi && e < i - Qi).sort((e, t) => e.rel - t.rel).map(({ point: e }) => e);
}
function oa(e, t, n, r, i, a, o) {
	let s = [], c = [];
	t.forEach((r, i) => {
		let o = sa(e, r, a);
		s.push(o), c.push(o === r ? n[i] : NaN);
		for (let n of ca(e, r, t[(i + 1) % t.length], a)) s.push(n), c.push(NaN);
	});
	let l = Math.ceil(i / $i);
	for (let n = 1; n < l; n++) s.push(sa(e, Ji(e, t, r + i * n / l, o), a)), c.push(NaN);
	return [
		sa(e, Ji(e, t, r, o), a),
		...aa(e, s, r, i, Float64Array.from(c)),
		sa(e, Ji(e, t, r + i, o), a)
	];
}
function sa(e, t, n) {
	let r = Math.hypot(t.x - e.x, t.y - e.y);
	return r <= n ? t : {
		x: e.x + (t.x - e.x) * n / r,
		y: e.y + (t.y - e.y) * n / r
	};
}
function ca(e, t, n, r) {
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
function la(e) {
	let t = e.filter((t, n) => n === 0 || !ua(t, e[n - 1]));
	return t.length > 1 && ua(t[t.length - 1], t[0]) ? t.slice(0, -1) : t;
}
function ua(e, t) {
	return Math.abs(e.x - t.x) < 1e-9 && Math.abs(e.y - t.y) < 1e-9;
}
function da(e) {
	let t = (e % Yi + Yi) % Yi;
	return t > Yi - Qi ? 0 : t;
}
// src/core/map/vendor/atlas-lighting/app/vision/angularSpans.ts
var fa = 1e-4;
function pa(e, t) {
	let [n, r] = e < t ? [e, t] : [t, e], i = r - n > Math.PI;
	return {
		from: i ? r : n,
		to: i ? n : r,
		wraps: i
	};
}
function ma(e, n) {
	return n.map((n) => ({
		wall: n,
		...pa(t(e, n.p1), t(e, n.p2))
	}));
}
function ha(e, t, n, r) {
	return n ? r >= e - 1e-4 || r <= t + 1e-4 : e <= r + 1e-4 && t >= r - 1e-4;
}
function ga(e, t) {
	return ha(e.from, e.to, e.wraps, t);
}
// src/core/map/vendor/atlas-lighting/app/lighting/segments.ts
function _a(e) {
	return [
		e.p1.x,
		e.p1.y,
		e.p2.x,
		e.p2.y
	];
}
function va(e, t, [n, r, i, a]) {
	let o = i - n, s = a - r, c = Math.max(0, Math.min(1, ((e - n) * o + (t - r) * s) / Math.max(o * o + s * s, 1e-9)));
	return Math.hypot(e - n - o * c, t - r - s * c);
}
function ya(e, t, n, r, [i, a, o, s]) {
	let c = n - e, l = r - t, u = o - i, d = s - a, f = c * d - l * u;
	if (Math.abs(f) < 1e-12) return !1;
	let p = ((i - e) * d - (a - t) * u) / f, m = ((i - e) * l - (a - t) * c) / f;
	return p > 1e-6 && p <= 1 && m >= 0 && m <= 1;
}
function ba(e, t) {
	return e.blocks === void 0 || e.blocks === t;
}
function xa(e, t = 0) {
	return e.some((e) => e.band) ? e.filter((e) => !e.band || t >= e.band[0] && t < e.band[1]) : e;
}
function Sa(e) {
	return (e.type === "door" || e.type === "secret-door") && !(e.closed ?? !0) || e.p1.x === e.p2.x && e.p1.y === e.p2.y;
}
function Ca(e) {
	return e.blocks === "movement" || Sa(e);
}
function wa(e, t) {
	let n = [], r = [], i = [];
	for (let a of e) Ca(a) || t && !ba(a, t) || (a.limited ? i.push(a) : a.direction || a.seeThrough ? r.push(a) : n.push(_a(a)));
	return {
		twoWay: n,
		oneWay: r,
		limited: i
	};
}
function Ta({ twoWay: e, oneWay: t }) {
	return [...e, ...t.map(_a)];
}
function Ea(e) {
	return [...Ta(e), ...e.limited.map(_a)];
}
// src/core/map/vendor/atlas-lighting/app/vision/wallReach.ts
function Da(e, t, n) {
	if (Ca(e) || n && !ba(e, n)) return !1;
	let r = e.seeThrough;
	if (r) {
		let n = Math.sqrt(We(t, e.p1, e.p2));
		if (r.near ? n < r.distance : n > r.distance) return !1;
	}
	return !e.direction || wt(t, e.p1, e.p2, e.direction);
}
function Oa(e, t, n, r) {
	return Da(e, t, r) && We(t, e.p1, e.p2) <= n;
}
// src/core/map/vendor/atlas-lighting/app/vision/edgeOn.ts
var ka = 1e-5;
function Aa(e, t) {
	let { p1: n, p2: r } = e, i = r.x - n.x, a = r.y - n.y, o = (n.x - t.x) * a - (n.y - t.y) * i;
	if (o === 0) return !1;
	let s = Math.max((n.x - t.x) ** 2 + (n.y - t.y) ** 2, (r.x - t.x) ** 2 + (r.y - t.y) ** 2);
	return o * o < ka * ka * s * (i * i + a * a);
}
function ja(e, t, n, r, i) {
	let { scratch: a, walls: o } = e.grid;
	for (let s of e.edgeOn) {
		if (!ha(a.from[s], a.to[s], a.wraps[s] === 1, t)) continue;
		let c = dt(e.origin, n, r, o[s].p1, o[s].p2);
		c < i.t && (i.t = c, i.wall = s);
	}
}
// src/core/map/vendor/atlas-lighting/app/vision/distinctEnds.ts
var Ma = /* @__PURE__ */ new Float64Array(2), Na = new Uint32Array(Ma.buffer);
function Pa(e, t) {
	Ma[0] = e, Ma[1] = t;
	let n = Math.imul(Na[0] ^ 2654435769, 2246822507);
	return n = Math.imul(n ^ Na[1] ^ n >>> 13, 3266489909), n = Math.imul(n ^ Na[2] ^ n >>> 16, 2246822507), n = Math.imul(n ^ Na[3] ^ n >>> 13, 3266489909), (n ^ n >>> 16) >>> 0;
}
function Fa(e) {
	let t = e.length / 2, n = 16;
	for (; n < t * 2;) n *= 2;
	let r = new Int32Array(n).fill(-1), i = new Int32Array(t), a = new Int32Array(t), o = 0;
	for (let s = 0; s < t; s++) {
		let t = e[s * 2], c = e[s * 2 + 1], l = Pa(t, c) & n - 1;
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
var Ia = .001, La = 512, Ra = 8, za = 4, Ba = 1e6, Va = 0x38d7ea4c68000;
function Ha(e, t, n, r, i, a, o) {
	let { minX: s, minY: c, cell: l, cols: u, rows: d } = e, f = Math.min(n, i), p = Math.max(n, i), m = Ua(Math.floor((f - a - c) / l), d), h = Ua(Math.floor((p + a - c) / l), d);
	for (let e = m; e <= h; e++) {
		let d = c + e * l, m = Math.min(p, Math.max(f, d - a)), h = Math.max(f, Math.min(p, d + l + a)), g, _;
		n === i ? (g = t, _ = r) : (g = t + (r - t) * Math.min(1, Math.max(0, (m - n) / (i - n))), _ = t + (r - t) * Math.min(1, Math.max(0, (h - n) / (i - n)))), o(e, Ua(Math.floor((Math.min(g, _) - a - s) / l), u), Ua(Math.floor((Math.max(g, _) + a - s) / l), u));
	}
}
function Ua(e, t) {
	return e < 0 ? 0 : e >= t ? t - 1 : e;
}
function Wa(e, t, n, r) {
	let i = 0;
	for (let a = 0; a < e.length && i <= r; a += 4) Ha(t, e[a], e[a + 1], e[a + 2], e[a + 3], n, (e, t, n) => {
		i += n - t + 1;
	});
	return i;
}
function Ga(e, t) {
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
	let l = i - n, u = a - r, d = Math.max(l, u), f = Math.max(o / s, d / La * (1 + 1e-9), d * 1e-12);
	for (;;) {
		let i = {
			minX: n,
			minY: r,
			cell: f,
			cols: Math.max(1, Math.ceil(l / f)),
			rows: Math.max(1, Math.ceil(u / f))
		};
		if (i.cols === 1 && i.rows === 1 || Wa(e, i, t, Ra * s) <= Ra * s) return i;
		f *= 2;
	}
}
function Ka(e) {
	let t = new Float64Array(e.length * 4);
	return e.forEach((e, n) => {
		t[n * 4] = e.p1.x, t[n * 4 + 1] = e.p1.y, t[n * 4 + 2] = e.p2.x, t[n * 4 + 3] = e.p2.y;
	}), t;
}
function qa(e, t = Ia) {
	let n = Ka(e), r = Ga(n, t), i = r.cols * r.rows, a = new Int32Array(i + 1), o = (e, i) => Ha(r, n[e * 4], n[e * 4 + 1], n[e * 4 + 2], n[e * 4 + 3], t, i);
	for (let t = 0; t < e.length; t++) o(t, (e, t, n) => {
		for (let i = t; i <= n; i++) a[e * r.cols + i + 1]++;
	});
	for (let e = 0; e < i; e++) a[e + 1] += a[e];
	let s = new Int32Array(a[i]), c = a.slice(0, i);
	for (let t = 0; t < e.length; t++) o(t, (e, n, i) => {
		for (let a = n; a <= i; a++) s[c[e * r.cols + a]++] = t;
	});
	let { ends: l, count: u } = Fa(n), d = e.length;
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
function Ja(e, t) {
	if (t.length !== e.kept.length) return !1;
	let { coords: n } = e;
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		if (i !== e.kept[r] || !Object.is(i.p1.x, n[r * 4]) || !Object.is(i.p1.y, n[r * 4 + 1]) || !Object.is(i.p2.x, n[r * 4 + 2]) || !Object.is(i.p2.y, n[r * 4 + 3])) return !1;
	}
	return !0;
}
function Ya(e) {
	return Math.abs(e) <= Ba;
}
function Xa(e) {
	return e >= 0 && e <= Va;
}
function Za(e) {
	return e.every((e) => Ya(e.p1.x) && Ya(e.p1.y) && Ya(e.p2.x) && Ya(e.p2.y));
}
var Qa = [];
function $a(e) {
	let t = Qa.findIndex((t) => t.walls === e);
	if (t >= 0) {
		let [n] = Qa.splice(t, 1);
		if (Ja(n, e)) return Qa.unshift(n), n;
	}
	if (!Za(e)) return null;
	let n = qa(e);
	return Qa.unshift(n), Qa.length = Math.min(Qa.length, za), n;
}
// src/core/map/vendor/atlas-lighting/app/vision/gridRays.ts
function eo(e) {
	return e >= 4294967294 ? 1 : e + 1;
}
function to(e, t, n, r) {
	let { scratch: i, walls: a } = e;
	i.call = eo(i.call), i.call === 1 && (i.inReach.fill(0), i.endCall.fill(0));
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
		if (i.inReach[e] === o.call || !(g ? Da(n, t, r) : Oa(n, t, s, r))) return;
		i.inReach[e] = o.call, i.reach[o.reachCount++] = e, n.limited && (o.limited = !0), Aa(n, t) && o.edgeOn.push(e);
		let c = pa(no(o, e * 2), no(o, e * 2 + 1));
		i.from[e] = c.from, i.to[e] = c.to, i.wraps[e] = +!!c.wraps;
	};
	if (t.x - n <= c && t.y - n <= l && t.x + n >= p && t.y + n >= m) for (let e = 0; e < a.length; e++) _(e);
	else Ha(e, t.x, t.y, t.x, t.y, n, (t, n, r) => {
		for (let i = t * d + n; i <= t * d + r; i++) for (let t = e.starts[i]; t < e.starts[i + 1]; t++) _(e.items[t]);
	});
	return o;
}
function no(e, n) {
	let { scratch: r, ends: i, coords: a } = e.grid, o = i[n];
	return r.endCall[o] !== e.call && (r.endCall[o] = e.call, r.endAngle[o] = t(e.origin, {
		x: a[n * 2],
		y: a[n * 2 + 1]
	}), r.endHidden[o] = 0), r.endAngle[o];
}
var ro = {
	t: 0,
	wall: -1
};
function io(e, t, n, r, i, a) {
	ro.t = n, ro.wall = -1, ao(e, t, r, i, a), e.edgeOn.length > 0 && !(r && ro.wall >= 0) && ja(e, t, i, a, ro);
}
function ao(e, t, n, r, i) {
	let { grid: a, origin: o } = e, { scratch: s, walls: c, minX: l, minY: u, cell: d, cols: f, rows: p, starts: m, items: h } = a, g = ro.t, _ = 0, v = Infinity, y = l + f * d, b = u + p * d;
	if (r !== 0) {
		let e = (l - o.x) / r, t = (y - o.x) / r;
		_ = Math.max(_, Math.min(e, t)), v = Math.min(v, Math.max(e, t));
	} else if (o.x < l || o.x > y) return;
	if (i !== 0) {
		let e = (u - o.y) / i, t = (b - o.y) / i;
		_ = Math.max(_, Math.min(e, t)), v = Math.min(v, Math.max(e, t));
	} else if (o.y < u || o.y > b) return;
	if (_ > v || _ > g) return;
	s.walk = eo(s.walk), s.walk === 1 && s.seen.fill(0);
	let x = s.walk, S = Math.min(f - 1, Math.max(0, Math.floor((o.x + r * _ - l) / d))), C = Math.min(p - 1, Math.max(0, Math.floor((o.y + i * _ - u) / d))), w = r > 0 ? 1 : r < 0 ? -1 : 0, T = i > 0 ? 1 : i < 0 ? -1 : 0;
	for (;;) {
		let a = C * f + S;
		for (let l = m[a]; l < m[a + 1]; l++) {
			let a = h[l];
			if (s.seen[a] === x || (s.seen[a] = x, s.inReach[a] !== e.call || !ha(s.from[a], s.to[a], s.wraps[a] === 1, t))) continue;
			let u = c[a], d = dt(o, r, i, u.p1, u.p2);
			if (d < ro.t && (ro.t = d, ro.wall = a, n)) return;
		}
		let g = w > 0 ? (l + (S + 1) * d - o.x) / r : w < 0 ? (l + S * d - o.x) / r : Infinity, _ = T > 0 ? (u + (C + 1) * d - o.y) / i : T < 0 ? (u + C * d - o.y) / i : Infinity, v = Math.min(g, _);
		if (ro.t < v * .999999999 || (g <= _ ? S += w : C += T, S < 0 || S >= f || C < 0 || C >= p)) return;
	}
}
function oo(e, t, n, r = Math.cos(t), i = Math.sin(t)) {
	return io(e, t, n, !1, r, i), {
		t: ro.t,
		wall: ro.wall
	};
}
function so(e, t, n) {
	return co(e, t, n, Math.cos(t), Math.sin(t)) >= 0;
}
function co(e, t, n, r, i) {
	return io(e, t, n, !0, r, i), ro.t < n ? ro.wall : -1;
}
function lo(e, t, n, r, i, a) {
	let { scratch: o, walls: s } = e.grid;
	return o.inReach[t] !== e.call || !ha(o.from[t], o.to[t], o.wraps[t] === 1, n) ? !1 : dt(e.origin, r, i, s[t].p1, s[t].p2) < a;
}
function uo(e, t, n, r) {
	let { grid: i } = e, { scratch: a, walls: o, cols: s, starts: c, items: l } = i;
	a.walk = eo(a.walk), a.walk === 1 && a.seen.fill(0);
	let u = a.walk, d = [];
	return Ha(i, t.x, t.y, n.x, n.y, r, (i, f, p) => {
		for (let m = i * s + f; m <= i * s + p; m++) for (let i = c[m]; i < c[m + 1]; i++) {
			let s = l[i];
			a.seen[s] !== u && (a.seen[s] = u, a.inReach[s] === e.call && fo(t, n, o[s], r) && d.push(s));
		}
	}), d;
}
function fo(e, t, n, r) {
	let { p1: i, p2: a } = n, o = (e, t, n) => (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x), s = o(e, t, i), c = o(e, t, a), l = o(i, a, e), u = o(i, a, t);
	if ((s > 0 && c < 0 || s < 0 && c > 0) && (l > 0 && u < 0 || l < 0 && u > 0)) return !0;
	let d = r * r;
	return We(i, e, t) <= d || We(a, e, t) <= d || We(e, i, a) <= d || We(t, i, a) <= d;
}
// src/core/map/vendor/atlas-lighting/app/vision/hiddenEnds.ts
var po = 64, mo = 2 * Math.PI / po;
function ho(e) {
	return {
		boundary: e,
		last: new Int32Array(po).fill(-1)
	};
}
function go(e, t, n, r, i) {
	let { origin: a, radius: o } = e, s = Math.min(o, Math.hypot(t - a.x, n - a.y) * .999999999);
	if (!i) return so(e, r, s);
	let c = Math.cos(r), l = Math.sin(r), u = Math.min(63, Math.max(0, Math.floor((r + Math.PI) / mo)));
	for (let t of [
		i.boundary[u],
		i.boundary[(u + 1) % po],
		i.last[u]
	]) if (t >= 0 && lo(e, t, r, c, l, s)) return !0;
	let d = co(e, r, s, c, l);
	return d >= 0 && (i.last[u] = d), d >= 0;
}
var _o = 1e-5;
function vo(e) {
	return -Math.PI + 2 * Math.PI * e / 64;
}
function yo(e) {
	let t = e.length, n = new Float64Array(3 * t), r = 0, i = 0, a = 0;
	for (let o = 0; o < n.length; o++) {
		let s = r < t ? e[r] - _o : Infinity, c = i < t ? e[i] : Infinity, l = a < t ? e[a] + _o : Infinity;
		s <= c && s <= l ? (n[o] = s, r++) : c <= l ? (n[o] = c, i++) : (n[o] = l, a++);
	}
	return n;
}
function bo(e, t, n, r) {
	let i = yo(e.subarray(0, t).sort()), a = yo(n.subarray(0, r).sort()), o = 64 + i.length + a.length, s = new Float64Array(o), c = new Uint32Array(o), l = new Uint8Array(o), u = 0, d = 0, f = 0, p = 0;
	for (let e = 0; e < o; e++) {
		let e = d < 64 ? vo(d) : Infinity, t = f < i.length ? i[f] : Infinity, n = p < a.length ? a[p] : Infinity, r, o;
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
function xo(e, t, n) {
	return t.wall < 0 || n.wall < 0 || !(t.t < e.radius) || !(n.t < e.radius) ? !1 : e.grid.walls[t.wall] === e.grid.walls[n.wall];
}
function So(e, t, n) {
	return !n && e >= -Math.PI && e <= Math.PI && t >= -Math.PI && t <= Math.PI;
}
function Co(e, t, n) {
	let { scratch: r } = e.grid;
	return e.edgeOn.every((e) => {
		let i = r.from[e] - 2 * fa, a = r.to[e] + 2 * fa;
		return r.wraps[e] === 1 ? n < i && t > a : n < i || t > a;
	});
}
function wo(e, t, n, r) {
	let i = uo(e, t, n, Ia);
	return i.includes(r) || i.push(r), i;
}
function To(e, t, n, r = Math.cos(n), i = Math.sin(n)) {
	let { origin: a, radius: o, grid: s } = e, { scratch: c, walls: l } = s, u = o;
	for (let e of t) {
		if (!ha(c.from[e], c.to[e], c.wraps[e] === 1, n)) continue;
		let t = l[e];
		u = Math.min(u, dt(a, r, i, t.p1, t.p2));
	}
	return u;
}
// src/core/map/vendor/atlas-lighting/app/vision/culledSweep.ts
function Eo(e, t, n, r) {
	if (!Ya(e.x) || !Ya(e.y) || !Xa(t)) return null;
	let i = $a(n);
	if (!i) return null;
	let a = to(i, e, t, r);
	if (a.limited) return null;
	let o = Array.from({ length: 64 }, (e, n) => oo(a, vo(n), t)), s = Oo(a, Do(a, ho(Int32Array.from(o, (e) => e.wall))), o);
	return ko(a, s), jo(e, s);
}
function Do(e, t) {
	let { grid: n, origin: r, reachCount: i } = e, { scratch: a, coords: o, ends: s } = n, c = new Float64Array(2 * i), l = new Float64Array(2 * i), u = 0, d = 0;
	for (let n = 0; n < i; n++) {
		let i = a.reach[n];
		for (let n = i * 2; n <= i * 2 + 1; n++) {
			let i = o[n * 2], f = o[n * 2 + 1];
			if (i === r.x && f === r.y) continue;
			let p = no(e, n), m = s[n];
			a.endHidden[m] === 0 && (a.endHidden[m] = go(e, i, f, p, t) ? 1 : 2), a.endHidden[m] === 1 ? l[d++] = p : c[u++] = p;
		}
	}
	return bo(c, u, l, d);
}
function Oo(e, t, n) {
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
		let u = s < 64 && a === vo(s) ? n[s++] : oo(e, a, e.radius, c, l);
		o.reach[t] = u.t, o.wall[t] = u.wall;
	}
	return o;
}
function ko(e, t) {
	let { cast: n, length: r } = t.plan, i = 0;
	for (; !n[i];) i++;
	let a = i;
	do {
		let o = a + 1;
		for (; o < r && !n[o];) o++;
		o >= r && (o = i), Ao(e, t, a, o), a = o;
	} while (a !== i);
}
function Ao(e, t, n, r) {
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
		if (xo(e, p, m) && So(o[n], o[t], t < n) && Co(e, o[n], o[t])) {
			let r = wo(e, {
				x: i.x + c[n] * p.t,
				y: i.y + l[n] * p.t
			}, {
				x: i.x + c[t] * m.t,
				y: i.y + l[t] * m.t
			}, p.wall >= 0 ? p.wall : m.wall);
			for (let i = (n + 1) % s; i !== t; i = (i + 1) % s) u[i] = To(e, r, o[i], c[i], l[i]);
			continue;
		}
		let h = (n + 1 + Math.floor((r - 1) / 2)) % s, g = oo(e, o[h], a, c[h], l[h]);
		u[h] = g.t, d[h] = g.wall, f.push(n, h, h, t);
	}
}
function jo(e, { plan: t, dx: n, dy: r, reach: i }) {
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
var Mo = 64, No = 1e-5;
function Po(e, t, n, r) {
	let i = n * n;
	return e.filter((e) => Oa(e, t, i, r));
}
function Fo(e, t, n, r, i) {
	let a = Eo(e, t, n, i) ?? Lo(e, t, n, i).polygon;
	return r && r.angle < 2 * Math.PI ? ia(e, a, r) : a;
}
function Io(e, t, n, r) {
	return Lo(e, t, n, r, !0);
}
function Lo(e, n, r, i, a = !1) {
	let o = Po(r, e, n, i), s = o.some((e) => e.limited), c = [], l = [], u = [];
	for (let e = 0; e < Mo; e++) u.push(-Math.PI + 2 * Math.PI * e / Mo);
	for (let n of o) for (let r of [n.p1, n.p2]) {
		if (r.x === e.x && r.y === e.y) continue;
		let n = t(e, r);
		u.push(n - No, n, n + No);
	}
	let d = s ? ki(o.filter((e) => e.limited)) : null;
	if (d) for (let n of [...Li(o), ...d.points]) {
		let r = t(e, n);
		u.push(r - No, r, r + No);
	}
	u.sort((e, t) => e - t);
	let f = ma(e, o), p = f.filter((e) => e.wraps), m = f.filter((e) => !e.wraps).sort((e, t) => e.from - t.from), h = 0, g = [];
	return {
		polygon: u.map((t) => {
			for (; h < m.length && m[h].from <= t + 1e-4;) g.push(m[h++]);
			g = g.filter((e) => e.to >= t - fa);
			let r = Math.cos(t), i = Math.sin(t), o = n;
			c.length = 0;
			let s = (n) => {
				if (d && n.limited) {
					let t = Fi(e, r, i, n);
					t && c.push(t);
				} else o = Math.min(o, vt(e, t, n.p1, n.p2));
			};
			for (let e of g) s(e.wall);
			for (let e of p) ga(e, t) && s(e.wall);
			let u = d ? Ii(c, d) : null, f = null;
			if (u !== null && u.t < o && (o = u.t, f = u.walls), a) {
				let e = c.reduce((e, t) => t.t < e.t ? t : e, Ro);
				e.t >= n ? (o = n, f = null) : e.t > o && (o = e.t, f = c.filter((t) => t.t === e.t).map((e) => e.wall));
			}
			return l.push(f), {
				x: e.x + r * o,
				y: e.y + i * o
			};
		}),
		stops: l
	};
}
var Ro = { t: Infinity };
function zo(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let a = t[r], o = t[i];
		a.y > e.y != o.y > e.y && e.x < (o.x - a.x) * (e.y - a.y) / (o.y - a.y) + a.x && (n = !n);
	}
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightArea.ts
function Bo(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let { x: a, y: o } of e) t = Math.min(t, a), n = Math.min(n, o), r = Math.max(r, a), i = Math.max(i, o);
	return [
		t,
		n,
		r - t,
		i - n
	];
}
function Vo(e, t) {
	let n = 0;
	for (let r of e) n = Math.max(n, Math.hypot(r.x - t.x, r.y - t.y));
	return n;
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightingObjects.ts
var Ho = /* @__PURE__ */ new WeakMap(), Uo = (e) => typeof e == "number" && Number.isFinite(e);
function Wo(e) {
	return ei(e) ? (Ho.has(e) || Ho.set(e, Go(e)), Ho.get(e) ?? null) : null;
}
function Go(e) {
	let t = (e) => ei(e) && Uo(e.x) && Uo(e.y);
	if (typeof e.id != "string" || !t(e.p1) || !t(e.p2)) return null;
	let { locked: n, blocks: r, limited: i, ...a } = e, o = (e) => e === void 0 || e === !0, s = r === "sight" || r === "light" || r === "movement";
	return o(n) && i === void 0 && (r === void 0 || s) ? e : {
		...a,
		...n === !0 && { locked: n },
		...s && { blocks: r }
	};
}
// src/core/map/vendor/atlas-lighting/app/vision/wallList.ts
var Ko = /* @__PURE__ */ new WeakMap();
function qo(e) {
	let t = Ko.get(e);
	return t || (t = Object.values(e).flatMap((e) => Wo(e) ?? []), Ko.set(e, t)), t;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEnds.ts
var Jo = 10;
function Yo(e, t, n, { skip: r, avoid: i = [], also: a = [] } = {}) {
	let o = qo(t).flatMap((e) => r?.has(e.id) ? [] : [e.p1, e.p2]), s = null, c = Jo / n;
	for (let t of [...o, ...a]) {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		n <= c && !i.some((e) => Zo(e, t)) && (c = n, s = t);
	}
	return s ? {
		x: s.x,
		y: s.y
	} : null;
}
function Xo(e, t) {
	return qo(t).flatMap((t) => [...Zo(t.p1, e) ? [{
		wallId: t.id,
		end: "p1"
	}] : [], ...Zo(t.p2, e) ? [{
		wallId: t.id,
		end: "p2"
	}] : []]);
}
function Zo(e, t) {
	return Math.abs(e.x - t.x) < 2 && Math.abs(e.y - t.y) < 2;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEdits.ts
function Qo(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = n * n + r * r;
	return i === 0 ? null : ((t.x - e.p1.x) * n + (t.y - e.p1.y) * r) / i;
}
function $o(e, t) {
	if (e.length <= 2) return [...e];
	let n = e[0], r = e[e.length - 1], i = 0, a = 0;
	for (let t = 1; t < e.length - 1; t++) {
		let o = Math.sqrt(We(e[t], n, r));
		o > i && (i = o, a = t);
	}
	if (i <= t) return [n, r];
	let o = $o(e.slice(0, a + 1), t), s = $o(e.slice(a), t);
	return [...o.slice(0, -1), ...s];
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallJoints.ts
var es = Math.sin(Math.PI / 180);
function ts(e) {
	let { id: t, kind: n, ...r } = e;
	return r;
}
function ns(e, t, n) {
	let r = Zo(t.p1, n) ? t.p2 : t.p1;
	return Zo(e.p2, n) ? {
		...e,
		p2: r
	} : {
		...e,
		p1: r
	};
}
function rs(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(n, r) * Math.hypot(i, a);
	return o > 0 && Math.abs(n * a - r * i) / o < es;
}
function is(e, t) {
	let n = e[t];
	if (!n || n.type !== "door" && n.type !== "secret-door") return null;
	let { closed: r, locked: i, ...a } = ts(n), o = {
		...a,
		type: "solid"
	}, s = [t];
	for (let r of [n.p1, n.p2]) {
		let n = Xo(r, e).filter((e) => e.wallId !== t), i = n.length === 1 ? e[n[0].wallId] : void 0;
		i && i.type === "solid" && rs(i, o) && (o = ns(ts(i), o, r), s.push(i.id));
	}
	return {
		remove: s,
		add: [o]
	};
}
// src/core/map/wall-edits.ts
var as = () => ({
	create: [],
	update: [],
	remove: []
}), os = [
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
], ss = {
	door: 0,
	ds: 0,
	move: 20,
	sight: 20,
	light: 20,
	sound: 20,
	dir: 0
};
function cs(e, t) {
	return e === "door" ? {
		...ss,
		door: 1
	} : e === "secret" ? {
		...ss,
		door: 2
	} : e === "window" ? {
		...ss,
		sight: 30,
		light: 30,
		threshold: {
			light: 2 * t,
			sight: 2 * t,
			attenuation: !0
		}
	} : e === "terrain" ? {
		...ss,
		sight: 10,
		light: 10,
		sound: 10
	} : e === "oneway" ? {
		...ss,
		dir: 1
	} : e === "ethereal" ? {
		...ss,
		move: 0,
		sound: 0
	} : { ...ss };
}
var ls = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), us = (e, t) => [
	e.x,
	e.y,
	t.x,
	t.y
];
function ds(e, t, n, r, i) {
	let a = e.map(ls);
	return a.slice(1).flatMap((e, o) => {
		let s = a[o];
		return s.x === e.x && s.y === e.y ? [] : [{
			_id: r(),
			c: us(s, e),
			...cs(t, n),
			...i ? { levels: [i] } : {}
		}];
	});
}
function fs(e, t) {
	return e.map((e) => {
		let n = e.c[2] - e.c[0], r = e.c[3] - e.c[1], i = t === "left" ? {
			x: r,
			y: -n
		} : {
			x: -r,
			y: n
		}, a = A({
			...e,
			dir: 1
		});
		return {
			...e,
			dir: a && a.x * i.x + a.y * i.y > 0 ? 1 : 2
		};
	});
}
var ps = (e, t) => $o(e, t), ms = (e, t = "solid") => {
	let n = Ae(e);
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
}, hs = (e, t = () => "solid") => Object.fromEntries(e.flatMap((e) => {
	let n = ms(e, t(e));
	return n ? [[e._id, n]] : [];
})), gs = (e, t, n, r = []) => Yo(t, hs(e), n, { also: r });
function _s(e, t, n) {
	let r = null, i = n;
	for (let n of e) {
		let e = ms(n);
		if (!e) continue;
		let a = Math.max(0, Math.min(1, Qo(e, t) ?? 0)), o = {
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
var vs = (e, t) => {
	let n = L(e).levels, r = L(t).levels;
	return !n.length || !r.length || n.some((e) => r.includes(e));
};
function ys(e) {
	let { _id: t, c: n, door: r, ds: i, animation: a, doorSound: o, ...s } = e, { door: c, ds: l, levels: u, ...d } = L(e), f = (e) => Array.isArray(e) ? e.map(f) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, f(e[t])])) : e;
	return JSON.stringify(f({
		...s,
		...d,
		levels: [...u].sort()
	}));
}
var bs = (e) => ({
	x: e.c[2] - e.c[0],
	y: e.c[3] - e.c[1]
}), xs = (e, t) => {
	let n = bs(e), r = bs(t), i = Math.hypot(n.x, n.y) * Math.hypot(r.x, r.y);
	return i > 0 && Math.abs(n.x * r.y - n.y * r.x) / i < Math.sin(Math.PI / 180);
};
function Ss(e, t, n) {
	let r = e.find((e) => e._id === t), i = as();
	if (!r || !ms(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || vs(e, r)), o = hs(a), s = o[t], c = [s.p1, s.p2].flatMap((e) => {
		let n = Xo(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)).filter((e) => xs(e, r));
		return n.length ? [n] : [];
	});
	if (!c.length) return {
		...i,
		remove: [t]
	};
	let l = (e) => !L(e).door && !n.has(e._id) && ys(e) === ys(r) && (!L(r).dir || bs(e).x * bs(r).x + bs(e).y * bs(r).y > 0), { animation: u, doorSound: d, ...f } = r, p = {
		...f,
		door: 0,
		ds: 0
	};
	if (n.has(t) || !c.every((e) => e.length === 1 && l(e[0]))) return {
		...i,
		update: [p]
	};
	let m = new Set(c.map((e) => e[0]._id)), h = is(hs(a, (e) => m.has(e._id) ? "solid" : "door"), t), g = a.find((e) => e._id === h.remove.find((e) => e !== t)), _ = h.add[0];
	return {
		create: [],
		update: [{
			...g,
			c: us(_.p1, _.p2)
		}],
		remove: h.remove.filter((e) => e !== g._id)
	};
}
function Cs(e, t, n) {
	let r = ls(n), i = as();
	for (let { wallId: n, end: a } of Xo(t, hs(e))) {
		let t = e.find((e) => e._id === n), o = [...t.c];
		if (o.splice(a === "p1" ? 0 : 2, 2, r.x, r.y), Zo({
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
var ws = (e) => ({
	...e,
	dir: L(e).dir === 1 ? 2 : 1
}), Ts = (e) => Math.hypot(e.c[2] - e.c[0], e.c[3] - e.c[1]);
function Es(e, t, n) {
	let r = ms(e);
	if (!r) return null;
	let i = r.p2.x - r.p1.x, a = r.p2.y - r.p1.y, o = (e) => ls({
		x: r.p1.x + e * i,
		y: r.p1.y + e * a
	}), s = Math.max(0, Math.min(1, Qo(r, t) ?? 0));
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
function Ds(e, t, n) {
	let r = Es(e, t, null);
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
function Os(e, t, n) {
	let r = Xo(t, hs(e));
	if (r.length !== 2) return { error: "junction" };
	let [i, a] = r.map((t) => e.find((e) => e._id === t.wallId));
	if (n.has(i._id) && n.has(a._id)) return { error: "noted" };
	let o = n.has(i._id) ? i : n.has(a._id) ? a : Ts(i) >= Ts(a) ? i : a, s = o === i ? a : i, c = (e) => r.find((t) => t.wallId === e._id).end, l = (e) => c(e) === "p1" ? [e.c[2], e.c[3]] : [e.c[0], e.c[1]], u = c(o) === "p1" ? [...l(s), ...l(o)] : [...l(o), ...l(s)], d = (e, t) => {
		let n = L(e).dir;
		return !n || t ? n : 3 - n;
	}, f = ys(i) === ys(a) && L(i).door === L(a).door && L(i).ds === L(a).ds, p = (e, t) => ({
		...e,
		dir: d(e, t)
	}), m = p(o, !0), h = p(s, c(s) !== c(o));
	return (ys(m) !== ys(h) || L(m).door !== L(h).door || L(m).ds !== L(h).ds) && (!f || L(i).dir) || u[0] === u[2] && u[1] === u[3] ? { error: "differs" } : {
		create: [],
		update: [{
			...o,
			c: u
		}],
		remove: [s._id]
	};
}
function ks(e, t, n) {
	let r = e.find((e) => e._id === t), i = as();
	if (!r || !ms(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || vs(e, r)), o = hs(a), s = o[t], c = [s.p1, s.p2].map((e) => Xo(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)));
	if (!c[0].length && !c[1].length) return {
		...i,
		remove: [t]
	};
	let [l, u] = c.map((e) => e.length === 1 && xs(e[0], r) ? e[0] : null), { threshold: d, ...f } = r, p = {
		...f,
		...cs("wall", 0)
	};
	if (n.has(t) || !l || !u || L(l).door || L(u).door || ys(l) !== ys(u) || n.has(l._id) && n.has(u._id)) return {
		...i,
		update: [p]
	};
	let m = n.has(l._id) ? l : n.has(u._id) ? u : Ts(l) >= Ts(u) ? l : u, h = m === l ? u : l, g = (e, t) => Math.hypot(e.c[0] - t.x, e.c[1] - t.y) > Math.hypot(e.c[2] - t.x, e.c[3] - t.y) ? [e.c[0], e.c[1]] : [e.c[2], e.c[3]], _ = m === l ? s.p1 : s.p2, v = m === l ? s.p2 : s.p1, y = g(m, _), b = g(h, v), x = y[0] === m.c[0] && y[1] === m.c[1];
	return {
		create: [],
		update: [{
			...m,
			c: x ? [...y, ...b] : [...b, ...y]
		}],
		remove: [t, h._id]
	};
}
function As(e) {
	let t = L(e), n = (e) => [
		e.door,
		e.move,
		e.sight,
		e.light,
		e.sound,
		+!!e.dir
	].join();
	return os.find((e) => n(L(cs(e.id, 0))) === n(t))?.id ?? null;
}
function js(e, t) {
	let n = e.find((e) => e._id === t), r = hs(e);
	if (!n || !r[t]) return n ? [t] : [];
	let i = (e) => `${Oe(e)}|${de(e)}`, a = [t], o = new Set(a);
	for (let s of [r[t].p1, r[t].p2]) {
		let c = t, l = s;
		for (;;) {
			let t = Xo(l, r);
			if (t.length !== 2) break;
			let s = t.find((e) => e.wallId !== c), u = s && e.find((e) => e._id === s.wallId);
			if (!u || o.has(u._id) || i(u) !== i(n)) break;
			o.add(u._id), a.push(u._id), c = u._id, l = s.end === "p1" ? r[u._id].p2 : r[u._id].p1;
		}
	}
	return a;
}
// src/core/map/wall-door.ts
var Ms = {
	junction: "这里有岔口，门要避开它",
	opening: "这里已经有门窗，用【选择】改",
	noted: "这段墙挂着笔记，先解除或换个地方",
	differs: "这几段墙的设置不一样",
	apart: "两头要在同一串墙上",
	unclear: "这样放会和墙叠在一起，沿着墙拖，或换个地方"
}, Ns = (e, t) => Math.hypot(t.x - e.x, t.y - e.y), Ps = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
}), Fs = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), Is = (e) => Object.fromEntries(e.flatMap((e) => {
	let t = Ae(e);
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
})), Ls = (e, t, n) => {
	let r = t.x - e.x, i = t.y - e.y, a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((n.x - e.x) * r + (n.y - e.y) * i) / a)) : 0;
	return {
		t: o,
		d: Math.hypot(n.x - e.x - o * r, n.y - e.y - o * i)
	};
};
function Rs(e, t, n) {
	let r = new Map(e.map((e) => [e._id, e])), i = t[n], a = /* @__PURE__ */ new Set([n]), o = !1, s = (e, n) => {
		let i = [];
		for (;;) {
			let s = Xo(e, t);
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
			let t = Ns(e.from, e.to), n = {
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
var zs = (e, t) => {
	let n = e.closed ? (t % e.total + e.total) % e.total : Math.max(0, Math.min(e.total, t)), r = e.links.find((e) => n <= e.s + e.len) ?? e.links.at(-1);
	return {
		p: Ps(r.from, r.to, r.len ? (n - r.s) / r.len : 0),
		link: r
	};
};
function Bs(e, t) {
	let n = {
		s: 0,
		d: Infinity
	};
	for (let r of e.links) {
		let e = Ls(r.from, r.to, t);
		e.d < n.d && (n = {
			s: r.s + e.t * r.len,
			d: e.d
		});
	}
	return n;
}
var Vs = (e, t, n, r) => e.flatMap((e) => {
	let i = t[e._id], a = i ? Ls(i.p1, i.p2, n).d : Infinity;
	return a <= r ? [{
		w: e,
		d: a
	}] : [];
}).sort((e, t) => e.d - t.d).map((e) => e.w);
function Hs(e, t, n, r, i, a) {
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
			from: zs(e, t).p,
			to: zs(e, n).p
		}
	};
	if (!a) {
		let e = l[0], r = l.at(-1);
		t - e.s < o && (t = e.s), r.s + r.len - n < o && (n = r.s + r.len);
	}
	l = s.filter((e) => e.s + e.len > t + c && e.s < n - c);
	let u = Fs(zs(e, t).p), d = Fs(zs(e, n).p), f = {
		from: u,
		to: d
	}, p = (e) => ({
		error: e,
		ghost: f
	});
	if (l.some((e) => L(e.w).door || Oe(e.w) === "window")) return p(i.limited && l.some((e) => L(e.w).door === 2) ? "differs" : "opening");
	let m = (e) => {
		let t = e.w.c, n = Math.hypot(t[0] - e.from.x, t[1] - e.from.y) < 1, r = L(e.w).dir;
		return {
			...e.w,
			dir: !r || n ? r : 3 - r
		};
	};
	if (new Set(l.map((e) => ys(m(e)))).size > 1) return p("differs");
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
		let r = [t - e.s > .5 ? [e.from, u] : null, e.s + e.len - n > .5 ? [d, e.to] : null].filter((e) => !!e).filter(([e, t]) => e.x !== t.x || e.y !== t.y).sort((e, t) => Ns(t[0], t[1]) - Ns(e[0], e[1]));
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
	let b = cs(r, i.distance), x = r === "window" ? {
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
			...l.slice(1).map((e) => Fs(e.from)),
			d
		]
	};
}
function Us(e, t, n, r) {
	let i = Is(e);
	if ("run" in t) {
		let a = t.run.filter((e) => i[e]);
		if (!a.length) return null;
		let o = Rs(e, i, a[0]), s = new Set(a), c = o.links.flatMap((e, t) => s.has(e.w._id) ? [t] : []), l = o.links[c[0]], u = o.links[c.at(-1)], d = {
			from: Fs(l.from),
			to: Fs(u.to)
		}, f = c.filter((e, t) => t > 0 && e !== c[t - 1] + 1).length, p = o.closed && f === 1 && c[0] === 0 && c.at(-1) === o.links.length - 1;
		if (c.length !== s.size || f && !p) return {
			error: "apart",
			ghost: d
		};
		if (!p) return Hs(o, l.s, u.s + u.len, n, r, !0);
		let m = c.findIndex((e, t) => t > 0 && e !== c[t - 1] + 1), h = o.links[c[m]], g = o.links[c[m - 1]];
		return Hs(o, h.s - o.total, g.s + g.len, n, r, !0);
	}
	if ("at" in t) {
		let a = Vs(e, i, t.at, r.tolerance)[0];
		if (!a) return null;
		let o = Rs(e, i, a._id), s = Bs(o, t.at).s, c = r.width, l = s - c / 2, u = s + c / 2;
		if (r.grid) {
			let e = (e) => {
				let { p: t, link: n } = zs(o, e), i = Es(n.w, t, r.grid);
				return i ? n.s + Ns(n.from, i) : e;
			}, t = e(l), n = e(u), i = (e, t) => Ns(zs(o, e).p, zs(o, t).p);
			n - t > 1 && i(t, n) >= Math.min(c, i(l, u) * 1.2) * .75 && ([l, u] = [t, n]);
		}
		if (o.total <= u - l) return Hs(o, 0, o.total, n, r, !0);
		if (!o.closed) {
			let e = u - l, t = e / 10;
			if (l < -t && o.head || u > o.total + t && o.tail) return {
				error: "junction",
				ghost: {
					from: Fs(zs(o, l).p),
					to: Fs(zs(o, u).p)
				}
			};
			l < 0 && ([l, u] = [0, e]), u > o.total && ([l, u] = [o.total - e, o.total]);
		}
		for (let e = 0; e < 12 && Ns(zs(o, l).p, zs(o, u).p) < c * .6; e++) {
			let e = l - c * .05, t = u + c * .05;
			if (o.closed ? t - e >= o.total / 2 : e < 0 || t > o.total) break;
			l = e, u = t;
		}
		return Hs(o, l, u, n, r, !1);
	}
	return Ws(e, i, t.from, t.to, n, r);
}
function Ws(e, t, n, r, i, a) {
	let o = Ns(n, r), s = {
		from: Fs(n),
		to: Fs(r)
	};
	if (o < 1) return {
		error: "unclear",
		ghost: s
	};
	let c = (n) => Vs(e, t, n, a.tolerance).length > 0, l = a.tolerance * 1.5 / o, u = !1;
	for (let e = l; e <= 1 - l && !u; e += Math.max(l / 4, .001)) u = c(Ps(n, r, e));
	let d = Vs(e, t, n, a.tolerance), f = Vs(e, t, r, a.tolerance), p = Object.values(t).flatMap((e) => [e.p1, e.p2]), m = (e) => p.find((t) => Ns(t, e) <= a.tolerance) ?? null;
	for (let s of d) {
		let c = Rs(e, t, s._id), l = Bs(c, n), d = Bs(c, r);
		if (l.d > a.tolerance || d.d > a.tolerance) continue;
		let [f, p] = l.s <= d.s ? [l.s, d.s] : [d.s, l.s];
		if (c.closed && p - f > c.total / 2 && ([f, p] = [p - c.total, f]), !u && (p - f > o * 2 || m(n) && m(r) && Xo(m(n), t).length === 1 && Xo(m(r), t).length === 1) || p - f < 1) continue;
		let h = (e) => {
			let { link: t } = zs(c, e), n = ((e - t.s) % c.total + c.total) % c.total;
			return n < a.tolerance ? e - n : t.len - n < a.tolerance ? e + t.len - n : e;
		};
		return Hs(c, h(f), h(p), i, a, !1);
	}
	if (u) return {
		error: d.length && f.length ? "apart" : "unclear",
		ghost: s
	};
	let h = (e, t) => t.length > 0 && !m(e);
	if (!d.some((n) => Bs(Rs(e, t, n._id), r).d <= a.tolerance) && h(n, d) && h(r, f)) return {
		error: "apart",
		ghost: s
	};
	let g = m(n) ?? n, _ = m(r) ?? r, v = ds([g, _], i, a.distance, a.newId);
	return v.length ? {
		edit: {
			create: v,
			update: [],
			remove: []
		},
		door: {
			from: Fs(g),
			to: Fs(_)
		}
	} : {
		error: "unclear",
		ghost: s
	};
}
function Gs(e, t, n, r, i) {
	let a = e.find((e) => e._id === t);
	if (!a) return null;
	let [o, s, c, l] = a.c, u = Is(e), d = [{
		x: o,
		y: s
	}, {
		x: c,
		y: l
	}].flatMap((n) => Xo(n, u).filter((e) => e.wallId !== t).map((t) => e.find((e) => e._id === t.wallId))).find((e) => !L(e).door && Oe(e) !== "window");
	if (!d) return null;
	let f = L(a).door === 2 ? "secret" : L(a).door === 1 ? "door" : "window", p = "\0door", m = {
		...structuredClone(d),
		_id: p,
		c: [...a.c]
	}, h = e.map((e) => e._id === t ? m : e), g = Is(h);
	if (!Vs(h, g, r, i.tolerance).length) return null;
	let _ = Rs(h, g, p), v = _.links.find((e) => e.w._id === p), y = Ns(v.from, n) <= Ns(v.to, n), b = y ? v.s : v.s + v.len, x = y ? _.links.filter((e) => e.s >= v.s - 1e-6) : _.links.filter((e) => e.s <= v.s + 1e-6), S = _.closed ? _.links.filter((e) => !x.includes(e)).map((e) => ({
		...e,
		s: e.s + (y ? _.total : -_.total)
	})) : [], C = Bs({
		..._,
		links: [...x, ...S]
	}, r);
	if (C.d > i.tolerance) return null;
	let w = Math.min(b, C.s), T = Math.max(b, C.s);
	if (T - w > Math.max(v.len, Ns(n, r)) * 2) return {
		error: "unclear",
		ghost: {
			from: Fs(n),
			to: Fs(r)
		}
	};
	let E = Hs(_, w, T, f, i, !0);
	if ("error" in E) return E;
	let D = (e, t) => e.c[0] === t.x && e.c[1] === t.y || e.c[2] === t.x && e.c[3] === t.y, O = [...E.edit.create, ...E.edit.update], k = O.find((e) => D(e, E.door.from) && D(e, E.door.to) && !!(L(e).door || Oe(e) === "window")), ee = {
		...structuredClone(a),
		c: k.c
	}, te = new Set(e.map((e) => e._id)), ne = new Set(E.edit.remove), re = O.filter((e) => e !== k).map((e) => e._id === p ? {
		...e,
		_id: i.newId()
	} : e), A = re.find((e) => !te.has(e._id) && ys(e) === ys(d));
	if (A) {
		let n = [...e.filter((e) => e._id !== t && !ne.has(e._id) && !re.some((t) => t._id === e._id)), ...re], r = (e, t) => n.filter((n) => D(n, {
			x: e,
			y: t
		})).length > 2, a = n.find((e) => e !== A && !L(e).door && Oe(e) !== "window" && !i.noted.has(e._id) && ys(e) === ys(A) && xs(e, A) && [0, 2].some((t) => D(A, {
			x: e.c[t],
			y: e.c[t + 1]
		}) && !r(e.c[t], e.c[t + 1])));
		if (a) {
			let e = [0, 2].find((e) => D(A, {
				x: a.c[e],
				y: a.c[e + 1]
			})), t = A.c[0] === a.c[e] && A.c[1] === a.c[e + 1] ? [A.c[2], A.c[3]] : [A.c[0], A.c[1]], n = {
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
			re = [...re.filter((e) => e !== A && e._id !== a._id), n];
		}
	}
	return {
		door: E.door,
		path: E.path,
		edit: {
			update: [ee, ...re.filter((e) => te.has(e._id))],
			create: re.filter((e) => !te.has(e._id)),
			remove: E.edit.remove.filter((e) => e !== p && e !== t)
		}
	};
}
// src/core/map/move-cost.ts
var Ks = "difficultTerrain", qs = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Js(e) {
	if (!qs(e) || !Array.isArray(e.behaviors)) return null;
	let t = {};
	for (let n of e.behaviors) if (qs(n) && n.type === "modifyMovementCost" && n.disabled !== !0 && qs(n.system) && qs(n.system.difficulties)) for (let [e, r] of Object.entries(n.system.difficulties)) typeof r == "number" && Number.isFinite(r) && (t[e] = Math.max(t[e] ?? 0, r));
	return Object.values(t).some((e) => e !== 1) ? t : null;
}
function Ys(e, t, n) {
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
function Xs(e, t, n, r) {
	let i = null;
	for (let a of e) {
		let e = a.by ? a.by[n] : r ? void 0 : 2;
		e !== void 0 && Ys(a.polygons, t.x, t.y) && (i = i === null ? e : Math.max(i, e));
	}
	return i ?? 1;
}
// src/core/map/vendor/atlas-lighting/app/online/movement/wallCollision.ts
var Zs = 1e-6;
function Qs(e, t) {
	let n = new Float64Array(e.length * 4);
	return e.forEach((e, t) => n.set(e, t * 4)), {
		lines: n,
		gap: t
	};
}
function $s(e, t, n, r, i, a, o) {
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
function ec(e, t, n, r, i, a, o, s, c) {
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
		_($s(e, t, n, r, o, s, c));
	}
	return _($s(e, t, n, r, i, a, c)), g;
}
function tc({ lines: e }, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y;
	if (!(Math.hypot(i, a) > Zs)) return null;
	let o = Math.min(t.x, n.x) - r, s = Math.max(t.x, n.x) + r, c = Math.min(t.y, n.y) - r, l = Math.max(t.y, n.y) + r, u = null;
	for (let n = 0; n < e.length; n += 4) {
		let d = e[n], f = e[n + 1], p = e[n + 2], m = e[n + 3];
		if (Math.max(d, p) < o || Math.min(d, p) > s || Math.max(f, m) < c || Math.min(f, m) > l) continue;
		let h = ec(t.x, t.y, i, a, d, f, p, m, r);
		h !== null && (u === null || h.t < u.t) && (u = h);
	}
	return u;
}
function nc(e, t, n) {
	return tc(e, t, n, e.gap) === null;
}
// src/core/map/wall-collision.ts
function rc(e, t, n) {
	return e.flatMap((e) => {
		let r = w(e, n), i = Ae(r);
		if (!i || !ee(r, t) || !_t(r)) return [];
		let a = L(r), o = Ee(r);
		return [{
			id: String(e._id),
			seg: i,
			side: A(r),
			door: a.door,
			ds: a.ds,
			...o ? {
				band: o,
				plain: !a.door && !a.dir && Oe(r) === "wall"
			} : {}
		}];
	});
}
function ic(e, [t, n, r, i]) {
	let a = r - t, o = i - n, s = a * a + o * o, c = s ? Math.max(0, Math.min(1, ((e.x - t) * a + (e.y - n) * o) / s)) : 0;
	return Math.hypot(e.x - t - a * c, e.y - n - o * c);
}
var ac = 1, oc = 2;
function sc(t, n) {
	if (!t.some((e) => e.band)) return {
		hard: t,
		vaults: cc
	};
	let r = lc.get(t);
	r || lc.set(t, r = /* @__PURE__ */ new Map());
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
var cc = [], lc = /* @__PURE__ */ new WeakMap();
function uc(e, t, n) {
	let r = n.x - t.x, i = n.y - t.y, a = [];
	for (let { seg: [n, o, s, c] } of e) {
		let e = s - n, l = c - o, u = r * l - i * e;
		if (Math.abs(u) < 1e-9) continue;
		let d = ((n - t.x) * l - (o - t.y) * e) / u, f = ((n - t.x) * i - (o - t.y) * r) / u;
		d > 1e-9 && d <= 1 + 1e-9 && f >= -1e-9 && f <= 1 + 1e-9 && !a.some((e) => Math.abs(e - d) < 1e-6) && a.push(d);
	}
	return a.length;
}
var dc = 256, fc = /* @__PURE__ */ new WeakMap();
function pc(e, t, n) {
	if (e.length < 48) return e;
	let r = (e, t) => [Math.floor((Math.min(e, t) - oc) / dc), Math.floor((Math.max(e, t) + oc) / dc)], i = fc.get(e);
	if (!i) {
		i = /* @__PURE__ */ new Map();
		for (let t of e) {
			let [e, n] = r(t.seg[0], t.seg[2]), [a, o] = r(t.seg[1], t.seg[3]);
			for (let r = e; r <= n; r++) for (let e = a; e <= o; e++) {
				let n = `${r},${e}`, a = i.get(n);
				a ? a.push(t) : i.set(n, [t]);
			}
		}
		fc.set(e, i);
	}
	let [a, o] = r(t.x, n.x), [s, c] = r(t.y, n.y), l = /* @__PURE__ */ new Set();
	for (let e = a; e <= o; e++) for (let t = s; t <= c; t++) for (let n of i.get(`${e},${t}`) ?? []) l.add(n);
	return [...l];
}
function mc(e, t) {
	return e.filter((e) => (!e.side || (t.x - e.seg[0]) * e.side.x + (t.y - e.seg[1]) * e.side.y > 0) && ic(t, e.seg) >= ac);
}
var hc = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
});
function gc(e, t, n) {
	let r = mc(pc(e, t, n), t), i = Qs(r.map((e) => e.seg), oc);
	if (!r.length || nc(i, t, n)) return {
		at: n,
		by: null
	};
	let a = 0, o = 1;
	for (let e = 0; e < 32; e++) {
		let e = (a + o) / 2;
		nc(i, t, hc(t, n, e)) ? a = e : o = e;
	}
	let s = hc(t, n, o);
	return {
		at: hc(t, n, a),
		by: r.find((e) => !nc(Qs([e.seg], oc), t, s)) ?? r[0]
	};
}
var _c = (e, t, n) => nc(Qs(mc(pc(e, t, n), t).map((e) => e.seg), oc), t, n);
function vc(e, t, n, r, i = []) {
	let a = r * 3, o = pc(e, {
		x: n.x - a,
		y: n.y - a
	}, {
		x: n.x + a,
		y: n.y + a
	}), s = (e) => o.reduce((t, n) => Math.min(t, ic(e, n.seg)), Infinity), c = r * .92, l = (n) => s(n) >= c && _c(e, t, n);
	if (l(n) && !i.length) return n;
	let u = i.find(l);
	if (u) return u;
	let d = Math.hypot(t.x - n.x, t.y - n.y) || 1, f = [n], p = n;
	for (let e = 0; e < 8; e++) {
		let e = null, r = c;
		for (let t of o) {
			let n = ic(p, t.seg);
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
		r > g + .5 && _c(e, t, n) && (h = n, g = r);
	}
	return h;
}
// src/core/map/vendor/atlas-lighting/app/grid/hexGeometry.ts
var yc = Math.sqrt(3);
function bc(e) {
	return e === "hex-horizontal" || e === "hex-vertical";
}
function xc(e) {
	return e === "hex-horizontal" ? "flat" : "pointy";
}
function Sc(e, t, n, r) {
	return {
		orientation: xc(e),
		size: t,
		originX: n,
		originY: r
	};
}
function Cc(e) {
	return e / yc;
}
function wc(e) {
	let t = 2 * Cc(e.size);
	return e.orientation === "pointy" ? {
		width: e.size,
		height: t
	} : {
		width: t,
		height: e.size
	};
}
function Tc(e) {
	let { width: t, height: n } = wc(e);
	return {
		x: e.originX + t / 2,
		y: e.originY + n / 2
	};
}
function Ec(e, t) {
	let n = Cc(e.size), r = Tc(e), i = t.x - r.x, a = t.y - r.y;
	return e.orientation === "pointy" ? {
		q: (yc / 3 * i - a / 3) / n,
		r: 2 / 3 * a / n
	} : {
		q: 2 / 3 * i / n,
		r: (-i / 3 + yc / 3 * a) / n
	};
}
function Dc(e) {
	let t = -e.q - e.r, n = Math.round(e.q), r = Math.round(e.r), i = Math.round(t), a = Math.abs(n - e.q), o = Math.abs(r - e.r), s = Math.abs(i - t);
	return a > o && a > s ? n = -r - i : o > s && (r = -n - i), {
		q: n + 0,
		r: r + 0
	};
}
function Oc(e, t) {
	return Dc(Ec(e, t));
}
function kc(e, t) {
	let n = e.q - t.q, r = e.r - t.r;
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
// src/core/map/vendor/atlas-lighting/app/grid/gridDistance.ts
var Ac = 1e-6;
function jc(e, t, n) {
	let r = Math.abs(t - e) / n, i = Math.round(r);
	return Math.abs(r - i) < Ac ? i : r;
}
function Mc(e, t, n) {
	if (bc(e.type)) {
		let n = Sc(e.type, e.size, e.offsetX ?? 0, e.offsetY ?? 0), r = t.map((e) => Oc(n, e)), i = 0;
		for (let e = 1; e < r.length; e++) i += kc(r[e - 1], r[e]);
		return i;
	}
	let r = 0, i = 0, a = 0;
	for (let n = 1; n < t.length; n++) {
		let o = jc(t[n - 1].x, t[n].x, e.size), s = jc(t[n - 1].y, t[n].y, e.size);
		r += Math.abs(o - s), i += Math.min(o, s), a += Math.hypot(o, s);
	}
	switch (n) {
		case "euclidean": return a;
		case "alternating": return r + i + Math.floor(i / 2);
		case "equidistant": return r + i;
	}
}
// src/core/map/path-cost.ts
var Nc = {
	type: "square",
	size: 1
};
function Pc(e, t, n, r, i = 0) {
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
function Fc(e, t, n, r, i = !1, a = [], o) {
	let s = 0, c = 0, l = 0, u = 0, d = z(e), f = ze(e), p = d && t[0] ? $e(e, t[0]) : null;
	for (let i = 1; i < t.length; i++) {
		let m = t[i - 1], h = t[i], g = (a[i] ?? 0) - (a[i - 1] ?? 0), _ = (e) => ({
			x: m.x + (h.x - m.x) * e,
			y: m.y + (h.y - m.y) * e
		}), v = [], y;
		if (d) {
			let t = Math.max(1, Math.ceil(Math.hypot(h.x - m.x, h.y - m.y) / (f / 4)));
			for (let n = 1; n <= t; n++) {
				let i = $e(e, _(n / t));
				p && i.i === p.i && i.j === p.j || (p = i, v.push(r(ht(e, i))));
			}
			y = [v.length, 0];
		} else {
			let t = $e(e, m), n = $e(e, h);
			y = [Math.abs(n.j - t.j), Math.abs(n.i - t.i)];
			let i = Math.max(y[0], y[1]);
			for (let e = 1; e <= i; e++) v.push(r(_(e / i)));
		}
		let b = Pc(y[0], y[1], g, n, l);
		l = b.walked, s += b.cells, v.length ? c += b.cells * (v.reduce((e, t) => e + t - 1, 0) / v.length) : b.cells && (c += b.cells * (r(h) - 1)), o && (u += o(m, h, i));
	}
	return {
		cells: s,
		cost: s + c + u + (i ? s : 0),
		extra: c,
		...u ? { vault: u } : {}
	};
}
function Ic(e, t) {
	if (z(e)) return Ie(e, t);
	let n = ze(e);
	return Mc(Nc, t.map((e) => ({
		x: e.x / n,
		y: e.y / n
	})), e.diagonals ?? "equidistant");
}
// src/core/map/vendor/routinglib/pathfinder.ts
var Lc = class {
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
}, Rc = class {
	nextNodes = new Lc();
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
function zc(e) {
	let { from: t, to: n, grid: r, rule: i, blockers: a, multiplier: o } = e, s = !!r && z(r), c = r ? ze(r) : e.cell, l = s ? $e(r, n) : {
		i: 0,
		j: 0
	}, u = s ? (() => {
		let e = ht(r, l);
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
			let a = s ? ht(r, e) : {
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
			let e = $e(r, {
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
	}, b = (t) => r ? Fc(r, t, i, o, !1, [], e.toll).cost : t.reduce((e, n, r) => r ? e + Math.hypot(n.x - t[r - 1].x, n.y - t[r - 1].y) / c : 0, 0), x = i === "euclidean" ? Math.SQRT2 : i === "alternating" ? 1.5 : 1.0001, S = new Rc({
		id: (e) => e.id,
		neighbors: (e, t) => (e === m ? v() : _(e)).filter((n) => !t(n.id) && g(n.at) && _c(a, e.at, n.at)),
		cost: (t, n) => (t === m ? Math.hypot(n.at.x - t.at.x, n.at.y - t.at.y) / c : !s && t.i !== n.i && t.j !== n.j ? x : 1) * y(n) + (e.toll?.(t.at, n.at) ?? 0),
		estimate: (e) => {
			let t = Math.abs(e.at.x - n.x) / c, r = Math.abs(e.at.y - n.y) / c;
			return (s || i === "euclidean" ? Math.hypot(t, r) : Math.max(t, r) + (i === "alternating" ? Math.min(t, r) * .5 : 0)) * 1.001;
		},
		isTarget: (e) => e === h,
		shortcut: (e, t, n) => _c(a, e.at, n.at) && b([e.at, n.at]) <= b([
			e.at,
			t.at,
			n.at
		]) + 1e-6
	}, m), C = g(n) && _(l).some((e) => _c(a, e.at, n)) ? void 0 : null;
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
function Bc(e, t) {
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
function Vc(e, t, n = []) {
	let r = e.length - 1, i = r - t;
	if (i >= 0) return e.slice(0, i + 1);
	let a = n[t - r - 1];
	return r > 0 && a ? [a] : null;
}
// src/stores/map-movement.ts
var Hc = (e) => e instanceof Error ? e.message : String(e), Uc = m("map-movement", () => {
	let e = f(), t = rt(), r = Ze(), i = xe(), s = (t) => (e.current?.walls ?? []).find((e) => e._id === t) ?? null;
	async function c(n, r) {
		let i = s(n);
		if (!i) return !1;
		let a = L(i);
		if (!a.door || a.ds === r || a.door === 2 && e.local?.sight === "limited") return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能开关门"), !1;
		let o = e.undoMark();
		try {
			await e.editWall(n, { ds: r });
		} catch (e) {
			return t.error(`门没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		_t({ kind: "door" });
		let c = r === 1 ? Dt.value?.actions.find((e) => e.door === n)?.go : void 0;
		if (c) {
			let t = e.undoMark(), n = await c();
			e.joinSteps(t);
			let r = e.undoMark();
			r && r !== t && n && bt.set(r, n);
		}
		return e.undoToast(r === 2 ? "门锁上了" : r === 1 ? "门开了" : a.ds === 2 ? "门解锁了" : "门关上了", o), !0;
	}
	let l = () => {
		let t = e.current?.grid;
		return {
			size: t?.size || 100,
			distance: t?.distance || 5
		};
	}, u = () => e.local?.sight === "limited", d = (t, n) => {
		let r = Ct(e.current);
		return {
			...t,
			c: [
				t.c[0] + n * r.x,
				t.c[1] + n * r.y,
				t.c[2] + n * r.x,
				t.c[3] + n * r.y
			]
		};
	}, p = () => (e.current?.walls ?? []).filter((t) => ee(t, e.level?._id) && Ae(t)).map((e) => d(e, -1));
	function m() {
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
	function h(t) {
		let n = e.scenes.find((e) => e._id === t.scene);
		if (!n) return [];
		let r = Ct(e.asWritten(n));
		return (n.walls ?? []).filter((e) => ee(e, t.level) && Ae(e)).map((e) => ({
			...e,
			c: [
				e.c[0] - r.x,
				e.c[1] - r.y,
				e.c[2] - r.x,
				e.c[3] - r.y
			]
		}));
	}
	async function _(n, r, i) {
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
		_t({ kind: "walls" }), r && e.undoToast(r, a);
		let o = new Set([...n.create, ...n.update].map((e) => e._id)), s = e.sceneObjects.items.filter((e) => e.collection === "walls" && o.has(e.id) && !e.checked);
		return s.length && e.setHidden(s.reduce((e, t) => Xe(new Set(e), t, !0), [...e.hiddenKeys])), !0;
	}
	let v = (e = [], t = [], n = []) => ({
		update: e,
		create: t,
		remove: n
	}), b = (t) => ((t ? e.scenes.find((e) => e._id === t.scene) : e.current)?.levels?.length ?? 0) > 1 ? (t ? t.level : e.level?._id) ?? void 0 : void 0, x = (t) => he(t ? e.scenes.find((e) => e._id === t.scene) : e.current, t ? t.level : e.level?._id), S = (e, t) => ({
		bottom: e.bottom + x(t),
		top: e.top + x(t)
	}), C = (t) => t ? e.scenes.find((e) => e._id === t.scene)?.grid?.distance || 5 : l().distance, T = (e, t, n = {}) => {
		let r = ds(e, t, C(n.at), Pt, b(n.at));
		return n.side && (r = fs(r, n.side)), n.locked && (r = r.map((e) => L(e).door ? {
			...e,
			ds: 2
		} : e)), n.height && (r = r.map((e) => Ge(e, S(n.height, n.at)))), _(v([], r), null, n.at?.scene);
	};
	function D(t, n) {
		let r = e.scenes.find((e) => e._id === t.at.scene), i = r ? Ot(r) : null;
		return {
			tolerance: t.tolerance,
			width: i?.size || 100,
			distance: i?.distance || 5,
			noted: m(),
			limited: u(),
			grid: t.grid && i ? i : null,
			newId: n
		};
	}
	let O = (e, t, n) => Us(h(n.at), e, t, D(n, () => "preview"));
	async function k(e, t, n) {
		if (!e) return null;
		if ("error" in e) return { error: e.error };
		let r = b(t.at), { from: i, to: a } = e.door, o = (e) => e.c[0] === i.x && e.c[1] === i.y && e.c[2] === a.x && e.c[3] === a.y, s = (e) => e.c[0] === a.x && e.c[1] === a.y && e.c[2] === i.x && e.c[3] === i.y, c = [...e.edit.create, ...e.edit.update].find((e) => o(e) || s(e)), l = (n) => ({
			...n,
			...t.locked && n === c && L(n).door ? { ds: 2 } : {},
			...r && !n.levels && e.edit.create.includes(n) ? { levels: [r] } : {}
		});
		return await _({
			...e.edit,
			create: e.edit.create.map(l),
			update: e.edit.update.map(l)
		}, n ?? null, t.at.scene) ? { id: c?._id ?? "" } : { error: "failed" };
	}
	let te = (e, t, n) => k(Us(h(n.at), e, t, D(n, Pt)), n), ne = (e, t, n, r) => Gs(h(r.at), e, t, n, D(r, () => "preview")), ie = (e, t, n, r) => k(Gs(h(r.at), e, t, n, D(r, Pt)), r, "改了门的宽度");
	function oe(e, n) {
		let r = Cs(p(), e, n);
		return r ? _(r, "挪了拐点") : (t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1));
	}
	function se(e) {
		let t = p().find((t) => t._id === e);
		if (!t) return Promise.resolve(!1);
		let n = w(t, u()), r = L(n).door, i = !r && Oe(n) === "window";
		return _(r ? Ss(p(), e, m()) : i ? ks(p(), e, m()) : v([], [], [e]), r ? "删掉了门" : i ? "删掉了窗" : "删掉了一段墙");
	}
	let ce = (e) => {
		let t = new Set(e);
		return p().filter((e) => t.has(e._id));
	}, le = (e, t, n) => _(v(ce(e).flatMap((e) => {
		let n = {
			...e,
			...t(e)
		};
		return JSON.stringify(n) === JSON.stringify(e) ? [] : [n];
	})), e.length > 1 ? `${n}（${e.length} 段）` : n);
	function de(e, n) {
		let r = (e) => le(e, () => cs(n, l().distance), "换了墙的种类");
		if (e.length < 2 || n !== "door" && n !== "secret" && n !== "window") return r(e);
		let i = fe(ce(e));
		if (i.every((e) => e.length === 1)) return r(e);
		let a = p(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set();
		for (let e of i) {
			let r = e.length === 1 ? v(a.filter((t) => t._id === e[0]).map((e) => ({
				...e,
				...cs(n, l().distance)
			}))) : (() => {
				let t = Us(a, { run: e }, n, {
					tolerance: 0,
					width: 0,
					distance: l().distance,
					noted: m(),
					limited: u(),
					grid: null,
					newId: Pt
				});
				return !t || "error" in t ? t ? t.error : "unclear" : t.edit;
			})();
			if (typeof r == "string") return t.push("info", Ms[r]), Promise.resolve(!1);
			for (let e of r.create) s.set(e._id, e);
			for (let e of r.update) (s.has(e._id) ? s : o).set(e._id, e);
			for (let e of r.remove) c.add(e), o.delete(e), s.delete(e);
			let i = new Map([...r.update, ...r.create].map((e) => [e._id, e]));
			a = [...a.filter((e) => !r.remove.includes(e._id) && !i.has(e._id)), ...i.values()];
		}
		return _({
			create: [...s.values()],
			update: [...o.values()],
			remove: [...c]
		}, `换了墙的种类（${e.length} 段）`);
	}
	function fe(e) {
		let t = (e) => [`${e.c[0]},${e.c[1]}`, `${e.c[2]},${e.c[3]}`], n = new Set(e), r = [];
		for (let i of e) {
			if (!n.delete(i)) continue;
			let e = [i];
			for (let r = 0; r < e.length; r++) for (let i of [...n]) t(i).some((n) => t(e[r]).includes(n)) && (n.delete(i), e.push(i));
			r.push(e.map((e) => e._id));
		}
		return r;
	}
	let me = (e, t, n) => le(e, (e) => {
		let r = (n === 30 || n === 40) && (t === "sight" || t === "light"), i = e.threshold ?? {};
		return {
			[t]: n,
			...r && i[t] == null ? { threshold: {
				attenuation: !0,
				...i,
				[t]: 2 * l().distance
			} } : {}
		};
	}, "改了墙的阻挡"), ge = (e, t) => le(e, (e) => ({ flags: Ge(e, t && S(t)).flags }), "改了墙高"), _e = (e) => {
		let t = Ee(e), n = x();
		return t ? {
			bottom: t[0] - n,
			top: t[1] - n
		} : null;
	}, ve = (e) => le(e, (e) => L(e).dir ? { dir: ws(e).dir } : {}, "换了挡路的一边"), be = (e, t) => le(e, (e) => L(w(e, u())).door ? { ds: t } : {}, t === 2 ? "门锁上了" : t === 1 ? "门开了" : "门关上了");
	function M(e, n, r) {
		let i = p().find((t) => t._id === e);
		if (!i) return Promise.resolve(!1);
		let a = Ds(i, n, Pt);
		if ("error" in a) return t.push("info", "切口太靠端头了"), Promise.resolve(!1);
		if (!r) return _(a, "断开了墙");
		let o = [...a.update, ...a.create], s = a.create[0], c = Cs(o, s.c[0] === i.c[0] && s.c[1] === i.c[1] ? {
			x: s.c[2],
			y: s.c[3]
		} : {
			x: s.c[0],
			y: s.c[1]
		}, r);
		if (!c) return t.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1);
		let l = new Map(c.update.map((e) => [e._id, e]));
		return _({
			create: a.create.map((e) => l.get(e._id) ?? e),
			update: a.update.map((e) => l.get(e._id) ?? e),
			remove: []
		}, "拉出了一个拐点");
	}
	let Se = {
		junction: "这里不是正好两段，并不了",
		differs: "两边设置不一样（种类、阻挡、楼层或朝向），没有并",
		noted: "两边都挂着笔记或关联，没有并"
	};
	function Ce(e) {
		let n = Os(p(), e, m());
		return "error" in n ? (t.push("info", Se[n.error]), Promise.resolve(!1)) : _(n, "并成了一段");
	}
	function N(e) {
		if (e.length === 1) return se(e[0]);
		let t = p(), n = new Set(e), r = v(), i = /* @__PURE__ */ new Map();
		for (let a of e) {
			let e = t.find((e) => e._id === a);
			if (!e) continue;
			let o = w(e, u()), s = L(o).door, c = !s && Oe(o) === "window", l = s || c ? (s ? Ss : ks)(t.filter((e) => e._id === a || !n.has(e._id)), a, m()) : v([], [], [a]), d = l.update.some((e) => n.has(e._id)) ? v([], [], [a]) : l;
			for (let e of d.update) i.set(e._id, e);
			for (let e of d.remove) r.remove.push(e), i.delete(e);
			t = t.filter((e) => !d.remove.includes(e._id)).map((e) => i.get(e._id) ?? e);
		}
		return r.update = [...i.values()], _(r, `删掉了 ${e.length} 段墙`);
	}
	let F = (e) => {
		let t = l().size;
		return _(v([], ce(e).map((e) => ({
			...structuredClone(e),
			_id: Pt(),
			c: e.c.map((e) => e + t)
		}))), "复制了墙");
	}, Te = j(() => {
		let t = e.current;
		if (!t) return [];
		let n = Ct(t), r = t.grid?.size || 100, i = e.level?._id, a = [];
		for (let e of t.regions ?? []) {
			let t = Js(e), o = Array.isArray(e.levels) ? e.levels : [];
			if (!t || i && o.length && !o.includes(i)) continue;
			let s;
			try {
				s = re(Array.isArray(e.shapes) ? e.shapes : [], r, (e, t) => [e - n.x, t - n.y]);
			} catch (t) {
				console.warn("[trpg-assistant] 困难地形区域形状算不出，当没有", e._id, t);
				continue;
			}
			a.push({
				polygons: s,
				by: t,
				shown: !(u() && e.hidden === !0)
			});
		}
		for (let t of e.sceneLayers) {
			let n = t.features.filter((e) => e.properties?.[Ks] === !0), r = n.length ? Nt(e.base, t) : null;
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
	}), I = mt(), De = pe(), ke = j(() => I.specs?.movement ?? null);
	function Me(e) {
		let t = y(e);
		if (!t.personId) return t.runtime?.moves ?? null;
		let n = De.rows.find((e) => e.id === t.personId);
		return n?.moves ?? (n?.speed == null ? null : { [ke.value?.modes[0]?.id ?? ""]: n.speed });
	}
	let Ne = (e) => yt(ke.value, Me(e)), Pe = (e) => Tt(Ne(e), ke.value, e.movementAction), Fe = (t) => e.current ? I.spot(e.current._id, t)?.token ?? null : null;
	function Ie(e) {
		let t = e.flatMap((e) => {
			let t = Fe(e);
			return t ? [Ne(t)] : [];
		});
		return (t[0] ?? []).filter((e) => t.every((t) => t.some((t) => t.id === e.id)));
	}
	async function Re(n, r) {
		let i = e.current?._id, a = n.flatMap((e) => {
			let t = Fe(e);
			return t && i && Pe(t)?.id !== r ? [{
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
			return t.error(`没改成：${Hc(e)}`), !1;
		}
	}
	let ze = j(() => e.local?.moveStyle[e.current?._id ?? ""] ?? (p().length ? "tactical" : "free"));
	function Be(t) {
		let n = e.current?._id;
		e.local && n && (e.local.moveStyle[n] = t);
	}
	let Ve = {
		key: "",
		list: []
	}, He = j(() => {
		let t = e.current ? rc(p(), e.level?._id, u()) : [], n = `${e.current?._id}|${e.level?._id}|${u()}|${JSON.stringify(t)}`;
		return n !== Ve.key && (Ve = {
			key: n,
			list: t
		}), Ve.list;
	}), R = j(() => e.gridOn?.diagonals ?? "equidistant"), Ue = (e) => ({
		width: Number(e.width ?? 1),
		height: Number(e.height ?? 1),
		...typeof e.shape == "number" ? { shape: e.shape } : {}
	}), We = (e, t, n) => (r) => {
		let i = we({
			x: 0,
			y: 0,
			...t
		}, e), a = P({
			x: r.x - i.width / 2,
			y: r.y - i.height / 2,
			...t
		}, e).map((t) => Xs(Te.value, ht(e, t), n?.id ?? ke.value?.modes[0]?.id ?? "", n?.airborne ?? !1));
		return a.length ? Math.max(...a) : 1;
	}, Ke = (t) => we({
		x: 0,
		y: 0,
		...t
	}, Ot(e.current));
	function qe(t, n, r) {
		let i = e.current, a = Ct(i), o = I.placeAt(i._id, t, n, r), s = Ke(n);
		return {
			x: o.x - a.x + s.width / 2,
			y: o.y - a.y + s.height / 2
		};
	}
	let Je = j({
		get: () => e.local?.route !== !1,
		set: (t) => {
			e.local && (e.local.route = t);
		}
	}), Ye = {
		for: [],
		byKey: /* @__PURE__ */ new Map()
	};
	function z(t, n) {
		let o = r.workspace ? i.svc().rules.get(r.workspace.ruleId)?.family ?? null : null, s = e.gridOn, c = ue(a(o), s?.units ?? "", n, Math.max(t.width, t.height)), { hard: l, vaults: u } = sc(He.value, c);
		if (!u.length || !c.vault || !s?.distance) return { hard: l };
		let d = c.vault.cost / s.distance;
		return {
			hard: l,
			toll: (e, t) => uc(u, e, t) * d
		};
	}
	function B(t, n, r, i, a) {
		let o = [
			He.value,
			Te.value,
			R.value,
			e.gridOn,
			e.current?._id
		];
		(o.some((e, t) => e !== Ye.for[t]) || Ye.byKey.size > 200) && (Ye = {
			for: o,
			byKey: /* @__PURE__ */ new Map()
		});
		let s = Ke(r), c = [
			t.x,
			t.y,
			n.x,
			n.y,
			s.width,
			s.height,
			i?.id,
			a
		].join(), l = Ye.byKey.get(c);
		if (!l) {
			let o = e.gridOn, u = Ct(e.current), d = z(r, a);
			l = zc({
				from: t,
				to: n,
				grid: o,
				cell: Math.max(1, Math.min(s.width, s.height)),
				rule: R.value,
				blockers: d.hard,
				...d.toll ? { toll: d.toll } : {},
				width: u.width,
				height: u.height,
				multiplier: o ? We(o, r, i) : () => 1
			}), Ye.byKey.set(c, l);
		}
		return l;
	}
	function Qe(t, n, r, i, a, o) {
		let s = [t], c = !1;
		for (let t of n) {
			let n = s.at(-1), l = o + (t.up ?? 0), { hard: u } = z(r, l);
			if (_c(u, n, t)) {
				s.push(t);
				continue;
			}
			if (Je.value && a.route !== !1) {
				let e = B({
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
			let d = gc(u, n, t), f = Ke(r), p = e.gridOn?.size ?? 0, m = [];
			if (a.snap && p) {
				for (let e = -2; e <= 2; e++) for (let t = -2; t <= 2; t++) {
					let n = qe({
						x: d.at.x + e * p / 2,
						y: d.at.y + t * p / 2
					}, r, !0);
					m.some((e) => e.x === n.x && e.y === n.y) || m.push(n);
				}
				m.sort((e, t) => Math.hypot(e.x - d.at.x, e.y - d.at.y) - Math.hypot(t.x - d.at.x, t.y - d.at.y));
			}
			let h = vc(u, n, d.at, Math.min(f.width, f.height) / 2, m);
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
	function $e(t, n, r, i) {
		let a = e.gridOn;
		if (!a) return {
			cost: null,
			distance: null,
			units: "",
			band: null
		};
		let o = Fc(a, t, R.value, We(a, n, r), r?.surcharge ?? !1, t.map((e) => (e.up ?? 0) / (a.distance || 5)), (e, r, a) => z(n, i + (t[a].up ?? 0)).toll?.(e, r) ?? 0), s = Math.round(o.cost * a.distance * 10) / 10;
		return {
			cost: o,
			distance: s,
			units: a.units,
			band: r && pt(a.units) ? tt(s, r.feet) : null
		};
	}
	function et(t, n, r) {
		let i = Fe(t);
		if (!i || !n.length) return null;
		let a = Ue(i), o = Le(e.current, i), s = Pe(i), c = n.at(-1).up ?? 0, l = {
			...qe(n.at(-1), a, r.snap),
			...c ? { up: c } : {}
		};
		if (!r.tactical) return {
			subject: nt(i),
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
		let u = Number(i.elevation) || 0, d = Qe(o, [...n.slice(0, -1), l], a, s, r, u);
		return {
			subject: nt(i),
			token: i,
			box: a,
			path: d.path,
			want: l,
			mode: s,
			...$e(d.path, a, s, u),
			by: d.by,
			...d.pending ? { pending: !0 } : {}
		};
	}
	let nt = (e) => {
		let t = y(e).personId;
		return {
			kind: "token",
			tokenId: e._id,
			...t ? { personId: t } : {}
		};
	}, V = j({
		get: () => !!e.local?.follow,
		set: (t) => {
			e.local && (e.local.follow = t);
		}
	});
	function at() {
		V.value && (V.value = !1, t.push("info", "自动跟随已关"));
	}
	let ot = j(() => new Map(zt(e.wholeMap ?? {}).flatMap((e) => {
		let t = y(e.token).personId;
		return t && !e.folded ? [[t, `${e.scene}|${e.token.level ?? ""}`]] : [];
	}))), st = j(() => I.teams.flatMap((t) => {
		let n = /* @__PURE__ */ new Map();
		for (let e of t.ids) {
			let t = ot.value.get(e);
			t && n.set(t, [...n.get(t) ?? [], e]);
		}
		return [...n].flatMap(([n, r]) => r.length > 1 ? [[Ht(e.wholeMap, t, (e) => r.includes(e)), n]] : []);
	}));
	je(st, (t, n) => {
		!e.stepping && n.some(([e, t]) => {
			let n = ot.value.get(e);
			return !!n && n !== t;
		}) && at();
	}, { flush: "sync" });
	function ct(t) {
		let n = t ? I.teams.find((e) => e.ids.includes(t)) : void 0;
		if (!n) return null;
		let r = I.stateOfTeam(n.who).here, i = n.ids.flatMap((e) => r.find((t) => y(t.token).personId === e)?.token ?? []);
		if (i.length < 2) return null;
		let a = Ht(e.wholeMap, n, (e) => i.some((t) => y(t).personId === e));
		return {
			leader: a === t,
			followers: i.filter((e) => y(e).personId !== a)
		};
	}
	function lt(t, n) {
		let r = ct(y(t.token).personId), i = Ot(e.current), a = e.current, s = {
			plans: [],
			lagged: []
		};
		if (!r?.leader || !a) return s;
		let c = t.path[0], l = t.path.at(-1);
		if (Math.hypot(l.x - c.x, l.y - c.y) <= .5) return s;
		let u = Bc(t.path, i?.size ?? 100), d = r.followers.filter((e) => e.locked !== !0), f = d.map((e) => Le(a, e)), p = (e, t) => {
			let n = Ke(t);
			return {
				...t,
				x: e.x - n.width / 2,
				y: e.y - n.height / 2
			};
		}, m = (e, t) => P(p(e, t), i).map((e) => `${e.i},${e.j}`), h = /* @__PURE__ */ new Set([t.token._id, ...d.map((e) => e._id)]), g = xt(), _ = (a.tokens ?? []).filter((e) => !h.has(e._id) && (!g || !e.level || e.level === g)), v = /* @__PURE__ */ new Set([..._.flatMap((e) => m(Le(a, e), Ue(e))), ...m(t.path.at(-1), t.box)]), b = [..._.map((e) => p(Le(a, e), Ue(e))), p(t.path.at(-1), t.box)], x = (e, t) => m(e, t).every((e) => !v.has(e)), S = (e, t) => {
			for (let n of m(e, t)) v.add(n);
			b.push(p(e, t));
		};
		return d.forEach((e, t) => {
			let r = Ue(e), c = Le(a, e), l = Pe(e), d = Vc(u, t + 1, f), p = (t, i) => {
				let a = Number(e.elevation) || 0, o = n.tactical ? Qe(c, [...t.slice(0, -1), i], r, l, n, a) : {
					path: [c, i],
					by: null
				};
				return {
					subject: nt(e),
					token: e,
					box: r,
					path: o.path,
					want: i,
					mode: l,
					...n.tactical ? $e(o.path, r, l, a) : {
						cost: null,
						distance: null,
						units: "",
						band: null
					},
					by: o.by
				};
			}, m = d ? [d, ...Array.from({ length: Math.max(0, Math.min(d.length - 1, u.length - t - 2)) }, (e, n) => u.slice(0, u.length - t - 2 - n))] : [], h = null, _ = null, v = (e) => !e.by && x(e.path.at(-1), r) ? (h = e, !0) : (e.by && (_ ??= e), !1);
			for (let e of m) {
				let t = qe(e.at(-1), r, n.snap);
				if (x(t, r) && (v(p(e, t)) || n.tactical && e.length > 1 && v(p([t], t)))) break;
			}
			let y = (e) => {
				let t = Ct(a), n = Ke(r), [s] = o(e, 1, [r], E(a, g, t), i, t, b);
				return !!s && !s.crowded && v(p([e, s], {
					x: s.x + n.width / 2,
					y: s.y + n.height / 2
				}));
			};
			if (!h && d && y(d.at(-1)), !h) {
				let e = _;
				if (e && x(e.path.at(-1), r) ? h = e : x(c, r) ? e && (h = {
					...e,
					path: [{
						x: c.x,
						y: c.y
					}]
				}) : y(c) || (h = e ?? (d ? p(d, qe(d.at(-1), r, n.snap)) : null)), e && h && !s.lagged.includes(e)) {
					S(h.path.at(-1), r), s.plans.push(h), s.lagged.push({
						...e,
						path: h.path
					});
					return;
				}
			}
			h ? (s.plans.push(h), S(h.path.at(-1), r), h.by && s.lagged.push(h)) : S(c, r);
		}), s;
	}
	async function ut(n, r) {
		let i = e.current;
		if (!i || e.readOnly) return 0;
		let a = Fe(r), s = n.flatMap((e) => {
			let t = e === r ? null : Fe(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!a || !s.length) return 0;
		let c = Ot(i), l = Ct(i), u = xt(), d = new Set(s.map((e) => e._id)), f = (i.tokens ?? []).filter((e) => !d.has(e._id) && (!u || !e.level || e.level === u)).map((e) => ({
			...Ue(e),
			x: Number(e.x) - l.x,
			y: Number(e.y) - l.y
		})), p = o(Le(i, a), s.length, s.map(Ue), E(i, u, l), c, l, f), m = s.flatMap((e, t) => p[t].crowded ? [] : [{
			scene: i._id,
			id: e._id,
			token: {
				...e,
				x: Math.round(p[t].x + l.x),
				y: Math.round(p[t].y + l.y)
			}
		}]), h = s.length - m.length;
		if (m.length) try {
			await e.writeTokens(m);
		} catch (e) {
			return t.error(`没移动成：${Hc(e)}`), 0;
		}
		return h && t.info(`${h} 枚周围没有空位，留在原处`), h;
	}
	let dt = 0, ft = n(null), gt = /* @__PURE__ */ new Set(), _t = (e) => {
		for (let t of gt) t(e);
	}, vt = (e) => (gt.add(e), () => gt.delete(e)), bt = /* @__PURE__ */ new WeakMap(), xt = () => e.level?._id ?? null, St = (t, n) => ({
		sceneId: e.current._id,
		levelId: xt(),
		at: t,
		elevation: n
	});
	function wt(e) {
		let t = e.path.at(-1), n = Number(e.token.elevation ?? 0), r = n + (t.up ?? 0);
		return {
			subject: e.subject,
			from: St({
				x: e.path[0].x,
				y: e.path[0].y
			}, n),
			to: St({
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
			...e.by ? { blocked: Et(e.by) } : {}
		};
	}
	let Et = (e) => ({
		wallId: e.id,
		kind: e.door ? e.ds === 2 ? "locked-door" : "door" : "wall"
	}), Dt = n(null), kt = () => {
		Dt.value = null;
	};
	function At(e, t, n = []) {
		Dt.value = {
			text: e,
			moved: n,
			actions: t.map((e) => ({
				...e,
				run: () => {
					kt(), e.run();
				},
				...e.door ? { run: e.run } : {}
			}))
		};
	}
	let jt = (e, t, n, r) => {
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
			...Ke(t),
			name: n,
			looks: r
		};
	}, Mt = (e) => e.map((e) => jt(e, e.box, I.nameOf(e.token), [I.lookOf(e.token)])), Ft = (e, t) => ({
		label: e.ds === 2 ? "解锁并打开" : "开门",
		door: e.id,
		go: t,
		run: () => void c(e.id, 1)
	});
	function Lt(e) {
		let t = e[0];
		if (!t?.by) return null;
		let n = e.length > 1 ? `${e.length} 枚棋子` : I.nameOf(t.token), r = t.by, i = r.door ? r.ds === 2 ? "前面的门锁着" : "前面的门关着" : u() ? "前方受阻" : "被墙挡住了", a = () => Rt(e.flatMap((e) => et(e.subject.tokenId, [e.want], {
			tactical: !0,
			snap: !1
		}) ?? []), "move"), o = [{
			label: e.length > 1 ? `${e.length} 枚一起直接过去` : "直接过去",
			ghosts: Mt(e),
			run: () => void Bt(e.map((e) => ({
				id: e.subject.tokenId,
				at: e.want
			})))
		}];
		for (let [t, n] of e.entries()) n.by?.door && e.findIndex((e) => e.by?.id === n.by.id) === t && o.push(Ft(n.by, a));
		return {
			text: `${n}：${i}`,
			actions: o
		};
	}
	async function Rt(n, r, i = []) {
		let a = e.current;
		if (!a) return null;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), null;
		kt();
		let o = Ct(a), s = n.filter((e) => e.path.length > 1 && (!!e.path.at(-1).up || Math.hypot(e.path.at(-1).x - e.path[0].x, e.path.at(-1).y - e.path[0].y) > .5)), c = i.length ? {
			text: `${i.map((e) => I.nameOf(e.token)).join("、")}没跟上`,
			actions: [{
				label: i.length > 1 ? `叫回 ${i.length} 名队员` : "叫过来",
				ghosts: Mt(i),
				run: () => void Bt(i.map((e) => ({
					id: e.subject.tokenId,
					at: e.want
				})))
			}]
		} : null, l = Lt(n.filter((e) => e.by && !i.some((t) => t.token._id === e.token._id))), u = l && c ? {
			text: `${l.text}；${c.text}`,
			actions: [...l.actions, ...c.actions]
		} : l ?? c, d = () => {
			u && At(u.text, u.actions, n.map((e) => e.token._id));
		};
		if (!s.length) return d(), null;
		let f = s.map((e) => {
			let t = e.path.at(-1), n = Ke(e.box);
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
			id: ++dt,
			intent: r,
			actors: s.map(wt)
		}, m = e.undoMark();
		H = !0;
		try {
			await e.writeTokens(f);
		} catch (e) {
			return t.error(`没移动成：${Hc(e)}`), null;
		} finally {
			H = !1, an = on();
		}
		let h = e.undoMark();
		return h && h !== m && bt.set(h, p), ft.value = p, _t({
			kind: "move",
			move: p
		}), d(), p;
	}
	function Bt(e) {
		return Rt(e.flatMap(({ id: e, at: t }) => {
			let n = et(e, [t], {
				tactical: !1,
				snap: !1
			});
			return n ? [{
				...n,
				path: [n.path[0], n.want]
			}] : [];
		}), "teleport");
	}
	function Vt(e, t) {
		let n = e.flatMap((e) => et(e.id, e.points, t) ?? []), r = t.tactical ? "move" : "place";
		if (V.value && n.length === 1) {
			let e = ct(y(n[0].token).personId);
			if (e?.leader) {
				let e = lt(n[0], t);
				return Rt([...n, ...e.plans], r, e.lagged);
			}
			e && at();
		}
		return Rt(n, r);
	}
	let Ut = {
		width: 1,
		height: 1
	};
	function Wt(e) {
		return I.stateOfTeam(e).folded.flatMap((e) => Ne(e.token).filter((e) => e.id === ke.value?.modes[0]?.id)).sort((e, t) => e.feet - t.feet)[0] ?? null;
	}
	function Gt(t, n, r) {
		let i = I.stateOfTeam(t).marker;
		if (!i?.point || !e.current || !n.length) return null;
		let a = i.point, o = qe(n.at(-1), Ut, r.snap), s = Wt(t);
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
		let c = Kt(), l = Qe(a, [...n.slice(0, -1), o], Ut, s, r, c);
		return {
			from: a,
			path: l.path,
			want: o,
			mode: s,
			...$e(l.path, Ut, s, c),
			by: l.by,
			...l.pending ? { pending: !0 } : {}
		};
	}
	let Kt = () => he(e.current, xt());
	async function qt(t, n, r) {
		let i = Gt(t, n, r);
		if (!i) return;
		let a = i.path.at(-1), o = i.by;
		kt();
		let s = o ? {
			text: `队伍：${o.door ? o.ds === 2 ? "前面的门锁着" : "前面的门关着" : u() ? "前方受阻" : "被墙挡住了"}`,
			actions: [{
				label: "直接过去",
				ghosts: [jt(i, Ut, "队伍", I.stateOfTeam(t).folded.slice(0, 1).map((e) => I.lookOf(e.token)))],
				run: () => void qt(t, [i.want], {
					tactical: !1,
					snap: r.snap
				})
			}, ...o.door ? [Ft(o, () => qt(t, [i.want], {
				tactical: !0,
				snap: !1
			}).then(() => ft.value))] : []]
		} : null, c = () => {
			s && At(s.text, s.actions);
		};
		if (Math.hypot(a.x - i.from.x, a.y - i.from.y) <= .5) {
			c();
			return;
		}
		let l = e.undoMark();
		H = !0;
		try {
			await e.dragTeamToken(t, a);
		} finally {
			H = !1, an = on();
		}
		let d = e.undoMark();
		if (!d || d === l) return;
		let f = {
			kind: "party-marker",
			who: t,
			memberIds: I.stateOfTeam(t).folded.flatMap((e) => y(e.token).personId ?? [])
		}, p = {
			id: ++dt,
			intent: r.tactical ? "move" : "place",
			actors: [{
				subject: f,
				from: St(i.from, Kt()),
				to: St(a, Kt()),
				path: [...i.path],
				cells: i.cost?.cells ?? 0,
				cost: i.cost?.cost ?? 0,
				difficultExtra: i.cost?.extra ?? 0,
				...i.mode ? { mode: i.mode.id } : {},
				...o ? { blocked: Et(o) } : {}
			}]
		};
		bt.set(d, p), ft.value = p, _t({
			kind: "move",
			move: p
		}), c();
	}
	let Jt = j(() => e.gridOn?.distance || 5), Yt = (t) => he(e.current, typeof t.level == "string" ? t.level : xt()), Xt = (e) => Number(e.elevation ?? 0) - Yt(e);
	async function Zt(n, r, i = !0) {
		let a = e.current;
		if (!a || e.readOnly) return !1;
		let o = n.flatMap((e) => {
			let t = Fe(e);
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
			let n = Le(a, e), r = Number(e.elevation ?? 0), i = Pe(e), o = s ? Pc(0, 0, (t - r) / (s.distance || 5), R.value).cells : 0;
			return {
				subject: nt(e),
				from: St(n, r),
				to: St(n, t),
				path: [n],
				cells: o,
				cost: o * (i?.surcharge ? 2 : 1),
				difficultExtra: 0,
				...i ? { mode: i.id } : {}
			};
		}), l = e.undoMark();
		H = !0;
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
			return t.error(`没改成：${Hc(e)}`), !1;
		} finally {
			H = !1, an = on();
		}
		let u = e.drawHistory.past.length, d = l ? bt.get(l) : void 0;
		i && e.mergeSteps(l, `elevation:${a._id}:${[...n].sort().join()}`);
		let f = {
			id: ++dt,
			intent: ze.value === "tactical" ? "move" : "place",
			actors: c
		}, p = e.undoMark(), m = e.drawHistory.past.length < u, h = (e) => ({
			...e,
			from: d?.actors.find((t) => JSON.stringify(t.subject) === JSON.stringify(e.subject))?.from ?? e.from
		});
		return p && p !== l && bt.set(p, m ? {
			...f,
			actors: c.map(h)
		} : f), ft.value = f, _t({
			kind: "move",
			move: f
		}), !0;
	}
	let Qt = (e, t) => Zt(e, (e) => Number(e.elevation ?? 0) + t), $t = (e, t) => Zt(e, (e) => Yt(e) + t, !1);
	async function en(n, r) {
		let i = e.current, a = n.flatMap((e) => {
			let t = Fe(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!i || !a.length || e.readOnly) return !1;
		let o = e.undoMark(), s = xt();
		H = !0;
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
			return t.error(`没移动成：${Hc(e)}`), !1;
		} finally {
			H = !1, an = on();
		}
		e.openLevel(r);
		let c = a.map((e) => {
			let t = Le(i, e), n = Number(e.elevation ?? 0), a = {
				sceneId: i._id,
				at: t,
				elevation: n
			};
			return {
				subject: nt(e),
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
			id: ++dt,
			intent: "teleport",
			actors: c
		}, u = e.undoMark();
		return u && u !== o && bt.set(u, l), ft.value = l, _t({
			kind: "move",
			move: l
		}), !0;
	}
	async function tn(n, r, i = !0, a) {
		let o = e.current;
		if (!o) return !1;
		if (e.readOnly) return t.error("这个窗口只能查看，不能移动棋子"), !1;
		let s = n.flatMap((e) => {
			let t = I.spot(e.scene, e.id);
			return t && t.token.locked !== !0 ? [{
				from: e.scene,
				token: t.token
			}] : [];
		}), c = s[0];
		if (!c) return t.info(n.length ? "位置锁着，先解开" : "这枚棋子已经不在了"), !1;
		let l = xt(), u = Ct(o), d = Le(e.scenes.find((e) => e._id === c.from), c.token), f = e.wholeMap, p = {
			noteLinks: {
				remove: [],
				add: []
			},
			relLinks: {
				remove: [],
				add: []
			}
		}, m = [], h = [];
		for (let [t, { from: n, token: c }] of s.entries()) {
			let s = e.scenes.find((e) => e._id === n), _ = Le(s, c), v = a?.[t], y = v ? {
				x: Math.round(v.x + u.x),
				y: Math.round(v.y + u.y)
			} : I.placeAt(o._id, {
				x: r.x + _.x - d.x,
				y: r.y + _.y - d.y
			}, Ue(c), i), b = ae(c.elevation, he(s, c.level), he(o, l)), x = n !== o._id && I.spot(o._id, c._id) ? Pt() : c._id, S = {
				...c,
				_id: x,
				...y,
				elevation: b,
				...l ? { level: l } : {}
			};
			if (n !== o._id) {
				m.push({
					scene: n,
					id: c._id,
					token: null
				});
				let e = It(f, g(n, c._id), g(o._id, x));
				f = ye(f, e), p.noteLinks.remove.push(...e.noteLinks.remove), p.noteLinks.add.push(...e.noteLinks.add), p.relLinks.remove.push(...e.relLinks.remove), p.relLinks.add.push(...e.relLinks.add);
			}
			m.push({
				scene: o._id,
				id: x,
				token: S
			});
			let C = Ke(Ue(c)), w = {
				x: y.x - u.x + C.width / 2,
				y: y.y - u.y + C.height / 2
			};
			h.push({
				subject: nt(S),
				from: {
					sceneId: n,
					levelId: typeof c.level == "string" ? c.level : null,
					at: _,
					elevation: Number(c.elevation ?? 0)
				},
				to: St(w, b),
				path: [w],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			});
		}
		let _ = e.undoMark();
		H = !0;
		let v = s.some((e) => e.from !== o._id);
		try {
			await e.writeTokens(m, v ? p : void 0);
		} catch (e) {
			return t.error(`没移动成：${Hc(e)}`), !1;
		} finally {
			H = !1, an = on();
		}
		let y = {
			id: ++dt,
			intent: "teleport",
			actors: h
		}, b = e.undoMark();
		return b && b !== _ && bt.set(b, y), ft.value = y, _t({
			kind: "move",
			move: y
		}), !0;
	}
	function nn() {
		let t = e.current;
		if (!t) return [];
		let n = xt(), r = (t.tokens ?? []).filter((e) => !n || !e.level || e.level === n).map((e) => ({
			subject: nt(e),
			sceneId: t._id,
			levelId: n,
			at: Le(t, e),
			elevation: Number(e.elevation ?? 0),
			rotation: Number(e.rotation ?? 0)
		})), i = I.teams.flatMap((e) => {
			let r = I.stateOfTeam(e.who);
			return r.markerHere && r.marker?.point && r.folded.length ? [{
				subject: {
					kind: "party-marker",
					who: e.who,
					memberIds: r.folded.flatMap((e) => y(e.token).personId ?? [])
				},
				sceneId: t._id,
				levelId: n,
				at: r.marker.point,
				elevation: Kt(),
				rotation: 0
			}] : [];
		});
		return [...r, ...i];
	}
	let rn = () => p().map((e) => {
		let t = L(e);
		return {
			id: e._id,
			c: e.c,
			sight: t.sight,
			light: t.light,
			side: A(e),
			open: t.door > 0 && t.ds === 1
		};
	}), H = !1, an = "", on = () => JSON.stringify(nn().map((e) => [
		e.subject.kind === "token" ? e.subject.tokenId : e.subject.who,
		e.sceneId,
		e.levelId,
		Math.round(e.at.x),
		Math.round(e.at.y),
		e.elevation
	]));
	return je(() => `${e.current?._id}|${e.level?._id}`, () => {
		kt(), an = on(), _t({ kind: "level" });
	}, { immediate: !0 }), je(() => e.wholeMap, () => {
		if (H || e.stepping) return;
		let t = on();
		if (t === an) return;
		let n = new Map(JSON.parse(an || "[]").map((e) => [e[0], e]));
		an = t;
		let r = nn().flatMap((e) => {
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
		r.length && (ft.value = {
			id: ++dt,
			intent: "teleport",
			actors: r
		}, _t({
			kind: "move",
			move: ft.value
		}));
	}, { flush: "post" }), je(() => e.drawHistory, (e, t) => {
		let n = t.past.length && e.future.at(-1) === t.past.at(-1) ? t.past.at(-1) : null, r = t.future.length && e.past.at(-1) === t.future.at(-1) ? t.future.at(-1) : null, i = n ?? r;
		i && (an = on(), _t({
			kind: n ? "undo" : "redo",
			move: bt.get(i) ?? null
		}));
	}, { flush: "sync" }), {
		terrain: Te,
		setDoor: c,
		wallById: s,
		walls: p,
		wallsAt: h,
		drawWalls: T,
		previewDoorway: O,
		addDoorway: te,
		previewResize: ne,
		resizeDoor: ie,
		moveCorner: oe,
		removeWall: se,
		setPreset: de,
		setSense: me,
		setHeight: ge,
		heightOf: _e,
		flipWalls: ve,
		setDoors: be,
		split: M,
		merge: Ce,
		removeWalls: N,
		copyWalls: F,
		autoRoute: Je,
		follow: V,
		leading: ct,
		followPlans: lt,
		movesOf: Me,
		optionsOf: Ne,
		modeOf: Pe,
		sharedOptions: Ie,
		setMode: Re,
		style: ze,
		setStyle: Be,
		blockers: He,
		diagonals: R,
		plan: et,
		planTeam: Gt,
		teamMode: Wt,
		moveTokens: Vt,
		moveTeam: qt,
		sendHere: tn,
		heightStep: Jt,
		aboveOf: Xt,
		setElevations: Zt,
		rise: Qt,
		setAbove: $t,
		toLevel: en,
		teleport: Bt,
		commitPlans: Rt,
		spread: ut,
		stuck: Dt,
		unstick: kt,
		lastMove: ft,
		onNotice: vt,
		observers: nn,
		sightWalls: rn
	};
}), Wc = class {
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
}, Gc = {
	ADD: "add",
	REMOVE: "remove"
}, Kc = { LENGTH: "length" }, qc = class extends $t {
	constructor(e, t, n) {
		super(e), this.element = t, this.index = n;
	}
}, Jc = class extends Xt {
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
		return this.get(Kc.LENGTH);
	}
	insertAt(e, t) {
		if (e < 0 || e > this.getLength()) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t), this.array_.splice(e, 0, t), this.updateLength_(), this.dispatchEvent(new qc(Gc.ADD, t, e));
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
		return this.array_.splice(e, 1), this.updateLength_(), this.dispatchEvent(new qc(Gc.REMOVE, t, e)), t;
	}
	setAt(e, t) {
		if (e >= this.getLength()) {
			this.insertAt(e, t);
			return;
		}
		if (e < 0) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t, e);
		let n = this.array_[e];
		this.array_[e] = t, this.dispatchEvent(new qc(Gc.REMOVE, n, e)), this.dispatchEvent(new qc(Gc.ADD, t, e));
	}
	updateLength_() {
		this.set(Kc.LENGTH, this.array_.length);
	}
	assertUnique_(e, t) {
		let n = this.array_;
		for (let r = 0, i = n.length; r < i; ++r) if (n[r] === e && r !== t) throw Error("Duplicate item added to a unique collection");
	}
}, Yc = class extends $t {
	constructor(e, t, n) {
		super(e), this.map = t, this.frameState = n === void 0 ? null : n;
	}
}, Xc = class extends Yc {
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
}, Zc = {
	SINGLECLICK: "singleclick",
	CLICK: W.CLICK,
	DBLCLICK: W.DBLCLICK,
	POINTERDRAG: "pointerdrag",
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, Qc = {
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, $c = class extends vn {
	constructor(e, t) {
		super(e), this.map_ = e, this.clickTimeoutId_, this.emulateClicks_ = !1, this.dragging_ = !1, this.dragListenerKeys_ = [], this.moveTolerance_ = t === void 0 ? 1 : t, this.down_ = null;
		let n = this.map_.getViewport();
		if (!n) throw Error("Map viewport is required");
		this.activePointers_ = [], this.trackedTouches_ = {}, this.element_ = n, this.pointerdownListenerKey_ = H(n, Qc.POINTERDOWN, this.handlePointerDown_, this), this.originalPointerMoveEvent_, this.relayedListenerKey_ = H(n, Qc.POINTERMOVE, this.relayMoveEvent_, this), this.boundHandleTouchMove_ = this.handleTouchMove_.bind(this), this.element_.addEventListener(W.TOUCHMOVE, this.boundHandleTouchMove_, On ? { passive: !1 } : !1);
	}
	emulateClick_(e) {
		let t = new Xc(Zc.CLICK, this.map_, e);
		this.dispatchEvent(t), this.clickTimeoutId_ === void 0 ? this.clickTimeoutId_ = setTimeout(() => {
			this.clickTimeoutId_ = void 0;
			let t = new Xc(Zc.SINGLECLICK, this.map_, e);
			this.dispatchEvent(t);
		}, 250) : (clearTimeout(this.clickTimeoutId_), this.clickTimeoutId_ = void 0, t = new Xc(Zc.DBLCLICK, this.map_, e), this.dispatchEvent(t));
	}
	updateActivePointers_(e) {
		let t = e, n = t.pointerId;
		if (t.type == Zc.POINTERUP || t.type == Zc.POINTERCANCEL) {
			delete this.trackedTouches_[n];
			for (let e in this.trackedTouches_) if (this.trackedTouches_[e].target !== t.target) {
				delete this.trackedTouches_[e];
				break;
			}
		} else (t.type == Zc.POINTERDOWN || t.type == Zc.POINTERMOVE) && (this.trackedTouches_[n] = t);
		this.activePointers_ = Object.values(this.trackedTouches_);
	}
	handlePointerUp_(e) {
		this.updateActivePointers_(e);
		let t = new Xc(Zc.POINTERUP, this.map_, e, void 0, void 0, this.activePointers_);
		this.dispatchEvent(t), this.emulateClicks_ && !t.defaultPrevented && !this.dragging_ && this.isMouseActionButton_(e) && this.down_ && this.emulateClick_(this.down_), this.activePointers_.length === 0 && (this.dragListenerKeys_.forEach(bn), this.dragListenerKeys_.length = 0, this.dragging_ = !1, this.down_ = null);
	}
	isMouseActionButton_(e) {
		return e.button === 0;
	}
	handlePointerDown_(e) {
		this.emulateClicks_ = this.activePointers_.length === 0, this.updateActivePointers_(e);
		let t = new Xc(Zc.POINTERDOWN, this.map_, e, void 0, void 0, this.activePointers_);
		if (this.dispatchEvent(t), this.down_ = new PointerEvent(e.type, e), Object.defineProperty(this.down_, "target", {
			writable: !1,
			value: e.target
		}), this.dragListenerKeys_.length === 0) {
			let e = this.map_.getOwnerDocument(), t = this.element_;
			if (!t) return;
			if (this.dragListenerKeys_.push(H(e, Zc.POINTERMOVE, this.handlePointerMove_, this), H(e, Zc.POINTERUP, this.handlePointerUp_, this), H(t, Zc.POINTERCANCEL, this.handlePointerUp_, this)), t.getRootNode && t.getRootNode() !== e) {
				let e = t.getRootNode();
				this.dragListenerKeys_.push(H(e, Zc.POINTERUP, this.handlePointerUp_, this));
			}
		}
	}
	handlePointerMove_(e) {
		if (this.isMoving_(e)) {
			this.updateActivePointers_(e), this.dragging_ = !0;
			let t = new Xc(Zc.POINTERDRAG, this.map_, e, this.dragging_, void 0, this.activePointers_);
			this.dispatchEvent(t);
		}
	}
	relayMoveEvent_(e) {
		this.originalPointerMoveEvent_ = e;
		let t = !!(this.down_ && this.isMoving_(e));
		this.dispatchEvent(new Xc(Zc.POINTERMOVE, this.map_, e, t));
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
		this.relayedListenerKey_ &&= (bn(this.relayedListenerKey_), void 0), e && e.removeEventListener(W.TOUCHMOVE, this.boundHandleTouchMove_), this.pointerdownListenerKey_ &&= (bn(this.pointerdownListenerKey_), void 0), this.dragListenerKeys_.forEach(bn), this.dragListenerKeys_.length = 0, this.element_ = void 0, super.disposeInternal();
	}
}, el = {
	POSTRENDER: "postrender",
	MOVESTART: "movestart",
	MOVEEND: "moveend",
	LOADSTART: "loadstart",
	LOADEND: "loadend"
}, tl = {
	LAYERGROUP: "layergroup",
	SIZE: "size",
	TARGET: "target",
	VIEW: "view"
}, nl = Infinity, rl = class {
	constructor(e, t) {
		this.priorityFunction_ = e, this.keyFunction_ = t, this.elements_ = [], this.priorities_ = [], this.queuedElements_ = {};
	}
	clear() {
		this.elements_.length = 0, this.priorities_.length = 0, Sn(this.queuedElements_);
	}
	dequeue() {
		let e = this.elements_, t = this.priorities_, n = e[0];
		e.length == 1 ? (e.length = 0, t.length = 0) : (e[0] = e.pop(), t[0] = t.pop(), this.siftUp_(0));
		let r = this.keyFunction_(n);
		return delete this.queuedElements_[r], n;
	}
	enqueue(e) {
		Nn(!(this.keyFunction_(e) in this.queuedElements_), "Tried to enqueue an `element` that was already added to the queue");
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
}, il = class extends rl {
	constructor(e, t) {
		super((t) => e.apply(null, t), (e) => e[0].getKey()), this.boundHandleTileChange_ = this.handleTileChange.bind(this), this.tileChangeCallback_ = t, this.tilesLoading_ = 0, this.tilesLoadingKeys_ = {};
	}
	enqueue(e) {
		let t = super.enqueue(e);
		return t && e[0].addEventListener(W.CHANGE, this.boundHandleTileChange_), t;
	}
	getTilesLoading() {
		return this.tilesLoading_;
	}
	handleTileChange(e) {
		let t = e.target, n = t.getState();
		if (n === Tn.LOADED || n === Tn.ERROR || n === Tn.EMPTY) {
			n !== Tn.ERROR && t.removeEventListener(W.CHANGE, this.boundHandleTileChange_);
			let e = t.getKey();
			e in this.tilesLoadingKeys_ && (delete this.tilesLoadingKeys_[e], --this.tilesLoading_), this.tileChangeCallback_();
		}
	}
	loadMoreTiles(e, t) {
		let n = 0;
		for (; this.tilesLoading_ < e && n < t && this.getCount() > 0;) {
			let e = this.dequeue()[0], t = e.getKey();
			e.getState() === Tn.IDLE && !(t in this.tilesLoadingKeys_) && (this.tilesLoadingKeys_[t] = !0, ++this.tilesLoading_, ++n, e.load());
		}
	}
};
function al(e, t, n, r, i) {
	if (!e || !(n in e.wantedTiles) || !e.wantedTiles[n][t.getKey()]) return nl;
	let a = e.viewState.center, o = r[0] - a[0], s = r[1] - a[1];
	return 65536 * Math.log(i) + Math.sqrt(o * o + s * s) / i;
}
// node_modules/ol/ViewHint.js
var ol = {
	ANIMATING: 0,
	INTERACTING: 1
}, sl = {
	CENTER: "center",
	RESOLUTION: "resolution",
	ROTATION: "rotation"
};
// node_modules/ol/centerconstraint.js
function cl(e, t, n) {
	return (function(r, i, a, o, s) {
		if (!r) return;
		if (!i && !t) return r;
		let c = t ? 0 : a[0] * (i ?? 0), l = t ? 0 : a[1] * (i ?? 0), u = s ? s[0] : 0, d = s ? s[1] : 0, f = e[0] + c / 2 + u, p = e[2] - c / 2 + u, m = e[1] + l / 2 + d, h = e[3] - l / 2 + d;
		f > p && (f = (p + f) / 2, p = f), m > h && (m = (h + m) / 2, h = m);
		let g = Zn(r[0], f, p), _ = Zn(r[1], m, h);
		if (o && n && i) {
			let e = 30 * i;
			g += -e * Math.log(1 + Math.max(0, f - r[0]) / e) + e * Math.log(1 + Math.max(0, r[0] - p) / e), _ += -e * Math.log(1 + Math.max(0, m - r[1]) / e) + e * Math.log(1 + Math.max(0, r[1] - h) / e);
		}
		return [g, _];
	});
}
function ll(e) {
	return e;
}
// node_modules/ol/geom/flat/transform.js
function ul(e, t, n, r, i, a, o) {
	a ||= [], o ||= 2;
	let s = 0;
	for (let c = t; c < n; c += r) {
		let t = e[c], n = e[c + 1];
		a[s++] = i[0] * t + i[2] * n + i[4], a[s++] = i[1] * t + i[3] * n + i[5];
		for (let t = 2; t < o; t++) a[s++] = e[c + t];
	}
	return a && a.length != s && (a.length = s), a;
}
function dl(e, t, n, r, i, a, o) {
	o ||= [];
	let s = Math.cos(i), c = Math.sin(i), l = a[0], u = a[1], d = 0;
	for (let i = t; i < n; i += r) {
		let t = e[i] - l, n = e[i + 1] - u;
		o[d++] = l + t * s - n * c, o[d++] = u + t * c + n * s;
		for (let t = i + 2; t < i + r; ++t) o[d++] = e[t];
	}
	return o && o.length != d && (o.length = d), o;
}
function fl(e, t, n, r, i, a, o, s) {
	s ||= [];
	let c = o[0], l = o[1], u = 0;
	for (let o = t; o < n; o += r) {
		let t = e[o] - c, n = e[o + 1] - l;
		s[u++] = c + i * t, s[u++] = l + a * n;
		for (let t = o + 2; t < o + r; ++t) s[u++] = e[t];
	}
	return s && s.length != u && (s.length = u), s;
}
function pl(e, t, n, r, i, a, o) {
	o ||= [];
	let s = 0;
	for (let c = t; c < n; c += r) {
		o[s++] = e[c] + i, o[s++] = e[c + 1] + a;
		for (let t = c + 2; t < c + r; ++t) o[s++] = e[t];
	}
	return o && o.length != s && (o.length = s), o;
}
// node_modules/ol/geom/Geometry.js
var ml = _n(), hl = [NaN, NaN], gl = class extends Xt {
	constructor() {
		super(), this.extent_ = Er(), this.extentRevision_ = -1, this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = 0, this.simplifyTransformedInternal = qt((e, t, n) => {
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
		return this.closestPointXY(e, t, hl, Number.MIN_VALUE) === 0;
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
			(isNaN(e[0]) || isNaN(e[1])) && br(e), this.extentRevision_ = this.getRevision();
		}
		return mr(this.extent_, e);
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
		let n = un(e);
		if (!n) return this;
		let r = n.getUnits() == "tile-pixels" ? function(e, r, i) {
			let a = n.getExtent(), o = n.getWorldExtent(), s = ur(o) / ur(a);
			ir(ml, o[0], o[3], s, -s, 0, 0, 0);
			let c = ul(e, 0, e.length, i, ml, r), l = cr(n, t);
			return l ? l(c, c, i) : c;
		} : cr(n, t);
		return r && this.applyTransform(r), this;
	}
}, _l = class extends gl {
	constructor() {
		super(), this.layout = "XY", this.stride = 2, this.flatCoordinates;
	}
	computeExtent(e) {
		return Cr(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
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
		this.stride = yl(e), this.layout = e, this.flatCoordinates = t;
	}
	setCoordinates(e, t) {
		K();
	}
	setLayout(e, t, n) {
		let r;
		if (e) r = yl(e);
		else {
			for (let e = 0; e < n; ++e) {
				if (t.length === 0) {
					this.layout = "XY", this.stride = 2;
					return;
				}
				t = t[0];
			}
			r = t.length, e = vl(r);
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
			dl(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
	scale(e, t, n) {
		t === void 0 && (t = e), n ||= lr(this.getExtent());
		let r = this.getFlatCoordinates();
		if (r) {
			let i = this.getStride();
			fl(r, 0, r.length, i, e, t, n, r), this.changed();
		}
	}
	translate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			pl(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
};
function vl(e) {
	let t;
	return e == 2 ? t = "XY" : e == 3 ? t = "XYZ" : e == 4 && (t = "XYZM"), t;
}
function yl(e) {
	let t;
	return e == "XY" ? t = 2 : e == "XYZ" || e == "XYM" ? t = 3 : e == "XYZM" && (t = 4), t;
}
function bl(e, t, n) {
	let r = e.getFlatCoordinates();
	if (!r) return null;
	let i = e.getStride();
	return ul(r, 0, r.length, i, t, n);
}
// node_modules/ol/geom/flat/area.js
function xl(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1], s = 0, c = 0;
	for (; t < n; t += r) {
		let n = e[t] - a, r = e[t + 1] - o;
		i += c * n - s * r, s = n, c = r;
	}
	return i / 2;
}
function Sl(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += xl(e, t, o, r), t = o;
	}
	return i;
}
function Cl(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Sl(e, t, o, r), t = o[o.length - 1];
	}
	return i;
}
// node_modules/ol/geom/flat/closest.js
function wl(e, t, n, r, i, a, o) {
	let s = e[t], c = e[t + 1], l = e[n] - s, u = e[n + 1] - c, d;
	if (l === 0 && u === 0) d = t;
	else {
		let f = ((i - s) * l + (a - c) * u) / (l * l + u * u);
		if (f > 1) d = n;
		else if (f > 0) {
			for (let i = 0; i < r; ++i) o[i] = Bn(e[t + i], e[n + i], f);
			o.length = r;
			return;
		} else d = t;
	}
	for (let t = 0; t < r; ++t) o[t] = e[d + t];
	o.length = r;
}
function Tl(e, t, n, r, i) {
	let a = e[t], o = e[t + 1];
	for (t += r; t < n; t += r) {
		let n = e[t], r = e[t + 1], s = jn(a, o, n, r);
		s > i && (i = s), a = n, o = r;
	}
	return i;
}
function El(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = Tl(e, t, o, r, i), t = o;
	}
	return i;
}
function Dl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = El(e, t, o, r, i), t = o[o.length - 1];
	}
	return i;
}
function Ol(e, t, n, r, i, a, o, s, c, l, u) {
	if (t == n) return l;
	let d, f;
	if (i === 0) {
		if (f = jn(o, s, e[t], e[t + 1]), f < l) {
			for (d = 0; d < r; ++d) c[d] = e[t + d];
			return c.length = r, f;
		}
		return l;
	}
	u ||= [NaN, NaN];
	let p = t + r;
	for (; p < n;) if (wl(e, p - r, p, r, o, s, u), f = jn(o, s, u[0], u[1]), f < l) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r, p += r;
	} else p += r * Math.max((Math.sqrt(f) - Math.sqrt(l)) / i | 0, 1);
	if (a && (wl(e, n - r, t, r, o, s, u), f = jn(o, s, u[0], u[1]), f < l)) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r;
	}
	return l;
}
function kl(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Ol(e, t, f, r, i, a, o, s, c, l, u), t = f;
	}
	return l;
}
function Al(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = kl(e, t, f, r, i, a, o, s, c, l, u), t = f[f.length - 1];
	}
	return l;
}
// node_modules/ol/geom/flat/deflate.js
function jl(e, t, n, r) {
	for (let i = 0; i < r; ++i) e[t++] = n[i];
	return t;
}
function Ml(e, t, n, r) {
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (let n = 0; n < r; ++n) e[t++] = a[n];
	}
	return t;
}
function Nl(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = Ml(e, t, n[o], r);
		i[a++] = s, t = s;
	}
	return i.length = a, i;
}
function Pl(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = Nl(e, t, n[o], r, i[a]);
		s.length === 0 && (s[0] = t), i[a++] = s, t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/inflate.js
function Fl(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = t; o < n; o += r) i[a++] = e.slice(o, o + r);
	return i.length = a, i;
}
function Il(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = Fl(e, t, s, r, i[a]), t = s;
	}
	return i.length = a, i;
}
function Ll(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = s.length === 1 && s[0] === t ? [] : Il(e, t, s, r, i[a]), t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/simplify.js
function Rl(e, t, n, r, i, a, o) {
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
			let n = e[t], r = e[t + 1], i = Kn(n, r, s, d, f, p);
			i > o && (u = t, o = i);
		}
		o > i && (c[(u - t) / r] = 1, a + r < u && l.push(a, u), u + r < n && l.push(u, n));
	}
	for (let n = 0; n < s; ++n) c[n] && (a[o++] = e[t + n * r], a[o++] = e[t + n * r + 1]);
	return o;
}
function zl(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = Rl(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function Bl(e, t) {
	return t * Math.round(e / t);
}
function Vl(e, t, n, r, i, a, o) {
	if (t == n) return o;
	let s = Bl(e[t], i), c = Bl(e[t + 1], i);
	t += r, a[o++] = s, a[o++] = c;
	let l, u;
	do
		if (l = Bl(e[t], i), u = Bl(e[t + 1], i), t += r, t == n) return a[o++] = l, a[o++] = u, o;
	while (l == s && u == c);
	for (; t < n;) {
		let n = Bl(e[t], i), d = Bl(e[t + 1], i);
		if (t += r, n == l && d == u) continue;
		let f = l - s, p = u - c, m = n - s, h = d - c;
		f * h == p * m && (f < 0 && m < f || f == m || f > 0 && m > f) && (p < 0 && h < p || p == h || p > 0 && h > p) ? (l = n, u = d) : (a[o++] = l, a[o++] = u, s = l, c = u, l = n, u = d);
	}
	return a[o++] = l, a[o++] = u, o;
}
function Hl(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = Vl(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function Ul(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c], u = [];
		o = Hl(e, t, l, r, i, a, o, u), s.push(u), t = l[l.length - 1];
	}
	return o;
}
// node_modules/ol/geom/LinearRing.js
var Wl = class e extends _l {
	constructor(e, t) {
		super(), this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, t !== void 0 && !Array.isArray(e[0]) ? this.setFlatCoordinates(t, e) : this.setCoordinates(e, t);
	}
	clone() {
		return new e(this.flatCoordinates.slice(), this.layout);
	}
	closestPointXY(e, t, n, r) {
		return r < vr(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(Tl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Ol(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	getArea() {
		return xl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getCoordinates() {
		return Fl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getSimplifiedGeometryInternal(t) {
		let n = [];
		return n.length = Rl(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, t, n, 0), new e(n, "XY");
	}
	getType() {
		return "LinearRing";
	}
	intersectsExtent(e) {
		return Mn(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 1), this.flatCoordinates ||= [], this.flatCoordinates.length = Ml(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
}, Gl = class e extends _l {
	constructor(e, t) {
		super(), this.setCoordinates(e, t);
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout);
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		let i = this.flatCoordinates, a = jn(e, t, i[0], i[1]);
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
		return wr(this.flatCoordinates, e);
	}
	getType() {
		return "Point";
	}
	intersectsExtent(e) {
		return yr(e, this.flatCoordinates[0], this.flatCoordinates[1]);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 0), this.flatCoordinates ||= [], this.flatCoordinates.length = jl(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
};
// node_modules/ol/geom/flat/interiorpoint.js
function Kl(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m = i[a + 1], h = [];
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (u = e[a - r], f = e[a - r + 1], s = t; s < a; s += r) d = e[s], p = e[s + 1], (m <= f && p <= m || f <= m && m <= p) && (l = (m - f) / (p - f) * (d - u) + u, h.push(l)), u = d, f = p;
	}
	let g = NaN, _ = -Infinity;
	for (h.sort(dn), u = h[0], s = 1, c = h.length; s < c; ++s) {
		d = h[s];
		let i = Math.abs(d - u);
		i > _ && (l = (u + d) / 2, ar(e, t, n, r, l, m) && (g = l, _ = i)), u = d;
	}
	return isNaN(g) && (g = i[a]), o ? (o.push(g, m, _), o) : [
		g,
		m,
		_
	];
}
function ql(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		a = Kl(e, t, s, r, i, 2 * o, a), t = s[s.length - 1];
	}
	return a;
}
// node_modules/ol/geom/flat/reverse.js
function Jl(e, t, n, r) {
	for (; t < n - r;) {
		for (let i = 0; i < r; ++i) {
			let a = e[t + i];
			e[t + i] = e[n - r + i], e[n - r + i] = a;
		}
		t += r, n -= r;
	}
}
// node_modules/ol/geom/flat/orient.js
function Yl(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		i += (n - a) * (r + o), a = n, o = r;
	}
	return i === 0 ? void 0 : i > 0;
}
function Xl(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = Yl(e, t, o, r);
		if (a === 0) {
			if (i && s || !i && !s) return !1;
		} else if (i && !s || !i && s) return !1;
		t = o;
	}
	return !0;
}
function Zl(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (!Xl(e, t, o, r, i)) return !1;
		o.length && (t = o[o.length - 1]);
	}
	return !0;
}
function Ql(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = Yl(e, t, o, r);
		(a === 0 ? i && s || !i && !s : i && !s || !i && s) && Jl(e, t, o, r), t = o;
	}
	return t;
}
function $l(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) t = Ql(e, t, n[a], r, i);
	return t;
}
function eu(e, t) {
	let n = [], r = 0, i = 0, a;
	for (let o = 0, s = t.length; o < s; ++o) {
		let s = t[o], c = Yl(e, r, s, 2);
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
var tu = class e extends _l {
	constructor(e, t, n) {
		super(), this.ends_ = [], this.flatInteriorPointRevision_ = -1, this.flatInteriorPoint_ = null, this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, this.orientedRevision_ = -1, this.orientedFlatCoordinates_ = null, t !== void 0 && n ? (this.setFlatCoordinates(t, e), this.ends_ = n) : this.setCoordinates(e, t);
	}
	appendLinearRing(e) {
		this.flatCoordinates ? on(this.flatCoordinates, e.getFlatCoordinates()) : this.flatCoordinates = e.getFlatCoordinates().slice(), this.ends_.push(this.flatCoordinates.length), this.changed();
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout, this.ends_.slice());
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		return r < vr(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(El(this.flatCoordinates, 0, this.ends_, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), kl(this.flatCoordinates, 0, this.ends_, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	containsXY(e, t) {
		return ar(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, t);
	}
	getArea() {
		return Sl(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride);
	}
	getCoordinates(e) {
		let t;
		return e === void 0 ? t = this.flatCoordinates : (t = this.getOrientedFlatCoordinates().slice(), Ql(t, 0, this.ends_, this.stride, e)), Il(t, 0, this.ends_, this.stride);
	}
	getEnds() {
		return this.ends_;
	}
	getFlatInteriorPoint() {
		if (this.flatInteriorPointRevision_ != this.getRevision()) {
			let e = lr(this.getExtent());
			this.flatInteriorPoint_ = Kl(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, 0), this.flatInteriorPointRevision_ = this.getRevision();
		}
		return this.flatInteriorPoint_;
	}
	getInteriorPoint() {
		return new Gl(this.getFlatInteriorPoint(), "XYM");
	}
	getLinearRingCount() {
		return this.ends_.length;
	}
	getLinearRing(e) {
		return e < 0 || this.ends_.length <= e ? null : new Wl(this.flatCoordinates.slice(e === 0 ? 0 : this.ends_[e - 1], this.ends_[e]), this.layout);
	}
	getLinearRings() {
		let e = this.layout, t = this.flatCoordinates, n = this.ends_, r = [], i = 0;
		for (let a = 0, o = n.length; a < o; ++a) {
			let o = n[a], s = new Wl(t.slice(i, o), e);
			r.push(s), i = o;
		}
		return r;
	}
	getOrientedFlatCoordinates() {
		if (this.orientedRevision_ != this.getRevision()) {
			let e = this.flatCoordinates;
			Xl(e, 0, this.ends_, this.stride) ? this.orientedFlatCoordinates_ = e : (this.orientedFlatCoordinates_ = e.slice(), this.orientedFlatCoordinates_.length = Ql(this.orientedFlatCoordinates_, 0, this.ends_, this.stride)), this.orientedRevision_ = this.getRevision();
		}
		return this.orientedFlatCoordinates_;
	}
	getSimplifiedGeometryInternal(t) {
		let n = [], r = [];
		return n.length = Hl(this.flatCoordinates, 0, this.ends_, this.stride, Math.sqrt(t), n, 0, r), new e(n, "XY", r);
	}
	getType() {
		return "Polygon";
	}
	intersectsExtent(e) {
		return nr(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 2), this.flatCoordinates ||= [];
		let n = Nl(this.flatCoordinates, 0, e, this.stride, this.ends_);
		this.flatCoordinates.length = n.length === 0 ? 0 : n[n.length - 1], this.changed();
	}
};
function nu(e) {
	if (fr(e)) throw Error("Cannot create polygon from empty extent");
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
	return new tu(a, "XY", [a.length]);
}
// node_modules/ol/resolutionconstraint.js
function ru(e, t, n, r) {
	let i = hr(t) / n[0], a = ur(t) / n[1];
	return r ? Math.min(e, Math.max(i, a)) : Math.min(e, Math.min(i, a));
}
function iu(e, t, n) {
	let r = Math.min(e, t);
	return r *= Math.log(1 + 50 * Math.max(0, e / t - 1)) / 50 + 1, n && (r = Math.max(r, n), r /= Math.log(1 + 50 * Math.max(0, n / e - 1)) / 50 + 1), Zn(r, n / 2, t * 2);
}
function au(e, t, n, r) {
	return t = t === void 0 || t, (function(i, a, o, s) {
		if (i !== void 0) {
			let c = e[0], l = e[e.length - 1], u = n ? ru(c, n, o, !!r) : c;
			if (s) return t ? iu(i, u, l) : Zn(i, l, u);
			let d = Math.floor(hn(e, Math.min(u, i), a));
			return e[d] > u && d < e.length - 1 ? e[d + 1] : e[d];
		}
	});
}
function ou(e, t, n, r, i, a) {
	return r = r === void 0 || r, n = n === void 0 ? 0 : n, (function(o, s, c, l) {
		if (o !== void 0) {
			let u = i ? ru(t, i, c, !!a) : t;
			if (l) return r ? iu(o, u, n) : Zn(o, n, u);
			let d = Math.ceil(Math.log(t / u) / Math.log(e) - 1e-9), f = -s * .499999999 + .5, p = Math.floor(Math.log(t / Math.min(u, o)) / Math.log(e) + f), m = t / e ** +Math.max(d, p);
			return Zn(m, n, u);
		}
	});
}
function su(e, t, n, r, i) {
	return n = n === void 0 || n, (function(a, o, s, c) {
		if (a !== void 0) {
			let o = r ? ru(e, r, s, !!i) : e;
			return !n || !c ? Zn(a, t, o) : iu(a, o, t);
		}
	});
}
// node_modules/ol/rotationconstraint.js
function cu(e) {
	if (e !== void 0) return 0;
}
function lu(e) {
	if (e !== void 0) return e;
}
function uu(e) {
	let t = 2 * Math.PI / e;
	return (function(e, n) {
		if (n) return e;
		if (e !== void 0) return e = Math.floor(e / t + .5) * t, e;
	});
}
function du(e) {
	let t = e === void 0 ? Fn(5) : e;
	return (function(e, n) {
		return n || e === void 0 ? e : Math.abs(e) <= t ? 0 : e;
	});
}
// node_modules/ol/View.js
var fu = 0, pu = class extends Xt {
	constructor(e) {
		super(), this.on, this.once, this.un, e = Object.assign({}, e), this.hints_ = [0, 0], this.animations_ = [], this.updateAnimationKey_, this.projection_ = In(e.projection, "EPSG:3857"), this.viewportSize_ = [100, 100], this.targetCenter_ = null, this.targetResolution_, this.targetRotation_, this.nextCenter_ = null, this.nextResolution_, this.nextRotation_, this.cancelAnchor_ = void 0, e.projection && fn(), e.center && (e.center = en(e.center, this.projection_)), e.extent && (e.extent = an(e.extent, this.projection_)), this.applyOptions_(e);
	}
	applyOptions_(e) {
		let t = Object.assign({}, e);
		for (let e in sl) delete t[e];
		this.setProperties(t, !0);
		let n = gu(e);
		this.maxResolution_ = n.maxResolution, this.minResolution_ = n.minResolution, this.zoomFactor_ = n.zoomFactor, this.resolutions_ = e.resolutions, this.padding_ = e.padding, this.minZoom_ = n.minZoom;
		let r = hu(e), i = n.constraint, a = _u(e);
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
			n.center && (n = Object.assign({}, n), n.center = en(n.center, this.getProjection())), n.anchor && (n = Object.assign({}, n), n.anchor = en(n.anchor, this.getProjection())), t[e] = n;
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
			n && mu(n, !0);
			return;
		}
		let i = Date.now(), a = this.targetCenter_.slice(), o = this.targetResolution_, s = this.targetRotation_, c = [];
		for (; r < t; ++r) {
			let e = arguments[r], t = {
				start: i,
				complete: !1,
				anchor: e.anchor,
				duration: e.duration === void 0 ? 1e3 : e.duration,
				easing: e.easing || wn,
				callback: n
			};
			if (e.center && (t.sourceCenter = a, t.targetCenter = e.center.slice(), a = t.targetCenter), e.zoom === void 0 ? e.resolution && (t.sourceResolution = o, t.targetResolution = e.resolution, o = t.targetResolution) : (t.sourceResolution = o, t.targetResolution = this.getResolutionForZoom(e.zoom), o = t.targetResolution), e.rotation !== void 0) {
				t.sourceRotation = s;
				let n = tr(e.rotation - s + Math.PI, 2 * Math.PI) - Math.PI;
				t.targetRotation = s + n, s = t.targetRotation;
			}
			vu(t) ? t.complete = !0 : i += t.duration, c.push(t);
		}
		this.animations_.push(c), this.setHint(ol.ANIMATING, 1), this.updateAnimations_();
	}
	getAnimating() {
		return this.hints_[ol.ANIMATING] > 0;
	}
	getInteracting() {
		return this.hints_[ol.INTERACTING] > 0;
	}
	cancelAnimations() {
		this.setHint(ol.ANIMATING, -this.hints_[ol.ANIMATING]);
		let e;
		for (let t = 0, n = this.animations_.length; t < n; ++t) {
			let n = this.animations_[t];
			if (n[0].callback && mu(n[0].callback, !1), !e) for (let t = 0, r = n.length; t < r; ++t) {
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
					let e = c === 1 ? tr(a.targetRotation + Math.PI, 2 * Math.PI) - Math.PI : a.sourceRotation + c * (a.targetRotation - a.sourceRotation);
					if (a.anchor) {
						let t = this.constraints_.rotation(e, !0);
						this.targetCenter_ = this.calculateCenterRotate(t, a.anchor);
					}
					this.nextRotation_ = a.targetRotation, this.targetRotation_ = e;
				}
				if (this.applyTargetState_(!0), t = !0, !a.complete) break;
			}
			if (i) {
				this.animations_[n] = null, this.setHint(ol.ANIMATING, -1), this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
				let e = r[0].callback;
				e && mu(e, !0);
			}
		}
		this.animations_ = this.animations_.filter(Boolean), t && this.updateAnimationKey_ === void 0 && (this.updateAnimationKey_ = requestAnimationFrame(this.updateAnimations_.bind(this)));
	}
	calculateCenterRotate(e, t) {
		let n, r = this.getCenterInternal();
		return r !== void 0 && (n = [r[0] - t[0], r[1] - t[1]], Un(n, e - this.getRotation()), Kt(n, t)), n;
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
		return e && rn(e, this.getProjection());
	}
	getCenterInternal() {
		return this.get(sl.CENTER);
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
		return yn(t, this.getProjection());
	}
	calculateExtentInternal(e) {
		e ||= this.getViewportSizeMinusPadding_();
		let t = this.getCenterInternal();
		Nn(t, "The view center is not defined");
		let n = this.getResolution();
		Nn(n !== void 0, "The view resolution is not defined");
		let r = this.getRotation();
		return Nn(r !== void 0, "The view rotation is not defined"), dr(t, n, r, e);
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
		return this.get(sl.RESOLUTION);
	}
	getResolutions() {
		return this.resolutions_;
	}
	getResolutionForExtent(e, t) {
		return this.getResolutionForExtentInternal(an(e, this.getProjection()), t);
	}
	getResolutionForExtentInternal(e, t) {
		t ||= this.getViewportSizeMinusPadding_();
		let n = hr(e) / t[0], r = ur(e) / t[1];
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
		return this.get(sl.ROTATION);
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
			r = yu(r, this.getViewportSize_(), [e[0] / 2 + i[3], e[1] / 2 + i[0]], t, n);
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
			let i = hn(this.resolutions_, e, 1);
			t = i, n = this.resolutions_[i], r = i == this.resolutions_.length - 1 ? 2 : n / this.resolutions_[i + 1];
		} else n = this.maxResolution_, r = this.zoomFactor_;
		return t + Math.log(n / e) / Math.log(r);
	}
	getResolutionForZoom(e) {
		if (this.resolutions_?.length) {
			if (this.resolutions_.length === 1) return this.resolutions_[0];
			let t = Zn(Math.floor(e), 0, this.resolutions_.length - 2), n = this.resolutions_[t] / this.resolutions_[t + 1];
			return this.resolutions_[t] / n ** +Zn(e - t, 0, 1);
		}
		return this.maxResolution_ / this.zoomFactor_ ** +(e - this.minZoom_);
	}
	fit(e, t) {
		let n;
		if (Nn(Array.isArray(e) || typeof e.getSimplifiedGeometry == "function", "Invalid extent or geometry provided as `geometry`"), Array.isArray(e)) Nn(!fr(e), "Cannot fit empty extent provided as `geometry`"), n = nu(an(e, this.getProjection()));
		else if (e.getType() === "Circle") {
			let t = an(e.getExtent(), this.getProjection());
			n = nu(t), n.rotate(this.getRotation(), lr(t));
		} else {
			let t = xn();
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
		let c = this.getRotation(), l = Math.sin(c), u = Math.cos(c), d = lr(o);
		d[0] += (r[1] - r[3]) / 2 * s, d[1] += (r[0] - r[2]) / 2 * s;
		let f = d[0] * u - d[1] * l, p = d[1] * u + d[0] * l, m = this.getConstrainedCenter([f, p], s), h = t.callback ? t.callback : Rn;
		t.duration === void 0 ? (this.targetResolution_ = s, this.targetCenter_ = m, this.applyTargetState_(!1, !0), mu(h, !0)) : this.animateInternal({
			resolution: s,
			center: m,
			duration: t.duration,
			easing: t.easing
		}, h);
	}
	centerOn(e, t, n) {
		this.centerOnInternal(en(e, this.getProjection()), t, n);
	}
	centerOnInternal(e, t, n) {
		this.setCenterInternal(yu(e, t, n, this.getResolution(), this.getRotation()));
	}
	calculateCenterShift(e, t, n, r) {
		let i, a = this.padding_;
		if (a && e) {
			let o = this.getViewportSizeMinusPadding_(-n), s = yu(e, r, [o[0] / 2 + a[3], o[1] / 2 + a[0]], t, n);
			i = [e[0] - s[0], e[1] - s[1]];
		}
		return i;
	}
	isDef() {
		return !!this.getCenterInternal() && this.getResolution() !== void 0;
	}
	adjustCenter(e) {
		let t = rn(this.targetCenter_, this.getProjection());
		this.setCenter([t[0] + e[0], t[1] + e[1]]);
	}
	adjustCenterInternal(e) {
		let t = this.targetCenter_;
		this.setCenterInternal([t[0] + e[0], t[1] + e[1]]);
	}
	adjustResolution(e, t) {
		t &&= en(t, this.getProjection()), this.adjustResolutionInternal(e, t);
	}
	adjustResolutionInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.getViewportSize_(this.getRotation()), i = this.constraints_.resolution(this.targetResolution_ * e, 0, r, n);
		t && (this.targetCenter_ = this.calculateCenterZoom(i, t)), this.targetResolution_ *= e, this.applyTargetState_();
	}
	adjustZoom(e, t) {
		this.adjustResolution(this.zoomFactor_ ** +-e, t);
	}
	adjustRotation(e, t) {
		t &&= en(t, this.getProjection()), this.adjustRotationInternal(e, t);
	}
	adjustRotationInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.constraints_.rotation(this.targetRotation_ + e, n);
		t && (this.targetCenter_ = this.calculateCenterRotate(r, t)), this.targetRotation_ += e, this.applyTargetState_();
	}
	setCenter(e) {
		this.setCenterInternal(e && en(e, this.getProjection()));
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
		this.get(sl.ROTATION) !== r && this.set(sl.ROTATION, r), this.get(sl.RESOLUTION) !== a && (this.set(sl.RESOLUTION, a), this.set("zoom", this.getZoom(), !0)), o && this.get(sl.CENTER) && $n(this.get(sl.CENTER), o) || this.set(sl.CENTER, o), this.getAnimating() && !e && this.cancelAnimations(), this.cancelAnchor_ = void 0;
	}
	resolveConstraints(e, t, n) {
		e = e === void 0 ? 200 : e;
		let r = t || 0, i = this.constraints_.rotation(this.targetRotation_), a = this.getViewportSize_(i), o = this.constraints_.resolution(this.targetResolution_, r, a), s = this.constraints_.center(this.targetCenter_, o, a, !1, this.calculateCenterShift(this.targetCenter_, o, i, a));
		e === 0 && !this.cancelAnchor_ ? (this.targetResolution_ = o, this.targetRotation_ = i, this.targetCenter_ = s, this.applyTargetState_()) : (n ||= e === 0 ? this.cancelAnchor_ : void 0, this.cancelAnchor_ = void 0, this.getResolution() === o && this.getRotation() === i && this.getCenterInternal() && $n(this.getCenterInternal(), s) || (this.getAnimating() && this.cancelAnimations(), this.animateInternal({
			rotation: i,
			center: s,
			resolution: o,
			duration: e,
			easing: Cn,
			anchor: n
		})));
	}
	beginInteraction() {
		this.resolveConstraints(0), this.setHint(ol.INTERACTING, 1);
	}
	endInteraction(e, t, n) {
		n &&= en(n, this.getProjection()), this.endInteractionInternal(e, t, n);
	}
	endInteractionInternal(e, t, n) {
		this.getInteracting() && (this.setHint(ol.INTERACTING, -1), this.resolveConstraints(e, t, n));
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
function mu(e, t) {
	setTimeout(function() {
		e(t);
	}, 0);
}
function hu(e) {
	if (e.extent !== void 0) {
		let t = e.smoothExtentConstraint === void 0 || e.smoothExtentConstraint;
		return cl(e.extent, e.constrainOnlyCenter, t);
	}
	let t = In(e.projection, "EPSG:3857");
	if (e.multiWorld !== !0 && t.isGlobal()) {
		let e = t.getExtent().slice();
		return e[0] = -Infinity, e[2] = Infinity, cl(e, !1, !1);
	}
	return ll;
}
function gu(e) {
	let t, n, r, i = e.minZoom === void 0 ? fu : e.minZoom, a = e.maxZoom === void 0 ? 28 : e.maxZoom, o = e.zoomFactor === void 0 ? 2 : e.zoomFactor, s = e.multiWorld !== void 0 && e.multiWorld, c = e.smoothResolutionConstraint === void 0 || e.smoothResolutionConstraint, l = e.showFullExtent !== void 0 && e.showFullExtent, u = In(e.projection, "EPSG:3857"), d = u.getExtent(), f = e.constrainOnlyCenter, p = e.extent;
	if (!s && !p && u.isGlobal() && (f = !1, p = d), e.resolutions !== void 0) {
		let o = e.resolutions;
		n = o[i], r = o[a] === void 0 ? o[o.length - 1] : o[a], t = e.constrainResolution ? au(o, c, !f && p, l) : su(n, r, c, !f && p, l);
	} else {
		let s = (d ? Math.max(hr(d), ur(d)) : 360 * qn.degrees / u.getMetersPerUnit()) / 256 / 2 ** fu, m = s / 2 ** 28;
		n = e.maxResolution, n === void 0 ? n = s / o ** +i : i = 0, r = e.minResolution, r === void 0 && (r = e.maxZoom === void 0 ? m : e.maxResolution === void 0 ? s / o ** +a : n / o ** +a), a = i + Math.floor(Math.log(n / r) / Math.log(o)), r = n / o ** +(a - i), t = e.constrainResolution ? ou(o, n, r, c, !f && p, l) : su(n, r, c, !f && p, l);
	}
	return {
		constraint: t,
		maxResolution: n,
		minResolution: r,
		minZoom: i,
		zoomFactor: o
	};
}
function _u(e) {
	if (e.enableRotation === void 0 || e.enableRotation) {
		let t = e.constrainRotation;
		return t === void 0 || t === !0 ? du() : t === !1 ? lu : typeof t == "number" ? uu(t) : lu;
	}
	return cu;
}
function vu(e) {
	return !(e.sourceCenter && e.targetCenter && !$n(e.sourceCenter, e.targetCenter) || e.sourceResolution !== e.targetResolution || e.sourceRotation !== e.targetRotation);
}
function yu(e, t, n, r, i) {
	let a = Math.cos(-i), o = Math.sin(-i), s = e[0] * a - e[1] * o, c = e[1] * a + e[0] * o;
	return s += (t[0] / 2 - n[0]) * r, c += (n[1] - t[1] / 2) * r, o = -o, [s * a - c * o, c * a + s * o];
}
// node_modules/ol/css.js
var bu = "ol-hidden", xu = "ol-selectable", Su = "ol-unselectable", Cu = "ol-control", wu = "ol-collapsed", Tu = /* @__PURE__ */ RegExp("^\\s*(?=(?:(?:[-a-z]+\\s*){0,2}(italic|oblique))?)(?=(?:(?:[-a-z]+\\s*){0,2}(small-caps))?)(?=(?:(?:[-a-z]+\\s*){0,2}(bold(?:er)?|lighter|[1-9]00 ))?)(?:(?:normal|\\1|\\2|\\3)\\s*){0,3}((?:xx?-)?(?:small|large)|medium|smaller|larger|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx]))(?:\\s*\\/\\s*(normal|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx])?))?\\s*([-,\\\"\\'\\sa-z0-9]+?)\\s*$", "i"), Eu = [
	"style",
	"variant",
	"weight",
	"size",
	"lineHeight",
	"family"
], Du = {
	normal: 400,
	bold: 700
}, Ou = function(e) {
	let t = e.match(Tu);
	if (!t) return null;
	let n = {
		lineHeight: "normal",
		size: "1.2em",
		style: "normal",
		weight: "400",
		variant: "normal"
	};
	for (let e = 0, r = Eu.length; e < r; ++e) {
		let r = t[e + 1];
		r !== void 0 && (n[Eu[e]] = typeof r == "string" ? r.trim() : r);
	}
	return isNaN(Number(n.weight)) && n.weight in Du && (n.weight = Du[n.weight]), n.families = n.family.split(/,\s?/).map((e) => e.trim().replace(/^['"]|['"]$/g, "")), n;
}, ku = class extends Xt {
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
		for (let e = 0, t = this.listenerKeys.length; e < t; ++e) bn(this.listenerKeys[e]);
		if (this.listenerKeys.length = 0, this.map_ = e, e) {
			let t = this.target_ ?? e.getOverlayContainerStopEvent();
			this.element && t && t.appendChild(this.element), this.render !== Rn && this.listenerKeys.push(H(e, el.POSTRENDER, this.render, this)), e.render();
		}
	}
	render(e) {}
	setTarget(e) {
		this.target_ = typeof e == "string" ? document.getElementById(e) : e;
	}
}, Au = class extends ku {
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
		this.toggleButton_ = document.createElement("button"), this.toggleButton_.setAttribute("type", "button"), this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)), this.toggleButton_.title = n, this.toggleButton_.appendChild(s), this.toggleButton_.addEventListener(W.CLICK, this.handleClick_.bind(this), !1);
		let c = t + " " + Su + " " + Cu + (this.collapsed_ && this.collapsible_ ? " " + wu : "") + (this.collapsible_ ? "" : " ol-uncollapsible"), l = this.element;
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
		let n = await Promise.all(this.collectSourceAttributions_(e).map((e) => Ln(() => e))), r = n.length > 0;
		if (this.renderedVisible_ != r && (t.style.display = r ? "" : "none", this.renderedVisible_ = r), !tn(n, this.renderedAttributions_)) {
			Gn(this.ulElement_);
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
		e && (e.classList.toggle(wu), this.collapsed_ ? Pn(this.collapseLabel_, this.label_) : Pn(this.label_, this.collapseLabel_), this.collapsed_ = !this.collapsed_, this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)));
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
}, ju = class extends ku {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		});
		let t = e.className === void 0 ? "ol-rotate" : e.className, n = e.label === void 0 ? "⇧" : e.label, r = e.compassClassName === void 0 ? "ol-compass" : e.compassClassName;
		this.label_, typeof n == "string" ? (this.label_ = document.createElement("span"), this.label_.className = r, this.label_.textContent = n) : (this.label_ = n, this.label_.classList.add(r));
		let i = e.tipLabel ? e.tipLabel : "Reset rotation", a = document.createElement("button");
		a.className = t + "-reset", a.setAttribute("type", "button"), a.title = i, a.appendChild(this.label_), a.addEventListener(W.CLICK, this.handleClick_.bind(this), !1);
		let o = t + " " + Su + " " + Cu, s = this.element;
		s.className = o, s.appendChild(a), this.callResetNorth_ = e.resetNorth ? e.resetNorth : void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.autoHide_ = e.autoHide === void 0 || e.autoHide, this.rotation_ = void 0, this.autoHide_ && this.element.classList.add(bu);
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
			easing: Cn
		}) : t.setRotation(0));
	}
	render(e) {
		let t = e.frameState;
		if (!t) return;
		let n = t.viewState.rotation;
		if (n != this.rotation_) {
			let e = "rotate(" + n + "rad)", t = this.element;
			if (this.autoHide_ && t) {
				let e = t.classList.contains(bu);
				!e && n === 0 ? t.classList.add(bu) : e && n !== 0 && t.classList.remove(bu);
			}
			this.label_.style.transform = e;
		}
		this.rotation_ = n;
	}
}, Mu = class extends ku {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			target: e.target
		});
		let t = e.className === void 0 ? "ol-zoom" : e.className, n = e.delta === void 0 ? 1 : e.delta, r = e.zoomInClassName === void 0 ? t + "-in" : e.zoomInClassName, i = e.zoomOutClassName === void 0 ? t + "-out" : e.zoomOutClassName, a = e.zoomInLabel === void 0 ? "+" : e.zoomInLabel, o = e.zoomOutLabel === void 0 ? "–" : e.zoomOutLabel, s = e.zoomInTipLabel === void 0 ? "Zoom in" : e.zoomInTipLabel, c = e.zoomOutTipLabel === void 0 ? "Zoom out" : e.zoomOutTipLabel, l = document.createElement("button");
		l.className = r, l.setAttribute("type", "button"), l.title = s, l.appendChild(typeof a == "string" ? document.createTextNode(a) : a), l.addEventListener(W.CLICK, this.handleClick_.bind(this, n), !1);
		let u = document.createElement("button");
		u.className = i, u.setAttribute("type", "button"), u.title = c, u.appendChild(typeof o == "string" ? document.createTextNode(o) : o), u.addEventListener(W.CLICK, this.handleClick_.bind(this, -n), !1);
		let d = t + " " + Su + " " + Cu, f = this.element;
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
				easing: Cn
			})) : n.setZoom(t);
		}
	}
};
// node_modules/ol/control/defaults.js
function Nu(e) {
	e ||= {};
	let t = new Jc();
	return (e.zoom === void 0 || e.zoom) && t.push(new Mu(e.zoomOptions)), (e.rotate === void 0 || e.rotate) && t.push(new ju(e.rotateOptions)), (e.attribution === void 0 || e.attribution) && t.push(new Au(e.attributionOptions)), t;
}
// node_modules/ol/interaction/Property.js
var Pu = { ACTIVE: "active" }, Fu = class extends Xt {
	constructor(e) {
		super(), this.on, this.once, this.un, e && e.handleEvent && (this.handleEvent = e.handleEvent), this.map_ = null, this.setActive(!0);
	}
	getActive() {
		return this.get(Pu.ACTIVE);
	}
	getMap() {
		return this.map_;
	}
	handleEvent(e) {
		return !0;
	}
	setActive(e) {
		this.set(Pu.ACTIVE, e);
	}
	setMap(e) {
		this.map_ = e;
	}
};
function Iu(e, t, n) {
	let r = e.getCenterInternal();
	if (r) {
		let i = [r[0] + t[0], r[1] + t[1]];
		e.animateInternal({
			duration: n === void 0 ? 250 : n,
			easing: U,
			center: e.getConstrainedCenter(i)
		});
	}
}
function Lu(e, t, n, r) {
	let i = e.getZoom();
	if (i === void 0) return;
	let a = e.getConstrainedZoom(i + t);
	if (a === void 0) return;
	let o = e.getResolutionForZoom(a);
	o !== void 0 && (e.getAnimating() && e.cancelAnimations(), e.animate({
		resolution: o,
		anchor: n,
		duration: r === void 0 ? 250 : r,
		easing: Cn
	}));
}
// node_modules/ol/interaction/DoubleClickZoom.js
var Ru = class extends Fu {
	constructor(e) {
		super(), e ||= {}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == Zc.DBLCLICK) {
			let n = e.originalEvent, r = e.map, i = e.coordinate, a = n.shiftKey ? -this.delta_ : this.delta_;
			Lu(r.getView(), a, i, this.duration_), n.preventDefault(), t = !0;
		}
		return !t;
	}
};
// node_modules/ol/events/condition.js
function zu(e) {
	let t = arguments;
	return function(e) {
		let n = !0;
		for (let r = 0, i = t.length; r < i && (n &&= t[r](e), n); ++r);
		return n;
	};
}
var Bu = function(e) {
	let t = e.originalEvent;
	return t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, Vu = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !1;
	let n = t.getRootNode(), r = e.map.getOwnerDocument().activeElement;
	return n instanceof ShadowRoot ? n.host.contains(r) : t.contains(r);
}, Hu = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !0;
	let n = t.getRootNode();
	return !(n instanceof ShadowRoot ? n.host : t).hasAttribute("tabindex") || Vu(e);
}, Uu = mn, Wu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.button == 0 && !(or && sr && t.ctrlKey);
}, Gu = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && !t.shiftKey;
}, Ku = function(e) {
	let t = e.originalEvent;
	return sr ? t.metaKey : t.ctrlKey;
}, qu = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, Ju = function(e) {
	let t = e.originalEvent, n = t.target.tagName;
	return n !== "INPUT" && n !== "SELECT" && n !== "TEXTAREA" && !t.target.isContentEditable;
}, Yu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.pointerType == "mouse";
}, Xu = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.isPrimary && t.button === 0;
}, Zu = class extends Fu {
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
			if (e.type == Zc.POINTERDRAG) this.handleDragEvent(e), e.originalEvent.preventDefault();
			else if (e.type == Zc.POINTERUP) {
				let t = this.handleUpEvent(e);
				this.handlingDownUpSequence = t && this.targetPointers.length > 0;
			}
		} else if (e.type == Zc.POINTERDOWN) {
			let n = this.handleDownEvent(e);
			this.handlingDownUpSequence = n, t = this.stopDown(n);
		} else e.type == Zc.POINTERMOVE && this.handleMoveEvent(e);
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
function Qu(e) {
	let t = e.length, n = 0, r = 0;
	for (let i = 0; i < t; i++) n += e[i].clientX, r += e[i].clientY;
	return {
		clientX: n / t,
		clientY: r / t
	};
}
// node_modules/ol/interaction/DragPan.js
var $u = class extends Zu {
	constructor(e) {
		super({ stopDown: Qt }), e ||= {}, this.kinetic_ = e.kinetic, this.lastCentroid = null, this.lastPointersCount_, this.panning_ = !1;
		let t = e.condition ? e.condition : zu(Gu, Xu);
		this.condition_ = e.onFocusOnly ? zu(Hu, t) : t, this.noKinetic_ = !1;
	}
	handleDragEvent(e) {
		let t = e.map;
		this.panning_ || (this.panning_ = !0, t.getView().beginInteraction());
		let n = this.targetPointers, r = t.getEventPixel(Qu(n));
		if (n.length == this.lastPointersCount_) {
			if (this.kinetic_ && this.kinetic_.update(r[0], r[1]), this.lastCentroid) {
				let t = [this.lastCentroid[0] - r[0], r[1] - this.lastCentroid[1]], n = e.map.getView(), i = n.getResolution();
				i !== void 0 && (Yn(t, i), Un(t, n.getRotation()), n.adjustCenterInternal(t));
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
						easing: Cn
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
}, ed = class extends Zu {
	constructor(e) {
		e ||= {}, super({ stopDown: Qt }), this.condition_ = e.condition ? e.condition : Bu, this.lastAngle_ = void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		if (!Yu(e)) return;
		let t = e.map, n = t.getView();
		if (n.getConstraints().rotation === cu) return;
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
		return !Yu(e) || (e.map.getView().endInteraction(this.duration_), !1);
	}
	handleDownEvent(e) {
		return Yu(e) && Wu(e) && this.condition_(e) ? (e.map.getView().beginInteraction(), this.lastAngle_ = void 0, !0) : !1;
	}
}, td = class extends Jt {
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
		this.geometry_ ? this.geometry_.setCoordinates([o]) : this.geometry_ = new tu([o]);
	}
	getGeometry() {
		return this.geometry_;
	}
}, nd = {
	BOXSTART: "boxstart",
	BOXDRAG: "boxdrag",
	BOXEND: "boxend",
	BOXCANCEL: "boxcancel"
}, rd = class extends $t {
	constructor(e, t, n) {
		super(e), this.coordinate = t, this.mapBrowserEvent = n;
	}
}, id = class extends Zu {
	constructor(e) {
		super(), this.on, this.once, this.un, e ??= {}, this.box_ = new td(e.className || "ol-dragbox"), this.minArea_ = e.minArea ?? 64, e.onBoxEnd && (this.onBoxEnd = e.onBoxEnd), this.startPixel_ = null, this.condition_ = e.condition ?? Wu, this.boxEndCondition_ = e.boxEndCondition ?? this.defaultBoxEndCondition;
	}
	defaultBoxEndCondition(e, t, n) {
		let r = n[0] - t[0], i = n[1] - t[1];
		return r * r + i * i >= this.minArea_;
	}
	getGeometry() {
		return this.box_.getGeometry();
	}
	handleDragEvent(e) {
		this.startPixel_ && (this.box_.setPixels(this.startPixel_, e.pixel), this.dispatchEvent(new rd(nd.BOXDRAG, e.coordinate, e)));
	}
	handleUpEvent(e) {
		if (!this.startPixel_) return !1;
		let t = this.boxEndCondition_(e, this.startPixel_, e.pixel);
		return t && this.onBoxEnd(e), this.dispatchEvent(new rd(t ? nd.BOXEND : nd.BOXCANCEL, e.coordinate, e)), this.box_.setMap(null), this.startPixel_ = null, !1;
	}
	handleDownEvent(e) {
		return this.condition_(e) ? (this.startPixel_ = e.pixel, this.box_.setMap(e.map), this.box_.setPixels(this.startPixel_, this.startPixel_), this.dispatchEvent(new rd(nd.BOXSTART, e.coordinate, e)), !0) : !1;
	}
	onBoxEnd(e) {}
	setActive(e) {
		e || (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new rd(nd.BOXCANCEL, this.startPixel_, null)), null)), super.setActive(e);
	}
	setMap(e) {
		this.getMap() && (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new rd(nd.BOXCANCEL, this.startPixel_, null)), null)), super.setMap(e);
	}
}, ad = class extends id {
	constructor(e) {
		e ||= {};
		let t = e.condition ? e.condition : qu;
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
			easing: Cn
		});
	}
}, od = {
	LEFT: "ArrowLeft",
	UP: "ArrowUp",
	RIGHT: "ArrowRight",
	DOWN: "ArrowDown"
}, sd = class extends Fu {
	constructor(e) {
		super(), e ||= {}, this.defaultCondition_ = function(e) {
			return Gu(e) && Ju(e);
		}, this.condition_ = e.condition === void 0 ? this.defaultCondition_ : e.condition, this.duration_ = e.duration === void 0 ? 100 : e.duration, this.pixelDelta_ = e.pixelDelta === void 0 ? 128 : e.pixelDelta;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == W.KEYDOWN) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r == od.DOWN || r == od.LEFT || r == od.RIGHT || r == od.UP)) {
				let i = e.map.getView(), a = i.getResolution();
				if (a === void 0) return !0;
				let o = a * this.pixelDelta_, s = 0, c = 0;
				r == od.DOWN ? c = -o : r == od.LEFT ? s = -o : r == od.RIGHT ? s = o : c = o;
				let l = [s, c];
				Un(l, i.getRotation()), Iu(i, l, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, cd = class extends Fu {
	constructor(e) {
		super(), e ||= {}, this.condition_ = e.condition ? e.condition : function(e) {
			return !Ku(e) && Ju(e);
		}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 100 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == W.KEYDOWN || e.type == W.KEYPRESS) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r === "+" || r === "-")) {
				let i = e.map, a = r === "+" ? this.delta_ : -this.delta_;
				Lu(i.getView(), a, void 0, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, ld = 40, ud = 300, dd = 3, fd = class extends Fu {
	constructor(e) {
		e ||= {}, super(e), this.totalDelta_ = 0, this.lastDelta_ = 0, this.maxDelta_ = e.maxDelta === void 0 ? 1 : e.maxDelta, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.timeout_ = e.timeout === void 0 ? 80 : e.timeout, this.useAnchor_ = e.useAnchor === void 0 || e.useAnchor, this.constrainResolution_ = e.constrainResolution !== void 0 && e.constrainResolution;
		let t = e.condition ? e.condition : Uu;
		this.condition_ = e.onFocusOnly ? zu(Hu, t) : t, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_, this.mode_ = void 0, this.trackpadEventGap_ = 400, this.trackpadTimeoutId_, this.deltaPerZoom_ = 300;
	}
	endInteraction_() {
		this.trackpadTimeoutId_ = void 0;
		let e = this.getMap();
		if (!e) return;
		let t = e.getView(), n = this.lastDelta_ ? this.lastDelta_ > 0 ? 1 : -1 : 0;
		t.endInteraction(this.constrainResolution_ || t.getConstrainResolution() ? 100 : void 0, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0);
	}
	handleEvent(e) {
		if (!this.condition_(e) || e.type !== W.WHEEL) return !0;
		let t = e.map, n = e.originalEvent;
		n.preventDefault();
		let r = n.ctrlKey && !e.ctrlKey;
		this.useAnchor_ && (this.lastAnchor_ = e.pixel);
		let i = n.deltaY;
		switch (n.deltaMode) {
			case WheelEvent.DOM_DELTA_LINE:
				i *= ld;
				break;
			case WheelEvent.DOM_DELTA_PAGE: i *= ud;
		}
		if (i === 0) return !1;
		this.lastDelta_ = i;
		let a = Date.now();
		this.startTime_ === void 0 && (this.startTime_ = a), (!this.mode_ || a - this.startTime_ > this.trackpadEventGap_) && (this.mode_ = Math.abs(i) < 4 ? "trackpad" : "wheel");
		let o = t.getView();
		if (this.mode_ === "trackpad") return this.trackpadTimeoutId_ ? clearTimeout(this.trackpadTimeoutId_) : (o.getAnimating() && o.cancelAnimations(), o.beginInteraction()), this.trackpadTimeoutId_ = setTimeout(this.endInteraction_.bind(this), this.timeout_), r && (i *= dd), o.adjustZoom(-i / this.deltaPerZoom_, this.lastAnchor_ ? t.getCoordinateFromPixel(this.lastAnchor_) : void 0), this.startTime_ = a, !1;
		this.totalDelta_ += i;
		let s = Math.max(this.timeout_ - (a - this.startTime_), 0);
		return clearTimeout(this.timeoutId_), this.timeoutId_ = setTimeout(this.handleWheelZoom_.bind(this, t), s), !1;
	}
	handleWheelZoom_(e) {
		let t = e.getView();
		t.getAnimating() && t.cancelAnimations();
		let n = -Zn(this.totalDelta_, -this.maxDelta_ * this.deltaPerZoom_, this.maxDelta_ * this.deltaPerZoom_) / this.deltaPerZoom_;
		(t.getConstrainResolution() || this.constrainResolution_) && (n = n ? n > 0 ? 1 : -1 : 0), Lu(t, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0, this.duration_), this.mode_ = void 0, this.totalDelta_ = 0, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_ = void 0;
	}
	setMouseAnchor(e) {
		this.useAnchor_ = e, e || (this.lastAnchor_ = null);
	}
}, pd = class extends Zu {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= Qt, super(t), this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.threshold_ = e.threshold === void 0 ? .3 : e.threshold, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		let t = 0, n = this.targetPointers[0], r = this.targetPointers[1], i = Math.atan2(r.clientY - n.clientY, r.clientX - n.clientX);
		if (this.lastAngle_ !== void 0) {
			let e = i - this.lastAngle_;
			this.rotationDelta_ += e, !this.rotating_ && Math.abs(this.rotationDelta_) > this.threshold_ && (this.rotating_ = !0), t = e;
		}
		this.lastAngle_ = i;
		let a = e.map, o = a.getView();
		o.getConstraints().rotation !== cu && (this.anchor_ = a.getCoordinateFromPixelInternal(a.getEventPixel(Qu(this.targetPointers))) ?? null, this.rotating_ && (a.render(), o.adjustRotationInternal(t, this.anchor_ ?? void 0)));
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
}, md = class extends Zu {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= Qt, super(t), this.anchor_ = null, this.duration_ = e.duration === void 0 ? 400 : e.duration, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1;
	}
	handleDragEvent(e) {
		let t = 1, n = this.targetPointers[0], r = this.targetPointers[1], i = n.clientX - r.clientX, a = n.clientY - r.clientY, o = Math.sqrt(i * i + a * a);
		this.lastDistance_ !== void 0 && (t = this.lastDistance_ / o), this.lastDistance_ = o;
		let s = e.map, c = s.getView();
		t != 1 && (this.lastScaleDelta_ = t), this.anchor_ = s.getCoordinateFromPixelInternal(s.getEventPixel(Qu(this.targetPointers))) ?? null, s.render(), c.adjustResolutionInternal(t, this.anchor_ ?? void 0);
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
function hd(e) {
	e ||= {};
	let t = new Jc(), n = new Wc(-.005, .05, 100);
	return (e.altShiftDragRotate === void 0 || e.altShiftDragRotate) && t.push(new ed()), (e.doubleClickZoom === void 0 || e.doubleClickZoom) && t.push(new Ru({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	})), (e.dragPan === void 0 || e.dragPan) && t.push(new $u({
		onFocusOnly: e.onFocusOnly,
		kinetic: n
	})), (e.pinchRotate === void 0 || e.pinchRotate) && t.push(new pd()), (e.pinchZoom === void 0 || e.pinchZoom) && t.push(new md({ duration: e.zoomDuration })), (e.keyboard === void 0 || e.keyboard) && (t.push(new sd()), t.push(new cd({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	}))), (e.mouseWheelZoom === void 0 || e.mouseWheelZoom) && t.push(new fd({
		onFocusOnly: e.onFocusOnly,
		duration: e.zoomDuration
	})), (e.shiftDragZoom === void 0 || e.shiftDragZoom) && t.push(new ad({ duration: e.zoomDuration })), t;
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
}, gd = class extends Xt {
	constructor(e) {
		super(), this.on, this.once, this.un, this.background_ = e.background;
		let t = Object.assign({}, e);
		typeof e.properties == "object" && (delete t.properties, Object.assign(t, e.properties)), t[q.OPACITY] = e.opacity === void 0 ? 1 : e.opacity, Nn(typeof t[q.OPACITY] == "number", "Layer opacity must be a number"), t[q.VISIBLE] = e.visible === void 0 || e.visible, t[q.Z_INDEX] = e.zIndex, t[q.MAX_RESOLUTION] = e.maxResolution === void 0 ? Infinity : e.maxResolution, t[q.MIN_RESOLUTION] = e.minResolution === void 0 ? 0 : e.minResolution, t[q.MIN_ZOOM] = e.minZoom === void 0 ? -Infinity : e.minZoom, t[q.MAX_ZOOM] = e.maxZoom === void 0 ? Infinity : e.maxZoom, this.className_ = t.className === void 0 ? "ol-layer" : t.className, delete t.className, this.setProperties(t), this.state_ = null;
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
		return t.opacity = Zn(Math.round(this.getOpacity() * 100) / 100, 0, 1), t.visible = this.getVisible(), t.extent = this.getExtent(), t.zIndex = n === void 0 && !t.managed ? Infinity : n, t.maxResolution = this.getMaxResolution(), t.minResolution = Math.max(this.getMinResolution(), 0), t.minZoom = this.getMinZoom(), t.maxZoom = this.getMaxZoom(), this.state_ = t, t;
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
		Nn(typeof e == "number", "Layer opacity must be a number"), this.set(q.OPACITY, e);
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
}, _d = {
	ADDLAYER: "addlayer",
	REMOVELAYER: "removelayer"
}, vd = class extends $t {
	constructor(e, t) {
		super(e), this.layer = t;
	}
}, yd = { LAYERS: "layers" }, bd = class e extends gd {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.layers;
		let n = e.layers;
		super(t), this.on, this.once, this.un, this.layersListenerKeys_ = [], this.listenerKeys_ = {}, this.addChangeListener(yd.LAYERS, this.handleLayersChanged_), n ? Array.isArray(n) ? n = new Jc(n.slice(), { unique: !0 }) : Nn(typeof n.getArray == "function", "Expected `layers` to be an array or a `Collection`") : n = new Jc(void 0, { unique: !0 }), this.setLayers(n);
	}
	handleLayerChange_() {
		this.changed();
	}
	handleLayersChanged_() {
		this.layersListenerKeys_.forEach(bn), this.layersListenerKeys_.length = 0;
		let e = this.getLayers();
		this.layersListenerKeys_.push(H(e, Gc.ADD, this.handleLayersAdd_, this), H(e, Gc.REMOVE, this.handleLayersRemove_, this));
		for (let e in this.listenerKeys_) this.listenerKeys_[e].forEach(bn);
		Sn(this.listenerKeys_);
		let t = e.getArray();
		for (let e = 0, n = t.length; e < n; e++) {
			let n = t[e];
			this.registerLayerListeners_(n), this.dispatchEvent(new vd(_d.ADDLAYER, n));
		}
		this.changed();
	}
	registerLayerListeners_(t) {
		let n = [H(t, ln.PROPERTYCHANGE, this.handleLayerChange_, this), H(t, W.CHANGE, this.handleLayerChange_, this)];
		t instanceof e && n.push(H(t, _d.ADDLAYER, this.handleLayerGroupAdd_, this), H(t, _d.REMOVELAYER, this.handleLayerGroupRemove_, this)), this.listenerKeys_[pr(t)] = n;
	}
	handleLayerGroupAdd_(e) {
		this.dispatchEvent(new vd(_d.ADDLAYER, e.layer));
	}
	handleLayerGroupRemove_(e) {
		this.dispatchEvent(new vd(_d.REMOVELAYER, e.layer));
	}
	handleLayersAdd_(e) {
		let t = e.element;
		this.registerLayerListeners_(t), this.dispatchEvent(new vd(_d.ADDLAYER, t)), this.changed();
	}
	handleLayersRemove_(e) {
		let t = e.element, n = pr(t);
		this.listenerKeys_[n].forEach(bn), delete this.listenerKeys_[n], this.dispatchEvent(new vd(_d.REMOVELAYER, t)), this.changed();
	}
	getLayers() {
		return this.get(yd.LAYERS);
	}
	setLayers(e) {
		let t = this.getLayers();
		if (t) {
			let e = t.getArray();
			for (let t = 0, n = e.length; t < n; ++t) this.dispatchEvent(new vd(_d.REMOVELAYER, e[t]));
		}
		this.set(yd.LAYERS, e);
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
			n.opacity *= r.opacity, n.visible = n.visible && r.visible, n.maxResolution = Math.min(n.maxResolution, r.maxResolution), n.minResolution = Math.max(n.minResolution, r.minResolution), n.minZoom = Math.max(n.minZoom, r.minZoom), n.maxZoom = Math.min(n.maxZoom, r.maxZoom), r.extent !== void 0 && (n.extent = n.extent === void 0 ? r.extent : _r(n.extent, r.extent)), n.zIndex === void 0 && (n.zIndex = i);
		}
		return t;
	}
	getSourceState() {
		return "ready";
	}
}, xd = {
	PRERENDER: "prerender",
	POSTRENDER: "postrender",
	PRECOMPOSE: "precompose",
	POSTCOMPOSE: "postcompose",
	RENDERCOMPLETE: "rendercomplete"
}, Sd = class extends gd {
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
		this.sourceChangeKey_ &&= (bn(this.sourceChangeKey_), null), this.sourceReady_ = !1;
		let e = this.getSource();
		e && (this.sourceChangeKey_ = H(e, W.CHANGE, this.handleSourceChange_, this), e.getState() === "ready" && (this.sourceReady_ = !0, setTimeout(() => {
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
		!e && n && (e = n.getView()), t = e instanceof pu ? {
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
		return Cd(i, r.viewState) && (!a || gr(a, r.extent));
	}
	getAttributions(e) {
		if (!this.isVisible(e)) return [];
		let t = this.getSource()?.getAttributions();
		if (!t) return [];
		let n = t(e instanceof pu ? e.getViewStateAndExtent() : e);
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
		this.mapPrecomposeKey_ &&= (bn(this.mapPrecomposeKey_), null), e || this.changed(), this.mapRenderKey_ &&= (bn(this.mapRenderKey_), null), e && (this.mapPrecomposeKey_ = H(e, xd.PRECOMPOSE, this.handlePrecompose_, this), this.mapRenderKey_ = H(this, W.CHANGE, e.render, e), this.changed());
	}
	handlePrecompose_(e) {
		let t = e.frameState?.layerStatesArray;
		if (!t) return;
		let n = this.getLayerState(!1);
		Nn(!t.some((e) => e.layer === n.layer), "A layer can only be added to the map once. Use either `layer.setMap()` or `map.addLayer()`, not both."), t.push(n);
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
function Cd(e, t) {
	if (!e.visible) return !1;
	let n = t.resolution;
	if (n < e.minResolution || n >= e.maxResolution) return !1;
	let r = t.zoom;
	return r > e.minZoom && r <= e.maxZoom;
}
// node_modules/quickselect/index.js
function wd(e, t, n = 0, r = e.length - 1, i = Ed) {
	for (; r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1);
			wd(e, t, Math.max(n, Math.floor(t - o * c / a + l)), Math.min(r, Math.floor(t + (a - o) * c / a + l)), i);
		}
		let a = e[t], o = n, s = r;
		for (Td(e, n, t), i(e[r], a) > 0 && Td(e, n, r); o < s;) {
			for (Td(e, o, s), o++, s--; i(e[o], a) < 0;) o++;
			for (; i(e[s], a) > 0;) s--;
		}
		i(e[n], a) === 0 ? Td(e, n, s) : (s++, Td(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
}
function Td(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function Ed(e, t) {
	return e < t ? -1 : +(e > t);
}
// node_modules/rbush/index.js
var Dd = class {
	constructor(e = 9) {
		this._maxEntries = Math.max(4, e), this._minEntries = Math.max(2, Math.ceil(this._maxEntries * .4)), this.clear();
	}
	all() {
		return this._all(this.data, []);
	}
	search(e) {
		let t = this.data, n = [];
		if (!zd(e, t)) return n;
		let r = this.toBBox, i = [];
		for (; t;) {
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = t.leaf ? r(o) : o;
				zd(e, s) && (t.leaf ? n.push(o) : Rd(e, s) ? this._all(o, n) : i.push(o));
			}
			t = i.pop();
		}
		return n;
	}
	collides(e) {
		let t = this.data;
		if (!zd(e, t)) return !1;
		let n = [];
		for (; t;) {
			for (let r = 0; r < t.children.length; r++) {
				let i = t.children[r], a = t.leaf ? this.toBBox(i) : i;
				if (zd(e, a)) {
					if (t.leaf || Rd(e, a)) return !0;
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
		return this.data = Bd([]), this;
	}
	remove(e, t) {
		if (!e) return this;
		let n = this.data, r = this.toBBox(e), i = [], a = [], o, s, c;
		for (; n || i.length;) {
			if (n || (n = i.pop(), s = i[i.length - 1], o = a.pop(), c = !0), n.leaf) {
				let r = Od(e, n.children, t);
				if (r !== -1) return n.children.splice(r, 1), i.push(n), this._condense(i), this;
			}
			!c && !n.leaf && Rd(n, r) ? (i.push(n), a.push(o), o = 0, s = n, n = n.children[0]) : s ? (o++, n = s.children[o], c = !1) : n = null;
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
		if (i <= a) return o = Bd(e.slice(t, n + 1)), kd(o, this.toBBox), o;
		r || (r = Math.ceil(Math.log(i) / Math.log(a)), a = Math.ceil(i / a ** (r - 1))), o = Bd([]), o.leaf = !1, o.height = r;
		let s = Math.ceil(i / a), c = s * Math.ceil(Math.sqrt(a));
		Vd(e, t, n, c, this.compareMinX);
		for (let i = t; i <= n; i += c) {
			let t = Math.min(i + c - 1, n);
			Vd(e, i, t, s, this.compareMinY);
			for (let n = i; n <= t; n += s) {
				let i = Math.min(n + s - 1, t);
				o.children.push(this._build(e, n, i, r - 1));
			}
		}
		return kd(o, this.toBBox), o;
	}
	_chooseSubtree(e, t, n, r) {
		for (; r.push(t), !(t.leaf || r.length - 1 === n);) {
			let n = Infinity, r = Infinity, i;
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = Pd(o), c = Id(e, o) - s;
				c < r ? (r = c, n = s < n ? s : n, i = o) : c === r && s < n && (n = s, i = o);
			}
			t = i || t.children[0];
		}
		return t;
	}
	_insert(e, t, n) {
		let r = n ? e : this.toBBox(e), i = [], a = this._chooseSubtree(r, this.data, t, i);
		for (a.children.push(e), jd(a, r); t >= 0 && i[t].children.length > this._maxEntries;) this._split(i, t), t--;
		this._adjustParentBBoxes(r, i, t);
	}
	_split(e, t) {
		let n = e[t], r = n.children.length, i = this._minEntries;
		this._chooseSplitAxis(n, i, r);
		let a = this._chooseSplitIndex(n, i, r), o = Bd(n.children.splice(a, n.children.length - a));
		o.height = n.height, o.leaf = n.leaf, kd(n, this.toBBox), kd(o, this.toBBox), t ? e[t - 1].children.push(o) : this._splitRoot(n, o);
	}
	_splitRoot(e, t) {
		this.data = Bd([e, t]), this.data.height = e.height + 1, this.data.leaf = !1, kd(this.data, this.toBBox);
	}
	_chooseSplitIndex(e, t, n) {
		let r, i = Infinity, a = Infinity;
		for (let o = t; o <= n - t; o++) {
			let t = Ad(e, 0, o, this.toBBox), s = Ad(e, o, n, this.toBBox), c = Ld(t, s), l = Pd(t) + Pd(s);
			c < i ? (i = c, r = o, a = l < a ? l : a) : c === i && l < a && (a = l, r = o);
		}
		return r || n - t;
	}
	_chooseSplitAxis(e, t, n) {
		let r = e.leaf ? this.compareMinX : Md, i = e.leaf ? this.compareMinY : Nd;
		this._allDistMargin(e, t, n, r) < this._allDistMargin(e, t, n, i) && e.children.sort(r);
	}
	_allDistMargin(e, t, n, r) {
		e.children.sort(r);
		let i = this.toBBox, a = Ad(e, 0, t, i), o = Ad(e, n - t, n, i), s = Fd(a) + Fd(o);
		for (let r = t; r < n - t; r++) {
			let t = e.children[r];
			jd(a, e.leaf ? i(t) : t), s += Fd(a);
		}
		for (let r = n - t - 1; r >= t; r--) {
			let t = e.children[r];
			jd(o, e.leaf ? i(t) : t), s += Fd(o);
		}
		return s;
	}
	_adjustParentBBoxes(e, t, n) {
		for (let r = n; r >= 0; r--) jd(t[r], e);
	}
	_condense(e) {
		for (let t = e.length - 1, n; t >= 0; t--) e[t].children.length === 0 ? t > 0 ? (n = e[t - 1].children, n.splice(n.indexOf(e[t]), 1)) : this.clear() : kd(e[t], this.toBBox);
	}
};
function Od(e, t, n) {
	if (!n) return t.indexOf(e);
	for (let r = 0; r < t.length; r++) if (n(e, t[r])) return r;
	return -1;
}
function kd(e, t) {
	Ad(e, 0, e.children.length, t, e);
}
function Ad(e, t, n, r, i) {
	i ||= Bd(null), i.minX = Infinity, i.minY = Infinity, i.maxX = -Infinity, i.maxY = -Infinity;
	for (let a = t; a < n; a++) {
		let t = e.children[a];
		jd(i, e.leaf ? r(t) : t);
	}
	return i;
}
function jd(e, t) {
	return e.minX = Math.min(e.minX, t.minX), e.minY = Math.min(e.minY, t.minY), e.maxX = Math.max(e.maxX, t.maxX), e.maxY = Math.max(e.maxY, t.maxY), e;
}
function Md(e, t) {
	return e.minX - t.minX;
}
function Nd(e, t) {
	return e.minY - t.minY;
}
function Pd(e) {
	return (e.maxX - e.minX) * (e.maxY - e.minY);
}
function Fd(e) {
	return e.maxX - e.minX + (e.maxY - e.minY);
}
function Id(e, t) {
	return (Math.max(t.maxX, e.maxX) - Math.min(t.minX, e.minX)) * (Math.max(t.maxY, e.maxY) - Math.min(t.minY, e.minY));
}
function Ld(e, t) {
	let n = Math.max(e.minX, t.minX), r = Math.max(e.minY, t.minY), i = Math.min(e.maxX, t.maxX), a = Math.min(e.maxY, t.maxY);
	return Math.max(0, i - n) * Math.max(0, a - r);
}
function Rd(e, t) {
	return e.minX <= t.minX && e.minY <= t.minY && t.maxX <= e.maxX && t.maxY <= e.maxY;
}
function zd(e, t) {
	return t.minX <= e.maxX && t.minY <= e.maxY && t.maxX >= e.minX && t.maxY >= e.minY;
}
function Bd(e) {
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
function Vd(e, t, n, r, i) {
	let a = [t, n];
	for (; a.length;) {
		if (n = a.pop(), t = a.pop(), n - t <= r) continue;
		let o = t + Math.ceil((n - t) / r / 2) * r;
		wd(e, o, t, n, i), a.push(t, o, o, n);
	}
}
// node_modules/ol/color.js
var Hd = [
	NaN,
	NaN,
	NaN,
	0
], Ud;
function Wd() {
	return Ud ||= Wn(1, 1, void 0, {
		willReadFrequently: !0,
		desynchronized: !0
	}), Ud;
}
var Gd = /^rgba?\(\s*(\d+%?)\s+(\d+%?)\s+(\d+%?)(?:\s*\/\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Kd = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, qd = /^rgba?\(\s*(\d+%)\s*,\s*(\d+%)\s*,\s*(\d+%)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, Jd = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function Yd(e, t) {
	return e.endsWith("%") ? Number(e.substring(0, e.length - 1)) / t : Number(e);
}
function Xd(e) {
	throw Error("failed to parse \"" + e + "\" as color");
}
function Zd(e) {
	if (e.toLowerCase().startsWith("rgb")) {
		let t = e.match(Kd) || e.match(Gd) || e.match(qd);
		if (t) {
			let e = t[4], n = 100 / 255;
			return [
				Zn(Yd(t[1], n) + .5 | 0, 0, 255),
				Zn(Yd(t[2], n) + .5 | 0, 0, 255),
				Zn(Yd(t[3], n) + .5 | 0, 0, 255),
				e === void 0 ? 1 : Zn(Yd(e, 100), 0, 1)
			];
		}
		Xd(e);
	}
	if (e.startsWith("#")) {
		if (Jd.test(e)) {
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
		Xd(e);
	}
	let t = Wd();
	t.fillStyle = "#abcdef";
	let n = t.fillStyle;
	t.fillStyle = e, t.fillStyle === n && (t.fillStyle = "#fedcba", n = t.fillStyle, t.fillStyle = e, t.fillStyle === n && Xd(e));
	let r = t.fillStyle;
	if (r.startsWith("#") || r.startsWith("rgba")) return Zd(r);
	t.clearRect(0, 0, 1, 1), t.fillRect(0, 0, 1, 1);
	let i = Array.from(t.getImageData(0, 0, 1, 1).data);
	return i[3] = Hn(i[3] / 255, 3), i;
}
function Qd(e) {
	return typeof e == "string" ? e : ff(e);
}
var $d = 1024, ef = {}, tf = 0;
function nf(e) {
	if (e.length === 4) return e;
	let t = e.slice();
	return t[3] = 1, t;
}
function rf(e) {
	return e > .0031308 ? e ** (1 / 2.4) * 269.025 - 14.025 : e * 3294.6;
}
function af(e) {
	return e > .2068965 ? e ** 3 : (e - 4 / 29) * (108 / 841);
}
function of(e) {
	return e > 10.314724 ? ((e + 14.025) / 269.025) ** 2.4 : e / 3294.6;
}
function sf(e) {
	return e > .0088564 ? e ** (1 / 3) : e / (108 / 841) + 4 / 29;
}
function cf(e) {
	let t = of(e[0]), n = of(e[1]), r = of(e[2]), i = sf(t * .222488403 + n * .716873169 + r * .06060791), a = 500 * (sf(t * .452247074 + n * .399439023 + r * .148375274) - i), o = 200 * (i - sf(t * .016863605 + n * .117638439 + r * .865350722)), s = 180 / Math.PI * Math.atan2(o, a);
	return [
		116 * i - 16,
		Math.sqrt(a * a + o * o),
		s < 0 ? s + 360 : s,
		e[3]
	];
}
function lf(e) {
	let t = (e[0] + 16) / 116, n = e[1], r = e[2] * Math.PI / 180, i = af(t), a = af(t + n / 500 * Math.cos(r)), o = af(t - n / 200 * Math.sin(r)), s = rf(a * 3.021973625 - i * 1.617392459 - o * .404875592), c = rf(a * -.943766287 + i * 1.916279586 + o * .027607165), l = rf(a * .069407491 - i * .22898585 + o * 1.159737864);
	return [
		Zn(s + .5 | 0, 0, 255),
		Zn(c + .5 | 0, 0, 255),
		Zn(l + .5 | 0, 0, 255),
		e[3]
	];
}
function uf(e) {
	if (e === "none") return Hd;
	if (ef.hasOwnProperty(e)) return ef[e];
	if (tf >= $d) {
		let e = 0;
		for (let t in ef) e++ & 3 || (delete ef[t], --tf);
	}
	let t = Zd(e);
	t.length !== 4 && Xd(e);
	for (let n of t) isNaN(n) && Xd(e);
	return ef[e] = t, ++tf, t;
}
function df(e) {
	return Array.isArray(e) ? e : uf(e);
}
function ff(e) {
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
var pf = 0, mf = 1 << pf++, J = 1 << pf++, hf = 1 << pf++, gf = 1 << pf++, _f = 1 << pf++, vf = 1 << pf++, yf = 2 ** pf - 1, bf = {
	[mf]: "boolean",
	[J]: "number",
	[hf]: "string",
	[gf]: "color",
	[_f]: "number[]",
	[vf]: "size"
}, xf = Object.keys(bf).map(Number).sort(dn);
function Sf(e) {
	return e in bf;
}
function Cf(e) {
	let t = [];
	for (let n of xf) wf(e, n) && t.push(bf[n]);
	return t.length === 0 ? "untyped" : t.length < 3 ? t.join(" or ") : t.slice(0, -1).join(", ") + ", or " + t[t.length - 1];
}
function wf(e, t) {
	return (e & t) === t;
}
function Tf(e, t) {
	return !!(e & t);
}
function Ef(e, t) {
	return e === t;
}
function Df(e) {
	return e instanceof Error ? e.message : String(e);
}
var Of = class {
	constructor(e, t) {
		if (!Sf(e)) throw Error(`literal expressions must have a specific type, got ${Cf(e)}`);
		this.type = e, this.value = t;
	}
}, kf = class {
	constructor(e, t, ...n) {
		this.type = e, this.operator = t, this.args = n;
	}
};
function Af(e) {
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
function jf(e, t, n) {
	switch (typeof e) {
		case "boolean":
			if (Ef(t, hf)) return new Of(hf, e ? "true" : "false");
			if (!wf(t, mf)) throw Error(`got a boolean, but expected ${Cf(t)}`);
			return new Of(mf, e);
		case "number":
			if (Ef(t, vf)) return new Of(vf, En(e));
			if (Ef(t, mf)) return new Of(mf, !!e);
			if (Ef(t, hf)) return new Of(hf, e.toString());
			if (!wf(t, J)) throw Error(`got a number, but expected ${Cf(t)}`);
			return new Of(J, e);
		case "string":
			if (Ef(t, gf)) return new Of(gf, uf(e));
			if (Ef(t, mf)) return new Of(mf, !!e);
			if (!wf(t, hf)) throw Error(`got a string, but expected ${Cf(t)}`);
			return new Of(hf, e);
	}
	if (!Array.isArray(e)) throw Error("expression must be an array or a primitive value");
	if (e.length === 0) throw Error("empty expression");
	if (typeof e[0] == "string") return Xf(e, t, n);
	for (let t of e) if (typeof t != "number") throw Error("expected an array of numbers");
	if (Ef(t, vf)) {
		if (e.length !== 2) throw Error(`expected an array of two values for a size, got ${e.length}`);
		return new Of(vf, e);
	}
	if (Ef(t, gf)) {
		if (e.length === 3) return new Of(gf, [...e, 1]);
		if (e.length === 4) return new Of(gf, e);
		throw Error(`expected an array of 3 or 4 values for a color, got ${e.length}`);
	}
	if (!wf(t, _f)) throw Error(`got an array of numbers, but expected ${Cf(t)}`);
	return new Of(_f, e);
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
}, Mf = {
	[Y.Get]: Q(X(1, Infinity), Nf),
	[Y.Var]: Pf(),
	[Y.Has]: Q(X(1, Infinity), Nf),
	[Y.Id]: Q(Ff, zf),
	[Y.Concat]: Q(X(2, Infinity), Z(hf)),
	[Y.GeometryType]: Q(If, zf),
	[Y.LineMetric]: Q(Lf, zf),
	[Y.Resolution]: Q(Rf, zf),
	[Y.Zoom]: Q(Rf, zf),
	[Y.Time]: Q(Rf, zf),
	[Y.Any]: Q(X(2, Infinity), Z(mf)),
	[Y.All]: Q(X(2, Infinity), Z(mf)),
	[Y.Not]: Q(X(1, 1), Z(mf)),
	[Y.Equal]: Q(X(2, 2), Vf()),
	[Y.NotEqual]: Q(X(2, 2), Vf()),
	[Y.GreaterThan]: Q(X(2, 2), Z(J)),
	[Y.GreaterThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.LessThan]: Q(X(2, 2), Z(J)),
	[Y.LessThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.Multiply]: Q(X(2, Infinity), Bf),
	[Y.Coalesce]: Q(X(2, Infinity), Bf),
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
	[Y.Match]: Q(X(4, Infinity), Uf, Wf),
	[Y.Between]: Q(X(3, 3), Z(J)),
	[Y.Interpolate]: Q(X(6, Infinity), Uf, Kf),
	[Y.InterpolateHcl]: Q(X(6, Infinity), Uf, Gf, Kf),
	[Y.Case]: Q(X(3, Infinity), Hf, qf),
	[Y.In]: Q(X(2, 2), Jf),
	[Y.Number]: Q(X(1, Infinity), Z(yf)),
	[Y.String]: Q(X(1, Infinity), Z(yf)),
	[Y.Array]: Q(X(1, Infinity), Z(J)),
	[Y.Color]: Q(X(1, 4), Z(J)),
	[Y.Band]: Q(X(1, 3), Z(J)),
	[Y.Palette]: Q(X(2, 2), Yf),
	[Y.ToString]: Q(X(1, 1), Z(mf | J | hf | gf))
};
function Nf(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = e[a + 1];
		switch (typeof r) {
			case "number":
				i[a] = new Of(J, r);
				break;
			case "string":
				i[a] = new Of(hf, r);
				break;
			default: throw Error(`expected a string key or numeric array index for a get operation, got ${r}`);
		}
		a === 0 && n.properties.set(String(r), t);
	}
	return i;
}
function Pf() {
	return function(e, t, n) {
		let r = e[1];
		if (typeof r != "string") throw Error("expected a string argument for var operation");
		let i = t, a = n.inputVariables?.[r];
		if (a !== void 0) {
			let e = jf(a, yf, n);
			if (!(e instanceof Of)) throw Error(`style variables should only be literal values (no expressions!), variable name: ${r}`);
			let o = e.type;
			if (typeof a == "string" && Tf(i, gf) && !Tf(i, hf) ? o = gf : Array.isArray(a) && a.length === 2 && Tf(i, vf) && !Tf(i, _f) && (o = vf), i &= o, i === 0) throw Error(`the type expected from the var operator (${Cf(t)}) did not have any overlap with the type of the corresponding style variables (${Cf(o)}), variable name: ${r}`);
		}
		if (n.variables.has(r)) {
			let e = n.variables.get(r);
			if (i &= e, i === 0) throw Error(`a new type expected from the var operator (${Cf(t)}) did not have any overlap with the previous type expected for it (${Cf(e)}), variable name: ${r}`);
		}
		return n.variables.set(r, i), new kf(i, "var", new Of(hf, r));
	};
}
function Ff(e, t, n) {
	n.featureId = !0;
}
function If(e, t, n) {
	n.geometryType = !0;
}
function Lf(e, t, n) {
	n.mCoordinate = !0;
}
function Rf(e, t, n) {
	n.mapState = !0;
}
function zf(e, t, n) {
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
function Bf(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = jf(e[a + 1], t, n);
		i[a] = r;
	}
	return i;
}
function Z(e) {
	return function(t, n, r) {
		let i = t.length - 1, a = Array(i);
		for (let n = 0; n < i; ++n) {
			let i = jf(t[n + 1], e, r);
			a[n] = i;
		}
		return a;
	};
}
function Vf() {
	return function(e, t, n) {
		let r = e[0], i = e.length - 1, a = Array(i), o = yf;
		for (let t = 0; t < i; ++t) {
			let r = jf(e[t + 1], o, n);
			o &= r.type;
		}
		if (o === 0) throw Error(`no common type was found among the arguments of ${r}`);
		for (let t = 0; t < i; ++t) {
			let r = jf(e[t + 1], o, n);
			a[t] = r;
		}
		return a;
	};
}
function Hf(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 0) throw Error(`expected an odd number of arguments for ${r}, got ${i} instead`);
}
function Uf(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 1) throw Error(`expected an even number of arguments for operation ${r}, got ${i} instead`);
}
function Wf(e, t, n) {
	let r = e.length - 1, i = jf(e[e.length - 1], t, n), a = hf | J | mf, o = Array(r - 2);
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = jf(e[t + 2], a, n);
			a &= r.type;
		} catch (e) {
			let n = Df(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		if (a === 0) throw Error("no common type was found among the arguments of match expression");
	}
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = jf(e[t + 2], a, n);
			o[t] = r;
		} catch (e) {
			let n = Df(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		try {
			let r = jf(e[t + 3], i.type, n);
			o[t + 1] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 2} of match expression: ${Df(e)}`);
		}
	}
	return [
		jf(e[1], a, n),
		...o,
		i
	];
}
function Gf(e, t, n) {
	if (!wf(t, gf)) throw Error(`the ${e[0]} operator can only return a color, got ${Cf(t)}`);
}
function Kf(e, t, n) {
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
	let a = new Of(J, i), o;
	try {
		o = jf(e[2], J, n);
	} catch (e) {
		throw Error(`failed to parse argument 1 in interpolate expression: ${Df(e)}`);
	}
	let s = Array(e.length - 3);
	for (let r = 0; r < s.length; r += 2) {
		try {
			let t = jf(e[r + 3], J, n);
			s[r] = t;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 2} for interpolate expression: ${Df(e)}`);
		}
		try {
			let i = jf(e[r + 4], t, n);
			s[r + 1] = i;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 3} for interpolate expression: ${Df(e)}`);
		}
	}
	return [
		a,
		o,
		...s
	];
}
function qf(e, t, n) {
	let r = jf(e[e.length - 1], t, n), i = Array(e.length - 1);
	for (let t = 0; t < i.length - 1; t += 2) {
		try {
			let r = jf(e[t + 1], mf, n);
			i[t] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t} of case expression: ${Df(e)}`);
		}
		try {
			let a = jf(e[t + 2], r.type, n);
			i[t + 1] = a;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 1} of case expression: ${Df(e)}`);
		}
	}
	return i[i.length - 1] = r, i;
}
function Jf(e, t, n) {
	let r = e[2];
	if (!Array.isArray(r)) throw Error("the second argument for the \"in\" operator must be an array");
	let i;
	if (r[0] === "literal") {
		if (r = r[1], !Array.isArray(r)) throw Error("failed to parse \"in\" expression: the literal operator must be followed by an array");
	} else if (typeof r[0] == "string") throw Error("for the \"in\" operator, a string array should be wrapped in a \"literal\" operator to disambiguate from expressions");
	i = typeof r[0] == "string" ? hf : J;
	let a = Array(r.length);
	for (let e = 0; e < a.length; e++) try {
		let t = jf(r[e], i, n);
		a[e] = t;
	} catch (t) {
		throw Error(`failed to parse haystack item ${e} for "in" expression: ${Df(t)}`);
	}
	return [jf(e[1], i, n), ...a];
}
function Yf(e, t, n) {
	let r;
	try {
		r = jf(e[1], J, n);
	} catch (e) {
		throw Error(`failed to parse first argument in palette expression: ${Df(e)}`);
	}
	let i = e[2];
	if (!Array.isArray(i)) throw Error("the second argument of palette must be an array");
	let a = Array(i.length);
	for (let e = 0; e < a.length; e++) {
		let t;
		try {
			t = jf(i[e], gf, n);
		} catch (t) {
			throw Error(`failed to parse color at index ${e} in palette expression: ${Df(t)}`);
		}
		if (!(t instanceof Of)) throw Error(`the palette color at index ${e} must be a literal value`);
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
		return new kf(n, i, ...a);
	};
}
function Xf(e, t, n) {
	let r = e[0], i = Mf[r];
	if (!i) throw Error(`unknown operator: ${r}`);
	return i(e, t, n);
}
function Zf(e) {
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
		case "GeometryCollection": return Zf(e.getGeometries()[0]);
		default: return "";
	}
}
// node_modules/ol/expr/cpu.js
function Qf() {
	return {
		variables: {},
		properties: {},
		resolution: NaN,
		featureId: null,
		geometryType: ""
	};
}
function $f(e, t, n) {
	return ep(jf(e, t, n), n);
}
function ep(e, t) {
	if (e instanceof Of) {
		if (e.type === gf && typeof e.value == "string") {
			let t = uf(e.value);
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
		case Y.Coalesce: return rp(e, t);
		case Y.Get:
		case Y.Var:
		case Y.Has: return ip(e, t);
		case Y.Id: return (e) => e.featureId ?? "";
		case Y.GeometryType: return (e) => e.geometryType;
		case Y.Concat: {
			let n = e.args.map((e) => ep(e, t));
			return (e) => "".concat(...n.map((t) => (t(e) ?? "").toString()));
		}
		case Y.Resolution: return (e) => e.resolution;
		case Y.Any:
		case Y.All:
		case Y.Between:
		case Y.In:
		case Y.Not: return op(e, t);
		case Y.Equal:
		case Y.NotEqual:
		case Y.LessThan:
		case Y.LessThanOrEqualTo:
		case Y.GreaterThan:
		case Y.GreaterThanOrEqualTo: return ap(e, t);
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
		case Y.Sqrt: return sp(e, t);
		case Y.Case: return cp(e, t);
		case Y.Match: return lp(e, t);
		case Y.Interpolate:
		case Y.InterpolateHcl: return up(e, t);
		case Y.ToString: return dp(e, t);
		case Y.Array: return tp(e, t);
		case Y.Color: return np(e, t);
		default: throw Error(`Unsupported operator ${n}`);
	}
}
function tp(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = ep(e.args[i], t);
	if (e.type === gf && (n === 3 || n === 4)) {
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
function np(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = ep(e.args[i], t);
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
function rp(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = ep(e.args[n], t);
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
function ip(e, t) {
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
function ap(e, t) {
	let n = e.operator, r = ep(e.args[0], t), i = ep(e.args[1], t);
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
function op(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = ep(e.args[n], t);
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
function sp(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = ep(e.args[n], t);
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
function cp(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = ep(e.args[i], t);
	return (e) => {
		for (let t = 0; t < n - 1; t += 2) if (r[t](e)) return r[t + 1](e);
		return r[n - 1](e);
	};
}
function lp(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = ep(e.args[i], t);
	return (e) => {
		let t = r[0](e);
		for (let i = 1; i < n - 1; i += 2) if (t === r[i](e)) return r[i + 1](e);
		return r[n - 1](e);
	};
}
function up(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = ep(e.args[i], t);
	let i = e.operator === Y.InterpolateHcl ? mp : pp;
	return (e) => {
		let t = r[0](e), a = r[1](e), o, s;
		for (let c = 2; c < n; c += 2) {
			let n = r[c](e), l = r[c + 1](e), u = Array.isArray(l);
			if (u && (l = nf(l)), n >= a) return c === 2 ? l : u ? i(t, a, o, s, n, l) : fp(t, a, o, s, n, l);
			o = n, s = l;
		}
		return s;
	};
}
function dp(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = ep(e.args[n], t);
	switch (n) {
		case Y.ToString: return (t) => {
			let n = i[0](t);
			return e.args[0].type === gf ? ff(n) : n.toString();
		};
		default: throw Error(`Unsupported convert operator ${n}`);
	}
}
function fp(e, t, n, r, i, a) {
	let o = i - n;
	if (o === 0) return r;
	let s = t - n;
	return r + (e === 1 ? s / o : (e ** +s - 1) / (e ** +o - 1)) * (a - r);
}
function pp(e, t, n, r, i, a) {
	return i - n === 0 ? r : [
		fp(e, t, n, r[0], i, a[0]),
		fp(e, t, n, r[1], i, a[1]),
		fp(e, t, n, r[2], i, a[2]),
		fp(e, t, n, r[3], i, a[3])
	];
}
function mp(e, t, n, r, i, a) {
	if (i - n === 0) return r;
	let o = cf(r), s = cf(a), c = s[2] - o[2];
	return c > 180 ? c -= 360 : c < -180 && (c += 360), lf([
		fp(e, t, n, o[0], i, s[0]),
		fp(e, t, n, o[1], i, s[1]),
		o[2] + fp(e, t, n, 0, i, c),
		fp(e, t, n, r[3], i, a[3])
	]);
}
// node_modules/ol/ImageState.js
var $ = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
}, hp = class {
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
		let n = gp(e, t);
		return n in this.cache_ ? this.cache_[n] : null;
	}
	getPattern(e, t) {
		let n = gp(e, t);
		return n in this.patternCache_ ? this.patternCache_[n] : null;
	}
	set(e, t, n, r) {
		let i = gp(e, t), a = i in this.cache_;
		if (n && (this.cache_[i] = n), r && n) {
			if (n.getImageState() === $.IDLE && n.load(), n.getImageState() === $.LOADING) n.ready().then(() => {
				let e = kn().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			});
			else {
				let e = kn().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			}
		}
		a || ++this.cacheSize_;
	}
	setSize(e) {
		this.maxCacheSize_ = e, this.expire();
	}
};
function gp(e, t) {
	let n = t ? df(t) : "null";
	return e + ":" + n;
}
var _p = new hp(), vp = null, yp = class extends vn {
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
			vp ||= Wn(1, 1, void 0, { willReadFrequently: !0 }), vp.drawImage(e, 0, 0);
			try {
				vp.getImageData(0, 0, 1, 1), this.tainted_ = !1;
			} catch {
				vp = null, this.tainted_ = !0;
			}
		}
		return this.tainted_ === !0;
	}
	dispatchChangeEvent_() {
		this.dispatchEvent(W.CHANGE);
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
				let t = e[0], n = e[1], r = Wn(t, n);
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
			this.image_ instanceof HTMLImageElement && Qn(this.image_, this.src_).then((e) => {
				this.image_ = e, this.handleImageLoad_();
			}).catch(this.handleImageError_.bind(this));
		}
	}
	replaceColor_(e) {
		if (!this.color_ || this.canvas_[e] || this.imageState_ !== $.LOADED) return;
		let t = this.image_;
		if (!t) return;
		let n = Wn(Math.ceil(t.width * e), Math.ceil(t.height * e)), r = n.canvas;
		n.scale(e, e), n.drawImage(t, 0, 0), n.globalCompositeOperation = "multiply", n.fillStyle = Qd(this.color_), n.fillRect(0, 0, r.width / e, r.height / e), n.globalCompositeOperation = "destination-in", n.drawImage(t, 0, 0), this.canvas_[e] = r;
	}
	ready() {
		return this.ready_ ||= new Promise((e) => {
			if (this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) e();
			else {
				let t = () => {
					(this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) && (this.removeEventListener(W.CHANGE, t), e());
				};
				this.addEventListener(W.CHANGE, t);
			}
		}), this.ready_;
	}
};
function bp(e, t, n, r, i, a) {
	let o = t === void 0 ? void 0 : _p.get(t, i);
	return o || (o = new yp(e, e && "src" in e ? e.src || void 0 : t, n, r, i), t !== void 0 && _p.set(t, i, o, a)), a && o && t !== void 0 && !_p.getPattern(t, i) && _p.set(t, i, o, a), o;
}
// node_modules/ol/colorlike.js
function xp(e) {
	return e ? Array.isArray(e) ? ff(e) : typeof e == "object" && "src" in e ? Sp(e) : e : null;
}
function Sp(e) {
	if (!e.offset || !e.size) return _p.getPattern(e.src, e.color ?? null);
	let t = e.src + ":" + e.offset, n = _p.getPattern(t, e.color ?? null);
	if (n) return n;
	let r = _p.get(e.src, null);
	if (!r || r.getImageState() !== $.LOADED) return null;
	let i = Wn(e.size[0], e.size[1]);
	return i.drawImage(r.getImage(1), e.offset[0], e.offset[1], e.size[0], e.size[1], 0, 0, e.size[0], e.size[1]), bp(i.canvas, t, {}, $.LOADED, e.color ?? null, !0), _p.getPattern(t, e.color ?? null);
}
// node_modules/ol/render/canvas.js
var Cp = "10px sans-serif", wp = "#000", Tp = "round", Ep = [], Dp = "round", Op = "#000", kp = "center", Ap = "middle", jp = [
	0,
	0,
	0,
	0
], Mp = new Xt(), Np = null, Pp, Fp = {}, Ip = /* @__PURE__ */ new Set([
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
function Lp(e, t, n) {
	return `${e} ${t} 16px "${n}"`;
}
var Rp = (function() {
	let e, t;
	async function n(e) {
		await t.ready;
		let n = Ou(e);
		if (!n) return !1;
		let r = n.families[0].toLowerCase(), i = n.weight, a = [];
		return t.forEach((e) => {
			let t = e.family.replace(/^['"]|['"]$/g, "").toLowerCase(), o = Du[e.weight] || e.weight;
			t === r && e.style === n.style && o == i && a.push(e);
		}), a.length !== 0 && (await Promise.all(a.map((e) => e.load().then(() => !0, () => !1)))).some((e) => e);
	}
	async function r() {
		await t.ready;
		let i = !0, a = Mp.getProperties(), o = Object.keys(a).filter((e) => a[e] < 100);
		for (let e = o.length - 1; e >= 0; --e) {
			let t = o[e], r = a[t];
			r < 100 && (await n(t) ? (Sn(Fp), Mp.set(t, 100)) : (r += 10, Mp.set(t, r, !0), r < 100 && (i = !1)));
		}
		e = void 0, i || (e = setTimeout(r, 100));
	}
	return async function(n) {
		t ||= gn ? self.fonts : document.fonts;
		let i = Ou(n);
		if (!i) return;
		let a = i.families, o = !1;
		for (let e of a) {
			if (Ip.has(e)) continue;
			let t = Lp(i.style, i.weight, e);
			Mp.get(t) === void 0 && (Mp.set(t, 0, !0), o = !0);
		}
		o && (clearTimeout(e), e = setTimeout(r, 100));
	};
})(), zp = (function() {
	let e;
	return function(t) {
		let n = Fp[t];
		if (n == null) {
			if (gn) {
				let e = Ou(t), r = Bp(t, "Žg");
				n = (!e || isNaN(Number(e.lineHeight)) ? 1.2 : Number(e.lineHeight)) * (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent);
			} else e || (e = document.createElement("div"), e.innerHTML = "M", e.style.minHeight = "0", e.style.maxHeight = "none", e.style.height = "auto", e.style.padding = "0", e.style.border = "none", e.style.position = "absolute", e.style.display = "block", e.style.left = "-99999px"), e.style.font = t, document.body.appendChild(e), n = e.offsetHeight, document.body.removeChild(e);
			Fp[t] = n;
		}
		return n;
	};
})();
function Bp(e, t) {
	return Np ||= Wn(1, 1), e != Pp && (Np.font = e, Pp = Np.font), Np.measureText(t);
}
function Vp(e, t) {
	return Bp(e, t).width;
}
function Hp(e, t, n) {
	if (t in n) return n[t];
	let r = t.split("\n").reduce((t, n) => Math.max(t, Vp(e, n)), 0);
	return n[t] = r, r;
}
function Up(e, t) {
	let n = [], r = [], i = [], a = 0, o = 0, s = 0, c = 0;
	for (let l = 0, u = t.length; l <= u; l += 2) {
		let d = t[l];
		if (d === "\n" || l === u) {
			a = Math.max(a, o), i.push(o), o = 0, s += c, c = 0;
			continue;
		}
		let f = t[l + 1] || e.font, p = Vp(f, d);
		n.push(p), o += p;
		let m = zp(f);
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
function Wp(e, t, n, r, i, a, o, s, c, l, u) {
	e.save(), n !== 1 && (e.globalAlpha === void 0 ? e.globalAlpha = function(e) {
		return e.globalAlpha *= n;
	} : e.globalAlpha *= n), t && e.transform.apply(e, t), r.contextInstructions ? (e.translate(c, l), e.scale(u[0], u[1]), Gp(r, e)) : u[0] < 0 || u[1] < 0 ? (e.translate(c, l), e.scale(u[0], u[1]), e.drawImage(r, i, a, o, s, 0, 0, o, s)) : e.drawImage(r, i, a, o, s, c, l, o * u[0], s * u[1]), e.restore();
}
function Gp(e, t) {
	let n = t, r = e.contextInstructions;
	for (let e = 0, t = r.length; e < t; e += 2) if (Array.isArray(r[e + 1])) n[r[e]].apply(n, r[e + 1]);
	else {
		let t = r[e];
		n[t] = r[e + 1];
	}
}
// node_modules/ol/style/Image.js
var Kp = class e {
	constructor(e) {
		this.opacity_ = e.opacity, this.rotateWithView_ = e.rotateWithView, this.rotation_ = e.rotation, this.scale_ = e.scale, this.scaleArray_ = En(e.scale), this.displacement_ = e.displacement, this.declutterMode_ = e.declutterMode;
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
		this.scale_ = e, this.scaleArray_ = En(e);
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
}, qp = class e extends Kp {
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
		let t = this.fill_?.getKey(), n = `${e},${this.angle_},${this.radius},${this.radius2_},${this.points_},${t}` + Object.values(this.renderOptions_).join(","), r = _p.get(n, null)?.getImage(1);
		if (!r) {
			let t = this.renderOptions_, i = Math.ceil(t.size * e), a = Wn(i, i);
			this.draw_(t, a, e), r = a.canvas;
			let o = new yp(r, void 0, {}, $.LOADED, null);
			_p.set(n, null, o), createImageBitmap(r).then((e) => {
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
		let e = Tp, t = Dp, n = 0, r = null, i = 0, a, o = 0;
		this.stroke_ && (a = xp(this.stroke_.getColor() ?? "#000"), o = this.stroke_.getWidth() ?? 1, r = this.stroke_.getLineDash(), i = this.stroke_.getLineDashOffset() ?? 0, t = this.stroke_.getLineJoin() ?? "round", e = this.stroke_.getLineCap() ?? "round", n = this.stroke_.getMiterLimit() ?? 10);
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
			e === null && (e = wp), t.fillStyle = xp(e), t.fill();
		}
		e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineCap = e.lineCap, t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	createHitDetectionCanvas_(e) {
		let t;
		if (this.fill_) {
			let n = this.fill_.getColor(), r = 0;
			typeof n == "string" && (n = df(n)), n === null ? r = 1 : Array.isArray(n) && (r = n.length === 4 ? n[3] : 1), r === 0 && (t = Wn(e.size, e.size), this.drawHitDetectionCanvas_(e, t));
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
		t.translate(e.size / 2, e.size / 2), this.createPath_(t), t.fillStyle = wp, t.fill(), e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	ready() {
		return this.fill_ ? this.fill_.ready() : Promise.resolve();
	}
}, Jp = class e extends qp {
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
}, Yp = class e {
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
			let t = bp(null, e.src, { crossOrigin: "anonymous" }, void 0, e.offset ? null : e.color ? e.color : null, !(e.offset && e.size));
			t.ready().then(() => {
				this.patternImage_ = null;
			}), t.getImageState() === $.IDLE && t.load(), t.getImageState() === $.LOADING && (this.patternImage_ = t);
		}
		this.color_ = e;
	}
	getKey() {
		let e = this.getColor();
		return e ? e instanceof CanvasPattern || e instanceof CanvasGradient ? pr(e) : typeof e == "object" && "src" in e ? e.src + ":" + e.offset : df(e).toString() : "";
	}
	loading() {
		return !!this.patternImage_;
	}
	ready() {
		return this.patternImage_ ? this.patternImage_.ready() : Promise.resolve();
	}
};
// node_modules/ol/style/Icon.js
function Xp(e, t, n, r) {
	return n !== void 0 && r !== void 0 ? [n / e, r / t] : n === void 0 ? r === void 0 ? 1 : r / t : n / e;
}
var Zp = class e extends Kp {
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
		Nn(!(o !== void 0 && a), "`image` and `src` cannot be provided at the same time"), (o === void 0 || o.length === 0) && a && (o = a.src || pr(a)), Nn(o !== void 0 && o.length > 0, "A defined and non-empty `src` or `image` must be provided"), Nn(e.width === void 0 && e.height === void 0 || e.scale === void 0, "`width` or `height` cannot be provided together with `scale`");
		let s;
		if (e.src === void 0 ? a !== void 0 && (s = "complete" in a ? a.complete ? a.src ? $.LOADED : $.IDLE : $.LOADING : $.LOADED) : s = $.IDLE, this.color_ = e.color === void 0 ? null : df(e.color), this.iconImage_ = bp(a, o, {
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
						n && this.setScale(Xp(n[0], n[1], e.width, e.height));
					};
					this.listenImageChange(t);
					return;
				}
			}
			t !== void 0 && this.setScale(Xp(t, n, e.width, e.height));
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
		let t = e ? df(e) : null;
		if (this.color_ === t || this.color_ && t && this.color_.length === t.length && this.color_.every((e, n) => e === t[n])) return;
		this.color_ = t;
		let n = this.getSrc(), r = n === void 0 ? this.getHitDetectionImage() : null, i = n === void 0 ? this.iconImage_.getImageState() : $.IDLE;
		this.iconImage_ = bp(r, n, {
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
		this.iconImage_ = bp(null, e, {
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
		this.iconImage_.addEventListener(W.CHANGE, e);
	}
	load() {
		this.iconImage_.load();
	}
	unlistenImageChange(e) {
		this.iconImage_.removeEventListener(W.CHANGE, e);
	}
	ready() {
		return this.iconImage_.ready();
	}
}, Qp = class e {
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
}, $p = class e {
	constructor(e) {
		e ||= {}, this.geometry_ = null, this.geometryFunction_ = rm, e.geometry !== void 0 && this.setGeometry(e.geometry), this.fill_ = e.fill === void 0 ? null : e.fill, this.image_ = e.image === void 0 ? null : e.image, this.renderer_ = e.renderer === void 0 ? null : e.renderer, this.hitDetectionRenderer_ = e.hitDetectionRenderer === void 0 ? null : e.hitDetectionRenderer, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.text_ = e.text === void 0 ? null : e.text, this.zIndex_ = e.zIndex;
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
		}) : this.geometryFunction_ = rm, this.geometry_ = e;
	}
	setZIndex(e) {
		this.zIndex_ = e;
	}
};
function em(e) {
	let t;
	if (typeof e == "function") t = e;
	else {
		let n;
		Array.isArray(e) ? n = e : (Nn(typeof e.getZIndex == "function", "Expected an `Style` or an array of `Style`"), n = [e]), t = function() {
			return n;
		};
	}
	return t;
}
var tm = null;
function nm(e, t) {
	if (!tm) {
		let e = new Yp({ color: "rgba(255,255,255,0.4)" }), t = new Qp({
			color: "#3399CC",
			width: 1.25
		});
		tm = [new $p({
			image: new Jp({
				fill: e,
				stroke: t,
				radius: 5
			}),
			fill: e,
			stroke: t
		})];
	}
	return tm;
}
function rm(e) {
	return e.getGeometry();
}
// node_modules/ol/style/Text.js
var im = "#333", am = class e {
	constructor(e) {
		e ||= {}, this.font_ = e.font, this.rotation_ = e.rotation, this.rotateWithView_ = e.rotateWithView, this.keepUpright_ = e.keepUpright, this.scale_ = e.scale, this.scaleArray_ = En(e.scale === void 0 ? 1 : e.scale), this.text_ = e.text, this.textAlign_ = e.textAlign, this.justify_ = e.justify, this.repeat_ = e.repeat, this.textBaseline_ = e.textBaseline, this.fill_ = e.fill === void 0 ? new Yp({ color: im }) : e.fill, this.maxAngle_ = e.maxAngle === void 0 ? Math.PI / 4 : e.maxAngle, this.placement_ = e.placement === void 0 ? "point" : e.placement, this.overflow_ = !!e.overflow, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.offsetX_ = e.offsetX === void 0 ? 0 : e.offsetX, this.offsetY_ = e.offsetY === void 0 ? 0 : e.offsetY, this.backgroundFill_ = e.backgroundFill ? e.backgroundFill : null, this.backgroundStroke_ = e.backgroundStroke ? e.backgroundStroke : null, this.padding_ = e.padding === void 0 ? null : e.padding, this.declutterMode_ = e.declutterMode;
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
			fill: this.getFill() instanceof Yp ? this.getFill().clone() : this.getFill(),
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
		this.scale_ = e, this.scaleArray_ = En(e === void 0 ? 1 : e);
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
function om(e) {
	return !0;
}
function sm(e, t) {
	t ??= Af();
	let n = um(e, t), r = Qf();
	return function(e, i) {
		if (r.properties = e.getPropertiesInternal() ?? {}, r.resolution = i, t.featureId) {
			let t = e.getId();
			t === void 0 ? r.featureId = null : r.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (r.geometryType = Zf(t));
		}
		return n(r);
	};
}
function cm(e, t) {
	t ??= Af();
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = dm(e[i], t);
	let i = Qf(), a = Array(n);
	return function(e, o) {
		if (i.properties = e.getPropertiesInternal() ?? {}, i.resolution = o, t.featureId) {
			let t = e.getId();
			t === void 0 ? i.featureId = null : i.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (i.geometryType = Zf(t));
		}
		let s = 0;
		for (let e = 0; e < n; ++e) {
			let t = r[e](i);
			t && (a[s] = t, s += 1);
		}
		return a.length = s, a;
	};
}
function lm(e, t) {
	if (t ??= Af(), !Array.isArray(e)) return cm([e], t);
	let n = e.length;
	if ("style" in e[0]) {
		let r = Array(n);
		for (let t = 0; t < n; ++t) {
			let n = e[t];
			if (!("style" in n)) throw Error("Expected a list of rules with a style property");
			r[t] = n;
		}
		return sm(r, t);
	}
	return cm(e, t);
}
function um(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) {
		let n = e[i], a = "filter" in n && n.filter !== void 0 ? $f(n.filter, mf, t) : om, o;
		if (Array.isArray(n.style)) {
			let e = n.style.length;
			o = Array(e);
			for (let r = 0; r < e; ++r) o[r] = dm(n.style[r], t);
		} else o = [dm(n.style, t)];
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
function dm(e, t) {
	let n = fm(e, "", t), r = pm(e, "", t), i = mm(e, t), a = hm(e, t), o = bm(e, "z-index", t);
	if (!n && !r && !i && !a && !nn(e)) throw Error("No fill, stroke, point, or text symbolizer properties in style: " + JSON.stringify(e));
	let s = new $p();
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
function fm(e, t, n) {
	let r;
	if (t + "fill-pattern-src" in e) r = Sm(e, t + "fill-", n);
	else {
		if (ym(e, t + "fill-color") === "none") return (e) => null;
		r = wm(e, t + "fill-color", n);
	}
	if (!r) return null;
	let i = new Yp();
	return function(e) {
		let t = r(e);
		return t === Hd ? null : (i.setColor(t), i);
	};
}
function pm(e, t, n) {
	let r = bm(e, t + "stroke-width", n), i = wm(e, t + "stroke-color", n);
	if (!r && !i) return null;
	let a = xm(e, t + "stroke-line-cap", n), o = xm(e, t + "stroke-line-join", n), s = Tm(e, t + "stroke-line-dash", n), c = bm(e, t + "stroke-line-dash-offset", n), l = bm(e, t + "stroke-miter-limit", n), u = bm(e, t + "stroke-offset", n), d = new Qp();
	return function(e) {
		if (i) {
			let t = i(e);
			if (t === Hd) return null;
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
function mm(e, t) {
	let n = "text-", r = xm(e, "text-value", t);
	if (!r) return null;
	let i = fm(e, n, t), a = fm(e, "text-background-", t), o = pm(e, n, t), s = pm(e, "text-background-", t), c = xm(e, "text-font", t), l = bm(e, "text-max-angle", t), u = bm(e, "text-offset-x", t), d = bm(e, "text-offset-y", t), f = Cm(e, "text-overflow", t), p = xm(e, "text-placement", t), m = bm(e, "text-repeat", t), h = Om(e, "text-scale", t), g = Cm(e, "text-rotate-with-view", t), _ = bm(e, "text-rotation", t), v = xm(e, "text-align", t), y = xm(e, "text-justify", t), b = xm(e, "text-baseline", t), x = Cm(e, "text-keep-upright", t), S = Tm(e, "text-padding", t), C = new am({ declutterMode: Fm(e, "text-declutter-mode") });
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
function hm(e, t) {
	return "icon-src" in e ? gm(e, t) : "shape-points" in e ? _m(e, t) : "circle-radius" in e ? vm(e, t) : null;
}
function gm(e, t) {
	let n = "icon-src", r = Lm(ym(e, n), n), i = Em(e, "icon-anchor", t), a = Om(e, "icon-scale", t), o = bm(e, "icon-opacity", t), s = Em(e, "icon-displacement", t), c = bm(e, "icon-rotation", t), l = Cm(e, "icon-rotate-with-view", t), u = Mm(e, "icon-anchor-origin"), d = Nm(e, "icon-anchor-x-units"), f = Nm(e, "icon-anchor-y-units"), p = ym(e, "icon-color"), m, h = null;
	p !== void 0 && (Array.isArray(p) && p.length > 0 && typeof p[0] == "string" ? h = wm(e, "icon-color", t) : m = zm(p, "icon-color"));
	let g = jm(e, "icon-cross-origin"), _ = Pm(e, "icon-offset"), v = Mm(e, "icon-offset-origin"), y = km(e, "icon-width"), b = {
		src: r,
		anchorOrigin: u,
		anchorXUnits: d,
		anchorYUnits: f,
		crossOrigin: g,
		offset: _,
		offsetOrigin: v,
		height: km(e, "icon-height"),
		width: y,
		size: Am(e, "icon-size"),
		declutterMode: Fm(e, "icon-declutter-mode")
	}, x = null;
	return function(e) {
		if (x) h && x.setColor(h(e));
		else {
			let t = h ? h(e) : m;
			x = new Zp(t === void 0 ? Object.assign({}, b) : Object.assign({}, b, { color: t }));
		}
		return o && x.setOpacity(o(e)), s && x.setDisplacement(s(e)), c && x.setRotation(c(e)), l && x.setRotateWithView(l(e)), a && x.setScale(a(e)), i && x.setAnchor(i(e)), x;
	};
}
function _m(e, t) {
	let n = "shape-", r = "shape-points", i = "shape-radius", a = Rm(ym(e, r), r);
	if (!(i in e)) throw Error(`Expected a number for ${i}`);
	let o = bm(e, i, t), s = ym(e, i), c = typeof s == "number" ? s : 5, l = "shape-radius2", u = bm(e, l, t), d = ym(e, l), f = typeof d == "number" ? d : void 0, p = fm(e, n, t), m = pm(e, n, t), h = Om(e, "shape-scale", t), g = Em(e, "shape-displacement", t), _ = bm(e, "shape-rotation", t), v = Cm(e, "shape-rotate-with-view", t), y = new qp({
		points: a,
		radius: c,
		radius2: f,
		angle: km(e, "shape-angle"),
		declutterMode: Fm(e, "shape-declutter-mode")
	});
	return function(e) {
		return o && y.setRadius(o(e)), u && y.setRadius2(u(e)), p && y.setFill(p(e)), m && y.setStroke(m(e)), g && y.setDisplacement(g(e)), _ && y.setRotation(_(e)), v && y.setRotateWithView(v(e)), h && y.setScale(h(e)), y;
	};
}
function vm(e, t) {
	let n = "circle-", r = fm(e, n, t), i = pm(e, n, t), a = bm(e, "circle-radius", t), o = Om(e, "circle-scale", t), s = Em(e, "circle-displacement", t), c = bm(e, "circle-rotation", t), l = Cm(e, "circle-rotate-with-view", t), u = new Jp({
		radius: 5,
		declutterMode: Fm(e, "circle-declutter-mode")
	});
	return function(e) {
		return a && u.setRadius(a(e)), r && u.setFill(r(e)), i && u.setStroke(i(e)), s && u.setDisplacement(s(e)), c && u.setRotation(c(e)), l && u.setRotateWithView(l(e)), o && u.setScale(o(e)), u;
	};
}
function ym(e, t) {
	if (!(t in e)) return;
	let n = e[t];
	return n === void 0 ? void 0 : n;
}
function bm(e, t, n) {
	let r = ym(e, t);
	if (r === void 0) return;
	let i = $f(r, J, n);
	return function(e) {
		return Rm(i(e), t);
	};
}
function xm(e, t, n) {
	let r = ym(e, t);
	if (r === void 0) return null;
	let i = $f(r, hf, n);
	return function(e) {
		return Lm(i(e), t);
	};
}
function Sm(e, t, n) {
	let r = xm(e, t + "pattern-src", n), i = Dm(e, t + "pattern-offset", n), a = Dm(e, t + "pattern-size", n), o = wm(e, t + "color", n);
	return function(e) {
		return r ? {
			src: r(e),
			offset: i ? i(e) : null,
			size: a ? a(e) : null,
			color: o ? o(e) : null
		} : null;
	};
}
function Cm(e, t, n) {
	let r = ym(e, t);
	if (r === void 0) return null;
	let i = $f(r, mf, n);
	return function(e) {
		let n = i(e);
		if (typeof n != "boolean") throw Error(`Expected a boolean for ${t}`);
		return n;
	};
}
function wm(e, t, n) {
	let r = ym(e, t);
	if (r === void 0) return null;
	let i = $f(r, gf, n);
	return function(e) {
		return zm(i(e), t);
	};
}
function Tm(e, t, n) {
	let r = ym(e, t);
	if (r === void 0) return null;
	if (Array.isArray(r) && (r.length === 0 || typeof r[0] != "string")) {
		let e = r.map((e, r) => {
			if (typeof e == "number") return () => e;
			let i = $f(e, J, n);
			return function(e) {
				return Rm(i(e), `${t}[${r}]`);
			};
		});
		return function(t) {
			let n = Array(e.length);
			for (let r = 0; r < e.length; ++r) n[r] = e[r](t);
			return n;
		};
	}
	let i = $f(r, _f, n);
	return function(e) {
		return Im(i(e), t);
	};
}
function Em(e, t, n) {
	let r = ym(e, t);
	if (r === void 0) return null;
	let i = $f(r, _f, n);
	return function(e) {
		let n = Im(i(e), t);
		if (n.length !== 2) throw Error(`Expected two numbers for ${t}`);
		return n;
	};
}
function Dm(e, t, n) {
	let r = ym(e, t);
	if (r === void 0) return null;
	let i = $f(r, _f, n);
	return function(e) {
		return Bm(i(e), t);
	};
}
function Om(e, t, n) {
	let r = ym(e, t);
	if (r === void 0) return null;
	let i = $f(r, _f | J, n);
	return function(e) {
		return Vm(i(e), t);
	};
}
function km(e, t) {
	let n = ym(e, t);
	if (n !== void 0) {
		if (typeof n != "number") throw Error(`Expected a number for ${t}`);
		return n;
	}
}
function Am(e, t) {
	let n = ym(e, t);
	if (n !== void 0) {
		if (typeof n == "number") return En(n);
		if (!Array.isArray(n) || n.length !== 2 || typeof n[0] != "number" || typeof n[1] != "number") throw Error(`Expected a number or size array for ${t}`);
		return n;
	}
}
function jm(e, t) {
	let n = ym(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		return n;
	}
}
function Mm(e, t) {
	let n = ym(e, t);
	if (n !== void 0) {
		if (n !== "bottom-left" && n !== "bottom-right" && n !== "top-left" && n !== "top-right") throw Error(`Expected bottom-left, bottom-right, top-left, or top-right for ${t}`);
		return n;
	}
}
function Nm(e, t) {
	let n = ym(e, t);
	if (n !== void 0) {
		if (n !== "pixels" && n !== "fraction") throw Error(`Expected pixels or fraction for ${t}`);
		return n;
	}
}
function Pm(e, t) {
	let n = ym(e, t);
	if (n !== void 0) return Im(n, t);
}
function Fm(e, t) {
	let n = ym(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		if (n !== "declutter" && n !== "obstacle" && n !== "none") throw Error(`Expected declutter, obstacle, or none for ${t}`);
		return n;
	}
}
function Im(e, t) {
	if (!Array.isArray(e)) throw Error(`Expected an array for ${t}`);
	let n = e.length;
	for (let r = 0; r < n; ++r) if (typeof e[r] != "number") throw Error(`Expected an array of numbers for ${t}`);
	return e;
}
function Lm(e, t) {
	if (typeof e != "string") throw Error(`Expected a string for ${t}`);
	return e;
}
function Rm(e, t) {
	if (typeof e != "number") throw Error(`Expected a number for ${t}`);
	return e;
}
function zm(e, t) {
	if (typeof e == "string") return e;
	let n = Im(e, t), r = n.length;
	if (r < 3 || r > 4) throw Error(`Expected a color with 3 or 4 values for ${t}`);
	return n;
}
function Bm(e, t) {
	let n = Im(e, t);
	if (n.length !== 2) throw Error(`Expected an array of two numbers for ${t}`);
	return n;
}
function Vm(e, t) {
	return typeof e == "number" ? e : Bm(e, t);
}
// node_modules/ol/layer/BaseVector.js
var Hm = { RENDER_ORDER: "renderOrder" }, Um = class extends Sd {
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
		return this.get(Hm.RENDER_ORDER);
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
		e.declutter ||= {}, n in e.declutter || (e.declutter[n] = new Dd(9));
		let r = this.getRenderer();
		r && r.renderDeclutter(e, t);
	}
	setRenderOrder(e) {
		this.set(Hm.RENDER_ORDER, e);
	}
	setStyle(e) {
		this.style_ = e === void 0 ? nm : e ?? null;
		let t = Wm(e);
		this.styleFunction_ = e === null || t === null ? void 0 : em(t), this.changed();
	}
	setDeclutter(e) {
		this.declutter_ = e ? String(e) : void 0, this.changed();
	}
};
function Wm(e) {
	if (e === void 0) return nm;
	if (!e) return null;
	if (typeof e == "function" || e instanceof $p) return e;
	if (Array.isArray(e) && e.length === 0) return [];
	if (Array.isArray(e) && e[0] instanceof $p) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; ++r) {
			let t = e[r];
			if (!(t instanceof $p)) throw Error("Expected a list of style instances");
			n[r] = t;
		}
		return n;
	}
	return lm(e);
}
// node_modules/ol/render/Event.js
var Gm = class extends $t {
	constructor(e, t, n, r) {
		super(e), this.inversePixelTransform = t, this.frameState = n, this.context = r ?? void 0;
	}
}, Km = class extends Jt {
	constructor(e) {
		super(), this.map_ = e;
	}
	dispatchRenderEvent(e, t) {
		K();
	}
	calculateMatrices2D(e) {
		let t = e.viewState, n = e.coordinateToPixelTransform, r = e.pixelToCoordinateTransform;
		ir(n, e.size[0] / 2, e.size[1] / 2, 1 / t.resolution, -1 / t.resolution, -t.rotation, -t.center[0], -t.center[1]), pn(r, n);
	}
	forEachFeatureAtCoordinate(e, t, n, r, i, a, o, s) {
		let c, l = t.viewState;
		function u(e, t, n, r) {
			return i.call(a, t, e ? n : null, r);
		}
		let d = l.projection, f = G(e.slice(), d), p = [[0, 0]];
		if (d.canWrapX() && r) {
			let e = d.getExtent(), t = hr(e);
			p.push([-t, 0], [t, 0]);
		}
		let m = t.layerStatesArray, h = m.length, g = [], _ = [];
		for (let r = 0; r < p.length; r++) for (let i = h - 1; i >= 0; --i) {
			let a = m[i], d = a.layer;
			if (d.hasRenderer() && Cd(a, l) && o.call(s, d)) {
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
		return this.forEachFeatureAtCoordinate(e, t, n, r, mn, this, i, a) !== void 0;
	}
	getMap() {
		return this.map_;
	}
	renderFrame(e) {
		K();
	}
	scheduleExpireIconCache(e) {
		_p.canExpireCache() && e.postRenderFunctions.push(qm);
	}
};
function qm(e, t) {
	_p.expire();
}
// node_modules/ol/renderer/Composite.js
var Jm = class extends Km {
	constructor(e) {
		super(e), this.fontChangeListenerKey_ = H(Mp, ln.PROPERTYCHANGE, e.redrawText, e), this.element_ = gn ? Xn() : document.createElement("div");
		let t = this.element_.style;
		t.position = "absolute", t.width = "100%", t.height = "100%", t.zIndex = "0", this.element_.className = Su + " ol-layers";
		let n = e.getViewport();
		n && n.insertBefore(this.element_, n.firstChild || null), this.children_ = [], this.renderedVisible_ = !0;
	}
	dispatchRenderEvent(e, t) {
		let n = this.getMap();
		if (n.hasListener(e)) {
			let r = new Gm(e, void 0, t);
			n.dispatchEvent(r);
		}
	}
	disposeInternal() {
		bn(this.fontChangeListenerKey_), this.element_.remove(), super.disposeInternal();
	}
	renderFrame(e) {
		if (!e) {
			this.renderedVisible_ &&= (this.element_.style.display = "none", !1);
			return;
		}
		this.calculateMatrices2D(e), this.dispatchRenderEvent(xd.PRECOMPOSE, e);
		let t = e.layerStatesArray.sort((e, t) => e.zIndex - t.zIndex);
		t.some((e) => e.layer instanceof Um && e.layer.getDeclutter()) && (e.declutter = {});
		let n = e.viewState;
		this.children_.length = 0;
		let r = this.getMap().getTargetElement(), i;
		zn(r) && (i = r.getContext("2d"), i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, r.width, r.height));
		let a = [], o = i ? r : null;
		for (let r = 0, i = t.length; r < i; ++r) {
			let i = t[r];
			e.layerIndex = r;
			let s = i.layer, c = s.getSourceState();
			if (!Cd(i, n) || c != "ready" && c != "undefined") {
				s.unrender();
				continue;
			}
			let l = s.render(e, o);
			l && (l !== o && (this.children_.push(l), o = l), a.push(i));
		}
		if (this.declutter(e, a), Vn(this.element_, this.children_), i) for (let e of this.children_) {
			let t = e.firstElementChild || e, n = e.style.backgroundColor;
			if (n && (!zn(t) || t.width > 0) && (i.fillStyle = n, i.fillRect(0, 0, i.canvas.width, i.canvas.height)), !zn(t) || t.width === 0) continue;
			i.save();
			let r = e.style.opacity || t.style.opacity;
			i.globalAlpha = r === "" ? 1 : Number(r);
			let a = t.style.transform;
			if (a) i.transform(...Zt(a));
			else {
				let e = parseFloat(t.style.width) / t.width, n = parseFloat(t.style.height) / t.height;
				i.transform(e, 0, 0, n, 0, 0);
			}
			i.drawImage(t, 0, 0), i.restore();
		}
		this.dispatchRenderEvent(xd.POSTCOMPOSE, e), this.renderedVisible_ ||= (this.element_.style.display = "", !0), this.scheduleExpireIconCache(e);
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
function Ym(e) {
	e instanceof Sd ? e.setMapInternal(null) : e instanceof bd && e.getLayers().forEach(Ym);
}
function Xm(e, t) {
	if (e instanceof Sd) e.setMapInternal(t);
	else if (e instanceof bd) {
		let n = e.getLayers().getArray();
		for (let e = 0, r = n.length; e < r; ++e) Xm(n[e], t);
	}
}
var Zm = class extends Xt {
	constructor(e) {
		super(), e ||= {}, this.on, this.once, this.un;
		let t = Qm(e);
		this.renderComplete_ = !1, this.loaded_ = !0, this.boundHandleBrowserEvent_ = this.handleBrowserEvent.bind(this), this.ctrlKey_ = !1, this.boundHandleCtrlKey_ = this.handleCtrlKey_.bind(this), this.maxTilesLoading_ = e.maxTilesLoading === void 0 ? 16 : e.maxTilesLoading, this.pixelRatio_ = e.pixelRatio === void 0 ? rr : e.pixelRatio, this.postRenderTimeoutHandle_, this.animationDelayKey_, this.animationDelay_ = this.animationDelay_.bind(this), this.coordinateToPixelTransform_ = _n(), this.pixelToCoordinateTransform_ = _n(), this.frameIndex_ = 0, this.frameState_ = null, this.previousExtent_ = null, this.viewPropertyListenerKey_ = null, this.viewChangeListenerKey_ = null, this.layerGroupPropertyListenerKeys_ = null, this.viewport_, this.overlayContainer_, this.overlayContainerStopEvent_, gn || (this.viewport_ = document.createElement("div"), this.viewport_.className = "ol-viewport" + ("ontouchstart" in window ? " ol-touch" : ""), this.viewport_.style.position = "relative", this.viewport_.style.overflow = "hidden", this.viewport_.style.width = "100%", this.viewport_.style.height = "100%", this.overlayContainer_ = document.createElement("div"), this.overlayContainer_.style.position = "absolute", this.overlayContainer_.style.zIndex = "0", this.overlayContainer_.style.width = "100%", this.overlayContainer_.style.height = "100%", this.overlayContainer_.style.pointerEvents = "none", this.overlayContainer_.className = "ol-overlaycontainer", this.viewport_.appendChild(this.overlayContainer_), this.overlayContainerStopEvent_ = document.createElement("div"), this.overlayContainerStopEvent_.style.position = "absolute", this.overlayContainerStopEvent_.style.zIndex = "0", this.overlayContainerStopEvent_.style.width = "100%", this.overlayContainerStopEvent_.style.height = "100%", this.overlayContainerStopEvent_.style.pointerEvents = "none", this.overlayContainerStopEvent_.className = "ol-overlaycontainer-stopevent", this.viewport_.appendChild(this.overlayContainerStopEvent_)), this.mapBrowserEventHandler_ = null, this.moveTolerance_ = e.moveTolerance, this.keyboardEventTarget_ = t.keyboardEventTarget, this.targetChangeHandlerKeys_ = null, this.targetElement_ = null, gn || (this.resizeObserver_ = new ResizeObserver(() => this.updateSize())), this.controls = t.controls || (gn ? new Jc() : Nu()), this.interactions = t.interactions || (gn ? new Jc() : hd({ onFocusOnly: !0 })), this.overlays_ = t.overlays, this.overlayIdIndex_ = {}, this.renderer_ = null, this.postRenderFunctions_ = [], this.tileQueue_ = new il(this.getTilePriority.bind(this), this.handleTileChange_.bind(this)), this.addChangeListener(tl.LAYERGROUP, this.handleLayerGroupChanged_), this.addChangeListener(tl.VIEW, this.handleViewChanged_), this.addChangeListener(tl.SIZE, this.handleSizeChanged_), this.addChangeListener(tl.TARGET, this.handleTargetChanged_), this.setProperties(t.values);
		let n = this;
		e.view && !(e.view instanceof pu) && e.view.then(function(e) {
			n.setView(new pu(e));
		}), this.controls.addEventListener(Gc.ADD, ((e) => {
			e.element.setMap(this);
		})), this.controls.addEventListener(Gc.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.interactions.addEventListener(Gc.ADD, ((e) => {
			e.element.setMap(this);
		})), this.interactions.addEventListener(Gc.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.overlays_.addEventListener(Gc.ADD, ((e) => {
			this.addOverlayInternal_(e.element);
		})), this.overlays_.addEventListener(Gc.REMOVE, ((e) => {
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
		Xm(e.layer, this);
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
		let i = n.hitTolerance === void 0 ? 0 : n.hitTolerance, a = n.layerFilter === void 0 ? mn : n.layerFilter, o = n.checkWrapped !== !1;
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
				n instanceof bd ? t(n.getLayers()) : e.push(n);
			});
		}
		return t(this.getLayers()), e;
	}
	hasFeatureAtPixel(e, t) {
		if (!this.frameState_ || !this.renderer_) return !1;
		let n = this.getCoordinateFromPixelInternal(e);
		t = t === void 0 ? {} : t;
		let r = t.layerFilter === void 0 ? mn : t.layerFilter, i = t.hitTolerance === void 0 ? 0 : t.hitTolerance, a = t.checkWrapped !== !1;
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
		return this.get(tl.TARGET);
	}
	getTargetElement() {
		return this.targetElement_;
	}
	getCoordinateFromPixel(e, t) {
		let n = rn(this.getCoordinateFromPixelInternal(e), this.getView().getProjection());
		if (t?.wrapX && n) {
			let e = xn() || this.getView().getProjection();
			G(n, e);
		}
		return n;
	}
	getCoordinateFromPixelInternal(e) {
		let t = this.frameState_;
		return t ? Yt(t.pixelToCoordinateTransform, e.slice()) : null;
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
		return this.get(tl.LAYERGROUP);
	}
	setLayers(e) {
		let t = this.getLayerGroup();
		if (e instanceof Jc) {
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
		this.renderComplete_ = (this.hasListener(el.LOADSTART) || this.hasListener(el.LOADEND) || this.hasListener(xd.RENDERCOMPLETE)) && !this.tileQueue_.getTilesLoading() && !this.tileQueue_.getCount() && !this.getLoadingOrNotReady();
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
		let n = this.getView().getProjection(), r = en(e, n);
		return t?.wrapX && this.frameState_ && (r = Dn(r.slice(), n, this.frameState_.viewState.center[0])), this.getPixelFromCoordinateInternal(r);
	}
	getPixelFromCoordinateInternal(e) {
		let t = this.frameState_;
		return t ? Yt(t.coordinateToPixelTransform, e.slice(0, 2)) : null;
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
		return this.get(tl.SIZE);
	}
	getView() {
		return this.get(tl.VIEW);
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
		return al(this.frameState_, e, t, n, r);
	}
	handleBrowserEvent(e, t) {
		t ||= e.type;
		let n = new Xc(t, this, e);
		this.handleMapBrowserEvent(n);
	}
	handleCtrlKey_(e) {
		let t = e;
		this.ctrlKey_ = t.key === "Control" ? t.type === W.KEYDOWN : t.ctrlKey;
	}
	handleMapBrowserEvent(e) {
		if (e.originalEvent.ctrlKey === !1 && (this.ctrlKey_ = !1), e.ctrlKey = this.ctrlKey_, !this.frameState_) return;
		let t = e.originalEvent, n = t.type;
		if (n === Qc.POINTERDOWN || n === W.WHEEL || n === W.KEYDOWN) {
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
			if (i && (i[ol.ANIMATING] || i[ol.INTERACTING])) {
				let t = Date.now() - e.time > 8;
				n = t ? 0 : 8, r = t ? 0 : 2;
			}
			if (t.getTilesLoading() < n) {
				let e = t.getCount();
				t.reprioritize(), t.getCount() < e && this.updateRenderComplete_(), t.loadMoreTiles(n, r);
			}
		}
		e && this.renderer_ && !e.animate && (this.renderComplete_ ? (this.hasListener(xd.RENDERCOMPLETE) && this.renderer_.dispatchRenderEvent(xd.RENDERCOMPLETE, e), this.loaded_ === !1 && (this.loaded_ = !0, this.dispatchEvent(new Yc(el.LOADEND, this, e)))) : this.loaded_ === !0 && (this.loaded_ = !1, this.dispatchEvent(new Yc(el.LOADSTART, this, e))));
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
			for (let t = 0, n = e.length; t < n; ++t) bn(e[t]);
			this.targetChangeHandlerKeys_ = null;
			let t = this.getOwnerDocument();
			t.removeEventListener(W.KEYDOWN, this.boundHandleCtrlKey_, !0), t.removeEventListener(W.KEYUP, this.boundHandleCtrlKey_, !0), this.ctrlKey_ = !1, this.viewport_.removeEventListener(W.CONTEXTMENU, this.boundHandleBrowserEvent_), this.viewport_.removeEventListener(W.WHEEL, this.boundHandleBrowserEvent_), this.mapBrowserEventHandler_.dispose(), this.mapBrowserEventHandler_ = null, this.viewport_.remove();
		}
		if (this.targetElement_ && !zn(this.targetElement_)) {
			this.resizeObserver_?.unobserve(this.targetElement_);
			let e = this.targetElement_.getRootNode();
			e instanceof ShadowRoot && this.resizeObserver_.unobserve(e.host), this.setSize(void 0);
		}
		let e = this.getTarget(), t = typeof e == "string" ? document.getElementById(e) : e;
		if (this.targetElement_ = t, !t) this.renderer_ &&= (clearTimeout(this.postRenderTimeoutHandle_), this.postRenderTimeoutHandle_ = void 0, this.postRenderFunctions_.length = 0, this.renderer_.dispose(), null), this.animationDelayKey_ &&= (cancelAnimationFrame(this.animationDelayKey_), void 0);
		else {
			if (zn(t) || t.appendChild(this.viewport_), this.renderer_ ||= new Jm(this), !zn(t)) {
				this.mapBrowserEventHandler_ = new $c(this, this.moveTolerance_);
				for (let e in Zc) this.mapBrowserEventHandler_.addEventListener(Zc[e], this.handleMapBrowserEvent.bind(this));
				this.viewport_.addEventListener(W.CONTEXTMENU, this.boundHandleBrowserEvent_, !1), this.viewport_.addEventListener(W.WHEEL, this.boundHandleBrowserEvent_, On ? { passive: !1 } : !1);
				let e = this.getOwnerDocument();
				e.addEventListener(W.KEYDOWN, this.boundHandleCtrlKey_, !0), e.addEventListener(W.KEYUP, this.boundHandleCtrlKey_, !0);
				let n;
				if (this.keyboardEventTarget_) n = this.keyboardEventTarget_;
				else {
					let e = t.getRootNode();
					n = e instanceof ShadowRoot ? e.host : t;
				}
				if (this.targetChangeHandlerKeys_ = [H(n, W.KEYDOWN, this.handleBrowserEvent, this), H(n, W.KEYPRESS, this.handleBrowserEvent, this)], !zn(t)) {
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
		this.viewPropertyListenerKey_ &&= (bn(this.viewPropertyListenerKey_), null), this.viewChangeListenerKey_ &&= (bn(this.viewChangeListenerKey_), null);
		let e = this.getView();
		e && (this.updateViewportSize_(this.getSize()), this.viewPropertyListenerKey_ = H(e, ln.PROPERTYCHANGE, this.handleViewPropertyChanged_, this), this.viewChangeListenerKey_ = H(e, W.CHANGE, this.handleViewPropertyChanged_, this), e.resolveConstraints(0)), this.render();
	}
	handleLayerGroupChanged_() {
		this.layerGroupPropertyListenerKeys_ &&= (this.layerGroupPropertyListenerKeys_.forEach(bn), null);
		let e = this.getLayerGroup();
		e && (this.handleLayerAdd_(new vd("addlayer", e)), this.layerGroupPropertyListenerKeys_ = [
			H(e, ln.PROPERTYCHANGE, this.render, this),
			H(e, W.CHANGE, this.render, this),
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
		Ym(e.layer);
	}
	removeOverlay(e) {
		return this.getOverlays().remove(e);
	}
	renderFrame_(e) {
		let t = this.getSize(), n = this.getView(), r = this.frameState_, i = null;
		if (t !== void 0 && Jn(t) && n && n.isDef()) {
			let r = n.getHints(this.frameState_ ? this.frameState_.viewHints : void 0), a = n.getState();
			if (i = {
				animate: !1,
				coordinateToPixelTransform: this.coordinateToPixelTransform_,
				declutter: null,
				extent: dr(a.center, a.resolution, a.rotation, t),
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
				mapId: pr(this),
				renderTargets: {}
			}, a.nextCenter && a.nextResolution) {
				let e = isNaN(a.nextRotation) ? a.rotation : a.nextRotation;
				i.nextExtent = dr(a.nextCenter, a.nextResolution, e, t);
			}
		}
		this.frameState_ = i, this.renderer_.renderFrame(i), i && (i.animate && this.render(), Array.prototype.push.apply(this.postRenderFunctions_, i.postRenderFunctions), r && (this.previousExtent_ && (fr(this.previousExtent_) || xr(i.extent, this.previousExtent_)) || (this.dispatchEvent(new Yc(el.MOVESTART, this, r)), this.previousExtent_ = br(this.previousExtent_))), this.previousExtent_ && !i.viewHints[ol.ANIMATING] && !i.viewHints[ol.INTERACTING] && !xr(i.extent, this.previousExtent_) && (this.dispatchEvent(new Yc(el.MOVEEND, this, i)), Sr(i.extent, this.previousExtent_))), this.dispatchEvent(new Yc(el.POSTRENDER, this, i)), this.updateRenderComplete_(), this.postRenderTimeoutHandle_ ||= setTimeout(() => {
			this.postRenderTimeoutHandle_ = void 0, this.handlePostRender();
		}, 0);
	}
	setLayerGroup(e) {
		let t = this.getLayerGroup();
		t && this.handleLayerRemove_(new vd("removelayer", t)), this.set(tl.LAYERGROUP, e);
	}
	setSize(e) {
		this.set(tl.SIZE, e);
	}
	setTarget(e) {
		this.set(tl.TARGET, e);
	}
	setView(e) {
		if (!e || e instanceof pu) {
			this.set(tl.VIEW, e);
			return;
		}
		this.set(tl.VIEW, new pu());
		let t = this;
		e.then(function(e) {
			t.setView(new pu(e));
		});
	}
	updateSize() {
		let e = this.getTargetElement(), t;
		if (e) {
			let n, r;
			if (zn(e)) {
				let t = e.getContext("2d").getTransform();
				n = e.width / t.a, r = e.height / t.d;
			} else {
				let t = getComputedStyle(e);
				n = e.offsetWidth - parseFloat(t.borderLeftWidth) - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight) - parseFloat(t.borderRightWidth), r = e.offsetHeight - parseFloat(t.borderTopWidth) - parseFloat(t.paddingTop) - parseFloat(t.paddingBottom) - parseFloat(t.borderBottomWidth);
			}
			!isNaN(n) && !isNaN(r) && (t = [Math.max(0, n), Math.max(0, r)], !Jn(t) && (e.offsetWidth || e.offsetHeight || e.getClientRects().length) && sn("No map visible because the map container's width or height are 0."));
		}
		let n = this.getSize();
		!t || n && tn(t, n) || (this.updateViewportSize_(t), this.setSize(t));
	}
	updateViewportSize_(e) {
		let t = this.getView();
		t && t.setViewportSize(e);
	}
};
function Qm(e) {
	let t = null;
	e.keyboardEventTarget !== void 0 && (t = typeof e.keyboardEventTarget == "string" ? document.getElementById(e.keyboardEventTarget) : e.keyboardEventTarget);
	let n = {}, r = e.layers && typeof e.layers.getLayers == "function" ? e.layers : new bd({ layers: e.layers });
	n[tl.LAYERGROUP] = r, n[tl.TARGET] = e.target, n[tl.VIEW] = e.view instanceof pu ? e.view : new pu();
	let i;
	e.controls !== void 0 && (Array.isArray(e.controls) ? i = new Jc(e.controls.slice()) : (Nn(typeof e.controls.getArray == "function", "Expected `controls` to be an array or an `ol/Collection.js`"), i = e.controls));
	let a;
	e.interactions !== void 0 && (Array.isArray(e.interactions) ? a = new Jc(e.interactions.slice()) : (Nn(typeof e.interactions.getArray == "function", "Expected `interactions` to be an array or an `ol/Collection.js`"), a = e.interactions));
	let o;
	return e.overlays === void 0 ? o = new Jc() : Array.isArray(e.overlays) ? o = new Jc(e.overlays.slice()) : (Nn(typeof e.overlays.getArray == "function", "Expected `overlays` to be an array or an `ol/Collection.js`"), o = e.overlays), {
		controls: i,
		interactions: a,
		keyboardEventTarget: t,
		overlays: o,
		values: n
	};
}
// node_modules/ol/Overlay.js
var $m = {
	ELEMENT: "element",
	MAP: "map",
	OFFSET: "offset",
	POSITION: "position",
	POSITIONING: "positioning"
}, eh = class extends Xt {
	constructor(e) {
		super(), this.on, this.once, this.un, this.options = e, this.id = e.id, this.insertFirst = e.insertFirst === void 0 || e.insertFirst, this.stopEvent = e.stopEvent === void 0 || e.stopEvent, this.element = document.createElement("div"), this.element.className = e.className === void 0 ? "ol-overlay-container " + xu : e.className, this.element.style.position = "absolute", this.element.style.pointerEvents = "auto", this.autoPan = e.autoPan === !0 ? {} : e.autoPan || void 0, this.rendered = {
			transform_: "",
			visible: !0
		}, this.mapPostrenderListenerKey = null, this.addChangeListener($m.ELEMENT, this.handleElementChanged), this.addChangeListener($m.MAP, this.handleMapChanged), this.addChangeListener($m.OFFSET, this.handleOffsetChanged), this.addChangeListener($m.POSITION, this.handlePositionChanged), this.addChangeListener($m.POSITIONING, this.handlePositioningChanged), e.element !== void 0 && this.setElement(e.element), this.setOffset(e.offset === void 0 ? [0, 0] : e.offset), this.setPositioning(e.positioning || "top-left"), e.position !== void 0 && this.setPosition(e.position);
	}
	getElement() {
		return this.get($m.ELEMENT);
	}
	getId() {
		return this.id;
	}
	getMap() {
		return this.get($m.MAP) || null;
	}
	getOffset() {
		return this.get($m.OFFSET);
	}
	getPosition() {
		return this.get($m.POSITION);
	}
	getPositioning() {
		return this.get($m.POSITIONING);
	}
	handleElementChanged() {
		Gn(this.element);
		let e = this.getElement();
		e && this.element.appendChild(e);
	}
	handleMapChanged() {
		this.mapPostrenderListenerKey &&= (this.element?.remove(), bn(this.mapPostrenderListenerKey), null);
		let e = this.getMap();
		if (e) {
			this.mapPostrenderListenerKey = H(e, el.POSTRENDER, this.render, this), this.updatePixelPosition();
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
		this.set($m.ELEMENT, e);
	}
	setMap(e) {
		this.set($m.MAP, e);
	}
	setOffset(e) {
		this.set($m.OFFSET, e);
	}
	setPosition(e) {
		this.set($m.POSITION, e);
	}
	performAutoPan() {
		this.autoPan && this.panIntoView(this.autoPan);
	}
	panIntoView(e) {
		let t = this.getMap();
		if (!t || !t.getTargetElement() || !this.get($m.POSITION)) return;
		let n = t.getSize(), r = this.getElement();
		if (!n || !r) return;
		let i = t.getTargetElement();
		if (!i) return;
		let a = this.getRect(i, n), o = this.getRect(r, [An(r), er(r)]);
		e ||= {};
		let s = e.margin === void 0 ? 20 : e.margin;
		if (!Tr(a, o)) {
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
		this.set($m.POSITIONING, e);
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
}, th = new cn({
	code: "trpg-scene",
	units: "pixels"
}), nh = (e) => [e.x, -e.y], rh = (e) => ({
	x: e[0],
	y: -e[1]
}), ih = (e) => [
	e.minX,
	-e.maxY,
	e.maxX,
	-e.minY
], ah = 250, oh = (e) => new pu({
	projection: th,
	center: e.center ?? [0, 0],
	resolution: e.resolution ?? 1,
	enableRotation: !1,
	constrainResolution: !1,
	smoothResolutionConstraint: !1,
	minResolution: 2 ** -(e.max ?? 20),
	maxResolution: 2 ** -(e.min ?? -20),
	...e.within ? {
		extent: ih(e.within),
		constrainOnlyCenter: !0,
		smoothExtentConstraint: !0
	} : {}
});
function sh(e, t) {
	e.tabIndex = 0;
	let n = new Zm({
		target: e,
		keyboardEventTarget: e,
		controls: [],
		view: oh({}),
		moveTolerance: 3,
		interactions: hd({
			altShiftDragRotate: !1,
			pinchRotate: !1,
			doubleClickZoom: !1,
			mouseWheelZoom: !1,
			shiftDragZoom: !1,
			dragPan: !1,
			keyboard: !1
		})
	}), r = new $u({ kinetic: new Wc(-.005, .05, 100) });
	n.addInteraction(r), n.addInteraction(new sd({ condition: (e) => t() && Gu(e) && !Sh() })), n.addInteraction(new cd({ condition: (e) => t() && !e.originalEvent.ctrlKey && !e.originalEvent.metaKey }));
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
	}, p = () => -Math.log2(d().getResolution() ?? 1), m = () => rh(d().getCenter() ?? [0, 0]), h = () => {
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
			...e.center ? { center: nh(e.center) } : {},
			...e.zoom === void 0 ? {} : { resolution: 2 ** -g(e.zoom) },
			...e.anchor ? { anchor: nh(e.anchor) } : {}
		};
		n.cancelAnimations(), t ? n.animate({
			...r,
			duration: ah
		}) : (r.resolution && e.anchor ? n.adjustResolution(r.resolution / n.getResolution(), nh(e.anchor)) : r.resolution && n.setResolution(r.resolution), r.center && n.setCenter(r.center));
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
		n.setView(oh({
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
	let D = /* @__PURE__ */ new Set(), O = /* @__PURE__ */ new Set(), k = null;
	n.on("click", (e) => {
		let t = e, [n, r] = t.pixel, i = Date.now(), a = t.originalEvent.pointerType === "touch" ? 20 : 6, o = !!k && i - k.t < 450 && Math.hypot(k.x - n, k.y - r) < a;
		k = o ? null : {
			x: n,
			y: r,
			t: i
		};
		for (let e of D) if (e(t, o) === !0) return;
		if (o) for (let e of O) e(t);
	});
	let ee = 0, te = null, ne = 0, re, A = /* @__PURE__ */ new Set(), ie = (e) => {
		e.preventDefault();
		for (let e of A) e();
		ee += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1), te = y(e), re ? clearTimeout(re) : d().beginInteraction(), re = setTimeout(() => {
			re = void 0, d().getInteracting() && d().endInteraction(0);
		}, 120), ne ||= requestAnimationFrame(() => {
			ne = 0;
			let e = p() - ee * .0015 / Math.LN2;
			ee = 0, te && S({
				zoom: e,
				anchor: v(te)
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
		moveTo: S,
		fit: w,
		zoomFor: C,
		limit: T,
		reach: E,
		minZoom: () => o,
		maxZoom: () => s,
		onMove: ae(i),
		onRest: ae(a),
		onWheel: ae(A),
		onClick: ae(D),
		onDouble: ae(O),
		pointOf: (e) => rh(e.coordinate),
		panning: (e) => {
			r.setActive(e);
		},
		destroy: () => {
			cancelAnimationFrame(ne), clearTimeout(re), D.clear(), O.clear(), e.removeEventListener("wheel", ie), i.clear(), a.clear(), n.setTarget(void 0), n.dispose();
		}
	};
}
function ch(e, t, n) {
	let r = e;
	return e instanceof HTMLCanvasElement && (r = document.createElement("div"), r.className = "mn-paint", r.style.cssText = "inset:0;pointer-events:none", e.style.position = "absolute", r.append(e)), r.style.position = "absolute", new Sd({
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
function lh(e, t, n) {
	let r = document.createElement("canvas"), i = r.getContext("2d");
	return r.className = e, r.style.cssText = "left:0;top:0;pointer-events:none", ch(r, t, (e) => {
		let t = window.devicePixelRatio || 1, a = Math.round(e.w * t), o = Math.round(e.h * t);
		(r.width !== a || r.height !== o) && (r.width = a, r.height = o), r.style.width = `${e.w}px`, r.style.height = `${e.h}px`, i.save();
		try {
			i.setTransform(t, 0, 0, t, 0, 0), i.clearRect(0, 0, e.w, e.h), n(i, e);
		} finally {
			i.restore();
		}
	});
}
var uh = {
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
function dh(e, t, n, r) {
	let i = new eh({
		element: t,
		position: nh(n),
		offset: r,
		stopEvent: !0
	});
	return e.map.addOverlay(i), {
		move: (e) => i.setPosition(nh(e)),
		remove: () => {
			e.map.removeOverlay(i);
		}
	};
}
function fh(e, t, n) {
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
var ph = n(null), mh = n(null);
function hh(e, t, n) {
	if (e.button > 0) return;
	let r = mh.value, i = f(), a = mt(), o = Ex(), s = {
		x: e.clientX,
		y: e.clientY
	}, c = !1, l = null, u = null, d = (e) => {
		if (!r) return !1;
		let t = r.host.getBoundingClientRect();
		return e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom;
	}, p = () => {
		l?.remove(), l = null, u = null;
	};
	function m(e) {
		let n = i.current;
		if (!r || !n || !d(e)) {
			p();
			return;
		}
		let s = r.fromScreen(r.rel(e)), c = {
			width: t.size,
			height: t.size
		}, f = we({
			x: 0,
			y: 0,
			...c
		}, Ot(n)), m = a.placeAt(n._id, s, c, o.snapFor(e.altKey)), h = Ct(n), g = {
			x: m.x - h.x,
			y: m.y - h.y
		}, _ = 2 ** r.zoom();
		l || (u = document.createElement("div"), u.className = "mn-tok-ghost", u.dataset.testid = "map-token-ghost", u.textContent = [...t.label][0] ?? "", l = dh(r, u, g, [0, 0]), (u.parentElement ?? u).style.pointerEvents = "none"), u.style.width = `${f.width * _}px`, u.style.height = `${f.height * _}px`, l.move(g);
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
			i && i.type === "pointerup" && (c ? r && d(i) && t.run(r.fromScreen(r.rel(i)), o.snapFor(i.altKey)) : Math.hypot(i.clientX - s.x, i.clientY - s.y) < 6 && n());
		}
	}, _ = (e) => {
		e.key === "Escape" && (e.stopPropagation(), e.preventDefault(), g());
	};
	window.addEventListener("pointermove", h), window.addEventListener("pointerup", g), window.addEventListener("pointercancel", g), window.addEventListener("keydown", _, !0);
}
// src/ui/map-next/token/ruler.ts
var gh = n([]), _h = n(!1), vh = n(!1), yh = n(null);
function bh(e, t) {
	let n = pt(e.units), r = n ? "尺" : e.units, i = [];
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
function xh(e, t, n) {
	let r = !1, i = (r) => {
		r.code === "Space" ? (r.preventDefault(), r.stopPropagation(), r.repeat || e()) : r.key === "Backspace" ? (r.preventDefault(), r.stopPropagation(), t()) : !n || r.code !== "KeyE" && r.code !== "KeyQ" || r.ctrlKey || r.metaKey || (r.preventDefault(), r.stopPropagation(), n(r.code === "KeyE" ? 1 : -1, r.shiftKey));
	}, a = (t) => {
		let n = !!(t.buttons & 2);
		n && !r && e(), r = n;
	}, o = (e) => {
		e.preventDefault(), e.stopPropagation();
	};
	return window.addEventListener("keydown", i, !0), window.addEventListener("pointermove", a, !0), window.addEventListener("contextmenu", o, !0), _h.value = !0, () => {
		window.removeEventListener("keydown", i, !0), window.removeEventListener("pointermove", a, !0), setTimeout(() => {
			window.removeEventListener("contextmenu", o, !0), _h.value = !1;
		}, 50);
	};
}
// src/ui/map-next/token/keyboard-walk.ts
function Sh() {
	let e = f(), t = mt();
	if (e.readOnly || !e.current || e.local?.ui.tool || ph.value || yh.value) return null;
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
	return e.selected?.kind === "party" && Uc().style === "tactical" ? {
		kind: "party",
		who: e.focused.who
	} : null;
}
var Ch = {
	KeyW: [0, -1],
	ArrowUp: [0, -1],
	KeyS: [0, 1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	ArrowLeft: [-1, 0],
	KeyD: [1, 0],
	ArrowRight: [1, 0]
};
function wh(e, t, [n, r]) {
	let i = e ? ze(e) : 50;
	if (!e || !z(e)) return {
		x: t.x + n * i,
		y: t.y + r * i
	};
	let a = e.type === 2 || e.type === 3, o = $e(e, t), s = i * Math.sqrt(3) / 2;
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
function Th(e) {
	let t = mh.value;
	if (!t) return;
	let n = t.toScreen(e), { w: r, h: i } = t.size();
	(n.x < r * .15 || n.x > r * .85 || n.y < i * .15 || n.y > i * .85) && f().focusOn(e);
}
var Eh;
async function Dh(e, t) {
	let n = f(), r = Uc(), i = mt();
	if (!await r.rise(e, t)) return;
	let a = i.spot(n.current._id, e[0])?.token;
	if (!a) return;
	let o = i.centreOf(n.current._id, a), s = r.aboveOf(a), c = n.gridOn?.units === "ft" || !n.gridOn ? "尺" : n.gridOn.units, l = s ? `${s > 0 ? "升到" : "降到"} ${Math.abs(s)} ${c}` : "回到地面";
	gh.value = [{
		path: [o],
		want: o,
		band: null,
		blocked: !1,
		label: l
	}], clearTimeout(Eh), Eh = setTimeout(() => {
		gh.value = [];
	}, 1400);
}
var Oh = Promise.resolve(), kh = 0;
function Ah(e) {
	if ((e.code === "KeyE" || e.code === "KeyQ") && !e.ctrlKey && !e.metaKey && !e.altKey) {
		let t = Sh();
		if (t?.kind !== "tokens") return !1;
		let n = (e.shiftKey ? 1 : Uc().heightStep) * (e.code === "KeyE" ? 1 : -1);
		return Oh = Oh.then(() => Dh(t.ids, n)), !0;
	}
	let t = Ch[e.code];
	if (!t || e.ctrlKey || e.metaKey || !Sh()) return !1;
	if (kh > 1) return !0;
	kh++;
	let n = e.altKey;
	return Oh = Oh.then(async () => {
		let e = f(), r = Uc(), i = mt(), a = Sh(), o = e.gridOn;
		if (!a) return;
		let s = {
			tactical: r.style === "tactical" && !n,
			snap: !!o,
			route: !1
		};
		if (a.kind === "party") {
			let e = i.stateOfTeam(a.who).marker?.point;
			if (e) {
				await r.moveTeam(a.who, [wh(o, e, t)], s);
				let n = i.stateOfTeam(a.who).marker?.point;
				n && Th(n);
			}
			return;
		}
		let c = a.ids.flatMap((n) => {
			let r = i.spot(e.current._id, n)?.token;
			return r ? [{
				id: n,
				points: [wh(o, i.centreOf(e.current._id, r), t)]
			}] : [];
		}), l = await r.moveTokens(c, s);
		l?.actors[0] && Th(l.actors[0].to.at);
	}).finally(() => {
		kh--;
	}), !0;
}
// src/ui/map-next/LossList.vue?vue&type=script&setup=true&lang.ts
var jh = {
	class: "mn-loss",
	"data-testid": "loss-list"
}, Mh = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, Nh = {
	key: 1,
	class: "trpg-field__hint",
	role: "status"
}, Ph = {
	key: 3,
	class: "trpg-field__hint mn-loss__names",
	"data-testid": "loss-note-names"
}, Fh = /* @__PURE__ */ me({
	__name: "LossList",
	props: /*@__PURE__*/ Ve({
		what: {},
		loss: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ Ve(["ready"], ["update:modelValue"]),
	setup(e, { emit: t }) {
		let n = e, r = I(e, "modelValue"), i = t, a = f(), o = p(null), s = j(() => n.loss ?? o.value), c = p(""), l = 0;
		je(() => JSON.stringify(n.what), async () => {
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
		let u = j(() => "table" in n.what), m = j(() => !("refs" in n.what) && !u.value), g = j(() => s.value?.notes.filter((e) => !e.elsewhere) ?? []), _ = (e) => e.map((e) => `《${e.name || "没有名字的笔记"}》`).join(""), v = (e) => e.toLocaleString("en-US"), y = j(() => {
			let e = s.value;
			if (!e) return [];
			let t = [];
			return m.value && e.places && !("file" in n.what && n.what.all) && t.push(`图上的 ${v(e.places)} 个地点一起删掉。`), m.value && e.tables.length && t.push(`跟这张图一起导入的表一起删掉：${e.tables.map((e) => e.name).join("、")}。`), u.value && e.tables.length > 1 && t.push(`这几张表在同一份文件里，一起删掉：${e.tables.map((e) => e.name).join("、")}。`), e.extras && t.push("包内其余资料（角色、物品等原样存着的记录）一起删掉。"), e.rels && t.push(`${v(e.rels)} 条关联自动断开。`), e.tableNotes.length && t.push(u.value ? `有 ${e.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${_(e.tableNotes)}里放着这些表，只去掉那一块，字不动。`), t;
		});
		return (e, t) => (d(), V("div", jh, [
			c.value ? (d(), V("p", Mh, [O(lt, {
				name: "warning",
				size: 14
			}), S("数不出会影响什么：" + M(c.value), 1)])) : s.value ? ce("", !0) : (d(), V("p", Nh, "正在数会影响什么…")),
			(d(!0), V(B, null, at(y.value, (e) => (d(), V("p", {
				key: e,
				class: "mn-remove__keep"
			}, M(e), 1))), 128)),
			g.value.length ? (d(), h(St, {
				key: 2,
				modelValue: r.value,
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "mn-form__check",
				"data-testid": "loss-notes"
			}, {
				default: ut(() => [S("上面的 " + M(g.value.length) + " 篇笔记也删掉", 1)]),
				_: 1
			}, 8, ["modelValue"])) : ce("", !0),
			g.value.length && m.value ? (d(), V("p", Ph, "挂在要删的东西上的：" + M(_(g.value)), 1)) : ce("", !0)
		]));
	}
}), Ih = {
	key: 0,
	class: "trpg-field__err mn-form__fail",
	role: "alert",
	"data-testid": "confirm-failure"
}, Lh = {
	key: 1,
	"data-testid": "loss-also"
}, Rh = { class: "mn-form__actions" }, zh = ["disabled"], Bh = /* @__PURE__ */ me({
	__name: "LossConfirm",
	props: {
		what: {},
		yes: {},
		run: { type: Function },
		also: {}
	},
	setup(e) {
		let t = e, n = ne(), r = p(""), i = p(!1), a = p(!1), o = p(!1);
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
		return (t, c) => (d(), V("form", {
			class: "mn-form",
			"data-testid": "loss-confirm",
			novalidate: "",
			onSubmit: st(s, ["prevent"])
		}, [
			r.value ? (d(), V("p", Ih, [O(lt, {
				name: "warning",
				size: 14
			}), S("没有成功：" + M(r.value), 1)])) : ce("", !0),
			e.also ? (d(), V("p", Lh, M(e.also), 1)) : ce("", !0),
			O(Fh, {
				modelValue: o.value,
				"onUpdate:modelValue": c[0] ||= (e) => o.value = e,
				what: e.what,
				onReady: c[1] ||= (e) => a.value = e
			}, null, 8, ["modelValue", "what"]),
			c[3] ||= v("p", { class: "trpg-field__hint" }, "删完可以撤销。", -1),
			v("div", Rh, [v("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "submit",
				disabled: i.value || !a.value,
				"data-testid": "confirm-yes"
			}, M(e.yes), 9, zh), v("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				"data-testid": "confirm-no",
				onClick: c[2] ||= (e) => ie(n).done()
			}, "取消")])
		], 32));
	}
});
// src/ui/map-next/delete-asking.ts
async function Vh(e, t, n) {
	return (await f().deletionLoss({ refs: e })).notes.some((e) => !e.elsewhere) ? (ne().open({
		key: "delete-asking",
		title: t,
		component: Rt(Bh),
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
var Hh = [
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
], Uh = (e) => Hh.find((t) => t.id === e), Wh = "general", Gh = Hh.map((e) => e.id), Kh = [{
	id: Wh,
	name: "通用",
	tools: [...Gh],
	builtin: !0
}, {
	id: "all",
	name: "全部工具",
	tools: [...Gh],
	builtin: !0
}], qh = [
	"通用",
	"全部工具",
	"跑团",
	"改图"
], Jh = "每个工具集至少保留 1 个工具", Yh = () => ({
	activeToolSetId: Wh,
	customToolSets: []
}), Xh = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Zh(e) {
	let t = Yh();
	if (!Xh(e)) return t;
	let n = /* @__PURE__ */ new Set();
	if (Array.isArray(e.customToolSets)) for (let r of e.customToolSets) {
		if (!Xh(r) || typeof r.id != "string" || !r.id.startsWith("custom:") || typeof r.name != "string" || n.has(r.id)) continue;
		let e = r.name.trim();
		if (!e || e.length > 20 || qh.includes(e) || t.customToolSets.some((t) => t.name === e)) continue;
		let i = Array.isArray(r.tools) ? r.tools.map((e) => e === "walls" ? "draw" : e).filter((e) => Gh.includes(e)) : [], a = i.filter((e, t) => i.indexOf(e) === t);
		a.length && (n.add(r.id), t.customToolSets.push({
			id: r.id,
			name: e,
			tools: a
		}));
	}
	return typeof e.activeToolSetId == "string" && [...Kh, ...t.customToolSets].some((t) => t.id === e.activeToolSetId) && (t.activeToolSetId = e.activeToolSetId), t;
}
var Qh = (e) => [...Kh.map((e) => ({
	...e,
	tools: [...e.tools]
})), ...e.customToolSets], $h = (e, t) => Qh(e).find((e) => e.id === t) ?? Qh(e)[0];
function eg(e, t, n) {
	let r = t.trim();
	return r ? r.length > 20 ? "名称最多 20 个字" : qh.includes(r) || e.customToolSets.some((e) => e.id !== n && e.name === r) ? "已有同名工具集，请换个名称" : "" : "工具集名称不能为空";
}
var tg = 0, ng = () => `custom:${Date.now().toString(36)}${(tg++).toString(36)}`;
function rg(e, t, n = [...Gh]) {
	let r = eg(e, t);
	if (r) throw Error(r);
	let i = {
		id: ng(),
		name: t.trim(),
		tools: n.length ? [...n] : [...Gh]
	};
	return {
		activeToolSetId: i.id,
		customToolSets: [...e.customToolSets, i]
	};
}
function ig(e, t, n) {
	let r = eg(e, n, t);
	if (r) throw Error(r);
	return {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			name: n.trim()
		} : e)
	};
}
function ag(e, t) {
	let n = $h(e, t), r = `${n.name} 副本`.slice(0, 20), i = r, a = 2;
	for (; eg(e, i);) i = `${r.slice(0, 20 - String(a).length - 1)} ${a++}`;
	return rg(e, i, n.tools);
}
function og(e, t) {
	return {
		customToolSets: e.customToolSets.filter((e) => e.id !== t),
		activeToolSetId: e.activeToolSetId === t ? Wh : e.activeToolSetId
	};
}
function sg(e, t, n) {
	let r = e.customToolSets.find((e) => e.id === t);
	if (!r) return {
		prefs: e,
		error: ""
	};
	let i = r.tools.includes(n);
	if (i && r.tools.length <= 1) return {
		prefs: e,
		error: Jh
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
function cg(e, t, n, r) {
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
var lg = "trpg-assistant:map-tools-v1", ug = "trpg-assistant:map-scene-local-v1", dg = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function fg(e) {
	try {
		return typeof localStorage > "u" ? null : JSON.parse(localStorage.getItem(e) ?? "null");
	} catch (e) {
		return console.warn("[trpg-assistant] 读取地图本机偏好失败", e), null;
	}
}
function pg(e, t) {
	try {
		typeof localStorage < "u" && localStorage.setItem(e, JSON.stringify(t));
	} catch (e) {
		console.warn("[trpg-assistant] 保存地图本机偏好失败", e);
	}
}
var mg = be(Zh(fg(lg)));
function hg(e) {
	mg.activeToolSetId = e.activeToolSetId, mg.customToolSets = e.customToolSets;
}
je(mg, () => pg(lg, {
	activeToolSetId: mg.activeToolSetId,
	customToolSets: mg.customToolSets
}), { deep: !0 });
function gg() {
	let e = fg(ug), t = {};
	if (dg(e) && dg(e.grid)) for (let [n, r] of Object.entries(e.grid)) typeof r == "boolean" && (t[n] = r);
	return t;
}
var _g = be(gg());
je(_g, () => pg(ug, { grid: _g }), { deep: !0 });
var vg = (e, t) => {
	_g[e] = t;
}, yg = (e) => {
	delete _g[e];
}, bg = "trpg-assistant:map-light-v1", xg = fg(bg), Sg = be({
	on: !(dg(xg) && xg.on === !1),
	baked: dg(xg) && xg.baked === !0,
	quality: dg(xg) && (xg.quality === "saver" || xg.quality === "high") ? xg.quality : "balanced"
});
je(Sg, () => pg(bg, {
	on: Sg.on,
	baked: Sg.baked,
	quality: Sg.quality
}), { deep: !0 });
var Cg = "trpg-assistant:map-light-range-v1", wg = fg(Cg), Tg = (e) => typeof e == "number" && Number.isFinite(e) && e >= 0 && e < 1e5, Eg = be({ last: dg(wg) && Tg(wg.bright) && Tg(wg.dim) ? {
	bright: wg.bright,
	dim: wg.dim
} : null });
function Dg(e) {
	Eg.last = e, pg(Cg, e);
}
var Og = be({
	unsupported: !1,
	failed: "",
	lowered: null,
	scene: ""
});
function kg(e) {
	Og.scene !== e && Object.assign(Og, {
		scene: e,
		failed: "",
		lowered: null
	});
}
var Ag = (e) => e?.baked ? "baked" : "on", jg = (e) => Og.unsupported ? "这台设备画不出光影" : Og.failed === e ? "这张图画不出光影" : "", Mg = "添加底图或数据后可用", Ng = "插件在另一个窗口里已打开，这个窗口只能查看", Pg = ["插件在另一个窗口里已打开，", "这个窗口只能查看，不能新建或修改。"], Fg = "添加底图或数据", Ig = "导入图片或地图文件，也可以粘贴在线地址", Lg = "尚未放置（暂无底图）", Rg = "尚未放置", zg = "当前地图还没有地点与数据", Bg = "放置队伍后可用", Vg = "添加地图", Hg = "新建空白图，或导入地图与资料", Ug = "当前战役还没有地图", Wg = "暂无地图", Gg = "暂无地图", Kg = "添加地图后查看", qg = "添加底图后可用", Jg = "当前格式暂不支持画布显示", Yg = "只读模式下无法画图（另一个窗口正在使用助手）", Xg = "只读模式下无法校准网格（另一个窗口正在使用助手）", Zg = "添加底图后可画图", Qg = "添加底图后可校准网格", $g = "当前地图未校准网格，无法开启吸附", e_ = "已放弃未完成的绘制", t_ = "已放弃未应用的网格调整", n_ = (e, t) => t ? `已删除「${e}」· 它挂的笔记还在笔记目录里` : `已删除「${e}」`, r_ = {
	cols: "整图列数",
	rows: "整图行数",
	size: "每格 px",
	shiftX: "偏移 X",
	shiftY: "偏移 Y",
	distance: "每格距离",
	units: "单位"
}, i_ = "只读模式下无法放置队伍（另一个窗口正在使用助手）", a_ = "只读模式下无法清除队伍位置（另一个窗口正在使用助手）", o_ = "只读模式下无法移动队伍（另一个窗口正在使用助手）", s_ = "只读模式下无法修改（另一个窗口正在使用助手）", c_ = "只读模式下无法删除（另一个窗口正在使用助手）", l_ = "点击地图放置队伍（按住 Alt 自由落点）", u_ = "点击地图放置队伍", d_ = "这张地图还没有要素图层", f_ = "放置队伍后显示附近", p_ = "附近范围内暂无地点，可调大范围", m_ = (e) => `已筛选 ${e} 个类别，范围内暂无结果`, h_ = (e) => `附近没有「${e}」`, g_ = (e) => `${e}使用中 · 队伍位置暂不显示`, __ = "按名称排列中，先切到手动顺序", v_ = "这张图只有这一层：整张并进别的图用「并入其他地图作为一层…」，挪位置用「移到…」", y_ = "只有一层的图才能并成别的图的一层，可以先把其他层拆出去", b_ = [
	"#8A3529",
	"#3A5A78",
	"#3E6B48",
	"#A6752B",
	"#6B4C7A",
	"#5B4B3E"
], x_ = .12, S_ = (e, t) => typeof e.color == "string" && e.color ? e.color : b_[t % b_.length];
function C_(e) {
	return new Map(e.map((e, t) => [e.id, S_(e.style, t)]));
}
function w_(e) {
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
function T_(e, t = x_, n = 200) {
	let r = Math.max(e.maxX - e.minX, n * .2), i = Math.max(e.maxY - e.minY, n * .2), a = Math.max(r, n), o = Math.max(i, n), s = (e.minX + e.maxX) / 2, c = (e.minY + e.maxY) / 2;
	return {
		minX: s - a / 2 - a * t,
		maxX: s + a / 2 + a * t,
		minY: c - o / 2 - o * t,
		maxY: c + o / 2 + o * t
	};
}
function E_(e) {
	return e.type === "Polygon" ? [e.coordinates] : e.type === "MultiPolygon" ? e.coordinates : [];
}
var D_ = {
	sm: 3.5,
	md: 5,
	lg: 7
}, O_ = "#F8F5EE";
function k_(e) {
	return .6 + .4 * Math.min(1, Math.max(0, e) / .6);
}
var A_ = {
	sm: 2,
	md: 3.5,
	lg: 5.5
}, j_ = {
	pointSize: "sm",
	strokeWidth: "sm",
	fillOpacity: .15,
	strokeStyle: "solid",
	borderStyle: "solid"
};
function M_(e, t, n) {
	return {
		radius: D_[t?.pointSize ?? j_.pointSize],
		color: O_,
		weight: 1.5,
		fillColor: t?.color ?? e,
		fillOpacity: 1,
		opacity: Math.max(.3, n)
	};
}
var N_ = {
	weight: 1,
	opacity: .6,
	fill: .01
};
function P_(e, t, n, r = !1) {
	return r && !t?.strokeWidth ? {
		color: t?.color ?? e,
		weight: N_.weight,
		opacity: Math.min(N_.opacity, Math.max(.3, n)),
		...t?.strokeStyle === "dashed" ? { dashArray: "8 6" } : {}
	} : {
		color: t?.color ?? e,
		weight: A_[t?.strokeWidth ?? j_.strokeWidth],
		opacity: Math.min(.85, Math.max(.3, n)),
		...(t?.strokeStyle ?? j_.strokeStyle) === "dashed" ? { dashArray: "8 6" } : {}
	};
}
function F_(e, t, n = !1) {
	let r = t?.color ?? e, i = t?.borderStyle ?? j_.borderStyle, a = n && t?.fillOpacity === void 0;
	return {
		color: r,
		weight: a ? N_.weight : 1.5,
		opacity: a ? N_.opacity : .72,
		fillColor: r,
		fillOpacity: a ? N_.fill : t?.fillOpacity ?? j_.fillOpacity,
		...i === "dashed" ? { dashArray: "8 6" } : {},
		...i === "none" ? { stroke: !1 } : {}
	};
}
// src/ui/map-next/tool-draw.ts
var I_ = [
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
], L_ = [
	{
		mode: "select",
		label: "选择",
		icon: "cursor"
	},
	...I_.map((e) => ({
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
], R_ = {
	point: 1,
	line: 2,
	area: 3
}, z_ = {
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
}, B_ = {
	point: "place",
	line: "custom",
	area: "custom"
}, V_ = {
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
}, H_ = "困难地形", U_ = {
	point: [],
	line: ((e) => e.map((e) => ({
		name: os.find((t) => t.id === e).label,
		layer: "custom",
		wall: e
	})))(os.map((e) => e.id)),
	area: [
		{
			name: H_,
			layer: "custom",
			difficult: !0
		},
		{
			name: "明暗区",
			layer: "custom",
			darkness: !0
		},
		{
			name: "楼梯",
			layer: "custom",
			stair: !0
		}
	]
}, W_ = (e) => [
	"common",
	"tactic",
	"custom"
].filter((t) => t !== "tactic" || U_[e].length > 0), G_ = (e, t, n) => t === "common" ? z_[e] : t === "tactic" ? U_[e] : n.map((t) => ({
	name: t,
	layer: B_[e]
})), K_ = (e, t) => z_[e].find((e) => e.name === t)?.layer ?? B_[e];
function q_(e) {
	let t = e.trim();
	return t && [...t].length <= 16 ? t : null;
}
var J_ = (e) => e ? e.type === "Point" || e.type === "MultiPoint" ? "point" : e.type === "LineString" || e.type === "MultiLineString" ? "line" : e.type === "Polygon" || e.type === "MultiPolygon" ? "area" : null : null;
function Y_(e, t) {
	let n = new Set(z_[e].map((e) => e.name)), r = [];
	for (let i of t) i.kind === e && i.category && !n.has(i.category) && !(i.difficult && i.category === H_) && !r.includes(i.category) && r.push(i.category);
	return r;
}
var X_ = {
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
}, Z_ = (e) => X_[e].map((e) => b_[e]), Q_ = (e) => e === "point" ? {
	color: Z_("point")[0],
	pointSize: "md"
} : e === "line" ? {
	color: Z_("line")[0],
	strokeWidth: "md",
	strokeStyle: "solid"
} : {
	color: Z_("area")[0],
	fillOpacity: .3,
	borderStyle: "solid"
}, $_ = (e) => `新${e}`;
function ev(e, t) {
	let n = 0;
	for (let r of t) {
		let t = r.startsWith(`${e} `) && /^\d+$/.test(r.slice(e.length + 1)) ? Number(r.slice(e.length + 1)) : 0;
		t > n && (n = t);
	}
	return `${e} ${n + 1}`;
}
var tv = (e, t) => t >= R_[e];
function nv(e, t) {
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
function rv(e, t, n, r) {
	if (!n || r || !e || e.type === 0) return {
		pt: t,
		snapped: !1
	};
	let i = ve(e, t, "vertex"), a = ht(e, $e(e, t));
	return {
		pt: Math.hypot(i.x - t.x, i.y - t.y) <= Math.hypot(a.x - t.x, a.y - t.y) ? i : a,
		snapped: !0
	};
}
var iv = (e, t) => e <= (t ? 18 : 12), av = (e) => e === "door" || e === "secret" || e === "window";
function ov(e, t) {
	let r = be({
		continuous: {
			common: !1,
			tactic: !0,
			custom: !1
		},
		snapEnds: !0,
		height: null,
		side: "left",
		locked: !1
	}), i = n(null), a = p(""), o = (t) => {
		let n = e.current;
		n && (i.value = {
			owner: Ze().owner?.ownerKey ?? "",
			scene: n._id,
			level: e.level?._id ?? null,
			preset: t
		});
	}, s = () => {
		i.value = null, a.value = "";
	};
	function c(n, i, a) {
		if (a.alt) return n;
		let o = r.snapEnds ? gs(t().walls(), n, a.zoom, a.chain.slice(0, 1)) : null;
		if (o) return o;
		let s = a.grid ? e.gridOn : null;
		return s && s.type !== 0 && !(av(i) && _s(t().walls(), n, 12 / a.zoom)) ? ve(s, n, "vertex") : n;
	}
	return {
		options: r,
		origin: i,
		note: a,
		begin: o,
		clear: s,
		snap: c
	};
}
// src/core/map/grid-detect/client.ts
function sv(e, t, n, r = (e) => new Worker(e, { type: "module" })) {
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
var cv = {
	x: 1,
	y: 1
};
function lv(e, t, n) {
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
function uv(e, t, n) {
	let { cos: r, sin: i, corner: a } = lv(t.width, t.height, n), o = (e.x - (n.offset?.x ?? 0)) / n.x + a.x - t.width / 2, s = (e.y - (n.offset?.y ?? 0)) / n.y + a.y - t.height / 2;
	return {
		x: t.width / 2 + r * o - i * s,
		y: t.height / 2 + i * o + r * s
	};
}
var dv = (e) => !!e && (e.gridType === "hex-horizontal" || e.gridType === "hex-vertical") && (e.confidence ?? 0) >= .3 && e.cellSize > 0;
function fv(e, t, n, r) {
	let i = e.gridType === "hex-vertical" ? r === 3 ? 3 : 2 : r === 5 ? 5 : 4, a = e.mapStretch ?? cv, o = i === 2 || i === 4 ? {
		i: 1,
		j: 1
	} : {
		i: 0,
		j: 0
	}, s = Me({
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
	}, o), c = uv({
		x: e.offsetX - s.x,
		y: e.offsetY - s.y
	}, t, a), l = n.width / t.width, u = n.height / t.height;
	return ct(Ye({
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
function pv(e, t, n, r, i = document.createElement("canvas")) {
	let a = Math.min(1, r / Math.max(t, n)), o = Math.max(1, Math.round(t * a)), s = Math.max(1, Math.round(n * a));
	i.width = o, i.height = s;
	let c = mv(i);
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
function mv(e) {
	return typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas, e.getContext("2d", { willReadFrequently: !0 });
}
// src/ui/map-next/grid-picture.ts
var hv = 2048;
async function gv(e) {
	let t = new Image();
	t.crossOrigin = "anonymous", t.src = e;
	try {
		await t.decode();
		let e = t.naturalWidth, n = t.naturalHeight;
		if (e < 64 || n < 64) return null;
		let r = pv(t, e, n, hv);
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
var _v = 2e3, vv = [
	"尺",
	"米",
	"里",
	"公里",
	"格"
], yv = {
	size: "请输入 10 到 2000 之间的整数",
	cells: "请输入 1 到 500 之间的数字",
	shift: "偏移量需为整数（单位：像素）",
	distance: "每格距离必须大于 0",
	units: "请填写距离单位（最多 6 字）"
}, bv = [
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
], xv = (e) => bv.find((t) => t.id === e) ?? bv[0], Sv = (e) => bv[(bv.findIndex((t) => t.id === e) + 1) % bv.length].id, Cv = (e, t) => (e % t + t) % t, wv = (e) => e === 0 ? 0 : e, Tv = (e) => Math.round(e * 10) / 10, Ev = (e) => Math.min(_v, Math.max(10, Math.round(e)));
function Dv(e, t) {
	let n = Math.min(t.w, t.h);
	return n >= 4 * e ? 4 : n >= 2 * e ? 2 : 1;
}
var Ov = (e) => ({
	x: wv(Math.round(Cv(e.ax, e.size) + (e.ox ?? 0))),
	y: wv(Math.round(Cv(e.ay, e.size) + (e.oy ?? 0)))
}), kv = (e) => {
	let t = Ov(e);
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
function Av(e) {
	let t = R(kv(e));
	return {
		x: e.ax - Cv(e.ax, e.size) + t.x,
		y: e.ay - Cv(e.ay, e.size) + t.y
	};
}
var jv = (e) => {
	let t = Ov(e);
	return {
		type: 1,
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		distance: e.distance,
		units: e.units.trim()
	};
};
function Mv(e, t) {
	let n = Math.min(e.w, e.h), r = !!t && t.calibrated && t.type === 1, i = !!t && t.size >= 24 && t.size <= Math.max(24, n / 4), a = Ev(r || i ? t.size : Math.min(120, Math.max(32, Math.round(n / 16)))), o = t ? R(t) : {
		x: 0,
		y: 0
	}, s = r ? {
		x: Cv(o.x, a),
		y: Cv(o.y, a)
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
function Nv(e, t) {
	let n = Av(e), r = Dv(e.size, t);
	return {
		x0: n.x,
		y0: n.y,
		x1: n.x + r * e.size,
		y1: n.y + r * e.size
	};
}
var Pv = {
	top: 76,
	left: 44,
	bottom: 28,
	right: 44
}, Fv = (e, t) => Tv(t.w / e.size), Iv = (e, t) => Tv(t.h / e.size), Lv = (e, t) => {
	let n = Ov(e);
	return {
		cols: Fv(e, t).toFixed(1),
		rows: Iv(e, t).toFixed(1),
		size: String(e.size),
		shiftX: String(n.x),
		shiftY: String(n.y),
		distance: String(e.distance),
		units: e.units
	};
};
function Rv(e) {
	let t = {}, n = Number(e.size);
	(!e.size.trim() || !Number.isInteger(n) || n < 10 || n > 2e3) && (t.size = yv.size);
	for (let n of ["cols", "rows"]) {
		let r = Number(e[n]);
		(!e[n].trim() || !Number.isFinite(r) || r < 1 || r > 500 || Math.abs(r * 10 - Math.round(r * 10)) > 1e-6) && (t[n] = yv.cells);
	}
	for (let n of ["shiftX", "shiftY"]) /^-?\d+$/.test(e[n].trim()) || (t[n] = yv.shift);
	let r = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(r) || r <= 0 || Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) && (t.distance = yv.distance);
	let i = e.units.trim();
	return (!i || i.length > 6) && (t.units = yv.units), t;
}
function zv(e, t, n, r) {
	let i = Number(n);
	if (t === "size") return {
		...e,
		size: Ev(i)
	};
	if (t === "cols") return {
		...e,
		size: Ev(r.w / i),
		ax: 0,
		ay: 0
	};
	if (t === "rows") return {
		...e,
		size: Ev(r.h / i),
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
var Bv = (e, t) => ({
	...e,
	size: Ev(t.size),
	ax: 0,
	ay: 0
}), Vv = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n
});
function Hv(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	return {
		...e,
		size: Ev(i / Math.max(1, r))
	};
}
function Uv(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	if (!(i >= e.size)) return e;
	let a = t === "x" ? r.x - n.x : r.y - n.y;
	return {
		...e,
		size: Ev(e.size * (i + a) / i)
	};
}
function Wv(e, t, n) {
	let r = n ? 5 : 1;
	return t === "ArrowLeft" ? Vv(e, -r, 0) : t === "ArrowRight" ? Vv(e, r, 0) : t === "ArrowUp" ? Vv(e, 0, -r) : t === "ArrowDown" ? Vv(e, 0, r) : t === "+" || t === "=" ? {
		...e,
		size: Ev(e.size + 1)
	} : t === "-" || t === "_" ? {
		...e,
		size: Ev(e.size - 1)
	} : null;
}
var Gv = (e, t) => {
	let n = Ov(e), r = Ov(t);
	return e.size === t.size && n.x === r.x && n.y === r.y && e.distance === t.distance && e.units === t.units;
}, Kv = 2e3, qv = 1.5, Jv = (e) => Math.round(e * 100) / 100, Yv = (e) => Math.min(Kv, Math.max(10, e)), Xv = (e) => e === 2 || e === 3;
function Zv(e) {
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
function Qv(e, t, n) {
	let r = Zv({
		exact: e,
		ox: 0,
		oy: 0
	}), i = Me(r, {
		i: t,
		j: n
	}), { w: a, h: o } = Fe(r);
	return Xv(e.type) ? {
		x: i.x,
		y: i.y + o / 4
	} : {
		x: i.x + a / 4,
		y: i.y
	};
}
var $v = (e, t) => {
	let n = Ft(e, t);
	return {
		x: n.x + e.x,
		y: n.y + e.y
	};
};
function ey(e) {
	let t = Zv({
		exact: e,
		ox: 0,
		oy: 0
	}), n = $e(t, {
		x: 0,
		y: 0
	}), r = null, i = Infinity;
	for (let t = n.i - 1; t <= n.i + 3; t++) for (let a = n.j - 1; a <= n.j + 3; a++) {
		let n = $v(e, Qv(e, t, a));
		if (n.x < -.5 || n.y < -.5) continue;
		let o = n.x + n.y;
		o < i && (i = o, r = n);
	}
	return r ?? $v(e, Qv(e, 0, 0));
}
function ty(e, t) {
	let n = Zv(e), r = $e(n, t), i = null, a = Infinity;
	for (let n = r.i - 2; n <= r.i + 2; n++) for (let o = r.j - 2; o <= r.j + 2; o++) {
		let r = $v(e.exact, Qv(e.exact, n, o));
		if (r.x < -.5 || r.y < -.5) continue;
		let s = Math.hypot(r.x - t.x, r.y - t.y);
		s < a && (a = s, i = r);
	}
	return i ?? ey(e.exact);
}
function ny(e, t) {
	let n = {
		...e,
		x: 0,
		y: 0
	}, r = Ft(n, Qv(n, 1, 1));
	return {
		...e,
		x: t.x - r.x,
		y: t.y - r.y
	};
}
function ry(e) {
	let t = e.baseX ?? 0, n = e.baseY ?? 0, r = e.exact ?? {
		type: e.type,
		size: ze(e),
		x: e.shiftX - t,
		y: e.shiftY - n,
		stretchX: 1,
		stretchY: 1,
		rotation: 0
	}, i = ey(r);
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
function iy(e, t) {
	return {
		exact: ny({
			type: e,
			size: Yv(t.size),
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
var ay = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n,
	exact: {
		...e.exact,
		x: e.exact.x + t,
		y: e.exact.y + n
	}
});
function oy(e, t) {
	let n = Jv(Yv(t)), r = n / e.exact.size;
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
function sy(e) {
	let t = Ft(e, Xv(e.type) ? {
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
function cy(e, t = 4) {
	let { w: n, h: r } = Fe(Zv(e)), i = Ft(e.exact, Xv(e.exact.type) ? {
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
function ly(e, t, n = 4) {
	let r = sy(e.exact), i = (t.x - e.ax) * r.x + (t.y - e.ay) * r.y, a = cy(e, n), o = Math.hypot(a.x - e.ax, a.y - e.ay);
	return i > 0 && o > 0 ? oy(e, e.exact.size * i / o) : e;
}
function uy(e, t, n, r) {
	let i = {
		x: t.x - e.ax,
		y: t.y - e.ay
	}, a = {
		x: n.x - e.ax,
		y: n.y - e.ay
	}, o = i.x * i.x + i.y * i.y;
	if (!(o > 0)) return e;
	if (r) return oy(e, e.exact.size * (a.x * i.x + a.y * i.y) / o);
	let s = {
		stretchX: 1,
		stretchY: 1,
		rotation: e.exact.rotation
	}, c = l(s, i), u = l(s, a), d = e.exact.size / 2, f = Math.abs(c.x) > d ? u.x / c.x : 1, p = Math.abs(c.y) > d ? u.y / c.y : 1, m = Xv(e.exact.type);
	if (!(f > 0) || !(p > 0)) return e;
	let h = e.exact.size * (m ? f : p);
	if (h < 10 || h > 2e3) return e;
	let g = e.exact.stretchX * f / (e.exact.stretchY * p);
	if (g > qv || g < 1 / qv) return e;
	let _ = l(s, {
		x: e.exact.x - e.ax,
		y: e.exact.y - e.ay
	}), v = Ft(s, {
		x: _.x * f,
		y: _.y * p
	});
	return {
		...e,
		exact: Ye({
			...e.exact,
			stretchX: e.exact.stretchX * f,
			stretchY: e.exact.stretchY * p,
			x: e.ax + v.x,
			y: e.ay + v.y
		})
	};
}
var dy = (e, t) => {
	let n = l(e.exact, {
		x: t.x - e.ax,
		y: t.y - e.ay
	});
	return Math.hypot(n.x, n.y) >= 2 * e.exact.size - .5;
}, fy = (e, t) => ve(Zv(e), t, "vertex");
function py(e, t) {
	let n = [], r = Math.max(1, ze(e) / 20), i = (e, t) => Math.hypot(e.x - t.x, e.y - t.y) < r;
	for (let a = 0; a < 12; a++) {
		let o = a * Math.PI / 6, s = xt(e, $e(e, {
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
var my = (e) => String(Math.round(e * 10) / 10 || 0);
function hy(e) {
	let t = ct(e.exact);
	return {
		size: my(e.exact.size),
		shiftX: my(t.x + e.ox),
		shiftY: my(t.y + e.oy),
		distance: String(e.distance),
		units: e.units
	};
}
function gy(e, t, n) {
	let r = {}, i = /^-?\d+(\.\d)?$/, a = Number(e.size);
	(!i.test(e.size.trim()) || a < 10 || a > 2e3) && (r.size = "请输入 10 到 2000 之间的数（最多一位小数）");
	for (let t of ["shiftX", "shiftY"]) i.test(e[t].trim()) || (r[t] = "偏移量最多一位小数（单位：像素）");
	let o = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(o) || o <= 0 || Math.abs(o * 100 - Math.round(o * 100)) > 1e-6) && (r.distance = t.distance);
	let s = e.units.trim();
	return (!s || s.length > n) && (r.units = t.units), r;
}
function _y(e, t, n) {
	let r = Number(n);
	if (t === "size") return oy(e, r);
	if (t === "shiftX" || t === "shiftY") {
		let n = ct(e.exact), i = t === "shiftX" ? {
			x: r - e.ox - n.x,
			y: 0
		} : {
			x: 0,
			y: r - e.oy - n.y
		};
		return ay(e, i.x, i.y);
	}
	return t === "distance" ? {
		...e,
		distance: r
	} : {
		...e,
		units: n
	};
}
function vy(e, t, n, r, i) {
	let a = r ? 5 : 1;
	if (!i && t === "ArrowLeft") return ay(e, -a, 0);
	if (!i && t === "ArrowRight") return ay(e, a, 0);
	if (!i && t === "ArrowUp") return ay(e, 0, -a);
	if (!i && t === "ArrowDown") return ay(e, 0, a);
	let o = i ? .1 : 1;
	return n === "Equal" || n === "NumpadAdd" || t === "+" || t === "=" ? oy(e, e.exact.size + o) : n === "Minus" || n === "NumpadSubtract" || t === "-" || t === "_" ? oy(e, e.exact.size - o) : null;
}
var yy = (e) => ct(Ye(e.exact));
function by(e, t) {
	let n = yy(e), r = yy(t), i = (e, t) => Math.abs(e - t) < .005;
	return n.type === r.type && i(n.size, r.size) && i(n.x, r.x) && i(n.y, r.y) && Math.abs(n.stretchX - r.stretchX) < 1e-5 && Math.abs(n.stretchY - r.stretchY) < 1e-5 && Math.abs(n.rotation - r.rotation) < 1e-4 && e.distance === t.distance && e.units === t.units;
}
// src/ui/map-next/grid-tool.ts
var xy = [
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
], Sy = 40;
function Cy(e) {
	let t = f(), r = xe(), i = rt(), a = j(() => ({
		w: t.current?.width ?? 0,
		h: t.current?.height ?? 0
	})), o = p("square"), s = "square", c = p(null), l = p(null), u = n(null), d = p(null), m = p(!0), h = p("orange"), g = p(!1), _ = 1, v = p("equidistant");
	function y(e) {
		v.value = e, w();
	}
	let b = n([]), x = p(0), S = () => ({
		kind: o.value,
		left: s,
		calib: c.value ? { ...c.value } : null,
		hex: u.value,
		diagonals: v.value
	}), C = (e, t) => JSON.stringify(e) === JSON.stringify(t);
	function w() {
		let e = S();
		b.value[x.value] && C(b.value[x.value], e) || (b.value = [...b.value.slice(0, x.value + 1), e], x.value = b.value.length - 1);
	}
	function T(e) {
		o.value = e.kind, s = e.left, v.value = e.diagonals, c.value = e.calib ? { ...e.calib } : null, l.value = c.value ? Lv(c.value, a.value) : null, u.value = e.hex, d.value = e.hex ? hy(e.hex) : null;
	}
	let E = (e) => {
		let t = b.value[e];
		return t ? (x.value = e, T(t), N.value !== "running" && (N.value = "idle"), !0) : !1;
	}, D = () => E(x.value - 1), O = () => E(x.value + 1), k = j(() => o.value === "rows" || o.value === "cols"), ee = j(() => o.value === "square" ? l.value ? Rv(l.value) : {} : k.value && d.value ? gy(d.value, {
		distance: yv.distance,
		units: yv.units
	}, 6) : {}), te = j(() => {
		let e = b.value[0];
		return e ? o.value !== e.kind || v.value !== e.diagonals ? !0 : o.value === "square" ? !!c.value && !!e.calib && !Gv(c.value, e.calib) : k.value ? !!u.value && !!e.hex && !by(u.value, e.hex) : !1 : !1;
	}), ne = j(() => e.active() && !Object.keys(ee.value).length && (o.value === "none" || !t.gridOn || te.value)), re = j(() => e.active() ? o.value === "none" ? "none" : k.value ? u.value ? Zv(u.value) : null : c.value ? {
		type: 1,
		distance: c.value.distance,
		units: c.value.units,
		visible: !0,
		calibrated: !0,
		...kv(c.value)
	} : null : null), A = j(() => xv(h.value)), ie = () => {
		let e = t.grid;
		return !!e && e.type !== 0 && (e.calibrated || e.visible);
	}, ae = j(() => {
		let e = t.current?._id;
		return e ? _g[e] ?? ie() : !1;
	}), oe, se = !1;
	function ce(e) {
		let n = t.current?._id;
		n && (se = !0, vg(n, e));
	}
	let le = (e) => {
		c.value = e, l.value = Lv(e, a.value);
	}, ue = (e) => {
		u.value = e, d.value = hy(e);
	};
	function de(e, t) {
		if (!c.value || !l.value) return;
		let n = {
			...l.value,
			[e]: t
		};
		l.value = n, Rv(n)[e] || (c.value = zv(c.value, e, t, a.value), l.value = {
			...Lv(c.value, a.value),
			[e]: t
		});
	}
	function fe(e, t) {
		if (!u.value || !d.value) return;
		let n = {
			...d.value,
			[e]: t
		};
		d.value = n, gy(n, {
			distance: yv.distance,
			units: yv.units
		}, 6)[e] || (u.value = _y(u.value, e, t), d.value = {
			...hy(u.value),
			[e]: t
		});
	}
	function pe(e) {
		if (e === o.value) return;
		if (N.value === "running" && I(), e === "none") {
			s = o.value, o.value = e, N.value !== "running" && (N.value = "idle"), w();
			return;
		}
		let t = o.value === "none" ? s : o.value, n = t === "rows" || t === "cols";
		if (e === t) {
			o.value = e, w();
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
			a: Av(c.value),
			distance: c.value.distance,
			units: c.value.units,
			ox: c.value.ox ?? 0,
			oy: c.value.oy ?? 0
		} : null;
		r && (e === "rows" || e === "cols") && ue(iy(e === "rows" ? _ === 3 ? 3 : 2 : _ === 5 ? 5 : 4, r)), r && e === "square" && n && le({
			size: Math.min(2e3, Math.max(10, Math.round(r.size))),
			ax: r.a.x,
			ay: r.a.y,
			distance: r.distance,
			units: r.units || "尺",
			...r.ox || r.oy ? {
				ox: r.ox,
				oy: r.oy
			} : {}
		}), o.value = e, N.value !== "running" && (N.value = "idle"), w();
	}
	let me = (e, t) => {
		c.value && le(Vv(c.value, e, t));
	}, he = (e, t) => {
		u.value && ue(ay(u.value, e, t));
	}, ge = (e, t) => ue(ly(e, t)), _e = (e, t, n) => ue(uy(e, t, n, m.value));
	function ve(e, t, n, r) {
		if (o.value === "square" && c.value && !r) {
			let t = Wv(c.value, e, n);
			if (!t) return !1;
			le(t);
		} else if (k.value && u.value) {
			let i = vy(u.value, e, t, n, r);
			if (!i) return !1;
			ue(i);
		} else return !1;
		return w(), !0;
	}
	function ye() {
		let e = b.value[0];
		e && (I(), T(e), N.value = "idle", w());
	}
	let be = (e) => {
		h.value = e;
	}, M = () => {
		h.value = Sv(h.value);
	}, Se = () => {
		g.value = !g.value;
	}, Ce = j(() => {
		let n = t.current, r = t.level;
		if (!e.active() || o.value !== "square" || !n || !r || t.gridOn || te.value) return null;
		let i = Gt(t.mapSources, n._id, r._id, "base").find((e) => e.reader === "image");
		if (!i || !a.value.w || !a.value.h) return null;
		let s = Vt(i.name, a.value.w, a.value.h);
		return s ? {
			...s,
			fileName: i.name
		} : null;
	});
	function we() {
		let e = Ce.value;
		e && c.value && (le(Bv(c.value, e)), w());
	}
	let N = p("idle"), P = p(!1), F = null, Te = 0;
	function I() {
		F?.abort(), F = null, N.value === "running" && (N.value = "idle");
	}
	async function Ee(e, n) {
		if (t.base.kind !== "image") return null;
		let i = await t.levelImage(e, n, { player: !1 });
		if (i.state === "asset") {
			let e = r.svc().assets.borrow(i.src);
			try {
				let t = await e.url;
				return t ? await gv(t) : null;
			} finally {
				e.release();
			}
		}
		if (i.state !== "cached" && i.state !== "fetched") return null;
		let a = URL.createObjectURL(i.blob);
		try {
			return await gv(a);
		} finally {
			URL.revokeObjectURL(a);
		}
	}
	async function L() {
		let n = t.current, i = t.level;
		if (!e.active() || !k.value || !n || !i || F) return;
		let a = F = new AbortController();
		w(), Te = x.value, N.value = "running", P.value = !1;
		let s = () => F === a && !a.signal.aborted && e.active() && t.current?._id === n._id && t.level?._id === i._id;
		try {
			let e = await Ee(n._id, i._id);
			if (!s()) return;
			if (!e) {
				N.value = "unreadable";
				return;
			}
			let t = {
				width: n.width ?? 0,
				height: n.height ?? 0
			}, c = await sv(r.svc().mapContent.fileUrl("map-reader-worker.js"), e, a.signal);
			if (!s() || !u.value) return;
			if (!dv(c)) {
				N.value = "notfound";
				return;
			}
			let l = u.value, d = o.value === "rows", f = fv(c, e.size, t, _), p = ty({
				...l,
				exact: f
			}, {
				x: l.ax,
				y: l.ay
			});
			ue({
				...l,
				exact: f,
				ax: p.x,
				ay: p.y
			}), o.value = f.type < 4 ? "rows" : "cols", N.value = o.value === "rows" === d ? "found" : "switched", w();
		} catch (e) {
			if (!s()) return;
			console.warn("[trpg-assistant] 自动对齐没跑成", e), N.value = "notfound";
		} finally {
			F === a && (F = null, N.value === "running" && (N.value = "idle"));
		}
	}
	let De = () => {
		E(Te);
	}, Oe = () => {
		P.value = !0, N.value = "idle";
	};
	function ke() {
		let n = t.current?._id, r = t.grid;
		_ = r?.type ?? 1, v.value = r?.diagonals ?? "equidistant";
		let i = Mv(a.value, r);
		if (c.value = i, l.value = Lv(i, a.value), r && r.type >= 2) {
			let e = ry({
				...r,
				distance: r.calibrated ? r.distance : 5,
				units: r.calibrated && r.units.trim() ? r.units : "尺"
			});
			o.value = r.type < 4 ? "rows" : "cols", ue(e);
		} else o.value = "square", u.value = null, d.value = null;
		b.value = [S()], x.value = 0, h.value = "orange", g.value = !1, m.value = !0, N.value = "idle", P.value = !1, e.fold(e.narrow());
		let s = Nv(i, a.value), f = i.size;
		if (u.value) {
			let e = u.value, t = cy(e);
			s = {
				x0: Math.min(e.ax, t.x),
				y0: Math.min(e.ay, t.y),
				x1: Math.max(e.ax, t.x),
				y1: Math.max(e.ay, t.y)
			}, f = e.exact.size;
		}
		setTimeout(() => {
			e.active() && e.focus(s, f, u.value ? {
				...Pv,
				top: Pv.top + Sy,
				bottom: Pv.bottom + Sy
			} : Pv);
		}, 240), se = !1, oe = n ? _g[n] : void 0, n && !ae.value && vg(n, !0);
	}
	function Ae() {
		I();
		let e = t.current?._id;
		e && !se && (oe === void 0 ? yg(e) : vg(e, oe)), c.value = null, l.value = null, u.value = null, d.value = null, b.value = [], x.value = 0, g.value = !1, N.value = "idle";
	}
	async function je() {
		if (!ne.value || t.readOnly) return;
		I();
		let n = t.undoMark();
		try {
			if (o.value === "none") t.setGrid({ type: 0 });
			else if (o.value === "square") {
				if (!c.value) return;
				t.setGrid({
					...jv(c.value),
					...v.value === (t.grid?.diagonals ?? "equidistant") ? {} : { diagonals: v.value }
				});
			} else {
				let e = u.value;
				if (!e) return;
				let n = yy(e);
				t.setGrid({
					...jt(n, {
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
			i.push("error", `没能应用：${e instanceof Error ? e.message : String(e)}`);
			return;
		}
		b.value = [S()], x.value = 0;
		let r = o.value === "none" ? "已改成无网格" : "网格已校准";
		t.undoToast(r, n) || i.push("success", r), e.exit();
	}
	return {
		img: a,
		kind: o,
		setKind: pe,
		isHex: k,
		diagonals: v,
		setDiagonals: y,
		calib: c,
		calibText: l,
		hex: u,
		hexText: d,
		errors: ee,
		touched: te,
		canApply: ne,
		preview: re,
		previewStyle: A,
		lineColorId: h,
		moreOpen: g,
		locked: m,
		gridShown: ae,
		setGridShown: ce,
		setCalibField: de,
		setHexField: fe,
		setCalib: le,
		setHex: ue,
		dragAnchor: me,
		dragHexAnchor: he,
		dragHexEnd: ge,
		dragHexCorner: _e,
		record: w,
		undo: D,
		redo: O,
		key: ve,
		reset: ye,
		setLineColor: be,
		cycleLineColor: M,
		toggleMore: Se,
		filenameGrid: Ce,
		applyFilenameGrid: we,
		auto: N,
		tipClosed: P,
		startAuto: L,
		stopAuto: I,
		revertAuto: De,
		closeTip: Oe,
		enter: ke,
		leave: Ae,
		apply: je,
		nearestCorner: fy
	};
}
// src/ui/map-next/tool-measure.ts
var wy = (e) => {
	let t = 0;
	for (let n = 1; n < e.length; n++) t += Math.hypot(e[n].x - e[n - 1].x, e[n].y - e[n - 1].y);
	return t;
}, Ty = (e, t) => t > 0 ? `占图宽 ${(e / t * 100).toFixed(1)}%` : "比例未校准";
function Ey(e, t, n, r, i = null) {
	if (e.length < 2) return "";
	if (t && i && i.from !== i.to) {
		let n = t.distance || 5, r = Fc(t, e, t.diagonals ?? "equidistant", () => 1, !1, e.map((t, r) => (r === e.length - 1 ? i.to : i.from) / n)).cells;
		return `${ot(r, t)}（高差 ${Math.abs(i.to - i.from)}）`;
	}
	return t ? ot(Ic(t, e), t, r) : Ty(wy(e), n);
}
function Dy(e, t, n, r) {
	return n ? ot(Ic(n, [e, t]), n).replace(/^≈ /, "") : `${(Math.hypot(t.x - e.x, t.y - e.y) / Math.max(1, r) * 100).toFixed(1)}%`;
}
function Oy(e, t, n) {
	let r = [];
	for (let i = 1; i < e.length; i++) {
		let a = i === 1 ? "起点" : `拐点${i - 1}`, o = i === e.length - 1 ? "终点" : `拐点${i}`;
		r.push(`${"①②③④⑤⑥⑦⑧⑨⑩"[i - 1] ?? `(${i})`} ${a} → ${o}：${Dy(e[i - 1], e[i], t, n)}`);
	}
	return r;
}
// src/ui/map-next/lit-pins.ts
var ky = n(null), Ay = (e, t) => {
	ky.value = {
		scene: e,
		ids: new Set(t),
		seen: !1
	};
}, jy = () => ky.value ? (ky.value = null, !0) : !1, My = (e) => (e.meta?.group ?? []).join("\0");
function Ny(e, t) {
	let n = e.find((e) => e.id === t), r = n?.meta?.exclusive;
	return !n || !r ? [] : e.filter((e) => e.id !== t && e.meta?.exclusive === r && My(e) === My(n)).map((e) => e.id);
}
function Py(e) {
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
var Fy = {
	place: "point",
	road: "line",
	river: "line",
	region: "area",
	terrain: "area"
};
function Iy(e) {
	if (e.kind && Fy[e.kind]) return Fy[e.kind];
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
var Ly = (e) => e.meta?.geometry !== "no";
function Ry(e, t) {
	return {
		id: e.id,
		name: e.name,
		geom: Iy(e),
		color: t,
		count: e.count === void 0 ? e.features.length : e.count
	};
}
var zy = {
	point: "map-pin",
	line: "path",
	area: "polygon"
}, By = (e) => e.normalize("NFKC").trim().toLowerCase(), Vy = (e, t) => qe(e, t) || "未命名";
function Hy(e, t) {
	let n = oe(e, t), r = Ne(e, t), i = nt(e, t, "");
	return {
		key: b(e.id, t.id),
		name: Vy(e, t),
		...r !== null && r !== Vy(e, t) ? { text: r } : {},
		...n ? {
			icon: n.icon,
			iconLevel: n.level
		} : {},
		...i ? { color: i } : {}
	};
}
var Uy = (e, t) => {
	let n = By(t);
	return !n || By(e).includes(n);
};
function Wy(e, t) {
	let n = D(e.style.categoryIcons?.[t.id]);
	return {
		id: t.id === "未分类" ? null : t.id,
		name: t.name,
		count: t.count,
		...n ? { icon: n } : {},
		...t.color && !ke(t) ? { color: t.color } : {}
	};
}
var Gy = (e, t) => le(e, t ?? "未分类");
function Ky(e, t) {
	if (e.name) return e.name;
	if (/^(data|blob):/.test(e.src)) return "内嵌的图片";
	let n = (e.src.split("/").pop() ?? "").trim();
	return n ? /^[0-9a-f]{32,}(\.\w+)?$/i.test(n) ? t(e.src) ?? "图库里的图" : n : "没有贴图";
}
var qy = "场景物件", Jy = "数据图层", Yy = (e) => `grp:${e.join("\0")}`;
function Xy(e, t) {
	let n = e.filter(Ly), r = !!By(t.q), i = (e) => t.found?.get(e) ?? t.open.has(e), a = (e) => t.found?.get(e) === !1, o = new Map(n.map((e) => [e.id, e])), s = /* @__PURE__ */ new Map(), c = (e) => {
		let n = s.get(e);
		return n || (n = x(e, t.hidden), s.set(e, n)), n;
	}, l = (e, n, r) => {
		let o = Ry(e, t.colors.get(e.id) ?? ""), s = te(e), l = c(e), d = !!By(n), f = (r, i, a) => r.filter((t) => i || Uy(Vy(e, t), n)).map((n) => {
			let r = Hy(e, n);
			return {
				kind: "item",
				key: r.key,
				layerId: e.id,
				item: r,
				ind: a,
				...u(e, n, t.hidden)
			};
		}), p = (r, o, s) => {
			let c = Gy(e.id, r.id), u = o || Uy(r.name, n), m = i(c), h = m || d && !u ? [...r.children.flatMap((e) => p(e, u, s + 1)), ...f(r.own, u, s + 1)] : [];
			if (d && !u && !h.length) return [];
			let g = m || h.length > 0;
			return g && !h.length && h.push({
				kind: "empty",
				key: `empty:${c}`,
				text: "这一类没有要素"
			}), a(c) ? [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: Wy(e, r),
				open: !1,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}] : [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: Wy(e, r),
				open: g,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}, ...h];
		}, m = Uy(o.name, n), h = i(e.id), g = h || d && !m ? [...s.top.flatMap((e) => p(e, m, r + 1)), ...f(s.loose, m, r + 1)] : [];
		return d && !m && !g.length ? [] : (h && !g.length && g.push({
			kind: "empty",
			key: `empty:${e.id}`,
			text: "这一层没有要素"
		}), [{
			kind: "layer",
			key: `layer:${e.id}`,
			row: o,
			open: !a(e.id) && (h || d && !m),
			tri: l.layer,
			hasCats: s.top.length > 0,
			ind: r,
			exclusive: !!e.meta?.exclusive
		}, ...a(e.id) ? [] : g]);
	}, d = (e) => {
		let t = e.map((e) => c(o.get(e)).layer);
		return !t.length || t.every((e) => e === "on") ? "on" : t.every((e) => e === "off") ? "off" : "mixed";
	}, f = Py(n), p = !!t.tiles && t.tiles.rows.length > 0 || !!t.pins && t.pins.rows.length > 0, m = [...f.groups], h = m.find((e) => e.name === "场景物件" && e.path.length === 1);
	p && !h && (h = {
		name: qy,
		path: [qy],
		layers: [],
		children: []
	}, m.push(h)), h && f.root.length && m.unshift({
		name: Jy,
		path: [Jy],
		layers: f.root,
		children: []
	});
	let g = h ? [] : f.root, _ = [], v = (e) => [...e.layers, ...e.children.flatMap(v)], y = (e) => {
		let n = t.tiles, o = n.hiddenKey, s = (e) => Uy(e, t.q), c = n.rows.filter((e) => !r || s(e.name) || s("图块"));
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
		let o = (e) => Uy(e, t.q), s = n.rows.filter((e) => !r || o(e.name) || o("笔记图钉"));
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
		let i = v(e), s = r && Uy(e.name, t.q), c = e.layers.flatMap((e) => l(o.get(e), s ? "" : t.q, n + 1)), u = [], f = _.length;
		for (let t of e.children) S(t, n + 1);
		u.push(..._.splice(f));
		let m = h === e && p ? [...t.tiles && t.tiles.rows.length ? y(n + 1) : [], ...b(n + 1)] : [];
		if (r && !s && !c.length && !u.length && !m.length) return;
		let g = Yy(e.path), x = !a(g) && (!t.closedGroups?.has(g) || r), C = e.layers.some((e) => o.get(e)?.meta?.exclusive);
		_.push({
			kind: "group",
			key: g,
			name: e.name,
			path: e.path,
			ind: n,
			open: x,
			tri: d(i),
			layerIds: i,
			exclusive: C,
			scene: h === e
		}), x && _.push(...c, ...u, ...m);
	};
	for (let e of m) S(e, 0);
	for (let e of g) _.push(...l(o.get(e), t.q, 0));
	return _;
}
function Zy(e, t, n) {
	if (!n.size) return null;
	if (t) {
		if (n.has(e.id)) return "above";
		for (let r = t.parent; r; r = r.parent) if (n.has(Gy(e.id, r.id))) return "above";
	}
	return n.has(t ? Gy(e.id, t.id) : e.id) ? "own" : null;
}
// src/ui/map-next/tile-tools.ts
var Qy = /^(trpg-asset\/|https?:|data:|blob:)/, $y = m("map-tile-tools", () => {
	let e = f(), t = Ex(), r = rt(), i = xe(), a = be({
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
	}), o = p(null), s = p(null);
	function l(t) {
		let n = e.tileOf(t.id)?.name;
		return Ky({
			src: t.src,
			...typeof n == "string" && n.trim() ? { name: n.trim() } : {}
		}, e.assetNameOf);
	}
	let u = j(() => t.active === "draw" && t.dMode === "tile"), d = j(() => {
		let t = e.selected;
		return t && t.kind === "tile" ? e.sceneTiles.find((e) => e.id === t.id) ?? null : null;
	}), m = j(() => t.active === "draw" && t.dMode === "select" && !!d.value && !e.readOnly), h = j(() => e.cellPx), g = j(() => e.current ? Ct(e.current) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	});
	async function _(e, t = "") {
		a.src = e, a.name = t || l({
			id: "",
			src: e
		}), a.state = "loading", a.why = "";
		try {
			let t = Qy.test(e) ? await i.svc().assets.url(e) : null;
			if (!t) throw Error("这张贴图现在读不到");
			let n = await y(t, e);
			return a.src === e && (a.natW = n.w, a.natH = n.h, a.state = "ready", !0);
		} catch (t) {
			return a.src === e && (a.state = "failed", a.why = t instanceof Error ? t.message : String(t)), !1;
		}
	}
	async function v(e) {
		let t = await _(e.copy ?? e.src, e.name), n = Et(e.settings.defaultSize);
		return a.cardSize = t ? n : null, a.note = "", t ? n ? n.unit === "grid" && !h.value ? (a.sizeMode = "orig", a.note = "网格没校准，按原图大小放", !0) : (a.sizeMode = "custom", a.unit = n.unit === "grid" ? "grid" : "px", a.w = n.width, a.h = n.height, !0) : (a.sizeMode = "orig", !0) : !1;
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
	let b = j(() => {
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
	}), x = j(() => !!b.value && !e.readOnly), S = (e) => e instanceof Error ? e.message : String(e);
	async function C(n, i = !1) {
		let s = b.value;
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
		let l = e.levels.length > 1 && e.level ? [e.level._id] : [], u = e.sceneTiles.filter((e) => e.order[0] === 0).reduce((e, t) => Math.max(e, t.order[1]), 0), d = Pt();
		try {
			let n = await e.addTile(Je({
				id: d,
				src: a.src,
				cx: c.x,
				cy: c.y,
				width: s.width,
				height: s.height,
				rotation: a.rotation,
				levels: l,
				sort: u + 1
			}, g.value));
			o.value = n.key ?? d;
			for (let e of n.notes) r.push("info", e);
			return a.continuous || t.setDrawMode("select"), e.select("tile", d), !0;
		} catch (e) {
			return r.push("error", `没放成：${S(e)}`), !1;
		}
	}
	let w = n(null), T = (t) => e.tileOf(t);
	async function E(t, n) {
		let i = T(t);
		if (!i) return r.push("error", "没改成：这个图块已经不在图上了"), !1;
		try {
			return await e.editTiles([{
				id: t,
				patch: Ke(i, g.value, n)
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${S(e)}`), !1;
		}
	}
	let D = () => d.value;
	function O(t) {
		let n = e.sceneTiles.find((e) => e.id === t) ?? null;
		return n || r.push("error", "没改成：这个图块已经不在图上了"), n;
	}
	let k = async (e, t) => {
		let n = O(e);
		return !!n && await E(e, _e(n, t));
	}, ee = async (e, t, n) => {
		let r = O(e);
		return !!r && await E(e, c(r, t, n));
	}, te = async (e, t, n) => {
		let r = O(e);
		return !!r && await E(e, Lt(r, t, n));
	};
	function ne(e, t, n) {
		let r = D();
		if (!r) return;
		let i = n ? h.value ?? 10 : 1;
		E(r.id, {
			...r,
			x: r.x + e * i,
			y: r.y + t * i,
			px: r.px + e * i,
			py: r.py + t * i
		});
	}
	async function re(t, n) {
		let i = O(t);
		if (!i) return !1;
		let a = Math.min(1, Math.max(0, Math.round(n * 100) / 100));
		try {
			return await e.editTiles([{
				id: i.id,
				patch: { alpha: a }
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${S(e)}`), !1;
		}
	}
	let A = j(() => {
		let t = D();
		return t ? e.sceneTiles.filter((n) => n.order[0] === t.order[0] && (!n.levels.length || !e.level || n.levels.includes(e.level._id))).map((e) => ({
			id: e.id,
			sort: e.order[1]
		})) : [];
	}), ie = j(() => e.current ? He(e.current, e.level?._id) : null), ae = j(() => {
		let e = D();
		return e ? Re(e.order[0], ie.value) : null;
	});
	async function oe(t) {
		let n = D(), i = ie.value;
		if (!n || i === null || ae.value === t) return !1;
		try {
			return await e.editTiles([{
				id: n.id,
				patch: { elevation: bt(t, i) }
			}]), !0;
		} catch (e) {
			return r.push("error", `没改成：${S(e)}`), !1;
		}
	}
	let se = (e) => {
		let t = D();
		return !!t && At(A.value, t.id, e).length > 0;
	};
	async function ce(t) {
		let n = D();
		if (!n) return !1;
		let i = At(A.value, n.id, t);
		if (!i.length) return !1;
		try {
			return await e.editTiles(i.map((e) => ({
				id: e.id,
				patch: { sort: e.sort }
			}))), !0;
		} catch (e) {
			return r.push("error", `没改成：${S(e)}`), !1;
		}
	}
	async function le(t) {
		let n = O(t), i = n ? T(n.id) : null;
		if (!n || !i) return !1;
		let a = Pt();
		try {
			return await e.addTile(Dt(i, a, h.value ?? 20, n.order[1] + 1)), e.select("tile", a), !0;
		} catch (e) {
			return r.push("error", `没复制成：${S(e)}`), !1;
		}
	}
	async function ue(t) {
		let n = O(t);
		if (!n) return !1;
		let i = !1, a = async (t) => {
			let a = e.undoMark();
			try {
				await e.deleteTiles([n.id], { withNotes: t }), e.selected?.id === n.id && e.clearSelection(), i && e.undoToast("已删除这件图块", a);
			} catch (e) {
				r.push("error", `没删成：${S(e)}`);
			}
		};
		try {
			return i = await Vh([{
				kind: "embedded",
				scene: e.current?._id ?? "",
				field: "tiles",
				id: n.id
			}], "删除这件图块？", a), !0;
		} catch (e) {
			return r.push("error", `没删成：${S(e)}`), !1;
		}
	}
	async function de(n) {
		let r = O(n);
		r?.src && (a.sizeMode = "orig", a.rotation = 0, t.setDrawMode("tile"), e.clearSelection(), await _(r.src));
	}
	function fe(n) {
		let r = d.value;
		if (e.readOnly || t.dMode !== "select" || !r) return !1;
		let i = n.ctrlKey || n.metaKey;
		if (!i && (n.key === "Delete" || n.key === "Backspace")) return ue(r.id), !0;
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
		pen: a,
		live: w,
		alphaPreview: s,
		labelOf: l,
		penSize: b,
		penReady: x,
		placing: u,
		adjusting: m,
		selTile: d,
		cell: h,
		rect: g,
		justPlaced: o,
		setTexture: _,
		applyPicked: v,
		measure: y,
		place: C,
		commitGeom: E,
		setRot: k,
		setSizeOf: ee,
		setCentre: te,
		nudge: ne,
		setAlpha: re,
		stack: ce,
		canStack: se,
		band: ae,
		fgElev: ie,
		setBand: oe,
		copy: le,
		remove: ue,
		reuse: de,
		clearPlaced: () => {
			o.value = null;
		},
		onKey: fe
	};
}), eb = m("wall-select", () => {
	let e = f(), t = Uc(), r = j(() => {
		if (e.multi.length >= 2) return e.multi.every((e) => e.kind === "wall") ? e.multi.map((e) => e.id) : [];
		let t = e.pickedThing;
		return t?.startsWith("walls:") ? [t.slice(6)] : [];
	}), i = j(() => {
		if (!r.value.length) return [];
		let e = new Set(r.value);
		return t.walls().filter((t) => e.has(t._id));
	}), a = j(() => r.value.length === 1 ? i.value[0] ?? null : null), o = n(null), s = n(null), c = n([]), l = () => {
		o.value = null, s.value = null, c.value = [];
	};
	je(() => r.value.join(), l);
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
	async function p() {
		if (e.readOnly || !r.value.length) return !1;
		if (o.value) {
			let e = o.value;
			return o.value = null, t.merge(e);
		}
		let n = [...r.value];
		return await t.removeWalls(n) ? (u(null), !0) : !1;
	}
	return {
		ids: r,
		walls: i,
		one: a,
		dot: o,
		cut: s,
		preview: c,
		reset: l,
		select: u,
		selectMany: d,
		remove: p,
		copy: () => r.value.length && !e.readOnly ? t.copyWalls(r.value) : Promise.resolve(!1)
	};
}), tb = (e) => !!e && typeof e == "object" && !Array.isArray(e), nb = "adjustDarknessLevel", rb = (e) => Array.isArray(e.behaviors) ? e.behaviors.filter(tb) : [];
function ib(e) {
	let t = e ? rb(e).find((e) => e.type === nb) : void 0;
	if (!t) return null;
	let n = tb(t.system) ? t.system : {};
	return {
		mode: typeof n.mode == "number" ? n.mode : 0,
		modifier: typeof n.modifier == "number" ? n.modifier : 0
	};
}
function ab(e, t) {
	let n = !1;
	return {
		...e,
		behaviors: (e.behaviors ?? []).map((e) => n || !tb(e) || e.type !== nb ? e : (n = !0, {
			...e,
			system: {
				...tb(e.system) ? e.system : {},
				...t
			}
		}))
	};
}
function ob(e, t, n, r, i) {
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
			type: nb,
			disabled: !1,
			system: {
				mode: 0,
				modifier: n
			}
		}]
	};
}
function sb(e) {
	let t = Array.isArray(e?.shapes) ? e.shapes.filter(tb) : [], n = t[0];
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
function cb(e, t) {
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
// src/core/map/stair-edits.ts
var lb = (e) => !!e && typeof e == "object" && !Array.isArray(e), ub = (e) => Array.isArray(e) ? e.filter(lb) : [], db = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string" && !!e) : [], fb = (e) => Array.isArray(e.behaviors) ? e.behaviors : [], pb = (e, t) => lb(e) && e.type === t && e.disabled !== !0, mb = (e) => lb(e.system) ? e.system : {}, hb = (e) => [...db(mb(e).destinations), ...db([mb(e).destination])], gb = (e) => lb(e?.flags) && lb(e.flags["trpg-assistant"]) && e.flags["trpg-assistant"].stair === !0, _b = (e) => !!e && (gb(e) || fb(e).some((e) => lb(e) && (e.type === "changeLevel" || e.type === "teleportToken"))), vb = (e) => `Scene.${e.scene}.Region.${e.region}`;
function yb(e, t, n, r) {
	return {
		_id: e.region,
		name: n,
		color: "#8a6a3a",
		...r ? { levels: [r] } : {},
		shapes: [{
			type: "polygon",
			hole: !1,
			points: t.flatMap((e) => [Math.round(e.x), Math.round(e.y)])
		}],
		behaviors: [],
		flags: { [Wt]: { stair: !0 } }
	};
}
var bb = (e) => `楼梯 ${Math.max(0, ...e.map((e) => Number(/^楼梯 (\d+)$/.exec(String(e.name ?? ""))?.[1] ?? 0))) + 1}`;
function xb(e) {
	let t = (e) => {
		let t = lb(e.elevation) ? e.elevation : {};
		return typeof t.bottom == "number" ? t.bottom : Number(e.sort) || 0;
	};
	return ub(e).map((e, t) => ({
		l: e,
		i: t
	})).sort((e, n) => t(e.l) - t(n.l) || e.i - n.i).map(({ l: e }) => ({
		id: String(e._id),
		name: String(e.name ?? "另一层")
	}));
}
function Sb(e, t) {
	let n = xb(e), r = n.findIndex((e) => e.id === t);
	return r < 0 ? null : n[r + 1]?.id ?? n[r - 1]?.id ?? null;
}
function Cb(e, t, n) {
	if (!fb(e).some((e) => pb(e, "changeLevel"))) return [];
	let r = db(e.levels);
	return (r.length ? r : n).filter((e) => e !== t && n.includes(e));
}
function wb(e, t, n, r) {
	let i = fb(e).filter((e) => !pb(e, "changeLevel")), a = fb(e).some((e) => pb(e, "changeLevel")), o = n.length ? a ? fb(e) : [...fb(e), {
		_id: r,
		type: "changeLevel",
		disabled: !1,
		system: { movementActions: [] }
	}] : i;
	return {
		...e,
		levels: [t, ...n.filter((e) => e !== t)],
		behaviors: o
	};
}
function Tb(e, t) {
	let n = fb(e).filter((e) => pb(e, "teleportToken")).flatMap(hb).flatMap((e) => N(e, t) ?? []);
	return n.filter((e, t) => n.findIndex((t) => e.scene === t.scene && e.region === t.region) === t);
}
function Eb(e, t, n) {
	let r = fb(e), i = r.findIndex((e) => pb(e, "teleportToken"));
	return i < 0 ? {
		...e,
		behaviors: [...r, {
			_id: n,
			type: "teleportToken",
			disabled: !1,
			system: { destinations: [vb(t)] }
		}]
	} : {
		...e,
		behaviors: r.map((e, n) => n === i ? {
			...e,
			system: {
				...mb(e),
				destinations: [...db(mb(e).destinations), vb(t)]
			}
		} : e)
	};
}
function Db(e, t, n) {
	let r = (e) => {
		let r = typeof e == "string" ? N(e, t) : null;
		return !!r && r.scene === n.scene && r.region === n.region;
	}, i = !1, a = fb(e).flatMap((e) => {
		if (!lb(e) || e.type !== "teleportToken" || !hb(e).some(r)) return [e];
		i = !0;
		let { destination: t, destinations: n, ...a } = mb(e), o = db(n).filter((e) => !r(e)), s = {
			...e,
			system: {
				...a,
				...Array.isArray(n) ? { destinations: o } : {},
				...typeof t == "string" && !r(t) ? { destination: t } : {}
			}
		};
		return hb(s).length ? [s] : [];
	});
	return i ? {
		...e,
		behaviors: a
	} : e;
}
var Ob = (e) => fb(e).some((t) => pb(t, "changeLevel") && db(e.levels).length !== 1 || pb(t, "teleportToken") && hb(t).length > 0), kb = (e, t) => ub(ub(e).find((e) => e._id === t.scene)?.regions).find((e) => e._id === t.region) ?? null;
function Ab(e, t, n) {
	return [[t, n], [n, t]].flatMap(([t, n]) => {
		let r = kb(e, t), i = r && Db(r, t.scene, n);
		return r && i !== r ? [{
			scene: t.scene,
			id: t.region,
			doc: i
		}] : [];
	});
}
function jb(e, t) {
	let n = [{
		scene: t.scene,
		id: t.region,
		doc: null
	}];
	for (let r of ub(e)) for (let e of ub(r.regions)) {
		if (r._id === t.scene && e._id === t.region) continue;
		let i = Db(e, String(r._id), t);
		i !== e && n.push({
			scene: String(r._id),
			id: e._id,
			doc: gb(e) && !Ob(i) ? null : i
		});
	}
	return n;
}
// src/core/map/light-edits.ts
var Mb = (e) => !!e && typeof e == "object" && !Array.isArray(e), Nb = (e) => Mb(e) ? e : {}, Pb = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t;
function Fb(e, t) {
	let n = typeof t == "string" ? t.trim().toLowerCase() : "";
	return /^(m|meters?|metres?|米)$/.test(n) ? Math.round(e * .3 * 100) / 100 : e;
}
var Ib = [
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
function Lb(e) {
	let t = Nb(Nb(e.flags)[Wt]).animation, n = Nb(Nb(e.config).animation).type;
	return t === "smoulder" && n === "flame" ? "smoulder" : Ib.find((e) => e.official === n && e.id !== "smoulder")?.id ?? "none";
}
function Rb(e, t) {
	let n = Nb(e.config), r = Nb(e.flags), { animation: i, ...a } = Nb(r[Wt]), o = Ib.find((e) => e.id === t).official;
	return {
		...e,
		config: {
			...n,
			animation: {
				...Nb(n.animation),
				type: o
			}
		},
		flags: {
			...r,
			[Wt]: t === "smoulder" ? {
				...a,
				animation: t
			} : a
		}
	};
}
var zb = [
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
function Bb(e) {
	let t = Nb(Nb(e.config).darkness), n = Pb(t.min, 0);
	return Pb(t.max, 1) === 1 ? zb.find((e) => e.min === n)?.id ?? "custom" : "custom";
}
var Vb = (e) => {
	let t = e < 1 ? e - 1 : (e - 1) * 2;
	return Math.round((t + 1) / 2 * 1e3) / 1e3;
}, Hb = {
	bright: 20,
	dim: 40
}, Ub = (e) => e ? {
	bright: e.bright,
	dim: e.dim
} : Hb, Wb = (e, t) => e.bright === t.bright && e.dim === t.dim;
function Gb(e, t, n) {
	return {
		...e,
		config: {
			...Nb(e.config),
			bright: Fb(t.bright, n),
			dim: Fb(t.dim, n)
		}
	};
}
var Kb = (e, t) => Fb(100, t) === 100 ? e : Math.round(e / .3 * 100) / 100, qb = (e, t) => ({
	bright: Kb(Pb(Nb(e.config).bright, 0), t),
	dim: Kb(Pb(Nb(e.config).dim, 0), t)
});
function Jb(e, t) {
	let n = Nb(e.config), r = Nb(e.flags);
	return Rb({
		...e,
		config: {
			...n,
			color: t.color,
			angle: t.angle ?? 360,
			luminosity: Vb(t.intensity ?? 1),
			negative: t.darkness === !0,
			priority: t.priority ?? 0
		},
		flags: {
			...r,
			[Wt]: {
				...Nb(r[Wt]),
				preset: t.id
			}
		}
	}, Ib.find((e) => e.official === (t.animation ?? null) && e.id !== "smoulder")?.id ?? "none");
}
function Yb(e, t, n, r) {
	let i = r.find((t) => t.id === Xb(e, r, n)), a = Jb(e, t);
	return i && Wb(qb(e, n), Ub(i)) ? Gb(a, Ub(t), n) : a;
}
function Xb(e, t, n) {
	let r = Nb(Nb(e.flags)[Wt]).preset;
	if (t.some((e) => e.id === r)) return r;
	let i = (e) => {
		let t = Nb(e.config);
		return JSON.stringify([
			String(t.color ?? "").toLowerCase(),
			Pb(t.angle, 360),
			Pb(t.luminosity, .5),
			t.negative === !0,
			Pb(t.priority, 0),
			Lb(e)
		]);
	}, a = t.filter((t) => i(Jb(e, t)) === i(e)), o = qb(e, n);
	return (a.find((e) => e.bright === o.bright && e.dim === o.dim) ?? a[0])?.id ?? null;
}
function Zb(e, t, n, r, i = {}) {
	let a = i.range ?? Ub(n), o = {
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
			bright: Fb(a.bright, r),
			dim: Fb(a.dim, r),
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
	return n ? Jb(o, n) : o;
}
function Qb(e, t) {
	let n = Nb(e.config), r = Pb(n.dim, 0), i = r > 0 ? Pb(n.bright, 0) / r : .5, a = Math.max(0, Math.round(t * 10) / 10);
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
var $b = m("light-tool", () => {
	let e = xe(), t = f(), r = Ze(), i = rt(), o = j(() => a(r.workspace ? e.svc().rules.get(r.workspace.ruleId)?.family ?? null : null)?.lights ?? []), s = p("dnd5e-torch"), c = j(() => o.value.find((e) => e.id === s.value) ?? o.value[0] ?? null), l = j(() => t.current ? Ot(t.current)?.units ?? "" : ""), u = j(() => {
		let e = t.current ? Ot(t.current) : null;
		return e && e.distance > 0 ? e.size / e.distance : 20;
	}), d = n(null), m = j(() => {
		let e = t.current, n = t.level?._id ?? "";
		if (!e) return [];
		let r = Ct(t.asWritten(e));
		return (e.lights ?? []).filter((e) => !Array.isArray(e.levels) || !e.levels.length || e.levels.includes(n)).map((e) => ({
			...e,
			x: e.x - r.x,
			y: e.y - r.y
		}));
	}), h = j(() => t.pickedThing?.startsWith("lights:") ? t.pickedThing.slice(7) : null), g = j(() => m.value.find((e) => e._id === h.value) ?? null), _ = j(() => g.value ? Xb(g.value, o.value, l.value) : null);
	async function v(e, n = []) {
		if (t.readOnly) return !1;
		try {
			return await t.applySceneBatch("lights", {
				put: e,
				remove: n
			}, { canvas: !0 }), !0;
		} catch (e) {
			return i.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let y = (e) => g.value ? v([e(g.value)]) : Promise.resolve(!1), b = (e) => y((t) => Yb(t, e, l.value, o.value)), x = (e) => Zb(Pt(), e, c.value, l.value, {
		range: Eg.last ?? Ub(c.value),
		level: (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null,
		elevation: Number(t.level?.elevation?.bottom) || 0
	});
	function S(e) {
		let t = e ? o.value.find((t) => t.id === Xb(e, o.value, l.value)) ?? null : c.value, n = e ? qb(e, l.value) : Eg.last ?? Ub(c.value), r = t || !o.value.length ? Ub(t) : null, i = (e) => Fb(e, l.value);
		return {
			bright: i(n.bright),
			dim: i(n.dim),
			fallback: r && {
				bright: i(r.bright),
				dim: i(r.dim)
			},
			changed: !!r && !Wb(n, r)
		};
	}
	function C(e) {
		let t = S(e);
		Dg(t.fallback && !t.changed ? null : qb(e, l.value));
	}
	async function w(e, t) {
		let n = {
			...t.bright === void 0 ? {} : { bright: Kb(t.bright, l.value) },
			...t.dim === void 0 ? {} : { dim: Kb(t.dim, l.value) }
		};
		if (!e) {
			let e = {
				...Eg.last ?? Ub(c.value),
				...n
			};
			return Dg(Wb(e, Ub(c.value)) ? null : e), !0;
		}
		let r = m.value.find((t) => t._id === e);
		if (!r) return !1;
		let i = Gb(r, {
			...qb(r, l.value),
			...n
		}, l.value);
		return await v([i]) ? (C(i), !0) : !1;
	}
	async function T(e) {
		if (!e) {
			Dg(null);
			return;
		}
		let t = m.value.find((t) => t._id === e), n = t ? S(t).fallback : null;
		t && n && await v([Gb(t, {
			bright: Kb(n.bright, l.value),
			dim: Kb(n.dim, l.value)
		}, l.value)]) && Dg(null);
	}
	async function E() {
		let e = h.value;
		return !e || !await v([], [e]) ? !1 : (t.clearSelection(), !0);
	}
	let D = p(.85), O = j(() => t.current?.regions ?? []), k = j(() => {
		let e = t.pickedThing?.startsWith("regions:") ? t.pickedThing.slice(8) : null, n = e ? O.value.find((t) => t._id === e) : void 0;
		return n && ib(n) ? n : null;
	}), ee = j(() => ib(k.value));
	async function te(e, n = [], r = !1) {
		if (t.readOnly) return !1;
		try {
			return await t.applySceneBatch("regions", {
				put: e,
				remove: n
			}, { canvas: r }), !0;
		} catch (e) {
			return i.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let ne = j(() => {
		let e = t.pickedThing?.startsWith("regions:") ? t.pickedThing.slice(8) : null, n = e ? O.value.find((t) => t._id === e) : void 0;
		return n && (ib(n) || _b(n)) ? n : null;
	}), re = j(() => {
		let e = sb(ne.value);
		if (!e || !t.current) return null;
		let n = Ct(t.asWritten(t.current));
		return e.map(([e, t]) => [e - n.x, t - n.y]);
	}), A = n(null), ie = (e) => {
		if (!ne.value || !t.current) return Promise.resolve(!1);
		let n = Ct(t.asWritten(t.current));
		return te([cb(ne.value, e.map((e) => [e[0] + n.x, e[1] + n.y]))]);
	}, ae = (e) => k.value ? te([ab(k.value, e)]) : Promise.resolve(!1);
	async function oe(e) {
		let n = O.value.filter((e) => ib(e)).length + 1, r = ob({
			region: Pt(),
			behavior: Pt()
		}, e, D.value, `明暗区 ${n}`, (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null);
		return await te([r], [], !0) ? r._id : null;
	}
	async function se() {
		let e = k.value;
		return !e || !await te([], [e._id]) ? !1 : (t.clearSelection(), !0);
	}
	return {
		rangeFacts: S,
		noteRange: C,
		setRange: w,
		resetRange: T,
		zonePen: D,
		regions: O,
		shapeDoc: ne,
		zoneDoc: k,
		selectedZone: ee,
		shapeRing: re,
		shapePreview: A,
		reshape: ie,
		changeZone: ae,
		addZone: oe,
		removeZone: se,
		presets: o,
		penId: s,
		pen: c,
		units: l,
		pxPerUnit: u,
		preview: d,
		lights: m,
		selectedId: h,
		selected: g,
		presetOfSelected: _,
		change: y,
		write: v,
		usePreset: b,
		make: x,
		remove: E
	};
}), ex = {
	class: "trpg-confirm",
	"data-testid": "delete-group"
}, tx = { class: "trpg-confirm__message" }, nx = ["aria-label"], rx = ["disabled"], ix = { key: 0 }, ax = { class: "trpg-confirm__actions" }, ox = /* @__PURE__ */ me({
	__name: "DeleteGroupPage",
	props: {
		lead: {},
		keep: {},
		keepOff: {},
		all: {},
		notes: {},
		go: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = p(e.keepOff ? "all" : "keep");
		return (n, r) => (d(), V("div", ex, [
			v("p", tx, M(e.lead), 1),
			v("div", {
				class: "tv-how",
				role: "radiogroup",
				"aria-label": e.lead
			}, [v("label", { class: i({ "is-off": !!e.keepOff }) }, [Qe(v("input", {
				"onUpdate:modelValue": r[0] ||= (e) => t.value = e,
				type: "radio",
				name: "tv-how",
				value: "keep",
				disabled: !!e.keepOff,
				"data-testid": "delete-group-keep"
			}, null, 8, rx), [[et, t.value]]), v("span", null, [S(M(e.keep), 1), e.keepOff ? (d(), V("small", ix, M(e.keepOff), 1)) : ce("", !0)])], 2), v("label", null, [Qe(v("input", {
				"onUpdate:modelValue": r[1] ||= (e) => t.value = e,
				type: "radio",
				name: "tv-how",
				value: "all",
				"data-testid": "delete-group-all"
			}, null, 512), [[et, t.value]]), v("span", null, M(e.all), 1)])], 8, nx),
			(d(!0), V(B, null, at(e.notes ?? [], (e) => (d(), V("p", {
				key: e,
				class: "tv-how__note"
			}, M(e), 1))), 128)),
			v("div", ax, [v("button", {
				class: "trpg-btn",
				type: "button",
				"data-autofocus": "",
				"data-testid": "delete-group-cancel",
				onClick: r[2] ||= (t) => e.onAnswer(null)
			}, "取消"), v("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "button",
				"data-testid": "delete-group-go",
				onClick: r[3] ||= (n) => e.onAnswer(t.value)
			}, M(e.go), 1)])
		]));
	}
}), sx = { class: "mn-form__lead" }, cx = ["aria-label"], lx = [
	"aria-checked",
	"disabled",
	"title",
	"data-testid",
	"onClick"
], ux = { class: "mn-pick__name" }, dx = {
	key: 1,
	class: "mn-pick__why"
}, fx = {
	key: 0,
	class: "mn-pick__none"
}, px = {
	key: 1,
	class: "trpg-field mn-form__newname"
}, mx = ["placeholder", "aria-label"], hx = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, gx = {
	key: 2,
	class: "mn-form__also"
}, _x = { key: 0 }, vx = { class: "mn-form__actions" }, yx = ["disabled"], bx = /* @__PURE__ */ me({
	__name: "MoveToPage",
	props: {
		lead: {},
		choices: {},
		go: {},
		start: {},
		also: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = e, n = p(""), r = p(t.start ?? null), i = p(""), a = p(!1), o = p(null), s = p(t.also?.on ?? !1), c = j(() => {
			let e = n.value.trim().toLowerCase();
			return e ? t.choices.filter((t) => t.naming || t.label.toLowerCase().includes(e)) : t.choices;
		}), l = j(() => !!t.also && r.value !== null && (t.also.when?.(r.value) ?? !0)), u = p(null);
		Pe(() => {
			t.start && kt(() => u.value?.querySelector("[aria-checked=\"true\"]")?.scrollIntoView({ block: "center" }));
		});
		let f = j(() => t.choices.find((e) => e.key === r.value)?.naming ?? null), m = j(() => f.value?.check(i.value) ?? null);
		je(f, (e) => {
			e && kt(() => o.value?.focus());
		});
		function g() {
			a.value = !0, r.value !== null && !m.value && t.onAnswer({
				key: r.value,
				also: l.value && s.value,
				...f.value ? { name: i.value.trim() } : {}
			});
		}
		return (p, _) => (d(), V("form", {
			class: "mn-form",
			"data-testid": "move-to",
			novalidate: "",
			onSubmit: st(g, ["prevent"])
		}, [
			v("p", sx, M(e.lead), 1),
			e.choices.length > 8 ? Qe((d(), V("input", {
				key: 0,
				"onUpdate:modelValue": _[0] ||= (e) => n.value = e,
				class: "trpg-input mn-form__filter",
				type: "text",
				placeholder: "搜名字…",
				"aria-label": "搜名字",
				"data-autofocus": "",
				"data-testid": "move-to-filter",
				autocomplete: "off"
			}, null, 512)), [[gt, n.value]]) : ce("", !0),
			v("ul", {
				ref_key: "list",
				ref: u,
				class: "mn-pick",
				role: "radiogroup",
				"aria-label": e.lead,
				"data-testid": "move-to-list"
			}, [(d(!0), V(B, null, at(c.value, (e) => (d(), V("li", { key: e.key }, [v("button", {
				type: "button",
				class: "mn-pick__row",
				role: "radio",
				"aria-checked": r.value === e.key,
				disabled: e.here || !!e.why,
				title: e.label,
				style: T(e.depth ? { paddingLeft: `${8 + Math.min(e.depth, 5) * 14}px` } : void 0),
				"data-testid": `move-to-${e.key || "top"}`,
				onClick: (t) => r.value = e.key
			}, [
				_[5] ||= v("i", {
					class: "mn-pick__dot",
					"aria-hidden": "true"
				}, null, -1),
				e.icon ? (d(), h(lt, {
					key: 0,
					name: e.icon,
					size: 16
				}, null, 8, ["name"])) : ce("", !0),
				v("span", ux, M(e.label), 1),
				e.here || e.why ? (d(), V("em", dx, M(e.here ? "现在在这里" : e.why), 1)) : ce("", !0)
			], 12, lx)]))), 128)), c.value.length ? ce("", !0) : (d(), V("li", fx, "没有找到「" + M(n.value.trim()) + "」", 1))], 8, cx),
			f.value ? (d(), V("div", px, [Qe(v("input", {
				ref_key: "field",
				ref: o,
				"onUpdate:modelValue": _[1] ||= (e) => i.value = e,
				class: "trpg-input",
				type: "text",
				maxlength: "60",
				placeholder: f.value.hint,
				"aria-label": f.value.hint,
				autocomplete: "off",
				"data-testid": "move-to-name",
				onInput: _[2] ||= (e) => a.value = !0
			}, null, 40, mx), [[gt, i.value]]), m.value && a.value ? (d(), V("span", hx, [O(lt, {
				name: "warning",
				size: 14
			}), S(M(m.value), 1)])) : ce("", !0)])) : ce("", !0),
			l.value ? (d(), V("label", gx, [Qe(v("input", {
				"onUpdate:modelValue": _[3] ||= (e) => s.value = e,
				type: "checkbox",
				"data-testid": "move-to-also"
			}, null, 512), [[ft, s.value]]), v("span", null, [S(M(t.also.label), 1), !s.value && t.also.off ? (d(), V("small", _x, M(t.also.off), 1)) : ce("", !0)])])) : ce("", !0),
			v("div", vx, [v("button", {
				class: "trpg-btn",
				type: "button",
				"data-testid": "move-to-cancel",
				onClick: _[4] ||= (t) => e.onAnswer(null)
			}, "取消"), v("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "submit",
				disabled: r.value === null || !!m.value,
				"data-testid": "move-to-go"
			}, M(e.go), 9, yx)])
		], 32));
	}
}), xx = 0, Sx = (e) => C({
	key: `move-to:${++xx}`,
	title: e.title,
	component: Rt(bx),
	props: (t) => ({
		lead: e.lead,
		choices: e.choices,
		go: e.go ?? "移到这里",
		...e.start ? { start: e.start } : {},
		...e.also ? { also: e.also } : {},
		onAnswer: t
	})
}, null), Cx = (e) => C({
	key: `delete-group:${++xx}`,
	title: e.title,
	component: Rt(ox),
	props: (t) => ({
		lead: e.lead,
		keep: e.keep,
		...e.keepOff ? { keepOff: e.keepOff } : {},
		all: e.all ?? "连里面的一起删",
		notes: e.notes ?? [],
		go: e.go,
		onAnswer: t
	})
}, null);
// src/ui/map-next/pick-place.ts
async function wx(e, t = {}) {
	let n = f(), r = `${n.current?._id}:${n.level?._id ?? ""}`, i = fe(De(n.scenes, n.campaignOrder)).flatMap(({ scene: e, depth: n }) => {
		let i = Ut(e), a = i.length > 1;
		return (a ? i : [i[0]]).map((i) => {
			let o = `${e._id}:${i?._id ?? ""}`;
			return {
				key: o,
				label: `${a ? `${e.name} · ${i.name}` : e.name}${o === r && t.same ? t.same : ""}`,
				depth: n,
				icon: "map-trifold",
				...o === r && !t.same ? { here: !0 } : {}
			};
		});
	}), a = await Sx({
		title: t.title ?? "移到…",
		lead: e,
		choices: i,
		go: "去放"
	});
	if (!a) return null;
	let o = a.key.indexOf(":");
	return {
		scene: a.key.slice(0, o),
		level: a.key.slice(o + 1)
	};
}
// src/ui/map-next/stair-tool.ts
var Tx = m("stair-tool", () => {
	let e = f(), t = rt(), n = () => e.scenes, r = j(() => e.current), i = (t) => e.pickedThing?.startsWith(`${t}:`) ? e.pickedThing.slice(t.length + 1) : null, a = j(() => {
		let e = i("regions"), t = e ? r.value?.regions?.find((t) => t._id === e) : void 0;
		return t && _b(t) ? t : null;
	}), o = j(() => {
		let e = i("drawings"), t = e ? (r.value?.drawings ?? []).find((t) => t._id === e) : void 0;
		return [
			2,
			21,
			22,
			3
		].includes(Number(t?.flags?.levels?.drawingMode));
	}), s = j(() => r.value ? Ut(r.value).map((e) => e._id) : []), c = j(() => s.value.length > 1 ? e.level?._id ?? null : null), l = j(() => c.value ? xb(Ut(r.value)).filter((e) => e.id !== c.value) : []), u = j(() => a.value && c.value ? Cb(a.value, c.value, s.value) : []), d = j(() => a.value && r.value ? Tb(a.value, r.value._id).map((e) => {
		let t = n().find((t) => t._id === e.scene), i = !!t?.regions?.some((t) => t._id === e.region);
		return {
			to: e,
			key: `${e.scene}.${e.region}`,
			found: i,
			label: i ? e.scene === r.value._id ? "去 本图另一处" : `去 ${t.name || "另一张图"}` : "那张图还没导入"
		};
	}) : []), p = j(() => u.value.length > 0 || d.value.length > 0);
	async function m(n) {
		if (e.readOnly || !n.length) return !1;
		try {
			return await e.writeRegions(n), !0;
		} catch (e) {
			return t.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let h = (t) => Ct(e.asWritten(t));
	async function g(e) {
		let t = r.value;
		if (!t) return null;
		let n = h(t), i = Pt(), a = c.value, o = yb({ region: i }, e.map((e) => ({
			x: e.x + n.x,
			y: e.y + n.y
		})), bb(t.regions ?? []), a), s = a ? Sb(Ut(t), a) : null;
		return a && s && (o = wb(o, a, [s], Pt())), await m([{
			scene: t._id,
			id: i,
			doc: o
		}]) ? i : null;
	}
	async function _(e) {
		let t = a.value, n = c.value;
		if (!t || !n) return;
		let i = u.value.includes(e) ? u.value.filter((t) => t !== e) : [...u.value, e];
		await m([{
			scene: r.value._id,
			id: t._id,
			doc: wb(t, n, i, Pt())
		}]);
	}
	async function v(e) {
		a.value && await m(Ab(n(), {
			scene: r.value._id,
			region: a.value._id
		}, e));
	}
	async function y() {
		let t = a.value;
		return !t || !await m(jb(n(), {
			scene: r.value._id,
			region: t._id
		})) ? !1 : (e.clearSelection(), !0);
	}
	function b(t, n) {
		let r = Ex();
		r.select("draw"), r.setDrawMode("select"), e.clearMulti(), e.openSceneObject("regions", n);
	}
	function x(t) {
		let r = Se(n(), t, e.level?._id ?? null);
		if (!r) return;
		e.open(t.scene), r.level && Ut(e.current).length && e.openLevel(r.level);
		let i = Ct(e.current), a = Te(r.polygons);
		b(t.scene, t.region), e.focusOn({
			x: a.x - i.x,
			y: a.y - i.y
		});
	}
	async function S() {
		let i = r.value, o = a.value;
		if (!i || !o || e.readOnly) return;
		let s = await wx("这个楼梯通到哪张图，选好再点楼梯落在哪", {
			title: "通到…",
			same: "（这张图的另一处）"
		});
		if (!s) return;
		let c = sb(o), l = c?.map((e) => e[0]) ?? [], u = c?.map((e) => e[1]) ?? [], d = Ot(i)?.size || 100, f = c ? {
			width: (Math.max(...l) - Math.min(...l)) / d,
			height: (Math.max(...u) - Math.min(...u)) / d
		} : {
			width: 1,
			height: 1
		}, p = Ex(), g = mt();
		p.exit(), e.open(s.scene), s.level && e.openLevel(s.level);
		let _ = (e, t) => {
			let n = r.value, i = Ot(n), a = i?.size || 100, o = f.width * a, s = f.height * a, c = Ct(n), l = {
				width: Math.max(1, Math.round(f.width)),
				height: Math.max(1, Math.round(f.height))
			}, u = we({
				x: 0,
				y: 0,
				...l
			}, i), d = g.placeAt(n._id, e, l, t);
			return {
				x: d.x - c.x + (u.width - o) / 2,
				y: d.y - c.y + (u.height - s) / 2,
				width: o,
				height: s
			};
		};
		ph.value = {
			label: String(o.name || "楼梯"),
			size: 1,
			ghost: _,
			run: async (a, s) => {
				let c = r.value, l = n().find((e) => e._id === i._id)?.regions?.find((e) => e._id === o._id);
				if (!c || !l) {
					t.push("error", "原来那个楼梯已经不在了，没有建");
					return;
				}
				let u = _(a, s), d = h(c), f = Pt(), p = Ut(c).length > 1 ? e.level?._id ?? null : null, g = {
					scene: i._id,
					region: o._id
				}, v = {
					scene: c._id,
					region: f
				}, y = Eb(yb({ region: f }, [
					[0, 0],
					[1, 0],
					[1, 1],
					[0, 1]
				].map(([e, t]) => ({
					x: u.x + d.x + e * u.width,
					y: u.y + d.y + t * u.height
				})), bb(c.regions ?? []), p), g, Pt());
				await m([{
					scene: i._id,
					id: o._id,
					doc: Eb(l, v, Pt())
				}, {
					scene: c._id,
					id: f,
					doc: y
				}]) && b(c._id, f);
			}
		};
	}
	return {
		doc: a,
		oldOne: o,
		floors: l,
		ticked: u,
		links: d,
		linked: p,
		add: g,
		toggleFloor: _,
		unlink: v,
		remove: y,
		open: x,
		connect: S
	};
}), Ex = m("map-tools", () => {
	let e = f(), t = Ar(), i = ne(), a = rt(), o = be({
		mode: "none",
		phase: "loading",
		viewportReady: !1,
		hasVector: !1,
		canvasW: 0,
		narrow: !1
	}), s = n(null), c = j(() => e.current?.width ?? 0), l = j(() => {
		let t = e.base.kind;
		return o.mode === "base" && o.phase === "ready" && (t === "image" || t === "canvas") && !!e.current?.width && !!e.current.height;
	});
	function u(n) {
		let r = (e) => ({
			ok: !1,
			reason: e
		});
		if (t.onMap) return r("正在挑东西，先收尾或取消");
		if (o.mode === "blank" && n === "draw") return e.readOnly ? r(Yg) : e.current?.width && e.current.height ? {
			ok: !0,
			reason: ""
		} : r(qg);
		if (o.mode !== "base") return r(qg);
		let i = !!(e.current?.width && e.current.height);
		return o.phase === "unsupported" && !o.hasVector && !(n === "draw" && i) ? r(Jg) : n === "measure" ? o.viewportReady ? {
			ok: !0,
			reason: ""
		} : r(qg) : e.readOnly ? r(n === "draw" ? Yg : Xg) : n === "draw" ? i ? {
			ok: !0,
			reason: ""
		} : r(Zg) : l.value ? {
			ok: !0,
			reason: ""
		} : r(Qg);
	}
	let d = j(() => Qh(mg)), m = j(() => $h(mg, mg.activeToolSetId)), h = j(() => m.value.tools.map(Uh)), g = (e) => {
		d.value.some((t) => t.id === e) && hg({
			...mg,
			activeToolSetId: e
		});
	}, v = p(null), y = p(!1), b = p(0), x = be({
		measure: !0,
		draw: !1,
		grid: !1
	}), S = j(() => !!v.value && !x[v.value]), C = () => {
		v.value && (x[v.value] = !x[v.value]);
	}, w = p([]), T = p([]), E = p(!1), O = p(null), k = p(void 0), ee = p("center"), te = j(() => e.gridOn), re = j(() => !!te.value), A = j(() => re.value ? ee.value : "free");
	function ie(e) {
		e !== "free" && !re.value ? a.push("info", $g) : ee.value = e;
	}
	function ae(e) {
		let t = te.value;
		return A.value === "free" || !t ? e : ve(t, e, A.value);
	}
	let oe = j(() => !E.value && O.value && w.value.length ? [...w.value, O.value] : w.value);
	function se(t) {
		let n = Be(e.sceneObjects.paint.filter((e) => e.collection === "tokens"), t.x, t.y, 0)[0], r = n && e.current ? mt().spot(e.current._id, n.id)?.token : null;
		return r ? Number(r.elevation ?? 0) : he(e.current, e.level?._id);
	}
	let ce = j(() => Ey(oe.value, te.value, c.value, k.value, oe.value.length > 1 ? {
		from: se(oe.value[0]),
		to: se(oe.value.at(-1))
	} : null)), le = j(() => v.value === "measure" && w.value.length > 0 && !E.value), ue = j(() => Math.max(0, w.value.length - 1)), de = 0;
	je([oe, te], async () => {
		let t = ++de, n = te.value, r = e.measureRule;
		if (!n || !r || oe.value.length < 2) k.value = void 0;
		else try {
			let e = await r(n, oe.value);
			t === de && (k.value = e);
		} catch {
			t === de && (k.value = void 0);
		}
	});
	function fe() {
		w.value = [], T.value = [], E.value = !1, O.value = null, k.value = void 0;
	}
	let pe = (e) => {
		O.value = ae(e);
	};
	function me(e) {
		let t = ae(e);
		T.value = [], E.value ? (w.value = [t], E.value = !1) : w.value = [...w.value, t];
	}
	function _e(e) {
		T.value = [], E.value = !1, w.value = [ae(e)];
	}
	function ye(e) {
		if (!w.value.length) return;
		let t = ae(e);
		w.value = [w.value[0], t], T.value = [], E.value = !0, O.value = null;
	}
	function xe() {
		let e = w.value[w.value.length - 1];
		e && (T.value = [...T.value, e], w.value = w.value.slice(0, -1), E.value = !1, O.value = null);
	}
	function M() {
		let e = T.value[T.value.length - 1];
		e && (T.value = T.value.slice(0, -1), w.value = [...w.value, e]);
	}
	let Se = () => {
		w.value.length >= 2 && (E.value = !0, T.value = [], O.value = null);
	}, we = j(() => w.value.length > 0), N = j(() => T.value.length > 0), P = p("area"), F = p("area"), Te = p(null), I = n(null), Ee = be({
		point: "common",
		line: "common",
		area: "common"
	}), L = be({
		point: {},
		line: {},
		area: {}
	}), De = (e) => G_(e, Ee[e], V(e)), Oe = (e) => {
		let t = De(e);
		return t.find((t) => t.name === L[e][Ee[e]]) ?? t[0] ?? null;
	}, ke = be({
		point: j(() => Oe("point")?.name ?? ""),
		line: j(() => Oe("line")?.name ?? ""),
		area: j(() => Oe("area")?.name ?? "")
	}), Ae = be({
		point: Q_("point"),
		line: Q_("line"),
		area: Q_("area")
	}), Me = j(() => Ae.point.icon ? "icon" : "dot"), Ne = null, Pe = "trpg-map-pen-icons", Fe = p((() => {
		try {
			let e = JSON.parse(localStorage.getItem(Pe) ?? "[]");
			return Array.isArray(e) ? e.map(D).filter((e) => !!e).slice(0, 5) : [];
		} catch {
			return [];
		}
	})());
	function Ie(e) {
		if (!e) Ae.point.icon && (Ne = Ae.point.icon), delete Ae.point.icon;
		else {
			Ae.point.icon = e, Ne = e, Fe.value = [e, ...Fe.value.filter((t) => t.src !== e.src)].slice(0, 5);
			try {
				localStorage.setItem(Pe, JSON.stringify(Fe.value));
			} catch {}
		}
	}
	function Le() {
		return Ne ? (Ae.point.icon = Ne, !0) : !1;
	}
	let Re = j(() => {
		let t = ke.point, n = K_("point", t), r = e.sceneLayers.find((e) => e.origin?.type === "drawn" && e.kind === n), i = r ? D(r.style.categoryIcons?.[t]) : void 0;
		return i ? {
			name: t,
			icon: i
		} : null;
	}), ze = be({
		point: [],
		line: [],
		area: []
	}), Ve = p(!1), He = p(!0), R = ov(e, Uc), We = p("line"), Ge = j(() => v.value === "draw" && P.value === "line" ? Oe("line")?.wall ?? null : null), Ke = j(() => We.value === "free" && !av(Ge.value) && v.value === "draw" && P.value === "line"), Je = p(!1), Ye = j(() => v.value === "draw" && (!!Ge.value || P.value === "select" && Je.value)), Xe = 1, z = p([]), B = p([]), Qe = p(!1), $e = p(null), et = j(() => He.value && re.value), tt = j(() => v.value === "draw" && P.value !== "select" && P.value !== "tile" && P.value !== "light" && F.value !== "point" ? z.value.length : 0), nt = j(() => e.allLayers.filter((e) => e.origin?.type === "drawn").flatMap((e) => e.features.map((t) => ({
		kind: J_(t.geometry),
		category: Ue(e, t),
		difficult: t.properties[Ks] === !0
	})))), V = (e) => {
		let t = Y_(e, nt.value);
		return [...t, ...ze[e].filter((n) => !t.includes(n) && !z_[e].some((e) => e.name === n))];
	}, it = (e) => [...z_[e].map((e) => e.name), ...V(e)];
	function at(e) {
		e && !re.value ? a.push("info", $g) : He.value = e;
	}
	let ot = () => at(!et.value), st = (e) => re.value && He.value !== e;
	function ct(e) {
		P.value !== e && (Tt(() => ct(e)) || (tt.value > 0 && Ln(e_), Je.value = e === "select" && !!Ge.value, R.clear(), z.value = [], B.value = [], U.value = null, Ve.value = !1, P.value = e, e !== "select" && e !== "tile" && e !== "light" && (F.value = e)));
	}
	function lt(e, t) {
		let n = [Ee[e], ...W_(e)].find((n) => G_(e, n, V(e)).some((e) => e.name === t));
		!n || n === Ee[e] && Oe(e)?.name === t || e === F.value && Tt(() => lt(e, t)) || dt(e, () => {
			Ee[e] = n, L[e][n] = t;
		});
	}
	function ut(e, t) {
		Ee[e] !== t && (e === F.value && Tt(() => ut(e, t)) || dt(e, () => {
			Ee[e] = t, Ve.value = !1;
		}));
	}
	function dt(e, t) {
		let n = Oe(e)?.wall;
		t();
		let r = Oe(e)?.wall;
		e === F.value && n !== r && ((n || r) && z.value.length && (Ln(e_), z.value = [], B.value = []), R.clear());
	}
	let ft = (e, t) => {
		Object.assign(Ae[e], t);
	}, pt = () => {
		Ve.value = !0;
	}, ht = () => {
		Ve.value = !1;
	};
	function gt(e, t) {
		let n = q_(t);
		return n ? (it(e).includes(n) || (ze[e] = [...ze[e], n]), Ve.value = !1, n) : null;
	}
	function _t(e) {
		let t = gt(F.value, e);
		if (!t) return;
		let n = F.value, r = z_[n].some((e) => e.name === t) ? "common" : "custom";
		Ee[n] = r, L[n][r] = t;
	}
	function vt(t) {
		let n = e.current, r = e.level;
		if (!n) return [];
		let i = r && e.levels.length > 1 ? r._id : void 0, a = e.allLayers.find((e) => e.scene === n._id && e.level === i && e.source?.key === `drawn:${t}`);
		return a ? a.features.map((e) => String(e.properties?.name ?? "")) : [];
	}
	function yt(e) {
		ct("select"), $e.value = null, O.value = null, Qe.value = !1, bn(e);
	}
	function bt(e, t) {
		let n = rv(te.value, e, et.value, t);
		return Qe.value = n.snapped, n.pt;
	}
	function xt(e, t, n) {
		Xe = n;
		let r = Ge.value;
		if (!r) return bt(e, t);
		let i = R.snap(e, r, {
			alt: t,
			zoom: n,
			grid: et.value,
			chain: z.value
		});
		return Qe.value = !t && i !== e, i;
	}
	let St = !1, Ct = null, wt = () => !!R.origin.value && !av(R.origin.value.preset) && z.value.length >= 2;
	function Tt(e) {
		return wt() ? (qt().then((t) => {
			t && e();
		}), !0) : !1;
	}
	let Et = n(null), Dt = n(null), Ot = j(() => v.value === "draw" && P.value === "line" && av(Ge.value) ? Ge.value : null), kt = j(() => Ke.value || !!Ot.value), At = () => R.origin.value ?? (e.current ? {
		scene: e.current._id,
		level: e.level?._id ?? null
	} : null), jt = (e, t) => ({
		at: e,
		tolerance: 12 / Xe,
		grid: et.value && !t
	}), Pt = j(() => {
		let e = Ot.value, t = At(), n = Dt.value, r = Et.value, i = z.value[0];
		if (!e || !t) return null;
		let a;
		if (n) a = {
			from: xt(n.from, n.alt, Xe),
			to: xt(n.to, n.alt, Xe)
		};
		else if (!r) return null;
		else if (i) a = {
			from: i,
			to: xt(r.p, r.alt, Xe)
		};
		else if (r.alt) return null;
		else a = { at: r.p };
		let o = Uc().previewDoorway(a, e, jt(t, !!(n?.alt ?? r?.alt)));
		return o ? "error" in o ? {
			...o.ghost,
			taken: [],
			why: Ms[o.error]
		} : {
			...o.door,
			taken: o.path ?? [],
			why: ""
		} : null;
	});
	async function Ft(e, t) {
		let n = R.origin.value;
		if (n && !St && av(n.preset)) {
			St = !0;
			try {
				let r = await Uc().addDoorway(e, n.preset, {
					...jt(n, t),
					locked: R.options.locked
				});
				if (!r) return;
				if ("error" in r) {
					r.error !== "failed" && (R.note.value = Ms[r.error]);
					return;
				}
				z.value = [], B.value = [], R.clear(), Yt(r.id);
			} finally {
				St = !1;
			}
		}
	}
	function It(e, t, n) {
		R.note.value = "";
		let r = z.value[0];
		if (r) {
			let n = xt(e, t, Xe);
			Math.hypot(n.x - r.x, n.y - r.y) >= 2 && Ft({
				from: r,
				to: n
			}, t);
			return;
		}
		R.begin(n);
		let i = At();
		!t && i && Uc().previewDoorway({ at: e }, n, jt(i, t)) ? Ft({ at: e }, t) : (B.value = [], z.value = [xt(e, t, Xe)]);
	}
	function Lt(e, t, n) {
		let r = Ot.value;
		Dt.value = null, r && !St && (R.note.value = "", R.begin(r), z.value = [], Ft({
			from: xt(e, n, Xe),
			to: xt(t, n, Xe)
		}, n));
	}
	let zt = "wall";
	je(Ge, (e) => {
		e && P.value === "line" && (zt = e);
	});
	function Vt() {
		if (v.value !== "draw" && Hn("draw"), v.value !== "draw") return;
		ct("line"), ut("line", "tactic");
		let e = De("line").find((e) => e.wall === zt);
		e && lt("line", e.name);
	}
	let Ht = (e) => {
		a.push("info", Ms[e]);
	}, Ut = j(() => Ge.value ? wt() : tv(F.value, tt.value)), Wt = n(null), Gt;
	function Kt(e) {
		Wt.value = [...e], clearTimeout(Gt), Gt = setTimeout(() => {
			Wt.value = null;
		}, 700);
	}
	function qt() {
		return Ct ??= Jt().finally(() => {
			Ct = null;
		});
	}
	async function Jt() {
		let e = R.origin.value;
		if (!e || St) return !1;
		let t = [...z.value];
		if (t.length < 2 || e.owner !== (Ze().owner?.ownerKey ?? "")) return z.value = [], B.value = [], R.clear(), t.length < 2;
		St = !0;
		try {
			let n = e.preset === "oneway" ? R.options.side : void 0;
			return await Uc().drawWalls(t, e.preset, {
				at: e,
				...n ? { side: n } : {},
				...R.options.height ? { height: R.options.height } : {}
			}) ? (z.value = [], B.value = [], R.clear(), R.options.continuous[Ee[F.value]] && Kt(t), !0) : !1;
		} finally {
			St = !1;
		}
	}
	function Yt(t = "") {
		O.value = null, Qe.value = !1, !R.options.continuous[Ee[F.value]] && (ct("select"), t && e.openSceneObject("walls", t));
	}
	function Xt(e, t, n) {
		if (Ke.value || St) return;
		if (av(n)) {
			Xe = t.zoom, It(e, t.alt, n);
			return;
		}
		let r = xt(e, t.alt, t.zoom), i = z.value.at(-1);
		R.note.value = "", i ? Math.hypot(r.x - i.x, r.y - i.y) < 2 || (B.value = [], z.value.length >= 3 && t.toFirst !== null && iv(t.toFirst, t.touch) ? (z.value = [...z.value, z.value[0]], qt().then((e) => {
			e && Yt();
		})) : z.value = [...z.value, r]) : (R.begin(n), B.value = [], z.value = [r]);
	}
	function Zt(e, t) {
		let n = Ge.value, r = ps(e, 5 / t);
		r.length < 2 || St || (n && R.begin(n), B.value = [], z.value = r, tn());
	}
	function Qt(e, t) {
		if (P.value === "select" || P.value === "tile" || P.value === "light") return;
		let n = Ge.value;
		if (n) {
			Xt(e, {
				...t,
				zoom: t.zoom ?? Xe
			}, n);
			return;
		}
		if (Ke.value) return;
		if (o.mode === "base" && !l.value) {
			a.push("info", `${Zg}；现在只能画战术类型的墙`);
			return;
		}
		if (!Oe(F.value)) {
			a.push("info", "先新建一个类型，再画");
			return;
		}
		let r = bt(e, t.alt);
		F.value === "point" ? nn(en("point", [r]), [r]) : F.value === "area" && z.value.length >= 3 && t.toFirst !== null && iv(t.toFirst, t.touch) ? tn() : (B.value = [], z.value = [...z.value, r]);
	}
	let $t = (e) => {
		let t = JSON.parse(JSON.stringify(Ae[e]));
		return t.icon || delete t.icon, t;
	};
	function en(t, n) {
		let r = Oe(t);
		if (!r) return a.push("info", "先新建一个类型，再画"), null;
		let i = r.name, o = r.layer;
		if (r.darkness) return $b().addZone(n).then((t) => {
			t && (ct("select"), e.clearMulti(), e.openSceneObject("regions", t));
		}), null;
		try {
			let a = e.drawFeature(o, nv(t, n), {
				name: ev($_(i), vt(o)),
				category: i,
				[Bt]: $t(t),
				...r.difficult ? { [Ks]: !0 } : {}
			});
			return e.select(o, a), a;
		} catch (e) {
			return a.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), null;
		}
	}
	function tn() {
		let e = F.value;
		if (Ge.value) {
			wt() && qt().then((e) => {
				e && Yt();
			});
			return;
		}
		if (e === "point" || P.value === "select" || P.value === "tile" || P.value === "light" || !tv(e, z.value.length)) return;
		let t = [...z.value], n = en(e, t);
		z.value = [], B.value = [], nn(n, e === "area" ? [...t, t[0]] : t);
	}
	function nn(t, n) {
		t && (O.value = null, Qe.value = !1, $e.value = null, R.options.continuous[Ee[F.value]] ? (e.clearSelection(), Kt(n)) : (ct("select"), bn(t), matchMedia("(pointer: coarse)").matches || (Te.value = t)));
	}
	let rn = () => {
		B.value = [...B.value, ...[...z.value].reverse()], z.value = [], R.note.value = "";
	};
	function H() {
		let e = z.value[z.value.length - 1];
		e && (B.value = [...B.value, e], z.value = z.value.slice(0, -1));
	}
	function an() {
		let e = B.value[B.value.length - 1];
		e && (B.value = B.value.slice(0, -1), z.value = [...z.value, e]);
	}
	function on() {
		let t = e.selected;
		t && t.kind !== "party" && t.id.includes("/") && !e.featureAt(t.id) && e.clearSelection();
	}
	function sn(e) {
		let t = (e) => e.slice(0, Math.max(0, e.indexOf("/"))), n = U.value;
		e.key && n && t(e.key) !== t(n) && e.key.slice(t(e.key).length) === n.slice(t(n).length) && (U.value = e.key);
		for (let t of e.notes) a.push("info", t);
	}
	let cn = (e) => {
		if (U.value && e.length) {
			let t = U.value;
			for (let [n, r] of e) t = t.split(n).join(r);
			U.value = t;
		}
	};
	async function ln() {
		try {
			cn((await e.undoDraw()).rekeyed);
		} catch (e) {
			a.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function un() {
		try {
			cn((await e.redoDraw()).rekeyed);
		} catch (e) {
			a.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function dn() {
		z.value.length ? H() : (B.value = [], await ln(), on());
	}
	async function fn() {
		B.value.length ? an() : z.value.length || (await un(), on());
	}
	let pn = j(() => z.value.length > 0 || e.drawHistory.past.length > 0), mn = j(() => B.value.length > 0 || z.value.length === 0 && e.drawHistory.future.length > 0), U = p(null), hn = p(null), gn = p(!1), _n = p(!1);
	je(U, () => {
		hn.value = null;
	});
	let vn = j(() => {
		let t = U.value, n = t ? e.featureAt(t) : null;
		return !t || !n ? null : {
			key: t,
			kind: J_(n.feature.geometry),
			name: qe(n.layer, n.feature) || "未命名",
			layerName: n.layer.name,
			moved: e.featureMoved(t),
			hasNote: Ce(n.feature.properties.note).length > 0,
			style: r(n.feature.properties._style) ?? {},
			follow: _(n.layer, n.feature, C_(e.sceneLayers).get(n.layer.id) ?? b_[0])
		};
	});
	je(vn, (e) => {
		U.value && !e && (U.value = null);
	});
	let yn = (t) => {
		v.value === "draw" && P.value === "select" && (U.value = null, e.select("tile", t));
	}, bn = (t) => {
		if (v.value !== "draw" || P.value !== "select") return;
		U.value = t;
		let n = t ? e.featureAt(t) : null;
		t && n ? e.select(Mt(n.layer), t) : e.clearSelection();
	};
	je(() => e.selected?.id ?? null, (t) => {
		if (v.value !== "draw" || P.value !== "select") return;
		let n = t ? e.paneOf(e.selected) : null, r = n?.kind === "feature" ? n.id : null;
		U.value !== r && (U.value = r);
	});
	let xn = j(() => P.value === "select" ? vn.value?.kind ?? null : F.value);
	function W(t, n) {
		try {
			sn(e.editFeatureProps(t, { [Bt]: n }));
		} catch (e) {
			a.push("error", `没能改外观：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Sn(t) {
		let n = e.featureAt(t), r = e.base;
		if (!n || !r || !n.feature.geometry) return null;
		let i = Nt(r, n.layer);
		return i ? {
			geometry: n.feature.geometry,
			toPx: i,
			fromPx: ge(r, n.layer)
		} : null;
	}
	function Cn(t, n) {
		try {
			sn(e.reshapeFeature(t, n));
		} catch (e) {
			a.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function wn() {
		let t = U.value;
		if (t && vn.value?.moved) try {
			sn(e.restoreFeatureAt(t));
		} catch (e) {
			a.push("error", `没能恢复：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	let Tn = 0, En = () => {
		Tn &&= (a.dismiss(Tn), 0);
	};
	function Dn(t) {
		let n = e.featureAt(t);
		if (!n || e.readOnly) return;
		let r = qe(n.layer, n.feature) || "未命名", i = Ce(n.feature.properties.note).length > 0, o = e.heldOf({
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}), s = o.map((e) => e.note).filter((t) => e.visibleById.has(t)), c = (n) => {
			let o = e.undoMark();
			try {
				e.deleteFeatureAt(t, { withNotes: n });
			} catch (e) {
				a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			U.value === t && (U.value = null), En(), e.undoToast(n_(r, i && !n), o, s.length && !n ? { actions: [{
				label: "看笔记",
				run: () => e.spotNotes(s)
			}] } : {});
		};
		!o.length && !i ? c(!1) : Vh([{
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}], `删除「${r}」？`, c).catch((e) => a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	async function On() {
		let t = e.multi.length;
		if (e.readOnly || t < 2) return;
		if (e.multi.some((e) => e.kind === "wall")) {
			e.multi.every((e) => e.kind === "wall") && await eb().remove();
			return;
		}
		let n = e.current?._id ?? "";
		await Vh(e.multi.map((e) => e.kind === "tile" ? {
			kind: "embedded",
			scene: n,
			field: "tiles",
			id: e.id
		} : {
			kind: "feature",
			layer: e.id.slice(0, e.id.indexOf("/")),
			feature: e.id.slice(e.id.indexOf("/") + 1)
		}), `删除 ${t} 个？`, async (n) => {
			let r = e.undoMark();
			try {
				await e.batchDelete({ withNotes: n });
			} catch (e) {
				a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`);
				return;
			}
			En(), e.undoToast(`已删除 ${t} 个`, r);
		}).catch((e) => a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	function kn(t) {
		if (!e.featureAt(t) || e.readOnly || (v.value !== "draw" && Hn("draw"), v.value !== "draw")) return;
		ct("select"), bn(t);
		let n = e.featurePoint(t);
		n && e.focusOn(n);
	}
	function An(t) {
		e.readOnly || (v.value !== "draw" && Hn("draw"), v.value === "draw" && (ct("select"), Je.value = !0, eb().select(t)));
	}
	function jn(t) {
		e.readOnly || (v.value !== "draw" && Hn("draw"), v.value === "draw" && (ct("select"), e.clearMulti(), e.openSceneObject("lights", t)));
	}
	function Mn(t) {
		e.readOnly || (v.value !== "draw" && Hn("draw"), v.value === "draw" && (ct("select"), yn(t)));
	}
	function Nn(t) {
		if (!e.readOnly) try {
			let n = e.undoMark(), r = e.duplicate(t.map((e) => ({
				kind: "feature",
				id: e
			})));
			for (let e of r.notes) a.push("info", e);
			let i = r.keys[0] ? e.featureAt(r.keys[0]) : null;
			r.keys.length === 1 && i ? v.value === "draw" && P.value === "select" ? bn(r.keys[0]) : e.select(Mt(i.layer), r.keys[0]) : e.setMulti(r.keys.map((e) => ({
				kind: "feature",
				id: e
			}))), e.undoToast(r.keys.length === 1 ? "已复制" : `已复制 ${r.keys.length} 个`, n);
		} catch (e) {
			a.push("error", `没能复制：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Pn() {
		U.value && Dn(U.value);
	}
	function Fn() {
		let e = U.value, t = hn.value, n = e ? Sn(e) : null;
		if (!e || t === null || !n || !n.fromPx) return;
		let r = $r(n.geometry, t === "" ? [] : t.split(",").map(Number));
		"refused" in r ? a.push("info", r.refused) : (hn.value = null, Cn(e, r.geometry));
	}
	let G = Cy({
		active: () => v.value === "grid",
		narrow: () => o.narrow,
		focus: (e, t, n) => {
			let r = s.value;
			r && !r.enlarge(t, 40, 48, e, n) && r.reveal(e, n);
		},
		fold: (e) => {
			x.grid = e;
		},
		exit: () => Bn()
	}), In = j(() => tt.value > 0 ? "stroke" : v.value === "grid" && G.touched.value ? "grid" : null), Ln = (e) => {
		a.push("info", e, { ms: 2e3 });
	};
	function Rn() {
		if (Tt(Rn)) return;
		let e = In.value;
		Bn(), e === "stroke" ? Ln(e_) : e === "grid" && Ln(t_);
	}
	function zn() {
		fe(), R.clear(), Je.value = !1, z.value = [], B.value = [], U.value = null, Ve.value = !1, ze.point = [], ze.line = [], ze.area = [], Qe.value = !1, $e.value = null, y.value = !1, v.value === "grid" && G.leave();
	}
	function Bn() {
		v.value && (zn(), En(), v.value = null, e.local && (e.local.ui.tool = null), e.toolGate = null);
	}
	function Vn(t) {
		u(t).ok && e.local && (e.local.ui.picking && e.stopPicking(), zn(), v.value = t, e.local.ui.tool = t, e.toolGate = Wn, t === "grid" && G.enter());
	}
	function Hn(e) {
		if (v.value === e || !u(e).ok || Tt(() => Hn(e))) return;
		let t = In.value;
		v.value &&= (zn(), En(), null), Vn(e), t === "stroke" ? Ln(e_) : t === "grid" && Ln(t_);
	}
	function Un() {
		if (Tt(Un)) return;
		let e = In.value;
		Bn(), e === "stroke" && Ln(e_);
	}
	function Wn(e, t) {
		let n = v.value;
		return n ? Tt(e) ? !1 : t === "level" ? n === "grid" ? (G.stopAuto(), !0) : n === "measure" ? (fe(), !0) : (U.value = null, tt.value > 0 && (z.value = [], B.value = [], Ln(e_)), !0) : (Rn(), !0) : !0;
	}
	je(() => e.current?._id, () => {
		v.value && Rn();
	}), je(() => v.value && o.phase !== "loading" ? u(v.value) : null, (e) => {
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
		e.code === "Space" && (y.value = !1);
	}
	function qn(t, n, r) {
		if (n === "Escape") return e.local?.ui.picking ? (e.stopPicking(), !0) : jy() ? !0 : e.selected ? (e.clearSelection(), !0) : !1;
		if (n === "Delete" && !r) {
			let t = e.selected;
			return !t || t.kind === "party" || !t.id.includes("/") || !e.featureAt(t.id) || e.readOnly ? !1 : (Dn(t.id), !0);
		}
		return r && n.toLowerCase() === "z" ? t.shiftKey ? e.drawHistory.future.length ? (un().then(on), !0) : !1 : e.drawHistory.past.length ? (e.undoDraw().then(on), !0) : !1 : r && n.toLowerCase() === "y" && e.drawHistory.future.length ? (un().then(on), !0) : !1;
	}
	function Jn(n) {
		if (n.defaultPrevented || i.isOpen || Gn(n)) return !1;
		let r = n.key;
		if (t.onMap) return r !== "Escape" || n.isComposing || n.keyCode === 229 ? !1 : (e.overlapCard ? e.closeOverlap() : t.cancel(), !0);
		let a = n.ctrlKey || n.metaKey;
		if (e.multi.length >= 2 && !a && !n.altKey && (r === "Escape" || r === "Delete" || r === "Backspace")) return r === "Escape" ? (e.clearMulti(), !0) : !e.readOnly && (On(), !0);
		let o = v.value;
		if (!o && Ah(n)) return !0;
		if (!a && !n.altKey) {
			let t = r.length === 1 ? r.toLowerCase() : "", n = t ? {
				m: "measure",
				d: "draw",
				g: "grid"
			}[t] : void 0;
			if (n) return !h.value.some((e) => e.id === n) || !u(n).ok ? !1 : (o === n ? Un() : Hn(n), !0);
			if (t === "w") return !h.value.some((e) => e.id === "draw") || !u("draw").ok ? !1 : (o === "draw" && P.value === "line" && Ge.value ? Un() : Vt(), !0);
			if (t === "v" && o === "draw") return ct("select"), !0;
			if (t === "t" && o === "draw" && !e.readOnly) return ct("tile"), !0;
		}
		if (!o) return qn(n, r, a);
		if (o === "draw" && $y().onKey(n)) return !0;
		if (o === "draw" && P.value === "select" && Tx().doc && (r === "Delete" || r === "Backspace")) return Tx().remove(), !0;
		if (o === "draw" && P.value === "select" && $b().selectedZone && (r === "Delete" || r === "Backspace")) return $b().removeZone(), !0;
		if (o === "draw" && P.value === "select" && $b().selectedId && (r === "Delete" || r === "Backspace")) return $b().remove(), !0;
		if (o === "draw" && P.value === "select" && eb().ids.length) {
			let e = eb();
			if (a && !n.shiftKey && r.toLowerCase() === "d") return n.preventDefault(), e.copy(), !0;
			if (r === "Delete" || r === "Backspace") return e.remove(), !0;
			if (r === "Escape") return e.select(null), !0;
		}
		if (o === "draw" && P.value === "select" && a && !n.shiftKey && r.toLowerCase() === "d") {
			n.preventDefault();
			let t = e.multi.length >= 2 ? e.multi.filter((e) => e.kind === "feature").map((e) => e.id) : U.value ? [U.value] : [];
			return t.length && Nn(t), !0;
		}
		if (n.code === "Space" && !a) return y.value = !0, !0;
		if (r === "Escape") return Ve.value ? (Ve.value = !1, !0) : o === "draw" && (P.value === "tile" || P.value === "light") ? (ct("select"), !0) : (o === "draw" && tt.value ? rn() : o === "draw" && hn.value !== null && vn.value?.kind !== "point" ? hn.value = null : o === "measure" && w.value.length ? fe() : Bn(), !0);
		if (r === "Enter") return o === "measure" && le.value ? (Se(), !0) : o === "draw" && tt.value ? (tn(), !0) : o === "grid" && (G.canApply.value && G.apply(), !0);
		if (r === "Backspace" || r === "Delete") return o === "measure" && r === "Backspace" && le.value ? (xe(), !0) : o === "draw" && tt.value && r === "Backspace" ? (H(), !0) : o === "draw" && P.value === "select" && U.value ? (hn.value === null ? Pn() : Fn(), !0) : r === "Backspace";
		if (a && r.toLowerCase() === "z") {
			let e = n.shiftKey;
			return o === "draw" ? (e ? fn() : dn(), !0) : o === "measure" ? (e ? M() : xe(), !0) : (e ? G.redo() : G.undo(), !0);
		}
		return a && r.toLowerCase() === "y" ? o === "grid" ? (G.redo(), !0) : o === "draw" ? (fn(), !0) : o === "measure" && (M(), !0) : !(o !== "grid" || a || !G.key(r, n.code, n.shiftKey, n.altKey));
	}
	let Yn = j(() => !!e.local?.ui.picking);
	return {
		env: o,
		setEnv: (e) => {
			Object.assign(o, e);
		},
		bridge: s,
		registerBridge: (e) => {
			s.value = e ? Rt(e) : null;
		},
		availability: u,
		sets: d,
		activeSet: m,
		visibleTools: h,
		chooseSet: g,
		active: v,
		spaceDown: y,
		viewTick: b,
		benchFolded: x,
		benchOpen: S,
		toggleBench: C,
		partyLocked: j(() => !!v.value),
		mPts: w,
		mDone: E,
		hover: O,
		mLive: oe,
		mText: ce,
		mSnap: ee,
		mSnapEff: A,
		mPending: le,
		mSegs: ue,
		canMeasureUndo: we,
		canMeasureRedo: N,
		setMeasureSnap: ie,
		clearMeasure: fe,
		measureHover: pe,
		measureClick: me,
		measureBegin: _e,
		measureDragEnd: ye,
		measureUndo: xe,
		measureRedo: M,
		finishMeasure: Se,
		dMode: P,
		dKind: F,
		born: Te,
		dragging: I,
		hoverPointKey: $e,
		pickExistingPoint: yt,
		benchKind: xn,
		dType: ke,
		dStyle: Ae,
		customOpen: Ve,
		drawnFound: nt,
		customTypes: V,
		typeNames: it,
		dSet: Ee,
		setTypes: De,
		setType: lt,
		setTypeSet: ut,
		wallPen: R,
		wallPreset: Ge,
		dShape: We,
		freeDraw: Ke,
		showWalls: Ye,
		penPoint: xt,
		drawFreehand: Zt,
		openingGhost: Pt,
		pointer: Et,
		doorDrag: Dt,
		dragDraw: kt,
		dragOpening: Lt,
		wallNote: Ht,
		canFinishStroke: Ut,
		flash: Wt,
		setStyle: ft,
		penLook: Me,
		penRecent: Fe,
		penFollow: Re,
		setPenIcon: Ie,
		usePenIcon: Le,
		openCustom: pt,
		closeCustom: ht,
		addDrawType: _t,
		setSelStyle: W,
		snapOn: et,
		snapAvail: re,
		snapFor: st,
		snapHit: Qe,
		dPts: z,
		strokeN: tt,
		toggleSnap: ot,
		setSnap: at,
		setDrawMode: ct,
		drawClick: Qt,
		finishStroke: tn,
		cancelStroke: rn,
		popPoint: H,
		undoStep: dn,
		redoStep: fn,
		canUndo: pn,
		canRedo: mn,
		snapped: bt,
		sel: U,
		selVertex: hn,
		boxMode: gn,
		addMode: _n,
		deleteMulti: On,
		editObject: kn,
		editWall: An,
		editLight: jn,
		editTile: Mn,
		duplicateFeatures: Nn,
		deleteVertex: Fn,
		selInfo: vn,
		selectTile: yn,
		selectFeature: bn,
		selFrame: Sn,
		commitReshape: Cn,
		restoreSelected: wn,
		deleteSelected: Pn,
		deleteFeature: Dn,
		placing: Yn,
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
		pendingKind: In,
		select: Hn,
		exit: Un,
		forceExit: Bn,
		onKey: Jn,
		onKeyUp: Kn
	};
});
export { b_ as $, Sd as $n, xa as $r, rg as $t, Dy as A, Wr as Ai, am as An, Uc as Ar, v_ as At, Av as B, Rr as Bi, Dp as Bn, Vo as Br, i_ as Bt, Iy as C, pi as Ci, fh as Cn, _l as Cr, Lg as Ct, Ay as D, bi as Di, nh as Dn, ol as Dr, Wg as Dt, jy as E, Si as Ei, dh as En, ul as Er, Ug as Et, fy as F, Kr as Fi, Jp as Fn, Es as Fr, Ng as Ft, I_ as G, Wp as Gn, Da as Gr, Ag as Gt, Hv as H, Dr as Hi, Op as Hn, zo as Hr, m_ as Ht, sy as I, Br as Ii, wp as In, _s as Ir, a_ as It, V_ as J, Rp as Jn, ya as Jr, Og as Jt, L_ as K, Up as Kn, Ea as Kr, Sg as Kt, cy as L, zr as Li, Cp as Ln, As as Lr, c_ as Lt, dy as M, Xr as Mi, Qp as Mn, Js as Mr, l_ as Mt, py as N, Zr as Ni, Zp as Nn, os as Nr, u_ as Nt, ky as O, yi as Oi, Gm as On, Jc as Or, Kg as Ot, Xv as P, Jr as Pi, Yp as Pn, js as Pr, Pg as Pt, Z_ as Q, Dd as Qn, wa as Qr, ag as Qt, bv as R, Fr as Ri, Tp as Rn, gs as Rr, s_ as Rt, Xy as S, Ei as Si, ch as Sn, Cl as Sr, Rg as St, Ny as T, wi as Ti, lh as Tn, dl as Tr, d_ as Tt, Uv as U, Ar as Ui, kp as Un, Io as Ur, h_ as Ut, xv as V, Or as Vi, jp as Vn, Fo as Vr, $g as Vt, Dv as W, Ap as Wn, Po as Wr, jg as Wt, J_ as X, $ as Xn, _a as Xr, mg as Xt, q_ as Y, xp as Yn, va as Yr, hg as Yt, W_ as Z, df as Zn, Ta as Zr, Hh as Zt, $y as _, ni as _i, mh as _n, Pl as _r, y_ as _t, Sx as a, hi as ai, sg as an, Kl as ar, w_ as at, Zy as b, ai as bi, uh as bn, Tl as br, p_ as bt, zb as c, vi as ci, Bh as cn, Rl as cr, M_ as ct, Rb as d, si as di, _h as dn, Ul as dr, Fg as dt, na as ei, og as en, xd as er, O_ as et, Qb as f, ti as fi, vh as fn, Bl as fr, Ig as ft, eb as g, oi as gi, ph as gn, Ml as gr, Bg as gt, ib as h, gi as hi, gh as hn, Ll as hr, r_ as ht, Cx as i, _i as ii, eg as in, $l as ir, C_ as it, xy as j, Gr as ji, $p as jn, Ks as jr, g_ as jt, Oy as k, qr as ki, Um as kn, Gc as kr, Gg as kt, Lb as l, li, Fh as ln, zl as lr, k_ as lt, ab as m, fi as mi, bh as mn, Il as mr, Hg as mt, Tx as n, ta as ni, ig as nn, eu as nr, A_ as nt, $b as o, ci as oi, Uh as on, ql as or, P_ as ot, _b as p, di as pi, yh as pn, Fl as pr, Vg as pt, z_ as q, Hp as qn, Ca as qr, kg as qt, wx as r, mi as ri, $h as rn, Zl as rr, F_ as rt, Ib as s, ii as si, Vh as sn, Gl as sr, T_ as st, Ex as t, ea as ti, cg as tn, tu as tr, D_ as tt, Bb as u, ri as ui, xh as un, Hl as ur, E_ as ut, Jy as v, ui as vi, hh as vn, Al as vr, __ as vt, Ky as w, Ti as wi, ih as wn, bl as wr, Mg as wt, Gy as x, Ci as xi, sh as xn, Dl as xr, f_ as xt, zy as y, xi as yi, th as yn, Ol as yr, zg as yt, vv as z, Qr as zi, Ep as zn, Bo as zr, o_ as zt };
