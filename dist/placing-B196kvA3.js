import { $a as e, $f as t, Aa as n, Ad as r, Al as i, Ba as a, Bd as o, Bi as s, Bl as c, Ca as l, Co as u, Cp as d, Cu as f, D as p, Dd as m, Di as h, Dl as g, Dp as _, Ei as v, El as y, Eo as b, Eu as x, Fp as S, Ft as C, G as w, Ga as ee, Gi as T, Gp as E, Hi as D, Hl as O, Hp as k, J as te, Ja as ne, Jl as re, K as ie, Ka as A, Kf as ae, Ki as oe, Kr as se, Ld as j, Ml as ce, Mp as M, Mt as le, Nt as ue, Oa as N, Od as P, Ol as de, Pt as fe, Qa as pe, Ql as me, R as he, Rd as ge, Rr as _e, Sa as ve, So as ye, Ss as be, Su as F, Ta as xe, Tf as I, Tu as Se, Ua as Ce, Uc as we, Ui as Te, Va as Ee, Vl as De, Vr as Oe, Wa as ke, Wp as Ae, Xa as je, Xl as Me, Ya as Ne, Yl as Pe, Zr as Fe, _d as Ie, _l as Le, _n as Re, _o as ze, _t as Be, ai as Ve, an as He, ao as Ue, ar as L, ba as We, bn as Ge, bt as Ke, cd as qe, cn as Je, co as Ye, cu as R, d as z, dd as Xe, dl as Ze, dn as Qe, dr as $e, du as et, eo as B, ff as tt, fl as nt, fn as rt, fu as it, gn as at, go as ot, gu as st, hn as ct, ho as lt, i as ut, id as dt, io as ft, ip as pt, ir as mt, jd as ht, jf as gt, jl as _t, ka as vt, kd as yt, kl as bt, kp as V, lo as xt, ls as St, mn as Ct, mo as wt, n as Tt, no as Et, nr as Dt, nu as Ot, o as kt, od as At, oo as jt, op as Mt, or as Nt, pn as Pt, po as Ft, pr as It, qi as Lt, ro as Rt, rr as zt, so as Bt, sr as Vt, su as Ht, t as Ut, to as Wt, tr as Gt, tu as Kt, u as qt, uf as Jt, uo as Yt, ur as Xt, uu as Zt, vl as Qt, vn as $t, vo as en, vu as tn, wo as nn, ws as rn, wu as an, xa as on, xl as sn, xn as cn, xo as ln, xu as un, yf as dn, yn as fn, yo as pn, zo as mn, zp as hn } from "./Checkbox-XQ8iWrdV.js";
import { f as H, r as gn } from "./data-OTiWca5F.js";
import { P as _n } from "./home-D0emz6eh.js";
import { $ as vn, At as yn, Bt as bn, C as xn, Ct as Sn, D as Cn, Dt as wn, Et as Tn, F as En, Ft as Dn, Gt as On, H as kn, Ht as U, I as An, It as jn, J as Mn, K as Nn, Kt as Pn, L as Fn, Mt as In, N as W, O as Ln, Ot as Rn, Q as zn, Rt as Bn, St as Vn, T as Hn, Tt as Un, U as Wn, Ut as Gn, V as Kn, Vt as G, Wt as qn, X as Jn, Z as Yn, _t as Xn, a as Zn, at as Qn, bt as $n, c as er, d as tr, ft as nr, g as rr, gt as ir, h as ar, ht as or, it as sr, j as cr, jt as lr, kt as ur, l as dr, lt as fr, m as pr, mt as mr, nt as hr, o as gr, p as _r, pt as vr, q as yr, r as br, rt as xr, s as Sr, st as Cr, t as wr, tt as Tr, u as Er, ut as Dr, v as Or, vt as kr, w as Ar, x as jr, xt as Mr, yt as Nr, z as Pr } from "./Image-BcYup0Pn.js";
import { C as Fr, D as Ir, E as Lr, F as Rr, H as zr, I as Br, M as Vr, N as Hr, O as Ur, V as K, a as Wr, c as Gr, f as Kr, h as qr, i as Jr, m as Yr, p as Xr, s as Zr, u as Qr } from "./extent-D4JpcwEn.js";
// src/core/map/vendor/atlas-lighting/app/vision/wallList.ts
var $r = /* @__PURE__ */ new WeakMap();
function ei(e) {
	let t = $r.get(e);
	return t || (t = Object.values(e).flatMap((e) => Je(e) ?? []), $r.set(e, t)), t;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallEnds.ts
var ti = 10;
function ni(e, t, n, { skip: r, avoid: i = [], also: a = [] } = {}) {
	let o = ei(t).flatMap((e) => r?.has(e.id) ? [] : [e.p1, e.p2]), s = null, c = ti / n;
	for (let t of [...o, ...a]) {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		n <= c && !i.some((e) => ii(e, t)) && (c = n, s = t);
	}
	return s ? {
		x: s.x,
		y: s.y
	} : null;
}
function ri(e, t) {
	return ei(t).flatMap((t) => [...ii(t.p1, e) ? [{
		wallId: t.id,
		end: "p1"
	}] : [], ...ii(t.p2, e) ? [{
		wallId: t.id,
		end: "p2"
	}] : []]);
}
function ii(e, t) {
	return Math.abs(e.x - t.x) < 2 && Math.abs(e.y - t.y) < 2;
}
// src/core/map/vendor/atlas-lighting/app/pixi/lighting/wallJoints.ts
var ai = Math.sin(Math.PI / 180);
function oi(e) {
	let { id: t, kind: n, ...r } = e;
	return r;
}
function si(e, t, n) {
	let r = ii(t.p1, n) ? t.p2 : t.p1;
	return ii(e.p2, n) ? {
		...e,
		p2: r
	} : {
		...e,
		p1: r
	};
}
function ci(e, t) {
	let n = e.p2.x - e.p1.x, r = e.p2.y - e.p1.y, i = t.p2.x - t.p1.x, a = t.p2.y - t.p1.y, o = Math.hypot(n, r) * Math.hypot(i, a);
	return o > 0 && Math.abs(n * a - r * i) / o < ai;
}
function li(e, t) {
	let n = e[t];
	if (!n || n.type !== "door" && n.type !== "secret-door") return null;
	let { closed: r, locked: i, ...a } = oi(n), o = {
		...a,
		type: "solid"
	}, s = [t];
	for (let r of [n.p1, n.p2]) {
		let n = ri(r, e).filter((e) => e.wallId !== t), i = n.length === 1 ? e[n[0].wallId] : void 0;
		i && i.type === "solid" && ci(i, o) && (o = si(oi(i), o, r), s.push(i.id));
	}
	return {
		remove: s,
		add: [o]
	};
}
// src/core/map/wall-edits.ts
var ui = () => ({
	create: [],
	update: [],
	remove: []
}), di = [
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
], fi = {
	door: 0,
	ds: 0,
	move: 20,
	sight: 20,
	light: 20,
	sound: 20,
	dir: 0
};
function pi(e, t) {
	return e === "door" ? {
		...fi,
		door: 1
	} : e === "secret" ? {
		...fi,
		door: 2
	} : e === "window" ? {
		...fi,
		sight: 30,
		light: 30,
		threshold: {
			light: 2 * t,
			sight: 2 * t,
			attenuation: !0
		}
	} : e === "terrain" ? {
		...fi,
		sight: 10,
		light: 10,
		sound: 10
	} : e === "oneway" ? {
		...fi,
		dir: 1
	} : e === "ethereal" ? {
		...fi,
		move: 0,
		sound: 0
	} : { ...fi };
}
var mi = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), hi = (e, t) => [
	e.x,
	e.y,
	t.x,
	t.y
];
function gi(e, t, n, r, i) {
	let a = e.map(mi);
	return a.slice(1).flatMap((e, o) => {
		let s = a[o];
		return s.x === e.x && s.y === e.y ? [] : [{
			_id: r(),
			c: hi(s, e),
			...pi(t, n),
			...i ? { levels: [i] } : {}
		}];
	});
}
function _i(e, t) {
	return e.map((e) => {
		let n = e.c[2] - e.c[0], r = e.c[3] - e.c[1], i = t === "left" ? {
			x: r,
			y: -n
		} : {
			x: -r,
			y: n
		}, a = Ne({
			...e,
			dir: 1
		});
		return {
			...e,
			dir: a && a.x * i.x + a.y * i.y > 0 ? 1 : 2
		};
	});
}
var vi = (e, t) => h(e, t), yi = (e, t = "solid") => {
	let n = Wt(e);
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
}, bi = (e, t = () => "solid") => Object.fromEntries(e.flatMap((e) => {
	let n = yi(e, t(e));
	return n ? [[e._id, n]] : [];
})), xi = (e, t, n, r = []) => ni(t, bi(e), n, { also: r });
function Si(e, t, n) {
	let r = null, i = n;
	for (let n of e) {
		let e = yi(n);
		if (!e) continue;
		let a = Math.max(0, Math.min(1, v(e, t) ?? 0)), o = {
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
var Ci = (e, t) => {
	let n = B(e).levels, r = B(t).levels;
	return !n.length || !r.length || n.some((e) => r.includes(e));
};
function wi(e) {
	let { _id: t, c: n, door: r, ds: i, animation: a, doorSound: o, ...s } = e, { door: c, ds: l, levels: u, ...d } = B(e), f = (e) => Array.isArray(e) ? e.map(f) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, f(e[t])])) : e;
	return JSON.stringify(f({
		...s,
		...d,
		levels: [...u].sort()
	}));
}
var Ti = (e) => ({
	x: e.c[2] - e.c[0],
	y: e.c[3] - e.c[1]
}), Ei = (e, t) => {
	let n = Ti(e), r = Ti(t), i = Math.hypot(n.x, n.y) * Math.hypot(r.x, r.y);
	return i > 0 && Math.abs(n.x * r.y - n.y * r.x) / i < Math.sin(Math.PI / 180);
};
function Di(e, t, n) {
	let r = e.find((e) => e._id === t), i = ui();
	if (!r || !yi(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || Ci(e, r)), o = bi(a), s = o[t], c = [s.p1, s.p2].flatMap((e) => {
		let n = ri(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)).filter((e) => Ei(e, r));
		return n.length ? [n] : [];
	});
	if (!c.length) return {
		...i,
		remove: [t]
	};
	let l = (e) => !B(e).door && !n.has(e._id) && wi(e) === wi(r) && (!B(r).dir || Ti(e).x * Ti(r).x + Ti(e).y * Ti(r).y > 0), { animation: u, doorSound: d, ...f } = r, p = {
		...f,
		door: 0,
		ds: 0
	};
	if (n.has(t) || !c.every((e) => e.length === 1 && l(e[0]))) return {
		...i,
		update: [p]
	};
	let m = new Set(c.map((e) => e[0]._id)), h = li(bi(a, (e) => m.has(e._id) ? "solid" : "door"), t), g = a.find((e) => e._id === h.remove.find((e) => e !== t)), _ = h.add[0];
	return {
		create: [],
		update: [{
			...g,
			c: hi(_.p1, _.p2)
		}],
		remove: h.remove.filter((e) => e !== g._id)
	};
}
function Oi(e, t, n) {
	let r = mi(n), i = ui();
	for (let { wallId: n, end: a } of ri(t, bi(e))) {
		let t = e.find((e) => e._id === n), o = [...t.c];
		if (o.splice(a === "p1" ? 0 : 2, 2, r.x, r.y), ii({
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
var ki = (e) => ({
	...e,
	dir: B(e).dir === 1 ? 2 : 1
}), Ai = (e) => Math.hypot(e.c[2] - e.c[0], e.c[3] - e.c[1]);
function ji(e, t, n) {
	let r = yi(e);
	if (!r) return null;
	let i = r.p2.x - r.p1.x, a = r.p2.y - r.p1.y, o = (e) => mi({
		x: r.p1.x + e * i,
		y: r.p1.y + e * a
	}), s = Math.max(0, Math.min(1, v(r, t) ?? 0));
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
function Mi(e, t, n) {
	let r = ji(e, t, null);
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
function Ni(e, t, n) {
	let r = ri(t, bi(e));
	if (r.length !== 2) return { error: "junction" };
	let [i, a] = r.map((t) => e.find((e) => e._id === t.wallId));
	if (n.has(i._id) && n.has(a._id)) return { error: "noted" };
	let o = n.has(i._id) ? i : n.has(a._id) ? a : Ai(i) >= Ai(a) ? i : a, s = o === i ? a : i, c = (e) => r.find((t) => t.wallId === e._id).end, l = (e) => c(e) === "p1" ? [e.c[2], e.c[3]] : [e.c[0], e.c[1]], u = c(o) === "p1" ? [...l(s), ...l(o)] : [...l(o), ...l(s)], d = (e, t) => {
		let n = B(e).dir;
		return !n || t ? n : 3 - n;
	}, f = wi(i) === wi(a) && B(i).door === B(a).door && B(i).ds === B(a).ds, p = (e, t) => ({
		...e,
		dir: d(e, t)
	}), m = p(o, !0), h = p(s, c(s) !== c(o));
	return (wi(m) !== wi(h) || B(m).door !== B(h).door || B(m).ds !== B(h).ds) && (!f || B(i).dir) || u[0] === u[2] && u[1] === u[3] ? { error: "differs" } : {
		create: [],
		update: [{
			...o,
			c: u
		}],
		remove: [s._id]
	};
}
function Pi(e, t, n) {
	let r = e.find((e) => e._id === t), i = ui();
	if (!r || !yi(r)) return {
		...i,
		remove: r ? [t] : []
	};
	let a = e.filter((e) => e._id === t || Ci(e, r)), o = bi(a), s = o[t], c = [s.p1, s.p2].map((e) => ri(e, o).filter((e) => e.wallId !== t).map((e) => a.find((t) => t._id === e.wallId)));
	if (!c[0].length && !c[1].length) return {
		...i,
		remove: [t]
	};
	let [l, u] = c.map((e) => e.length === 1 && Ei(e[0], r) ? e[0] : null), { threshold: d, ...f } = r, p = {
		...f,
		...pi("wall", 0)
	};
	if (n.has(t) || !l || !u || B(l).door || B(u).door || wi(l) !== wi(u) || n.has(l._id) && n.has(u._id)) return {
		...i,
		update: [p]
	};
	let m = n.has(l._id) ? l : n.has(u._id) ? u : Ai(l) >= Ai(u) ? l : u, h = m === l ? u : l, g = (e, t) => Math.hypot(e.c[0] - t.x, e.c[1] - t.y) > Math.hypot(e.c[2] - t.x, e.c[3] - t.y) ? [e.c[0], e.c[1]] : [e.c[2], e.c[3]], _ = m === l ? s.p1 : s.p2, v = m === l ? s.p2 : s.p1, y = g(m, _), b = g(h, v), x = y[0] === m.c[0] && y[1] === m.c[1];
	return {
		create: [],
		update: [{
			...m,
			c: x ? [...y, ...b] : [...b, ...y]
		}],
		remove: [t, h._id]
	};
}
function Fi(e) {
	let t = B(e), n = (e) => [
		e.door,
		e.move,
		e.sight,
		e.light,
		e.sound,
		+!!e.dir
	].join();
	return di.find((e) => n(B(pi(e.id, 0))) === n(t))?.id ?? null;
}
function Ii(t, n) {
	let r = t.find((e) => e._id === n), i = bi(t);
	if (!r || !i[n]) return r ? [n] : [];
	let a = (t) => `${e(t)}|${Et(t)}`, o = [n], s = new Set(o);
	for (let e of [i[n].p1, i[n].p2]) {
		let c = n, l = e;
		for (;;) {
			let e = ri(l, i);
			if (e.length !== 2) break;
			let n = e.find((e) => e.wallId !== c), u = n && t.find((e) => e._id === n.wallId);
			if (!u || s.has(u._id) || a(u) !== a(r)) break;
			s.add(u._id), o.push(u._id), c = u._id, l = n.end === "p1" ? i[u._id].p2 : i[u._id].p1;
		}
	}
	return o;
}
// src/core/map/wall-door.ts
var Li = {
	junction: "这里有岔口，门要避开它",
	opening: "这里已经有门窗，用【选择】改",
	noted: "这段墙挂着笔记，先解除或换个地方",
	differs: "这几段墙的设置不一样",
	apart: "两头要在同一串墙上",
	unclear: "这样放会和墙叠在一起，沿着墙拖，或换个地方"
}, Ri = (e, t) => Math.hypot(t.x - e.x, t.y - e.y), zi = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
}), Bi = (e) => ({
	x: Math.round(e.x),
	y: Math.round(e.y)
}), Vi = (e) => Object.fromEntries(e.flatMap((e) => {
	let t = Wt(e);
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
})), Hi = (e, t, n) => {
	let r = t.x - e.x, i = t.y - e.y, a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((n.x - e.x) * r + (n.y - e.y) * i) / a)) : 0;
	return {
		t: o,
		d: Math.hypot(n.x - e.x - o * r, n.y - e.y - o * i)
	};
};
function Ui(e, t, n) {
	let r = new Map(e.map((e) => [e._id, e])), i = t[n], a = /* @__PURE__ */ new Set([n]), o = !1, s = (e, n) => {
		let i = [];
		for (;;) {
			let s = ri(e, t);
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
			let t = Ri(e.from, e.to), n = {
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
var Wi = (e, t) => {
	let n = e.closed ? (t % e.total + e.total) % e.total : Math.max(0, Math.min(e.total, t)), r = e.links.find((e) => n <= e.s + e.len) ?? e.links.at(-1);
	return {
		p: zi(r.from, r.to, r.len ? (n - r.s) / r.len : 0),
		link: r
	};
};
function Gi(e, t) {
	let n = {
		s: 0,
		d: Infinity
	};
	for (let r of e.links) {
		let e = Hi(r.from, r.to, t);
		e.d < n.d && (n = {
			s: r.s + e.t * r.len,
			d: e.d
		});
	}
	return n;
}
var Ki = (e, t, n, r) => e.flatMap((e) => {
	let i = t[e._id], a = i ? Hi(i.p1, i.p2, n).d : Infinity;
	return a <= r ? [{
		w: e,
		d: a
	}] : [];
}).sort((e, t) => e.d - t.d).map((e) => e.w);
function qi(t, n, r, i, a, o) {
	let s = (r - n) / 10, c = t.closed ? [
		-t.total,
		0,
		t.total
	].flatMap((e) => t.links.map((t) => ({
		...t,
		s: t.s + e
	}))) : t.links, l = 1e-6, u = c.filter((e) => e.s + e.len > n + l && e.s < r - l);
	if (!u.length) return {
		error: "unclear",
		ghost: {
			from: Wi(t, n).p,
			to: Wi(t, r).p
		}
	};
	if (!o) {
		let e = u[0], t = u.at(-1);
		n - e.s < s && (n = e.s), t.s + t.len - r < s && (r = t.s + t.len);
	}
	u = c.filter((e) => e.s + e.len > n + l && e.s < r - l);
	let d = Bi(Wi(t, n).p), f = Bi(Wi(t, r).p), p = {
		from: d,
		to: f
	}, m = (e) => ({
		error: e,
		ghost: p
	});
	if (u.some((t) => B(t.w).door || e(t.w) === "window")) return m(a.limited && u.some((e) => B(e.w).door === 2) ? "differs" : "opening");
	let h = (e) => {
		let t = e.w.c, n = Math.hypot(t[0] - e.from.x, t[1] - e.from.y) < 1, r = B(e.w).dir;
		return {
			...e.w,
			dir: !r || n ? r : 3 - r
		};
	};
	if (new Set(u.map((e) => wi(h(e)))).size > 1) return m("differs");
	if (d.x === f.x && d.y === f.y) return m("unclear");
	let g = (e) => n <= e.s + .5 && r >= e.s + e.len - .5, _ = u.length === 1 && g(u[0]);
	if (!_ && u.some((e) => g(e) && a.noted.has(e.w._id))) return m("noted");
	let v = {
		create: [],
		update: [],
		remove: []
	}, y = u.reduce((e, t) => Math.abs(t.s + t.len / 2 - (n + r) / 2) < Math.abs(e.s + e.len / 2 - (n + r) / 2) ? t : e), b = (e, t, n) => Math.hypot(e.w.c[0] - e.from.x, e.w.c[1] - e.from.y) < 1 ? [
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
	for (let e of u) {
		let t = [n - e.s > .5 ? [e.from, d] : null, e.s + e.len - r > .5 ? [f, e.to] : null].filter((e) => !!e).filter(([e, t]) => e.x !== t.x || e.y !== t.y).sort((e, t) => Ri(t[0], t[1]) - Ri(e[0], e[1]));
		t.length ? t.forEach(([t, n], r) => {
			let i = {
				...structuredClone(e.w),
				c: b(e, t, n)
			};
			r === 0 ? v.update.push(i) : v.create.push({
				...i,
				_id: a.newId()
			});
		}) : _ || v.remove.push(e.w._id);
	}
	let x = pi(i, a.distance), S = i === "window" ? {
		sight: x.sight,
		light: x.light,
		threshold: x.threshold
	} : {
		door: x.door,
		ds: 0
	}, C = {
		...structuredClone(y.w),
		...S,
		c: b(y, d, f),
		_id: _ ? y.w._id : a.newId()
	};
	return (_ ? v.update : v.create).push(C), {
		edit: v,
		door: {
			from: d,
			to: f
		},
		path: [
			d,
			...u.slice(1).map((e) => Bi(e.from)),
			f
		]
	};
}
function Ji(e, t, n, r) {
	let i = Vi(e);
	if ("run" in t) {
		let a = t.run.filter((e) => i[e]);
		if (!a.length) return null;
		let o = Ui(e, i, a[0]), s = new Set(a), c = o.links.flatMap((e, t) => s.has(e.w._id) ? [t] : []), l = o.links[c[0]], u = o.links[c.at(-1)], d = {
			from: Bi(l.from),
			to: Bi(u.to)
		}, f = c.filter((e, t) => t > 0 && e !== c[t - 1] + 1).length, p = o.closed && f === 1 && c[0] === 0 && c.at(-1) === o.links.length - 1;
		if (c.length !== s.size || f && !p) return {
			error: "apart",
			ghost: d
		};
		if (!p) return qi(o, l.s, u.s + u.len, n, r, !0);
		let m = c.findIndex((e, t) => t > 0 && e !== c[t - 1] + 1), h = o.links[c[m]], g = o.links[c[m - 1]];
		return qi(o, h.s - o.total, g.s + g.len, n, r, !0);
	}
	if ("at" in t) {
		let a = Ki(e, i, t.at, r.tolerance)[0];
		if (!a) return null;
		let o = Ui(e, i, a._id), s = Gi(o, t.at).s, c = r.width, l = s - c / 2, u = s + c / 2;
		if (r.grid) {
			let e = (e) => {
				let { p: t, link: n } = Wi(o, e), i = ji(n.w, t, r.grid);
				return i ? n.s + Ri(n.from, i) : e;
			}, t = e(l), n = e(u), i = (e, t) => Ri(Wi(o, e).p, Wi(o, t).p);
			n - t > 1 && i(t, n) >= Math.min(c, i(l, u) * 1.2) * .75 && ([l, u] = [t, n]);
		}
		if (o.total <= u - l) return qi(o, 0, o.total, n, r, !0);
		if (!o.closed) {
			let e = u - l, t = e / 10;
			if (l < -t && o.head || u > o.total + t && o.tail) return {
				error: "junction",
				ghost: {
					from: Bi(Wi(o, l).p),
					to: Bi(Wi(o, u).p)
				}
			};
			l < 0 && ([l, u] = [0, e]), u > o.total && ([l, u] = [o.total - e, o.total]);
		}
		for (let e = 0; e < 12 && Ri(Wi(o, l).p, Wi(o, u).p) < c * .6; e++) {
			let e = l - c * .05, t = u + c * .05;
			if (o.closed ? t - e >= o.total / 2 : e < 0 || t > o.total) break;
			l = e, u = t;
		}
		return qi(o, l, u, n, r, !1);
	}
	return Yi(e, i, t.from, t.to, n, r);
}
function Yi(e, t, n, r, i, a) {
	let o = Ri(n, r), s = {
		from: Bi(n),
		to: Bi(r)
	};
	if (o < 1) return {
		error: "unclear",
		ghost: s
	};
	let c = (n) => Ki(e, t, n, a.tolerance).length > 0, l = a.tolerance * 1.5 / o, u = !1;
	for (let e = l; e <= 1 - l && !u; e += Math.max(l / 4, .001)) u = c(zi(n, r, e));
	let d = Ki(e, t, n, a.tolerance), f = Ki(e, t, r, a.tolerance), p = Object.values(t).flatMap((e) => [e.p1, e.p2]), m = (e) => p.find((t) => Ri(t, e) <= a.tolerance) ?? null;
	for (let s of d) {
		let c = Ui(e, t, s._id), l = Gi(c, n), d = Gi(c, r);
		if (l.d > a.tolerance || d.d > a.tolerance) continue;
		let [f, p] = l.s <= d.s ? [l.s, d.s] : [d.s, l.s];
		if (c.closed && p - f > c.total / 2 && ([f, p] = [p - c.total, f]), !u && (p - f > o * 2 || m(n) && m(r) && ri(m(n), t).length === 1 && ri(m(r), t).length === 1) || p - f < 1) continue;
		let h = (e) => {
			let { link: t } = Wi(c, e), n = ((e - t.s) % c.total + c.total) % c.total;
			return n < a.tolerance ? e - n : t.len - n < a.tolerance ? e + t.len - n : e;
		};
		return qi(c, h(f), h(p), i, a, !1);
	}
	if (u) return {
		error: d.length && f.length ? "apart" : "unclear",
		ghost: s
	};
	let h = (e, t) => t.length > 0 && !m(e);
	if (!d.some((n) => Gi(Ui(e, t, n._id), r).d <= a.tolerance) && h(n, d) && h(r, f)) return {
		error: "apart",
		ghost: s
	};
	let g = m(n) ?? n, _ = m(r) ?? r, v = gi([g, _], i, a.distance, a.newId);
	return v.length ? {
		edit: {
			create: v,
			update: [],
			remove: []
		},
		door: {
			from: Bi(g),
			to: Bi(_)
		}
	} : {
		error: "unclear",
		ghost: s
	};
}
function Xi(t, n, r, i, a) {
	let o = t.find((e) => e._id === n);
	if (!o) return null;
	let [s, c, l, u] = o.c, d = Vi(t), f = [{
		x: s,
		y: c
	}, {
		x: l,
		y: u
	}].flatMap((e) => ri(e, d).filter((e) => e.wallId !== n).map((e) => t.find((t) => t._id === e.wallId))).find((t) => !B(t).door && e(t) !== "window");
	if (!f) return null;
	let p = B(o).door === 2 ? "secret" : B(o).door === 1 ? "door" : "window", m = "\0door", h = {
		...structuredClone(f),
		_id: m,
		c: [...o.c]
	}, g = t.map((e) => e._id === n ? h : e), _ = Vi(g);
	if (!Ki(g, _, i, a.tolerance).length) return null;
	let v = Ui(g, _, m), y = v.links.find((e) => e.w._id === m), b = Ri(y.from, r) <= Ri(y.to, r), x = b ? y.s : y.s + y.len, S = b ? v.links.filter((e) => e.s >= y.s - 1e-6) : v.links.filter((e) => e.s <= y.s + 1e-6), C = v.closed ? v.links.filter((e) => !S.includes(e)).map((e) => ({
		...e,
		s: e.s + (b ? v.total : -v.total)
	})) : [], w = Gi({
		...v,
		links: [...S, ...C]
	}, i);
	if (w.d > a.tolerance) return null;
	let ee = Math.min(x, w.s), T = Math.max(x, w.s);
	if (T - ee > Math.max(y.len, Ri(r, i)) * 2) return {
		error: "unclear",
		ghost: {
			from: Bi(r),
			to: Bi(i)
		}
	};
	let E = qi(v, ee, T, p, a, !0);
	if ("error" in E) return E;
	let D = (e, t) => e.c[0] === t.x && e.c[1] === t.y || e.c[2] === t.x && e.c[3] === t.y, O = [...E.edit.create, ...E.edit.update], k = O.find((t) => D(t, E.door.from) && D(t, E.door.to) && !!(B(t).door || e(t) === "window")), te = {
		...structuredClone(o),
		c: k.c
	}, ne = new Set(t.map((e) => e._id)), re = new Set(E.edit.remove), ie = O.filter((e) => e !== k).map((e) => e._id === m ? {
		...e,
		_id: a.newId()
	} : e), A = ie.find((e) => !ne.has(e._id) && wi(e) === wi(f));
	if (A) {
		let r = [...t.filter((e) => e._id !== n && !re.has(e._id) && !ie.some((t) => t._id === e._id)), ...ie], i = (e, t) => r.filter((n) => D(n, {
			x: e,
			y: t
		})).length > 2, o = r.find((t) => t !== A && !B(t).door && e(t) !== "window" && !a.noted.has(t._id) && wi(t) === wi(A) && Ei(t, A) && [0, 2].some((e) => D(A, {
			x: t.c[e],
			y: t.c[e + 1]
		}) && !i(t.c[e], t.c[e + 1])));
		if (o) {
			let e = [0, 2].find((e) => D(A, {
				x: o.c[e],
				y: o.c[e + 1]
			})), t = A.c[0] === o.c[e] && A.c[1] === o.c[e + 1] ? [A.c[2], A.c[3]] : [A.c[0], A.c[1]], n = {
				...o,
				c: e === 0 ? [
					...t,
					o.c[2],
					o.c[3]
				] : [
					o.c[0],
					o.c[1],
					...t
				]
			};
			ie = [...ie.filter((e) => e !== A && e._id !== o._id), n];
		}
	}
	return {
		door: E.door,
		path: E.path,
		edit: {
			update: [te, ...ie.filter((e) => ne.has(e._id))],
			create: ie.filter((e) => !ne.has(e._id)),
			remove: E.edit.remove.filter((e) => e !== m && e !== n)
		}
	};
}
// src/core/map/move-cost.ts
var Zi = "difficultTerrain", Qi = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function $i(e) {
	if (!Qi(e) || !Array.isArray(e.behaviors)) return null;
	let t = {};
	for (let n of e.behaviors) if (Qi(n) && n.type === "modifyMovementCost" && n.disabled !== !0 && Qi(n.system) && Qi(n.system.difficulties)) for (let [e, r] of Object.entries(n.system.difficulties)) typeof r == "number" && Number.isFinite(r) && (t[e] = Math.max(t[e] ?? 0, r));
	return Object.values(t).some((e) => e !== 1) ? t : null;
}
function ea(e, t, n) {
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
function ta(e, t, n, r) {
	let i = null;
	for (let a of e) {
		let e = a.by ? a.by[n] : r ? void 0 : 2;
		e !== void 0 && ea(a.polygons, t.x, t.y) && (i = i === null ? e : Math.max(i, e));
	}
	return i ?? 1;
}
// src/core/map/vendor/atlas-lighting/app/online/movement/wallCollision.ts
var na = 1e-6;
function ra(e, t) {
	let n = new Float64Array(e.length * 4);
	return e.forEach((e, t) => n.set(e, t * 4)), {
		lines: n,
		gap: t
	};
}
function ia(e, t, n, r, i, a, o) {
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
function aa(e, t, n, r, i, a, o, s, c) {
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
		_(ia(e, t, n, r, o, s, c));
	}
	return _(ia(e, t, n, r, i, a, c)), g;
}
function oa({ lines: e }, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y;
	if (!(Math.hypot(i, a) > na)) return null;
	let o = Math.min(t.x, n.x) - r, s = Math.max(t.x, n.x) + r, c = Math.min(t.y, n.y) - r, l = Math.max(t.y, n.y) + r, u = null;
	for (let n = 0; n < e.length; n += 4) {
		let d = e[n], f = e[n + 1], p = e[n + 2], m = e[n + 3];
		if (Math.max(d, p) < o || Math.min(d, p) > s || Math.max(f, m) < c || Math.min(f, m) > l) continue;
		let h = aa(t.x, t.y, i, a, d, f, p, m, r);
		h !== null && (u === null || h.t < u.t) && (u = h);
	}
	return u;
}
function sa(e, t, n) {
	return oa(e, t, n, e.gap) === null;
}
// src/core/map/wall-collision.ts
function ca(t, n, r) {
	return t.flatMap((t) => {
		let i = ne(t, r), a = Wt(i);
		if (!a || !pe(i, n) || !je(i)) return [];
		let o = B(i), s = Qe(i);
		return [{
			id: String(t._id),
			seg: a,
			side: Ne(i),
			door: o.door,
			ds: o.ds,
			...s ? {
				band: s,
				plain: !o.door && !o.dir && e(i) === "wall"
			} : {}
		}];
	});
}
function la(e, [t, n, r, i]) {
	let a = r - t, o = i - n, s = a * a + o * o, c = s ? Math.max(0, Math.min(1, ((e.x - t) * a + (e.y - n) * o) / s)) : 0;
	return Math.hypot(e.x - t - a * c, e.y - n - o * c);
}
var ua = 1, da = 2;
function fa(e, t) {
	if (!e.some((e) => e.band)) return {
		hard: e,
		vaults: pa
	};
	let n = ma.get(e);
	n || ma.set(e, n = /* @__PURE__ */ new Map());
	let r = `${t.elevation}|${t.height}|${t.vault?.max}`, i = n.get(r);
	if (!i) {
		let a = [], o = [];
		for (let n of e) {
			let e = ct(n.band, n.plain === !0, t);
			e === "block" ? a.push(n) : e === "vault" && o.push(n);
		}
		n.set(r, i = {
			hard: a,
			vaults: o
		});
	}
	return i;
}
var pa = [], ma = /* @__PURE__ */ new WeakMap();
function ha(e, t, n) {
	let r = n.x - t.x, i = n.y - t.y, a = [];
	for (let { seg: [n, o, s, c] } of e) {
		let e = s - n, l = c - o, u = r * l - i * e;
		if (Math.abs(u) < 1e-9) continue;
		let d = ((n - t.x) * l - (o - t.y) * e) / u, f = ((n - t.x) * i - (o - t.y) * r) / u;
		d > 1e-9 && d <= 1 + 1e-9 && f >= -1e-9 && f <= 1 + 1e-9 && !a.some((e) => Math.abs(e - d) < 1e-6) && a.push(d);
	}
	return a.length;
}
function ga(e, t) {
	let n = e.filter((e) => e.door !== 0);
	if (!n.length || t.length < 2) return [];
	let r = /* @__PURE__ */ new Set(), i = [];
	for (let e = 0; e + 1 < t.length; e++) {
		let a = t[e], o = t[e + 1], s = o.x - a.x, c = o.y - a.y, l = [];
		for (let e of n) {
			if (r.has(e.id)) continue;
			let [t, n, i, o] = e.seg, u = i - t, d = o - n, f = s * d - c * u;
			if (Math.abs(f) < 1e-9) continue;
			let p = ((t - a.x) * d - (n - a.y) * u) / f, m = ((t - a.x) * c - (n - a.y) * s) / f;
			p > 1e-9 && p <= 1 + 1e-9 && m >= -1e-9 && m <= 1 + 1e-9 && l.push({
				t: p,
				door: e
			});
		}
		l.sort((e, t) => e.t - t.t);
		for (let e of l) r.has(e.door.id) || (r.add(e.door.id), i.push(e.door));
	}
	return i;
}
var _a = 256, va = /* @__PURE__ */ new WeakMap();
function ya(e, t, n) {
	if (e.length < 48) return e;
	let r = (e, t) => [Math.floor((Math.min(e, t) - da) / _a), Math.floor((Math.max(e, t) + da) / _a)], i = va.get(e);
	if (!i) {
		i = /* @__PURE__ */ new Map();
		for (let t of e) {
			let [e, n] = r(t.seg[0], t.seg[2]), [a, o] = r(t.seg[1], t.seg[3]);
			for (let r = e; r <= n; r++) for (let e = a; e <= o; e++) {
				let n = `${r},${e}`, a = i.get(n);
				a ? a.push(t) : i.set(n, [t]);
			}
		}
		va.set(e, i);
	}
	let [a, o] = r(t.x, n.x), [s, c] = r(t.y, n.y), l = /* @__PURE__ */ new Set();
	for (let e = a; e <= o; e++) for (let t = s; t <= c; t++) for (let n of i.get(`${e},${t}`) ?? []) l.add(n);
	return [...l];
}
function ba(e, t) {
	return e.filter((e) => (!e.side || (t.x - e.seg[0]) * e.side.x + (t.y - e.seg[1]) * e.side.y > 0) && la(t, e.seg) >= ua);
}
var xa = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
});
function Sa(e, t, n) {
	let r = ba(ya(e, t, n), t), i = ra(r.map((e) => e.seg), da);
	if (!r.length || sa(i, t, n)) return {
		at: n,
		by: null
	};
	let a = 0, o = 1;
	for (let e = 0; e < 32; e++) {
		let e = (a + o) / 2;
		sa(i, t, xa(t, n, e)) ? a = e : o = e;
	}
	let s = xa(t, n, o);
	return {
		at: xa(t, n, a),
		by: r.find((e) => !sa(ra([e.seg], da), t, s)) ?? r[0]
	};
}
var Ca = (e, t, n) => sa(ra(ba(ya(e, t, n), t).map((e) => e.seg), da), t, n);
function wa(e, t, n, r, i = []) {
	let a = r * 3, o = ya(e, {
		x: n.x - a,
		y: n.y - a
	}, {
		x: n.x + a,
		y: n.y + a
	}), s = (e) => o.reduce((t, n) => Math.min(t, la(e, n.seg)), Infinity), c = r * .92, l = (n) => s(n) >= c && Ca(e, t, n);
	if (l(n) && !i.length) return n;
	let u = i.find(l);
	if (u) return u;
	let d = Math.hypot(t.x - n.x, t.y - n.y) || 1, f = [n], p = n;
	for (let e = 0; e < 8; e++) {
		let e = null, r = c;
		for (let t of o) {
			let n = la(p, t.seg);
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
		r > g + .5 && Ca(e, t, n) && (h = n, g = r);
	}
	return h;
}
// src/core/map/vendor/atlas-lighting/app/grid/hexGeometry.ts
var Ta = Math.sqrt(3);
function Ea(e) {
	return e === "hex-horizontal" || e === "hex-vertical";
}
function Da(e) {
	return e === "hex-horizontal" ? "flat" : "pointy";
}
function Oa(e, t, n, r) {
	return {
		orientation: Da(e),
		size: t,
		originX: n,
		originY: r
	};
}
function ka(e) {
	return e / Ta;
}
function Aa(e) {
	let t = 2 * ka(e.size);
	return e.orientation === "pointy" ? {
		width: e.size,
		height: t
	} : {
		width: t,
		height: e.size
	};
}
function ja(e) {
	let { width: t, height: n } = Aa(e);
	return {
		x: e.originX + t / 2,
		y: e.originY + n / 2
	};
}
function Ma(e, t) {
	let n = ka(e.size), r = ja(e), i = t.x - r.x, a = t.y - r.y;
	return e.orientation === "pointy" ? {
		q: (Ta / 3 * i - a / 3) / n,
		r: 2 / 3 * a / n
	} : {
		q: 2 / 3 * i / n,
		r: (-i / 3 + Ta / 3 * a) / n
	};
}
function Na(e) {
	let t = -e.q - e.r, n = Math.round(e.q), r = Math.round(e.r), i = Math.round(t), a = Math.abs(n - e.q), o = Math.abs(r - e.r), s = Math.abs(i - t);
	return a > o && a > s ? n = -r - i : o > s && (r = -n - i), {
		q: n + 0,
		r: r + 0
	};
}
function Pa(e, t) {
	return Na(Ma(e, t));
}
function Fa(e, t) {
	let n = e.q - t.q, r = e.r - t.r;
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
// src/core/map/vendor/atlas-lighting/app/grid/gridDistance.ts
var Ia = 1e-6;
function La(e, t, n) {
	let r = Math.abs(t - e) / n, i = Math.round(r);
	return Math.abs(r - i) < Ia ? i : r;
}
function Ra(e, t, n) {
	if (Ea(e.type)) {
		let n = Oa(e.type, e.size, e.offsetX ?? 0, e.offsetY ?? 0), r = t.map((e) => Pa(n, e)), i = 0;
		for (let e = 1; e < r.length; e++) i += Fa(r[e - 1], r[e]);
		return i;
	}
	let r = 0, i = 0, a = 0;
	for (let n = 1; n < t.length; n++) {
		let o = La(t[n - 1].x, t[n].x, e.size), s = La(t[n - 1].y, t[n].y, e.size);
		r += Math.abs(o - s), i += Math.min(o, s), a += Math.hypot(o, s);
	}
	switch (n) {
		case "euclidean": return a;
		case "alternating": return r + i + Math.floor(i / 2);
		case "equidistant": return r + i;
	}
}
// src/core/map/path-cost.ts
var za = {
	type: "square",
	size: 1
};
function Ba(e, t, n, r, i = 0) {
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
function Va(e, t, n, r, i = !1, a = [], o) {
	let s = 0, c = 0, l = 0, u = 0, d = wt(e), f = Bt(e), p = d && t[0] ? Rt(e, t[0]) : null;
	for (let i = 1; i < t.length; i++) {
		let m = t[i - 1], h = t[i], g = (a[i] ?? 0) - (a[i - 1] ?? 0), _ = (e) => ({
			x: m.x + (h.x - m.x) * e,
			y: m.y + (h.y - m.y) * e
		}), v = [], y;
		if (d) {
			let t = Math.max(1, Math.ceil(Math.hypot(h.x - m.x, h.y - m.y) / (f / 4)));
			for (let n = 1; n <= t; n++) {
				let i = Rt(e, _(n / t));
				p && i.i === p.i && i.j === p.j || (p = i, v.push(r(Ue(e, i))));
			}
			y = [v.length, 0];
		} else {
			let t = Rt(e, m), n = Rt(e, h);
			y = [Math.abs(n.j - t.j), Math.abs(n.i - t.i)];
			let i = Math.max(y[0], y[1]);
			for (let e = 1; e <= i; e++) v.push(r(_(e / i)));
		}
		let b = Ba(y[0], y[1], g, n, l);
		l = b.walked, s += b.cells, v.length ? c += b.cells * (v.reduce((e, t) => e + t - 1, 0) / v.length) : b.cells && (c += b.cells * (r(h) - 1)), o && (u += o(m, h, i));
	}
	return {
		cells: s,
		cost: s + c + u + (i ? s : 0),
		extra: c,
		...u ? { vault: u } : {}
	};
}
function Ha(e, t) {
	if (wt(e)) return pn(e, t);
	let n = Bt(e);
	return Ra(za, t.map((e) => ({
		x: e.x / n,
		y: e.y / n
	})), e.diagonals ?? "equidistant");
}
// src/core/map/vendor/routinglib/pathfinder.ts
var Ua = class {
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
}, Wa = class {
	nextNodes = new Ua();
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
function Ga(e) {
	let { from: t, to: n, grid: r, rule: i, blockers: a, multiplier: o } = e, s = !!r && wt(r), c = r ? Bt(r) : e.cell, l = s ? Rt(r, n) : {
		i: 0,
		j: 0
	}, u = s ? (() => {
		let e = Ue(r, l);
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
			let a = s ? Ue(r, e) : {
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
			let e = Rt(r, {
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
	}, b = (t) => r ? Va(r, t, i, o, !1, [], e.toll).cost : t.reduce((e, n, r) => r ? e + Math.hypot(n.x - t[r - 1].x, n.y - t[r - 1].y) / c : 0, 0), x = i === "euclidean" ? Math.SQRT2 : i === "alternating" ? 1.5 : 1.0001, S = new Wa({
		id: (e) => e.id,
		neighbors: (e, t) => (e === m ? v() : _(e)).filter((n) => !t(n.id) && g(n.at) && Ca(a, e.at, n.at)),
		cost: (t, n) => (t === m ? Math.hypot(n.at.x - t.at.x, n.at.y - t.at.y) / c : !s && t.i !== n.i && t.j !== n.j ? x : 1) * y(n) + (e.toll?.(t.at, n.at) ?? 0),
		estimate: (e) => {
			let t = Math.abs(e.at.x - n.x) / c, r = Math.abs(e.at.y - n.y) / c;
			return (s || i === "euclidean" ? Math.hypot(t, r) : Math.max(t, r) + (i === "alternating" ? Math.min(t, r) * .5 : 0)) * 1.001;
		},
		isTarget: (e) => e === h,
		shortcut: (e, t, n) => Ca(a, e.at, n.at) && b([e.at, n.at]) <= b([
			e.at,
			t.at,
			n.at
		]) + 1e-6
	}, m), C = g(n) && _(l).some((e) => Ca(a, e.at, n)) ? void 0 : null;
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
function Ka(e, t) {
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
function qa(e, t, n = []) {
	let r = e.length - 1, i = r - t;
	if (i >= 0) return e.slice(0, i + 1);
	let a = n[t - r - 1];
	return r > 0 && a ? [a] : null;
}
// src/stores/map-movement.ts
var Ja = (e) => e instanceof Error ? e.message : String(e), Ya = b("map-movement", () => {
	let n = p(), r = Ve(), i = ut(), o = nn(), s = (e) => (n.current?.walls ?? []).find((t) => t._id === e) ?? null;
	async function c(e, t) {
		let i = s(e);
		if (!i) return !1;
		let a = B(i);
		if (!a.door || a.ds === t || a.door === 2 && n.local?.sight === "limited") return !1;
		if (n.readOnly) return r.error("这个窗口只能查看，不能开关门"), !1;
		let o = n.undoMark();
		try {
			await n.editWall(e, { ds: t });
		} catch (e) {
			return r.error(`门没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		V({ kind: "door" });
		let c = t === 1 ? At.value?.actions.find((t) => t.door === e)?.go : void 0;
		if (c) {
			let e = n.undoMark(), t = await c();
			n.joinSteps(e);
			let r = n.undoMark();
			r && r !== e && t && wt.set(r, t);
		}
		return n.undoToast(t === 2 ? "门锁上了" : t === 1 ? "门开了" : a.ds === 2 ? "门解锁了" : "门关上了", o), !0;
	}
	let u = () => {
		let e = n.current?.grid;
		return {
			size: e?.size || 100,
			distance: e?.distance || 5
		};
	}, d = () => n.local?.sight === "limited", f = (e, t) => {
		let r = Kt(n.current);
		return {
			...e,
			c: [
				e.c[0] + t * r.x,
				e.c[1] + t * r.y,
				e.c[2] + t * r.x,
				e.c[3] + t * r.y
			]
		};
	}, h = () => (n.current?.walls ?? []).filter((e) => pe(e, n.level?._id) && Wt(e)).map((e) => f(e, -1));
	function g() {
		let e = /* @__PURE__ */ new Set(), t = n.current?._id, r = (n) => {
			if (Array.isArray(n)) {
				n.forEach(r);
				return;
			}
			if (!n || typeof n != "object") return;
			let i = n;
			i.kind === "embedded" && i.field === "walls" && i.scene === t ? e.add(String(i.id)) : Object.values(i).forEach(r);
		};
		return r([n.wholeMap?.noteLinks, n.wholeMap?.relLinks]), e;
	}
	function _(e) {
		let t = n.scenes.find((t) => t._id === e.scene);
		if (!t) return [];
		let r = Kt(n.asWritten(t));
		return (t.walls ?? []).filter((t) => pe(t, e.level) && Wt(t)).map((e) => ({
			...e,
			c: [
				e.c[0] - r.x,
				e.c[1] - r.y,
				e.c[2] - r.x,
				e.c[3] - r.y
			]
		}));
	}
	async function v(e, t, i) {
		if (n.readOnly) return r.error("这个窗口只能查看，不能改墙"), !1;
		if (!e.create.length && !e.update.length && !e.remove.length) return !1;
		let a = n.undoMark();
		try {
			await n.applyWallBatch(e, {
				canvas: !0,
				...i ? { scene: i } : {}
			});
		} catch (e) {
			return r.error(`墙没改成：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		V({ kind: "walls" }), t && n.undoToast(t, a);
		let o = new Set([...e.create, ...e.update].map((e) => e._id)), s = n.sceneObjects.items.filter((e) => e.collection === "walls" && o.has(e.id) && !e.checked);
		return s.length && n.setHidden(s.reduce((e, t) => se(new Set(e), t, !0), [...n.hiddenKeys])), !0;
	}
	let y = (e = [], t = [], n = []) => ({
		update: e,
		create: t,
		remove: n
	}), b = (e) => ((e ? n.scenes.find((t) => t._id === e.scene) : n.current)?.levels?.length ?? 0) > 1 ? (e ? e.level : n.level?._id) ?? void 0 : void 0, S = (e) => Ee(e ? n.scenes.find((t) => t._id === e.scene) : n.current, e ? e.level : n.level?._id), C = (e, t) => ({
		bottom: e.bottom + S(t),
		top: e.top + S(t)
	}), w = (e) => e ? n.scenes.find((t) => t._id === e.scene)?.grid?.distance || 5 : u().distance, E = (e, t, n = {}) => {
		let r = gi(e, t, w(n.at), x, b(n.at));
		return n.side && (r = _i(r, n.side)), n.locked && (r = r.map((e) => B(e).door ? {
			...e,
			ds: 2
		} : e)), n.height && (r = r.map((e) => at(e, C(n.height, n.at)))), v(y([], r), null, n.at?.scene);
	};
	function D(e, t) {
		let r = n.scenes.find((t) => t._id === e.at.scene), i = r ? xt(r) : null;
		return {
			tolerance: e.tolerance,
			width: i?.size || 100,
			distance: i?.distance || 5,
			noted: g(),
			limited: d(),
			grid: e.grid && i ? i : null,
			newId: t
		};
	}
	let O = (e, t, n) => Ji(_(n.at), e, t, D(n, () => "preview"));
	async function k(e, t, n) {
		if (!e) return null;
		if ("error" in e) return { error: e.error };
		let r = b(t.at), { from: i, to: a } = e.door, o = (e) => e.c[0] === i.x && e.c[1] === i.y && e.c[2] === a.x && e.c[3] === a.y, s = (e) => e.c[0] === a.x && e.c[1] === a.y && e.c[2] === i.x && e.c[3] === i.y, c = [...e.edit.create, ...e.edit.update].find((e) => o(e) || s(e)), l = (n) => ({
			...n,
			...t.locked && n === c && B(n).door ? { ds: 2 } : {},
			...r && !n.levels && e.edit.create.includes(n) ? { levels: [r] } : {}
		});
		return await v({
			...e.edit,
			create: e.edit.create.map(l),
			update: e.edit.update.map(l)
		}, n ?? null, t.at.scene) ? { id: c?._id ?? "" } : { error: "failed" };
	}
	let te = (e, t, n) => k(Ji(_(n.at), e, t, D(n, x)), n), re = (e, t, n, r) => Xi(_(r.at), e, t, n, D(r, () => "preview")), ie = (e, t, n, r) => k(Xi(_(r.at), e, t, n, D(r, x)), r, "改了门的宽度");
	function ae(e, t) {
		let n = Oi(h(), e, t);
		return n ? v(n, "挪了拐点") : (r.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1));
	}
	function oe(t) {
		let n = h().find((e) => e._id === t);
		if (!n) return Promise.resolve(!1);
		let r = ne(n, d()), i = B(r).door, a = !i && e(r) === "window";
		return v(i ? Di(h(), t, g()) : a ? Pi(h(), t, g()) : y([], [], [t]), i ? "删掉了门" : a ? "删掉了窗" : "删掉了一段墙");
	}
	let j = (e) => {
		let t = new Set(e);
		return h().filter((e) => t.has(e._id));
	}, ce = (e, t, n) => v(y(j(e).flatMap((e) => {
		let n = {
			...e,
			...t(e)
		};
		return JSON.stringify(n) === JSON.stringify(e) ? [] : [n];
	})), e.length > 1 ? `${n}（${e.length} 段）` : n);
	function le(e, t) {
		let n = (e) => ce(e, () => pi(t, u().distance), "换了墙的种类");
		if (e.length < 2 || t !== "door" && t !== "secret" && t !== "window") return n(e);
		let i = ue(j(e));
		if (i.every((e) => e.length === 1)) return n(e);
		let a = h(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set();
		for (let e of i) {
			let n = e.length === 1 ? y(a.filter((t) => t._id === e[0]).map((e) => ({
				...e,
				...pi(t, u().distance)
			}))) : (() => {
				let n = Ji(a, { run: e }, t, {
					tolerance: 0,
					width: 0,
					distance: u().distance,
					noted: g(),
					limited: d(),
					grid: null,
					newId: x
				});
				return !n || "error" in n ? n ? n.error : "unclear" : n.edit;
			})();
			if (typeof n == "string") return r.push("info", Li[n]), Promise.resolve(!1);
			for (let e of n.create) s.set(e._id, e);
			for (let e of n.update) (s.has(e._id) ? s : o).set(e._id, e);
			for (let e of n.remove) c.add(e), o.delete(e), s.delete(e);
			let i = new Map([...n.update, ...n.create].map((e) => [e._id, e]));
			a = [...a.filter((e) => !n.remove.includes(e._id) && !i.has(e._id)), ...i.values()];
		}
		return v({
			create: [...s.values()],
			update: [...o.values()],
			remove: [...c]
		}, `换了墙的种类（${e.length} 段）`);
	}
	function ue(e) {
		let t = (e) => [`${e.c[0]},${e.c[1]}`, `${e.c[2]},${e.c[3]}`], n = new Set(e), r = [];
		for (let i of e) {
			if (!n.delete(i)) continue;
			let e = [i];
			for (let r = 0; r < e.length; r++) for (let i of [...n]) t(i).some((n) => t(e[r]).includes(n)) && (n.delete(i), e.push(i));
			r.push(e.map((e) => e._id));
		}
		return r;
	}
	let P = (e, t, n) => ce(e, (e) => {
		let r = (n === 30 || n === 40) && (t === "sight" || t === "light"), i = e.threshold ?? {};
		return {
			[t]: n,
			...r && i[t] == null ? { threshold: {
				attenuation: !0,
				...i,
				[t]: 2 * u().distance
			} } : {}
		};
	}, "改了墙的阻挡"), de = (e, t) => ce(e, (e) => ({ flags: at(e, t && C(t)).flags }), "改了墙高"), fe = (e) => {
		let t = Qe(e), n = S();
		return t ? {
			bottom: t[0] - n,
			top: t[1] - n
		} : null;
	}, me = (e) => ce(e, (e) => B(e).dir ? { dir: ki(e).dir } : {}, "换了挡路的一边"), ge = (e, t) => ce(e, (e) => B(ne(e, d())).door ? { ds: t } : {}, t === 2 ? "门锁上了" : t === 1 ? "门开了" : "门关上了");
	function _e(e, t, n) {
		let i = h().find((t) => t._id === e);
		if (!i) return Promise.resolve(!1);
		let a = Mi(i, t, x);
		if ("error" in a) return r.push("info", "切口太靠端头了"), Promise.resolve(!1);
		if (!n) return v(a, "断开了墙");
		let o = [...a.update, ...a.create], s = a.create[0], c = Oi(o, s.c[0] === i.c[0] && s.c[1] === i.c[1] ? {
			x: s.c[2],
			y: s.c[3]
		} : {
			x: s.c[0],
			y: s.c[1]
		}, n);
		if (!c) return r.push("info", "拖到这里会让一段墙缩没，换个地方"), Promise.resolve(!1);
		let l = new Map(c.update.map((e) => [e._id, e]));
		return v({
			create: a.create.map((e) => l.get(e._id) ?? e),
			update: a.update.map((e) => l.get(e._id) ?? e),
			remove: []
		}, "拉出了一个拐点");
	}
	let ye = {
		junction: "这里不是正好两段，并不了",
		differs: "两边设置不一样（种类、阻挡、楼层或朝向），没有并",
		noted: "两边都挂着笔记或关联，没有并"
	};
	function be(e) {
		let t = Ni(h(), e, g());
		return "error" in t ? (r.push("info", ye[t.error]), Promise.resolve(!1)) : v(t, "并成了一段");
	}
	function F(t) {
		if (t.length === 1) return oe(t[0]);
		let n = h(), r = new Set(t), i = y(), a = /* @__PURE__ */ new Map();
		for (let o of t) {
			let t = n.find((e) => e._id === o);
			if (!t) continue;
			let s = ne(t, d()), c = B(s).door, l = !c && e(s) === "window", u = c || l ? (c ? Di : Pi)(n.filter((e) => e._id === o || !r.has(e._id)), o, g()) : y([], [], [o]), f = u.update.some((e) => r.has(e._id)) ? y([], [], [o]) : u;
			for (let e of f.update) a.set(e._id, e);
			for (let e of f.remove) i.remove.push(e), a.delete(e);
			n = n.filter((e) => !f.remove.includes(e._id)).map((e) => a.get(e._id) ?? e);
		}
		return i.update = [...a.values()], v(i, `删掉了 ${t.length} 段墙`);
	}
	let I = (e) => {
		let t = u().size;
		return v(y([], j(e).map((e) => ({
			...structuredClone(e),
			_id: x(),
			c: e.c.map((e) => e + t)
		}))), "复制了墙");
	}, Se = m(() => {
		let e = n.current;
		if (!e) return [];
		let t = Kt(e), r = e.grid?.size || 100, i = n.level?._id, a = [];
		for (let n of e.regions ?? []) {
			let e = $i(n), o = Array.isArray(n.levels) ? n.levels : [];
			if (!e || i && o.length && !o.includes(i)) continue;
			let s;
			try {
				s = T(Array.isArray(n.shapes) ? n.shapes : [], r, (e, n) => [e - t.x, n - t.y]);
			} catch (e) {
				console.warn("[trpg-assistant] 困难地形区域形状算不出，当没有", n._id, e);
				continue;
			}
			a.push({
				polygons: s,
				by: e,
				shown: !(d() && n.hidden === !0)
			});
		}
		for (let e of n.sceneLayers) {
			let t = e.features.filter((e) => e.properties?.[Zi] === !0), r = t.length ? rn(n.base, e) : null;
			if (r) for (let i of t) {
				let t = i.geometry, o = t?.type === "Polygon" ? [t.coordinates] : t?.type === "MultiPolygon" ? t.coordinates : [];
				if (!o.length) continue;
				let s = e.secretField && i.properties?.[e.secretField] === !0 || bt(n.hiddenKeys, e, i);
				a.push({
					polygons: o.map((e) => e.map((e) => e.map((e) => r(e[0], e[1])))),
					by: null,
					shown: !s
				});
			}
		}
		return a;
	}), we = kt(), Te = he(), De = m(() => we.specs?.movement ?? null);
	function Oe(e) {
		let t = N(e);
		if (!t.personId) return t.runtime?.moves ?? null;
		let n = Te.rows.find((e) => e.id === t.personId);
		return n?.moves ?? (n?.speed == null ? null : { [De.value?.modes[0]?.id ?? ""]: n.speed });
	}
	let Ae = (e) => fn(De.value, Oe(e)), je = (e) => Re(Ae(e), De.value, e.movementAction), Me = (e) => n.current ? we.spot(n.current._id, e)?.token ?? null : null;
	function Pe(e) {
		let t = e.flatMap((e) => {
			let t = Me(e);
			return t ? [Ae(t)] : [];
		});
		return (t[0] ?? []).filter((e) => t.every((t) => t.some((t) => t.id === e.id)));
	}
	async function Ie(e, t) {
		let i = n.current?._id, a = e.flatMap((e) => {
			let n = Me(e);
			return n && i && je(n)?.id !== t ? [{
				scene: i,
				id: e,
				token: {
					...n,
					movementAction: t
				}
			}] : [];
		});
		if (!a.length) return !0;
		try {
			return await n.writeTokens(a), !0;
		} catch (e) {
			return r.error(`没改成：${Ja(e)}`), !1;
		}
	}
	let Le = m(() => n.local?.moveStyle[n.current?._id ?? ""] ?? (h().length ? "tactical" : "free"));
	function ze(e) {
		let t = n.current?._id;
		n.local && t && (n.local.moveStyle[t] = e);
	}
	let Be = {
		key: "",
		list: []
	}, He = m(() => {
		let e = n.current ? ca(h(), n.level?._id, d()) : [], t = `${n.current?._id}|${n.level?._id}|${d()}|${JSON.stringify(e)}`;
		return t !== Be.key && (Be = {
			key: t,
			list: e
		}), Be.list;
	}), L = m(() => n.gridOn?.diagonals ?? "equidistant"), Ke = (e) => ({
		width: Number(e.width ?? 1),
		height: Number(e.height ?? 1),
		...typeof e.shape == "number" ? { shape: e.shape } : {}
	}), qe = (e, t, n) => (r) => {
		let i = A({
			x: 0,
			y: 0,
			...t
		}, e), a = ke({
			x: r.x - i.width / 2,
			y: r.y - i.height / 2,
			...t
		}, e).map((t) => ta(Se.value, Ue(e, t), n?.id ?? De.value?.modes[0]?.id ?? "", n?.airborne ?? !1));
		return a.length ? Math.max(...a) : 1;
	}, Je = (e) => A({
		x: 0,
		y: 0,
		...e
	}, xt(n.current));
	function Ye(e, t, r) {
		let i = n.current, a = Kt(i), o = we.placeAt(i._id, e, t, r), s = Je(t);
		return {
			x: o.x - a.x + s.width / 2,
			y: o.y - a.y + s.height / 2
		};
	}
	let R = m({
		get: () => n.local?.route !== !1,
		set: (e) => {
			n.local && (n.local.route = e);
		}
	}), z = {
		for: [],
		byKey: /* @__PURE__ */ new Map()
	};
	function Xe(e, t) {
		let r = i.workspace ? o.svc().rules.get(i.workspace.ruleId)?.family ?? null : null, a = n.gridOn, s = Ct(mn(r), a?.units ?? "", t, Math.max(e.width, e.height)), { hard: c, vaults: l } = fa(He.value, s);
		if (!l.length || !s.vault || !a?.distance) return { hard: c };
		let u = s.vault.cost / a.distance;
		return {
			hard: c,
			toll: (e, t) => ha(l, e, t) * u
		};
	}
	function Ze(e, t, r, i, a, o = 0) {
		let s = [
			He.value,
			Se.value,
			L.value,
			n.gridOn,
			n.current?._id,
			n.local?.sight,
			n.fogNow,
			n.fogGate
		];
		(s.some((e, t) => e !== z.for[t]) || z.byKey.size > 200) && (z = {
			for: s,
			byKey: /* @__PURE__ */ new Map()
		});
		let c = Je(r), l = [
			e.x,
			e.y,
			t.x,
			t.y,
			c.width,
			c.height,
			i?.id,
			a,
			o
		].join(), u = z.byKey.get(l);
		if (!u) {
			let s = n.gridOn, d = Kt(n.current), f = Xe(r, a), p = o === 0 ? f.hard : f.hard.filter((e) => !$e(e) || o !== 2 && e.ds !== 0);
			u = Ga({
				from: e,
				to: t,
				grid: s,
				cell: Math.max(1, Math.min(c.width, c.height)),
				rule: L.value,
				blockers: p,
				...f.toll ? { toll: f.toll } : {},
				width: d.width,
				height: d.height,
				multiplier: s ? qe(s, r, i) : () => 1
			}), z.byKey.set(l, u);
		}
		return u;
	}
	let $e = (e) => e.door !== 0 && (!d() || n.knownAt({
		x: (e.seg[0] + e.seg[2]) / 2,
		y: (e.seg[1] + e.seg[3]) / 2
	})), et = (e) => $e(e) ? e.ds === 2 ? "前面的门锁着" : "前面的门关着" : d() ? "前方受阻" : "被墙挡住了";
	function tt(e) {
		for (let t = e.length - 1; t > 0; t--) {
			let n = e[t - 1], r = e[t];
			if (Math.hypot(r.x - n.x, r.y - n.y) > .5) return Math.round(Fe(n, r));
		}
		return null;
	}
	function nt(e, t, r, i, a) {
		let o = Je(i), s = n.gridOn?.size ?? 0, c = [];
		if (a && s) {
			for (let e = -2; e <= 2; e++) for (let t = -2; t <= 2; t++) {
				let n = Ye({
					x: r.x + e * s / 2,
					y: r.y + t * s / 2
				}, i, !0);
				c.some((e) => e.x === n.x && e.y === n.y) || c.push(n);
			}
			c.sort((e, t) => Math.hypot(e.x - r.x, e.y - r.y) - Math.hypot(t.x - r.x, t.y - r.y));
		}
		return wa(e, t, r, Math.min(o.width, o.height) / 2, c);
	}
	function rt(e, t, n, r, i, a) {
		let o = [e], s = !1;
		for (let e of t) {
			let t = o.at(-1), c = a + (e.up ?? 0), { hard: l } = Xe(n, c);
			if (Ca(l, t, e)) {
				o.push(e);
				continue;
			}
			if (R.value && i.route !== !1) {
				let a = Ze({
					x: t.x,
					y: t.y
				}, {
					x: e.x,
					y: e.y
				}, n, r, c, 0).run(i.deadline);
				if (a === void 0) s = !0;
				else if (a) {
					o.push(...a.slice(1, -1).map((e) => ({
						...e,
						...t.up ? { up: t.up } : {}
					})), e);
					continue;
				}
				if (!s && l.some($e)) {
					for (let a of [1, 2]) {
						let u = Ze({
							x: t.x,
							y: t.y
						}, {
							x: e.x,
							y: e.y
						}, n, r, c, a).run(i.deadline);
						if (u === void 0) {
							s = !0;
							break;
						}
						if (!u) continue;
						let d = [
							t,
							...u.slice(1, -1).map((e) => ({
								...e,
								...t.up ? { up: t.up } : {}
							})),
							e
						], f = ga(l, d);
						if (!f.length) {
							o.push(...d.slice(1));
							break;
						}
						let p = f[0], m = [...o.slice(0, -1), ...d];
						for (let t = 0; t + 1 < d.length; t++) {
							let r = d[t], a = d[t + 1];
							if (t > 0 && o.push(r), !Ca([p], r, a)) {
								let s = Sa(l, r, a), c = nt(l, r, s.at, n, i.snap);
								return Math.hypot(c.x - r.x, c.y - r.y) > .5 && o.push({
									x: c.x,
									y: c.y,
									...e.up ? { up: e.up } : {}
								}), {
									path: o,
									by: s.by?.door ? s.by : p,
									previewPath: m,
									previewTail: d.slice(t + 1),
									doorsToOpen: f.length
								};
							}
						}
						return {
							path: o,
							by: p,
							previewPath: m,
							previewTail: d.slice(1),
							doorsToOpen: f.length
						};
					}
					if (!s && o.at(-1) === e) continue;
				}
			}
			let u = Sa(l, t, e), d = nt(l, t, u.at, n, i.snap);
			return Math.hypot(d.x - t.x, d.y - t.y) > .5 && o.push({
				x: d.x,
				y: d.y,
				...e.up ? { up: e.up } : {}
			}), {
				path: o,
				by: u.by,
				...s ? { pending: s } : {}
			};
		}
		return {
			path: o,
			by: null
		};
	}
	function it(e, t, r, i) {
		let a = n.gridOn;
		if (!a) return {
			cost: null,
			distance: null,
			units: "",
			band: null
		};
		let o = Va(a, e, L.value, qe(a, t, r), r?.surcharge ?? !1, e.map((e) => (e.up ?? 0) / (a.distance || 5)), (n, r, a) => Xe(t, i + (e[a].up ?? 0)).toll?.(n, r) ?? 0), s = Math.round(o.cost * a.distance * 10) / 10;
		return {
			cost: o,
			distance: s,
			units: a.units,
			band: r && $t(a.units) ? Ge(s, r.feet) : null
		};
	}
	function ot(e, t, r) {
		let i = Me(e);
		if (!i || !t.length) return null;
		let a = Ke(i), o = on(n.current, i), s = je(i), c = t.at(-1).up ?? 0, l = {
			...Ye(t.at(-1), a, r.snap),
			...c ? { up: c } : {}
		};
		if (!r.tactical) return {
			subject: st(i),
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
		let u = Number(i.elevation) || 0, d = rt(o, [...t.slice(0, -1), l], a, s, r, u), f = d.previewPath ?? d.path;
		return {
			subject: st(i),
			token: i,
			box: a,
			path: d.path,
			want: l,
			mode: s,
			...it(f, a, s, u),
			by: d.by,
			...d.pending ? { pending: !0 } : {},
			...d.previewPath ? {
				previewPath: d.previewPath,
				previewTail: d.previewTail,
				doorsToOpen: d.doorsToOpen
			} : {}
		};
	}
	let st = (e) => {
		let t = N(e).personId;
		return {
			kind: "token",
			tokenId: e._id,
			...t ? { personId: t } : {}
		};
	}, ct = m({
		get: () => !!n.local?.follow,
		set: (e) => {
			n.local && (n.local.follow = e);
		}
	});
	function lt() {
		ct.value && (ct.value = !1, r.push("info", "自动跟随已关"));
	}
	let dt = m(() => new Map(ve(n.wholeMap ?? {}).flatMap((e) => {
		let t = N(e.token).personId;
		return t && !e.folded ? [[t, `${e.scene}|${e.token.level ?? ""}`]] : [];
	}))), ft = m(() => we.teams.flatMap((e) => {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.ids) {
			let e = dt.value.get(n);
			e && t.set(e, [...t.get(e) ?? [], n]);
		}
		return [...t].flatMap(([t, r]) => r.length > 1 ? [[We(n.wholeMap, e, (e) => r.includes(e)), t]] : []);
	}));
	t(ft, (e, t) => {
		!n.stepping && t.some(([e, t]) => {
			let n = dt.value.get(e);
			return !!n && n !== t;
		}) && lt();
	}, { flush: "sync" });
	function pt(e) {
		let t = e ? we.teams.find((t) => t.ids.includes(e)) : void 0;
		if (!t) return null;
		let r = we.stateOfTeam(t.who).here, i = t.ids.flatMap((e) => r.find((t) => N(t.token).personId === e)?.token ?? []);
		if (i.length < 2) return null;
		let a = We(n.wholeMap, t, (e) => i.some((t) => N(t).personId === e));
		return {
			leader: a === e,
			followers: i.filter((e) => N(e).personId !== a)
		};
	}
	function mt(e, t) {
		let r = pt(N(e.token).personId), i = xt(n.current), a = n.current, o = {
			plans: [],
			lagged: []
		};
		if (!r?.leader || !a) return o;
		let s = e.path[0], c = e.path.at(-1);
		if (Math.hypot(c.x - s.x, c.y - s.y) <= .5) return o;
		let l = Ka(e.path, i?.size ?? 100), u = r.followers.filter((e) => e.locked !== !0), d = u.map((e) => on(a, e)), f = (e, t) => {
			let n = Je(t);
			return {
				...t,
				x: e.x - n.width / 2,
				y: e.y - n.height / 2
			};
		}, p = (e, t) => ke(f(e, t), i).map((e) => `${e.i},${e.j}`), m = /* @__PURE__ */ new Set([e.token._id, ...u.map((e) => e._id)]), h = Tt(), g = (a.tokens ?? []).filter((e) => !m.has(e._id) && (!h || !e.level || e.level === h)), _ = /* @__PURE__ */ new Set([...g.flatMap((e) => p(on(a, e), Ke(e))), ...p(e.path.at(-1), e.box)]), v = [...g.map((e) => f(on(a, e), Ke(e))), f(e.path.at(-1), e.box)], y = (e, t) => p(e, t).every((e) => !_.has(e)), b = (e, t) => {
			for (let n of p(e, t)) _.add(n);
			v.push(f(e, t));
		};
		return u.forEach((e, n) => {
			let r = Ke(e), s = on(a, e), c = je(e), u = qa(l, n + 1, d), f = (n, i) => {
				let a = Number(e.elevation) || 0, o = t.tactical ? rt(s, [...n.slice(0, -1), i], r, c, t, a) : {
					path: [s, i],
					by: null
				};
				return {
					subject: st(e),
					token: e,
					box: r,
					path: o.path,
					want: i,
					mode: c,
					...t.tactical ? it(o.path, r, c, a) : {
						cost: null,
						distance: null,
						units: "",
						band: null
					},
					by: o.by
				};
			}, p = u ? [u, ...Array.from({ length: Math.max(0, Math.min(u.length - 1, l.length - n - 2)) }, (e, t) => l.slice(0, l.length - n - 2 - t))] : [], m = null, g = null, _ = (e) => !e.by && y(e.path.at(-1), r) ? (m = e, !0) : (e.by && (g ??= e), !1);
			for (let e of p) {
				let n = Ye(e.at(-1), r, t.snap);
				if (y(n, r) && (_(f(e, n)) || t.tactical && e.length > 1 && _(f([n], n)))) break;
			}
			let x = (e) => {
				let t = Kt(a), n = Je(r), [o] = Ce(e, 1, [r], ee(a, h, t), i, t, v);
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
				}) : x(s) || (m = e ?? (u ? f(u, Ye(u.at(-1), r, t.snap)) : null)), e && m && !o.lagged.includes(e)) {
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
	async function ht(e, t) {
		let i = n.current;
		if (!i || n.readOnly) return 0;
		let a = Me(t), o = e.flatMap((e) => {
			let n = e === t ? null : Me(e);
			return n && n.locked !== !0 ? [n] : [];
		});
		if (!a || !o.length) return 0;
		let s = xt(i), c = Kt(i), l = Tt(), u = new Set(o.map((e) => e._id)), d = (i.tokens ?? []).filter((e) => !u.has(e._id) && (!l || !e.level || e.level === l)).map((e) => ({
			...Ke(e),
			x: Number(e.x) - c.x,
			y: Number(e.y) - c.y
		})), f = Ce(on(i, a), o.length, o.map(Ke), ee(i, l, c), s, c, d), p = o.flatMap((e, t) => f[t].crowded ? [] : [{
			scene: i._id,
			id: e._id,
			token: {
				...e,
				x: Math.round(f[t].x + c.x),
				y: Math.round(f[t].y + c.y)
			}
		}]), m = o.length - p.length;
		if (p.length) try {
			await n.writeTokens(p);
		} catch (e) {
			return r.error(`没移动成：${Ja(e)}`), 0;
		}
		return m && r.info(`${m} 枚周围没有空位，留在原处`), m;
	}
	let gt = 0, _t = M(null), yt = /* @__PURE__ */ new Set(), V = (e) => {
		for (let t of yt) t(e);
	}, St = (e) => (yt.add(e), () => yt.delete(e)), wt = /* @__PURE__ */ new WeakMap(), Tt = () => n.level?._id ?? null, Et = (e, t) => ({
		sceneId: n.current._id,
		levelId: Tt(),
		at: e,
		elevation: t
	});
	function Dt(e) {
		let t = e.path.at(-1), n = Number(e.token.elevation ?? 0), r = n + (t.up ?? 0), i = e.previewPath ? it(e.path, e.box, e.mode, n).cost : e.cost;
		return {
			subject: e.subject,
			from: Et({
				x: e.path[0].x,
				y: e.path[0].y
			}, n),
			to: Et({
				x: t.x,
				y: t.y
			}, r),
			path: e.path.map((e) => ({
				x: e.x,
				y: e.y
			})),
			cells: i?.cells ?? 0,
			cost: i?.cost ?? 0,
			difficultExtra: i?.extra ?? 0,
			...e.mode ? { mode: e.mode.id } : {},
			...e.by ? { blocked: Ot(e.by) } : {}
		};
	}
	let Ot = (e) => ({
		wallId: e.id,
		kind: e.door ? e.ds === 2 ? "locked-door" : "door" : "wall"
	}), At = M(null), jt = () => {
		At.value = null;
	};
	function Mt(e, t, n = []) {
		At.value = {
			text: e,
			moved: n,
			actions: t.map((e) => ({
				...e,
				run: () => {
					jt(), e.run();
				},
				...e.door ? { run: e.run } : {}
			}))
		};
	}
	let Nt = (e, t, n, r) => {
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
			...Je(t),
			name: n,
			looks: r
		};
	}, Pt = (e) => e.map((e) => Nt(e, e.box, we.nameOf(e.token), [we.lookOf(e.token)])), Ft = (e, t) => ({
		label: e.ds === 2 ? "解锁并打开" : "开门",
		door: e.id,
		go: t,
		run: () => void c(e.id, 1)
	});
	function It(e) {
		let t = e[0];
		if (!t?.by) return null;
		let n = e.length > 1 ? `${e.length} 枚棋子` : we.nameOf(t.token), r = t.by, i = et(r), a = () => Lt(e.flatMap((e) => ot(e.subject.tokenId, [e.want], {
			tactical: !0,
			snap: !1
		}) ?? []), "move"), o = [{
			label: e.length > 1 ? `${e.length} 枚一起直接过去` : "直接过去",
			ghosts: Pt(e),
			run: () => void Rt(e.map((e) => ({
				id: e.subject.tokenId,
				at: e.want
			})))
		}];
		for (let [t, n] of e.entries()) n.by && $e(n.by) && e.findIndex((e) => e.by?.id === n.by.id) === t && o.push(Ft(n.by, a));
		return {
			text: `${n}：${i}`,
			actions: o
		};
	}
	async function Lt(e, t, i = []) {
		let a = n.current;
		if (!a) return null;
		if (n.readOnly) return r.error("这个窗口只能查看，不能移动棋子"), null;
		jt();
		let o = Kt(a), s = e.filter((e) => e.path.length > 1 && (!!e.path.at(-1).up || Math.hypot(e.path.at(-1).x - e.path[0].x, e.path.at(-1).y - e.path[0].y) > .5)), c = i.length ? {
			text: `${i.map((e) => we.nameOf(e.token)).join("、")}没跟上`,
			actions: [{
				label: i.length > 1 ? `叫回 ${i.length} 名队员` : "叫过来",
				ghosts: Pt(i),
				run: () => void Rt(i.map((e) => ({
					id: e.subject.tokenId,
					at: e.want
				})))
			}]
		} : null, l = It(e.filter((e) => e.by && !i.some((t) => t.token._id === e.token._id))), u = l && c ? {
			text: `${l.text}；${c.text}`,
			actions: [...l.actions, ...c.actions]
		} : l ?? c, d = () => {
			u && Mt(u.text, u.actions, e.map((e) => e.token._id));
		};
		if (!s.length) return d(), null;
		let f = s.map((e) => {
			let n = e.path.at(-1), r = Je(e.box), i = t === "move" && e.token.locked !== !0 && N(e.token).autoTurn !== !1 ? tt(e.path) : null;
			return {
				scene: a._id,
				id: e.token._id,
				token: {
					...e.token,
					x: Math.round(n.x - r.width / 2 + o.x),
					y: Math.round(n.y - r.height / 2 + o.y),
					...n.up ? { elevation: Number(e.token.elevation ?? 0) + n.up } : {},
					...i === null ? {} : { rotation: i }
				}
			};
		}), p = {
			id: ++gt,
			intent: t,
			actors: s.map(Dt)
		}, m = n.undoMark();
		cn = !0;
		try {
			await n.writeTokens(f);
		} catch (e) {
			return r.error(`没移动成：${Ja(e)}`), null;
		} finally {
			cn = !1, ln = un();
		}
		let h = n.undoMark();
		return h && h !== m && wt.set(h, p), _t.value = p, V({
			kind: "move",
			move: p
		}), d(), p;
	}
	function Rt(e) {
		return Lt(e.flatMap(({ id: e, at: t }) => {
			let n = ot(e, [t], {
				tactical: !1,
				snap: !1
			});
			return n ? [{
				...n,
				path: [n.path[0], n.want]
			}] : [];
		}), "teleport");
	}
	function zt(e, t) {
		let n = e.flatMap((e) => ot(e.id, e.points, t) ?? []), r = t.tactical ? "move" : "place";
		if (ct.value && n.length === 1) {
			let e = pt(N(n[0].token).personId);
			if (e?.leader) {
				let e = mt(n[0], t);
				return Lt([...n, ...e.plans], r, e.lagged);
			}
			e && lt();
		}
		return Lt(n, r);
	}
	let Bt = {
		width: 1,
		height: 1
	};
	function Vt(e) {
		return we.stateOfTeam(e).folded.flatMap((e) => Ae(e.token).filter((e) => e.id === De.value?.modes[0]?.id)).sort((e, t) => e.feet - t.feet)[0] ?? null;
	}
	function Ht(e, t, r) {
		let i = we.stateOfTeam(e).marker;
		if (!i?.point || !n.current || !t.length) return null;
		let a = i.point, o = Ye(t.at(-1), Bt, r.snap), s = Vt(e);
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
		let c = Ut(), l = rt(a, [...t.slice(0, -1), o], Bt, s, r, c);
		return {
			from: a,
			path: l.path,
			want: o,
			mode: s,
			...it(l.previewPath ?? l.path, Bt, s, c),
			by: l.by,
			...l.pending ? { pending: !0 } : {},
			...l.previewPath ? {
				previewPath: l.previewPath,
				previewTail: l.previewTail,
				doorsToOpen: l.doorsToOpen
			} : {}
		};
	}
	let Ut = () => Ee(n.current, Tt());
	async function Gt(e, t, r) {
		let i = Ht(e, t, r);
		if (!i) return;
		let a = i.path.at(-1), o = i.by;
		jt();
		let s = o ? {
			text: `队伍：${et(o)}`,
			actions: [{
				label: "直接过去",
				ghosts: [Nt(i, Bt, "队伍", we.stateOfTeam(e).folded.slice(0, 1).map((e) => we.lookOf(e.token)))],
				run: () => void Gt(e, [i.want], {
					tactical: !1,
					snap: r.snap
				})
			}, ...$e(o) ? [Ft(o, () => Gt(e, [i.want], {
				tactical: !0,
				snap: !1
			}).then(() => _t.value))] : []]
		} : null, c = () => {
			s && Mt(s.text, s.actions);
		};
		if (Math.hypot(a.x - i.from.x, a.y - i.from.y) <= .5) {
			c();
			return;
		}
		let l = n.undoMark();
		cn = !0;
		try {
			await n.dragTeamToken(e, a);
		} finally {
			cn = !1, ln = un();
		}
		let u = n.undoMark();
		if (!u || u === l) return;
		let d = {
			kind: "party-marker",
			who: e,
			memberIds: we.stateOfTeam(e).folded.flatMap((e) => N(e.token).personId ?? [])
		}, f = i.previewPath ? it(i.path, Bt, i.mode, Ut()).cost : i.cost, p = {
			id: ++gt,
			intent: r.tactical ? "move" : "place",
			actors: [{
				subject: d,
				from: Et(i.from, Ut()),
				to: Et(a, Ut()),
				path: [...i.path],
				cells: f?.cells ?? 0,
				cost: f?.cost ?? 0,
				difficultExtra: f?.extra ?? 0,
				...i.mode ? { mode: i.mode.id } : {},
				...o ? { blocked: Ot(o) } : {}
			}]
		};
		wt.set(u, p), _t.value = p, V({
			kind: "move",
			move: p
		}), c();
	}
	let qt = m(() => n.gridOn?.distance || 5), Jt = (e) => Ee(n.current, typeof e.level == "string" ? e.level : Tt()), Yt = (e) => Number(e.elevation ?? 0) - Jt(e);
	async function Xt(e, t, i = !0) {
		let a = n.current;
		if (!a || n.readOnly) return !1;
		let o = e.flatMap((e) => {
			let t = Me(e);
			return t && t.locked !== !0 ? [t] : [];
		}).flatMap((e) => {
			let n = Math.round(t(e) * 100) / 100;
			return Number.isFinite(n) && n !== Number(e.elevation ?? 0) ? [{
				token: e,
				to: n
			}] : [];
		});
		if (!o.length) return !1;
		let s = n.gridOn, c = o.map(({ token: e, to: t }) => {
			let n = on(a, e), r = Number(e.elevation ?? 0), i = je(e), o = s ? Ba(0, 0, (t - r) / (s.distance || 5), L.value).cells : 0;
			return {
				subject: st(e),
				from: Et(n, r),
				to: Et(n, t),
				path: [n],
				cells: o,
				cost: o * (i?.surcharge ? 2 : 1),
				difficultExtra: 0,
				...i ? { mode: i.id } : {}
			};
		}), l = n.undoMark();
		cn = !0;
		try {
			await n.writeTokens(o.map(({ token: e, to: t }) => ({
				scene: a._id,
				id: e._id,
				token: {
					...e,
					elevation: t
				}
			})));
		} catch (e) {
			return r.error(`没改成：${Ja(e)}`), !1;
		} finally {
			cn = !1, ln = un();
		}
		let u = n.drawHistory.past.length, d = l ? wt.get(l) : void 0;
		i && n.mergeSteps(l, `elevation:${a._id}:${[...e].sort().join()}`);
		let f = {
			id: ++gt,
			intent: Le.value === "tactical" ? "move" : "place",
			actors: c
		}, p = n.undoMark(), m = n.drawHistory.past.length < u, h = (e) => ({
			...e,
			from: d?.actors.find((t) => JSON.stringify(t.subject) === JSON.stringify(e.subject))?.from ?? e.from
		});
		return p && p !== l && wt.set(p, m ? {
			...f,
			actors: c.map(h)
		} : f), _t.value = f, V({
			kind: "move",
			move: f
		}), !0;
	}
	let Zt = (e, t) => Xt(e, (e) => Number(e.elevation ?? 0) + t), Qt = (e, t) => Xt(e, (e) => Jt(e) + t, !1);
	async function en(e, t) {
		let i = n.current, a = e.flatMap((e) => {
			let t = Me(e);
			return t && t.locked !== !0 ? [t] : [];
		});
		if (!i || !a.length || n.readOnly) return !1;
		let o = n.undoMark(), s = Tt();
		cn = !0;
		try {
			await n.writeTokens(a.map((e) => ({
				scene: i._id,
				id: e._id,
				token: {
					...e,
					level: t
				}
			})));
		} catch (e) {
			return r.error(`没移动成：${Ja(e)}`), !1;
		} finally {
			cn = !1, ln = un();
		}
		n.openLevel(t);
		let c = a.map((e) => {
			let n = on(i, e), r = Number(e.elevation ?? 0), a = {
				sceneId: i._id,
				at: n,
				elevation: r
			};
			return {
				subject: st(e),
				from: {
					...a,
					levelId: typeof e.level == "string" ? e.level : s
				},
				to: {
					...a,
					levelId: t
				},
				path: [n],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			};
		}), l = {
			id: ++gt,
			intent: "teleport",
			actors: c
		}, u = n.undoMark();
		return u && u !== o && wt.set(u, l), _t.value = l, V({
			kind: "move",
			move: l
		}), !0;
	}
	async function tn(e, t, i = !0, o) {
		let s = n.current;
		if (!s) return !1;
		if (n.readOnly) return r.error("这个窗口只能查看，不能移动棋子"), !1;
		let c = e.flatMap((e) => {
			let t = we.spot(e.scene, e.id);
			return t && t.token.locked !== !0 ? [{
				from: e.scene,
				token: t.token
			}] : [];
		}), u = c[0];
		if (!u) return r.info(e.length ? "位置锁着，先解开" : "这枚棋子已经不在了"), !1;
		let d = Tt(), f = Kt(s), p = on(n.scenes.find((e) => e._id === u.from), u.token), m = n.wholeMap, h = {
			noteLinks: {
				remove: [],
				add: []
			},
			relLinks: {
				remove: [],
				add: []
			}
		}, g = [], _ = [];
		for (let [e, { from: r, token: u }] of c.entries()) {
			let c = n.scenes.find((e) => e._id === r), v = on(c, u), y = o?.[e], b = y ? {
				x: Math.round(y.x + f.x),
				y: Math.round(y.y + f.y)
			} : we.placeAt(s._id, {
				x: t.x + v.x - p.x,
				y: t.y + v.y - p.y
			}, Ke(u), i), S = a(u.elevation, Ee(c, u.level), Ee(s, d)), C = r !== s._id && we.spot(s._id, u._id) ? x() : u._id, w = {
				...u,
				_id: C,
				...b,
				elevation: S,
				...d ? { level: d } : {}
			};
			if (r !== s._id) {
				g.push({
					scene: r,
					id: u._id,
					token: null
				});
				let e = xe(m, vt(r, u._id), vt(s._id, C));
				m = l(m, e), h.noteLinks.remove.push(...e.noteLinks.remove), h.noteLinks.add.push(...e.noteLinks.add), h.relLinks.remove.push(...e.relLinks.remove), h.relLinks.add.push(...e.relLinks.add);
			}
			g.push({
				scene: s._id,
				id: C,
				token: w
			});
			let ee = Je(Ke(u)), T = {
				x: b.x - f.x + ee.width / 2,
				y: b.y - f.y + ee.height / 2
			};
			_.push({
				subject: st(w),
				from: {
					sceneId: r,
					levelId: typeof u.level == "string" ? u.level : null,
					at: v,
					elevation: Number(u.elevation ?? 0)
				},
				to: Et(T, S),
				path: [T],
				cells: 0,
				cost: 0,
				difficultExtra: 0
			});
		}
		let v = n.undoMark();
		cn = !0;
		let y = c.some((e) => e.from !== s._id);
		try {
			await n.writeTokens(g, y ? h : void 0);
		} catch (e) {
			return r.error(`没移动成：${Ja(e)}`), !1;
		} finally {
			cn = !1, ln = un();
		}
		let b = {
			id: ++gt,
			intent: "teleport",
			actors: _
		}, S = n.undoMark();
		return S && S !== v && wt.set(S, b), _t.value = b, V({
			kind: "move",
			move: b
		}), !0;
	}
	function an() {
		let e = n.current;
		if (!e) return [];
		let t = Tt(), r = (e.tokens ?? []).filter((e) => !t || !e.level || e.level === t).map((n) => ({
			subject: st(n),
			sceneId: e._id,
			levelId: t,
			at: on(e, n),
			elevation: Number(n.elevation ?? 0),
			rotation: Number(n.rotation ?? 0)
		})), i = we.teams.flatMap((n) => {
			let r = we.stateOfTeam(n.who);
			return r.markerHere && r.marker?.point && r.folded.length ? [{
				subject: {
					kind: "party-marker",
					who: n.who,
					memberIds: r.folded.flatMap((e) => N(e.token).personId ?? [])
				},
				sceneId: e._id,
				levelId: t,
				at: r.marker.point,
				elevation: Ut(),
				rotation: 0
			}] : [];
		});
		return [...r, ...i];
	}
	let sn = () => h().map((e) => {
		let t = B(e);
		return {
			id: e._id,
			c: e.c,
			sight: t.sight,
			light: t.light,
			side: Ne(e),
			open: t.door > 0 && t.ds === 1
		};
	}), cn = !1, ln = "", un = () => JSON.stringify(an().map((e) => [
		e.subject.kind === "token" ? e.subject.tokenId : e.subject.who,
		e.sceneId,
		e.levelId,
		Math.round(e.at.x),
		Math.round(e.at.y),
		e.elevation
	]));
	return t(() => `${n.current?._id}|${n.level?._id}`, () => {
		jt(), ln = un(), V({ kind: "level" });
	}, { immediate: !0 }), t(() => n.wholeMap, () => {
		if (cn || n.stepping) return;
		let e = un();
		if (e === ln) return;
		let t = new Map(JSON.parse(ln || "[]").map((e) => [e[0], e]));
		ln = e;
		let r = an().flatMap((e) => {
			let n = e.subject.kind === "token" ? e.subject.tokenId : e.subject.who, r = t.get(n);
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
		r.length && (_t.value = {
			id: ++gt,
			intent: "teleport",
			actors: r
		}, V({
			kind: "move",
			move: _t.value
		}));
	}, { flush: "post" }), t(() => n.drawHistory, (e, t) => {
		let n = t.past.length && e.future.at(-1) === t.past.at(-1) ? t.past.at(-1) : null, r = t.future.length && e.past.at(-1) === t.future.at(-1) ? t.future.at(-1) : null, i = n ?? r;
		i && (ln = un(), V({
			kind: n ? "undo" : "redo",
			move: wt.get(i) ?? null
		}));
	}, { flush: "sync" }), {
		terrain: Se,
		setDoor: c,
		wallById: s,
		walls: h,
		wallsAt: _,
		drawWalls: E,
		previewDoorway: O,
		addDoorway: te,
		previewResize: re,
		resizeDoor: ie,
		moveCorner: ae,
		removeWall: oe,
		setPreset: le,
		setSense: P,
		setHeight: de,
		heightOf: fe,
		flipWalls: me,
		setDoors: ge,
		split: _e,
		merge: be,
		removeWalls: F,
		copyWalls: I,
		autoRoute: R,
		follow: ct,
		leading: pt,
		followPlans: mt,
		movesOf: Oe,
		optionsOf: Ae,
		modeOf: je,
		sharedOptions: Pe,
		setMode: Ie,
		style: Le,
		setStyle: ze,
		blockers: He,
		diagonals: L,
		plan: ot,
		planTeam: Ht,
		teamMode: Vt,
		moveTokens: zt,
		moveTeam: Gt,
		sendHere: tn,
		heightStep: qt,
		aboveOf: Yt,
		setElevations: Xt,
		rise: Zt,
		setAbove: Qt,
		toLevel: en,
		teleport: Rt,
		commitPlans: Lt,
		spread: ht,
		stuck: At,
		unstick: jt,
		lastMove: _t,
		onNotice: St,
		observers: an,
		sightWalls: sn
	};
}), Xa = M([]), Za = M(!1), Qa = M(!1), $a = M(null);
function eo(e, t) {
	let n = $t(e.units), r = n ? "尺" : e.units, i = [];
	e.distance !== null && i.push(e.mode && n ? `${e.mode.id === t ? "" : `${e.mode.label} `}${e.distance}/${e.mode.feet} ${r}` : `${e.distance} ${r}`), e.band === "dash" && i.push("需疾走"), e.band === "over" && i.push("超步速"), e.cost && e.cost.extra > 0 && i.push("含困难地形"), e.cost?.vault && i.push("含翻越");
	let a = (e.previewPath ?? e.path).at(-1)?.up ?? 0;
	return a && i.push(`${a > 0 ? "升" : "降"} ${Math.abs(a)}`), e.doorsToOpen && e.doorsToOpen > 0 && i.push(`要开 ${e.doorsToOpen} 扇门`), {
		path: e.path,
		want: e.want,
		band: e.band,
		blocked: !!e.by,
		label: i.join(" · "),
		...e.previewPath ? {
			previewPath: e.previewPath,
			previewTail: e.previewTail
		} : {},
		...e.doorsToOpen ? { doorsToOpen: e.doorsToOpen } : {}
	};
}
function to(e, t, n) {
	let r = !1, i = (r) => {
		r.code === "Space" ? (r.preventDefault(), r.stopPropagation(), r.repeat || e()) : r.key === "Backspace" ? (r.preventDefault(), r.stopPropagation(), t()) : !n || r.code !== "KeyE" && r.code !== "KeyQ" || r.ctrlKey || r.metaKey || (r.preventDefault(), r.stopPropagation(), n(r.code === "KeyE" ? 1 : -1, r.shiftKey));
	}, a = (t) => {
		let n = !!(t.buttons & 2);
		n && !r && e(), r = n;
	}, o = (e) => {
		e.preventDefault(), e.stopPropagation();
	};
	return window.addEventListener("keydown", i, !0), window.addEventListener("pointermove", a, !0), window.addEventListener("contextmenu", o, !0), Za.value = !0, () => {
		window.removeEventListener("keydown", i, !0), window.removeEventListener("pointermove", a, !0), setTimeout(() => {
			window.removeEventListener("contextmenu", o, !0), Za.value = !1;
		}, 50);
	};
}
// src/ui/map-next/token/keyboard-walk.ts
function no() {
	let e = p(), t = kt();
	if (e.readOnly || !e.current || e.local?.ui.tool || Cy.value || $a.value) return null;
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
	return e.selected?.kind === "party" && Ya().style === "tactical" ? {
		kind: "party",
		who: e.focused.who
	} : null;
}
var ro = {
	KeyW: [0, -1],
	ArrowUp: [0, -1],
	KeyS: [0, 1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	ArrowLeft: [-1, 0],
	KeyD: [1, 0],
	ArrowRight: [1, 0]
};
function io(e, t, [n, r]) {
	let i = e ? Bt(e) : 50;
	if (!e || !wt(e)) return {
		x: t.x + n * i,
		y: t.y + r * i
	};
	let a = e.type === 2 || e.type === 3, o = Rt(e, t), s = i * Math.sqrt(3) / 2;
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
function ao(e) {
	let t = wy.value;
	if (!t) return;
	let n = t.toScreen(e), { w: r, h: i } = t.size();
	(n.x < r * .15 || n.x > r * .85 || n.y < i * .15 || n.y > i * .85) && p().focusOn(e);
}
var oo;
async function so(e, t) {
	let n = p(), r = Ya(), i = kt();
	if (!await r.rise(e, t)) return;
	let a = i.spot(n.current._id, e[0])?.token;
	if (!a) return;
	let o = i.centreOf(n.current._id, a), s = r.aboveOf(a), c = n.gridOn?.units === "ft" || !n.gridOn ? "尺" : n.gridOn.units, l = s ? `${s > 0 ? "升到" : "降到"} ${Math.abs(s)} ${c}` : "回到地面";
	Xa.value = [{
		path: [o],
		want: o,
		band: null,
		blocked: !1,
		label: l
	}], clearTimeout(oo), oo = setTimeout(() => {
		Xa.value = [];
	}, 1400);
}
var co = Promise.resolve(), lo = 0;
function uo(e) {
	if ((e.code === "KeyE" || e.code === "KeyQ") && !e.ctrlKey && !e.metaKey && !e.altKey) {
		let t = no();
		if (t?.kind !== "tokens") return !1;
		let n = (e.shiftKey ? 1 : Ya().heightStep) * (e.code === "KeyE" ? 1 : -1);
		return co = co.then(() => so(t.ids, n)), !0;
	}
	let t = ro[e.code];
	if (!t || e.ctrlKey || e.metaKey || !no()) return !1;
	if (lo > 1) return !0;
	lo++;
	let n = e.altKey;
	return co = co.then(async () => {
		let e = p(), r = Ya(), i = kt(), a = no(), o = e.gridOn;
		if (!a) return;
		let s = {
			tactical: r.style === "tactical" && !n,
			snap: !!o,
			route: !1
		};
		if (a.kind === "party") {
			let e = i.stateOfTeam(a.who).marker?.point;
			if (e) {
				await r.moveTeam(a.who, [io(o, e, t)], s);
				let n = i.stateOfTeam(a.who).marker?.point;
				n && ao(n);
			}
			return;
		}
		let c = a.ids.flatMap((n) => {
			let r = i.spot(e.current._id, n)?.token;
			return r ? [{
				id: n,
				points: [io(o, i.centreOf(e.current._id, r), t)]
			}] : [];
		}), l = await r.moveTokens(c, s);
		l?.actors[0] && ao(l.actors[0].to.at);
	}).finally(() => {
		lo--;
	}), !0;
}
// node_modules/ol/Kinetic.js
var fo = class {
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
}, po = {
	ADD: "add",
	REMOVE: "remove"
}, mo = { LENGTH: "length" }, ho = class extends Tn {
	constructor(e, t, n) {
		super(e), this.element = t, this.index = n;
	}
}, go = class extends Sn {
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
		return this.get(mo.LENGTH);
	}
	insertAt(e, t) {
		if (e < 0 || e > this.getLength()) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t), this.array_.splice(e, 0, t), this.updateLength_(), this.dispatchEvent(new ho(po.ADD, t, e));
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
		return this.array_.splice(e, 1), this.updateLength_(), this.dispatchEvent(new ho(po.REMOVE, t, e)), t;
	}
	setAt(e, t) {
		if (e >= this.getLength()) {
			this.insertAt(e, t);
			return;
		}
		if (e < 0) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t, e);
		let n = this.array_[e];
		this.array_[e] = t, this.dispatchEvent(new ho(po.REMOVE, n, e)), this.dispatchEvent(new ho(po.ADD, t, e));
	}
	updateLength_() {
		this.set(mo.LENGTH, this.array_.length);
	}
	assertUnique_(e, t) {
		let n = this.array_;
		for (let r = 0, i = n.length; r < i; ++r) if (n[r] === e && r !== t) throw Error("Duplicate item added to a unique collection");
	}
}, _o = class extends Tn {
	constructor(e, t, n) {
		super(e), this.map = t, this.frameState = n === void 0 ? null : n;
	}
}, vo = class extends _o {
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
}, yo = {
	SINGLECLICK: "singleclick",
	CLICK: G.CLICK,
	DBLCLICK: G.DBLCLICK,
	POINTERDRAG: "pointerdrag",
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, bo = {
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, xo = class extends Un {
	constructor(e, t) {
		super(e), this.map_ = e, this.clickTimeoutId_, this.emulateClicks_ = !1, this.dragging_ = !1, this.dragListenerKeys_ = [], this.moveTolerance_ = t === void 0 ? 1 : t, this.down_ = null;
		let n = this.map_.getViewport();
		if (!n) throw Error("Map viewport is required");
		this.activePointers_ = [], this.trackedTouches_ = {}, this.element_ = n, this.pointerdownListenerKey_ = U(n, bo.POINTERDOWN, this.handlePointerDown_, this), this.originalPointerMoveEvent_, this.relayedListenerKey_ = U(n, bo.POINTERMOVE, this.relayMoveEvent_, this), this.boundHandleTouchMove_ = this.handleTouchMove_.bind(this), this.element_.addEventListener(G.TOUCHMOVE, this.boundHandleTouchMove_, $n ? { passive: !1 } : !1);
	}
	emulateClick_(e) {
		let t = new vo(yo.CLICK, this.map_, e);
		this.dispatchEvent(t), this.clickTimeoutId_ === void 0 ? this.clickTimeoutId_ = setTimeout(() => {
			this.clickTimeoutId_ = void 0;
			let t = new vo(yo.SINGLECLICK, this.map_, e);
			this.dispatchEvent(t);
		}, 250) : (clearTimeout(this.clickTimeoutId_), this.clickTimeoutId_ = void 0, t = new vo(yo.DBLCLICK, this.map_, e), this.dispatchEvent(t));
	}
	updateActivePointers_(e) {
		let t = e, n = t.pointerId;
		if (t.type == yo.POINTERUP || t.type == yo.POINTERCANCEL) {
			delete this.trackedTouches_[n];
			for (let e in this.trackedTouches_) if (this.trackedTouches_[e].target !== t.target) {
				delete this.trackedTouches_[e];
				break;
			}
		} else (t.type == yo.POINTERDOWN || t.type == yo.POINTERMOVE) && (this.trackedTouches_[n] = t);
		this.activePointers_ = Object.values(this.trackedTouches_);
	}
	handlePointerUp_(e) {
		this.updateActivePointers_(e);
		let t = new vo(yo.POINTERUP, this.map_, e, void 0, void 0, this.activePointers_);
		this.dispatchEvent(t), this.emulateClicks_ && !t.defaultPrevented && !this.dragging_ && this.isMouseActionButton_(e) && this.down_ && this.emulateClick_(this.down_), this.activePointers_.length === 0 && (this.dragListenerKeys_.forEach(Gn), this.dragListenerKeys_.length = 0, this.dragging_ = !1, this.down_ = null);
	}
	isMouseActionButton_(e) {
		return e.button === 0;
	}
	handlePointerDown_(e) {
		this.emulateClicks_ = this.activePointers_.length === 0, this.updateActivePointers_(e);
		let t = new vo(yo.POINTERDOWN, this.map_, e, void 0, void 0, this.activePointers_);
		if (this.dispatchEvent(t), this.down_ = new PointerEvent(e.type, e), Object.defineProperty(this.down_, "target", {
			writable: !1,
			value: e.target
		}), this.dragListenerKeys_.length === 0) {
			let e = this.map_.getOwnerDocument(), t = this.element_;
			if (!t) return;
			if (this.dragListenerKeys_.push(U(e, yo.POINTERMOVE, this.handlePointerMove_, this), U(e, yo.POINTERUP, this.handlePointerUp_, this), U(t, yo.POINTERCANCEL, this.handlePointerUp_, this)), t.getRootNode && t.getRootNode() !== e) {
				let e = t.getRootNode();
				this.dragListenerKeys_.push(U(e, yo.POINTERUP, this.handlePointerUp_, this));
			}
		}
	}
	handlePointerMove_(e) {
		if (this.isMoving_(e)) {
			this.updateActivePointers_(e), this.dragging_ = !0;
			let t = new vo(yo.POINTERDRAG, this.map_, e, this.dragging_, void 0, this.activePointers_);
			this.dispatchEvent(t);
		}
	}
	relayMoveEvent_(e) {
		this.originalPointerMoveEvent_ = e;
		let t = !!(this.down_ && this.isMoving_(e));
		this.dispatchEvent(new vo(yo.POINTERMOVE, this.map_, e, t));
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
		this.relayedListenerKey_ &&= (Gn(this.relayedListenerKey_), void 0), e && e.removeEventListener(G.TOUCHMOVE, this.boundHandleTouchMove_), this.pointerdownListenerKey_ &&= (Gn(this.pointerdownListenerKey_), void 0), this.dragListenerKeys_.forEach(Gn), this.dragListenerKeys_.length = 0, this.element_ = void 0, super.disposeInternal();
	}
}, So = {
	POSTRENDER: "postrender",
	MOVESTART: "movestart",
	MOVEEND: "moveend",
	LOADSTART: "loadstart",
	LOADEND: "loadend"
}, Co = {
	LAYERGROUP: "layergroup",
	SIZE: "size",
	TARGET: "target",
	VIEW: "view"
}, wo = Infinity, To = class {
	constructor(e, t) {
		this.priorityFunction_ = e, this.keyFunction_ = t, this.elements_ = [], this.priorities_ = [], this.queuedElements_ = {};
	}
	clear() {
		this.elements_.length = 0, this.priorities_.length = 0, qn(this.queuedElements_);
	}
	dequeue() {
		let e = this.elements_, t = this.priorities_, n = e[0];
		e.length == 1 ? (e.length = 0, t.length = 0) : (e[0] = e.pop(), t[0] = t.pop(), this.siftUp_(0));
		let r = this.keyFunction_(n);
		return delete this.queuedElements_[r], n;
	}
	enqueue(e) {
		ir(!(this.keyFunction_(e) in this.queuedElements_), "Tried to enqueue an `element` that was already added to the queue");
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
}, Eo = class extends To {
	constructor(e, t) {
		super((t) => e.apply(null, t), (e) => e[0].getKey()), this.boundHandleTileChange_ = this.handleTileChange.bind(this), this.tileChangeCallback_ = t, this.tilesLoading_ = 0, this.tilesLoadingKeys_ = {};
	}
	enqueue(e) {
		let t = super.enqueue(e);
		return t && e[0].addEventListener(G.CHANGE, this.boundHandleTileChange_), t;
	}
	getTilesLoading() {
		return this.tilesLoading_;
	}
	handleTileChange(e) {
		let t = e.target, n = t.getState();
		if (n === Xn.LOADED || n === Xn.ERROR || n === Xn.EMPTY) {
			n !== Xn.ERROR && t.removeEventListener(G.CHANGE, this.boundHandleTileChange_);
			let e = t.getKey();
			e in this.tilesLoadingKeys_ && (delete this.tilesLoadingKeys_[e], --this.tilesLoading_), this.tileChangeCallback_();
		}
	}
	loadMoreTiles(e, t) {
		let n = 0;
		for (; this.tilesLoading_ < e && n < t && this.getCount() > 0;) {
			let e = this.dequeue()[0], t = e.getKey();
			e.getState() === Xn.IDLE && !(t in this.tilesLoadingKeys_) && (this.tilesLoadingKeys_[t] = !0, ++this.tilesLoading_, ++n, e.load());
		}
	}
};
function Do(e, t, n, r, i) {
	if (!e || !(n in e.wantedTiles) || !e.wantedTiles[n][t.getKey()]) return wo;
	let a = e.viewState.center, o = r[0] - a[0], s = r[1] - a[1];
	return 65536 * Math.log(i) + Math.sqrt(o * o + s * s) / i;
}
// node_modules/ol/ViewHint.js
var Oo = {
	ANIMATING: 0,
	INTERACTING: 1
}, ko = {
	CENTER: "center",
	RESOLUTION: "resolution",
	ROTATION: "rotation"
};
// node_modules/ol/centerconstraint.js
function Ao(e, t, n) {
	return (function(r, i, a, o, s) {
		if (!r) return;
		if (!i && !t) return r;
		let c = t ? 0 : a[0] * (i ?? 0), l = t ? 0 : a[1] * (i ?? 0), u = s ? s[0] : 0, d = s ? s[1] : 0, f = e[0] + c / 2 + u, p = e[2] - c / 2 + u, m = e[1] + l / 2 + d, h = e[3] - l / 2 + d;
		f > p && (f = (p + f) / 2, p = f), m > h && (m = (h + m) / 2, h = m);
		let g = Cr(r[0], f, p), _ = Cr(r[1], m, h);
		if (o && n && i) {
			let e = 30 * i;
			g += -e * Math.log(1 + Math.max(0, f - r[0]) / e) + e * Math.log(1 + Math.max(0, r[0] - p) / e), _ += -e * Math.log(1 + Math.max(0, m - r[1]) / e) + e * Math.log(1 + Math.max(0, r[1] - h) / e);
		}
		return [g, _];
	});
}
function jo(e) {
	return e;
}
// node_modules/ol/geom/flat/transform.js
function Mo(e, t, n, r, i, a, o) {
	a ||= [], o ||= 2;
	let s = 0;
	for (let c = t; c < n; c += r) {
		let t = e[c], n = e[c + 1];
		a[s++] = i[0] * t + i[2] * n + i[4], a[s++] = i[1] * t + i[3] * n + i[5];
		for (let t = 2; t < o; t++) a[s++] = e[c + t];
	}
	return a && a.length != s && (a.length = s), a;
}
function No(e, t, n, r, i, a, o) {
	o ||= [];
	let s = Math.cos(i), c = Math.sin(i), l = a[0], u = a[1], d = 0;
	for (let i = t; i < n; i += r) {
		let t = e[i] - l, n = e[i + 1] - u;
		o[d++] = l + t * s - n * c, o[d++] = u + t * c + n * s;
		for (let t = i + 2; t < i + r; ++t) o[d++] = e[t];
	}
	return o && o.length != d && (o.length = d), o;
}
function Po(e, t, n, r, i, a, o, s) {
	s ||= [];
	let c = o[0], l = o[1], u = 0;
	for (let o = t; o < n; o += r) {
		let t = e[o] - c, n = e[o + 1] - l;
		s[u++] = c + i * t, s[u++] = l + a * n;
		for (let t = o + 2; t < o + r; ++t) s[u++] = e[t];
	}
	return s && s.length != u && (s.length = u), s;
}
function Fo(e, t, n, r, i, a, o) {
	o ||= [];
	let s = 0;
	for (let c = t; c < n; c += r) {
		o[s++] = e[c] + i, o[s++] = e[c + 1] + a;
		for (let t = c + 2; t < c + r; ++t) o[s++] = e[t];
	}
	return o && o.length != s && (o.length = s), o;
}
// node_modules/ol/geom/Geometry.js
var Io = Hn(), Lo = [NaN, NaN], Ro = class extends Sn {
	constructor() {
		super(), this.extent_ = Qr(), this.extentRevision_ = -1, this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = 0, this.simplifyTransformedInternal = yn((e, t, n) => {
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
		return this.closestPointXY(e, t, Lo, Number.MIN_VALUE) === 0;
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
			(isNaN(e[0]) || isNaN(e[1])) && Kr(e), this.extentRevision_ = this.getRevision();
		}
		return Br(this.extent_, e);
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
		let n = Fn(e);
		if (!n) return this;
		let r = n.getUnits() == "tile-pixels" ? function(e, r, i) {
			let a = n.getExtent(), o = n.getWorldExtent(), s = Ir(o) / Ir(a);
			Ar(Io, o[0], o[3], s, -s, 0, 0, 0);
			let c = Mo(e, 0, e.length, i, Io, r), l = Pr(n, t);
			return l ? l(c, c, i) : c;
		} : Pr(n, t);
		return r && this.applyTransform(r), this;
	}
}, zo = class extends Ro {
	constructor() {
		super(), this.layout = "XY", this.stride = 2, this.flatCoordinates;
	}
	computeExtent(e) {
		return Yr(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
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
		this.stride = Vo(e), this.layout = e, this.flatCoordinates = t;
	}
	setCoordinates(e, t) {
		K();
	}
	setLayout(e, t, n) {
		let r;
		if (e) r = Vo(e);
		else {
			for (let e = 0; e < n; ++e) {
				if (t.length === 0) {
					this.layout = "XY", this.stride = 2;
					return;
				}
				t = t[0];
			}
			r = t.length, e = Bo(r);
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
			No(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
	scale(e, t, n) {
		t === void 0 && (t = e), n ||= Fr(this.getExtent());
		let r = this.getFlatCoordinates();
		if (r) {
			let i = this.getStride();
			Po(r, 0, r.length, i, e, t, n, r), this.changed();
		}
	}
	translate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			Fo(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
};
function Bo(e) {
	let t;
	return e == 2 ? t = "XY" : e == 3 ? t = "XYZ" : e == 4 && (t = "XYZM"), t;
}
function Vo(e) {
	let t;
	return e == "XY" ? t = 2 : e == "XYZ" || e == "XYM" ? t = 3 : e == "XYZM" && (t = 4), t;
}
function Ho(e, t, n) {
	let r = e.getFlatCoordinates();
	if (!r) return null;
	let i = e.getStride();
	return Mo(r, 0, r.length, i, t, n);
}
// node_modules/ol/geom/flat/area.js
function Uo(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1], s = 0, c = 0;
	for (; t < n; t += r) {
		let n = e[t] - a, r = e[t + 1] - o;
		i += c * n - s * r, s = n, c = r;
	}
	return i / 2;
}
function Wo(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Uo(e, t, o, r), t = o;
	}
	return i;
}
function Go(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Wo(e, t, o, r), t = o[o.length - 1];
	}
	return i;
}
// node_modules/ol/geom/flat/closest.js
function Ko(e, t, n, r, i, a, o) {
	let s = e[t], c = e[t + 1], l = e[n] - s, u = e[n + 1] - c, d;
	if (l === 0 && u === 0) d = t;
	else {
		let f = ((i - s) * l + (a - c) * u) / (l * l + u * u);
		if (f > 1) d = n;
		else if (f > 0) {
			for (let i = 0; i < r; ++i) o[i] = fr(e[t + i], e[n + i], f);
			o.length = r;
			return;
		} else d = t;
	}
	for (let t = 0; t < r; ++t) o[t] = e[d + t];
	o.length = r;
}
function qo(e, t, n, r, i) {
	let a = e[t], o = e[t + 1];
	for (t += r; t < n; t += r) {
		let n = e[t], r = e[t + 1], s = nr(a, o, n, r);
		s > i && (i = s), a = n, o = r;
	}
	return i;
}
function Jo(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = qo(e, t, o, r, i), t = o;
	}
	return i;
}
function Yo(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = Jo(e, t, o, r, i), t = o[o.length - 1];
	}
	return i;
}
function Xo(e, t, n, r, i, a, o, s, c, l, u) {
	if (t == n) return l;
	let d, f;
	if (i === 0) {
		if (f = nr(o, s, e[t], e[t + 1]), f < l) {
			for (d = 0; d < r; ++d) c[d] = e[t + d];
			return c.length = r, f;
		}
		return l;
	}
	u ||= [NaN, NaN];
	let p = t + r;
	for (; p < n;) if (Ko(e, p - r, p, r, o, s, u), f = nr(o, s, u[0], u[1]), f < l) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r, p += r;
	} else p += r * Math.max((Math.sqrt(f) - Math.sqrt(l)) / i | 0, 1);
	if (a && (Ko(e, n - r, t, r, o, s, u), f = nr(o, s, u[0], u[1]), f < l)) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r;
	}
	return l;
}
function Zo(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Xo(e, t, f, r, i, a, o, s, c, l, u), t = f;
	}
	return l;
}
function Qo(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Zo(e, t, f, r, i, a, o, s, c, l, u), t = f[f.length - 1];
	}
	return l;
}
// node_modules/ol/geom/flat/deflate.js
function $o(e, t, n, r) {
	for (let i = 0; i < r; ++i) e[t++] = n[i];
	return t;
}
function es(e, t, n, r) {
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (let n = 0; n < r; ++n) e[t++] = a[n];
	}
	return t;
}
function ts(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = es(e, t, n[o], r);
		i[a++] = s, t = s;
	}
	return i.length = a, i;
}
function ns(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = ts(e, t, n[o], r, i[a]);
		s.length === 0 && (s[0] = t), i[a++] = s, t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/inflate.js
function rs(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = t; o < n; o += r) i[a++] = e.slice(o, o + r);
	return i.length = a, i;
}
function is(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = rs(e, t, s, r, i[a]), t = s;
	}
	return i.length = a, i;
}
function as(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = s.length === 1 && s[0] === t ? [] : is(e, t, s, r, i[a]), t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/simplify.js
function os(e, t, n, r, i, a, o) {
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
			let n = e[t], r = e[t + 1], i = vr(n, r, s, d, f, p);
			i > o && (u = t, o = i);
		}
		o > i && (c[(u - t) / r] = 1, a + r < u && l.push(a, u), u + r < n && l.push(u, n));
	}
	for (let n = 0; n < s; ++n) c[n] && (a[o++] = e[t + n * r], a[o++] = e[t + n * r + 1]);
	return o;
}
function ss(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = os(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function cs(e, t) {
	return t * Math.round(e / t);
}
function ls(e, t, n, r, i, a, o) {
	if (t == n) return o;
	let s = cs(e[t], i), c = cs(e[t + 1], i);
	t += r, a[o++] = s, a[o++] = c;
	let l, u;
	do
		if (l = cs(e[t], i), u = cs(e[t + 1], i), t += r, t == n) return a[o++] = l, a[o++] = u, o;
	while (l == s && u == c);
	for (; t < n;) {
		let n = cs(e[t], i), d = cs(e[t + 1], i);
		if (t += r, n == l && d == u) continue;
		let f = l - s, p = u - c, m = n - s, h = d - c;
		f * h == p * m && (f < 0 && m < f || f == m || f > 0 && m > f) && (p < 0 && h < p || p == h || p > 0 && h > p) ? (l = n, u = d) : (a[o++] = l, a[o++] = u, s = l, c = u, l = n, u = d);
	}
	return a[o++] = l, a[o++] = u, o;
}
function us(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = ls(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function ds(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c], u = [];
		o = us(e, t, l, r, i, a, o, u), s.push(u), t = l[l.length - 1];
	}
	return o;
}
// node_modules/ol/geom/LinearRing.js
var fs = class e extends zo {
	constructor(e, t) {
		super(), this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, t !== void 0 && !Array.isArray(e[0]) ? this.setFlatCoordinates(t, e) : this.setCoordinates(e, t);
	}
	clone() {
		return new e(this.flatCoordinates.slice(), this.layout);
	}
	closestPointXY(e, t, n, r) {
		return r < Wr(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(qo(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Xo(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	getArea() {
		return Uo(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getCoordinates() {
		return rs(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getSimplifiedGeometryInternal(t) {
		let n = [];
		return n.length = os(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, t, n, 0), new e(n, "XY");
	}
	getType() {
		return "LinearRing";
	}
	intersectsExtent(e) {
		return rr(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 1), this.flatCoordinates ||= [], this.flatCoordinates.length = es(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
}, ps = class e extends zo {
	constructor(e, t) {
		super(), this.setCoordinates(e, t);
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout);
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		let i = this.flatCoordinates, a = nr(e, t, i[0], i[1]);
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
		return Xr(this.flatCoordinates, e);
	}
	getType() {
		return "Point";
	}
	intersectsExtent(e) {
		return Gr(e, this.flatCoordinates[0], this.flatCoordinates[1]);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 0), this.flatCoordinates ||= [], this.flatCoordinates.length = $o(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
};
// node_modules/ol/geom/flat/interiorpoint.js
function ms(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m = i[a + 1], h = [];
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (u = e[a - r], f = e[a - r + 1], s = t; s < a; s += r) d = e[s], p = e[s + 1], (m <= f && p <= m || f <= m && m <= p) && (l = (m - f) / (p - f) * (d - u) + u, h.push(l)), u = d, f = p;
	}
	let g = NaN, _ = -Infinity;
	for (h.sort(In), u = h[0], s = 1, c = h.length; s < c; ++s) {
		d = h[s];
		let i = Math.abs(d - u);
		i > _ && (l = (u + d) / 2, jr(e, t, n, r, l, m) && (g = l, _ = i)), u = d;
	}
	return isNaN(g) && (g = i[a]), o ? (o.push(g, m, _), o) : [
		g,
		m,
		_
	];
}
function hs(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		a = ms(e, t, s, r, i, 2 * o, a), t = s[s.length - 1];
	}
	return a;
}
// node_modules/ol/geom/flat/reverse.js
function gs(e, t, n, r) {
	for (; t < n - r;) {
		for (let i = 0; i < r; ++i) {
			let a = e[t + i];
			e[t + i] = e[n - r + i], e[n - r + i] = a;
		}
		t += r, n -= r;
	}
}
// node_modules/ol/geom/flat/orient.js
function _s(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		i += (n - a) * (r + o), a = n, o = r;
	}
	return i === 0 ? void 0 : i > 0;
}
function vs(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = _s(e, t, o, r);
		if (a === 0) {
			if (i && s || !i && !s) return !1;
		} else if (i && !s || !i && s) return !1;
		t = o;
	}
	return !0;
}
function ys(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (!vs(e, t, o, r, i)) return !1;
		o.length && (t = o[o.length - 1]);
	}
	return !0;
}
function bs(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = _s(e, t, o, r);
		(a === 0 ? i && s || !i && !s : i && !s || !i && s) && gs(e, t, o, r), t = o;
	}
	return t;
}
function xs(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) t = bs(e, t, n[a], r, i);
	return t;
}
function Ss(e, t) {
	let n = [], r = 0, i = 0, a;
	for (let o = 0, s = t.length; o < s; ++o) {
		let s = t[o], c = _s(e, r, s, 2);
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
var Cs = class e extends zo {
	constructor(e, t, n) {
		super(), this.ends_ = [], this.flatInteriorPointRevision_ = -1, this.flatInteriorPoint_ = null, this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, this.orientedRevision_ = -1, this.orientedFlatCoordinates_ = null, t !== void 0 && n ? (this.setFlatCoordinates(t, e), this.ends_ = n) : this.setCoordinates(e, t);
	}
	appendLinearRing(e) {
		this.flatCoordinates ? jn(this.flatCoordinates, e.getFlatCoordinates()) : this.flatCoordinates = e.getFlatCoordinates().slice(), this.ends_.push(this.flatCoordinates.length), this.changed();
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout, this.ends_.slice());
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		return r < Wr(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(Jo(this.flatCoordinates, 0, this.ends_, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Zo(this.flatCoordinates, 0, this.ends_, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	containsXY(e, t) {
		return jr(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, t);
	}
	getArea() {
		return Wo(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride);
	}
	getCoordinates(e) {
		let t;
		return e === void 0 ? t = this.flatCoordinates : (t = this.getOrientedFlatCoordinates().slice(), bs(t, 0, this.ends_, this.stride, e)), is(t, 0, this.ends_, this.stride);
	}
	getEnds() {
		return this.ends_;
	}
	getFlatInteriorPoint() {
		if (this.flatInteriorPointRevision_ != this.getRevision()) {
			let e = Fr(this.getExtent());
			this.flatInteriorPoint_ = ms(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, 0), this.flatInteriorPointRevision_ = this.getRevision();
		}
		return this.flatInteriorPoint_;
	}
	getInteriorPoint() {
		return new ps(this.getFlatInteriorPoint(), "XYM");
	}
	getLinearRingCount() {
		return this.ends_.length;
	}
	getLinearRing(e) {
		return e < 0 || this.ends_.length <= e ? null : new fs(this.flatCoordinates.slice(e === 0 ? 0 : this.ends_[e - 1], this.ends_[e]), this.layout);
	}
	getLinearRings() {
		let e = this.layout, t = this.flatCoordinates, n = this.ends_, r = [], i = 0;
		for (let a = 0, o = n.length; a < o; ++a) {
			let o = n[a], s = new fs(t.slice(i, o), e);
			r.push(s), i = o;
		}
		return r;
	}
	getOrientedFlatCoordinates() {
		if (this.orientedRevision_ != this.getRevision()) {
			let e = this.flatCoordinates;
			vs(e, 0, this.ends_, this.stride) ? this.orientedFlatCoordinates_ = e : (this.orientedFlatCoordinates_ = e.slice(), this.orientedFlatCoordinates_.length = bs(this.orientedFlatCoordinates_, 0, this.ends_, this.stride)), this.orientedRevision_ = this.getRevision();
		}
		return this.orientedFlatCoordinates_;
	}
	getSimplifiedGeometryInternal(t) {
		let n = [], r = [];
		return n.length = us(this.flatCoordinates, 0, this.ends_, this.stride, Math.sqrt(t), n, 0, r), new e(n, "XY", r);
	}
	getType() {
		return "Polygon";
	}
	intersectsExtent(e) {
		return Or(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 2), this.flatCoordinates ||= [];
		let n = ts(this.flatCoordinates, 0, e, this.stride, this.ends_);
		this.flatCoordinates.length = n.length === 0 ? 0 : n[n.length - 1], this.changed();
	}
};
function ws(e) {
	if (Rr(e)) throw Error("Cannot create polygon from empty extent");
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
	return new Cs(a, "XY", [a.length]);
}
// node_modules/ol/resolutionconstraint.js
function Ts(e, t, n, r) {
	let i = Vr(t) / n[0], a = Ir(t) / n[1];
	return r ? Math.min(e, Math.max(i, a)) : Math.min(e, Math.min(i, a));
}
function Es(e, t, n) {
	let r = Math.min(e, t);
	return r *= Math.log(1 + 50 * Math.max(0, e / t - 1)) / 50 + 1, n && (r = Math.max(r, n), r /= Math.log(1 + 50 * Math.max(0, n / e - 1)) / 50 + 1), Cr(r, n / 2, t * 2);
}
function Ds(e, t, n, r) {
	return t = t === void 0 || t, (function(i, a, o, s) {
		if (i !== void 0) {
			let c = e[0], l = e[e.length - 1], u = n ? Ts(c, n, o, !!r) : c;
			if (s) return t ? Es(i, u, l) : Cr(i, l, u);
			let d = Math.floor(Bn(e, Math.min(u, i), a));
			return e[d] > u && d < e.length - 1 ? e[d + 1] : e[d];
		}
	});
}
function Os(e, t, n, r, i, a) {
	return r = r === void 0 || r, n = n === void 0 ? 0 : n, (function(o, s, c, l) {
		if (o !== void 0) {
			let u = i ? Ts(t, i, c, !!a) : t;
			if (l) return r ? Es(o, u, n) : Cr(o, n, u);
			let d = Math.ceil(Math.log(t / u) / Math.log(e) - 1e-9), f = -s * .499999999 + .5, p = Math.floor(Math.log(t / Math.min(u, o)) / Math.log(e) + f), m = t / e ** +Math.max(d, p);
			return Cr(m, n, u);
		}
	});
}
function ks(e, t, n, r, i) {
	return n = n === void 0 || n, (function(a, o, s, c) {
		if (a !== void 0) {
			let o = r ? Ts(e, r, s, !!i) : e;
			return !n || !c ? Cr(a, t, o) : Es(a, o, t);
		}
	});
}
// node_modules/ol/rotationconstraint.js
function As(e) {
	if (e !== void 0) return 0;
}
function js(e) {
	if (e !== void 0) return e;
}
function Ms(e) {
	let t = 2 * Math.PI / e;
	return (function(e, n) {
		if (n) return e;
		if (e !== void 0) return e = Math.floor(e / t + .5) * t, e;
	});
}
function Ns(e) {
	let t = e === void 0 ? or(5) : e;
	return (function(e, n) {
		return n || e === void 0 ? e : Math.abs(e) <= t ? 0 : e;
	});
}
// node_modules/ol/View.js
var Ps = 0, Fs = class extends Sn {
	constructor(e) {
		super(), this.on, this.once, this.un, e = Object.assign({}, e), this.hints_ = [0, 0], this.animations_ = [], this.updateAnimationKey_, this.projection_ = cr(e.projection, "EPSG:3857"), this.viewportSize_ = [100, 100], this.targetCenter_ = null, this.targetResolution_, this.targetRotation_, this.nextCenter_ = null, this.nextResolution_, this.nextRotation_, this.cancelAnchor_ = void 0, e.projection && W(), e.center && (e.center = En(e.center, this.projection_)), e.extent && (e.extent = An(e.extent, this.projection_)), this.applyOptions_(e);
	}
	applyOptions_(e) {
		let t = Object.assign({}, e);
		for (let e in ko) delete t[e];
		this.setProperties(t, !0);
		let n = Rs(e);
		this.maxResolution_ = n.maxResolution, this.minResolution_ = n.minResolution, this.zoomFactor_ = n.zoomFactor, this.resolutions_ = e.resolutions, this.padding_ = e.padding, this.minZoom_ = n.minZoom;
		let r = Ls(e), i = n.constraint, a = zs(e);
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
			n.center && (n = Object.assign({}, n), n.center = En(n.center, this.getProjection())), n.anchor && (n = Object.assign({}, n), n.anchor = En(n.anchor, this.getProjection())), t[e] = n;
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
			n && Is(n, !0);
			return;
		}
		let i = Date.now(), a = this.targetCenter_.slice(), o = this.targetResolution_, s = this.targetRotation_, c = [];
		for (; r < t; ++r) {
			let e = arguments[r], t = {
				start: i,
				complete: !1,
				anchor: e.anchor,
				duration: e.duration === void 0 ? 1e3 : e.duration,
				easing: e.easing || Yn,
				callback: n
			};
			if (e.center && (t.sourceCenter = a, t.targetCenter = e.center.slice(), a = t.targetCenter), e.zoom === void 0 ? e.resolution && (t.sourceResolution = o, t.targetResolution = e.resolution, o = t.targetResolution) : (t.sourceResolution = o, t.targetResolution = this.getResolutionForZoom(e.zoom), o = t.targetResolution), e.rotation !== void 0) {
				t.sourceRotation = s;
				let n = Dr(e.rotation - s + Math.PI, 2 * Math.PI) - Math.PI;
				t.targetRotation = s + n, s = t.targetRotation;
			}
			Bs(t) ? t.complete = !0 : i += t.duration, c.push(t);
		}
		this.animations_.push(c), this.setHint(Oo.ANIMATING, 1), this.updateAnimations_();
	}
	getAnimating() {
		return this.hints_[Oo.ANIMATING] > 0;
	}
	getInteracting() {
		return this.hints_[Oo.INTERACTING] > 0;
	}
	cancelAnimations() {
		this.setHint(Oo.ANIMATING, -this.hints_[Oo.ANIMATING]);
		let e;
		for (let t = 0, n = this.animations_.length; t < n; ++t) {
			let n = this.animations_[t];
			if (n[0].callback && Is(n[0].callback, !1), !e) for (let t = 0, r = n.length; t < r; ++t) {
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
					let e = c === 1 ? Dr(a.targetRotation + Math.PI, 2 * Math.PI) - Math.PI : a.sourceRotation + c * (a.targetRotation - a.sourceRotation);
					if (a.anchor) {
						let t = this.constraints_.rotation(e, !0);
						this.targetCenter_ = this.calculateCenterRotate(t, a.anchor);
					}
					this.nextRotation_ = a.targetRotation, this.targetRotation_ = e;
				}
				if (this.applyTargetState_(!0), t = !0, !a.complete) break;
			}
			if (i) {
				this.animations_[n] = null, this.setHint(Oo.ANIMATING, -1), this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
				let e = r[0].callback;
				e && Is(e, !0);
			}
		}
		this.animations_ = this.animations_.filter(Boolean), t && this.updateAnimationKey_ === void 0 && (this.updateAnimationKey_ = requestAnimationFrame(this.updateAnimations_.bind(this)));
	}
	calculateCenterRotate(e, t) {
		let n, r = this.getCenterInternal();
		return r !== void 0 && (n = [r[0] - t[0], r[1] - t[1]], hr(n, e - this.getRotation()), vn(n, t)), n;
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
		return e && kn(e, this.getProjection());
	}
	getCenterInternal() {
		return this.get(ko.CENTER);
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
		return Wn(t, this.getProjection());
	}
	calculateExtentInternal(e) {
		e ||= this.getViewportSizeMinusPadding_();
		let t = this.getCenterInternal();
		ir(t, "The view center is not defined");
		let n = this.getResolution();
		ir(n !== void 0, "The view resolution is not defined");
		let r = this.getRotation();
		return ir(r !== void 0, "The view rotation is not defined"), Lr(t, n, r, e);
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
		return this.get(ko.RESOLUTION);
	}
	getResolutions() {
		return this.resolutions_;
	}
	getResolutionForExtent(e, t) {
		return this.getResolutionForExtentInternal(An(e, this.getProjection()), t);
	}
	getResolutionForExtentInternal(e, t) {
		t ||= this.getViewportSizeMinusPadding_();
		let n = Vr(e) / t[0], r = Ir(e) / t[1];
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
		return this.get(ko.ROTATION);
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
			r = Vs(r, this.getViewportSize_(), [e[0] / 2 + i[3], e[1] / 2 + i[0]], t, n);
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
			let i = Bn(this.resolutions_, e, 1);
			t = i, n = this.resolutions_[i], r = i == this.resolutions_.length - 1 ? 2 : n / this.resolutions_[i + 1];
		} else n = this.maxResolution_, r = this.zoomFactor_;
		return t + Math.log(n / e) / Math.log(r);
	}
	getResolutionForZoom(e) {
		if (this.resolutions_?.length) {
			if (this.resolutions_.length === 1) return this.resolutions_[0];
			let t = Cr(Math.floor(e), 0, this.resolutions_.length - 2), n = this.resolutions_[t] / this.resolutions_[t + 1];
			return this.resolutions_[t] / n ** +Cr(e - t, 0, 1);
		}
		return this.maxResolution_ / this.zoomFactor_ ** +(e - this.minZoom_);
	}
	fit(e, t) {
		let n;
		if (ir(Array.isArray(e) || typeof e.getSimplifiedGeometry == "function", "Invalid extent or geometry provided as `geometry`"), Array.isArray(e)) ir(!Rr(e), "Cannot fit empty extent provided as `geometry`"), n = ws(An(e, this.getProjection()));
		else if (e.getType() === "Circle") {
			let t = An(e.getExtent(), this.getProjection());
			n = ws(t), n.rotate(this.getRotation(), Fr(t));
		} else {
			let t = Kn();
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
		let c = this.getRotation(), l = Math.sin(c), u = Math.cos(c), d = Fr(o);
		d[0] += (r[1] - r[3]) / 2 * s, d[1] += (r[0] - r[2]) / 2 * s;
		let f = d[0] * u - d[1] * l, p = d[1] * u + d[0] * l, m = this.getConstrainedCenter([f, p], s), h = t.callback ? t.callback : ur;
		t.duration === void 0 ? (this.targetResolution_ = s, this.targetCenter_ = m, this.applyTargetState_(!1, !0), Is(h, !0)) : this.animateInternal({
			resolution: s,
			center: m,
			duration: t.duration,
			easing: t.easing
		}, h);
	}
	centerOn(e, t, n) {
		this.centerOnInternal(En(e, this.getProjection()), t, n);
	}
	centerOnInternal(e, t, n) {
		this.setCenterInternal(Vs(e, t, n, this.getResolution(), this.getRotation()));
	}
	calculateCenterShift(e, t, n, r) {
		let i, a = this.padding_;
		if (a && e) {
			let o = this.getViewportSizeMinusPadding_(-n), s = Vs(e, r, [o[0] / 2 + a[3], o[1] / 2 + a[0]], t, n);
			i = [e[0] - s[0], e[1] - s[1]];
		}
		return i;
	}
	isDef() {
		return !!this.getCenterInternal() && this.getResolution() !== void 0;
	}
	adjustCenter(e) {
		let t = kn(this.targetCenter_, this.getProjection());
		this.setCenter([t[0] + e[0], t[1] + e[1]]);
	}
	adjustCenterInternal(e) {
		let t = this.targetCenter_;
		this.setCenterInternal([t[0] + e[0], t[1] + e[1]]);
	}
	adjustResolution(e, t) {
		t &&= En(t, this.getProjection()), this.adjustResolutionInternal(e, t);
	}
	adjustResolutionInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.getViewportSize_(this.getRotation()), i = this.constraints_.resolution(this.targetResolution_ * e, 0, r, n);
		t && (this.targetCenter_ = this.calculateCenterZoom(i, t)), this.targetResolution_ *= e, this.applyTargetState_();
	}
	adjustZoom(e, t) {
		this.adjustResolution(this.zoomFactor_ ** +-e, t);
	}
	adjustRotation(e, t) {
		t &&= En(t, this.getProjection()), this.adjustRotationInternal(e, t);
	}
	adjustRotationInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.constraints_.rotation(this.targetRotation_ + e, n);
		t && (this.targetCenter_ = this.calculateCenterRotate(r, t)), this.targetRotation_ += e, this.applyTargetState_();
	}
	setCenter(e) {
		this.setCenterInternal(e && En(e, this.getProjection()));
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
		this.get(ko.ROTATION) !== r && this.set(ko.ROTATION, r), this.get(ko.RESOLUTION) !== a && (this.set(ko.RESOLUTION, a), this.set("zoom", this.getZoom(), !0)), o && this.get(ko.CENTER) && Tr(this.get(ko.CENTER), o) || this.set(ko.CENTER, o), this.getAnimating() && !e && this.cancelAnimations(), this.cancelAnchor_ = void 0;
	}
	resolveConstraints(e, t, n) {
		e = e === void 0 ? 200 : e;
		let r = t || 0, i = this.constraints_.rotation(this.targetRotation_), a = this.getViewportSize_(i), o = this.constraints_.resolution(this.targetResolution_, r, a), s = this.constraints_.center(this.targetCenter_, o, a, !1, this.calculateCenterShift(this.targetCenter_, o, i, a));
		e === 0 && !this.cancelAnchor_ ? (this.targetResolution_ = o, this.targetRotation_ = i, this.targetCenter_ = s, this.applyTargetState_()) : (n ||= e === 0 ? this.cancelAnchor_ : void 0, this.cancelAnchor_ = void 0, this.getResolution() === o && this.getRotation() === i && this.getCenterInternal() && Tr(this.getCenterInternal(), s) || (this.getAnimating() && this.cancelAnimations(), this.animateInternal({
			rotation: i,
			center: s,
			resolution: o,
			duration: e,
			easing: Jn,
			anchor: n
		})));
	}
	beginInteraction() {
		this.resolveConstraints(0), this.setHint(Oo.INTERACTING, 1);
	}
	endInteraction(e, t, n) {
		n &&= En(n, this.getProjection()), this.endInteractionInternal(e, t, n);
	}
	endInteractionInternal(e, t, n) {
		this.getInteracting() && (this.setHint(Oo.INTERACTING, -1), this.resolveConstraints(e, t, n));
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
function Is(e, t) {
	setTimeout(function() {
		e(t);
	}, 0);
}
function Ls(e) {
	if (e.extent !== void 0) {
		let t = e.smoothExtentConstraint === void 0 || e.smoothExtentConstraint;
		return Ao(e.extent, e.constrainOnlyCenter, t);
	}
	let t = cr(e.projection, "EPSG:3857");
	if (e.multiWorld !== !0 && t.isGlobal()) {
		let e = t.getExtent().slice();
		return e[0] = -Infinity, e[2] = Infinity, Ao(e, !1, !1);
	}
	return jo;
}
function Rs(e) {
	let t, n, r, i = e.minZoom === void 0 ? Ps : e.minZoom, a = e.maxZoom === void 0 ? 28 : e.maxZoom, o = e.zoomFactor === void 0 ? 2 : e.zoomFactor, s = e.multiWorld !== void 0 && e.multiWorld, c = e.smoothResolutionConstraint === void 0 || e.smoothResolutionConstraint, l = e.showFullExtent !== void 0 && e.showFullExtent, u = cr(e.projection, "EPSG:3857"), d = u.getExtent(), f = e.constrainOnlyCenter, p = e.extent;
	if (!s && !p && u.isGlobal() && (f = !1, p = d), e.resolutions !== void 0) {
		let o = e.resolutions;
		n = o[i], r = o[a] === void 0 ? o[o.length - 1] : o[a], t = e.constrainResolution ? Ds(o, c, !f && p, l) : ks(n, r, c, !f && p, l);
	} else {
		let s = (d ? Math.max(Vr(d), Ir(d)) : 360 * yr.degrees / u.getMetersPerUnit()) / 256 / 2 ** Ps, m = s / 2 ** 28;
		n = e.maxResolution, n === void 0 ? n = s / o ** +i : i = 0, r = e.minResolution, r === void 0 && (r = e.maxZoom === void 0 ? m : e.maxResolution === void 0 ? s / o ** +a : n / o ** +a), a = i + Math.floor(Math.log(n / r) / Math.log(o)), r = n / o ** +(a - i), t = e.constrainResolution ? Os(o, n, r, c, !f && p, l) : ks(n, r, c, !f && p, l);
	}
	return {
		constraint: t,
		maxResolution: n,
		minResolution: r,
		minZoom: i,
		zoomFactor: o
	};
}
function zs(e) {
	if (e.enableRotation === void 0 || e.enableRotation) {
		let t = e.constrainRotation;
		return t === void 0 || t === !0 ? Ns() : t === !1 ? js : typeof t == "number" ? Ms(t) : js;
	}
	return As;
}
function Bs(e) {
	return !(e.sourceCenter && e.targetCenter && !Tr(e.sourceCenter, e.targetCenter) || e.sourceResolution !== e.targetResolution || e.sourceRotation !== e.targetRotation);
}
function Vs(e, t, n, r, i) {
	let a = Math.cos(-i), o = Math.sin(-i), s = e[0] * a - e[1] * o, c = e[1] * a + e[0] * o;
	return s += (t[0] / 2 - n[0]) * r, c += (n[1] - t[1] / 2) * r, o = -o, [s * a - c * o, c * a + s * o];
}
// node_modules/ol/css.js
var Hs = "ol-hidden", Us = "ol-selectable", Ws = "ol-unselectable", Gs = "ol-control", Ks = "ol-collapsed", qs = /* @__PURE__ */ RegExp("^\\s*(?=(?:(?:[-a-z]+\\s*){0,2}(italic|oblique))?)(?=(?:(?:[-a-z]+\\s*){0,2}(small-caps))?)(?=(?:(?:[-a-z]+\\s*){0,2}(bold(?:er)?|lighter|[1-9]00 ))?)(?:(?:normal|\\1|\\2|\\3)\\s*){0,3}((?:xx?-)?(?:small|large)|medium|smaller|larger|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx]))(?:\\s*\\/\\s*(normal|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx])?))?\\s*([-,\\\"\\'\\sa-z0-9]+?)\\s*$", "i"), Js = [
	"style",
	"variant",
	"weight",
	"size",
	"lineHeight",
	"family"
], Ys = {
	normal: 400,
	bold: 700
}, Xs = function(e) {
	let t = e.match(qs);
	if (!t) return null;
	let n = {
		lineHeight: "normal",
		size: "1.2em",
		style: "normal",
		weight: "400",
		variant: "normal"
	};
	for (let e = 0, r = Js.length; e < r; ++e) {
		let r = t[e + 1];
		r !== void 0 && (n[Js[e]] = typeof r == "string" ? r.trim() : r);
	}
	return isNaN(Number(n.weight)) && n.weight in Ys && (n.weight = Ys[n.weight]), n.families = n.family.split(/,\s?/).map((e) => e.trim().replace(/^['"]|['"]$/g, "")), n;
}, Zs = class extends Sn {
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
		for (let e = 0, t = this.listenerKeys.length; e < t; ++e) Gn(this.listenerKeys[e]);
		if (this.listenerKeys.length = 0, this.map_ = e, e) {
			let t = this.target_ ?? e.getOverlayContainerStopEvent();
			this.element && t && t.appendChild(this.element), this.render !== ur && this.listenerKeys.push(U(e, So.POSTRENDER, this.render, this)), e.render();
		}
	}
	render(e) {}
	setTarget(e) {
		this.target_ = typeof e == "string" ? document.getElementById(e) : e;
	}
}, Qs = class extends Zs {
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
		this.toggleButton_ = document.createElement("button"), this.toggleButton_.setAttribute("type", "button"), this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)), this.toggleButton_.title = n, this.toggleButton_.appendChild(s), this.toggleButton_.addEventListener(G.CLICK, this.handleClick_.bind(this), !1);
		let c = t + " " + Ws + " " + Gs + (this.collapsed_ && this.collapsible_ ? " " + Ks : "") + (this.collapsible_ ? "" : " ol-uncollapsible"), l = this.element;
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
		let n = await Promise.all(this.collectSourceAttributions_(e).map((e) => lr(() => e))), r = n.length > 0;
		if (this.renderedVisible_ != r && (t.style.display = r ? "" : "none", this.renderedVisible_ = r), !Dn(n, this.renderedAttributions_)) {
			_r(this.ulElement_);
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
		e && (e.classList.toggle(Ks), this.collapsed_ ? ar(this.collapseLabel_, this.label_) : ar(this.label_, this.collapseLabel_), this.collapsed_ = !this.collapsed_, this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)));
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
}, $s = class extends Zs {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		});
		let t = e.className === void 0 ? "ol-rotate" : e.className, n = e.label === void 0 ? "⇧" : e.label, r = e.compassClassName === void 0 ? "ol-compass" : e.compassClassName;
		this.label_, typeof n == "string" ? (this.label_ = document.createElement("span"), this.label_.className = r, this.label_.textContent = n) : (this.label_ = n, this.label_.classList.add(r));
		let i = e.tipLabel ? e.tipLabel : "Reset rotation", a = document.createElement("button");
		a.className = t + "-reset", a.setAttribute("type", "button"), a.title = i, a.appendChild(this.label_), a.addEventListener(G.CLICK, this.handleClick_.bind(this), !1);
		let o = t + " " + Ws + " " + Gs, s = this.element;
		s.className = o, s.appendChild(a), this.callResetNorth_ = e.resetNorth ? e.resetNorth : void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.autoHide_ = e.autoHide === void 0 || e.autoHide, this.rotation_ = void 0, this.autoHide_ && this.element.classList.add(Hs);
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
			easing: Jn
		}) : t.setRotation(0));
	}
	render(e) {
		let t = e.frameState;
		if (!t) return;
		let n = t.viewState.rotation;
		if (n != this.rotation_) {
			let e = "rotate(" + n + "rad)", t = this.element;
			if (this.autoHide_ && t) {
				let e = t.classList.contains(Hs);
				!e && n === 0 ? t.classList.add(Hs) : e && n !== 0 && t.classList.remove(Hs);
			}
			this.label_.style.transform = e;
		}
		this.rotation_ = n;
	}
}, ec = class extends Zs {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			target: e.target
		});
		let t = e.className === void 0 ? "ol-zoom" : e.className, n = e.delta === void 0 ? 1 : e.delta, r = e.zoomInClassName === void 0 ? t + "-in" : e.zoomInClassName, i = e.zoomOutClassName === void 0 ? t + "-out" : e.zoomOutClassName, a = e.zoomInLabel === void 0 ? "+" : e.zoomInLabel, o = e.zoomOutLabel === void 0 ? "–" : e.zoomOutLabel, s = e.zoomInTipLabel === void 0 ? "Zoom in" : e.zoomInTipLabel, c = e.zoomOutTipLabel === void 0 ? "Zoom out" : e.zoomOutTipLabel, l = document.createElement("button");
		l.className = r, l.setAttribute("type", "button"), l.title = s, l.appendChild(typeof a == "string" ? document.createTextNode(a) : a), l.addEventListener(G.CLICK, this.handleClick_.bind(this, n), !1);
		let u = document.createElement("button");
		u.className = i, u.setAttribute("type", "button"), u.title = c, u.appendChild(typeof o == "string" ? document.createTextNode(o) : o), u.addEventListener(G.CLICK, this.handleClick_.bind(this, -n), !1);
		let d = t + " " + Ws + " " + Gs, f = this.element;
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
				easing: Jn
			})) : n.setZoom(t);
		}
	}
};
// node_modules/ol/control/defaults.js
function tc(e) {
	e ||= {};
	let t = new go();
	return (e.zoom === void 0 || e.zoom) && t.push(new ec(e.zoomOptions)), (e.rotate === void 0 || e.rotate) && t.push(new $s(e.rotateOptions)), (e.attribution === void 0 || e.attribution) && t.push(new Qs(e.attributionOptions)), t;
}
// node_modules/ol/interaction/Property.js
var nc = { ACTIVE: "active" }, rc = class extends Sn {
	constructor(e) {
		super(), this.on, this.once, this.un, e && e.handleEvent && (this.handleEvent = e.handleEvent), this.map_ = null, this.setActive(!0);
	}
	getActive() {
		return this.get(nc.ACTIVE);
	}
	getMap() {
		return this.map_;
	}
	handleEvent(e) {
		return !0;
	}
	setActive(e) {
		this.set(nc.ACTIVE, e);
	}
	setMap(e) {
		this.map_ = e;
	}
};
function ic(e, t, n) {
	let r = e.getCenterInternal();
	if (r) {
		let i = [r[0] + t[0], r[1] + t[1]];
		e.animateInternal({
			duration: n === void 0 ? 250 : n,
			easing: zn,
			center: e.getConstrainedCenter(i)
		});
	}
}
function ac(e, t, n, r) {
	let i = e.getZoom();
	if (i === void 0) return;
	let a = e.getConstrainedZoom(i + t);
	if (a === void 0) return;
	let o = e.getResolutionForZoom(a);
	o !== void 0 && (e.getAnimating() && e.cancelAnimations(), e.animate({
		resolution: o,
		anchor: n,
		duration: r === void 0 ? 250 : r,
		easing: Jn
	}));
}
// node_modules/ol/interaction/DoubleClickZoom.js
var oc = class extends rc {
	constructor(e) {
		super(), e ||= {}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == yo.DBLCLICK) {
			let n = e.originalEvent, r = e.map, i = e.coordinate, a = n.shiftKey ? -this.delta_ : this.delta_;
			ac(r.getView(), a, i, this.duration_), n.preventDefault(), t = !0;
		}
		return !t;
	}
};
// node_modules/ol/events/condition.js
function sc(e) {
	let t = arguments;
	return function(e) {
		let n = !0;
		for (let r = 0, i = t.length; r < i && (n &&= t[r](e), n); ++r);
		return n;
	};
}
var cc = function(e) {
	let t = e.originalEvent;
	return t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, lc = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !1;
	let n = t.getRootNode(), r = e.map.getOwnerDocument().activeElement;
	return n instanceof ShadowRoot ? n.host.contains(r) : t.contains(r);
}, uc = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !0;
	let n = t.getRootNode();
	return !(n instanceof ShadowRoot ? n.host : t).hasAttribute("tabindex") || lc(e);
}, dc = Rn, fc = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.button == 0 && !(Mr && Nr && t.ctrlKey);
}, pc = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && !t.shiftKey;
}, mc = function(e) {
	let t = e.originalEvent;
	return Nr ? t.metaKey : t.ctrlKey;
}, hc = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, gc = function(e) {
	let t = e.originalEvent, n = t.target.tagName;
	return n !== "INPUT" && n !== "SELECT" && n !== "TEXTAREA" && !t.target.isContentEditable;
}, _c = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.pointerType == "mouse";
}, vc = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.isPrimary && t.button === 0;
}, yc = class extends rc {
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
			if (e.type == yo.POINTERDRAG) this.handleDragEvent(e), e.originalEvent.preventDefault();
			else if (e.type == yo.POINTERUP) {
				let t = this.handleUpEvent(e);
				this.handlingDownUpSequence = t && this.targetPointers.length > 0;
			}
		} else if (e.type == yo.POINTERDOWN) {
			let n = this.handleDownEvent(e);
			this.handlingDownUpSequence = n, t = this.stopDown(n);
		} else e.type == yo.POINTERMOVE && this.handleMoveEvent(e);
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
function bc(e) {
	let t = e.length, n = 0, r = 0;
	for (let i = 0; i < t; i++) n += e[i].clientX, r += e[i].clientY;
	return {
		clientX: n / t,
		clientY: r / t
	};
}
// node_modules/ol/interaction/DragPan.js
var xc = class extends yc {
	constructor(e) {
		super({ stopDown: wn }), e ||= {}, this.kinetic_ = e.kinetic, this.lastCentroid = null, this.lastPointersCount_, this.panning_ = !1;
		let t = e.condition ? e.condition : sc(pc, vc);
		this.condition_ = e.onFocusOnly ? sc(uc, t) : t, this.noKinetic_ = !1;
	}
	handleDragEvent(e) {
		let t = e.map;
		this.panning_ || (this.panning_ = !0, t.getView().beginInteraction());
		let n = this.targetPointers, r = t.getEventPixel(bc(n));
		if (n.length == this.lastPointersCount_) {
			if (this.kinetic_ && this.kinetic_.update(r[0], r[1]), this.lastCentroid) {
				let t = [this.lastCentroid[0] - r[0], r[1] - this.lastCentroid[1]], n = e.map.getView(), i = n.getResolution();
				i !== void 0 && (xr(t, i), hr(t, n.getRotation()), n.adjustCenterInternal(t));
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
						easing: Jn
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
}, Sc = class extends yc {
	constructor(e) {
		e ||= {}, super({ stopDown: wn }), this.condition_ = e.condition ? e.condition : cc, this.lastAngle_ = void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		if (!_c(e)) return;
		let t = e.map, n = t.getView();
		if (n.getConstraints().rotation === As) return;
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
		return !_c(e) || (e.map.getView().endInteraction(this.duration_), !1);
	}
	handleDownEvent(e) {
		return _c(e) && fc(e) && this.condition_(e) ? (e.map.getView().beginInteraction(), this.lastAngle_ = void 0, !0) : !1;
	}
}, Cc = class extends bn {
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
		this.geometry_ ? this.geometry_.setCoordinates([o]) : this.geometry_ = new Cs([o]);
	}
	getGeometry() {
		return this.geometry_;
	}
}, wc = {
	BOXSTART: "boxstart",
	BOXDRAG: "boxdrag",
	BOXEND: "boxend",
	BOXCANCEL: "boxcancel"
}, Tc = class extends Tn {
	constructor(e, t, n) {
		super(e), this.coordinate = t, this.mapBrowserEvent = n;
	}
}, Ec = class extends yc {
	constructor(e) {
		super(), this.on, this.once, this.un, e ??= {}, this.box_ = new Cc(e.className || "ol-dragbox"), this.minArea_ = e.minArea ?? 64, e.onBoxEnd && (this.onBoxEnd = e.onBoxEnd), this.startPixel_ = null, this.condition_ = e.condition ?? fc, this.boxEndCondition_ = e.boxEndCondition ?? this.defaultBoxEndCondition;
	}
	defaultBoxEndCondition(e, t, n) {
		let r = n[0] - t[0], i = n[1] - t[1];
		return r * r + i * i >= this.minArea_;
	}
	getGeometry() {
		return this.box_.getGeometry();
	}
	handleDragEvent(e) {
		this.startPixel_ && (this.box_.setPixels(this.startPixel_, e.pixel), this.dispatchEvent(new Tc(wc.BOXDRAG, e.coordinate, e)));
	}
	handleUpEvent(e) {
		if (!this.startPixel_) return !1;
		let t = this.boxEndCondition_(e, this.startPixel_, e.pixel);
		return t && this.onBoxEnd(e), this.dispatchEvent(new Tc(t ? wc.BOXEND : wc.BOXCANCEL, e.coordinate, e)), this.box_.setMap(null), this.startPixel_ = null, !1;
	}
	handleDownEvent(e) {
		return this.condition_(e) ? (this.startPixel_ = e.pixel, this.box_.setMap(e.map), this.box_.setPixels(this.startPixel_, this.startPixel_), this.dispatchEvent(new Tc(wc.BOXSTART, e.coordinate, e)), !0) : !1;
	}
	onBoxEnd(e) {}
	setActive(e) {
		e || (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new Tc(wc.BOXCANCEL, this.startPixel_, null)), null)), super.setActive(e);
	}
	setMap(e) {
		this.getMap() && (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new Tc(wc.BOXCANCEL, this.startPixel_, null)), null)), super.setMap(e);
	}
}, Dc = class extends Ec {
	constructor(e) {
		e ||= {};
		let t = e.condition ? e.condition : hc;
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
			easing: Jn
		});
	}
}, Oc = {
	LEFT: "ArrowLeft",
	UP: "ArrowUp",
	RIGHT: "ArrowRight",
	DOWN: "ArrowDown"
}, kc = class extends rc {
	constructor(e) {
		super(), e ||= {}, this.defaultCondition_ = function(e) {
			return pc(e) && gc(e);
		}, this.condition_ = e.condition === void 0 ? this.defaultCondition_ : e.condition, this.duration_ = e.duration === void 0 ? 100 : e.duration, this.pixelDelta_ = e.pixelDelta === void 0 ? 128 : e.pixelDelta;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == G.KEYDOWN) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r == Oc.DOWN || r == Oc.LEFT || r == Oc.RIGHT || r == Oc.UP)) {
				let i = e.map.getView(), a = i.getResolution();
				if (a === void 0) return !0;
				let o = a * this.pixelDelta_, s = 0, c = 0;
				r == Oc.DOWN ? c = -o : r == Oc.LEFT ? s = -o : r == Oc.RIGHT ? s = o : c = o;
				let l = [s, c];
				hr(l, i.getRotation()), ic(i, l, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, Ac = class extends rc {
	constructor(e) {
		super(), e ||= {}, this.condition_ = e.condition ? e.condition : function(e) {
			return !mc(e) && gc(e);
		}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 100 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == G.KEYDOWN || e.type == G.KEYPRESS) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r === "+" || r === "-")) {
				let i = e.map, a = r === "+" ? this.delta_ : -this.delta_;
				ac(i.getView(), a, void 0, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, jc = 40, Mc = 300, Nc = 3, Pc = class extends rc {
	constructor(e) {
		e ||= {}, super(e), this.totalDelta_ = 0, this.lastDelta_ = 0, this.maxDelta_ = e.maxDelta === void 0 ? 1 : e.maxDelta, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.timeout_ = e.timeout === void 0 ? 80 : e.timeout, this.useAnchor_ = e.useAnchor === void 0 || e.useAnchor, this.constrainResolution_ = e.constrainResolution !== void 0 && e.constrainResolution;
		let t = e.condition ? e.condition : dc;
		this.condition_ = e.onFocusOnly ? sc(uc, t) : t, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_, this.mode_ = void 0, this.trackpadEventGap_ = 400, this.trackpadTimeoutId_, this.deltaPerZoom_ = 300;
	}
	endInteraction_() {
		this.trackpadTimeoutId_ = void 0;
		let e = this.getMap();
		if (!e) return;
		let t = e.getView(), n = this.lastDelta_ ? this.lastDelta_ > 0 ? 1 : -1 : 0;
		t.endInteraction(this.constrainResolution_ || t.getConstrainResolution() ? 100 : void 0, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0);
	}
	handleEvent(e) {
		if (!this.condition_(e) || e.type !== G.WHEEL) return !0;
		let t = e.map, n = e.originalEvent;
		n.preventDefault();
		let r = n.ctrlKey && !e.ctrlKey;
		this.useAnchor_ && (this.lastAnchor_ = e.pixel);
		let i = n.deltaY;
		switch (n.deltaMode) {
			case WheelEvent.DOM_DELTA_LINE:
				i *= jc;
				break;
			case WheelEvent.DOM_DELTA_PAGE: i *= Mc;
		}
		if (i === 0) return !1;
		this.lastDelta_ = i;
		let a = Date.now();
		this.startTime_ === void 0 && (this.startTime_ = a), (!this.mode_ || a - this.startTime_ > this.trackpadEventGap_) && (this.mode_ = Math.abs(i) < 4 ? "trackpad" : "wheel");
		let o = t.getView();
		if (this.mode_ === "trackpad") return this.trackpadTimeoutId_ ? clearTimeout(this.trackpadTimeoutId_) : (o.getAnimating() && o.cancelAnimations(), o.beginInteraction()), this.trackpadTimeoutId_ = setTimeout(this.endInteraction_.bind(this), this.timeout_), r && (i *= Nc), o.adjustZoom(-i / this.deltaPerZoom_, this.lastAnchor_ ? t.getCoordinateFromPixel(this.lastAnchor_) : void 0), this.startTime_ = a, !1;
		this.totalDelta_ += i;
		let s = Math.max(this.timeout_ - (a - this.startTime_), 0);
		return clearTimeout(this.timeoutId_), this.timeoutId_ = setTimeout(this.handleWheelZoom_.bind(this, t), s), !1;
	}
	handleWheelZoom_(e) {
		let t = e.getView();
		t.getAnimating() && t.cancelAnimations();
		let n = -Cr(this.totalDelta_, -this.maxDelta_ * this.deltaPerZoom_, this.maxDelta_ * this.deltaPerZoom_) / this.deltaPerZoom_;
		(t.getConstrainResolution() || this.constrainResolution_) && (n = n ? n > 0 ? 1 : -1 : 0), ac(t, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0, this.duration_), this.mode_ = void 0, this.totalDelta_ = 0, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_ = void 0;
	}
	setMouseAnchor(e) {
		this.useAnchor_ = e, e || (this.lastAnchor_ = null);
	}
}, Fc = class extends yc {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= wn, super(t), this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.threshold_ = e.threshold === void 0 ? .3 : e.threshold, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		let t = 0, n = this.targetPointers[0], r = this.targetPointers[1], i = Math.atan2(r.clientY - n.clientY, r.clientX - n.clientX);
		if (this.lastAngle_ !== void 0) {
			let e = i - this.lastAngle_;
			this.rotationDelta_ += e, !this.rotating_ && Math.abs(this.rotationDelta_) > this.threshold_ && (this.rotating_ = !0), t = e;
		}
		this.lastAngle_ = i;
		let a = e.map, o = a.getView();
		o.getConstraints().rotation !== As && (this.anchor_ = a.getCoordinateFromPixelInternal(a.getEventPixel(bc(this.targetPointers))) ?? null, this.rotating_ && (a.render(), o.adjustRotationInternal(t, this.anchor_ ?? void 0)));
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
}, Ic = class extends yc {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= wn, super(t), this.anchor_ = null, this.duration_ = e.duration === void 0 ? 400 : e.duration, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1;
	}
	handleDragEvent(e) {
		let t = 1, n = this.targetPointers[0], r = this.targetPointers[1], i = n.clientX - r.clientX, a = n.clientY - r.clientY, o = Math.sqrt(i * i + a * a);
		this.lastDistance_ !== void 0 && (t = this.lastDistance_ / o), this.lastDistance_ = o;
		let s = e.map, c = s.getView();
		t != 1 && (this.lastScaleDelta_ = t), this.anchor_ = s.getCoordinateFromPixelInternal(s.getEventPixel(bc(this.targetPointers))) ?? null, s.render(), c.adjustResolutionInternal(t, this.anchor_ ?? void 0);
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
function Lc(e) {
	e ||= {};
	let t = new go(), n = new fo(-.005, .05, 100);
	return (e.altShiftDragRotate === void 0 || e.altShiftDragRotate) && t.push(new Sc()), (e.doubleClickZoom === void 0 || e.doubleClickZoom) && t.push(new oc({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	})), (e.dragPan === void 0 || e.dragPan) && t.push(new xc({
		onFocusOnly: e.onFocusOnly,
		kinetic: n
	})), (e.pinchRotate === void 0 || e.pinchRotate) && t.push(new Fc()), (e.pinchZoom === void 0 || e.pinchZoom) && t.push(new Ic({ duration: e.zoomDuration })), (e.keyboard === void 0 || e.keyboard) && (t.push(new kc()), t.push(new Ac({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	}))), (e.mouseWheelZoom === void 0 || e.mouseWheelZoom) && t.push(new Pc({
		onFocusOnly: e.onFocusOnly,
		duration: e.zoomDuration
	})), (e.shiftDragZoom === void 0 || e.shiftDragZoom) && t.push(new Dc({ duration: e.zoomDuration })), t;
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
}, Rc = class extends Sn {
	constructor(e) {
		super(), this.on, this.once, this.un, this.background_ = e.background;
		let t = Object.assign({}, e);
		typeof e.properties == "object" && (delete t.properties, Object.assign(t, e.properties)), t[q.OPACITY] = e.opacity === void 0 ? 1 : e.opacity, ir(typeof t[q.OPACITY] == "number", "Layer opacity must be a number"), t[q.VISIBLE] = e.visible === void 0 || e.visible, t[q.Z_INDEX] = e.zIndex, t[q.MAX_RESOLUTION] = e.maxResolution === void 0 ? Infinity : e.maxResolution, t[q.MIN_RESOLUTION] = e.minResolution === void 0 ? 0 : e.minResolution, t[q.MIN_ZOOM] = e.minZoom === void 0 ? -Infinity : e.minZoom, t[q.MAX_ZOOM] = e.maxZoom === void 0 ? Infinity : e.maxZoom, this.className_ = t.className === void 0 ? "ol-layer" : t.className, delete t.className, this.setProperties(t), this.state_ = null;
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
		return t.opacity = Cr(Math.round(this.getOpacity() * 100) / 100, 0, 1), t.visible = this.getVisible(), t.extent = this.getExtent(), t.zIndex = n === void 0 && !t.managed ? Infinity : n, t.maxResolution = this.getMaxResolution(), t.minResolution = Math.max(this.getMinResolution(), 0), t.minZoom = this.getMinZoom(), t.maxZoom = this.getMaxZoom(), this.state_ = t, t;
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
		ir(typeof e == "number", "Layer opacity must be a number"), this.set(q.OPACITY, e);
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
}, zc = {
	ADDLAYER: "addlayer",
	REMOVELAYER: "removelayer"
}, Bc = class extends Tn {
	constructor(e, t) {
		super(e), this.layer = t;
	}
}, Vc = { LAYERS: "layers" }, Hc = class e extends Rc {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.layers;
		let n = e.layers;
		super(t), this.on, this.once, this.un, this.layersListenerKeys_ = [], this.listenerKeys_ = {}, this.addChangeListener(Vc.LAYERS, this.handleLayersChanged_), n ? Array.isArray(n) ? n = new go(n.slice(), { unique: !0 }) : ir(typeof n.getArray == "function", "Expected `layers` to be an array or a `Collection`") : n = new go(void 0, { unique: !0 }), this.setLayers(n);
	}
	handleLayerChange_() {
		this.changed();
	}
	handleLayersChanged_() {
		this.layersListenerKeys_.forEach(Gn), this.layersListenerKeys_.length = 0;
		let e = this.getLayers();
		this.layersListenerKeys_.push(U(e, po.ADD, this.handleLayersAdd_, this), U(e, po.REMOVE, this.handleLayersRemove_, this));
		for (let e in this.listenerKeys_) this.listenerKeys_[e].forEach(Gn);
		qn(this.listenerKeys_);
		let t = e.getArray();
		for (let e = 0, n = t.length; e < n; e++) {
			let n = t[e];
			this.registerLayerListeners_(n), this.dispatchEvent(new Bc(zc.ADDLAYER, n));
		}
		this.changed();
	}
	registerLayerListeners_(t) {
		let n = [U(t, Pn.PROPERTYCHANGE, this.handleLayerChange_, this), U(t, G.CHANGE, this.handleLayerChange_, this)];
		t instanceof e && n.push(U(t, zc.ADDLAYER, this.handleLayerGroupAdd_, this), U(t, zc.REMOVELAYER, this.handleLayerGroupRemove_, this)), this.listenerKeys_[zr(t)] = n;
	}
	handleLayerGroupAdd_(e) {
		this.dispatchEvent(new Bc(zc.ADDLAYER, e.layer));
	}
	handleLayerGroupRemove_(e) {
		this.dispatchEvent(new Bc(zc.REMOVELAYER, e.layer));
	}
	handleLayersAdd_(e) {
		let t = e.element;
		this.registerLayerListeners_(t), this.dispatchEvent(new Bc(zc.ADDLAYER, t)), this.changed();
	}
	handleLayersRemove_(e) {
		let t = e.element, n = zr(t);
		this.listenerKeys_[n].forEach(Gn), delete this.listenerKeys_[n], this.dispatchEvent(new Bc(zc.REMOVELAYER, t)), this.changed();
	}
	getLayers() {
		return this.get(Vc.LAYERS);
	}
	setLayers(e) {
		let t = this.getLayers();
		if (t) {
			let e = t.getArray();
			for (let t = 0, n = e.length; t < n; ++t) this.dispatchEvent(new Bc(zc.REMOVELAYER, e[t]));
		}
		this.set(Vc.LAYERS, e);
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
			n.opacity *= r.opacity, n.visible = n.visible && r.visible, n.maxResolution = Math.min(n.maxResolution, r.maxResolution), n.minResolution = Math.max(n.minResolution, r.minResolution), n.minZoom = Math.max(n.minZoom, r.minZoom), n.maxZoom = Math.min(n.maxZoom, r.maxZoom), r.extent !== void 0 && (n.extent = n.extent === void 0 ? r.extent : Ur(n.extent, r.extent)), n.zIndex === void 0 && (n.zIndex = i);
		}
		return t;
	}
	getSourceState() {
		return "ready";
	}
}, Uc = {
	PRERENDER: "prerender",
	POSTRENDER: "postrender",
	PRECOMPOSE: "precompose",
	POSTCOMPOSE: "postcompose",
	RENDERCOMPLETE: "rendercomplete"
}, Wc = class extends Rc {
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
		this.sourceChangeKey_ &&= (Gn(this.sourceChangeKey_), null), this.sourceReady_ = !1;
		let e = this.getSource();
		e && (this.sourceChangeKey_ = U(e, G.CHANGE, this.handleSourceChange_, this), e.getState() === "ready" && (this.sourceReady_ = !0, setTimeout(() => {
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
		!e && n && (e = n.getView()), t = e instanceof Fs ? {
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
		return Gc(i, r.viewState) && (!a || Hr(a, r.extent));
	}
	getAttributions(e) {
		if (!this.isVisible(e)) return [];
		let t = this.getSource()?.getAttributions();
		if (!t) return [];
		let n = t(e instanceof Fs ? e.getViewStateAndExtent() : e);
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
		this.mapPrecomposeKey_ &&= (Gn(this.mapPrecomposeKey_), null), e || this.changed(), this.mapRenderKey_ &&= (Gn(this.mapRenderKey_), null), e && (this.mapPrecomposeKey_ = U(e, Uc.PRECOMPOSE, this.handlePrecompose_, this), this.mapRenderKey_ = U(this, G.CHANGE, e.render, e), this.changed());
	}
	handlePrecompose_(e) {
		let t = e.frameState?.layerStatesArray;
		if (!t) return;
		let n = this.getLayerState(!1);
		ir(!t.some((e) => e.layer === n.layer), "A layer can only be added to the map once. Use either `layer.setMap()` or `map.addLayer()`, not both."), t.push(n);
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
function Gc(e, t) {
	if (!e.visible) return !1;
	let n = t.resolution;
	if (n < e.minResolution || n >= e.maxResolution) return !1;
	let r = t.zoom;
	return r > e.minZoom && r <= e.maxZoom;
}
// node_modules/quickselect/index.js
function Kc(e, t, n = 0, r = e.length - 1, i = Jc) {
	for (; r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1);
			Kc(e, t, Math.max(n, Math.floor(t - o * c / a + l)), Math.min(r, Math.floor(t + (a - o) * c / a + l)), i);
		}
		let a = e[t], o = n, s = r;
		for (qc(e, n, t), i(e[r], a) > 0 && qc(e, n, r); o < s;) {
			for (qc(e, o, s), o++, s--; i(e[o], a) < 0;) o++;
			for (; i(e[s], a) > 0;) s--;
		}
		i(e[n], a) === 0 ? qc(e, n, s) : (s++, qc(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
}
function qc(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function Jc(e, t) {
	return e < t ? -1 : +(e > t);
}
// node_modules/rbush/index.js
var Yc = class {
	constructor(e = 9) {
		this._maxEntries = Math.max(4, e), this._minEntries = Math.max(2, Math.ceil(this._maxEntries * .4)), this.clear();
	}
	all() {
		return this._all(this.data, []);
	}
	search(e) {
		let t = this.data, n = [];
		if (!sl(e, t)) return n;
		let r = this.toBBox, i = [];
		for (; t;) {
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = t.leaf ? r(o) : o;
				sl(e, s) && (t.leaf ? n.push(o) : ol(e, s) ? this._all(o, n) : i.push(o));
			}
			t = i.pop();
		}
		return n;
	}
	collides(e) {
		let t = this.data;
		if (!sl(e, t)) return !1;
		let n = [];
		for (; t;) {
			for (let r = 0; r < t.children.length; r++) {
				let i = t.children[r], a = t.leaf ? this.toBBox(i) : i;
				if (sl(e, a)) {
					if (t.leaf || ol(e, a)) return !0;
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
		return this.data = cl([]), this;
	}
	remove(e, t) {
		if (!e) return this;
		let n = this.data, r = this.toBBox(e), i = [], a = [], o, s, c;
		for (; n || i.length;) {
			if (n || (n = i.pop(), s = i[i.length - 1], o = a.pop(), c = !0), n.leaf) {
				let r = Xc(e, n.children, t);
				if (r !== -1) return n.children.splice(r, 1), i.push(n), this._condense(i), this;
			}
			!c && !n.leaf && ol(n, r) ? (i.push(n), a.push(o), o = 0, s = n, n = n.children[0]) : s ? (o++, n = s.children[o], c = !1) : n = null;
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
		if (i <= a) return o = cl(e.slice(t, n + 1)), Zc(o, this.toBBox), o;
		r || (r = Math.ceil(Math.log(i) / Math.log(a)), a = Math.ceil(i / a ** (r - 1))), o = cl([]), o.leaf = !1, o.height = r;
		let s = Math.ceil(i / a), c = s * Math.ceil(Math.sqrt(a));
		ll(e, t, n, c, this.compareMinX);
		for (let i = t; i <= n; i += c) {
			let t = Math.min(i + c - 1, n);
			ll(e, i, t, s, this.compareMinY);
			for (let n = i; n <= t; n += s) {
				let i = Math.min(n + s - 1, t);
				o.children.push(this._build(e, n, i, r - 1));
			}
		}
		return Zc(o, this.toBBox), o;
	}
	_chooseSubtree(e, t, n, r) {
		for (; r.push(t), !(t.leaf || r.length - 1 === n);) {
			let n = Infinity, r = Infinity, i;
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = nl(o), c = il(e, o) - s;
				c < r ? (r = c, n = s < n ? s : n, i = o) : c === r && s < n && (n = s, i = o);
			}
			t = i || t.children[0];
		}
		return t;
	}
	_insert(e, t, n) {
		let r = n ? e : this.toBBox(e), i = [], a = this._chooseSubtree(r, this.data, t, i);
		for (a.children.push(e), $c(a, r); t >= 0 && i[t].children.length > this._maxEntries;) this._split(i, t), t--;
		this._adjustParentBBoxes(r, i, t);
	}
	_split(e, t) {
		let n = e[t], r = n.children.length, i = this._minEntries;
		this._chooseSplitAxis(n, i, r);
		let a = this._chooseSplitIndex(n, i, r), o = cl(n.children.splice(a, n.children.length - a));
		o.height = n.height, o.leaf = n.leaf, Zc(n, this.toBBox), Zc(o, this.toBBox), t ? e[t - 1].children.push(o) : this._splitRoot(n, o);
	}
	_splitRoot(e, t) {
		this.data = cl([e, t]), this.data.height = e.height + 1, this.data.leaf = !1, Zc(this.data, this.toBBox);
	}
	_chooseSplitIndex(e, t, n) {
		let r, i = Infinity, a = Infinity;
		for (let o = t; o <= n - t; o++) {
			let t = Qc(e, 0, o, this.toBBox), s = Qc(e, o, n, this.toBBox), c = al(t, s), l = nl(t) + nl(s);
			c < i ? (i = c, r = o, a = l < a ? l : a) : c === i && l < a && (a = l, r = o);
		}
		return r || n - t;
	}
	_chooseSplitAxis(e, t, n) {
		let r = e.leaf ? this.compareMinX : el, i = e.leaf ? this.compareMinY : tl;
		this._allDistMargin(e, t, n, r) < this._allDistMargin(e, t, n, i) && e.children.sort(r);
	}
	_allDistMargin(e, t, n, r) {
		e.children.sort(r);
		let i = this.toBBox, a = Qc(e, 0, t, i), o = Qc(e, n - t, n, i), s = rl(a) + rl(o);
		for (let r = t; r < n - t; r++) {
			let t = e.children[r];
			$c(a, e.leaf ? i(t) : t), s += rl(a);
		}
		for (let r = n - t - 1; r >= t; r--) {
			let t = e.children[r];
			$c(o, e.leaf ? i(t) : t), s += rl(o);
		}
		return s;
	}
	_adjustParentBBoxes(e, t, n) {
		for (let r = n; r >= 0; r--) $c(t[r], e);
	}
	_condense(e) {
		for (let t = e.length - 1, n; t >= 0; t--) e[t].children.length === 0 ? t > 0 ? (n = e[t - 1].children, n.splice(n.indexOf(e[t]), 1)) : this.clear() : Zc(e[t], this.toBBox);
	}
};
function Xc(e, t, n) {
	if (!n) return t.indexOf(e);
	for (let r = 0; r < t.length; r++) if (n(e, t[r])) return r;
	return -1;
}
function Zc(e, t) {
	Qc(e, 0, e.children.length, t, e);
}
function Qc(e, t, n, r, i) {
	i ||= cl(null), i.minX = Infinity, i.minY = Infinity, i.maxX = -Infinity, i.maxY = -Infinity;
	for (let a = t; a < n; a++) {
		let t = e.children[a];
		$c(i, e.leaf ? r(t) : t);
	}
	return i;
}
function $c(e, t) {
	return e.minX = Math.min(e.minX, t.minX), e.minY = Math.min(e.minY, t.minY), e.maxX = Math.max(e.maxX, t.maxX), e.maxY = Math.max(e.maxY, t.maxY), e;
}
function el(e, t) {
	return e.minX - t.minX;
}
function tl(e, t) {
	return e.minY - t.minY;
}
function nl(e) {
	return (e.maxX - e.minX) * (e.maxY - e.minY);
}
function rl(e) {
	return e.maxX - e.minX + (e.maxY - e.minY);
}
function il(e, t) {
	return (Math.max(t.maxX, e.maxX) - Math.min(t.minX, e.minX)) * (Math.max(t.maxY, e.maxY) - Math.min(t.minY, e.minY));
}
function al(e, t) {
	let n = Math.max(e.minX, t.minX), r = Math.max(e.minY, t.minY), i = Math.min(e.maxX, t.maxX), a = Math.min(e.maxY, t.maxY);
	return Math.max(0, i - n) * Math.max(0, a - r);
}
function ol(e, t) {
	return e.minX <= t.minX && e.minY <= t.minY && t.maxX <= e.maxX && t.maxY <= e.maxY;
}
function sl(e, t) {
	return t.minX <= e.maxX && t.minY <= e.maxY && t.maxX >= e.minX && t.maxY >= e.minY;
}
function cl(e) {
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
function ll(e, t, n, r, i) {
	let a = [t, n];
	for (; a.length;) {
		if (n = a.pop(), t = a.pop(), n - t <= r) continue;
		let o = t + Math.ceil((n - t) / r / 2) * r;
		Kc(e, o, t, n, i), a.push(t, o, o, n);
	}
}
// node_modules/ol/color.js
var ul = [
	NaN,
	NaN,
	NaN,
	0
], dl;
function fl() {
	return dl ||= gr(1, 1, void 0, {
		willReadFrequently: !0,
		desynchronized: !0
	}), dl;
}
var pl = /^rgba?\(\s*(\d+%?)\s+(\d+%?)\s+(\d+%?)(?:\s*\/\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, ml = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, hl = /^rgba?\(\s*(\d+%)\s*,\s*(\d+%)\s*,\s*(\d+%)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, gl = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function _l(e, t) {
	return e.endsWith("%") ? Number(e.substring(0, e.length - 1)) / t : Number(e);
}
function vl(e) {
	throw Error("failed to parse \"" + e + "\" as color");
}
function yl(e) {
	if (e.toLowerCase().startsWith("rgb")) {
		let t = e.match(ml) || e.match(pl) || e.match(hl);
		if (t) {
			let e = t[4], n = 100 / 255;
			return [
				Cr(_l(t[1], n) + .5 | 0, 0, 255),
				Cr(_l(t[2], n) + .5 | 0, 0, 255),
				Cr(_l(t[3], n) + .5 | 0, 0, 255),
				e === void 0 ? 1 : Cr(_l(e, 100), 0, 1)
			];
		}
		vl(e);
	}
	if (e.startsWith("#")) {
		if (gl.test(e)) {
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
		vl(e);
	}
	let t = fl();
	t.fillStyle = "#abcdef";
	let n = t.fillStyle;
	t.fillStyle = e, t.fillStyle === n && (t.fillStyle = "#fedcba", n = t.fillStyle, t.fillStyle = e, t.fillStyle === n && vl(e));
	let r = t.fillStyle;
	if (r.startsWith("#") || r.startsWith("rgba")) return yl(r);
	t.clearRect(0, 0, 1, 1), t.fillRect(0, 0, 1, 1);
	let i = Array.from(t.getImageData(0, 0, 1, 1).data);
	return i[3] = mr(i[3] / 255, 3), i;
}
function bl(e) {
	return typeof e == "string" ? e : Nl(e);
}
var xl = 1024, Sl = {}, Cl = 0;
function wl(e) {
	if (e.length === 4) return e;
	let t = e.slice();
	return t[3] = 1, t;
}
function Tl(e) {
	return e > .0031308 ? e ** (1 / 2.4) * 269.025 - 14.025 : e * 3294.6;
}
function El(e) {
	return e > .2068965 ? e ** 3 : (e - 4 / 29) * (108 / 841);
}
function Dl(e) {
	return e > 10.314724 ? ((e + 14.025) / 269.025) ** 2.4 : e / 3294.6;
}
function Ol(e) {
	return e > .0088564 ? e ** (1 / 3) : e / (108 / 841) + 4 / 29;
}
function kl(e) {
	let t = Dl(e[0]), n = Dl(e[1]), r = Dl(e[2]), i = Ol(t * .222488403 + n * .716873169 + r * .06060791), a = 500 * (Ol(t * .452247074 + n * .399439023 + r * .148375274) - i), o = 200 * (i - Ol(t * .016863605 + n * .117638439 + r * .865350722)), s = 180 / Math.PI * Math.atan2(o, a);
	return [
		116 * i - 16,
		Math.sqrt(a * a + o * o),
		s < 0 ? s + 360 : s,
		e[3]
	];
}
function Al(e) {
	let t = (e[0] + 16) / 116, n = e[1], r = e[2] * Math.PI / 180, i = El(t), a = El(t + n / 500 * Math.cos(r)), o = El(t - n / 200 * Math.sin(r)), s = Tl(a * 3.021973625 - i * 1.617392459 - o * .404875592), c = Tl(a * -.943766287 + i * 1.916279586 + o * .027607165), l = Tl(a * .069407491 - i * .22898585 + o * 1.159737864);
	return [
		Cr(s + .5 | 0, 0, 255),
		Cr(c + .5 | 0, 0, 255),
		Cr(l + .5 | 0, 0, 255),
		e[3]
	];
}
function jl(e) {
	if (e === "none") return ul;
	if (Sl.hasOwnProperty(e)) return Sl[e];
	if (Cl >= xl) {
		let e = 0;
		for (let t in Sl) e++ & 3 || (delete Sl[t], --Cl);
	}
	let t = yl(e);
	t.length !== 4 && vl(e);
	for (let n of t) isNaN(n) && vl(e);
	return Sl[e] = t, ++Cl, t;
}
function Ml(e) {
	return Array.isArray(e) ? e : jl(e);
}
function Nl(e) {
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
var Pl = 0, Fl = 1 << Pl++, J = 1 << Pl++, Il = 1 << Pl++, Ll = 1 << Pl++, Rl = 1 << Pl++, zl = 1 << Pl++, Bl = 2 ** Pl - 1, Vl = {
	[Fl]: "boolean",
	[J]: "number",
	[Il]: "string",
	[Ll]: "color",
	[Rl]: "number[]",
	[zl]: "size"
}, Hl = Object.keys(Vl).map(Number).sort(In);
function Ul(e) {
	return e in Vl;
}
function Wl(e) {
	let t = [];
	for (let n of Hl) Gl(e, n) && t.push(Vl[n]);
	return t.length === 0 ? "untyped" : t.length < 3 ? t.join(" or ") : t.slice(0, -1).join(", ") + ", or " + t[t.length - 1];
}
function Gl(e, t) {
	return (e & t) === t;
}
function Kl(e, t) {
	return !!(e & t);
}
function ql(e, t) {
	return e === t;
}
function Jl(e) {
	return e instanceof Error ? e.message : String(e);
}
var Yl = class {
	constructor(e, t) {
		if (!Ul(e)) throw Error(`literal expressions must have a specific type, got ${Wl(e)}`);
		this.type = e, this.value = t;
	}
}, Xl = class {
	constructor(e, t, ...n) {
		this.type = e, this.operator = t, this.args = n;
	}
};
function Zl(e) {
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
function Ql(e, t, n) {
	switch (typeof e) {
		case "boolean":
			if (ql(t, Il)) return new Yl(Il, e ? "true" : "false");
			if (!Gl(t, Fl)) throw Error(`got a boolean, but expected ${Wl(t)}`);
			return new Yl(Fl, e);
		case "number":
			if (ql(t, zl)) return new Yl(zl, Zn(e));
			if (ql(t, Fl)) return new Yl(Fl, !!e);
			if (ql(t, Il)) return new Yl(Il, e.toString());
			if (!Gl(t, J)) throw Error(`got a number, but expected ${Wl(t)}`);
			return new Yl(J, e);
		case "string":
			if (ql(t, Ll)) return new Yl(Ll, jl(e));
			if (ql(t, Fl)) return new Yl(Fl, !!e);
			if (!Gl(t, Il)) throw Error(`got a string, but expected ${Wl(t)}`);
			return new Yl(Il, e);
	}
	if (!Array.isArray(e)) throw Error("expression must be an array or a primitive value");
	if (e.length === 0) throw Error("empty expression");
	if (typeof e[0] == "string") return _u(e, t, n);
	for (let t of e) if (typeof t != "number") throw Error("expected an array of numbers");
	if (ql(t, zl)) {
		if (e.length !== 2) throw Error(`expected an array of two values for a size, got ${e.length}`);
		return new Yl(zl, e);
	}
	if (ql(t, Ll)) {
		if (e.length === 3) return new Yl(Ll, [...e, 1]);
		if (e.length === 4) return new Yl(Ll, e);
		throw Error(`expected an array of 3 or 4 values for a color, got ${e.length}`);
	}
	if (!Gl(t, Rl)) throw Error(`got an array of numbers, but expected ${Wl(t)}`);
	return new Yl(Rl, e);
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
}, $l = {
	[Y.Get]: Q(X(1, Infinity), eu),
	[Y.Var]: tu(),
	[Y.Has]: Q(X(1, Infinity), eu),
	[Y.Id]: Q(nu, ou),
	[Y.Concat]: Q(X(2, Infinity), Z(Il)),
	[Y.GeometryType]: Q(ru, ou),
	[Y.LineMetric]: Q(iu, ou),
	[Y.Resolution]: Q(au, ou),
	[Y.Zoom]: Q(au, ou),
	[Y.Time]: Q(au, ou),
	[Y.Any]: Q(X(2, Infinity), Z(Fl)),
	[Y.All]: Q(X(2, Infinity), Z(Fl)),
	[Y.Not]: Q(X(1, 1), Z(Fl)),
	[Y.Equal]: Q(X(2, 2), cu()),
	[Y.NotEqual]: Q(X(2, 2), cu()),
	[Y.GreaterThan]: Q(X(2, 2), Z(J)),
	[Y.GreaterThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.LessThan]: Q(X(2, 2), Z(J)),
	[Y.LessThanOrEqualTo]: Q(X(2, 2), Z(J)),
	[Y.Multiply]: Q(X(2, Infinity), su),
	[Y.Coalesce]: Q(X(2, Infinity), su),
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
	[Y.Match]: Q(X(4, Infinity), uu, du),
	[Y.Between]: Q(X(3, 3), Z(J)),
	[Y.Interpolate]: Q(X(6, Infinity), uu, pu),
	[Y.InterpolateHcl]: Q(X(6, Infinity), uu, fu, pu),
	[Y.Case]: Q(X(3, Infinity), lu, mu),
	[Y.In]: Q(X(2, 2), hu),
	[Y.Number]: Q(X(1, Infinity), Z(Bl)),
	[Y.String]: Q(X(1, Infinity), Z(Bl)),
	[Y.Array]: Q(X(1, Infinity), Z(J)),
	[Y.Color]: Q(X(1, 4), Z(J)),
	[Y.Band]: Q(X(1, 3), Z(J)),
	[Y.Palette]: Q(X(2, 2), gu),
	[Y.ToString]: Q(X(1, 1), Z(Fl | J | Il | Ll))
};
function eu(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = e[a + 1];
		switch (typeof r) {
			case "number":
				i[a] = new Yl(J, r);
				break;
			case "string":
				i[a] = new Yl(Il, r);
				break;
			default: throw Error(`expected a string key or numeric array index for a get operation, got ${r}`);
		}
		a === 0 && n.properties.set(String(r), t);
	}
	return i;
}
function tu() {
	return function(e, t, n) {
		let r = e[1];
		if (typeof r != "string") throw Error("expected a string argument for var operation");
		let i = t, a = n.inputVariables?.[r];
		if (a !== void 0) {
			let e = Ql(a, Bl, n);
			if (!(e instanceof Yl)) throw Error(`style variables should only be literal values (no expressions!), variable name: ${r}`);
			let o = e.type;
			if (typeof a == "string" && Kl(i, Ll) && !Kl(i, Il) ? o = Ll : Array.isArray(a) && a.length === 2 && Kl(i, zl) && !Kl(i, Rl) && (o = zl), i &= o, i === 0) throw Error(`the type expected from the var operator (${Wl(t)}) did not have any overlap with the type of the corresponding style variables (${Wl(o)}), variable name: ${r}`);
		}
		if (n.variables.has(r)) {
			let e = n.variables.get(r);
			if (i &= e, i === 0) throw Error(`a new type expected from the var operator (${Wl(t)}) did not have any overlap with the previous type expected for it (${Wl(e)}), variable name: ${r}`);
		}
		return n.variables.set(r, i), new Xl(i, "var", new Yl(Il, r));
	};
}
function nu(e, t, n) {
	n.featureId = !0;
}
function ru(e, t, n) {
	n.geometryType = !0;
}
function iu(e, t, n) {
	n.mCoordinate = !0;
}
function au(e, t, n) {
	n.mapState = !0;
}
function ou(e, t, n) {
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
function su(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = Ql(e[a + 1], t, n);
		i[a] = r;
	}
	return i;
}
function Z(e) {
	return function(t, n, r) {
		let i = t.length - 1, a = Array(i);
		for (let n = 0; n < i; ++n) {
			let i = Ql(t[n + 1], e, r);
			a[n] = i;
		}
		return a;
	};
}
function cu() {
	return function(e, t, n) {
		let r = e[0], i = e.length - 1, a = Array(i), o = Bl;
		for (let t = 0; t < i; ++t) {
			let r = Ql(e[t + 1], o, n);
			o &= r.type;
		}
		if (o === 0) throw Error(`no common type was found among the arguments of ${r}`);
		for (let t = 0; t < i; ++t) {
			let r = Ql(e[t + 1], o, n);
			a[t] = r;
		}
		return a;
	};
}
function lu(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 0) throw Error(`expected an odd number of arguments for ${r}, got ${i} instead`);
}
function uu(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 1) throw Error(`expected an even number of arguments for operation ${r}, got ${i} instead`);
}
function du(e, t, n) {
	let r = e.length - 1, i = Ql(e[e.length - 1], t, n), a = Il | J | Fl, o = Array(r - 2);
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = Ql(e[t + 2], a, n);
			a &= r.type;
		} catch (e) {
			let n = Jl(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		if (a === 0) throw Error("no common type was found among the arguments of match expression");
	}
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = Ql(e[t + 2], a, n);
			o[t] = r;
		} catch (e) {
			let n = Jl(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		try {
			let r = Ql(e[t + 3], i.type, n);
			o[t + 1] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 2} of match expression: ${Jl(e)}`);
		}
	}
	return [
		Ql(e[1], a, n),
		...o,
		i
	];
}
function fu(e, t, n) {
	if (!Gl(t, Ll)) throw Error(`the ${e[0]} operator can only return a color, got ${Wl(t)}`);
}
function pu(e, t, n) {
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
	let a = new Yl(J, i), o;
	try {
		o = Ql(e[2], J, n);
	} catch (e) {
		throw Error(`failed to parse argument 1 in interpolate expression: ${Jl(e)}`);
	}
	let s = Array(e.length - 3);
	for (let r = 0; r < s.length; r += 2) {
		try {
			let t = Ql(e[r + 3], J, n);
			s[r] = t;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 2} for interpolate expression: ${Jl(e)}`);
		}
		try {
			let i = Ql(e[r + 4], t, n);
			s[r + 1] = i;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 3} for interpolate expression: ${Jl(e)}`);
		}
	}
	return [
		a,
		o,
		...s
	];
}
function mu(e, t, n) {
	let r = Ql(e[e.length - 1], t, n), i = Array(e.length - 1);
	for (let t = 0; t < i.length - 1; t += 2) {
		try {
			let r = Ql(e[t + 1], Fl, n);
			i[t] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t} of case expression: ${Jl(e)}`);
		}
		try {
			let a = Ql(e[t + 2], r.type, n);
			i[t + 1] = a;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 1} of case expression: ${Jl(e)}`);
		}
	}
	return i[i.length - 1] = r, i;
}
function hu(e, t, n) {
	let r = e[2];
	if (!Array.isArray(r)) throw Error("the second argument for the \"in\" operator must be an array");
	let i;
	if (r[0] === "literal") {
		if (r = r[1], !Array.isArray(r)) throw Error("failed to parse \"in\" expression: the literal operator must be followed by an array");
	} else if (typeof r[0] == "string") throw Error("for the \"in\" operator, a string array should be wrapped in a \"literal\" operator to disambiguate from expressions");
	i = typeof r[0] == "string" ? Il : J;
	let a = Array(r.length);
	for (let e = 0; e < a.length; e++) try {
		let t = Ql(r[e], i, n);
		a[e] = t;
	} catch (t) {
		throw Error(`failed to parse haystack item ${e} for "in" expression: ${Jl(t)}`);
	}
	return [Ql(e[1], i, n), ...a];
}
function gu(e, t, n) {
	let r;
	try {
		r = Ql(e[1], J, n);
	} catch (e) {
		throw Error(`failed to parse first argument in palette expression: ${Jl(e)}`);
	}
	let i = e[2];
	if (!Array.isArray(i)) throw Error("the second argument of palette must be an array");
	let a = Array(i.length);
	for (let e = 0; e < a.length; e++) {
		let t;
		try {
			t = Ql(i[e], Ll, n);
		} catch (t) {
			throw Error(`failed to parse color at index ${e} in palette expression: ${Jl(t)}`);
		}
		if (!(t instanceof Yl)) throw Error(`the palette color at index ${e} must be a literal value`);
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
		return new Xl(n, i, ...a);
	};
}
function _u(e, t, n) {
	let r = e[0], i = $l[r];
	if (!i) throw Error(`unknown operator: ${r}`);
	return i(e, t, n);
}
function vu(e) {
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
		case "GeometryCollection": return vu(e.getGeometries()[0]);
		default: return "";
	}
}
// node_modules/ol/expr/cpu.js
function yu() {
	return {
		variables: {},
		properties: {},
		resolution: NaN,
		featureId: null,
		geometryType: ""
	};
}
function bu(e, t, n) {
	return xu(Ql(e, t, n), n);
}
function xu(e, t) {
	if (e instanceof Yl) {
		if (e.type === Ll && typeof e.value == "string") {
			let t = jl(e.value);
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
		case Y.Coalesce: return wu(e, t);
		case Y.Get:
		case Y.Var:
		case Y.Has: return Tu(e, t);
		case Y.Id: return (e) => e.featureId ?? "";
		case Y.GeometryType: return (e) => e.geometryType;
		case Y.Concat: {
			let n = e.args.map((e) => xu(e, t));
			return (e) => "".concat(...n.map((t) => (t(e) ?? "").toString()));
		}
		case Y.Resolution: return (e) => e.resolution;
		case Y.Any:
		case Y.All:
		case Y.Between:
		case Y.In:
		case Y.Not: return Du(e, t);
		case Y.Equal:
		case Y.NotEqual:
		case Y.LessThan:
		case Y.LessThanOrEqualTo:
		case Y.GreaterThan:
		case Y.GreaterThanOrEqualTo: return Eu(e, t);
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
		case Y.Sqrt: return Ou(e, t);
		case Y.Case: return ku(e, t);
		case Y.Match: return Au(e, t);
		case Y.Interpolate:
		case Y.InterpolateHcl: return ju(e, t);
		case Y.ToString: return Mu(e, t);
		case Y.Array: return Su(e, t);
		case Y.Color: return Cu(e, t);
		default: throw Error(`Unsupported operator ${n}`);
	}
}
function Su(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = xu(e.args[i], t);
	if (e.type === Ll && (n === 3 || n === 4)) {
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
function Cu(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = xu(e.args[i], t);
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
function wu(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = xu(e.args[n], t);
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
function Tu(e, t) {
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
function Eu(e, t) {
	let n = e.operator, r = xu(e.args[0], t), i = xu(e.args[1], t);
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
function Du(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = xu(e.args[n], t);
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
function Ou(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = xu(e.args[n], t);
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
function ku(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = xu(e.args[i], t);
	return (e) => {
		for (let t = 0; t < n - 1; t += 2) if (r[t](e)) return r[t + 1](e);
		return r[n - 1](e);
	};
}
function Au(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = xu(e.args[i], t);
	return (e) => {
		let t = r[0](e);
		for (let i = 1; i < n - 1; i += 2) if (t === r[i](e)) return r[i + 1](e);
		return r[n - 1](e);
	};
}
function ju(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = xu(e.args[i], t);
	let i = e.operator === Y.InterpolateHcl ? Fu : Pu;
	return (e) => {
		let t = r[0](e), a = r[1](e), o, s;
		for (let c = 2; c < n; c += 2) {
			let n = r[c](e), l = r[c + 1](e), u = Array.isArray(l);
			if (u && (l = wl(l)), n >= a) return c === 2 ? l : u ? i(t, a, o, s, n, l) : Nu(t, a, o, s, n, l);
			o = n, s = l;
		}
		return s;
	};
}
function Mu(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = xu(e.args[n], t);
	switch (n) {
		case Y.ToString: return (t) => {
			let n = i[0](t);
			return e.args[0].type === Ll ? Nl(n) : n.toString();
		};
		default: throw Error(`Unsupported convert operator ${n}`);
	}
}
function Nu(e, t, n, r, i, a) {
	let o = i - n;
	if (o === 0) return r;
	let s = t - n;
	return r + (e === 1 ? s / o : (e ** +s - 1) / (e ** +o - 1)) * (a - r);
}
function Pu(e, t, n, r, i, a) {
	return i - n === 0 ? r : [
		Nu(e, t, n, r[0], i, a[0]),
		Nu(e, t, n, r[1], i, a[1]),
		Nu(e, t, n, r[2], i, a[2]),
		Nu(e, t, n, r[3], i, a[3])
	];
}
function Fu(e, t, n, r, i, a) {
	if (i - n === 0) return r;
	let o = kl(r), s = kl(a), c = s[2] - o[2];
	return c > 180 ? c -= 360 : c < -180 && (c += 360), Al([
		Nu(e, t, n, o[0], i, s[0]),
		Nu(e, t, n, o[1], i, s[1]),
		o[2] + Nu(e, t, n, 0, i, c),
		Nu(e, t, n, r[3], i, a[3])
	]);
}
// node_modules/ol/ImageState.js
var $ = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
}, Iu = class {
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
		let n = Lu(e, t);
		return n in this.cache_ ? this.cache_[n] : null;
	}
	getPattern(e, t) {
		let n = Lu(e, t);
		return n in this.patternCache_ ? this.patternCache_[n] : null;
	}
	set(e, t, n, r) {
		let i = Lu(e, t), a = i in this.cache_;
		if (n && (this.cache_[i] = n), r && n) {
			if (n.getImageState() === $.IDLE && n.load(), n.getImageState() === $.LOADING) n.ready().then(() => {
				let e = er().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			});
			else {
				let e = er().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			}
		}
		a || ++this.cacheSize_;
	}
	setSize(e) {
		this.maxCacheSize_ = e, this.expire();
	}
};
function Lu(e, t) {
	let n = t ? Ml(t) : "null";
	return e + ":" + n;
}
var Ru = new Iu(), zu = null, Bu = class extends Un {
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
			zu ||= gr(1, 1, void 0, { willReadFrequently: !0 }), zu.drawImage(e, 0, 0);
			try {
				zu.getImageData(0, 0, 1, 1), this.tainted_ = !1;
			} catch {
				zu = null, this.tainted_ = !0;
			}
		}
		return this.tainted_ === !0;
	}
	dispatchChangeEvent_() {
		this.dispatchEvent(G.CHANGE);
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
				let t = e[0], n = e[1], r = gr(t, n);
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
			this.image_ instanceof HTMLImageElement && wr(this.image_, this.src_).then((e) => {
				this.image_ = e, this.handleImageLoad_();
			}).catch(this.handleImageError_.bind(this));
		}
	}
	replaceColor_(e) {
		if (!this.color_ || this.canvas_[e] || this.imageState_ !== $.LOADED) return;
		let t = this.image_;
		if (!t) return;
		let n = gr(Math.ceil(t.width * e), Math.ceil(t.height * e)), r = n.canvas;
		n.scale(e, e), n.drawImage(t, 0, 0), n.globalCompositeOperation = "multiply", n.fillStyle = bl(this.color_), n.fillRect(0, 0, r.width / e, r.height / e), n.globalCompositeOperation = "destination-in", n.drawImage(t, 0, 0), this.canvas_[e] = r;
	}
	ready() {
		return this.ready_ ||= new Promise((e) => {
			if (this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) e();
			else {
				let t = () => {
					(this.imageState_ === $.LOADED || this.imageState_ === $.ERROR) && (this.removeEventListener(G.CHANGE, t), e());
				};
				this.addEventListener(G.CHANGE, t);
			}
		}), this.ready_;
	}
};
function Vu(e, t, n, r, i, a) {
	let o = t === void 0 ? void 0 : Ru.get(t, i);
	return o || (o = new Bu(e, e && "src" in e ? e.src || void 0 : t, n, r, i), t !== void 0 && Ru.set(t, i, o, a)), a && o && t !== void 0 && !Ru.getPattern(t, i) && Ru.set(t, i, o, a), o;
}
// node_modules/ol/colorlike.js
function Hu(e) {
	return e ? Array.isArray(e) ? Nl(e) : typeof e == "object" && "src" in e ? Uu(e) : e : null;
}
function Uu(e) {
	if (!e.offset || !e.size) return Ru.getPattern(e.src, e.color ?? null);
	let t = e.src + ":" + e.offset, n = Ru.getPattern(t, e.color ?? null);
	if (n) return n;
	let r = Ru.get(e.src, null);
	if (!r || r.getImageState() !== $.LOADED) return null;
	let i = gr(e.size[0], e.size[1]);
	return i.drawImage(r.getImage(1), e.offset[0], e.offset[1], e.size[0], e.size[1], 0, 0, e.size[0], e.size[1]), Vu(i.canvas, t, {}, $.LOADED, e.color ?? null, !0), Ru.getPattern(t, e.color ?? null);
}
// node_modules/ol/render/canvas.js
var Wu = "10px sans-serif", Gu = "#000", Ku = "round", qu = [], Ju = "round", Yu = "#000", Xu = "center", Zu = "middle", Qu = [
	0,
	0,
	0,
	0
], $u = new Sn(), ed = null, td, nd = {}, rd = /* @__PURE__ */ new Set([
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
function id(e, t, n) {
	return `${e} ${t} 16px "${n}"`;
}
var ad = (function() {
	let e, t;
	async function n(e) {
		await t.ready;
		let n = Xs(e);
		if (!n) return !1;
		let r = n.families[0].toLowerCase(), i = n.weight, a = [];
		return t.forEach((e) => {
			let t = e.family.replace(/^['"]|['"]$/g, "").toLowerCase(), o = Ys[e.weight] || e.weight;
			t === r && e.style === n.style && o == i && a.push(e);
		}), a.length !== 0 && (await Promise.all(a.map((e) => e.load().then(() => !0, () => !1)))).some((e) => e);
	}
	async function r() {
		await t.ready;
		let i = !0, a = $u.getProperties(), o = Object.keys(a).filter((e) => a[e] < 100);
		for (let e = o.length - 1; e >= 0; --e) {
			let t = o[e], r = a[t];
			r < 100 && (await n(t) ? (qn(nd), $u.set(t, 100)) : (r += 10, $u.set(t, r, !0), r < 100 && (i = !1)));
		}
		e = void 0, i || (e = setTimeout(r, 100));
	}
	return async function(n) {
		t ||= Vn ? self.fonts : document.fonts;
		let i = Xs(n);
		if (!i) return;
		let a = i.families, o = !1;
		for (let e of a) {
			if (rd.has(e)) continue;
			let t = id(i.style, i.weight, e);
			$u.get(t) === void 0 && ($u.set(t, 0, !0), o = !0);
		}
		o && (clearTimeout(e), e = setTimeout(r, 100));
	};
})(), od = (function() {
	let e;
	return function(t) {
		let n = nd[t];
		if (n == null) {
			if (Vn) {
				let e = Xs(t), r = sd(t, "Žg");
				n = (!e || isNaN(Number(e.lineHeight)) ? 1.2 : Number(e.lineHeight)) * (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent);
			} else e || (e = document.createElement("div"), e.innerHTML = "M", e.style.minHeight = "0", e.style.maxHeight = "none", e.style.height = "auto", e.style.padding = "0", e.style.border = "none", e.style.position = "absolute", e.style.display = "block", e.style.left = "-99999px"), e.style.font = t, document.body.appendChild(e), n = e.offsetHeight, document.body.removeChild(e);
			nd[t] = n;
		}
		return n;
	};
})();
function sd(e, t) {
	return ed ||= gr(1, 1), e != td && (ed.font = e, td = ed.font), ed.measureText(t);
}
function cd(e, t) {
	return sd(e, t).width;
}
function ld(e, t, n) {
	if (t in n) return n[t];
	let r = t.split("\n").reduce((t, n) => Math.max(t, cd(e, n)), 0);
	return n[t] = r, r;
}
function ud(e, t) {
	let n = [], r = [], i = [], a = 0, o = 0, s = 0, c = 0;
	for (let l = 0, u = t.length; l <= u; l += 2) {
		let d = t[l];
		if (d === "\n" || l === u) {
			a = Math.max(a, o), i.push(o), o = 0, s += c, c = 0;
			continue;
		}
		let f = t[l + 1] || e.font, p = cd(f, d);
		n.push(p), o += p;
		let m = od(f);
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
function dd(e, t, n, r, i, a, o, s, c, l, u) {
	e.save(), n !== 1 && (e.globalAlpha === void 0 ? e.globalAlpha = function(e) {
		return e.globalAlpha *= n;
	} : e.globalAlpha *= n), t && e.transform.apply(e, t), r.contextInstructions ? (e.translate(c, l), e.scale(u[0], u[1]), fd(r, e)) : u[0] < 0 || u[1] < 0 ? (e.translate(c, l), e.scale(u[0], u[1]), e.drawImage(r, i, a, o, s, 0, 0, o, s)) : e.drawImage(r, i, a, o, s, c, l, o * u[0], s * u[1]), e.restore();
}
function fd(e, t) {
	let n = t, r = e.contextInstructions;
	for (let e = 0, t = r.length; e < t; e += 2) if (Array.isArray(r[e + 1])) n[r[e]].apply(n, r[e + 1]);
	else {
		let t = r[e];
		n[t] = r[e + 1];
	}
}
// node_modules/ol/style/Image.js
var pd = class e {
	constructor(e) {
		this.opacity_ = e.opacity, this.rotateWithView_ = e.rotateWithView, this.rotation_ = e.rotation, this.scale_ = e.scale, this.scaleArray_ = Zn(e.scale), this.displacement_ = e.displacement, this.declutterMode_ = e.declutterMode;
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
		this.scale_ = e, this.scaleArray_ = Zn(e);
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
}, md = class e extends pd {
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
		let t = this.fill_?.getKey(), n = `${e},${this.angle_},${this.radius},${this.radius2_},${this.points_},${t}` + Object.values(this.renderOptions_).join(","), r = Ru.get(n, null)?.getImage(1);
		if (!r) {
			let t = this.renderOptions_, i = Math.ceil(t.size * e), a = gr(i, i);
			this.draw_(t, a, e), r = a.canvas;
			let o = new Bu(r, void 0, {}, $.LOADED, null);
			Ru.set(n, null, o), createImageBitmap(r).then((e) => {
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
		let e = Ku, t = Ju, n = 0, r = null, i = 0, a, o = 0;
		this.stroke_ && (a = Hu(this.stroke_.getColor() ?? "#000"), o = this.stroke_.getWidth() ?? 1, r = this.stroke_.getLineDash(), i = this.stroke_.getLineDashOffset() ?? 0, t = this.stroke_.getLineJoin() ?? "round", e = this.stroke_.getLineCap() ?? "round", n = this.stroke_.getMiterLimit() ?? 10);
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
			e === null && (e = Gu), t.fillStyle = Hu(e), t.fill();
		}
		e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineCap = e.lineCap, t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	createHitDetectionCanvas_(e) {
		let t;
		if (this.fill_) {
			let n = this.fill_.getColor(), r = 0;
			typeof n == "string" && (n = Ml(n)), n === null ? r = 1 : Array.isArray(n) && (r = n.length === 4 ? n[3] : 1), r === 0 && (t = gr(e.size, e.size), this.drawHitDetectionCanvas_(e, t));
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
		t.translate(e.size / 2, e.size / 2), this.createPath_(t), t.fillStyle = Gu, t.fill(), e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	ready() {
		return this.fill_ ? this.fill_.ready() : Promise.resolve();
	}
}, hd = class e extends md {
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
}, gd = class e {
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
			let t = Vu(null, e.src, { crossOrigin: "anonymous" }, void 0, e.offset ? null : e.color ? e.color : null, !(e.offset && e.size));
			t.ready().then(() => {
				this.patternImage_ = null;
			}), t.getImageState() === $.IDLE && t.load(), t.getImageState() === $.LOADING && (this.patternImage_ = t);
		}
		this.color_ = e;
	}
	getKey() {
		let e = this.getColor();
		return e ? e instanceof CanvasPattern || e instanceof CanvasGradient ? zr(e) : typeof e == "object" && "src" in e ? e.src + ":" + e.offset : Ml(e).toString() : "";
	}
	loading() {
		return !!this.patternImage_;
	}
	ready() {
		return this.patternImage_ ? this.patternImage_.ready() : Promise.resolve();
	}
};
// node_modules/ol/style/Icon.js
function _d(e, t, n, r) {
	return n !== void 0 && r !== void 0 ? [n / e, r / t] : n === void 0 ? r === void 0 ? 1 : r / t : n / e;
}
var vd = class e extends pd {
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
		ir(!(o !== void 0 && a), "`image` and `src` cannot be provided at the same time"), (o === void 0 || o.length === 0) && a && (o = a.src || zr(a)), ir(o !== void 0 && o.length > 0, "A defined and non-empty `src` or `image` must be provided"), ir(e.width === void 0 && e.height === void 0 || e.scale === void 0, "`width` or `height` cannot be provided together with `scale`");
		let s;
		if (e.src === void 0 ? a !== void 0 && (s = "complete" in a ? a.complete ? a.src ? $.LOADED : $.IDLE : $.LOADING : $.LOADED) : s = $.IDLE, this.color_ = e.color === void 0 ? null : Ml(e.color), this.iconImage_ = Vu(a, o, {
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
						n && this.setScale(_d(n[0], n[1], e.width, e.height));
					};
					this.listenImageChange(t);
					return;
				}
			}
			t !== void 0 && this.setScale(_d(t, n, e.width, e.height));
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
		let t = e ? Ml(e) : null;
		if (this.color_ === t || this.color_ && t && this.color_.length === t.length && this.color_.every((e, n) => e === t[n])) return;
		this.color_ = t;
		let n = this.getSrc(), r = n === void 0 ? this.getHitDetectionImage() : null, i = n === void 0 ? this.iconImage_.getImageState() : $.IDLE;
		this.iconImage_ = Vu(r, n, {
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
		this.iconImage_ = Vu(null, e, {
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
		this.iconImage_.addEventListener(G.CHANGE, e);
	}
	load() {
		this.iconImage_.load();
	}
	unlistenImageChange(e) {
		this.iconImage_.removeEventListener(G.CHANGE, e);
	}
	ready() {
		return this.iconImage_.ready();
	}
}, yd = class e {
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
}, bd = class e {
	constructor(e) {
		e ||= {}, this.geometry_ = null, this.geometryFunction_ = wd, e.geometry !== void 0 && this.setGeometry(e.geometry), this.fill_ = e.fill === void 0 ? null : e.fill, this.image_ = e.image === void 0 ? null : e.image, this.renderer_ = e.renderer === void 0 ? null : e.renderer, this.hitDetectionRenderer_ = e.hitDetectionRenderer === void 0 ? null : e.hitDetectionRenderer, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.text_ = e.text === void 0 ? null : e.text, this.zIndex_ = e.zIndex;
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
		}) : this.geometryFunction_ = wd, this.geometry_ = e;
	}
	setZIndex(e) {
		this.zIndex_ = e;
	}
};
function xd(e) {
	let t;
	if (typeof e == "function") t = e;
	else {
		let n;
		Array.isArray(e) ? n = e : (ir(typeof e.getZIndex == "function", "Expected an `Style` or an array of `Style`"), n = [e]), t = function() {
			return n;
		};
	}
	return t;
}
var Sd = null;
function Cd(e, t) {
	if (!Sd) {
		let e = new gd({ color: "rgba(255,255,255,0.4)" }), t = new yd({
			color: "#3399CC",
			width: 1.25
		});
		Sd = [new bd({
			image: new hd({
				fill: e,
				stroke: t,
				radius: 5
			}),
			fill: e,
			stroke: t
		})];
	}
	return Sd;
}
function wd(e) {
	return e.getGeometry();
}
// node_modules/ol/style/Text.js
var Td = "#333", Ed = class e {
	constructor(e) {
		e ||= {}, this.font_ = e.font, this.rotation_ = e.rotation, this.rotateWithView_ = e.rotateWithView, this.keepUpright_ = e.keepUpright, this.scale_ = e.scale, this.scaleArray_ = Zn(e.scale === void 0 ? 1 : e.scale), this.text_ = e.text, this.textAlign_ = e.textAlign, this.justify_ = e.justify, this.repeat_ = e.repeat, this.textBaseline_ = e.textBaseline, this.fill_ = e.fill === void 0 ? new gd({ color: Td }) : e.fill, this.maxAngle_ = e.maxAngle === void 0 ? Math.PI / 4 : e.maxAngle, this.placement_ = e.placement === void 0 ? "point" : e.placement, this.overflow_ = !!e.overflow, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.offsetX_ = e.offsetX === void 0 ? 0 : e.offsetX, this.offsetY_ = e.offsetY === void 0 ? 0 : e.offsetY, this.backgroundFill_ = e.backgroundFill ? e.backgroundFill : null, this.backgroundStroke_ = e.backgroundStroke ? e.backgroundStroke : null, this.padding_ = e.padding === void 0 ? null : e.padding, this.declutterMode_ = e.declutterMode;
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
			fill: this.getFill() instanceof gd ? this.getFill().clone() : this.getFill(),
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
		this.scale_ = e, this.scaleArray_ = Zn(e === void 0 ? 1 : e);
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
function Dd(e) {
	return !0;
}
function Od(e, t) {
	t ??= Zl();
	let n = jd(e, t), r = yu();
	return function(e, i) {
		if (r.properties = e.getPropertiesInternal() ?? {}, r.resolution = i, t.featureId) {
			let t = e.getId();
			t === void 0 ? r.featureId = null : r.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (r.geometryType = vu(t));
		}
		return n(r);
	};
}
function kd(e, t) {
	t ??= Zl();
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = Md(e[i], t);
	let i = yu(), a = Array(n);
	return function(e, o) {
		if (i.properties = e.getPropertiesInternal() ?? {}, i.resolution = o, t.featureId) {
			let t = e.getId();
			t === void 0 ? i.featureId = null : i.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (i.geometryType = vu(t));
		}
		let s = 0;
		for (let e = 0; e < n; ++e) {
			let t = r[e](i);
			t && (a[s] = t, s += 1);
		}
		return a.length = s, a;
	};
}
function Ad(e, t) {
	if (t ??= Zl(), !Array.isArray(e)) return kd([e], t);
	let n = e.length;
	if ("style" in e[0]) {
		let r = Array(n);
		for (let t = 0; t < n; ++t) {
			let n = e[t];
			if (!("style" in n)) throw Error("Expected a list of rules with a style property");
			r[t] = n;
		}
		return Od(r, t);
	}
	return kd(e, t);
}
function jd(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) {
		let n = e[i], a = "filter" in n && n.filter !== void 0 ? bu(n.filter, Fl, t) : Dd, o;
		if (Array.isArray(n.style)) {
			let e = n.style.length;
			o = Array(e);
			for (let r = 0; r < e; ++r) o[r] = Md(n.style[r], t);
		} else o = [Md(n.style, t)];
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
function Md(e, t) {
	let n = Nd(e, "", t), r = Pd(e, "", t), i = Fd(e, t), a = Id(e, t), o = Vd(e, "z-index", t);
	if (!n && !r && !i && !a && !On(e)) throw Error("No fill, stroke, point, or text symbolizer properties in style: " + JSON.stringify(e));
	let s = new bd();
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
function Nd(e, t, n) {
	let r;
	if (t + "fill-pattern-src" in e) r = Ud(e, t + "fill-", n);
	else {
		if (Bd(e, t + "fill-color") === "none") return (e) => null;
		r = Gd(e, t + "fill-color", n);
	}
	if (!r) return null;
	let i = new gd();
	return function(e) {
		let t = r(e);
		return t === ul ? null : (i.setColor(t), i);
	};
}
function Pd(e, t, n) {
	let r = Vd(e, t + "stroke-width", n), i = Gd(e, t + "stroke-color", n);
	if (!r && !i) return null;
	let a = Hd(e, t + "stroke-line-cap", n), o = Hd(e, t + "stroke-line-join", n), s = Kd(e, t + "stroke-line-dash", n), c = Vd(e, t + "stroke-line-dash-offset", n), l = Vd(e, t + "stroke-miter-limit", n), u = Vd(e, t + "stroke-offset", n), d = new yd();
	return function(e) {
		if (i) {
			let t = i(e);
			if (t === ul) return null;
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
function Fd(e, t) {
	let n = "text-", r = Hd(e, "text-value", t);
	if (!r) return null;
	let i = Nd(e, n, t), a = Nd(e, "text-background-", t), o = Pd(e, n, t), s = Pd(e, "text-background-", t), c = Hd(e, "text-font", t), l = Vd(e, "text-max-angle", t), u = Vd(e, "text-offset-x", t), d = Vd(e, "text-offset-y", t), f = Wd(e, "text-overflow", t), p = Hd(e, "text-placement", t), m = Vd(e, "text-repeat", t), h = Yd(e, "text-scale", t), g = Wd(e, "text-rotate-with-view", t), _ = Vd(e, "text-rotation", t), v = Hd(e, "text-align", t), y = Hd(e, "text-justify", t), b = Hd(e, "text-baseline", t), x = Wd(e, "text-keep-upright", t), S = Kd(e, "text-padding", t), C = new Ed({ declutterMode: nf(e, "text-declutter-mode") });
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
function Id(e, t) {
	return "icon-src" in e ? Ld(e, t) : "shape-points" in e ? Rd(e, t) : "circle-radius" in e ? zd(e, t) : null;
}
function Ld(e, t) {
	let n = "icon-src", r = af(Bd(e, n), n), i = qd(e, "icon-anchor", t), a = Yd(e, "icon-scale", t), o = Vd(e, "icon-opacity", t), s = qd(e, "icon-displacement", t), c = Vd(e, "icon-rotation", t), l = Wd(e, "icon-rotate-with-view", t), u = $d(e, "icon-anchor-origin"), d = ef(e, "icon-anchor-x-units"), f = ef(e, "icon-anchor-y-units"), p = Bd(e, "icon-color"), m, h = null;
	p !== void 0 && (Array.isArray(p) && p.length > 0 && typeof p[0] == "string" ? h = Gd(e, "icon-color", t) : m = sf(p, "icon-color"));
	let g = Qd(e, "icon-cross-origin"), _ = tf(e, "icon-offset"), v = $d(e, "icon-offset-origin"), y = Xd(e, "icon-width"), b = {
		src: r,
		anchorOrigin: u,
		anchorXUnits: d,
		anchorYUnits: f,
		crossOrigin: g,
		offset: _,
		offsetOrigin: v,
		height: Xd(e, "icon-height"),
		width: y,
		size: Zd(e, "icon-size"),
		declutterMode: nf(e, "icon-declutter-mode")
	}, x = null;
	return function(e) {
		if (x) h && x.setColor(h(e));
		else {
			let t = h ? h(e) : m;
			x = new vd(t === void 0 ? Object.assign({}, b) : Object.assign({}, b, { color: t }));
		}
		return o && x.setOpacity(o(e)), s && x.setDisplacement(s(e)), c && x.setRotation(c(e)), l && x.setRotateWithView(l(e)), a && x.setScale(a(e)), i && x.setAnchor(i(e)), x;
	};
}
function Rd(e, t) {
	let n = "shape-", r = "shape-points", i = "shape-radius", a = of(Bd(e, r), r);
	if (!(i in e)) throw Error(`Expected a number for ${i}`);
	let o = Vd(e, i, t), s = Bd(e, i), c = typeof s == "number" ? s : 5, l = "shape-radius2", u = Vd(e, l, t), d = Bd(e, l), f = typeof d == "number" ? d : void 0, p = Nd(e, n, t), m = Pd(e, n, t), h = Yd(e, "shape-scale", t), g = qd(e, "shape-displacement", t), _ = Vd(e, "shape-rotation", t), v = Wd(e, "shape-rotate-with-view", t), y = new md({
		points: a,
		radius: c,
		radius2: f,
		angle: Xd(e, "shape-angle"),
		declutterMode: nf(e, "shape-declutter-mode")
	});
	return function(e) {
		return o && y.setRadius(o(e)), u && y.setRadius2(u(e)), p && y.setFill(p(e)), m && y.setStroke(m(e)), g && y.setDisplacement(g(e)), _ && y.setRotation(_(e)), v && y.setRotateWithView(v(e)), h && y.setScale(h(e)), y;
	};
}
function zd(e, t) {
	let n = "circle-", r = Nd(e, n, t), i = Pd(e, n, t), a = Vd(e, "circle-radius", t), o = Yd(e, "circle-scale", t), s = qd(e, "circle-displacement", t), c = Vd(e, "circle-rotation", t), l = Wd(e, "circle-rotate-with-view", t), u = new hd({
		radius: 5,
		declutterMode: nf(e, "circle-declutter-mode")
	});
	return function(e) {
		return a && u.setRadius(a(e)), r && u.setFill(r(e)), i && u.setStroke(i(e)), s && u.setDisplacement(s(e)), c && u.setRotation(c(e)), l && u.setRotateWithView(l(e)), o && u.setScale(o(e)), u;
	};
}
function Bd(e, t) {
	if (!(t in e)) return;
	let n = e[t];
	return n === void 0 ? void 0 : n;
}
function Vd(e, t, n) {
	let r = Bd(e, t);
	if (r === void 0) return;
	let i = bu(r, J, n);
	return function(e) {
		return of(i(e), t);
	};
}
function Hd(e, t, n) {
	let r = Bd(e, t);
	if (r === void 0) return null;
	let i = bu(r, Il, n);
	return function(e) {
		return af(i(e), t);
	};
}
function Ud(e, t, n) {
	let r = Hd(e, t + "pattern-src", n), i = Jd(e, t + "pattern-offset", n), a = Jd(e, t + "pattern-size", n), o = Gd(e, t + "color", n);
	return function(e) {
		return r ? {
			src: r(e),
			offset: i ? i(e) : null,
			size: a ? a(e) : null,
			color: o ? o(e) : null
		} : null;
	};
}
function Wd(e, t, n) {
	let r = Bd(e, t);
	if (r === void 0) return null;
	let i = bu(r, Fl, n);
	return function(e) {
		let n = i(e);
		if (typeof n != "boolean") throw Error(`Expected a boolean for ${t}`);
		return n;
	};
}
function Gd(e, t, n) {
	let r = Bd(e, t);
	if (r === void 0) return null;
	let i = bu(r, Ll, n);
	return function(e) {
		return sf(i(e), t);
	};
}
function Kd(e, t, n) {
	let r = Bd(e, t);
	if (r === void 0) return null;
	if (Array.isArray(r) && (r.length === 0 || typeof r[0] != "string")) {
		let e = r.map((e, r) => {
			if (typeof e == "number") return () => e;
			let i = bu(e, J, n);
			return function(e) {
				return of(i(e), `${t}[${r}]`);
			};
		});
		return function(t) {
			let n = Array(e.length);
			for (let r = 0; r < e.length; ++r) n[r] = e[r](t);
			return n;
		};
	}
	let i = bu(r, Rl, n);
	return function(e) {
		return rf(i(e), t);
	};
}
function qd(e, t, n) {
	let r = Bd(e, t);
	if (r === void 0) return null;
	let i = bu(r, Rl, n);
	return function(e) {
		let n = rf(i(e), t);
		if (n.length !== 2) throw Error(`Expected two numbers for ${t}`);
		return n;
	};
}
function Jd(e, t, n) {
	let r = Bd(e, t);
	if (r === void 0) return null;
	let i = bu(r, Rl, n);
	return function(e) {
		return cf(i(e), t);
	};
}
function Yd(e, t, n) {
	let r = Bd(e, t);
	if (r === void 0) return null;
	let i = bu(r, Rl | J, n);
	return function(e) {
		return lf(i(e), t);
	};
}
function Xd(e, t) {
	let n = Bd(e, t);
	if (n !== void 0) {
		if (typeof n != "number") throw Error(`Expected a number for ${t}`);
		return n;
	}
}
function Zd(e, t) {
	let n = Bd(e, t);
	if (n !== void 0) {
		if (typeof n == "number") return Zn(n);
		if (!Array.isArray(n) || n.length !== 2 || typeof n[0] != "number" || typeof n[1] != "number") throw Error(`Expected a number or size array for ${t}`);
		return n;
	}
}
function Qd(e, t) {
	let n = Bd(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		return n;
	}
}
function $d(e, t) {
	let n = Bd(e, t);
	if (n !== void 0) {
		if (n !== "bottom-left" && n !== "bottom-right" && n !== "top-left" && n !== "top-right") throw Error(`Expected bottom-left, bottom-right, top-left, or top-right for ${t}`);
		return n;
	}
}
function ef(e, t) {
	let n = Bd(e, t);
	if (n !== void 0) {
		if (n !== "pixels" && n !== "fraction") throw Error(`Expected pixels or fraction for ${t}`);
		return n;
	}
}
function tf(e, t) {
	let n = Bd(e, t);
	if (n !== void 0) return rf(n, t);
}
function nf(e, t) {
	let n = Bd(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		if (n !== "declutter" && n !== "obstacle" && n !== "none") throw Error(`Expected declutter, obstacle, or none for ${t}`);
		return n;
	}
}
function rf(e, t) {
	if (!Array.isArray(e)) throw Error(`Expected an array for ${t}`);
	let n = e.length;
	for (let r = 0; r < n; ++r) if (typeof e[r] != "number") throw Error(`Expected an array of numbers for ${t}`);
	return e;
}
function af(e, t) {
	if (typeof e != "string") throw Error(`Expected a string for ${t}`);
	return e;
}
function of(e, t) {
	if (typeof e != "number") throw Error(`Expected a number for ${t}`);
	return e;
}
function sf(e, t) {
	if (typeof e == "string") return e;
	let n = rf(e, t), r = n.length;
	if (r < 3 || r > 4) throw Error(`Expected a color with 3 or 4 values for ${t}`);
	return n;
}
function cf(e, t) {
	let n = rf(e, t);
	if (n.length !== 2) throw Error(`Expected an array of two numbers for ${t}`);
	return n;
}
function lf(e, t) {
	return typeof e == "number" ? e : cf(e, t);
}
// node_modules/ol/layer/BaseVector.js
var uf = { RENDER_ORDER: "renderOrder" }, df = class extends Wc {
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
		return this.get(uf.RENDER_ORDER);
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
		e.declutter ||= {}, n in e.declutter || (e.declutter[n] = new Yc(9));
		let r = this.getRenderer();
		r && r.renderDeclutter(e, t);
	}
	setRenderOrder(e) {
		this.set(uf.RENDER_ORDER, e);
	}
	setStyle(e) {
		this.style_ = e === void 0 ? Cd : e ?? null;
		let t = ff(e);
		this.styleFunction_ = e === null || t === null ? void 0 : xd(t), this.changed();
	}
	setDeclutter(e) {
		this.declutter_ = e ? String(e) : void 0, this.changed();
	}
};
function ff(e) {
	if (e === void 0) return Cd;
	if (!e) return null;
	if (typeof e == "function" || e instanceof bd) return e;
	if (Array.isArray(e) && e.length === 0) return [];
	if (Array.isArray(e) && e[0] instanceof bd) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; ++r) {
			let t = e[r];
			if (!(t instanceof bd)) throw Error("Expected a list of style instances");
			n[r] = t;
		}
		return n;
	}
	return Ad(e);
}
// node_modules/ol/render/Event.js
var pf = class extends Tn {
	constructor(e, t, n, r) {
		super(e), this.inversePixelTransform = t, this.frameState = n, this.context = r ?? void 0;
	}
}, mf = class extends bn {
	constructor(e) {
		super(), this.map_ = e;
	}
	dispatchRenderEvent(e, t) {
		K();
	}
	calculateMatrices2D(e) {
		let t = e.viewState, n = e.coordinateToPixelTransform, r = e.pixelToCoordinateTransform;
		Ar(n, e.size[0] / 2, e.size[1] / 2, 1 / t.resolution, -1 / t.resolution, -t.rotation, -t.center[0], -t.center[1]), Ln(r, n);
	}
	forEachFeatureAtCoordinate(e, t, n, r, i, a, o, s) {
		let c, l = t.viewState;
		function u(e, t, n, r) {
			return i.call(a, t, e ? n : null, r);
		}
		let d = l.projection, f = sr(e.slice(), d), p = [[0, 0]];
		if (d.canWrapX() && r) {
			let e = d.getExtent(), t = Vr(e);
			p.push([-t, 0], [t, 0]);
		}
		let m = t.layerStatesArray, h = m.length, g = [], _ = [];
		for (let r = 0; r < p.length; r++) for (let i = h - 1; i >= 0; --i) {
			let a = m[i], d = a.layer;
			if (d.hasRenderer() && Gc(a, l) && o.call(s, d)) {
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
		return this.forEachFeatureAtCoordinate(e, t, n, r, Rn, this, i, a) !== void 0;
	}
	getMap() {
		return this.map_;
	}
	renderFrame(e) {
		K();
	}
	scheduleExpireIconCache(e) {
		Ru.canExpireCache() && e.postRenderFunctions.push(hf);
	}
};
function hf(e, t) {
	Ru.expire();
}
// node_modules/ol/renderer/Composite.js
var gf = class extends mf {
	constructor(e) {
		super(e), this.fontChangeListenerKey_ = U($u, Pn.PROPERTYCHANGE, e.redrawText, e), this.element_ = Vn ? Sr() : document.createElement("div");
		let t = this.element_.style;
		t.position = "absolute", t.width = "100%", t.height = "100%", t.zIndex = "0", this.element_.className = Ws + " ol-layers";
		let n = e.getViewport();
		n && n.insertBefore(this.element_, n.firstChild || null), this.children_ = [], this.renderedVisible_ = !0;
	}
	dispatchRenderEvent(e, t) {
		let n = this.getMap();
		if (n.hasListener(e)) {
			let r = new pf(e, void 0, t);
			n.dispatchEvent(r);
		}
	}
	disposeInternal() {
		Gn(this.fontChangeListenerKey_), this.element_.remove(), super.disposeInternal();
	}
	renderFrame(e) {
		if (!e) {
			this.renderedVisible_ &&= (this.element_.style.display = "none", !1);
			return;
		}
		this.calculateMatrices2D(e), this.dispatchRenderEvent(Uc.PRECOMPOSE, e);
		let t = e.layerStatesArray.sort((e, t) => e.zIndex - t.zIndex);
		t.some((e) => e.layer instanceof df && e.layer.getDeclutter()) && (e.declutter = {});
		let n = e.viewState;
		this.children_.length = 0;
		let r = this.getMap().getTargetElement(), i;
		dr(r) && (i = r.getContext("2d"), i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, r.width, r.height));
		let a = [], o = i ? r : null;
		for (let r = 0, i = t.length; r < i; ++r) {
			let i = t[r];
			e.layerIndex = r;
			let s = i.layer, c = s.getSourceState();
			if (!Gc(i, n) || c != "ready" && c != "undefined") {
				s.unrender();
				continue;
			}
			let l = s.render(e, o);
			l && (l !== o && (this.children_.push(l), o = l), a.push(i));
		}
		if (this.declutter(e, a), pr(this.element_, this.children_), i) for (let e of this.children_) {
			let t = e.firstElementChild || e, n = e.style.backgroundColor;
			if (n && (!dr(t) || t.width > 0) && (i.fillStyle = n, i.fillRect(0, 0, i.canvas.width, i.canvas.height)), !dr(t) || t.width === 0) continue;
			i.save();
			let r = e.style.opacity || t.style.opacity;
			i.globalAlpha = r === "" ? 1 : Number(r);
			let a = t.style.transform;
			if (a) i.transform(...Cn(a));
			else {
				let e = parseFloat(t.style.width) / t.width, n = parseFloat(t.style.height) / t.height;
				i.transform(e, 0, 0, n, 0, 0);
			}
			i.drawImage(t, 0, 0), i.restore();
		}
		this.dispatchRenderEvent(Uc.POSTCOMPOSE, e), this.renderedVisible_ ||= (this.element_.style.display = "", !0), this.scheduleExpireIconCache(e);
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
function _f(e) {
	e instanceof Wc ? e.setMapInternal(null) : e instanceof Hc && e.getLayers().forEach(_f);
}
function vf(e, t) {
	if (e instanceof Wc) e.setMapInternal(t);
	else if (e instanceof Hc) {
		let n = e.getLayers().getArray();
		for (let e = 0, r = n.length; e < r; ++e) vf(n[e], t);
	}
}
var yf = class extends Sn {
	constructor(e) {
		super(), e ||= {}, this.on, this.once, this.un;
		let t = bf(e);
		this.renderComplete_ = !1, this.loaded_ = !0, this.boundHandleBrowserEvent_ = this.handleBrowserEvent.bind(this), this.ctrlKey_ = !1, this.boundHandleCtrlKey_ = this.handleCtrlKey_.bind(this), this.maxTilesLoading_ = e.maxTilesLoading === void 0 ? 16 : e.maxTilesLoading, this.pixelRatio_ = e.pixelRatio === void 0 ? kr : e.pixelRatio, this.postRenderTimeoutHandle_, this.animationDelayKey_, this.animationDelay_ = this.animationDelay_.bind(this), this.coordinateToPixelTransform_ = Hn(), this.pixelToCoordinateTransform_ = Hn(), this.frameIndex_ = 0, this.frameState_ = null, this.previousExtent_ = null, this.viewPropertyListenerKey_ = null, this.viewChangeListenerKey_ = null, this.layerGroupPropertyListenerKeys_ = null, this.viewport_, this.overlayContainer_, this.overlayContainerStopEvent_, Vn || (this.viewport_ = document.createElement("div"), this.viewport_.className = "ol-viewport" + ("ontouchstart" in window ? " ol-touch" : ""), this.viewport_.style.position = "relative", this.viewport_.style.overflow = "hidden", this.viewport_.style.width = "100%", this.viewport_.style.height = "100%", this.overlayContainer_ = document.createElement("div"), this.overlayContainer_.style.position = "absolute", this.overlayContainer_.style.zIndex = "0", this.overlayContainer_.style.width = "100%", this.overlayContainer_.style.height = "100%", this.overlayContainer_.style.pointerEvents = "none", this.overlayContainer_.className = "ol-overlaycontainer", this.viewport_.appendChild(this.overlayContainer_), this.overlayContainerStopEvent_ = document.createElement("div"), this.overlayContainerStopEvent_.style.position = "absolute", this.overlayContainerStopEvent_.style.zIndex = "0", this.overlayContainerStopEvent_.style.width = "100%", this.overlayContainerStopEvent_.style.height = "100%", this.overlayContainerStopEvent_.style.pointerEvents = "none", this.overlayContainerStopEvent_.className = "ol-overlaycontainer-stopevent", this.viewport_.appendChild(this.overlayContainerStopEvent_)), this.mapBrowserEventHandler_ = null, this.moveTolerance_ = e.moveTolerance, this.keyboardEventTarget_ = t.keyboardEventTarget, this.targetChangeHandlerKeys_ = null, this.targetElement_ = null, Vn || (this.resizeObserver_ = new ResizeObserver(() => this.updateSize())), this.controls = t.controls || (Vn ? new go() : tc()), this.interactions = t.interactions || (Vn ? new go() : Lc({ onFocusOnly: !0 })), this.overlays_ = t.overlays, this.overlayIdIndex_ = {}, this.renderer_ = null, this.postRenderFunctions_ = [], this.tileQueue_ = new Eo(this.getTilePriority.bind(this), this.handleTileChange_.bind(this)), this.addChangeListener(Co.LAYERGROUP, this.handleLayerGroupChanged_), this.addChangeListener(Co.VIEW, this.handleViewChanged_), this.addChangeListener(Co.SIZE, this.handleSizeChanged_), this.addChangeListener(Co.TARGET, this.handleTargetChanged_), this.setProperties(t.values);
		let n = this;
		e.view && !(e.view instanceof Fs) && e.view.then(function(e) {
			n.setView(new Fs(e));
		}), this.controls.addEventListener(po.ADD, ((e) => {
			e.element.setMap(this);
		})), this.controls.addEventListener(po.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.interactions.addEventListener(po.ADD, ((e) => {
			e.element.setMap(this);
		})), this.interactions.addEventListener(po.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.overlays_.addEventListener(po.ADD, ((e) => {
			this.addOverlayInternal_(e.element);
		})), this.overlays_.addEventListener(po.REMOVE, ((e) => {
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
		vf(e.layer, this);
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
		let i = n.hitTolerance === void 0 ? 0 : n.hitTolerance, a = n.layerFilter === void 0 ? Rn : n.layerFilter, o = n.checkWrapped !== !1;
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
				n instanceof Hc ? t(n.getLayers()) : e.push(n);
			});
		}
		return t(this.getLayers()), e;
	}
	hasFeatureAtPixel(e, t) {
		if (!this.frameState_ || !this.renderer_) return !1;
		let n = this.getCoordinateFromPixelInternal(e);
		t = t === void 0 ? {} : t;
		let r = t.layerFilter === void 0 ? Rn : t.layerFilter, i = t.hitTolerance === void 0 ? 0 : t.hitTolerance, a = t.checkWrapped !== !1;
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
		return this.get(Co.TARGET);
	}
	getTargetElement() {
		return this.targetElement_;
	}
	getCoordinateFromPixel(e, t) {
		let n = kn(this.getCoordinateFromPixelInternal(e), this.getView().getProjection());
		if (t?.wrapX && n) {
			let e = Kn() || this.getView().getProjection();
			sr(n, e);
		}
		return n;
	}
	getCoordinateFromPixelInternal(e) {
		let t = this.frameState_;
		return t ? xn(t.pixelToCoordinateTransform, e.slice()) : null;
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
		return this.get(Co.LAYERGROUP);
	}
	setLayers(e) {
		let t = this.getLayerGroup();
		if (e instanceof go) {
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
		this.renderComplete_ = (this.hasListener(So.LOADSTART) || this.hasListener(So.LOADEND) || this.hasListener(Uc.RENDERCOMPLETE)) && !this.tileQueue_.getTilesLoading() && !this.tileQueue_.getCount() && !this.getLoadingOrNotReady();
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
		let n = this.getView().getProjection(), r = En(e, n);
		return t?.wrapX && this.frameState_ && (r = Qn(r.slice(), n, this.frameState_.viewState.center[0])), this.getPixelFromCoordinateInternal(r);
	}
	getPixelFromCoordinateInternal(e) {
		let t = this.frameState_;
		return t ? xn(t.coordinateToPixelTransform, e.slice(0, 2)) : null;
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
		return this.get(Co.SIZE);
	}
	getView() {
		return this.get(Co.VIEW);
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
		return Do(this.frameState_, e, t, n, r);
	}
	handleBrowserEvent(e, t) {
		t ||= e.type;
		let n = new vo(t, this, e);
		this.handleMapBrowserEvent(n);
	}
	handleCtrlKey_(e) {
		let t = e;
		this.ctrlKey_ = t.key === "Control" ? t.type === G.KEYDOWN : t.ctrlKey;
	}
	handleMapBrowserEvent(e) {
		if (e.originalEvent.ctrlKey === !1 && (this.ctrlKey_ = !1), e.ctrlKey = this.ctrlKey_, !this.frameState_) return;
		let t = e.originalEvent, n = t.type;
		if (n === bo.POINTERDOWN || n === G.WHEEL || n === G.KEYDOWN) {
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
			if (i && (i[Oo.ANIMATING] || i[Oo.INTERACTING])) {
				let t = Date.now() - e.time > 8;
				n = t ? 0 : 8, r = t ? 0 : 2;
			}
			if (t.getTilesLoading() < n) {
				let e = t.getCount();
				t.reprioritize(), t.getCount() < e && this.updateRenderComplete_(), t.loadMoreTiles(n, r);
			}
		}
		e && this.renderer_ && !e.animate && (this.renderComplete_ ? (this.hasListener(Uc.RENDERCOMPLETE) && this.renderer_.dispatchRenderEvent(Uc.RENDERCOMPLETE, e), this.loaded_ === !1 && (this.loaded_ = !0, this.dispatchEvent(new _o(So.LOADEND, this, e)))) : this.loaded_ === !0 && (this.loaded_ = !1, this.dispatchEvent(new _o(So.LOADSTART, this, e))));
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
			for (let t = 0, n = e.length; t < n; ++t) Gn(e[t]);
			this.targetChangeHandlerKeys_ = null;
			let t = this.getOwnerDocument();
			t.removeEventListener(G.KEYDOWN, this.boundHandleCtrlKey_, !0), t.removeEventListener(G.KEYUP, this.boundHandleCtrlKey_, !0), this.ctrlKey_ = !1, this.viewport_.removeEventListener(G.CONTEXTMENU, this.boundHandleBrowserEvent_), this.viewport_.removeEventListener(G.WHEEL, this.boundHandleBrowserEvent_), this.mapBrowserEventHandler_.dispose(), this.mapBrowserEventHandler_ = null, this.viewport_.remove();
		}
		if (this.targetElement_ && !dr(this.targetElement_)) {
			this.resizeObserver_?.unobserve(this.targetElement_);
			let e = this.targetElement_.getRootNode();
			e instanceof ShadowRoot && this.resizeObserver_.unobserve(e.host), this.setSize(void 0);
		}
		let e = this.getTarget(), t = typeof e == "string" ? document.getElementById(e) : e;
		if (this.targetElement_ = t, !t) this.renderer_ &&= (clearTimeout(this.postRenderTimeoutHandle_), this.postRenderTimeoutHandle_ = void 0, this.postRenderFunctions_.length = 0, this.renderer_.dispose(), null), this.animationDelayKey_ &&= (cancelAnimationFrame(this.animationDelayKey_), void 0);
		else {
			if (dr(t) || t.appendChild(this.viewport_), this.renderer_ ||= new gf(this), !dr(t)) {
				this.mapBrowserEventHandler_ = new xo(this, this.moveTolerance_);
				for (let e in yo) this.mapBrowserEventHandler_.addEventListener(yo[e], this.handleMapBrowserEvent.bind(this));
				this.viewport_.addEventListener(G.CONTEXTMENU, this.boundHandleBrowserEvent_, !1), this.viewport_.addEventListener(G.WHEEL, this.boundHandleBrowserEvent_, $n ? { passive: !1 } : !1);
				let e = this.getOwnerDocument();
				e.addEventListener(G.KEYDOWN, this.boundHandleCtrlKey_, !0), e.addEventListener(G.KEYUP, this.boundHandleCtrlKey_, !0);
				let n;
				if (this.keyboardEventTarget_) n = this.keyboardEventTarget_;
				else {
					let e = t.getRootNode();
					n = e instanceof ShadowRoot ? e.host : t;
				}
				if (this.targetChangeHandlerKeys_ = [U(n, G.KEYDOWN, this.handleBrowserEvent, this), U(n, G.KEYPRESS, this.handleBrowserEvent, this)], !dr(t)) {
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
		this.viewPropertyListenerKey_ &&= (Gn(this.viewPropertyListenerKey_), null), this.viewChangeListenerKey_ &&= (Gn(this.viewChangeListenerKey_), null);
		let e = this.getView();
		e && (this.updateViewportSize_(this.getSize()), this.viewPropertyListenerKey_ = U(e, Pn.PROPERTYCHANGE, this.handleViewPropertyChanged_, this), this.viewChangeListenerKey_ = U(e, G.CHANGE, this.handleViewPropertyChanged_, this), e.resolveConstraints(0)), this.render();
	}
	handleLayerGroupChanged_() {
		this.layerGroupPropertyListenerKeys_ &&= (this.layerGroupPropertyListenerKeys_.forEach(Gn), null);
		let e = this.getLayerGroup();
		e && (this.handleLayerAdd_(new Bc("addlayer", e)), this.layerGroupPropertyListenerKeys_ = [
			U(e, Pn.PROPERTYCHANGE, this.render, this),
			U(e, G.CHANGE, this.render, this),
			U(e, "addlayer", this.handleLayerAdd_, this),
			U(e, "removelayer", this.handleLayerRemove_, this)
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
		_f(e.layer);
	}
	removeOverlay(e) {
		return this.getOverlays().remove(e);
	}
	renderFrame_(e) {
		let t = this.getSize(), n = this.getView(), r = this.frameState_, i = null;
		if (t !== void 0 && br(t) && n && n.isDef()) {
			let r = n.getHints(this.frameState_ ? this.frameState_.viewHints : void 0), a = n.getState();
			if (i = {
				animate: !1,
				coordinateToPixelTransform: this.coordinateToPixelTransform_,
				declutter: null,
				extent: Lr(a.center, a.resolution, a.rotation, t),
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
				mapId: zr(this),
				renderTargets: {}
			}, a.nextCenter && a.nextResolution) {
				let e = isNaN(a.nextRotation) ? a.rotation : a.nextRotation;
				i.nextExtent = Lr(a.nextCenter, a.nextResolution, e, t);
			}
		}
		this.frameState_ = i, this.renderer_.renderFrame(i), i && (i.animate && this.render(), Array.prototype.push.apply(this.postRenderFunctions_, i.postRenderFunctions), r && (this.previousExtent_ && (Rr(this.previousExtent_) || qr(i.extent, this.previousExtent_)) || (this.dispatchEvent(new _o(So.MOVESTART, this, r)), this.previousExtent_ = Kr(this.previousExtent_))), this.previousExtent_ && !i.viewHints[Oo.ANIMATING] && !i.viewHints[Oo.INTERACTING] && !qr(i.extent, this.previousExtent_) && (this.dispatchEvent(new _o(So.MOVEEND, this, i)), Jr(i.extent, this.previousExtent_))), this.dispatchEvent(new _o(So.POSTRENDER, this, i)), this.updateRenderComplete_(), this.postRenderTimeoutHandle_ ||= setTimeout(() => {
			this.postRenderTimeoutHandle_ = void 0, this.handlePostRender();
		}, 0);
	}
	setLayerGroup(e) {
		let t = this.getLayerGroup();
		t && this.handleLayerRemove_(new Bc("removelayer", t)), this.set(Co.LAYERGROUP, e);
	}
	setSize(e) {
		this.set(Co.SIZE, e);
	}
	setTarget(e) {
		this.set(Co.TARGET, e);
	}
	setView(e) {
		if (!e || e instanceof Fs) {
			this.set(Co.VIEW, e);
			return;
		}
		this.set(Co.VIEW, new Fs());
		let t = this;
		e.then(function(e) {
			t.setView(new Fs(e));
		});
	}
	updateSize() {
		let e = this.getTargetElement(), t;
		if (e) {
			let n, r;
			if (dr(e)) {
				let t = e.getContext("2d").getTransform();
				n = e.width / t.a, r = e.height / t.d;
			} else {
				let t = getComputedStyle(e);
				n = e.offsetWidth - parseFloat(t.borderLeftWidth) - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight) - parseFloat(t.borderRightWidth), r = e.offsetHeight - parseFloat(t.borderTopWidth) - parseFloat(t.paddingTop) - parseFloat(t.paddingBottom) - parseFloat(t.borderBottomWidth);
			}
			!isNaN(n) && !isNaN(r) && (t = [Math.max(0, n), Math.max(0, r)], !br(t) && (e.offsetWidth || e.offsetHeight || e.getClientRects().length) && Mn("No map visible because the map container's width or height are 0."));
		}
		let n = this.getSize();
		!t || n && Dn(t, n) || (this.updateViewportSize_(t), this.setSize(t));
	}
	updateViewportSize_(e) {
		let t = this.getView();
		t && t.setViewportSize(e);
	}
};
function bf(e) {
	let t = null;
	e.keyboardEventTarget !== void 0 && (t = typeof e.keyboardEventTarget == "string" ? document.getElementById(e.keyboardEventTarget) : e.keyboardEventTarget);
	let n = {}, r = e.layers && typeof e.layers.getLayers == "function" ? e.layers : new Hc({ layers: e.layers });
	n[Co.LAYERGROUP] = r, n[Co.TARGET] = e.target, n[Co.VIEW] = e.view instanceof Fs ? e.view : new Fs();
	let i;
	e.controls !== void 0 && (Array.isArray(e.controls) ? i = new go(e.controls.slice()) : (ir(typeof e.controls.getArray == "function", "Expected `controls` to be an array or an `ol/Collection.js`"), i = e.controls));
	let a;
	e.interactions !== void 0 && (Array.isArray(e.interactions) ? a = new go(e.interactions.slice()) : (ir(typeof e.interactions.getArray == "function", "Expected `interactions` to be an array or an `ol/Collection.js`"), a = e.interactions));
	let o;
	return e.overlays === void 0 ? o = new go() : Array.isArray(e.overlays) ? o = new go(e.overlays.slice()) : (ir(typeof e.overlays.getArray == "function", "Expected `overlays` to be an array or an `ol/Collection.js`"), o = e.overlays), {
		controls: i,
		interactions: a,
		keyboardEventTarget: t,
		overlays: o,
		values: n
	};
}
// node_modules/ol/Overlay.js
var xf = {
	ELEMENT: "element",
	MAP: "map",
	OFFSET: "offset",
	POSITION: "position",
	POSITIONING: "positioning"
}, Sf = class extends Sn {
	constructor(e) {
		super(), this.on, this.once, this.un, this.options = e, this.id = e.id, this.insertFirst = e.insertFirst === void 0 || e.insertFirst, this.stopEvent = e.stopEvent === void 0 || e.stopEvent, this.element = document.createElement("div"), this.element.className = e.className === void 0 ? "ol-overlay-container " + Us : e.className, this.element.style.position = "absolute", this.element.style.pointerEvents = "auto", this.autoPan = e.autoPan === !0 ? {} : e.autoPan || void 0, this.rendered = {
			transform_: "",
			visible: !0
		}, this.mapPostrenderListenerKey = null, this.addChangeListener(xf.ELEMENT, this.handleElementChanged), this.addChangeListener(xf.MAP, this.handleMapChanged), this.addChangeListener(xf.OFFSET, this.handleOffsetChanged), this.addChangeListener(xf.POSITION, this.handlePositionChanged), this.addChangeListener(xf.POSITIONING, this.handlePositioningChanged), e.element !== void 0 && this.setElement(e.element), this.setOffset(e.offset === void 0 ? [0, 0] : e.offset), this.setPositioning(e.positioning || "top-left"), e.position !== void 0 && this.setPosition(e.position);
	}
	getElement() {
		return this.get(xf.ELEMENT);
	}
	getId() {
		return this.id;
	}
	getMap() {
		return this.get(xf.MAP) || null;
	}
	getOffset() {
		return this.get(xf.OFFSET);
	}
	getPosition() {
		return this.get(xf.POSITION);
	}
	getPositioning() {
		return this.get(xf.POSITIONING);
	}
	handleElementChanged() {
		_r(this.element);
		let e = this.getElement();
		e && this.element.appendChild(e);
	}
	handleMapChanged() {
		this.mapPostrenderListenerKey &&= (this.element?.remove(), Gn(this.mapPostrenderListenerKey), null);
		let e = this.getMap();
		if (e) {
			this.mapPostrenderListenerKey = U(e, So.POSTRENDER, this.render, this), this.updatePixelPosition();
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
		this.set(xf.ELEMENT, e);
	}
	setMap(e) {
		this.set(xf.MAP, e);
	}
	setOffset(e) {
		this.set(xf.OFFSET, e);
	}
	setPosition(e) {
		this.set(xf.POSITION, e);
	}
	performAutoPan() {
		this.autoPan && this.panIntoView(this.autoPan);
	}
	panIntoView(e) {
		let t = this.getMap();
		if (!t || !t.getTargetElement() || !this.get(xf.POSITION)) return;
		let n = t.getSize(), r = this.getElement();
		if (!n || !r) return;
		let i = t.getTargetElement();
		if (!i) return;
		let a = this.getRect(i, n), o = this.getRect(r, [tr(r), Er(r)]);
		e ||= {};
		let s = e.margin === void 0 ? 20 : e.margin;
		if (!Zr(a, o)) {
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
		this.set(xf.POSITIONING, e);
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
}, Cf = new Nn({
	code: "trpg-scene",
	units: "pixels"
}), wf = (e) => [e.x, -e.y], Tf = (e) => ({
	x: e[0],
	y: -e[1]
}), Ef = (e) => [
	e.minX,
	-e.maxY,
	e.maxX,
	-e.minY
], Df = 250, Of = (e) => new Fs({
	projection: Cf,
	center: e.center ?? [0, 0],
	resolution: e.resolution ?? 1,
	enableRotation: !1,
	constrainResolution: !1,
	smoothResolutionConstraint: !1,
	minResolution: 2 ** -(e.max ?? 20),
	maxResolution: 2 ** -(e.min ?? -20),
	...e.within ? {
		extent: Ef(e.within),
		constrainOnlyCenter: !0,
		smoothExtentConstraint: !0
	} : {}
});
function kf(e, t) {
	e.tabIndex = 0;
	let n = new yf({
		target: e,
		keyboardEventTarget: e,
		controls: [],
		view: Of({}),
		moveTolerance: 3,
		interactions: Lc({
			altShiftDragRotate: !1,
			pinchRotate: !1,
			doubleClickZoom: !1,
			mouseWheelZoom: !1,
			shiftDragZoom: !1,
			dragPan: !1,
			keyboard: !1
		})
	}), r = new xc({ kinetic: new fo(-.005, .05, 100) });
	n.addInteraction(r), n.addInteraction(new kc({ condition: (e) => t() && pc(e) && !no() })), n.addInteraction(new Ac({ condition: (e) => t() && !e.originalEvent.ctrlKey && !e.originalEvent.metaKey }));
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
	}, p = () => -Math.log2(d().getResolution() ?? 1), m = () => Tf(d().getCenter() ?? [0, 0]), h = () => {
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
			...e.center ? { center: wf(e.center) } : {},
			...e.zoom === void 0 ? {} : { resolution: 2 ** -g(e.zoom) },
			...e.anchor ? { anchor: wf(e.anchor) } : {}
		};
		n.cancelAnimations(), t ? n.animate({
			...r,
			duration: Df
		}) : (r.resolution && e.anchor ? n.adjustResolution(r.resolution / n.getResolution(), wf(e.anchor)) : r.resolution && n.setResolution(r.resolution), r.center && n.setCenter(r.center));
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
	function ee(e, t) {
		l = e, u = t, o = t.min, s = Math.max(t.max, c);
		let r = e.maxX - e.minX, i = e.maxY - e.minY;
		n.setView(Of({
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
		e !== c && (c = e, l && s !== Math.max(u.max, c) && ee(l, u));
	}
	let E = /* @__PURE__ */ new Set(), D = /* @__PURE__ */ new Set(), O = null;
	n.on("click", (e) => {
		let t = e, [n, r] = t.pixel, i = Date.now(), a = t.originalEvent.pointerType === "touch" ? 20 : 6, o = !!O && i - O.t < 450 && Math.hypot(O.x - n, O.y - r) < a;
		O = o ? null : {
			x: n,
			y: r,
			t: i
		};
		for (let e of E) if (e(t, o) === !0) return;
		if (o) for (let e of D) e(t);
	});
	let k = 0, te = null, ne = 0, re, ie = /* @__PURE__ */ new Set(), A = (e) => {
		e.preventDefault();
		for (let e of ie) e();
		k += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1), te = y(e), re ? clearTimeout(re) : d().beginInteraction(), re = setTimeout(() => {
			re = void 0, d().getInteracting() && d().endInteraction(0);
		}, 120), ne ||= requestAnimationFrame(() => {
			ne = 0;
			let e = p() - k * .0015 / Math.LN2;
			k = 0, te && S({
				zoom: e,
				anchor: v(te)
			}, !1);
		});
	};
	e.addEventListener("wheel", A, { passive: !1 });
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
		limit: ee,
		reach: T,
		minZoom: () => o,
		maxZoom: () => s,
		onMove: ae(i),
		onRest: ae(a),
		onWheel: ae(ie),
		onClick: ae(E),
		onDouble: ae(D),
		pointOf: (e) => Tf(e.coordinate),
		panning: (e) => {
			r.setActive(e);
		},
		destroy: () => {
			cancelAnimationFrame(ne), clearTimeout(re), E.clear(), D.clear(), e.removeEventListener("wheel", A), i.clear(), a.clear(), n.setTarget(void 0), n.dispose();
		}
	};
}
function Af(e, t, n) {
	let r = e;
	return e instanceof HTMLCanvasElement && (r = document.createElement("div"), r.className = "mn-paint", r.style.cssText = "inset:0;pointer-events:none", e.style.position = "absolute", r.append(e)), r.style.position = "absolute", new Wc({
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
function jf(e, t, n) {
	let r = document.createElement("canvas"), i = r.getContext("2d");
	return r.className = e, r.style.cssText = "left:0;top:0;pointer-events:none", Af(r, t, (e) => {
		let t = window.devicePixelRatio || 1, a = Math.round(e.w * t), o = Math.round(e.h * t);
		(r.width !== a || r.height !== o) && (r.width = a, r.height = o), r.style.width = `${e.w}px`, r.style.height = `${e.h}px`, i.save();
		try {
			i.setTransform(t, 0, 0, t, 0, 0), i.clearRect(0, 0, e.w, e.h), n(i, e);
		} finally {
			i.restore();
		}
	});
}
var Mf = {
	base: 0,
	tiles: 100,
	objects: 150,
	light: 160,
	head: 170,
	marks: 180,
	grid: 200,
	templates: 260,
	features: 300,
	ring: 400,
	select: 410,
	pulse: 420,
	labels: 430,
	tools: 440,
	handles: 450
};
function Nf(e, t, n, r) {
	let i = new Sf({
		element: t,
		position: wf(n),
		offset: r,
		stopEvent: !0
	});
	return e.map.addOverlay(i), {
		move: (e) => i.setPosition(wf(e)),
		remove: () => {
			e.map.removeOverlay(i);
		}
	};
}
function Pf(e, t, n) {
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
// src/ui/map-next/LossList.vue?vue&type=script&setup=true&lang.ts
var Ff = {
	class: "mn-loss",
	"data-testid": "loss-list"
}, If = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, Lf = {
	key: 1,
	class: "trpg-field__hint",
	role: "status"
}, Rf = {
	key: 3,
	class: "trpg-field__hint mn-loss__names",
	"data-testid": "loss-note-names"
}, zf = /* @__PURE__ */ o({
	__name: "LossList",
	props: /*@__PURE__*/ Jt({
		what: {},
		loss: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ Jt(["ready"], ["update:modelValue"]),
	setup(e, { emit: n }) {
		let i = e, a = ae(e, "modelValue"), o = n, s = p(), c = V(null), l = m(() => i.loss ?? c.value), u = V(""), d = 0;
		t(() => JSON.stringify(i.what), async () => {
			let e = ++d;
			if (c.value = null, u.value = "", i.loss) o("ready", !0);
			else {
				o("ready", !1);
				try {
					let t = await s.deletionLoss(i.what);
					e === d && (c.value = t, o("ready", !0));
				} catch (t) {
					e === d && (u.value = t instanceof Error ? t.message : String(t), o("ready", !0));
				}
			}
		}, { immediate: !0 });
		let f = m(() => "table" in i.what), h = m(() => !("refs" in i.what) && !f.value), g = m(() => l.value?.notes.filter((e) => !e.elsewhere) ?? []), _ = (e) => e.map((e) => `《${e.name || "没有名字的笔记"}》`).join(""), v = (e) => e.toLocaleString("en-US"), y = m(() => {
			let e = l.value;
			if (!e) return [];
			let t = [];
			return h.value && e.places && !("file" in i.what && i.what.all) && t.push(`图上的 ${v(e.places)} 个地点一起删掉。`), h.value && e.tables.length && t.push(`跟这张图一起导入的表一起删掉：${e.tables.map((e) => e.name).join("、")}。`), f.value && e.tables.length > 1 && t.push(`这几张表在同一份文件里，一起删掉：${e.tables.map((e) => e.name).join("、")}。`), e.extras && t.push("包内其余资料（角色、物品等原样存着的记录）一起删掉。"), e.rels && t.push(`${v(e.rels)} 条关联自动断开。`), e.tableNotes.length && t.push(f.value ? `有 ${e.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${_(e.tableNotes)}里放着这些表，只去掉那一块，字不动。`), t;
		});
		return (e, t) => (I(), ht("div", Ff, [
			u.value ? (I(), ht("p", If, [ge(Tt, {
				name: "warning",
				size: 14
			}), j("数不出会影响什么：" + E(u.value), 1)])) : l.value ? r("", !0) : (I(), ht("p", Lf, "正在数会影响什么…")),
			(I(!0), ht(Ie, null, gt(y.value, (e) => (I(), ht("p", {
				key: e,
				class: "mn-remove__keep"
			}, E(e), 1))), 128)),
			g.value.length ? (I(), yt(Ut, {
				key: 2,
				modelValue: a.value,
				"onUpdate:modelValue": t[0] ||= (e) => a.value = e,
				class: "mn-form__check",
				"data-testid": "loss-notes"
			}, {
				default: pt(() => [j("上面的 " + E(g.value.length) + " 篇笔记也删掉", 1)]),
				_: 1
			}, 8, ["modelValue"])) : r("", !0),
			g.value.length && h.value ? (I(), ht("p", Rf, "挂在要删的东西上的：" + E(_(g.value)), 1)) : r("", !0)
		]));
	}
}), Bf = {
	key: 0,
	class: "trpg-field__err mn-form__fail",
	role: "alert",
	"data-testid": "confirm-failure"
}, Vf = {
	key: 1,
	"data-testid": "loss-also"
}, Hf = { class: "mn-form__actions" }, Uf = ["disabled"], Wf = /* @__PURE__ */ o({
	__name: "LossConfirm",
	props: {
		what: {},
		yes: {},
		run: { type: Function },
		also: {}
	},
	setup(e) {
		let t = e, n = ie(), i = V(""), a = V(!1), o = V(!1), s = V(!1);
		async function c() {
			if (!a.value && o.value) {
				a.value = !0, i.value = "";
				try {
					await t.run(s.value), n.done();
				} catch (e) {
					i.value = e instanceof Error ? e.message : String(e);
				} finally {
					a.value = !1;
				}
			}
		}
		return (t, l) => (I(), ht("form", {
			class: "mn-form",
			"data-testid": "loss-confirm",
			novalidate: "",
			onSubmit: Xe(c, ["prevent"])
		}, [
			i.value ? (I(), ht("p", Bf, [ge(Tt, {
				name: "warning",
				size: 14
			}), j("没有成功：" + E(i.value), 1)])) : r("", !0),
			e.also ? (I(), ht("p", Vf, E(e.also), 1)) : r("", !0),
			ge(zf, {
				modelValue: s.value,
				"onUpdate:modelValue": l[0] ||= (e) => s.value = e,
				what: e.what,
				onReady: l[1] ||= (e) => o.value = e
			}, null, 8, ["modelValue", "what"]),
			l[3] ||= P("p", { class: "trpg-field__hint" }, "删完可以撤销。", -1),
			P("div", Hf, [P("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "submit",
				disabled: a.value || !o.value,
				"data-testid": "confirm-yes"
			}, E(e.yes), 9, Uf), P("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				"data-testid": "confirm-no",
				onClick: l[2] ||= (e) => hn(n).done()
			}, "取消")])
		], 32));
	}
});
// src/ui/map-next/delete-asking.ts
async function Gf(e, t, n) {
	return (await p().deletionLoss({ refs: e })).notes.some((e) => !e.elsewhere) ? (ie().open({
		key: "delete-asking",
		title: t,
		component: d(Wf),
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
// src/stores/pick.ts
function Kf(e) {
	if (e.to.kind === "note" || e.to.kind === "spot" || e.to.kind === "quick") throw Error(`「${e.name}」不能关联`);
	return e.to;
}
var qf = (e, t) => new Promise((n) => {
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
function Jf(e) {
	let n = M(null), r = M([]), i = V(!1), a = V(""), o = V(""), s = V(!1), c = null;
	function l() {
		let e = n.value;
		n.value = null, r.value = [], i.value = !1, a.value = "", o.value = "", c = null, s.value = !1, e?.ended?.();
	}
	function u(e, t, r = "page") {
		d(), n.value = e, c = t, s.value = r === "map";
	}
	function d() {
		let e = c;
		l(), e?.();
	}
	function f(e) {
		n.value === e && l();
	}
	function p(e) {
		let t = n.value?.state(e) ?? null;
		return t === null ? "" : t === "here" ? "已经在这里" : t === "self" ? "就是它自己" : t.no;
	}
	let h = m(() => new Set(r.value.map((e) => e.key))), g = m(() => n.value?.lost() ?? null), _ = m(() => !!n.value && r.value.length > 0 && !i.value && !g.value);
	function v(e) {
		r.value = r.value.filter((t) => t.key !== e), a.value = "";
	}
	function y(e) {
		let t = n.value;
		t && !i.value && (o.value = "", h.value.has(e.key) ? v(e.key) : p(e.key) || (r.value = t.many ? [...r.value, e] : [e], a.value = ""));
	}
	function b(e) {
		return !n.value || i.value || p(e.key) ? !1 : (r.value = [e], a.value = "", !0);
	}
	async function x() {
		let t = n.value, o = e.version.value;
		if (!t || !_.value) return !1;
		i.value = !0, a.value = "";
		try {
			await t.finish(r.value);
		} catch (e) {
			return n.value === t && (i.value = !1, a.value = `没存上：${e instanceof Error ? e.message : String(e)}`), !1;
		}
		return n.value === t && e.version.value === o && d(), !0;
	}
	return t([e.version, e.page], () => {
		n.value && d();
	}, { flush: "sync" }), t(() => n.value?.has ? r.value.filter((e) => !n.value.has(e.key)) : [], (e) => {
		if (!e.length) return;
		let t = new Set(e.map((e) => e.key));
		r.value = r.value.filter((e) => !t.has(e.key)), o.value = `${e.map((e) => `「${e.name}」`).join("")}已经不在了，去掉了`;
	}), {
		job: n,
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
		why: p,
		toggle: y,
		only: b,
		drop: v,
		finish: x
	};
}
var Yf = b("pick", () => Jf({
	version: S(ut(), "contextVersion"),
	page: S(te(), "page")
})), Xf = V(null), Zf = 0;
function Qf(e = {}) {
	Xf.value = {
		...e,
		n: ++Zf
	}, te().go("notes");
}
// src/ui/map-next/tool-sets.ts
var $f = [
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
		id: "fog",
		label: "迷雾",
		icon: "cloud-fog",
		key: "F",
		desc: "手动揭开和遮住迷雾"
	}
], ep = (e) => $f.find((t) => t.id === e), tp = "general", np = $f.map((e) => e.id), rp = [{
	id: tp,
	name: "通用",
	tools: [...np],
	builtin: !0
}, {
	id: "all",
	name: "全部工具",
	tools: [...np],
	builtin: !0
}], ip = [
	"通用",
	"全部工具",
	"跑团",
	"改图"
], ap = "每个工具集至少保留 1 个工具", op = () => ({
	activeToolSetId: tp,
	customToolSets: []
}), sp = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function cp(e) {
	let t = op();
	if (!sp(e)) return t;
	let n = /* @__PURE__ */ new Set();
	if (Array.isArray(e.customToolSets)) for (let r of e.customToolSets) {
		if (!sp(r) || typeof r.id != "string" || !r.id.startsWith("custom:") || typeof r.name != "string" || n.has(r.id)) continue;
		let e = r.name.trim();
		if (!e || e.length > 20 || ip.includes(e) || t.customToolSets.some((t) => t.name === e)) continue;
		let i = Array.isArray(r.tools) ? r.tools.map((e) => e === "walls" ? "draw" : e).filter((e) => np.includes(e)) : [], a = i.filter((e, t) => i.indexOf(e) === t);
		a.length && (n.add(r.id), t.customToolSets.push({
			id: r.id,
			name: e,
			tools: a
		}));
	}
	return typeof e.activeToolSetId == "string" && [...rp, ...t.customToolSets].some((t) => t.id === e.activeToolSetId) && (t.activeToolSetId = e.activeToolSetId), t;
}
var lp = (e) => [...rp.map((e) => ({
	...e,
	tools: [...e.tools]
})), ...e.customToolSets], up = (e, t) => lp(e).find((e) => e.id === t) ?? lp(e)[0];
function dp(e, t, n) {
	let r = t.trim();
	return r ? r.length > 20 ? "名称最多 20 个字" : ip.includes(r) || e.customToolSets.some((e) => e.id !== n && e.name === r) ? "已有同名工具集，请换个名称" : "" : "工具集名称不能为空";
}
var fp = 0, pp = () => `custom:${Date.now().toString(36)}${(fp++).toString(36)}`;
function mp(e, t, n = [...np]) {
	let r = dp(e, t);
	if (r) throw Error(r);
	let i = {
		id: pp(),
		name: t.trim(),
		tools: n.length ? [...n] : [...np]
	};
	return {
		activeToolSetId: i.id,
		customToolSets: [...e.customToolSets, i]
	};
}
function hp(e, t, n) {
	let r = dp(e, n, t);
	if (r) throw Error(r);
	return {
		...e,
		customToolSets: e.customToolSets.map((e) => e.id === t ? {
			...e,
			name: n.trim()
		} : e)
	};
}
function gp(e, t) {
	let n = up(e, t), r = `${n.name} 副本`.slice(0, 20), i = r, a = 2;
	for (; dp(e, i);) i = `${r.slice(0, 20 - String(a).length - 1)} ${a++}`;
	return mp(e, i, n.tools);
}
function _p(e, t) {
	return {
		customToolSets: e.customToolSets.filter((e) => e.id !== t),
		activeToolSetId: e.activeToolSetId === t ? tp : e.activeToolSetId
	};
}
function vp(e, t, n) {
	let r = e.customToolSets.find((e) => e.id === t);
	if (!r) return {
		prefs: e,
		error: ""
	};
	let i = r.tools.includes(n);
	if (i && r.tools.length <= 1) return {
		prefs: e,
		error: ap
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
function yp(e, t, n, r) {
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
var bp = "trpg-assistant:map-tools-v1", xp = "trpg-assistant:map-scene-local-v1", Sp = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Cp(e) {
	try {
		return typeof localStorage > "u" ? null : JSON.parse(localStorage.getItem(e) ?? "null");
	} catch (e) {
		return console.warn("[trpg-assistant] 读取地图本机偏好失败", e), null;
	}
}
function wp(e, t) {
	try {
		typeof localStorage < "u" && localStorage.setItem(e, JSON.stringify(t));
	} catch (e) {
		console.warn("[trpg-assistant] 保存地图本机偏好失败", e);
	}
}
var Tp = _(cp(Cp(bp)));
function Ep(e) {
	Tp.activeToolSetId = e.activeToolSetId, Tp.customToolSets = e.customToolSets;
}
t(Tp, () => wp(bp, {
	activeToolSetId: Tp.activeToolSetId,
	customToolSets: Tp.customToolSets
}), { deep: !0 });
function Dp() {
	let e = Cp(xp), t = {};
	if (Sp(e) && Sp(e.grid)) for (let [n, r] of Object.entries(e.grid)) typeof r == "boolean" && (t[n] = r);
	return t;
}
var Op = _(Dp());
t(Op, () => wp(xp, { grid: Op }), { deep: !0 });
var kp = (e, t) => {
	Op[e] = t;
}, Ap = (e) => {
	delete Op[e];
}, jp = "trpg-assistant:map-light-v1", Mp = Cp(jp), Np = _({
	on: !(Sp(Mp) && Mp.on === !1),
	baked: Sp(Mp) && Mp.baked === !0,
	quality: Sp(Mp) && (Mp.quality === "saver" || Mp.quality === "high") ? Mp.quality : "balanced"
});
t(Np, () => wp(jp, {
	on: Np.on,
	baked: Np.baked,
	quality: Np.quality
}), { deep: !0 });
var Pp = "trpg-assistant:map-light-range-v1", Fp = Cp(Pp), Ip = (e) => typeof e == "number" && Number.isFinite(e) && e >= 0 && e < 1e5, Lp = _({ last: Sp(Fp) && Ip(Fp.bright) && Ip(Fp.dim) ? {
	bright: Fp.bright,
	dim: Fp.dim
} : null });
function Rp(e) {
	Lp.last = e, wp(Pp, e);
}
var zp = _({
	unsupported: !1,
	failed: "",
	lowered: null,
	scene: ""
});
function Bp(e) {
	zp.scene !== e && Object.assign(zp, {
		scene: e,
		failed: "",
		lowered: null
	});
}
var Vp = (e) => e?.baked ? "baked" : "on", Hp = (e) => zp.unsupported ? "这台设备画不出光影" : zp.failed === e ? "这张图画不出光影" : "", Up = "添加底图或数据后可用", Wp = "插件在另一个窗口里已打开，这个窗口只能查看", Gp = ["插件在另一个窗口里已打开，", "这个窗口只能查看，不能新建或修改。"], Kp = "添加底图或数据", qp = "导入图片或地图文件，也可以粘贴在线地址", Jp = "尚未放置（暂无底图）", Yp = "尚未放置", Xp = "当前地图还没有地点与数据", Zp = "放置队伍后可用", Qp = "添加地图", $p = "新建空白图，或导入地图与资料", em = "当前战役还没有地图", tm = "暂无地图", nm = "暂无地图", rm = "添加地图后查看", im = "添加底图后可用", am = "当前格式暂不支持画布显示", om = "只读模式下无法画图（另一个窗口正在使用助手）", sm = "只读模式下无法校准网格（另一个窗口正在使用助手）", cm = "添加底图后可画图", lm = "添加底图后可校准网格", um = "当前地图未校准网格，无法开启吸附", dm = "已放弃未完成的绘制", fm = "已放弃未应用的网格调整", pm = (e, t) => t ? `已删除「${e}」· 它挂的笔记还在笔记目录里` : `已删除「${e}」`, mm = {
	cols: "整图列数",
	rows: "整图行数",
	size: "每格 px",
	shiftX: "偏移 X",
	shiftY: "偏移 Y",
	distance: "每格距离",
	units: "单位"
}, hm = "只读模式下无法放置队伍（另一个窗口正在使用助手）", gm = "只读模式下无法清除队伍位置（另一个窗口正在使用助手）", _m = "只读模式下无法移动队伍（另一个窗口正在使用助手）", vm = "只读模式下无法修改（另一个窗口正在使用助手）", ym = "只读模式下无法删除（另一个窗口正在使用助手）", bm = "点击地图放置队伍（按住 Alt 自由落点）", xm = "点击地图放置队伍", Sm = "这张地图还没有要素图层", Cm = "放置队伍后显示附近", wm = "附近范围内暂无地点，可调大范围", Tm = (e) => `已筛选 ${e} 个类别，范围内暂无结果`, Em = (e) => `附近没有「${e}」`, Dm = (e) => `${e}使用中 · 队伍位置暂不显示`, Om = "按名称排列中，先切到手动顺序", km = "这张图只有这一层：整张并进别的图用「并入其他地图作为一层…」，挪位置用「移到…」", Am = "只有一层的图才能并成别的图的一层，可以先把其他层拆出去", jm = (e) => Array.isArray(e) && typeof e[0] == "number", Mm = (e) => e.type === "Polygon" || e.type === "MultiPolygon", Nm = (e) => JSON.parse(JSON.stringify(e));
function Pm(e, t) {
	if (e.type === "GeometryCollection") return;
	let n = (r, i, a, o) => {
		jm(r) ? t(r, i, Mm(e) && a >= 4 && o === a - 1) : Array.isArray(r) && r.forEach((e, t) => n(e, [...i, t], r.length, t));
	};
	n(e.coordinates, [], 0, 0);
}
function Fm(e, t) {
	let n = [];
	return Pm(e, (e, r, i) => {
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
function Im(e, t, n) {
	if (!t.length) return n;
	let r = e;
	for (let e = 0; e < t.length - 1; e++) r = r[t[e]];
	return r[t[t.length - 1]] = n, e;
}
var Lm = (e, t) => t.reduce((e, t) => e[t], e);
function Rm(e, t, n) {
	if (e.type === "GeometryCollection") return e;
	let r = Nm(e), i = [...n], a = Im(r.coordinates, t, i);
	if (Mm(e) && t.length && t[t.length - 1] === 0) {
		let e = Lm(a, t.slice(0, -1));
		e.length >= 4 && (e[e.length - 1] = [...n]);
	}
	return {
		...r,
		coordinates: a
	};
}
function zm(e, t, n, r, i) {
	if (e.type === "GeometryCollection") return {
		...e,
		geometries: e.geometries.map((e) => zm(e, t, n, r, i))
	};
	let a = Nm(e), o = a.coordinates, s = [];
	Pm(e, (e, a) => {
		let [o, c] = r(e[0], e[1]), [l, u] = i(o + t, c + n);
		s.push([a, [
			l,
			u,
			...e.slice(2)
		]]);
	});
	let c = o;
	for (let [e, t] of s) c = Im(c, e, t);
	return {
		...a,
		coordinates: c
	};
}
function Bm(e, t) {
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
var Vm = (e, t, n) => {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i, o = a ? Math.max(0, Math.min(1, ((e.x - t[0]) * r + (e.y - t[1]) * i) / a)) : 0;
	return Math.hypot(e.x - (t[0] + o * r), e.y - (t[1] + o * i));
}, Hm = (e, t) => {
	let n = !1;
	for (let r of t) for (let t = 0, i = r.length - 1; t < r.length; i = t++) {
		let [a, o] = r[t], [s, c] = r[i];
		o > e.y != c > e.y && e.x < (s - a) * (e.y - o) / (c - o) + a && (n = !n);
	}
	return n;
}, Um = (e) => {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return Math.abs(t / 2);
};
function Wm(e, t, n, r = !1) {
	let i = (r ? 20 : 12) / (n || 1), a = null;
	for (let r of e.markers) {
		let e = Math.hypot(r.x - t.x, r.y - t.y);
		e <= (r.icon ? Math.max(i, (c(De(r.style, r.iconLevel)) + 3) / (n || 1)) : i) && (!a || e < a.d) && (a = {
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
function Gm(e, t, n, r = !1) {
	let i = n || 1, a = (r ? 20 : 12) / i, o = (r ? 14 : 8) / i, s = e.markers.flatMap((e) => {
		let n = Math.hypot(e.x - t.x, e.y - t.y);
		return n <= (e.icon ? Math.max(a, (c(De(e.style, e.iconLevel)) + 3) / i) : a) ? [{
			key: e.key,
			d: n
		}] : [];
	}).sort((e, t) => e.d - t.d).map((e) => e.key), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
	for (let n of e.streets) for (let e = 1; e < n.points.length; e++) {
		let r = Vm(t, n.points[e - 1], n.points[e]);
		r <= o && r < (l.get(n.key) ?? Infinity) && (l.set(n.key, r), n.name.trim() && u.add(n.key));
	}
	let d = [...l].sort((e, t) => e[1] - t[1]).map(([e]) => e), f = [];
	for (let n of e.regions) {
		if (!Hm(t, n.geometry.type === "Polygon" ? n.geometry.coordinates : n.geometry.coordinates.flat())) continue;
		n.named !== !1 && u.add(n.key);
		let e = n.polygons.filter((e) => Hm(t, [e])).map(Um).filter((e) => e > 0);
		f.push({
			key: n.key,
			a: Math.min(...e.length ? e : n.polygons.map(Um).filter((e) => e > 0), Infinity)
		});
	}
	f.sort((e, t) => e.a - t.a);
	let p = f.map((e) => e.key), m = (e) => u.has(e), h = (e) => !u.has(e);
	return {
		markers: s,
		lines: d,
		regions: p,
		order: [.../* @__PURE__ */ new Set([
			...s,
			...d.filter(m),
			...p.filter(m),
			...d.filter(h),
			...p.filter(h)
		])],
		first: d.some(m) ? d.filter(m) : p.some(m) ? [] : d
	};
}
var Km = (e) => e.markers.length ? e.markers.length >= 2 ? e.markers : null : e.first.length >= 2 ? e.first : null, qm = (e, t, n, r = !1) => Gm(e, t, n, r).order[0] ?? null;
function Jm(e, t, n, r = !1) {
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
function Ym(e) {
	if (e.type === "GeometryCollection" || e.type === "Point" || e.type === "MultiPoint") return [];
	let t = [], n = (r, i) => {
		Array.isArray(r) && (r.length && jm(r[0]) ? t.push({
			path: i,
			pos: r,
			ring: Mm(e)
		}) : r.forEach((e, t) => n(e, [...i, t])));
	};
	return n(e.coordinates, []), t;
}
function Xm(e, t) {
	let n = [];
	for (let r of Ym(e)) for (let e = 0; e + 1 < r.pos.length; e++) {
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
function Zm(e, t, n, r = !1) {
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
function Qm(e, t, n) {
	if (e.type === "GeometryCollection" || !t.length) return {
		geometry: e,
		ref: t
	};
	let r = Nm(e), i = Lm(r.coordinates, t.slice(0, -1)), a = t[t.length - 1] + 1;
	return i.splice(a, 0, [...n]), {
		geometry: r,
		ref: [...t.slice(0, -1), a]
	};
}
function $m(e, t) {
	if (e.type === "GeometryCollection") return { refused: "这个形状比较复杂，只能整体移动" };
	if (e.type === "Point") return { refused: "点没有顶点可删，要删整个点请用「删除」" };
	let n = Nm(e);
	if (e.type === "MultiPoint") {
		let e = n.coordinates;
		return e.length < 2 ? { refused: "多点至少要留 1 个，要删整个请用「删除」" } : (e.splice(t[0], 1), { geometry: n });
	}
	let r = Lm(n.coordinates, t.slice(0, -1)), i = t[t.length - 1];
	if (Mm(e)) {
		if (r.length <= 4) return { refused: "面至少要 3 个点，不能再删了" };
		r.splice(i, 1), i === 0 && (r[r.length - 1] = [...r[0]]);
	} else {
		if (r.length <= 2) return { refused: "线至少要 2 个点，不能再删了" };
		r.splice(i, 1);
	}
	return { geometry: n };
}
// src/ui/map-next/vector.ts
var eh = [
	"#8A3529",
	"#3A5A78",
	"#3E6B48",
	"#A6752B",
	"#6B4C7A",
	"#5B4B3E"
], th = .12, nh = (e, t) => typeof e.color == "string" && e.color ? e.color : eh[t % eh.length];
function rh(e) {
	return new Map(e.map((e, t) => [e.id, nh(e.style, t)]));
}
function ih(e) {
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
function ah(e, t = th, n = 200) {
	let r = Math.max(e.maxX - e.minX, n * .2), i = Math.max(e.maxY - e.minY, n * .2), a = Math.max(r, n), o = Math.max(i, n), s = (e.minX + e.maxX) / 2, c = (e.minY + e.maxY) / 2;
	return {
		minX: s - a / 2 - a * t,
		maxX: s + a / 2 + a * t,
		minY: c - o / 2 - o * t,
		maxY: c + o / 2 + o * t
	};
}
function oh(e) {
	return e.type === "Polygon" ? [e.coordinates] : e.type === "MultiPolygon" ? e.coordinates : [];
}
var sh = {
	sm: 3.5,
	md: 5,
	lg: 7
}, ch = "#F8F5EE";
function lh(e) {
	return .6 + .4 * Math.min(1, Math.max(0, e) / .6);
}
var uh = {
	sm: 2,
	md: 3.5,
	lg: 5.5
}, dh = {
	pointSize: "sm",
	strokeWidth: "sm",
	fillOpacity: .15,
	strokeStyle: "solid",
	borderStyle: "solid"
};
function fh(e, t, n) {
	return {
		radius: sh[t?.pointSize ?? dh.pointSize],
		color: ch,
		weight: 1.5,
		fillColor: t?.color ?? e,
		fillOpacity: 1,
		opacity: Math.max(.3, n)
	};
}
var ph = {
	weight: 1,
	opacity: .6,
	fill: .01
};
function mh(e, t, n, r = !1) {
	return r && !t?.strokeWidth ? {
		color: t?.color ?? e,
		weight: ph.weight,
		opacity: Math.min(ph.opacity, Math.max(.3, n)),
		...t?.strokeStyle === "dashed" ? { dashArray: "8 6" } : {}
	} : {
		color: t?.color ?? e,
		weight: uh[t?.strokeWidth ?? dh.strokeWidth],
		opacity: Math.min(.85, Math.max(.3, n)),
		...(t?.strokeStyle ?? dh.strokeStyle) === "dashed" ? { dashArray: "8 6" } : {}
	};
}
function hh(e, t, n = !1) {
	let r = t?.color ?? e, i = t?.borderStyle ?? dh.borderStyle, a = n && t?.fillOpacity === void 0;
	return {
		color: r,
		weight: a ? ph.weight : 1.5,
		opacity: a ? ph.opacity : .72,
		fillColor: r,
		fillOpacity: a ? ph.fill : t?.fillOpacity ?? dh.fillOpacity,
		...i === "dashed" ? { dashArray: "8 6" } : {},
		...i === "none" ? { stroke: !1 } : {}
	};
}
// src/ui/map-next/tool-draw.ts
var gh = [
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
], _h = [
	{
		mode: "select",
		label: "选择",
		icon: "cursor"
	},
	...gh.map((e) => ({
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
], vh = {
	point: 1,
	line: 2,
	area: 3
}, yh = {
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
}, bh = {
	point: "place",
	line: "custom",
	area: "custom"
}, xh = {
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
}, Sh = "困难地形", Ch = {
	point: [],
	line: ((e) => e.map((e) => ({
		name: di.find((t) => t.id === e).label,
		layer: "custom",
		wall: e
	})))(di.map((e) => e.id)),
	area: [
		{
			name: Sh,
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
}, wh = (e) => [
	"common",
	"tactic",
	"custom"
].filter((t) => t !== "tactic" || Ch[e].length > 0), Th = (e, t, n) => t === "common" ? yh[e] : t === "tactic" ? Ch[e] : n.map((t) => ({
	name: t,
	layer: bh[e]
})), Eh = (e, t) => yh[e].find((e) => e.name === t)?.layer ?? bh[e];
function Dh(e) {
	let t = e.trim();
	return t && [...t].length <= 16 ? t : null;
}
var Oh = (e) => e ? e.type === "Point" || e.type === "MultiPoint" ? "point" : e.type === "LineString" || e.type === "MultiLineString" ? "line" : e.type === "Polygon" || e.type === "MultiPolygon" ? "area" : null : null;
function kh(e, t) {
	let n = new Set(yh[e].map((e) => e.name)), r = [];
	for (let i of t) i.kind === e && i.category && !n.has(i.category) && !(i.difficult && i.category === Sh) && !r.includes(i.category) && r.push(i.category);
	return r;
}
var Ah = {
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
}, jh = (e) => Ah[e].map((e) => eh[e]), Mh = (e) => e === "point" ? {
	color: jh("point")[0],
	pointSize: "md"
} : e === "line" ? {
	color: jh("line")[0],
	strokeWidth: "md",
	strokeStyle: "solid"
} : {
	color: jh("area")[0],
	fillOpacity: .3,
	borderStyle: "solid"
}, Nh = (e) => `新${e}`;
function Ph(e, t) {
	let n = 0;
	for (let r of t) {
		let t = r.startsWith(`${e} `) && /^\d+$/.test(r.slice(e.length + 1)) ? Number(r.slice(e.length + 1)) : 0;
		t > n && (n = t);
	}
	return `${e} ${n + 1}`;
}
var Fh = (e, t) => t >= vh[e];
function Ih(e, t) {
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
function Lh(e, t, n, r) {
	if (!n || r || !e || e.type === 0) return {
		pt: t,
		snapped: !1
	};
	let i = ln(e, t, "vertex"), a = Ue(e, Rt(e, t));
	return {
		pt: Math.hypot(i.x - t.x, i.y - t.y) <= Math.hypot(a.x - t.x, a.y - t.y) ? i : a,
		snapped: !0
	};
}
var Rh = (e, t) => e <= (t ? 18 : 12), zh = (e) => e === "door" || e === "secret" || e === "window";
function Bh(e, t) {
	let n = _({
		continuous: {
			common: !1,
			tactic: !0,
			custom: !1
		},
		snapEnds: !0,
		height: null,
		side: "left",
		locked: !1
	}), r = M(null), i = V(""), a = (t) => {
		let n = e.current;
		n && (r.value = {
			owner: ut().owner?.ownerKey ?? "",
			scene: n._id,
			level: e.level?._id ?? null,
			preset: t
		});
	}, o = () => {
		r.value = null, i.value = "";
	};
	function s(r, i, a) {
		if (a.alt) return r;
		let o = n.snapEnds ? xi(t().walls(), r, a.zoom, a.chain.slice(0, 1)) : null;
		if (o) return o;
		let s = a.grid ? e.gridOn : null;
		return s && s.type !== 0 && !(zh(i) && Si(t().walls(), r, 12 / a.zoom)) ? ln(s, r, "vertex") : r;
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
function Vh(e, t, n, r = (e) => new Worker(e, { type: "module" })) {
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
var Hh = {
	x: 1,
	y: 1
};
function Uh(e, t, n) {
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
function Wh(e, t, n) {
	let { cos: r, sin: i, corner: a } = Uh(t.width, t.height, n), o = (e.x - (n.offset?.x ?? 0)) / n.x + a.x - t.width / 2, s = (e.y - (n.offset?.y ?? 0)) / n.y + a.y - t.height / 2;
	return {
		x: t.width / 2 + r * o - i * s,
		y: t.height / 2 + i * o + r * s
	};
}
var Gh = (e) => !!e && (e.gridType === "hex-horizontal" || e.gridType === "hex-vertical") && (e.confidence ?? 0) >= .3 && e.cellSize > 0;
function Kh(e, t, n, r) {
	let i = e.gridType === "hex-vertical" ? r === 3 ? 3 : 2 : r === 5 ? 5 : 4, a = e.mapStretch ?? Hh, o = i === 2 || i === 4 ? {
		i: 1,
		j: 1
	} : {
		i: 0,
		j: 0
	}, s = ot({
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
	}, o), c = Wh({
		x: e.offsetX - s.x,
		y: e.offsetY - s.y
	}, t, a), l = n.width / t.width, u = n.height / t.height;
	return Ft(lt({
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
function qh(e, t, n, r, i = document.createElement("canvas")) {
	let a = Math.min(1, r / Math.max(t, n)), o = Math.max(1, Math.round(t * a)), s = Math.max(1, Math.round(n * a));
	i.width = o, i.height = s;
	let c = Jh(i);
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
function Jh(e) {
	return typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas, e.getContext("2d", { willReadFrequently: !0 });
}
// src/ui/map-next/grid-picture.ts
var Yh = 2048;
async function Xh(e) {
	let t = new Image();
	t.crossOrigin = "anonymous", t.src = e;
	try {
		await t.decode();
		let e = t.naturalWidth, n = t.naturalHeight;
		if (e < 64 || n < 64) return null;
		let r = qh(t, e, n, Yh);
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
var Zh = 2e3, Qh = [
	"尺",
	"米",
	"里",
	"公里",
	"格"
], $h = {
	size: "请输入 10 到 2000 之间的整数",
	cells: "请输入 1 到 500 之间的数字",
	shift: "偏移量需为整数（单位：像素）",
	distance: "每格距离必须大于 0",
	units: "请填写距离单位（最多 6 字）"
}, eg = [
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
], tg = (e) => eg.find((t) => t.id === e) ?? eg[0], ng = (e) => eg[(eg.findIndex((t) => t.id === e) + 1) % eg.length].id, rg = (e, t) => (e % t + t) % t, ig = (e) => e === 0 ? 0 : e, ag = (e) => Math.round(e * 10) / 10, og = (e) => Math.min(Zh, Math.max(10, Math.round(e)));
function sg(e, t) {
	let n = Math.min(t.w, t.h);
	return n >= 4 * e ? 4 : n >= 2 * e ? 2 : 1;
}
var cg = (e) => ({
	x: ig(Math.round(rg(e.ax, e.size) + (e.ox ?? 0))),
	y: ig(Math.round(rg(e.ay, e.size) + (e.oy ?? 0)))
}), lg = (e) => {
	let t = cg(e);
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
function ug(e) {
	let t = Yt(lg(e));
	return {
		x: e.ax - rg(e.ax, e.size) + t.x,
		y: e.ay - rg(e.ay, e.size) + t.y
	};
}
var dg = (e) => {
	let t = cg(e);
	return {
		type: 1,
		size: e.size,
		shiftX: t.x,
		shiftY: t.y,
		distance: e.distance,
		units: e.units.trim()
	};
};
function fg(e, t) {
	let n = Math.min(e.w, e.h), r = !!t && t.calibrated && t.type === 1, i = !!t && t.size >= 24 && t.size <= Math.max(24, n / 4), a = og(r || i ? t.size : Math.min(120, Math.max(32, Math.round(n / 16)))), o = t ? Yt(t) : {
		x: 0,
		y: 0
	}, s = r ? {
		x: rg(o.x, a),
		y: rg(o.y, a)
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
function pg(e, t) {
	let n = ug(e), r = sg(e.size, t);
	return {
		x0: n.x,
		y0: n.y,
		x1: n.x + r * e.size,
		y1: n.y + r * e.size
	};
}
var mg = {
	top: 76,
	left: 44,
	bottom: 28,
	right: 44
}, hg = (e, t) => ag(t.w / e.size), gg = (e, t) => ag(t.h / e.size), _g = (e, t) => {
	let n = cg(e);
	return {
		cols: hg(e, t).toFixed(1),
		rows: gg(e, t).toFixed(1),
		size: String(e.size),
		shiftX: String(n.x),
		shiftY: String(n.y),
		distance: String(e.distance),
		units: e.units
	};
};
function vg(e) {
	let t = {}, n = Number(e.size);
	(!e.size.trim() || !Number.isInteger(n) || n < 10 || n > 2e3) && (t.size = $h.size);
	for (let n of ["cols", "rows"]) {
		let r = Number(e[n]);
		(!e[n].trim() || !Number.isFinite(r) || r < 1 || r > 500 || Math.abs(r * 10 - Math.round(r * 10)) > 1e-6) && (t[n] = $h.cells);
	}
	for (let n of ["shiftX", "shiftY"]) /^-?\d+$/.test(e[n].trim()) || (t[n] = $h.shift);
	let r = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(r) || r <= 0 || Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) && (t.distance = $h.distance);
	let i = e.units.trim();
	return (!i || i.length > 6) && (t.units = $h.units), t;
}
function yg(e, t, n, r) {
	let i = Number(n);
	if (t === "size") return {
		...e,
		size: og(i)
	};
	if (t === "cols") return {
		...e,
		size: og(r.w / i),
		ax: 0,
		ay: 0
	};
	if (t === "rows") return {
		...e,
		size: og(r.h / i),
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
var bg = (e, t) => ({
	...e,
	size: og(t.size),
	ax: 0,
	ay: 0
}), xg = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n
});
function Sg(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	return {
		...e,
		size: og(i / Math.max(1, r))
	};
}
function Cg(e, t, n, r) {
	let i = t === "x" ? n.x - e.ax : n.y - e.ay;
	if (!(i >= e.size)) return e;
	let a = t === "x" ? r.x - n.x : r.y - n.y;
	return {
		...e,
		size: og(e.size * (i + a) / i)
	};
}
function wg(e, t, n) {
	let r = n ? 5 : 1;
	return t === "ArrowLeft" ? xg(e, -r, 0) : t === "ArrowRight" ? xg(e, r, 0) : t === "ArrowUp" ? xg(e, 0, -r) : t === "ArrowDown" ? xg(e, 0, r) : t === "+" || t === "=" ? {
		...e,
		size: og(e.size + 1)
	} : t === "-" || t === "_" ? {
		...e,
		size: og(e.size - 1)
	} : null;
}
var Tg = (e, t) => {
	let n = cg(e), r = cg(t);
	return e.size === t.size && n.x === r.x && n.y === r.y && e.distance === t.distance && e.units === t.units;
}, Eg = 2e3, Dg = 1.5, Og = (e) => Math.round(e * 100) / 100, kg = (e) => Math.min(Eg, Math.max(10, e)), Ag = (e) => e === 2 || e === 3;
function jg(e) {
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
function Mg(e, t, n) {
	let r = jg({
		exact: e,
		ox: 0,
		oy: 0
	}), i = ot(r, {
		i: t,
		j: n
	}), { w: a, h: o } = ft(r);
	return Ag(e.type) ? {
		x: i.x,
		y: i.y + o / 4
	} : {
		x: i.x + a / 4,
		y: i.y
	};
}
var Ng = (e, t) => {
	let n = u(e, t);
	return {
		x: n.x + e.x,
		y: n.y + e.y
	};
};
function Pg(e) {
	let t = jg({
		exact: e,
		ox: 0,
		oy: 0
	}), n = Rt(t, {
		x: 0,
		y: 0
	}), r = null, i = Infinity;
	for (let t = n.i - 1; t <= n.i + 3; t++) for (let a = n.j - 1; a <= n.j + 3; a++) {
		let n = Ng(e, Mg(e, t, a));
		if (n.x < -.5 || n.y < -.5) continue;
		let o = n.x + n.y;
		o < i && (i = o, r = n);
	}
	return r ?? Ng(e, Mg(e, 0, 0));
}
function Fg(e, t) {
	let n = jg(e), r = Rt(n, t), i = null, a = Infinity;
	for (let n = r.i - 2; n <= r.i + 2; n++) for (let o = r.j - 2; o <= r.j + 2; o++) {
		let r = Ng(e.exact, Mg(e.exact, n, o));
		if (r.x < -.5 || r.y < -.5) continue;
		let s = Math.hypot(r.x - t.x, r.y - t.y);
		s < a && (a = s, i = r);
	}
	return i ?? Pg(e.exact);
}
function Ig(e, t) {
	let n = {
		...e,
		x: 0,
		y: 0
	}, r = u(n, Mg(n, 1, 1));
	return {
		...e,
		x: t.x - r.x,
		y: t.y - r.y
	};
}
function Lg(e) {
	let t = e.baseX ?? 0, n = e.baseY ?? 0, r = e.exact ?? {
		type: e.type,
		size: Bt(e),
		x: e.shiftX - t,
		y: e.shiftY - n,
		stretchX: 1,
		stretchY: 1,
		rotation: 0
	}, i = Pg(r);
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
function Rg(e, t) {
	return {
		exact: Ig({
			type: e,
			size: kg(t.size),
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
var zg = (e, t, n) => ({
	...e,
	ax: e.ax + t,
	ay: e.ay + n,
	exact: {
		...e.exact,
		x: e.exact.x + t,
		y: e.exact.y + n
	}
});
function Bg(e, t) {
	let n = Og(kg(t)), r = n / e.exact.size;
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
function Vg(e) {
	let t = u(e, Ag(e.type) ? {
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
function Hg(e, t = 4) {
	let { w: n, h: r } = ft(jg(e)), i = u(e.exact, Ag(e.exact.type) ? {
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
function Ug(e, t, n = 4) {
	let r = Vg(e.exact), i = (t.x - e.ax) * r.x + (t.y - e.ay) * r.y, a = Hg(e, n), o = Math.hypot(a.x - e.ax, a.y - e.ay);
	return i > 0 && o > 0 ? Bg(e, e.exact.size * i / o) : e;
}
function Wg(e, t, n, r) {
	let i = {
		x: t.x - e.ax,
		y: t.y - e.ay
	}, a = {
		x: n.x - e.ax,
		y: n.y - e.ay
	}, o = i.x * i.x + i.y * i.y;
	if (!(o > 0)) return e;
	if (r) return Bg(e, e.exact.size * (a.x * i.x + a.y * i.y) / o);
	let s = {
		stretchX: 1,
		stretchY: 1,
		rotation: e.exact.rotation
	}, c = ye(s, i), l = ye(s, a), d = e.exact.size / 2, f = Math.abs(c.x) > d ? l.x / c.x : 1, p = Math.abs(c.y) > d ? l.y / c.y : 1, m = Ag(e.exact.type);
	if (!(f > 0) || !(p > 0)) return e;
	let h = e.exact.size * (m ? f : p);
	if (h < 10 || h > 2e3) return e;
	let g = e.exact.stretchX * f / (e.exact.stretchY * p);
	if (g > Dg || g < 1 / Dg) return e;
	let _ = ye(s, {
		x: e.exact.x - e.ax,
		y: e.exact.y - e.ay
	}), v = u(s, {
		x: _.x * f,
		y: _.y * p
	});
	return {
		...e,
		exact: lt({
			...e.exact,
			stretchX: e.exact.stretchX * f,
			stretchY: e.exact.stretchY * p,
			x: e.ax + v.x,
			y: e.ay + v.y
		})
	};
}
var Gg = (e, t) => {
	let n = ye(e.exact, {
		x: t.x - e.ax,
		y: t.y - e.ay
	});
	return Math.hypot(n.x, n.y) >= 2 * e.exact.size - .5;
}, Kg = (e, t) => ln(jg(e), t, "vertex");
function qg(e, t) {
	let n = [], r = Math.max(1, Bt(e) / 20), i = (e, t) => Math.hypot(e.x - t.x, e.y - t.y) < r;
	for (let a = 0; a < 12; a++) {
		let o = a * Math.PI / 6, s = jt(e, Rt(e, {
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
var Jg = (e) => String(Math.round(e * 10) / 10 || 0);
function Yg(e) {
	let t = Ft(e.exact);
	return {
		size: Jg(e.exact.size),
		shiftX: Jg(t.x + e.ox),
		shiftY: Jg(t.y + e.oy),
		distance: String(e.distance),
		units: e.units
	};
}
function Xg(e, t, n) {
	let r = {}, i = /^-?\d+(\.\d)?$/, a = Number(e.size);
	(!i.test(e.size.trim()) || a < 10 || a > 2e3) && (r.size = "请输入 10 到 2000 之间的数（最多一位小数）");
	for (let t of ["shiftX", "shiftY"]) i.test(e[t].trim()) || (r[t] = "偏移量最多一位小数（单位：像素）");
	let o = Number(e.distance);
	(!e.distance.trim() || !Number.isFinite(o) || o <= 0 || Math.abs(o * 100 - Math.round(o * 100)) > 1e-6) && (r.distance = t.distance);
	let s = e.units.trim();
	return (!s || s.length > n) && (r.units = t.units), r;
}
function Zg(e, t, n) {
	let r = Number(n);
	if (t === "size") return Bg(e, r);
	if (t === "shiftX" || t === "shiftY") {
		let n = Ft(e.exact), i = t === "shiftX" ? {
			x: r - e.ox - n.x,
			y: 0
		} : {
			x: 0,
			y: r - e.oy - n.y
		};
		return zg(e, i.x, i.y);
	}
	return t === "distance" ? {
		...e,
		distance: r
	} : {
		...e,
		units: n
	};
}
function Qg(e, t, n, r, i) {
	let a = r ? 5 : 1;
	if (!i && t === "ArrowLeft") return zg(e, -a, 0);
	if (!i && t === "ArrowRight") return zg(e, a, 0);
	if (!i && t === "ArrowUp") return zg(e, 0, -a);
	if (!i && t === "ArrowDown") return zg(e, 0, a);
	let o = i ? .1 : 1;
	return n === "Equal" || n === "NumpadAdd" || t === "+" || t === "=" ? Bg(e, e.exact.size + o) : n === "Minus" || n === "NumpadSubtract" || t === "-" || t === "_" ? Bg(e, e.exact.size - o) : null;
}
var $g = (e) => Ft(lt(e.exact));
function e_(e, t) {
	let n = $g(e), r = $g(t), i = (e, t) => Math.abs(e - t) < .005;
	return n.type === r.type && i(n.size, r.size) && i(n.x, r.x) && i(n.y, r.y) && Math.abs(n.stretchX - r.stretchX) < 1e-5 && Math.abs(n.stretchY - r.stretchY) < 1e-5 && Math.abs(n.rotation - r.rotation) < 1e-4 && e.distance === t.distance && e.units === t.units;
}
// src/ui/map-next/grid-tool.ts
var t_ = [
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
], n_ = 40;
function r_(e) {
	let t = p(), n = nn(), r = Ve(), i = m(() => ({
		w: t.current?.width ?? 0,
		h: t.current?.height ?? 0
	})), a = V("square"), o = "square", s = V(null), c = V(null), l = M(null), u = V(null), d = V(!0), f = V("orange"), h = V(!1), g = 1, _ = V("equidistant");
	function v(e) {
		_.value = e, C();
	}
	let y = M([]), b = V(0), x = () => ({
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
		a.value = e.kind, o = e.left, _.value = e.diagonals, s.value = e.calib ? { ...e.calib } : null, c.value = s.value ? _g(s.value, i.value) : null, l.value = e.hex, u.value = e.hex ? Yg(e.hex) : null;
	}
	let ee = (e) => {
		let t = y.value[e];
		return t ? (b.value = e, w(t), F.value !== "running" && (F.value = "idle"), !0) : !1;
	}, T = () => ee(b.value - 1), E = () => ee(b.value + 1), D = m(() => a.value === "rows" || a.value === "cols"), O = m(() => a.value === "square" ? c.value ? vg(c.value) : {} : D.value && u.value ? Xg(u.value, {
		distance: $h.distance,
		units: $h.units
	}, 6) : {}), k = m(() => {
		let e = y.value[0];
		return e ? a.value !== e.kind || _.value !== e.diagonals ? !0 : a.value === "square" ? !!s.value && !!e.calib && !Tg(s.value, e.calib) : D.value ? !!l.value && !!e.hex && !e_(l.value, e.hex) : !1 : !1;
	}), te = m(() => e.active() && !Object.keys(O.value).length && (a.value === "none" || !t.gridOn || k.value)), ne = m(() => e.active() ? a.value === "none" ? "none" : D.value ? l.value ? jg(l.value) : null : s.value ? {
		type: 1,
		distance: s.value.distance,
		units: s.value.units,
		visible: !0,
		calibrated: !0,
		...lg(s.value)
	} : null : null), re = m(() => tg(f.value)), ie = () => {
		let e = t.grid;
		return !!e && e.type !== 0 && (e.calibrated || e.visible);
	}, A = m(() => {
		let e = t.current?._id;
		return e ? Op[e] ?? ie() : !1;
	}), ae, oe = !1;
	function se(e) {
		let n = t.current?._id;
		n && (oe = !0, kp(n, e));
	}
	let j = (e) => {
		s.value = e, c.value = _g(e, i.value);
	}, ce = (e) => {
		l.value = e, u.value = Yg(e);
	};
	function le(e, t) {
		if (!s.value || !c.value) return;
		let n = {
			...c.value,
			[e]: t
		};
		c.value = n, vg(n)[e] || (s.value = yg(s.value, e, t, i.value), c.value = {
			..._g(s.value, i.value),
			[e]: t
		});
	}
	function ue(e, t) {
		if (!l.value || !u.value) return;
		let n = {
			...u.value,
			[e]: t
		};
		u.value = n, Xg(n, {
			distance: $h.distance,
			units: $h.units
		}, 6)[e] || (l.value = Zg(l.value, e, t), u.value = {
			...Yg(l.value),
			[e]: t
		});
	}
	function N(e) {
		if (e === a.value) return;
		if (F.value === "running" && Ce(), e === "none") {
			o = a.value, a.value = e, F.value !== "running" && (F.value = "idle"), C();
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
			a: ug(s.value),
			distance: s.value.distance,
			units: s.value.units,
			ox: s.value.ox ?? 0,
			oy: s.value.oy ?? 0
		} : null;
		r && (e === "rows" || e === "cols") && ce(Rg(e === "rows" ? g === 3 ? 3 : 2 : g === 5 ? 5 : 4, r)), r && e === "square" && n && j({
			size: Math.min(2e3, Math.max(10, Math.round(r.size))),
			ax: r.a.x,
			ay: r.a.y,
			distance: r.distance,
			units: r.units || "尺",
			...r.ox || r.oy ? {
				ox: r.ox,
				oy: r.oy
			} : {}
		}), a.value = e, F.value !== "running" && (F.value = "idle"), C();
	}
	let P = (e, t) => {
		s.value && j(xg(s.value, e, t));
	}, de = (e, t) => {
		l.value && ce(zg(l.value, e, t));
	}, fe = (e, t) => ce(Ug(e, t)), pe = (e, t, n) => ce(Wg(e, t, n, d.value));
	function me(e, t, n, r) {
		if (a.value === "square" && s.value && !r) {
			let t = wg(s.value, e, n);
			if (!t) return !1;
			j(t);
		} else if (D.value && l.value) {
			let i = Qg(l.value, e, t, n, r);
			if (!i) return !1;
			ce(i);
		} else return !1;
		return C(), !0;
	}
	function he() {
		let e = y.value[0];
		e && (Ce(), w(e), F.value = "idle", C());
	}
	let ge = (e) => {
		f.value = e;
	}, _e = () => {
		f.value = ng(f.value);
	}, ve = () => {
		h.value = !h.value;
	}, ye = m(() => {
		let n = t.current, r = t.level;
		if (!e.active() || a.value !== "square" || !n || !r || t.gridOn || k.value) return null;
		let o = _n(t.mapSources, n._id, r._id, "base").find((e) => e.reader === "image");
		if (!o || !i.value.w || !i.value.h) return null;
		let s = en(o.name, i.value.w, i.value.h);
		return s ? {
			...s,
			fileName: o.name
		} : null;
	});
	function be() {
		let e = ye.value;
		e && s.value && (j(bg(s.value, e)), C());
	}
	let F = V("idle"), xe = V(!1), I = null, Se = 0;
	function Ce() {
		I?.abort(), I = null, F.value === "running" && (F.value = "idle");
	}
	async function we(e, r) {
		if (t.base.kind !== "image") return null;
		let i = await t.levelImage(e, r, { player: !1 });
		if (i.state === "asset") {
			let e = n.svc().assets.borrow(i.src);
			try {
				let t = await e.url;
				return t ? await Xh(t) : null;
			} finally {
				e.release();
			}
		}
		if (i.state !== "cached" && i.state !== "fetched") return null;
		let a = URL.createObjectURL(i.blob);
		try {
			return await Xh(a);
		} finally {
			URL.revokeObjectURL(a);
		}
	}
	async function Te() {
		let r = t.current, i = t.level;
		if (!e.active() || !D.value || !r || !i || I) return;
		let o = I = new AbortController();
		C(), Se = b.value, F.value = "running", xe.value = !1;
		let s = () => I === o && !o.signal.aborted && e.active() && t.current?._id === r._id && t.level?._id === i._id;
		try {
			let e = await we(r._id, i._id);
			if (!s()) return;
			if (!e) {
				F.value = "unreadable";
				return;
			}
			let t = {
				width: r.width ?? 0,
				height: r.height ?? 0
			}, c = await Vh(n.svc().mapContent.fileUrl("map-reader-worker.js"), e, o.signal);
			if (!s() || !l.value) return;
			if (!Gh(c)) {
				F.value = "notfound";
				return;
			}
			let u = l.value, d = a.value === "rows", f = Kh(c, e.size, t, g), p = Fg({
				...u,
				exact: f
			}, {
				x: u.ax,
				y: u.ay
			});
			ce({
				...u,
				exact: f,
				ax: p.x,
				ay: p.y
			}), a.value = f.type < 4 ? "rows" : "cols", F.value = a.value === "rows" === d ? "found" : "switched", C();
		} catch (e) {
			if (!s()) return;
			console.warn("[trpg-assistant] 自动对齐没跑成", e), F.value = "notfound";
		} finally {
			I === o && (I = null, F.value === "running" && (F.value = "idle"));
		}
	}
	let Ee = () => {
		ee(Se);
	}, De = () => {
		xe.value = !0, F.value = "idle";
	};
	function Oe() {
		let n = t.current?._id, r = t.grid;
		g = r?.type ?? 1, _.value = r?.diagonals ?? "equidistant";
		let o = fg(i.value, r);
		if (s.value = o, c.value = _g(o, i.value), r && r.type >= 2) {
			let e = Lg({
				...r,
				distance: r.calibrated ? r.distance : 5,
				units: r.calibrated && r.units.trim() ? r.units : "尺"
			});
			a.value = r.type < 4 ? "rows" : "cols", ce(e);
		} else a.value = "square", l.value = null, u.value = null;
		y.value = [x()], b.value = 0, f.value = "orange", h.value = !1, d.value = !0, F.value = "idle", xe.value = !1, e.fold(e.narrow());
		let p = pg(o, i.value), m = o.size;
		if (l.value) {
			let e = l.value, t = Hg(e);
			p = {
				x0: Math.min(e.ax, t.x),
				y0: Math.min(e.ay, t.y),
				x1: Math.max(e.ax, t.x),
				y1: Math.max(e.ay, t.y)
			}, m = e.exact.size;
		}
		setTimeout(() => {
			e.active() && e.focus(p, m, l.value ? {
				...mg,
				top: mg.top + n_,
				bottom: mg.bottom + n_
			} : mg);
		}, 240), oe = !1, ae = n ? Op[n] : void 0, n && !A.value && kp(n, !0);
	}
	function ke() {
		Ce();
		let e = t.current?._id;
		e && !oe && (ae === void 0 ? Ap(e) : kp(e, ae)), s.value = null, c.value = null, l.value = null, u.value = null, y.value = [], b.value = 0, h.value = !1, F.value = "idle";
	}
	async function Ae() {
		if (!te.value || t.readOnly) return;
		Ce();
		let n = t.undoMark();
		try {
			if (a.value === "none") t.setGrid({ type: 0 });
			else if (a.value === "square") {
				if (!s.value) return;
				t.setGrid({
					...dg(s.value),
					..._.value === (t.grid?.diagonals ?? "equidistant") ? {} : { diagonals: _.value }
				});
			} else {
				let e = l.value;
				if (!e) return;
				let n = $g(e);
				t.setGrid({
					...ze(n, {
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
		setKind: N,
		isHex: D,
		diagonals: _,
		setDiagonals: v,
		calib: s,
		calibText: c,
		hex: l,
		hexText: u,
		errors: O,
		touched: k,
		canApply: te,
		preview: ne,
		previewStyle: re,
		lineColorId: f,
		moreOpen: h,
		locked: d,
		gridShown: A,
		setGridShown: se,
		setCalibField: le,
		setHexField: ue,
		setCalib: j,
		setHex: ce,
		dragAnchor: P,
		dragHexAnchor: de,
		dragHexEnd: fe,
		dragHexCorner: pe,
		record: C,
		undo: T,
		redo: E,
		key: me,
		reset: he,
		setLineColor: ge,
		cycleLineColor: _e,
		toggleMore: ve,
		filenameGrid: ye,
		applyFilenameGrid: be,
		auto: F,
		tipClosed: xe,
		startAuto: Te,
		stopAuto: Ce,
		revertAuto: Ee,
		closeTip: De,
		enter: Oe,
		leave: ke,
		apply: Ae,
		nearestCorner: Kg
	};
}
// src/ui/map-next/tool-measure.ts
var i_ = (e) => {
	let t = 0;
	for (let n = 1; n < e.length; n++) t += Math.hypot(e[n].x - e[n - 1].x, e[n].y - e[n - 1].y);
	return t;
}, a_ = (e, t) => t > 0 ? `占图宽 ${(e / t * 100).toFixed(1)}%` : "比例未校准";
function o_(e, t, n, r, i = null) {
	if (e.length < 2) return "";
	if (t && i && i.from !== i.to) {
		let n = t.distance || 5, r = Va(t, e, t.diagonals ?? "equidistant", () => 1, !1, e.map((t, r) => (r === e.length - 1 ? i.to : i.from) / n)).cells;
		return `${Ye(r, t)}（高差 ${Math.abs(i.to - i.from)}）`;
	}
	return t ? Ye(Ha(t, e), t, r) : a_(i_(e), n);
}
function s_(e, t, n, r) {
	return n ? Ye(Ha(n, [e, t]), n).replace(/^≈ /, "") : `${(Math.hypot(t.x - e.x, t.y - e.y) / Math.max(1, r) * 100).toFixed(1)}%`;
}
function c_(e, t, n) {
	let r = [];
	for (let i = 1; i < e.length; i++) {
		let a = i === 1 ? "起点" : `拐点${i - 1}`, o = i === e.length - 1 ? "终点" : `拐点${i}`;
		r.push(`${"①②③④⑤⑥⑦⑧⑨⑩"[i - 1] ?? `(${i})`} ${a} → ${o}：${s_(e[i - 1], e[i], t, n)}`);
	}
	return r;
}
// src/core/map/measure-template.ts
var l_ = (e) => e * Math.PI / 180, u_ = (e) => Math.round(e * 100) / 100, d_ = (e, t) => u_(Math.atan2(t.y - e.y, t.x - e.x) * 180 / Math.PI);
function f_(e, t, n, r) {
	let i = n.x - t.x, a = n.y - t.y, o = Math.hypot(i, a);
	if (e === "circle") return o > 0 ? {
		type: "circle",
		x: t.x,
		y: t.y,
		radius: o
	} : null;
	if (e === "cone") return o > 0 ? {
		type: "cone",
		x: t.x,
		y: t.y,
		radius: o,
		angle: r.angle ?? 53.13,
		rotation: d_(t, n),
		curvature: r.curvature ?? "round"
	} : null;
	if (e === "line") return o > 0 ? {
		type: "line",
		x: t.x,
		y: t.y,
		length: o,
		width: r.widthPx,
		rotation: d_(t, n)
	} : null;
	let s = Math.max(Math.abs(i), Math.abs(a)), c = r.square === !1 ? Math.abs(i) : s, l = r.square === !1 ? Math.abs(a) : s;
	return c > 0 && l > 0 ? {
		type: "rectangle",
		x: i < 0 ? t.x - c : t.x,
		y: a < 0 ? t.y - l : t.y,
		width: c,
		height: l,
		rotation: 0
	} : null;
}
function p_(e, t, n, r) {
	return e === "circle" ? {
		type: "circle",
		x: t.x,
		y: t.y,
		radius: n
	} : e === "cone" ? {
		type: "cone",
		x: t.x,
		y: t.y,
		radius: n,
		angle: r.angle ?? 53.13,
		rotation: 0,
		curvature: r.curvature ?? "round"
	} : e === "line" ? {
		type: "line",
		x: t.x,
		y: t.y,
		length: n,
		width: r.widthPx,
		rotation: 0
	} : {
		type: "rectangle",
		x: t.x,
		y: t.y,
		width: n,
		height: r.square === !1 ? r.height ?? n : n,
		rotation: 0
	};
}
function m_(e, t, n) {
	return n > 0 ? e.type === "circle" ? t === "radius" ? {
		...e,
		radius: n
	} : e : e.type === "cone" ? t === "radius" || t === "length" ? {
		...e,
		radius: n
	} : t === "angle" ? {
		...e,
		angle: Math.min(359, n)
	} : e : e.type === "line" ? t === "length" ? {
		...e,
		length: n
	} : t === "width" ? {
		...e,
		width: n
	} : e : t === "side" ? {
		...e,
		width: n,
		height: n
	} : t === "width" ? {
		...e,
		width: n
	} : t === "height" ? {
		...e,
		height: n
	} : e : e;
}
var h_ = (e) => e.type === "rectangle" && Math.abs(e.width - e.height) < .01, g_ = (e) => String(Math.round(e * 10) / 10);
function __(e, t, n) {
	return t ? `${g_(e * t.unitsPerPx)} ${t.unit}`.trim() : `${g_(n > 0 ? e / n * 100 : 0)}% 图宽`;
}
var v_ = (e, t, n) => t ? e / t.unitsPerPx : n * e / 100, y_ = (e, t, n) => t ? e * t.unitsPerPx : n > 0 ? e / n * 100 : 0;
function b_(e, t, n) {
	let r = (e) => __(e, t, n);
	return e.type === "circle" ? `半径 ${r(e.radius)}` : e.type === "cone" ? `长 ${r(e.radius)} · ${g_(e.angle)}°` : e.type === "line" ? `长 ${r(e.length)} × 宽 ${r(e.width)}` : h_(e) ? `边长 ${r(e.width)}` : `${r(e.width)} × ${r(e.height)}`;
}
function x_(e, t) {
	return T([e], t, (e, t) => [e, t]);
}
function S_(e) {
	if (e.type !== "rectangle") return {
		x: e.x,
		y: e.y
	};
	let t = typeof e.anchorX == "number" || typeof e.anchorY == "number", n = t ? e.anchorX ?? 0 : .5, r = t ? e.anchorY ?? 0 : .5, i = t ? e.x : e.x + e.width / 2, a = t ? e.y : e.y + e.height / 2, o = l_(e.rotation), s = Math.cos(o), c = Math.sin(o), l = (.5 - n) * e.width, u = (.5 - r) * e.height;
	return {
		x: i + l * s - u * c,
		y: a + l * c + u * s
	};
}
function C_(e) {
	if (e.type === "circle") return {
		move: {
			x: e.x,
			y: e.y
		},
		aim: {
			x: e.x + e.radius,
			y: e.y
		}
	};
	if (e.type === "cone") {
		let t = l_(e.rotation);
		return {
			move: {
				x: e.x,
				y: e.y
			},
			aim: {
				x: e.x + Math.cos(t) * e.radius,
				y: e.y + Math.sin(t) * e.radius
			}
		};
	}
	if (e.type === "line") {
		let t = l_(e.rotation);
		return {
			move: {
				x: e.x,
				y: e.y
			},
			aim: {
				x: e.x + Math.cos(t) * e.length,
				y: e.y + Math.sin(t) * e.length
			}
		};
	}
	let t = typeof e.anchorX == "number" || typeof e.anchorY == "number", n = t ? e.anchorX ?? 0 : .5, r = t ? e.anchorY ?? 0 : .5, i = t ? e.x : e.x + e.width / 2, a = t ? e.y : e.y + e.height / 2, o = l_(e.rotation), s = Math.cos(o), c = Math.sin(o), l = (t, o) => {
		let l = (t - n) * e.width, u = (o - r) * e.height;
		return {
			x: i + l * s - u * c,
			y: a + l * c + u * s
		};
	};
	return {
		move: l(.5, .5),
		aim: l(1, 1)
	};
}
function w_(e, t, n) {
	return {
		...e,
		x: e.x + t,
		y: e.y + n
	};
}
function T_(e, t, n = !1) {
	if (e.type === "circle") return {
		...e,
		radius: Math.max(1, Math.hypot(t.x - e.x, t.y - e.y))
	};
	if (e.type === "cone") {
		let n = Math.max(1, Math.hypot(t.x - e.x, t.y - e.y));
		return {
			...e,
			radius: n,
			rotation: d_(e, t)
		};
	}
	if (e.type === "line") {
		let n = Math.max(1, Math.hypot(t.x - e.x, t.y - e.y));
		return {
			...e,
			length: n,
			rotation: d_(e, t)
		};
	}
	let r = typeof e.anchorX == "number" || typeof e.anchorY == "number", i = r ? e.anchorX ?? 0 : .5, a = r ? e.anchorY ?? 0 : .5, o = r ? e.x : e.x + e.width / 2, s = r ? e.y : e.y + e.height / 2, c = l_(e.rotation), l = Math.cos(c), u = Math.sin(c), d = o + -i * e.width * l - -a * e.height * u, f = s + -i * e.width * u + -a * e.height * l, p = t.x - d, m = t.y - f, h = Math.max(1, p * l + m * u), g = Math.max(1, -p * u + m * l), _ = n ? Math.max(h, g) : h, v = n ? Math.max(h, g) : g;
	return r && e.anchorX === 0 && e.anchorY === 0 ? {
		...e,
		x: d,
		y: f,
		width: _,
		height: v
	} : {
		...e,
		x: d,
		y: f,
		width: _,
		height: v,
		rotation: 0,
		anchorX: 0,
		anchorY: 0
	};
}
var E_ = (e, t) => e.reduce((e, n) => n[0].reduce((e, [n, r]) => Math.max(e, Math.hypot(n - t.x, r - t.y)), e), 0), D_ = (e) => {
	let t = l_(e.rotation), n = Math.cos(t), r = Math.sin(t), i = e.x + e.width / 2, a = e.y + e.height / 2;
	return [
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	].map(([t, o]) => [i + t * e.width / 2 * n - o * e.height / 2 * r, a + t * e.width / 2 * r + o * e.height / 2 * n]);
};
function O_(e, t) {
	return t ? e.filter((e) => It({
		type: "segment",
		c: [
			e.p1.x,
			e.p1.y,
			e.p2.x,
			e.p2.y
		]
	}, t)) : e;
}
function k_(e, t, n) {
	if (!(t > 0) || !n.length) return null;
	let r = cn(e, t + 1, n, void 0, "sight").map((e) => [e.x, e.y]);
	return r.length >= 3 && Lt([[[...r, r[0]]]]) > 1 ? r : null;
}
function A_(e, t) {
	return e.length ? t.filter((t) => Lt(oe(e, D_(t))) > .5).map((e) => e.key) : [];
}
function j_(e) {
	let t = x_(e.shape, e.cell);
	if (!t.length) return {
		raw: t,
		fill: [],
		dashed: [],
		clipped: !1,
		covered: []
	};
	let n = S_(e.shape), r = e.walls ? O_(e.walls, e.known) : null, i = r ? k_(n, E_(t, n), r) : null, a = i ? oe(t, i) : t, o = !!i && Math.abs(Lt(a) - Lt(t)) > 1, s = e.known ? a.filter((t) => !It({
		type: "area",
		polygons: [t]
	}, e.known)) : [];
	return s.length && (a = a.filter((e) => !s.includes(e))), {
		raw: t,
		fill: a,
		dashed: o || s.length ? t : [],
		clipped: o,
		covered: A_(a, e.tokens)
	};
}
function M_(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) for (let [e, o] of a[0] ?? []) e < t && (t = e), e > r && (r = e), o < n && (n = o), o > i && (i = o);
	return t <= r ? {
		x: t,
		y: n,
		width: r - t,
		height: i - n
	} : null;
}
// src/core/map/vision-senses.ts
function N_(e, t) {
	let n = [], r = !1;
	for (let i of Array.isArray(e) ? e : []) if (typeof i == "string") for (let e of i.split(/[,，;；]/)) {
		let i = t.find((t) => e.includes(t.name));
		if (!i || n.some((e) => e.id === i.id)) continue;
		let a = /(\d+)\s*尺/.exec(e);
		n.push({
			id: i.id,
			...a ? { range: Number(a[1]) } : {}
		}), e.includes("目盲") && (r = !0);
	}
	return {
		senses: n,
		...r ? { sightFt: 0 } : {}
	};
}
function P_(e, t) {
	return Object.entries(e ?? {}).flatMap(([e, n]) => {
		let r = t.find((t) => t.id === e || t.id.endsWith(`-${e}`));
		return r && typeof n == "number" && n > 0 ? [{
			id: r.id,
			range: n
		}] : [];
	});
}
function F_(e) {
	return e.user ? {
		senses: [...e.user],
		from: "user"
	} : e.sheet?.length ? {
		senses: [...e.sheet],
		from: "sheet"
	} : e.entry?.senses.length ? {
		senses: [...e.entry.senses],
		...e.entry.sightFt === void 0 ? {} : { sightFt: e.entry.sightFt },
		from: "entry"
	} : {
		senses: [],
		from: "none"
	};
}
// src/stores/map-sight.ts
var I_ = /* @__PURE__ */ new Set(), L_ = (e, t) => e.size === t.size && [...e].every((e) => t.has(e)), R_ = b("map-sight", () => {
	let e = p(), n = kt(), r = he(), i = ut(), a = nn(), o = m(() => mn(i.workspace ? a.svc().rules.get(i.workspace.ruleId)?.family ?? null : null)), s = m(() => o.value?.senses ?? He), c = m((t) => {
		let n = e.seenObjects.lighting;
		return n && t && Oe(n, t) ? t : n;
	}), l = m(() => e.current), u = m(() => e.local?.sight === "limited" && !!c.value && fe(l.value, e.level?._id ?? null)), d = V(null), f = m(() => new Set(e.members.map((e) => e.id))), h = m(() => (l.value?.tokens ?? []).filter((t) => !e.level || !t.level || t.level === e.level._id)), g = (e) => f.value.has(N(e).personId ?? ""), v = (e) => e.hidden === !0 || N(e).secret === !0, y = _(/* @__PURE__ */ new Map());
	t(() => u.value ? h.value.flatMap((e) => N(e).personId ?? []).join() : "", () => void S(), { immediate: !0 });
	let b = /* @__PURE__ */ new Map();
	t(() => i.workspace?.data.kernel, () => void S());
	let x = (e) => JSON.stringify((i.workspace?.data.kernel)?.actors?.find((t) => t.id === e) ?? null);
	async function S() {
		if (u.value) for (let e of new Set(h.value.flatMap((e) => N(e).personId ?? []))) {
			if (qt(e)) continue;
			let t = x(e);
			if (b.get(e) !== t) {
				b.set(e, t);
				try {
					let t = ((await z().read(e)).shellRows?.effects ?? []).flatMap((e) => e.statuses);
					t.join() !== (y.get(e) ?? []).join() && y.set(e, t);
				} catch (t) {
					b.delete(e), console.warn("[trpg-assistant] 读不到人物状态，当没有", e, t);
				}
			}
		}
	}
	let w = (e) => {
		let t = N(e);
		return t.personId ? y.get(t.personId) ?? [] : t.runtime?.statuses ?? [];
	};
	function ee(e) {
		let t = N(e), n = t.personId ? r.rows.find((e) => e.id === t.personId) : void 0;
		return F_({
			user: t.senses,
			sheet: n ? P_(n.senses, s.value) : void 0,
			entry: t.runtime?.senses ? N_(t.runtime.senses, s.value) : void 0
		});
	}
	let T = (e) => {
		if (v(e)) return !1;
		let t = N(e).sight;
		return g(e) ? t ?? !0 : Number(e.disposition) === 1 && (t ?? e.sight?.enabled === !0);
	}, E = m(() => {
		let t = l.value;
		if (!t) return [];
		let r = Number(xt(t)?.size ?? 100), i = h.value.filter(T).map((e) => ({
			...on(t, e),
			size: Math.max(Number(e.width ?? 1), Number(e.height ?? 1)) * r,
			elevation: Number(e.elevation) || 0
		}));
		for (let a of n.teams) {
			let o = n.stateOfTeam(a.who), s = o.marker;
			s?.point && (o.folded.length || !a.ids.length) && o.markerHere && i.push({
				x: s.point.x,
				y: s.point.y,
				size: r,
				elevation: Ee(t, e.level?._id)
			});
		}
		return i;
	}), D = m(() => String((l.value ? xt(l.value)?.units : "") ?? "")), O = (e) => Pt(e, D.value) ?? e, k = (e) => rt(o.value, D.value, e), te = m((e) => {
		let t = ne();
		return e && JSON.stringify(e) === JSON.stringify(t) ? e : t;
	});
	function ne() {
		let t = l.value;
		if (!u.value || !t) return [];
		let r = [], i = /* @__PURE__ */ new Set();
		for (let e of h.value) {
			let n = N(e).personId;
			if (!T(e) || n && i.has(n)) continue;
			n && i.add(n);
			let a = on(t, e), o = ee(e), s = e.sight, c = Math.max(Number(e.width ?? 1), Number(e.height ?? 1));
			r.push({
				id: String(e._id),
				x: a.x,
				y: a.y,
				eye: (Number(e.elevation) || 0) + k(c),
				size: c,
				senses: o.senses.map((e) => e.range === void 0 ? e : {
					...e,
					range: O(e.range)
				}),
				...o.sightFt === void 0 ? {} : { sight: O(o.sightFt) },
				...typeof s?.angle == "number" && s.angle > 0 && s.angle < 360 ? {
					angle: s.angle,
					rotation: Number(e.rotation) || 0
				} : {},
				...w(e).includes("blinded") ? { blinded: !0 } : {}
			});
		}
		for (let a of n.teams) {
			let s = n.stateOfTeam(a.who), c = s.marker;
			if (!c?.point || !s.folded.length && a.ids.length || !s.markerHere || c.vision?.off || s.folded.some((e) => i.has(N(e.token).personId ?? ""))) continue;
			let l = c.vision?.darkvision, u = (o.value?.partySenses ?? []).map((e) => l !== void 0 && e.id.endsWith("darkvision") ? {
				...e,
				range: l
			} : e);
			r.push({
				id: `party:${a.who}`,
				x: c.point.x,
				y: c.point.y,
				eye: Ee(t, e.level?._id) + k(1),
				senses: u.filter((e) => e.range !== 0).map((e) => e.range === void 0 ? e : {
					...e,
					range: O(e.range)
				})
			});
		}
		for (let e of c.value.lights) {
			let t = e.doc.config ?? {};
			e.doc.vision === !0 && e.doc.hidden !== !0 && r.push({
				id: `light:${e.id}`,
				x: e.x,
				y: e.y,
				eye: Number(e.doc.elevation) || 0,
				senses: [],
				sight: Math.max(Number(t.bright) || 0, Number(t.dim) || 0)
			});
		}
		return r;
	}
	let re = m(() => {
		let e = d.value ? te.value.filter((e) => e.id === d.value) : [];
		return e.length ? e : te.value;
	}), ie = m(() => l.value?.flags?.[gn]?.reach), A = m(() => c.value ? C(c.value, D.value, o.value, ie.value, !!e.gridOn) : null), ae = new le(), oe = M(null), se = M(null);
	t([
		u,
		re,
		te,
		c,
		s,
		() => A.value?.px,
		() => A.value?.ignoreLight
	], () => {
		let e = (e) => ue({
			facts: c.value,
			viewers: e,
			definitions: s.value,
			reach: A.value
		}, ae), t = u.value && c.value && A.value;
		oe.value = t ? e(re.value) : null, se.value = t ? re.value === te.value ? oe.value : e(te.value) : null;
	}, {
		immediate: !0,
		flush: "sync"
	});
	function j(e) {
		let t = c.value;
		if (!u.value || !t || !A.value) return null;
		let n = e.flatMap(({ who: e, points: t }) => {
			let n = te.value.find((t) => t.id === e), r = h.value.find((t) => t._id === e);
			return n && t.length ? [{
				viewer: n,
				lamp: e.startsWith("party:") ? e : `token:${e}`,
				points: t,
				...r && r.locked !== !0 && N(r).autoTurn !== !1 ? { turns: !0 } : {}
			}] : [];
		});
		return n.length ? {
			facts: t,
			definitions: s.value,
			reach: A.value,
			walkers: n
		} : null;
	}
	let ce = m(() => c.value ? {
		width: c.value.width,
		height: c.value.height
	} : null), P = (t) => {
		let n = e.scenes.find((e) => e._id === t);
		if (!n) return null;
		let r = Kt(e.asWritten(n));
		return {
			width: r.width,
			height: r.height
		};
	};
	t([
		oe,
		h,
		() => [...y.values()]
	], () => {
		let t = oe.value, n = l.value, r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
		if (t && n) {
			let o = Ee(n, e.level?._id);
			for (let e of h.value) {
				if (g(e) || T(e)) {
					t.at(on(n, e)) === "unseen" && a.add(`tokens:${e._id}`);
					continue;
				}
				let s = w(e), c = t.at(on(n, e), {
					invisible: s.includes("invisible"),
					airborne: (Number(e.elevation) || 0) > o
				});
				c === "unseen" ? r.add(`tokens:${e._id}`) : c === "sensed" && i.add(`tokens:${e._id}`);
			}
		}
		L_(e.unseen, r) || (e.unseen = r.size ? r : I_), L_(e.sensed, i) || (e.sensed = i.size ? i : I_), L_(e.inDark, a) || (e.inDark = a.size ? a : I_), e.pickedThing && r.has(e.pickedThing) && e.clearSelection();
	}, { immediate: !0 });
	function de() {
		d.value = null, e.unseen = I_, e.sensed = I_, e.inDark = I_;
	}
	t(() => e.pickedThing, (e) => {
		d.value && e !== `tokens:${d.value}` && (d.value = null);
	});
	let pe = m(() => !!A.value?.ignoreLight);
	return {
		anyone: m(() => te.value.length > 0),
		facts: c,
		reach: A,
		reachSet: ie,
		walkOf: j,
		cell: m(() => c.value?.cell ?? 100),
		walkers: E,
		partyView: se,
		bounds: ce,
		boundsOf: P,
		on: u,
		view: oe,
		focus: d,
		ignoreLight: pe,
		explore: o,
		definitions: s,
		sensesOfToken: ee,
		gives: T,
		isParty: g,
		units: D,
		reset: de
	};
}), z_ = [
	"#854535",
	"#c05621",
	"#2b6cb0",
	"#2f855a",
	"#6b46c1"
], B_ = [
	{
		id: "polyline",
		label: "折线",
		icon: "ruler"
	},
	{
		id: "circle",
		label: "圆形",
		icon: "circle"
	},
	{
		id: "cone",
		label: "锥形",
		icon: "triangle"
	},
	{
		id: "line",
		label: "线形",
		icon: "minus"
	},
	{
		id: "rectangle",
		label: "方形",
		icon: "square"
	}
], V_ = b("map-template-tool", () => {
	let e = p(), t = R_(), n = Ve(), r = V("polyline"), i = m(() => r.value !== "polyline"), a = m(() => r.value === "polyline" ? "circle" : r.value), o = V(z_[0]), s = V(!0), c = V(an), l = V("round"), u = V(1), d = V(!0), f = V({
		circle: 0,
		cone: 0,
		line: 0,
		rectangle: 0
	}), h = V(0), g = M(null), _ = M(null), v, y = 0;
	function b(e) {
		v = e, !y && (y = requestAnimationFrame(() => {
			y = 0, v !== void 0 && (g.value = v, v = void 0);
		}));
	}
	function x(e) {
		y &&= (cancelAnimationFrame(y), 0), v = void 0, g.value = e;
	}
	let S = m(() => e.current?.width ?? 0), C = m(() => e.current ? Kt(e.asWritten(e.current)) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	}), w = m(() => {
		let t = e.gridOn;
		if (!t || !(t.size > 0)) return null;
		let n = t.distance || 5, r = t.units.trim();
		return {
			unitsPerPx: n / t.size,
			unit: $t(r) ? "尺" : r || "格",
			cellPx: t.size
		};
	}), ee = m(() => (e.current ? xt(e.current) : null)?.size || 100), T = m(() => w.value ? w.value.unit : "% 图宽"), E = m(() => w.value ? Math.max(1, u.value * w.value.cellPx) : u.value > 0 ? Math.max(1, v_(u.value, null, S.value || 1e3)) : 40), D = new le();
	function O(n, r) {
		if (!r) return null;
		let i = e.seenObjects.lighting;
		if (!i || !i.walls.length) return null;
		D.use(i);
		let a = Ee(e.current, e.level?._id) + rt(t.explore, t.units, 1);
		return D.wallsFor(i, {
			x: n.x,
			y: n.y,
			eye: a
		});
	}
	let k = m(() => !t.on || !e.current ? null : e.fogGate?.at(e.current._id, e.level?._id ?? null) ?? null), te = m(() => {
		let t = e.sceneObjects.paint, n = [];
		for (let r of t) r.collection !== "tokens" || r.shape.type !== "rect" || e.sensed.has(r.key) || n.push({
			key: r.key,
			x: r.shape.x,
			y: r.shape.y,
			width: r.shape.width,
			height: r.shape.height,
			rotation: r.shape.rotation
		});
		return n;
	});
	function ne(e, t) {
		return j_({
			shape: e,
			cell: ee.value,
			walls: O(S_(e), t),
			known: k.value,
			tokens: te.value
		});
	}
	let re = m(() => {
		let t = e.level?._id ?? "", n = C.value, r = (e) => ({
			...e,
			x: e.x - n.x,
			y: e.y - n.y
		});
		return e.templates.filter((e) => !e.levels.length || !t || e.levels.includes(t)).map((e) => ({
			...e,
			shape: r(e.shape)
		}));
	}), ie = m(() => {
		let e = _.value, t = /* @__PURE__ */ new Map();
		for (let n of re.value) {
			let r = e && e.id === n.id ? e.shape : n.shape;
			t.set(n.id, {
				item: r === n.shape ? n : {
					...n,
					shape: r
				},
				measured: ne(r, n.clipWalls)
			});
		}
		return t;
	}), A = m(() => {
		let t = e.pickedThing;
		if (!t || !t.startsWith("regions:")) return null;
		let n = t.slice(8);
		return re.value.some((e) => e.id === n) ? n : null;
	}), ae = m(() => A.value ? ie.value.get(A.value) ?? null : null);
	function oe(t) {
		t ? e.openSceneObject("regions", t) : A.value && e.clearSelection();
	}
	let se = m(() => g.value ? ne(g.value, s.value) : null), j = m(() => g.value ? `${b_(g.value, w.value, S.value)} · 盖住 ${se.value?.covered.length ?? 0} 枚` : ""), ce = m(() => {
		let e = ae.value;
		return e ? b_(e.item.shape, w.value, S.value) : "";
	}), ue = m(() => {
		let e = se.value?.covered ?? ae.value?.measured.covered;
		return e?.length ? new Set(e) : /* @__PURE__ */ new Set();
	}), N = m(() => [...ue.value].sort().join("|"));
	function P(e) {
		r.value = e, x(null);
	}
	function de() {
		x(null);
	}
	function fe() {
		return {
			widthPx: E.value,
			angle: c.value,
			curvature: l.value,
			square: d.value
		};
	}
	function pe(e, t, n = !1) {
		if (!i.value) return !1;
		let r = f_(a.value, e, t, fe());
		return r ? (n ? b(r) : x(r), !0) : !1;
	}
	function me(e) {
		if (!i.value) return !1;
		let t = a.value, n = f.value[t];
		return n > 0 ? (x(p_(t, e, n, {
			...fe(),
			height: h.value || n
		})), !0) : (x(p_(t, e, w.value ? (t === "line" ? 6 : 4) * w.value.cellPx : (S.value || 1e3) * .15, fe())), !0);
	}
	function he(e, t = g.value) {
		let n = w.value, r = S.value;
		if (t) {
			if (e === "angle" && t.type === "cone") return String(Math.round(t.angle * 10) / 10);
			if (e === "radius" && (t.type === "circle" || t.type === "cone")) return String(Math.round(y_(t.radius, n, r) * 10) / 10);
			if (e === "length" && t.type === "line") return String(Math.round(y_(t.length, n, r) * 10) / 10);
			if (e === "width" && (t.type === "line" || t.type === "rectangle")) return String(Math.round(y_(t.width, n, r) * 10) / 10);
			if (e === "height" && t.type === "rectangle") return String(Math.round(y_(t.height, n, r) * 10) / 10);
			if (e === "side" && t.type === "rectangle") return String(Math.round(y_(t.width, n, r) * 10) / 10);
		}
		if (e === "angle") return String(Math.round(c.value * 10) / 10);
		if (e === "width" && a.value === "line") {
			let e = E.value;
			return String(Math.round(y_(e, n, r) * 10) / 10);
		}
		if (e === "height") {
			let e = h.value || f.value.rectangle;
			return e > 0 ? String(Math.round(y_(e, n, r) * 10) / 10) : "";
		}
		let i = f.value[a.value];
		return i > 0 ? String(Math.round(y_(i, n, r) * 10) / 10) : "";
	}
	function ge(e, t) {
		let n = Number(t);
		if (!Number.isFinite(n) || n <= 0) return;
		if (e === "angle") {
			let e = Math.max(1, Math.min(359, n));
			c.value = e, g.value?.type === "cone" && x(m_(g.value, "angle", e));
			return;
		}
		let r = Math.max(1, v_(n, w.value, S.value || 1e3));
		e === "width" && a.value === "line" ? (u.value = w.value ? r / w.value.cellPx : n, g.value?.type === "line" && x(m_(g.value, "width", r))) : e === "height" ? (h.value = r, g.value?.type === "rectangle" && x(m_(g.value, "height", r))) : (f.value = {
			...f.value,
			[a.value]: r
		}, g.value && x(m_(g.value, e, r)));
	}
	function _e(e) {
		l.value = e, g.value?.type === "cone" && x({
			...g.value,
			curvature: e
		});
	}
	function ve(e) {
		d.value = e, g.value?.type === "rectangle" && e && !h_(g.value) && x({
			...g.value,
			height: g.value.width
		});
	}
	function ye(e) {
		u.value = e;
		let t = w.value ? Math.max(1, e * w.value.cellPx) : Math.max(1, v_(e * 5, null, S.value || 1e3));
		g.value?.type === "line" && x(m_(g.value, "width", t));
	}
	let be = (e) => e instanceof Error ? e.message : String(e);
	async function F() {
		let t = g.value;
		if (!t || e.readOnly) return null;
		let r = e.undoMark();
		try {
			let n = await e.addTemplate(t, Se(t.type), {
				color: o.value,
				clipWalls: s.value
			});
			return x(null), e.undoToast("已留在图上", r), n;
		} catch (e) {
			return n.push("error", `没留住：${be(e)}`), null;
		}
	}
	async function xe(t, r) {
		if (e.readOnly) return !1;
		try {
			return await e.editTemplate(t, r), !0;
		} catch (e) {
			return n.push("error", `没改成：${be(e)}`), !1;
		}
	}
	async function I(e, t, n) {
		let r = re.value.find((t) => t.id === e);
		if (!r) return !1;
		let i = Number(n);
		if (!Number.isFinite(i) || i <= 0) return !1;
		let a = t === "angle" ? Math.max(1, Math.min(359, i)) : Math.max(1, v_(i, w.value, S.value || 1e3));
		return xe(e, { shape: m_(r.shape, t, a) });
	}
	async function Ce(t) {
		if (e.readOnly) return null;
		try {
			let n = await e.duplicateTemplate(t);
			return oe(n), n;
		} catch (e) {
			return n.push("error", `没复制成：${be(e)}`), null;
		}
	}
	async function we(t) {
		if (e.readOnly) return !1;
		let r = e.undoMark();
		try {
			return await e.deleteObject("template", t), e.undoToast("已删除模板", r), !0;
		} catch (e) {
			return n.push("error", `没删成：${be(e)}`), !1;
		}
	}
	async function Te() {
		if (e.readOnly) return 0;
		let t = re.value.map((e) => e.id);
		if (!t.length) return 0;
		let r = e.undoMark();
		try {
			let n = await e.clearTemplates(t);
			return e.undoToast(`已清空 ${n} 个模板`, r), n;
		} catch (e) {
			return n.push("error", `没清空：${be(e)}`), 0;
		}
	}
	return {
		mode: r,
		isShape: i,
		shapeKind: a,
		color: o,
		clipWalls: s,
		coneAngle: c,
		coneCurvature: l,
		lineWidthCells: u,
		rectSquare: d,
		draft: g,
		savedPreview: _,
		scale: w,
		sceneW: S,
		unitLabel: T,
		cellPx: ee,
		lineWidthPx: E,
		savedOnLevel: re,
		savedMeasured: ie,
		selectedId: A,
		selectedEntry: ae,
		selectedText: ce,
		draftMeasured: se,
		draftText: j,
		coveredKeys: ue,
		coveredSig: N,
		setMode: P,
		clearDraft: de,
		dragTo: pe,
		setDraftLive: b,
		flushDraft: x,
		placeDefault: me,
		displayValue: he,
		setFieldValue: ge,
		setConeCurvature: _e,
		setRectSquare: ve,
		setLineWidthCells: ye,
		selectSaved: oe,
		pinDraft: F,
		editSaved: xe,
		setSavedField: I,
		duplicateSaved: Ce,
		removeSaved: we,
		clearAllSaved: Te
	};
}), H_ = M(null), U_ = (e, t) => {
	H_.value = {
		scene: e,
		ids: new Set(t),
		seen: !1
	};
}, W_ = () => H_.value ? (H_.value = null, !0) : !1, G_ = (e) => (e.meta?.group ?? []).join("\0");
function K_(e, t) {
	let n = e.find((e) => e.id === t), r = n?.meta?.exclusive;
	return !n || !r ? [] : e.filter((e) => e.id !== t && e.meta?.exclusive === r && G_(e) === G_(n)).map((e) => e.id);
}
function q_(e) {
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
var J_ = {
	place: "point",
	road: "line",
	river: "line",
	region: "area",
	terrain: "area"
};
function Y_(e) {
	if (e.kind && J_[e.kind]) return J_[e.kind];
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
var X_ = (e) => e.meta?.geometry !== "no";
function Z_(e, t) {
	return {
		id: e.id,
		name: e.name,
		geom: Y_(e),
		color: t,
		count: e.count === void 0 ? e.features.length : e.count
	};
}
var Q_ = {
	point: "map-pin",
	line: "path",
	area: "polygon"
}, $_ = (e) => e.normalize("NFKC").trim().toLowerCase(), ev = (e, t) => nt(e, t) || "未命名";
function tv(e, t) {
	let n = ce(e, t), r = Le(e, t), i = _t(e, t, "");
	return {
		key: y(e.id, t.id),
		name: ev(e, t),
		...r !== null && r !== ev(e, t) ? { text: r } : {},
		...n ? {
			icon: n.icon,
			iconLevel: n.level
		} : {},
		...i ? { color: i } : {}
	};
}
var nv = (e, t) => {
	let n = $_(t);
	return !n || $_(e).includes(n);
};
function rv(e, t) {
	let n = O(e.style.categoryIcons?.[t.id]);
	return {
		id: t.id === "未分类" ? null : t.id,
		name: t.name,
		count: t.count,
		...n ? { icon: n } : {},
		...t.color && !Pe(t) ? { color: t.color } : {}
	};
}
var iv = (e, t) => de(e, t ?? "未分类");
function av(e, t) {
	if (e.name) return e.name;
	if (/^(data|blob):/.test(e.src)) return "内嵌的图片";
	let n = (e.src.split("/").pop() ?? "").trim();
	return n ? /^[0-9a-f]{32,}(\.\w+)?$/i.test(n) ? t(e.src) ?? "图库里的图" : n : "没有贴图";
}
var ov = "场景物件", sv = "数据图层", cv = (e) => `grp:${e.join("\0")}`;
function lv(e, t) {
	let n = e.filter(X_), r = !!$_(t.q), i = (e) => t.found?.get(e) ?? t.open.has(e), a = (e) => t.found?.get(e) === !1, o = new Map(n.map((e) => [e.id, e])), s = /* @__PURE__ */ new Map(), c = (e) => {
		let n = s.get(e);
		return n || (n = Ke(e, t.hidden), s.set(e, n)), n;
	}, l = (e, n, r) => {
		let o = Z_(e, t.colors.get(e.id) ?? ""), s = re(e), l = c(e), u = !!$_(n), d = (r, i, a) => r.filter((t) => i || nv(ev(e, t), n)).map((n) => {
			let r = tv(e, n);
			return {
				kind: "item",
				key: r.key,
				layerId: e.id,
				item: r,
				ind: a,
				...Be(e, n, t.hidden)
			};
		}), f = (r, o, s) => {
			let c = iv(e.id, r.id), p = o || nv(r.name, n), m = i(c), h = m || u && !p ? [...r.children.flatMap((e) => f(e, p, s + 1)), ...d(r.own, p, s + 1)] : [];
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
				cat: rv(e, r),
				open: !1,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}] : [{
				kind: "cat",
				key: `cat:${c}`,
				layerId: e.id,
				cat: rv(e, r),
				open: g,
				tri: l.of(r),
				color: r.color ?? t.colors.get(e.id) ?? "",
				ind: s
			}, ...h];
		}, p = nv(o.name, n), m = i(e.id), h = m || u && !p ? [...s.top.flatMap((e) => f(e, p, r + 1)), ...d(s.loose, p, r + 1)] : [];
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
	}, d = q_(n), f = !!t.tiles && t.tiles.rows.length > 0 || !!t.pins && t.pins.rows.length > 0, p = [...d.groups], m = p.find((e) => e.name === "场景物件" && e.path.length === 1);
	f && !m && (m = {
		name: ov,
		path: [ov],
		layers: [],
		children: []
	}, p.push(m)), m && d.root.length && p.unshift({
		name: sv,
		path: [sv],
		layers: d.root,
		children: []
	});
	let h = m ? [] : d.root, g = [], _ = (e) => [...e.layers, ...e.children.flatMap(_)], v = (e) => {
		let n = t.tiles, o = n.hiddenKey, s = (e) => nv(e, t.q), c = n.rows.filter((e) => !r || s(e.name) || s("图块"));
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
		let o = (e) => nv(e, t.q), s = n.rows.filter((e) => !r || o(e.name) || o("笔记图钉"));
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
		let i = _(e), s = r && nv(e.name, t.q), c = e.layers.flatMap((e) => l(o.get(e), s ? "" : t.q, n + 1)), d = [], p = g.length;
		for (let t of e.children) b(t, n + 1);
		d.push(...g.splice(p));
		let h = m === e && f ? [...t.tiles && t.tiles.rows.length ? v(n + 1) : [], ...y(n + 1)] : [];
		if (r && !s && !c.length && !d.length && !h.length) return;
		let x = cv(e.path), S = !a(x) && (!t.closedGroups?.has(x) || r), C = e.layers.some((e) => o.get(e)?.meta?.exclusive);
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
function uv(e, t, n) {
	if (!n.size) return null;
	if (t) {
		if (n.has(e.id)) return "above";
		for (let r = t.parent; r; r = r.parent) if (n.has(iv(e.id, r.id))) return "above";
	}
	return n.has(t ? iv(e.id, t.id) : e.id) ? "own" : null;
}
// src/ui/map-next/tile-tools.ts
var dv = /^(trpg-asset\/|https?:|data:|blob:)/, fv = b("map-tile-tools", () => {
	let e = p(), t = Sy(), n = Ve(), r = nn(), i = _({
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
	}), a = V(null), o = V(null);
	function s(t) {
		let n = e.tileOf(t.id)?.name;
		return av({
			src: t.src,
			...typeof n == "string" && n.trim() ? { name: n.trim() } : {}
		}, e.assetNameOf);
	}
	let c = m(() => t.active === "draw" && t.dMode === "tile"), l = (t) => e.sceneTiles.find((e) => e.id === t) ?? (e.current ? Ot(e.current).find((e) => e.id === t && e.kind === "tile") : void 0) ?? null, u = m(() => {
		let t = e.selected;
		return t && t.kind === "tile" ? l(t.id) : null;
	}), d = m(() => t.active === "draw" && t.dMode === "select" && !!u.value && !e.readOnly), h = m(() => e.cellPx), g = m(() => e.current ? Kt(e.current) : {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	});
	async function v(e, t = "") {
		i.src = e, i.name = t || s({
			id: "",
			src: e
		}), i.state = "loading", i.why = "";
		try {
			let t = dv.test(e) ? await r.svc().assets.url(e) : null;
			if (!t) throw Error("这张贴图现在读不到");
			let n = await b(t, e);
			return i.src === e && (i.natW = n.w, i.natH = n.h, i.state = "ready", !0);
		} catch (t) {
			return i.src === e && (i.state = "failed", i.why = t instanceof Error ? t.message : String(t)), !1;
		}
	}
	async function y(e) {
		let t = await v(e.copy ?? e.src, e.name), n = St(e.settings.defaultSize);
		return i.cardSize = t ? n : null, i.note = "", t ? n ? n.unit === "grid" && !h.value ? (i.sizeMode = "orig", i.note = "网格没校准，按原图大小放", !0) : (i.sizeMode = "custom", i.unit = n.unit === "grid" ? "grid" : "px", i.w = n.width, i.h = n.height, !0) : (i.sizeMode = "orig", !0) : !1;
	}
	function b(e, t) {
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
	let S = m(() => {
		if (i.state !== "ready") return null;
		if (i.sizeMode === "orig") return {
			width: i.natW,
			height: i.natH
		};
		let e = Number(i.w), t = Number(i.h);
		if (!(e > 0) || !(t > 0)) return null;
		let n = i.unit === "grid" ? h.value : 1;
		return n ? {
			width: e * n,
			height: t * n
		} : null;
	}), C = m(() => !!S.value && !e.readOnly), w = (e) => e instanceof Error ? e.message : String(e);
	async function ee(r, o = !1) {
		let s = S.value;
		if (!s) return !1;
		let c = r;
		if (t.snapOn && !o) {
			let e = t.snapped({
				x: r.x - s.width / 2,
				y: r.y - s.height / 2
			}, o);
			c = {
				x: e.x + s.width / 2,
				y: e.y + s.height / 2
			};
		}
		let l = e.levels.length > 1 && e.level ? [e.level._id] : [], u = e.sceneTiles.filter((e) => e.order[0] === 0).reduce((e, t) => Math.max(e, t.order[1]), 0), d = x();
		try {
			let r = await e.addTile(st({
				id: d,
				src: i.src,
				cx: c.x,
				cy: c.y,
				width: s.width,
				height: s.height,
				rotation: i.rotation,
				levels: l,
				sort: u + 1
			}, g.value));
			a.value = r.key ?? d;
			for (let e of r.notes) n.push("info", e);
			return i.continuous || t.setDrawMode("select"), e.select("tile", d), !0;
		} catch (e) {
			return n.push("error", `没放成：${w(e)}`), !1;
		}
	}
	let T = M(null), E = (t) => e.tileOf(t);
	async function D(t, r) {
		let i = E(t);
		if (!i) return n.push("error", "没改成：这个图块已经不在图上了"), !1;
		try {
			return await e.editTiles([{
				id: t,
				patch: it(i, g.value, r)
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${w(e)}`), !1;
		}
	}
	let O = () => u.value;
	function k(e) {
		let t = l(e);
		return t || n.push("error", "没改成：这个图块已经不在图上了"), t;
	}
	let te = async (e, t) => {
		let n = k(e);
		return !!n && await D(e, F(n, t));
	}, ne = async (e, t, n) => {
		let r = k(e);
		return !!r && await D(e, f(r, t, n));
	}, re = async (e, t, n) => {
		let r = k(e);
		return !!r && await D(e, un(r, t, n));
	};
	function ie(e, t, n) {
		let r = O();
		if (!r) return;
		let i = n ? h.value ?? 10 : 1;
		D(r.id, {
			...r,
			x: r.x + e * i,
			y: r.y + t * i,
			px: r.px + e * i,
			py: r.py + t * i
		});
	}
	async function A(t, r) {
		let i = k(t);
		if (!i) return !1;
		let a = Math.min(1, Math.max(0, Math.round(r * 100) / 100));
		try {
			return await e.editTiles([{
				id: i.id,
				patch: { alpha: a }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${w(e)}`), !1;
		}
	}
	let ae = m(() => {
		let t = O();
		return t ? e.sceneTiles.filter((n) => n.order[0] === t.order[0] && (!n.levels.length || !e.level || n.levels.includes(e.level._id))).map((e) => ({
			id: e.id,
			sort: e.order[1]
		})) : [];
	}), oe = m(() => e.current ? et(e.current, e.level?._id) : null), se = m(() => {
		let e = O();
		return e ? R(e.order[0], oe.value) : null;
	});
	async function j(t) {
		let r = O(), i = oe.value;
		if (!r || i === null || se.value === t) return !1;
		try {
			return await e.editTiles([{
				id: r.id,
				patch: { elevation: Ht(t, i) }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${w(e)}`), !1;
		}
	}
	function ce(e) {
		let t = E(e.id), n = t && typeof t.occlusion == "object" && t.occlusion ? t.occlusion : null, r = Array.isArray(n?.modes) ? n.modes.filter((e) => typeof e == "number") : e.occlusion?.modes ?? [], i = typeof n?.alpha == "number" && Number.isFinite(n.alpha) ? Math.min(1, Math.max(0, n.alpha)) : e.occlusion?.alpha ?? 0;
		return r.length ? r.length === 1 && r[0] === 1 ? {
			mode: "fade",
			alpha: i,
			rawModes: r
		} : r.length === 1 && r[0] === 4 ? {
			mode: "radial",
			alpha: i,
			rawModes: r
		} : {
			mode: "other",
			alpha: i,
			rawModes: r
		} : {
			mode: "none",
			alpha: i,
			rawModes: r
		};
	}
	async function le(t, r, i) {
		let a = k(t);
		if (!a) return !1;
		let o = ce(a), s = r === "none" ? 0 : Math.min(.8, Math.max(0, Math.round((i ?? o.alpha) * 100) / 100)), c = r === "none" ? [] : r === "fade" ? [1] : [4];
		try {
			return await e.editTiles([{
				id: a.id,
				patch: { occlusion: {
					modes: c,
					alpha: s
				} }
			}]), !0;
		} catch (e) {
			return n.push("error", `没改成：${w(e)}`), !1;
		}
	}
	let ue = (e) => {
		let t = O();
		return !!t && tn(ae.value, t.id, e).length > 0;
	};
	async function N(t) {
		let r = O();
		if (!r) return !1;
		let i = tn(ae.value, r.id, t);
		if (!i.length) return !1;
		try {
			return await e.editTiles(i.map((e) => ({
				id: e.id,
				patch: { sort: e.sort }
			}))), !0;
		} catch (e) {
			return n.push("error", `没改成：${w(e)}`), !1;
		}
	}
	async function P(t) {
		let r = k(t), i = r ? E(r.id) : null;
		if (!r || !i) return !1;
		let a = x();
		try {
			return await e.addTile(Zt(i, a, h.value ?? 20, r.order[1] + 1)), e.select("tile", a), !0;
		} catch (e) {
			return n.push("error", `没复制成：${w(e)}`), !1;
		}
	}
	async function de(t) {
		let r = k(t);
		if (!r) return !1;
		let i = !1, a = async (t) => {
			let a = e.undoMark();
			try {
				await e.deleteTiles([r.id], { withNotes: t }), e.selected?.id === r.id && e.clearSelection(), i && e.undoToast("已删除这件图块", a);
			} catch (e) {
				n.push("error", `没删成：${w(e)}`);
			}
		};
		try {
			return i = await Gf([{
				kind: "embedded",
				scene: e.current?._id ?? "",
				field: "tiles",
				id: r.id
			}], "删除这件图块？", a), !0;
		} catch (e) {
			return n.push("error", `没删成：${w(e)}`), !1;
		}
	}
	async function fe(n) {
		let r = k(n);
		r?.src && (i.sizeMode = "orig", i.rotation = 0, t.setDrawMode("tile"), e.clearSelection(), await v(r.src));
	}
	function pe(n) {
		let r = u.value;
		if (e.readOnly || t.dMode !== "select" || !r) return !1;
		let i = n.ctrlKey || n.metaKey;
		if (!i && (n.key === "Delete" || n.key === "Backspace")) return de(r.id), !0;
		if (!i && n.code === "BracketLeft") return N(n.shiftKey ? "bottom" : "down"), !0;
		if (!i && n.code === "BracketRight") return N(n.shiftKey ? "top" : "up"), !0;
		if (i && n.key.toLowerCase() === "d") return n.preventDefault(), P(r.id), !0;
		let a = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[n.key];
		return !i && a ? (n.preventDefault(), ie(a[0], a[1], n.shiftKey), !0) : !1;
	}
	return {
		pen: i,
		live: T,
		alphaPreview: o,
		labelOf: s,
		penSize: S,
		penReady: C,
		placing: c,
		adjusting: d,
		selTile: u,
		cell: h,
		rect: g,
		justPlaced: a,
		setTexture: v,
		applyPicked: y,
		measure: b,
		place: ee,
		commitGeom: D,
		setRot: te,
		setSizeOf: ne,
		setCentre: re,
		nudge: ie,
		setAlpha: A,
		stack: N,
		canStack: ue,
		band: se,
		fgElev: oe,
		setBand: j,
		occlusionOf: ce,
		setOcclusion: le,
		copy: P,
		remove: de,
		reuse: fe,
		clearPlaced: () => {
			a.value = null;
		},
		onKey: pe
	};
}), pv = b("wall-select", () => {
	let e = p(), n = Ya(), r = m(() => {
		if (e.multi.length >= 2) return e.multi.every((e) => e.kind === "wall") ? e.multi.map((e) => e.id) : [];
		let t = e.pickedThing;
		return t?.startsWith("walls:") ? [t.slice(6)] : [];
	}), i = m(() => {
		if (!r.value.length) return [];
		let e = new Set(r.value);
		return n.walls().filter((t) => e.has(t._id));
	}), a = m(() => r.value.length === 1 ? i.value[0] ?? null : null), o = M(null), s = M(null), c = M([]), l = () => {
		o.value = null, s.value = null, c.value = [];
	};
	t(() => r.value.join(), l);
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
		if (e.readOnly || !r.value.length) return !1;
		if (o.value) {
			let e = o.value;
			return o.value = null, n.merge(e);
		}
		let t = [...r.value];
		return await n.removeWalls(t) ? (u(null), !0) : !1;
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
		remove: f,
		copy: () => r.value.length && !e.readOnly ? n.copyWalls(r.value) : Promise.resolve(!1)
	};
}), mv = (e) => !!e && typeof e == "object" && !Array.isArray(e), hv = "adjustDarknessLevel", gv = (e) => Array.isArray(e.behaviors) ? e.behaviors.filter(mv) : [];
function _v(e) {
	let t = e ? gv(e).find((e) => e.type === hv) : void 0;
	if (!t) return null;
	let n = mv(t.system) ? t.system : {};
	return {
		mode: typeof n.mode == "number" ? n.mode : 0,
		modifier: typeof n.modifier == "number" ? n.modifier : 0
	};
}
function vv(e, t) {
	let n = !1;
	return {
		...e,
		behaviors: (e.behaviors ?? []).map((e) => n || !mv(e) || e.type !== hv ? e : (n = !0, {
			...e,
			system: {
				...mv(e.system) ? e.system : {},
				...t
			}
		}))
	};
}
function yv(e, t, n, r, i) {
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
			type: hv,
			disabled: !1,
			system: {
				mode: 0,
				modifier: n
			}
		}]
	};
}
function bv(e) {
	let t = Array.isArray(e?.shapes) ? e.shapes.filter(mv) : [], n = t[0];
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
function xv(e, t) {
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
var Sv = (e) => !!e && typeof e == "object" && !Array.isArray(e), Cv = (e) => typeof e == "number" && Number.isFinite(e) ? e : null, wv = (e) => Array.isArray(e) ? e.filter(Sv) : [], Tv = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string" && !!e) : [], Ev = (e) => Array.isArray(e.behaviors) ? e.behaviors : [], Dv = (e, t) => Sv(e) && e.type === t && e.disabled !== !0, Ov = (e) => Sv(e.system) ? e.system : {}, kv = (e) => [...Tv(Ov(e).destinations), ...Tv([Ov(e).destination])], Av = (e) => Sv(e?.flags) && Sv(e.flags["trpg-assistant"]) && e.flags["trpg-assistant"].stair === !0, jv = (e) => !!e && (Av(e) || Ev(e).some((e) => Sv(e) && (e.type === "changeLevel" || e.type === "teleportToken"))), Mv = (e) => `Scene.${e.scene}.Region.${e.region}`, Nv = (e) => {
	let t = String(e?.name ?? "").trim();
	return t && !/^楼梯 \d+$/.test(t) ? t : "本图另一处";
};
function Pv(e) {
	let t = Sv(e?.elevation) ? e.elevation : {};
	return {
		bottom: Cv(t.bottom),
		top: Cv(t.top)
	};
}
function Fv(e, t) {
	let { bottom: n, top: r, ...i } = Sv(e.elevation) ? e.elevation : {}, a = {
		...i,
		...t.bottom === null ? {} : { bottom: t.bottom },
		...t.top === null ? {} : { top: t.top }
	}, { elevation: o, ...s } = e;
	return Object.keys(a).length ? {
		...s,
		elevation: a
	} : s;
}
function Iv(e, t, n, r) {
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
		flags: { [gn]: { stair: !0 } }
	};
}
var Lv = (e) => `楼梯 ${Math.max(0, ...e.map((e) => Number(/^楼梯 (\d+)$/.exec(String(e.name ?? ""))?.[1] ?? 0))) + 1}`;
function Rv(e) {
	let t = (e) => {
		let t = Sv(e.elevation) ? e.elevation : {};
		return typeof t.bottom == "number" ? t.bottom : Number(e.sort) || 0;
	};
	return wv(e).map((e, t) => ({
		l: e,
		i: t
	})).sort((e, n) => t(e.l) - t(n.l) || e.i - n.i).map(({ l: e }) => ({
		id: String(e._id),
		name: String(e.name ?? "另一层")
	}));
}
function zv(e, t) {
	let n = Rv(e), r = n.findIndex((e) => e.id === t);
	return r < 0 ? null : n[r + 1]?.id ?? n[r - 1]?.id ?? null;
}
function Bv(e, t, n) {
	if (!Ev(e).some((e) => Dv(e, "changeLevel"))) return [];
	let r = Tv(e.levels);
	return (r.length ? r : n).filter((e) => e !== t && n.includes(e));
}
function Vv(e, t, n, r) {
	let i = Ev(e).filter((e) => !Dv(e, "changeLevel")), a = Ev(e).some((e) => Dv(e, "changeLevel")), o = n.length ? a ? Ev(e) : [...Ev(e), {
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
function Hv(e, t) {
	let n = Ev(e).filter((e) => Dv(e, "teleportToken")).flatMap(kv).flatMap((e) => s(e, t) ?? []);
	return n.filter((e, t) => n.findIndex((t) => e.scene === t.scene && e.region === t.region) === t);
}
function Uv(e, t, n) {
	let r = Ev(e), i = r.findIndex((e) => Dv(e, "teleportToken"));
	return i < 0 ? {
		...e,
		behaviors: [...r, {
			_id: n,
			type: "teleportToken",
			disabled: !1,
			system: { destinations: [Mv(t)] }
		}]
	} : {
		...e,
		behaviors: r.map((e, n) => n === i ? {
			...e,
			system: {
				...Ov(e),
				destinations: [...Tv(Ov(e).destinations), Mv(t)]
			}
		} : e)
	};
}
function Wv(e, t, n) {
	let r = (e) => {
		let r = typeof e == "string" ? s(e, t) : null;
		return !!r && r.scene === n.scene && r.region === n.region;
	}, i = !1, a = Ev(e).flatMap((e) => {
		if (!Sv(e) || e.type !== "teleportToken" || !kv(e).some(r)) return [e];
		i = !0;
		let { destination: t, destinations: n, ...a } = Ov(e), o = Tv(n).filter((e) => !r(e)), s = {
			...e,
			system: {
				...a,
				...Array.isArray(n) ? { destinations: o } : {},
				...typeof t == "string" && !r(t) ? { destination: t } : {}
			}
		};
		return kv(s).length ? [s] : [];
	});
	return i ? {
		...e,
		behaviors: a
	} : e;
}
var Gv = (e) => Ev(e).some((t) => Dv(t, "changeLevel") && Tv(e.levels).length !== 1 || Dv(t, "teleportToken") && kv(t).length > 0), Kv = (e, t) => wv(wv(e).find((e) => e._id === t.scene)?.regions).find((e) => e._id === t.region) ?? null;
function qv(e, t, n) {
	return [[t, n], [n, t]].flatMap(([t, n]) => {
		let r = Kv(e, t), i = r && Wv(r, t.scene, n);
		return r && i !== r ? [{
			scene: t.scene,
			id: t.region,
			doc: i
		}] : [];
	});
}
function Jv(e, t) {
	let n = [{
		scene: t.scene,
		id: t.region,
		doc: null
	}];
	for (let r of wv(e)) for (let e of wv(r.regions)) {
		if (r._id === t.scene && e._id === t.region) continue;
		let i = Wv(e, String(r._id), t);
		i !== e && n.push({
			scene: String(r._id),
			id: e._id,
			doc: Av(e) && !Gv(i) ? null : i
		});
	}
	return n;
}
// src/ui/map-next/light-tool.ts
var Yv = b("light-tool", () => {
	let e = nn(), t = p(), r = ut(), i = Ve(), a = m(() => mn(r.workspace ? e.svc().rules.get(r.workspace.ruleId)?.family ?? null : null)?.lights ?? []), o = V("dnd5e-torch"), s = m(() => a.value.find((e) => e.id === o.value) ?? a.value[0] ?? null), c = m(() => t.current ? xt(t.current)?.units ?? "" : ""), l = m(() => {
		let e = t.current ? xt(t.current) : null;
		return e && e.distance > 0 ? e.size / e.distance : 20;
	}), u = M(null), d = m(() => {
		let e = t.current, n = t.level?._id ?? "";
		if (!e) return [];
		let r = Kt(t.asWritten(e));
		return (e.lights ?? []).filter((e) => !Array.isArray(e.levels) || !e.levels.length || e.levels.includes(n)).map((e) => ({
			...e,
			x: e.x - r.x,
			y: e.y - r.y
		}));
	}), f = m(() => t.pickedThing?.startsWith("lights:") ? t.pickedThing.slice(7) : null), h = m(() => d.value.find((e) => e._id === f.value) ?? null), g = m(() => h.value ? mt(h.value, a.value, c.value) : null), _ = () => t.current?.tokens ?? [], v = (e) => ({
		_id: `token:${e._id}`,
		x: 0,
		y: 0,
		config: e.light ?? {},
		flags: { [gn]: { preset: N(e).lightPreset } }
	}), y = (e) => {
		let t = e?.config ?? {};
		return Number(t.bright) > 0 || Number(t.dim) > 0;
	}, b = (e) => {
		if (e.startsWith("party:")) {
			let t = e.slice(6), n = kt().stateOfTeam(t).marker?.vision;
			return {
				_id: e,
				x: 0,
				y: 0,
				config: n?.light ?? {},
				flags: { [gn]: { preset: n?.lightPreset } }
			};
		}
		if (!e.startsWith("token:")) return d.value.find((t) => t._id === e) ?? null;
		let t = _().find((t) => `token:${t._id}` === e);
		return t ? v(t) : null;
	};
	async function S(e) {
		let r = e.find((e) => e.id.startsWith("party:"));
		if (r) return kt().setPartyVision(r.id.slice(6), {
			light: r.light,
			...r.preset ? { lightPreset: r.preset } : {}
		});
		let a = t.current?._id;
		if (!a || t.readOnly) return !1;
		let o = e.flatMap((e) => {
			let t = _().find((t) => t._id === e.id);
			return t ? [{
				scene: a,
				id: e.id,
				token: {
					...n(t, { lightPreset: e.preset }),
					light: e.light
				}
			}] : [];
		});
		try {
			return await t.writeTokens(o), !0;
		} catch (e) {
			return i.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let C = (e) => e.flags?.[gn]?.preset;
	function w(e, t) {
		return S(e.flatMap((e) => {
			let n = e.startsWith("party:"), r = n ? null : _().find((t) => t._id === e);
			if (!n && !r) return [];
			let i = n ? b(e) : v(r);
			if (!t) return [{
				id: e,
				light: {
					...i.config,
					bright: 0,
					dim: 0
				},
				preset: void 0
			}];
			let o = y(i) ? Xt(i, t, c.value, a.value) : {
				...zt(e, {
					x: 0,
					y: 0
				}, t, c.value),
				config: {
					...i.config,
					...zt(e, {
						x: 0,
						y: 0
					}, t, c.value).config
				}
			};
			return [{
				id: e,
				light: o.config,
				preset: C(o)
			}];
		}));
	}
	async function ee(e, n = []) {
		if (t.readOnly) return !1;
		let r = e.filter((e) => e._id.startsWith("token:") || e._id.startsWith("party:"));
		if (r.length) return S(r.map((e) => ({
			id: e._id.startsWith("token:") ? e._id.slice(6) : e._id,
			light: e.config,
			preset: C(e)
		})));
		try {
			return await t.applySceneBatch("lights", {
				put: e,
				remove: n
			}, { canvas: !0 }), !0;
		} catch (e) {
			return i.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let T = (e) => h.value ? ee([e(h.value)]) : Promise.resolve(!1), E = (e) => T((t) => Xt(t, e, c.value, a.value)), D = (e) => zt(x(), e, s.value, c.value, {
		range: Lp.last ?? Gt(s.value),
		level: (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null,
		elevation: Number(t.level?.elevation?.bottom) || 0
	});
	function O(e) {
		let t = e ? a.value.find((t) => t.id === mt(e, a.value, c.value)) ?? null : s.value, n = e ? L(e, c.value) : Lp.last ?? Gt(s.value), r = t || !a.value.length ? Gt(t) : null, i = (e) => Dt(e, c.value);
		return {
			bright: i(n.bright),
			dim: i(n.dim),
			fallback: r && {
				bright: i(r.bright),
				dim: i(r.dim)
			},
			changed: !!r && !Nt(n, r)
		};
	}
	function k(e) {
		if (e._id.includes(":")) return;
		let t = O(e);
		Rp(t.fallback && !t.changed ? null : L(e, c.value));
	}
	async function te(e, t) {
		let n = {
			...t.bright === void 0 ? {} : { bright: Vt(t.bright, c.value) },
			...t.dim === void 0 ? {} : { dim: Vt(t.dim, c.value) }
		};
		if (!e) {
			let e = {
				...Lp.last ?? Gt(s.value),
				...n
			};
			return Rp(Nt(e, Gt(s.value)) ? null : e), !0;
		}
		let r = b(e);
		if (!r) return !1;
		let i = $e(r, {
			...L(r, c.value),
			...n
		}, c.value);
		return await ee([i]) ? (k(i), !0) : !1;
	}
	async function ne(e) {
		if (!e) {
			Rp(null);
			return;
		}
		let t = b(e), n = t ? O(t).fallback : null;
		t && n && await ee([$e(t, {
			bright: Vt(n.bright, c.value),
			dim: Vt(n.dim, c.value)
		}, c.value)]) && !e.includes(":") && Rp(null);
	}
	async function re() {
		let e = f.value;
		return !e || !await ee([], [e]) ? !1 : (t.clearSelection(), !0);
	}
	let ie = V(.85), A = m(() => t.current?.regions ?? []), ae = m(() => {
		let e = t.pickedThing?.startsWith("regions:") ? t.pickedThing.slice(8) : null, n = e ? A.value.find((t) => t._id === e) : void 0;
		return n && _v(n) ? n : null;
	}), oe = m(() => _v(ae.value));
	async function se(e, n = [], r = !1) {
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
	let j = m(() => {
		let e = t.pickedThing?.startsWith("regions:") ? t.pickedThing.slice(8) : null, n = e ? A.value.find((t) => t._id === e) : void 0;
		return n && (_v(n) || jv(n)) ? n : null;
	}), ce = m(() => {
		let e = bv(j.value);
		if (!e || !t.current) return null;
		let n = Kt(t.asWritten(t.current));
		return e.map(([e, t]) => [e - n.x, t - n.y]);
	}), le = M(null), ue = (e) => {
		if (!j.value || !t.current) return Promise.resolve(!1);
		let n = Kt(t.asWritten(t.current));
		return se([xv(j.value, e.map((e) => [e[0] + n.x, e[1] + n.y]))]);
	}, P = (e) => ae.value ? se([vv(ae.value, e)]) : Promise.resolve(!1);
	async function de(e) {
		let n = A.value.filter((e) => _v(e)).length + 1, r = yv({
			region: x(),
			behavior: x()
		}, e, ie.value, `明暗区 ${n}`, (t.current?.levels?.length ?? 0) > 1 ? t.level?._id ?? null : null);
		return await se([r], [], !0) ? r._id : null;
	}
	async function fe() {
		let e = ae.value;
		return !e || !await se([], [e._id]) ? !1 : (t.clearSelection(), !0);
	}
	return {
		find: b,
		carry: w,
		lit: y,
		presetIdFor: (e) => mt(e, a.value, c.value),
		rangeFacts: O,
		noteRange: k,
		setRange: te,
		resetRange: ne,
		zonePen: ie,
		regions: A,
		shapeDoc: j,
		zoneDoc: ae,
		selectedZone: oe,
		shapeRing: ce,
		shapePreview: le,
		reshape: ue,
		changeZone: P,
		addZone: de,
		removeZone: fe,
		presets: a,
		penId: o,
		pen: s,
		units: c,
		pxPerUnit: l,
		preview: u,
		lights: d,
		selectedId: f,
		selected: h,
		presetOfSelected: g,
		change: T,
		write: ee,
		usePreset: E,
		make: D,
		remove: re
	};
}), Xv = {
	class: "trpg-confirm",
	"data-testid": "delete-group"
}, Zv = { class: "trpg-confirm__message" }, Qv = ["aria-label"], $v = ["disabled"], ey = { key: 0 }, ty = { class: "trpg-confirm__actions" }, ny = /* @__PURE__ */ o({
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
		let t = V(e.keepOff ? "all" : "keep");
		return (n, i) => (I(), ht("div", Xv, [
			P("p", Zv, E(e.lead), 1),
			P("div", {
				class: "tv-how",
				role: "radiogroup",
				"aria-label": e.lead
			}, [P("label", { class: k({ "is-off": !!e.keepOff }) }, [Mt(P("input", {
				"onUpdate:modelValue": i[0] ||= (e) => t.value = e,
				type: "radio",
				name: "tv-how",
				value: "keep",
				disabled: !!e.keepOff,
				"data-testid": "delete-group-keep"
			}, null, 8, $v), [[At, t.value]]), P("span", null, [j(E(e.keep), 1), e.keepOff ? (I(), ht("small", ey, E(e.keepOff), 1)) : r("", !0)])], 2), P("label", null, [Mt(P("input", {
				"onUpdate:modelValue": i[1] ||= (e) => t.value = e,
				type: "radio",
				name: "tv-how",
				value: "all",
				"data-testid": "delete-group-all"
			}, null, 512), [[At, t.value]]), P("span", null, E(e.all), 1)])], 8, Qv),
			(I(!0), ht(Ie, null, gt(e.notes ?? [], (e) => (I(), ht("p", {
				key: e,
				class: "tv-how__note"
			}, E(e), 1))), 128)),
			P("div", ty, [P("button", {
				class: "trpg-btn",
				type: "button",
				"data-autofocus": "",
				"data-testid": "delete-group-cancel",
				onClick: i[2] ||= (t) => e.onAnswer(null)
			}, "取消"), P("button", {
				class: "trpg-btn trpg-btn--danger",
				type: "button",
				"data-testid": "delete-group-go",
				onClick: i[3] ||= (n) => e.onAnswer(t.value)
			}, E(e.go), 1)])
		]));
	}
}), ry = { class: "mn-form__lead" }, iy = ["aria-label"], ay = [
	"aria-checked",
	"disabled",
	"title",
	"data-testid",
	"onClick"
], oy = { class: "mn-pick__name" }, sy = {
	key: 1,
	class: "mn-pick__why"
}, cy = {
	key: 0,
	class: "mn-pick__none"
}, ly = {
	key: 1,
	class: "trpg-field mn-form__newname"
}, uy = ["placeholder", "aria-label"], dy = {
	key: 0,
	class: "trpg-field__err",
	role: "alert"
}, fy = {
	key: 2,
	class: "mn-form__also"
}, py = { key: 0 }, my = { class: "mn-form__actions" }, hy = ["disabled"], gy = /* @__PURE__ */ o({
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
		let n = e, i = V(""), a = V(n.start ?? null), o = V(""), s = V(!1), c = V(null), l = V(n.also?.on ?? !1), u = m(() => {
			let e = i.value.trim().toLowerCase();
			return e ? n.choices.filter((t) => t.naming || t.label.toLowerCase().includes(e)) : n.choices;
		}), d = m(() => !!n.also && a.value !== null && (n.also.when?.(a.value) ?? !0)), f = V(null);
		dn(() => {
			n.start && tt(() => f.value?.querySelector("[aria-checked=\"true\"]")?.scrollIntoView({ block: "center" }));
		});
		let p = m(() => n.choices.find((e) => e.key === a.value)?.naming ?? null), h = m(() => p.value?.check(o.value) ?? null);
		t(p, (e) => {
			e && tt(() => c.value?.focus());
		});
		function g() {
			s.value = !0, a.value !== null && !h.value && n.onAnswer({
				key: a.value,
				also: d.value && l.value,
				...p.value ? { name: o.value.trim() } : {}
			});
		}
		return (t, m) => (I(), ht("form", {
			class: "mn-form",
			"data-testid": "move-to",
			novalidate: "",
			onSubmit: Xe(g, ["prevent"])
		}, [
			P("p", ry, E(e.lead), 1),
			e.choices.length > 8 ? Mt((I(), ht("input", {
				key: 0,
				"onUpdate:modelValue": m[0] ||= (e) => i.value = e,
				class: "trpg-input mn-form__filter",
				type: "text",
				placeholder: "搜名字…",
				"aria-label": "搜名字",
				"data-autofocus": "",
				"data-testid": "move-to-filter",
				autocomplete: "off"
			}, null, 512)), [[qe, i.value]]) : r("", !0),
			P("ul", {
				ref_key: "list",
				ref: f,
				class: "mn-pick",
				role: "radiogroup",
				"aria-label": e.lead,
				"data-testid": "move-to-list"
			}, [(I(!0), ht(Ie, null, gt(u.value, (e) => (I(), ht("li", { key: e.key }, [P("button", {
				type: "button",
				class: "mn-pick__row",
				role: "radio",
				"aria-checked": a.value === e.key,
				disabled: e.here || !!e.why,
				title: e.label,
				style: Ae(e.depth ? { paddingLeft: `${8 + Math.min(e.depth, 5) * 14}px` } : void 0),
				"data-testid": `move-to-${e.key || "top"}`,
				onClick: (t) => a.value = e.key
			}, [
				m[5] ||= P("i", {
					class: "mn-pick__dot",
					"aria-hidden": "true"
				}, null, -1),
				e.icon ? (I(), yt(Tt, {
					key: 0,
					name: e.icon,
					size: 16
				}, null, 8, ["name"])) : r("", !0),
				P("span", oy, E(e.label), 1),
				e.here || e.why ? (I(), ht("em", sy, E(e.here ? "现在在这里" : e.why), 1)) : r("", !0)
			], 12, ay)]))), 128)), u.value.length ? r("", !0) : (I(), ht("li", cy, "没有找到「" + E(i.value.trim()) + "」", 1))], 8, iy),
			p.value ? (I(), ht("div", ly, [Mt(P("input", {
				ref_key: "field",
				ref: c,
				"onUpdate:modelValue": m[1] ||= (e) => o.value = e,
				class: "trpg-input",
				type: "text",
				maxlength: "60",
				placeholder: p.value.hint,
				"aria-label": p.value.hint,
				autocomplete: "off",
				"data-testid": "move-to-name",
				onInput: m[2] ||= (e) => s.value = !0
			}, null, 40, uy), [[qe, o.value]]), h.value && s.value ? (I(), ht("span", dy, [ge(Tt, {
				name: "warning",
				size: 14
			}), j(E(h.value), 1)])) : r("", !0)])) : r("", !0),
			d.value ? (I(), ht("label", fy, [Mt(P("input", {
				"onUpdate:modelValue": m[3] ||= (e) => l.value = e,
				type: "checkbox",
				"data-testid": "move-to-also"
			}, null, 512), [[dt, l.value]]), P("span", null, [j(E(n.also.label), 1), !l.value && n.also.off ? (I(), ht("small", py, E(n.also.off), 1)) : r("", !0)])])) : r("", !0),
			P("div", my, [P("button", {
				class: "trpg-btn",
				type: "button",
				"data-testid": "move-to-cancel",
				onClick: m[4] ||= (t) => e.onAnswer(null)
			}, "取消"), P("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "submit",
				disabled: a.value === null || !!h.value,
				"data-testid": "move-to-go"
			}, E(e.go), 9, hy)])
		], 32));
	}
}), _y = 0, vy = (e) => w({
	key: `move-to:${++_y}`,
	title: e.title,
	component: d(gy),
	props: (t) => ({
		lead: e.lead,
		choices: e.choices,
		go: e.go ?? "移到这里",
		...e.start ? { start: e.start } : {},
		...e.also ? { also: e.also } : {},
		onAnswer: t
	})
}, null), yy = (e) => w({
	key: `delete-group:${++_y}`,
	title: e.title,
	component: d(ny),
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
async function by(e, t = {}) {
	let n = p(), r = `${n.current?._id}:${n.level?._id ?? ""}`, i = me(Me(n.scenes, n.campaignOrder)).flatMap(({ scene: e, depth: n }) => {
		let i = H(e), a = i.length > 1;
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
	}), a = await vy({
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
var xy = b("stair-tool", () => {
	let e = p(), t = Ve(), n = () => e.scenes, r = m(() => e.current), i = (t) => e.pickedThing?.startsWith(`${t}:`) ? e.pickedThing.slice(t.length + 1) : null, a = m(() => {
		let e = i("regions"), t = e ? r.value?.regions?.find((t) => t._id === e) : void 0;
		return t && jv(t) ? t : null;
	}), o = m(() => {
		let e = i("drawings"), t = e ? (r.value?.drawings ?? []).find((t) => t._id === e) : void 0;
		return [
			2,
			21,
			22,
			3
		].includes(Number(t?.flags?.levels?.drawingMode));
	}), s = m(() => r.value ? H(r.value).map((e) => e._id) : []), c = m(() => s.value.length > 1 ? e.level?._id ?? null : null), l = m(() => c.value ? Rv(H(r.value)).filter((e) => e.id !== c.value) : []), u = m(() => a.value && c.value ? Bv(a.value, c.value, s.value) : []), d = m(() => a.value && r.value ? Hv(a.value, r.value._id).map((e) => {
		let t = n().find((t) => t._id === e.scene), i = t?.regions?.find((t) => t._id === e.region), a = !!i;
		return {
			to: e,
			key: `${e.scene}.${e.region}`,
			found: a,
			label: a ? e.scene === r.value._id ? `去 ${Nv(i)}` : `去 ${t.name || "另一张图"}` : "那张图还没导入"
		};
	}) : []), f = m(() => Pv(a.value)), h = m(() => u.value.length > 0 || d.value.length > 0);
	async function g(n) {
		if (e.readOnly || !n.length) return !1;
		try {
			return await e.writeRegions(n), !0;
		} catch (e) {
			return t.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), !1;
		}
	}
	let _ = (t) => Kt(e.asWritten(t));
	async function v(e) {
		let t = r.value;
		if (!t) return null;
		let n = _(t), i = x(), a = c.value, o = Iv({ region: i }, e.map((e) => ({
			x: e.x + n.x,
			y: e.y + n.y
		})), Lv(t.regions ?? []), a), s = a ? zv(H(t), a) : null;
		return a && s && (o = Vv(o, a, [s], x())), await g([{
			scene: t._id,
			id: i,
			doc: o
		}]) ? i : null;
	}
	async function y(e) {
		let t = a.value, n = c.value;
		if (!t || !n) return;
		let i = u.value.includes(e) ? u.value.filter((t) => t !== e) : [...u.value, e];
		await g([{
			scene: r.value._id,
			id: t._id,
			doc: Vv(t, n, i, x())
		}]);
	}
	async function b(e) {
		a.value && await g(qv(n(), {
			scene: r.value._id,
			region: a.value._id
		}, e));
	}
	async function S() {
		let t = a.value;
		return !t || !await g(Jv(n(), {
			scene: r.value._id,
			region: t._id
		})) ? !1 : (e.clearSelection(), !0);
	}
	function C(t, n) {
		let r = Sy();
		r.select("draw"), r.setDrawMode("select"), e.clearMulti(), e.openSceneObject("regions", n);
	}
	function w(t) {
		let r = D(n(), t, e.level?._id ?? null);
		if (!r) return;
		e.open(t.scene), r.level && H(e.current).length && e.openLevel(r.level);
		let i = Kt(e.current), a = Te(r.polygons);
		C(t.scene, t.region), e.focusOn({
			x: a.x - i.x,
			y: a.y - i.y
		});
	}
	async function ee(e) {
		let t = a.value, n = r.value;
		if (!t || !n) return;
		let i = Pv(t);
		(i.bottom !== e.bottom || i.top !== e.top) && await g([{
			scene: n._id,
			id: t._id,
			doc: Fv(t, e)
		}]);
	}
	function T(i, a, o, s) {
		let c = bv(a), l = c?.map((e) => e[0]) ?? [], u = c?.map((e) => e[1]) ?? [], d = xt(i)?.size || 100, f = c ? {
			width: (Math.max(...l) - Math.min(...l)) / d,
			height: (Math.max(...u) - Math.min(...u)) / d
		} : {
			width: 1,
			height: 1
		}, p = Sy(), m = kt();
		p.exit(), o !== i._id && e.open(o), s && e.openLevel(s);
		let h = (e, t) => {
			let n = r.value, i = xt(n), a = i?.size || 100, o = f.width * a, s = f.height * a, c = Kt(n), l = {
				width: Math.max(1, Math.round(f.width)),
				height: Math.max(1, Math.round(f.height))
			}, u = A({
				x: 0,
				y: 0,
				...l
			}, i), d = m.placeAt(n._id, e, l, t);
			return {
				x: d.x - c.x + (u.width - o) / 2,
				y: d.y - c.y + (u.height - s) / 2,
				width: o,
				height: s
			};
		};
		Cy.value = {
			label: String(a.name || "楼梯"),
			size: 1,
			ghost: h,
			run: async (o, s) => {
				let c = r.value, l = n().find((e) => e._id === i._id)?.regions?.find((e) => e._id === a._id);
				if (!c || !l) {
					t.push("error", "原来那个楼梯已经不在了，没有建");
					return;
				}
				let u = h(o, s), d = _(c), f = x(), p = H(c).length > 1 ? e.level?._id ?? null : null, m = {
					scene: i._id,
					region: a._id
				}, v = {
					scene: c._id,
					region: f
				}, y = Uv(Iv({ region: f }, [
					[0, 0],
					[1, 0],
					[1, 1],
					[0, 1]
				].map(([e, t]) => ({
					x: u.x + d.x + e * u.width,
					y: u.y + d.y + t * u.height
				})), Lv(c.regions ?? []), p), m, x());
				await g([{
					scene: i._id,
					id: a._id,
					doc: Uv(l, v, x())
				}, {
					scene: c._id,
					id: f,
					doc: y
				}]) && C(c._id, f);
			}
		};
	}
	function E() {
		let t = r.value, n = a.value;
		t && n && !e.readOnly && T(t, n, t._id, c.value);
	}
	async function O() {
		let t = r.value, n = a.value;
		if (!t || !n || e.readOnly) return;
		let i = await by("这个楼梯通到哪张图，选好再点楼梯落在哪", {
			title: "通到…",
			same: "（这张图的另一处）"
		});
		i && T(t, n, i.scene, i.level);
	}
	return {
		doc: a,
		oldOne: o,
		floors: l,
		ticked: u,
		links: d,
		linked: h,
		elevation: f,
		add: v,
		toggleFloor: y,
		setElevation: ee,
		unlink: b,
		remove: S,
		open: w,
		connectHere: E,
		connect: O
	};
}), Sy = b("map-tools", () => {
	let e = p(), n = Yf(), r = ie(), a = Ve(), o = _({
		mode: "none",
		phase: "loading",
		viewportReady: !1,
		hasVector: !1,
		canvasW: 0,
		narrow: !1
	}), s = M(null), c = m(() => e.current?.width ?? 0), l = m(() => {
		let t = e.base.kind;
		return o.mode === "base" && o.phase === "ready" && (t === "image" || t === "canvas") && !!e.current?.width && !!e.current.height;
	});
	function u(t) {
		let r = (e) => ({
			ok: !1,
			reason: e
		});
		if (n.onMap) return r("正在挑东西，先收尾或取消");
		if (o.mode === "blank" && t === "draw") return e.readOnly ? r(om) : e.current?.width && e.current.height ? {
			ok: !0,
			reason: ""
		} : r(im);
		if (o.mode !== "base") return r(im);
		let i = !!(e.current?.width && e.current.height);
		return o.phase === "unsupported" && !o.hasVector && !(t === "draw" && i) ? r(am) : t === "fog" ? e.readOnly ? r("只读窗口不能改迷雾") : i && e.inCampaign ? {
			ok: !0,
			reason: ""
		} : r(im) : t === "measure" ? o.viewportReady ? {
			ok: !0,
			reason: ""
		} : r(im) : e.readOnly ? r(t === "draw" ? om : sm) : t === "draw" ? i ? {
			ok: !0,
			reason: ""
		} : r(cm) : l.value ? {
			ok: !0,
			reason: ""
		} : r(lm);
	}
	let f = m(() => lp(Tp)), h = m(() => up(Tp, Tp.activeToolSetId)), v = m(() => h.value.tools.filter((t) => t !== "fog" || !e.readOnly && !!e.inCampaign).map(ep)), y = (e) => {
		f.value.some((t) => t.id === e) && Ep({
			...Tp,
			activeToolSetId: e
		});
	}, b = V(null), x = V(!1), S = V(0), C = _({
		measure: !0,
		draw: !1,
		grid: !1,
		fog: !1
	}), w = m(() => !!b.value && !C[b.value]), ee = () => {
		b.value && (C[b.value] = !C[b.value]);
	}, T = V([]), E = V([]), D = V(!1), k = V(null), te = V(void 0), ne = V("center"), re = m(() => e.gridOn), A = m(() => !!re.value), ae = m(() => A.value ? ne.value : "free");
	function oe(e) {
		e !== "free" && !A.value ? a.push("info", um) : ne.value = e;
	}
	function se(e) {
		let t = re.value;
		return ae.value === "free" || !t ? e : ln(t, e, ae.value);
	}
	let j = m(() => !D.value && k.value && T.value.length ? [...T.value, k.value] : T.value);
	function ce(t) {
		let n = _e(e.sceneObjects.paint.filter((e) => e.collection === "tokens"), t.x, t.y, 0)[0], r = n && e.current ? kt().spot(e.current._id, n.id)?.token : null;
		return r ? Number(r.elevation ?? 0) : Ee(e.current, e.level?._id);
	}
	let le = m(() => o_(j.value, re.value, c.value, te.value, j.value.length > 1 ? {
		from: ce(j.value[0]),
		to: ce(j.value.at(-1))
	} : null)), ue = m(() => b.value === "measure" && T.value.length > 0 && !D.value), N = m(() => Math.max(0, T.value.length - 1)), P = 0;
	t([j, re], async () => {
		let t = ++P, n = re.value, r = e.measureRule;
		if (!n || !r || j.value.length < 2) te.value = void 0;
		else try {
			let e = await r(n, j.value);
			t === P && (te.value = e);
		} catch {
			t === P && (te.value = void 0);
		}
	});
	function de() {
		T.value = [], E.value = [], D.value = !1, k.value = null, te.value = void 0;
	}
	let fe = (e) => {
		k.value = se(e);
	};
	function pe(e) {
		let t = se(e);
		E.value = [], D.value ? (T.value = [t], D.value = !1) : T.value = [...T.value, t];
	}
	function me(e) {
		E.value = [], D.value = !1, T.value = [se(e)];
	}
	function he(e) {
		if (!T.value.length) return;
		let t = se(e);
		T.value = [T.value[0], t], E.value = [], D.value = !0, k.value = null;
	}
	function ge() {
		let e = T.value[T.value.length - 1];
		e && (E.value = [...E.value, e], T.value = T.value.slice(0, -1), D.value = !1, k.value = null);
	}
	function ve() {
		let e = E.value[E.value.length - 1];
		e && (E.value = E.value.slice(0, -1), T.value = [...T.value, e]);
	}
	let ye = () => {
		T.value.length >= 2 && (D.value = !0, E.value = [], k.value = null);
	}, F = m(() => T.value.length > 0), xe = m(() => E.value.length > 0), I = V("area"), Se = V("area"), Ce = V(null), Te = M(null), De = _({
		point: "common",
		line: "common",
		area: "common"
	}), Oe = _({
		point: {},
		line: {},
		area: {}
	}), ke = (e) => Th(e, De[e], tt(e)), Ae = (e) => {
		let t = ke(e);
		return t.find((t) => t.name === Oe[e][De[e]]) ?? t[0] ?? null;
	}, je = _({
		point: m(() => Ae("point")?.name ?? ""),
		line: m(() => Ae("line")?.name ?? ""),
		area: m(() => Ae("area")?.name ?? "")
	}), Me = _({
		point: Mh("point"),
		line: Mh("line"),
		area: Mh("area")
	}), Ne = m(() => Me.point.icon ? "icon" : "dot"), Pe = null, Fe = "trpg-map-pen-icons", Ie = V((() => {
		try {
			let e = JSON.parse(localStorage.getItem(Fe) ?? "[]");
			return Array.isArray(e) ? e.map(O).filter((e) => !!e).slice(0, 5) : [];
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
	let ze = m(() => {
		let t = je.point, n = Eh("point", t), r = e.sceneLayers.find((e) => e.origin?.type === "drawn" && e.kind === n), i = r ? O(r.style.categoryIcons?.[t]) : void 0;
		return i ? {
			name: t,
			icon: i
		} : null;
	}), Be = _({
		point: [],
		line: [],
		area: []
	}), He = V(!1), Ue = V(!0), L = Bh(e, Ya), We = V("line"), Ge = m(() => b.value === "draw" && I.value === "line" ? Ae("line")?.wall ?? null : null), Ke = m(() => We.value === "free" && !zh(Ge.value) && b.value === "draw" && I.value === "line"), qe = V(!1), Je = m(() => b.value === "draw" && (!!Ge.value || I.value === "select" && qe.value)), Ye = 1, R = V([]), z = V([]), Xe = V(!1), Qe = V(null), $e = m(() => Ue.value && A.value), et = m(() => b.value === "draw" && I.value !== "select" && I.value !== "tile" && I.value !== "light" && Se.value !== "point" ? R.value.length : 0), B = m(() => e.allLayers.filter((e) => e.origin?.type === "drawn").flatMap((e) => e.features.map((t) => ({
		kind: Oh(t.geometry),
		category: Ze(e, t),
		difficult: t.properties[Zi] === !0
	})))), tt = (e) => {
		let t = kh(e, B.value);
		return [...t, ...Be[e].filter((n) => !t.includes(n) && !yh[e].some((e) => e.name === n))];
	}, rt = (e) => [...yh[e].map((e) => e.name), ...tt(e)];
	function it(e) {
		e && !A.value ? a.push("info", um) : Ue.value = e;
	}
	let at = () => it(!$e.value), ot = (e) => A.value && Ue.value !== e;
	function st(e) {
		I.value !== e && (wt(() => st(e)) || (et.value > 0 && Rn(dm), qe.value = e === "select" && !!Ge.value, L.clear(), R.value = [], z.value = [], H.value = null, He.value = !1, I.value = e, e !== "select" && e !== "tile" && e !== "light" && (Se.value = e)));
	}
	function ct(e, t) {
		let n = [De[e], ...wh(e)].find((n) => Th(e, n, tt(e)).some((e) => e.name === t));
		!n || n === De[e] && Ae(e)?.name === t || e === Se.value && wt(() => ct(e, t)) || dt(e, () => {
			De[e] = n, Oe[e][n] = t;
		});
	}
	function lt(e, t) {
		De[e] !== t && (e === Se.value && wt(() => lt(e, t)) || dt(e, () => {
			De[e] = t, He.value = !1;
		}));
	}
	function dt(e, t) {
		let n = Ae(e)?.wall;
		t();
		let r = Ae(e)?.wall;
		e === Se.value && n !== r && ((n || r) && R.value.length && (Rn(dm), R.value = [], z.value = []), L.clear());
	}
	let ft = (e, t) => {
		Object.assign(Me[e], t);
	}, pt = () => {
		He.value = !0;
	}, mt = () => {
		He.value = !1;
	};
	function ht(e, t) {
		let n = Dh(t);
		return n ? (rt(e).includes(n) || (Be[e] = [...Be[e], n]), He.value = !1, n) : null;
	}
	function gt(e) {
		let t = ht(Se.value, e);
		if (!t) return;
		let n = Se.value, r = yh[n].some((e) => e.name === t) ? "common" : "custom";
		De[n] = r, Oe[n][r] = t;
	}
	function _t(t) {
		let n = e.current, r = e.level;
		if (!n) return [];
		let i = r && e.levels.length > 1 ? r._id : void 0, a = e.allLayers.find((e) => e.scene === n._id && e.level === i && e.source?.key === `drawn:${t}`);
		return a ? a.features.map((e) => String(e.properties?.name ?? "")) : [];
	}
	function vt(e) {
		st("select"), Qe.value = null, k.value = null, Xe.value = !1, xn(e);
	}
	function yt(e, t) {
		let n = Lh(re.value, e, $e.value, t);
		return Xe.value = n.snapped, n.pt;
	}
	function bt(e, t, n) {
		Ye = n;
		let r = Ge.value;
		if (!r) return yt(e, t);
		let i = L.snap(e, r, {
			alt: t,
			zoom: n,
			grid: $e.value,
			chain: R.value
		});
		return Xe.value = !t && i !== e, i;
	}
	let xt = !1, St = null, Ct = () => !!L.origin.value && !zh(L.origin.value.preset) && R.value.length >= 2;
	function wt(e) {
		return Ct() ? (Ut().then((t) => {
			t && e();
		}), !0) : !1;
	}
	let Tt = M(null), Et = M(null), Dt = m(() => b.value === "draw" && I.value === "line" && zh(Ge.value) ? Ge.value : null), Ot = m(() => Ke.value || !!Dt.value), At = () => L.origin.value ?? (e.current ? {
		scene: e.current._id,
		level: e.level?._id ?? null
	} : null), jt = (e, t) => ({
		at: e,
		tolerance: 12 / Ye,
		grid: $e.value && !t
	}), Mt = m(() => {
		let e = Dt.value, t = At(), n = Et.value, r = Tt.value, i = R.value[0];
		if (!e || !t) return null;
		let a;
		if (n) a = {
			from: bt(n.from, n.alt, Ye),
			to: bt(n.to, n.alt, Ye)
		};
		else if (!r) return null;
		else if (i) a = {
			from: i,
			to: bt(r.p, r.alt, Ye)
		};
		else if (r.alt) return null;
		else a = { at: r.p };
		let o = Ya().previewDoorway(a, e, jt(t, !!(n?.alt ?? r?.alt)));
		return o ? "error" in o ? {
			...o.ghost,
			taken: [],
			why: Li[o.error]
		} : {
			...o.door,
			taken: o.path ?? [],
			why: ""
		} : null;
	});
	async function Nt(e, t) {
		let n = L.origin.value;
		if (n && !xt && zh(n.preset)) {
			xt = !0;
			try {
				let r = await Ya().addDoorway(e, n.preset, {
					...jt(n, t),
					locked: L.options.locked
				});
				if (!r) return;
				if ("error" in r) {
					r.error !== "failed" && (L.note.value = Li[r.error]);
					return;
				}
				R.value = [], z.value = [], L.clear(), Gt(r.id);
			} finally {
				xt = !1;
			}
		}
	}
	function Pt(e, t, n) {
		L.note.value = "";
		let r = R.value[0];
		if (r) {
			let n = bt(e, t, Ye);
			Math.hypot(n.x - r.x, n.y - r.y) >= 2 && Nt({
				from: r,
				to: n
			}, t);
			return;
		}
		L.begin(n);
		let i = At();
		!t && i && Ya().previewDoorway({ at: e }, n, jt(i, t)) ? Nt({ at: e }, t) : (z.value = [], R.value = [bt(e, t, Ye)]);
	}
	function Ft(e, t, n) {
		let r = Dt.value;
		Et.value = null, r && !xt && (L.note.value = "", L.begin(r), R.value = [], Nt({
			from: bt(e, n, Ye),
			to: bt(t, n, Ye)
		}, n));
	}
	let It = "wall";
	t(Ge, (e) => {
		e && I.value === "line" && (It = e);
	});
	function Lt() {
		if (b.value !== "draw" && Un("draw"), b.value !== "draw") return;
		st("line"), lt("line", "tactic");
		let e = ke("line").find((e) => e.wall === It);
		e && ct("line", e.name);
	}
	let Rt = (e) => {
		a.push("info", Li[e]);
	}, zt = m(() => Ge.value ? Ct() : Fh(Se.value, et.value)), Bt = M(null), Vt;
	function Ht(e) {
		Bt.value = [...e], clearTimeout(Vt), Vt = setTimeout(() => {
			Bt.value = null;
		}, 700);
	}
	function Ut() {
		return St ??= Wt().finally(() => {
			St = null;
		});
	}
	async function Wt() {
		let e = L.origin.value;
		if (!e || xt) return !1;
		let t = [...R.value];
		if (t.length < 2 || e.owner !== (ut().owner?.ownerKey ?? "")) return R.value = [], z.value = [], L.clear(), t.length < 2;
		xt = !0;
		try {
			let n = e.preset === "oneway" ? L.options.side : void 0;
			return await Ya().drawWalls(t, e.preset, {
				at: e,
				...n ? { side: n } : {},
				...L.options.height ? { height: L.options.height } : {}
			}) ? (R.value = [], z.value = [], L.clear(), L.options.continuous[De[Se.value]] && Ht(t), !0) : !1;
		} finally {
			xt = !1;
		}
	}
	function Gt(t = "") {
		k.value = null, Xe.value = !1, !L.options.continuous[De[Se.value]] && (st("select"), t && e.openSceneObject("walls", t));
	}
	function Kt(e, t, n) {
		if (Ke.value || xt) return;
		if (zh(n)) {
			Ye = t.zoom, Pt(e, t.alt, n);
			return;
		}
		let r = bt(e, t.alt, t.zoom), i = R.value.at(-1);
		L.note.value = "", i ? Math.hypot(r.x - i.x, r.y - i.y) < 2 || (z.value = [], R.value.length >= 3 && t.toFirst !== null && Rh(t.toFirst, t.touch) ? (R.value = [...R.value, R.value[0]], Ut().then((e) => {
			e && Gt();
		})) : R.value = [...R.value, r]) : (L.begin(n), z.value = [], R.value = [r]);
	}
	function qt(e, t) {
		let n = Ge.value, r = vi(e, 5 / t);
		r.length < 2 || xt || (n && L.begin(n), z.value = [], R.value = r, Zt());
	}
	function Jt(e, t) {
		if (I.value === "select" || I.value === "tile" || I.value === "light") return;
		let n = Ge.value;
		if (n) {
			Kt(e, {
				...t,
				zoom: t.zoom ?? Ye
			}, n);
			return;
		}
		if (Ke.value) return;
		if (o.mode === "base" && !l.value) {
			a.push("info", `${cm}；现在只能画战术类型的墙`);
			return;
		}
		if (!Ae(Se.value)) {
			a.push("info", "先新建一个类型，再画");
			return;
		}
		let r = yt(e, t.alt);
		Se.value === "point" ? $t(Xt("point", [r]), [r]) : Se.value === "area" && R.value.length >= 3 && t.toFirst !== null && Rh(t.toFirst, t.touch) ? Zt() : (z.value = [], R.value = [...R.value, r]);
	}
	let Yt = (e) => {
		let t = JSON.parse(JSON.stringify(Me[e]));
		return t.icon || delete t.icon, t;
	};
	function Xt(t, n) {
		let r = Ae(t);
		if (!r) return a.push("info", "先新建一个类型，再画"), null;
		let i = r.name, o = r.layer;
		if (r.darkness) return Yv().addZone(n).then((t) => {
			t && (st("select"), e.clearMulti(), e.openSceneObject("regions", t));
		}), null;
		try {
			let a = e.drawFeature(o, Ih(t, n), {
				name: Ph(Nh(i), _t(o)),
				category: i,
				[sn]: Yt(t),
				...r.difficult ? { [Zi]: !0 } : {}
			});
			return e.select(o, a), a;
		} catch (e) {
			return a.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`), null;
		}
	}
	function Zt() {
		let e = Se.value;
		if (Ge.value) {
			Ct() && Ut().then((e) => {
				e && Gt();
			});
			return;
		}
		if (e === "point" || I.value === "select" || I.value === "tile" || I.value === "light" || !Fh(e, R.value.length)) return;
		let t = [...R.value], n = Xt(e, t);
		R.value = [], z.value = [], $t(n, e === "area" ? [...t, t[0]] : t);
	}
	function $t(t, n) {
		t && (k.value = null, Xe.value = !1, Qe.value = null, L.options.continuous[De[Se.value]] ? (e.clearSelection(), Ht(n)) : (st("select"), xn(t), matchMedia("(pointer: coarse)").matches || (Ce.value = t)));
	}
	let en = () => {
		z.value = [...z.value, ...[...R.value].reverse()], R.value = [], L.note.value = "";
	};
	function tn() {
		let e = R.value[R.value.length - 1];
		e && (z.value = [...z.value, e], R.value = R.value.slice(0, -1));
	}
	function nn() {
		let e = z.value[z.value.length - 1];
		e && (z.value = z.value.slice(0, -1), R.value = [...R.value, e]);
	}
	function an() {
		let t = e.selected;
		t && t.kind !== "party" && t.id.includes("/") && !e.featureAt(t.id) && e.clearSelection();
	}
	function on(e) {
		let t = (e) => e.slice(0, Math.max(0, e.indexOf("/"))), n = H.value;
		e.key && n && t(e.key) !== t(n) && e.key.slice(t(e.key).length) === n.slice(t(n).length) && (H.value = e.key);
		for (let t of e.notes) a.push("info", t);
	}
	let cn = (e) => {
		if (H.value && e.length) {
			let t = H.value;
			for (let [n, r] of e) t = t.split(n).join(r);
			H.value = t;
		}
	};
	async function un() {
		try {
			cn((await e.undoDraw()).rekeyed);
		} catch (e) {
			a.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function dn() {
		try {
			cn((await e.redoDraw()).rekeyed);
		} catch (e) {
			a.push("error", e instanceof Error ? e.message : String(e));
		}
	}
	async function fn() {
		R.value.length ? tn() : (z.value = [], await un(), an());
	}
	async function pn() {
		z.value.length ? nn() : R.value.length || (await dn(), an());
	}
	let mn = m(() => R.value.length > 0 || e.drawHistory.past.length > 0), hn = m(() => z.value.length > 0 || R.value.length === 0 && e.drawHistory.future.length > 0), H = V(null), gn = V(null), _n = V(!1), vn = V(!1);
	t(H, () => {
		gn.value = null;
	});
	let yn = m(() => {
		let t = H.value, n = t ? e.featureAt(t) : null;
		return !t || !n ? null : {
			key: t,
			kind: Oh(n.feature.geometry),
			name: nt(n.layer, n.feature) || "未命名",
			layerName: n.layer.name,
			moved: e.featureMoved(t),
			hasNote: we(n.feature.properties.note).length > 0,
			style: i(n.feature.properties._style) ?? {},
			follow: g(n.layer, n.feature, rh(e.sceneLayers).get(n.layer.id) ?? eh[0])
		};
	});
	t(yn, (e) => {
		H.value && !e && (H.value = null);
	});
	let bn = (t) => {
		b.value === "draw" && I.value === "select" && (H.value = null, e.select("tile", t));
	}, xn = (t) => {
		if (b.value !== "draw" || I.value !== "select") return;
		H.value = t;
		let n = t ? e.featureAt(t) : null;
		t && n ? e.select(Qt(n.layer), t) : e.clearSelection();
	};
	t(() => e.selected?.id ?? null, (t) => {
		if (b.value !== "draw" || I.value !== "select") return;
		let n = t ? e.paneOf(e.selected) : null, r = n?.kind === "feature" ? n.id : null;
		H.value !== r && (H.value = r);
	});
	let Sn = m(() => I.value === "select" ? yn.value?.kind ?? null : Se.value);
	function Cn(t, n) {
		try {
			on(e.editFeatureProps(t, { [sn]: n }));
		} catch (e) {
			a.push("error", `没能改外观：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function wn(t) {
		let n = e.featureAt(t), r = e.base;
		if (!n || !r || !n.feature.geometry) return null;
		let i = rn(r, n.layer);
		return i ? {
			geometry: n.feature.geometry,
			toPx: i,
			fromPx: be(r, n.layer)
		} : null;
	}
	function Tn(t, n) {
		try {
			on(e.reshapeFeature(t, n));
		} catch (e) {
			a.push("error", `没能保存：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function En() {
		let t = H.value;
		if (t && yn.value?.moved) try {
			on(e.restoreFeatureAt(t));
		} catch (e) {
			a.push("error", `没能恢复：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	let Dn = 0, On = () => {
		Dn &&= (a.dismiss(Dn), 0);
	};
	function kn(t) {
		let n = e.featureAt(t);
		if (!n || e.readOnly) return;
		let r = nt(n.layer, n.feature) || "未命名", i = we(n.feature.properties.note).length > 0, o = e.heldOf({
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
			H.value === t && (H.value = null), On(), e.undoToast(pm(r, i && !n), o, s.length && !n ? { actions: [{
				label: "看笔记",
				run: () => Qf({
					note: s[0],
					mode: "folder"
				})
			}] } : {});
		};
		!o.length && !i ? c(!1) : Gf([{
			kind: "feature",
			layer: n.layer.id,
			feature: String(n.feature.id)
		}], `删除「${r}」？`, c).catch((e) => a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	async function U() {
		let t = e.multi.length;
		if (e.readOnly || t < 2) return;
		if (e.multi.some((e) => e.kind === "wall")) {
			e.multi.every((e) => e.kind === "wall") && await pv().remove();
			return;
		}
		let n = e.current?._id ?? "";
		await Gf(e.multi.map((e) => e.kind === "tile" ? {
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
			On(), e.undoToast(`已删除 ${t} 个`, r);
		}).catch((e) => a.push("error", `没能删除：${e instanceof Error ? e.message : String(e)}`));
	}
	function An(t) {
		if (!e.featureAt(t) || e.readOnly || (b.value !== "draw" && Un("draw"), b.value !== "draw")) return;
		st("select"), xn(t);
		let n = e.featurePoint(t);
		n && e.focusOn(n);
	}
	function jn(t) {
		e.readOnly || (b.value !== "draw" && Un("draw"), b.value === "draw" && (st("select"), qe.value = !0, pv().select(t)));
	}
	function Mn(t) {
		e.readOnly || (b.value !== "draw" && Un("draw"), b.value === "draw" && (st("select"), e.clearMulti(), e.openSceneObject("lights", t)));
	}
	function Nn(t) {
		e.readOnly || (b.value !== "draw" && Un("draw"), b.value === "draw" && (st("select"), bn(t)));
	}
	function Pn(t) {
		if (!e.readOnly) try {
			let n = e.undoMark(), r = e.duplicate(t.map((e) => ({
				kind: "feature",
				id: e
			})));
			for (let e of r.notes) a.push("info", e);
			let i = r.keys[0] ? e.featureAt(r.keys[0]) : null;
			r.keys.length === 1 && i ? b.value === "draw" && I.value === "select" ? xn(r.keys[0]) : e.select(Qt(i.layer), r.keys[0]) : e.setMulti(r.keys.map((e) => ({
				kind: "feature",
				id: e
			}))), e.undoToast(r.keys.length === 1 ? "已复制" : `已复制 ${r.keys.length} 个`, n);
		} catch (e) {
			a.push("error", `没能复制：${e instanceof Error ? e.message : String(e)}`);
		}
	}
	function Fn() {
		H.value && kn(H.value);
	}
	function In() {
		let e = H.value, t = gn.value, n = e ? wn(e) : null;
		if (!e || t === null || !n || !n.fromPx) return;
		let r = $m(n.geometry, t === "" ? [] : t.split(",").map(Number));
		"refused" in r ? a.push("info", r.refused) : (gn.value = null, Tn(e, r.geometry));
	}
	let W = r_({
		active: () => b.value === "grid",
		narrow: () => o.narrow,
		focus: (e, t, n) => {
			let r = s.value;
			r && !r.enlarge(t, 40, 48, e, n) && r.reveal(e, n);
		},
		fold: (e) => {
			C.grid = e;
		},
		exit: () => Vn()
	}), Ln = m(() => et.value > 0 ? "stroke" : b.value === "grid" && W.touched.value ? "grid" : null), Rn = (e) => {
		a.push("info", e, { ms: 2e3 });
	};
	function zn() {
		if (wt(zn)) return;
		let e = Ln.value;
		Vn(), e === "stroke" ? Rn(dm) : e === "grid" && Rn(fm);
	}
	function Bn() {
		de(), V_().clearDraft(), L.clear(), qe.value = !1, R.value = [], z.value = [], H.value = null, He.value = !1, Be.point = [], Be.line = [], Be.area = [], Xe.value = !1, Qe.value = null, x.value = !1, b.value === "grid" && W.leave();
	}
	function Vn() {
		b.value && (Bn(), On(), b.value = null, e.local && (e.local.ui.tool = null), e.toolGate = null);
	}
	function Hn(t) {
		u(t).ok && e.local && (e.local.ui.picking && e.stopPicking(), Bn(), b.value = t, e.local.ui.tool = t, e.toolGate = Gn, t === "grid" && W.enter());
	}
	function Un(e) {
		if (b.value === e || !u(e).ok || wt(() => Un(e))) return;
		let t = Ln.value;
		b.value &&= (Bn(), On(), null), Hn(e), t === "stroke" ? Rn(dm) : t === "grid" && Rn(fm);
	}
	function Wn() {
		if (wt(Wn)) return;
		let e = Ln.value;
		Vn(), e === "stroke" && Rn(dm);
	}
	function Gn(e, t) {
		let n = b.value;
		return n ? wt(e) ? !1 : t === "level" ? n === "grid" ? (W.stopAuto(), !0) : n === "measure" ? (de(), V_().clearDraft(), !0) : (H.value = null, et.value > 0 && (R.value = [], z.value = [], Rn(dm)), !0) : (zn(), !0) : !0;
	}
	t(() => e.current?._id, () => {
		b.value && zn();
	}), t(() => b.value && o.phase !== "loading" ? u(b.value) : null, (e) => {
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
	function G(e) {
		e.code === "Space" && (x.value = !1);
	}
	function qn(t, n, r) {
		if (n === "Escape") return e.local?.ui.picking ? (e.stopPicking(), !0) : W_() ? !0 : e.selected ? (e.clearSelection(), !0) : !1;
		if (n === "Delete" && !r) {
			let t = e.selected;
			return !t || t.kind === "party" || !t.id.includes("/") || !e.featureAt(t.id) || e.readOnly ? !1 : (kn(t.id), !0);
		}
		return r && n.toLowerCase() === "z" ? t.shiftKey ? e.drawHistory.future.length ? (dn().then(an), !0) : !1 : e.drawHistory.past.length ? (e.undoDraw().then(an), !0) : !1 : r && n.toLowerCase() === "y" && e.drawHistory.future.length ? (dn().then(an), !0) : !1;
	}
	function Jn(t) {
		if (t.defaultPrevented || r.isOpen || Kn(t)) return !1;
		let i = t.key;
		if (n.onMap) return i !== "Escape" || t.isComposing || t.keyCode === 229 ? !1 : (e.overlapCard ? e.closeOverlap() : n.cancel(), !0);
		let a = t.ctrlKey || t.metaKey;
		if (e.multi.length >= 2 && !a && !t.altKey && (i === "Escape" || i === "Delete" || i === "Backspace")) return i === "Escape" ? (e.clearMulti(), !0) : !e.readOnly && (U(), !0);
		let o = b.value;
		if (!o && uo(t)) return !0;
		if (!a && !t.altKey) {
			let t = i.length === 1 ? i.toLowerCase() : "", n = t ? {
				m: "measure",
				d: "draw",
				g: "grid",
				f: "fog"
			}[t] : void 0;
			if (n) return !v.value.some((e) => e.id === n) || !u(n).ok ? !1 : (o === n ? Wn() : Un(n), !0);
			if (t === "w") return !v.value.some((e) => e.id === "draw") || !u("draw").ok ? !1 : (o === "draw" && I.value === "line" && Ge.value ? Wn() : Lt(), !0);
			if (t === "v" && o === "draw") return st("select"), !0;
			if (t === "t" && o === "draw" && !e.readOnly) return st("tile"), !0;
		}
		if (!o) return qn(t, i, a);
		if (o === "draw" && fv().onKey(t)) return !0;
		if (o === "draw" && I.value === "select" && xy().doc && (i === "Delete" || i === "Backspace")) return xy().remove(), !0;
		if (o === "draw" && I.value === "select" && Yv().selectedZone && (i === "Delete" || i === "Backspace")) return Yv().removeZone(), !0;
		if (o === "draw" && I.value === "select" && Yv().selectedId && (i === "Delete" || i === "Backspace")) return Yv().remove(), !0;
		if (o === "draw" && I.value === "select" && pv().ids.length) {
			let e = pv();
			if (a && !t.shiftKey && i.toLowerCase() === "d") return t.preventDefault(), e.copy(), !0;
			if (i === "Delete" || i === "Backspace") return e.remove(), !0;
			if (i === "Escape") return e.select(null), !0;
		}
		if (o === "draw" && I.value === "select" && a && !t.shiftKey && i.toLowerCase() === "d") {
			t.preventDefault();
			let n = e.multi.length >= 2 ? e.multi.filter((e) => e.kind === "feature").map((e) => e.id) : H.value ? [H.value] : [];
			return n.length && Pn(n), !0;
		}
		if (t.code === "Space" && !a) return x.value = !0, !0;
		if (i === "Escape") return He.value ? (He.value = !1, !0) : o === "draw" && (I.value === "tile" || I.value === "light") ? (st("select"), !0) : (o === "draw" && et.value ? en() : o === "draw" && gn.value !== null && yn.value?.kind !== "point" ? gn.value = null : o === "measure" && V_().isShape && V_().draft ? V_().clearDraft() : o === "measure" && T.value.length ? de() : Vn(), !0);
		if (i === "Enter") return o === "measure" && ue.value ? (ye(), !0) : o === "draw" && et.value ? (Zt(), !0) : o === "grid" && (W.canApply.value && W.apply(), !0);
		if (i === "Backspace" || i === "Delete") return o === "measure" && i === "Backspace" && ue.value ? (ge(), !0) : o === "draw" && et.value && i === "Backspace" ? (tn(), !0) : o === "draw" && I.value === "select" && H.value ? (gn.value === null ? Fn() : In(), !0) : i === "Backspace";
		if (a && i.toLowerCase() === "z") {
			let e = t.shiftKey;
			return o === "draw" ? (e ? pn() : fn(), !0) : o === "measure" ? (V_().isShape ? e ? pn() : fn() : e ? ve() : ge(), !0) : (e ? W.redo() : W.undo(), !0);
		}
		return a && i.toLowerCase() === "y" ? o === "grid" ? (W.redo(), !0) : o === "draw" ? (pn(), !0) : o === "measure" && (V_().isShape ? pn() : ve(), !0) : !(o !== "grid" || a || !W.key(i, t.code, t.shiftKey, t.altKey));
	}
	let Yn = m(() => !!e.local?.ui.picking);
	return {
		env: o,
		setEnv: (e) => {
			Object.assign(o, e);
		},
		bridge: s,
		registerBridge: (e) => {
			s.value = e ? d(e) : null;
		},
		availability: u,
		sets: f,
		activeSet: h,
		visibleTools: v,
		chooseSet: y,
		active: b,
		spaceDown: x,
		viewTick: S,
		benchFolded: C,
		benchOpen: w,
		toggleBench: ee,
		partyLocked: m(() => !!b.value),
		mPts: T,
		mDone: D,
		hover: k,
		mLive: j,
		mText: le,
		mSnap: ne,
		mSnapEff: ae,
		mPending: ue,
		mSegs: N,
		canMeasureUndo: F,
		canMeasureRedo: xe,
		setMeasureSnap: oe,
		clearMeasure: de,
		measureHover: fe,
		measureClick: pe,
		measureBegin: me,
		measureDragEnd: he,
		measureUndo: ge,
		measureRedo: ve,
		finishMeasure: ye,
		dMode: I,
		dKind: Se,
		born: Ce,
		dragging: Te,
		hoverPointKey: Qe,
		pickExistingPoint: vt,
		benchKind: Sn,
		dType: je,
		dStyle: Me,
		customOpen: He,
		drawnFound: B,
		customTypes: tt,
		typeNames: rt,
		dSet: De,
		setTypes: ke,
		setType: ct,
		setTypeSet: lt,
		wallPen: L,
		wallPreset: Ge,
		dShape: We,
		freeDraw: Ke,
		showWalls: Je,
		penPoint: bt,
		drawFreehand: qt,
		openingGhost: Mt,
		pointer: Tt,
		doorDrag: Et,
		dragDraw: Ot,
		dragOpening: Ft,
		wallNote: Rt,
		canFinishStroke: zt,
		flash: Bt,
		setStyle: ft,
		penLook: Ne,
		penRecent: Ie,
		penFollow: ze,
		setPenIcon: Le,
		usePenIcon: Re,
		openCustom: pt,
		closeCustom: mt,
		addDrawType: gt,
		setSelStyle: Cn,
		snapOn: $e,
		snapAvail: A,
		snapFor: ot,
		snapHit: Xe,
		dPts: R,
		strokeN: et,
		toggleSnap: at,
		setSnap: it,
		setDrawMode: st,
		drawClick: Jt,
		finishStroke: Zt,
		cancelStroke: en,
		popPoint: tn,
		undoStep: fn,
		redoStep: pn,
		canUndo: mn,
		canRedo: hn,
		snapped: yt,
		sel: H,
		selVertex: gn,
		boxMode: _n,
		addMode: vn,
		deleteMulti: U,
		editObject: An,
		editWall: jn,
		editLight: Mn,
		editTile: Nn,
		duplicateFeatures: Pn,
		deleteVertex: In,
		selInfo: yn,
		selectTile: bn,
		selectFeature: xn,
		selFrame: wn,
		commitReshape: Tn,
		restoreSelected: En,
		deleteSelected: Fn,
		deleteFeature: kn,
		placing: Yn,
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
		pendingKind: Ln,
		select: Un,
		exit: Wn,
		forceExit: Vn,
		onKey: Jn,
		onKeyUp: G
	};
}), Cy = M(null), wy = M(null);
function Ty(e, t, n) {
	if (e.button > 0) return;
	let r = wy.value, i = p(), a = kt(), o = Sy(), s = {
		x: e.clientX,
		y: e.clientY
	}, c = !1, l = null, u = null, d = (e) => {
		if (!r) return !1;
		let t = r.host.getBoundingClientRect();
		return e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom;
	}, f = () => {
		l?.remove(), l = null, u = null;
	};
	function m(e) {
		let n = i.current;
		if (!r || !n || !d(e)) {
			f();
			return;
		}
		let s = r.fromScreen(r.rel(e)), c = {
			width: t.size,
			height: t.size
		}, p = A({
			x: 0,
			y: 0,
			...c
		}, xt(n)), m = a.placeAt(n._id, s, c, o.snapFor(e.altKey)), h = Kt(n), g = {
			x: m.x - h.x,
			y: m.y - h.y
		}, _ = 2 ** r.zoom();
		l || (u = document.createElement("div"), u.className = "mn-tok-ghost", u.dataset.testid = "map-token-ghost", u.textContent = [...t.label][0] ?? "", l = Nf(r, u, g, [0, 0]), (u.parentElement ?? u).style.pointerEvents = "none"), u.style.width = `${p.width * _}px`, u.style.height = `${p.height * _}px`, l.move(g);
	}
	let h = (t) => {
		t.pointerId === e.pointerId && (!c && (e.pointerType === "touch" || Math.hypot(t.clientX - s.x, t.clientY - s.y) < 6) || (c = !0, t.preventDefault(), m(t)));
	}, g = (i) => {
		if (!(i && i.pointerId !== e.pointerId)) {
			if (window.removeEventListener("pointermove", h), window.removeEventListener("pointerup", g), window.removeEventListener("pointercancel", g), window.removeEventListener("keydown", _, !0), f(), c) {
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
export { gh as $, Wu as $n, Zi as $r, xm as $t, R_ as A, Kf as An, is as Ar, Rm as At, Gg as B, Ef as Bn, Ho as Br, wm as Bt, K_ as C, up as Cn, ps as Cr, Zm as Ct, B_ as D, Xf as Dn, ds as Dr, zm as Dt, H_ as E, ep as En, us as Er, Bm as Et, w_ as F, Cf as Fn, Xo as Fr, mm as Ft, Hg as G, df as Gn, po as Gr, Sm as Gt, Ag as H, Nf as Hn, Mo as Hr, Yp as Ht, b_ as I, Mf as In, qo as Ir, Zp as It, ug as J, yd as Jn, Qa as Jr, rm as Jt, eg as K, Ed as Kn, to as Kr, em as Kt, c_ as L, kf as Ln, Yo as Lr, Am as Lt, C_ as M, Gf as Mn, es as Mr, qp as Mt, h_ as N, Wf as Nn, ns as Nr, Qp as Nt, z_ as O, Qf as On, cs as Or, Fm as Ot, T_ as P, zf as Pn, Qo as Pr, $p as Pt, sg as Q, Gu as Qn, Ya as Qr, bm as Qt, s_ as R, Af as Rn, Go as Rr, Om as Rt, av as S, hp as Sn, hs as Sr, Xm as St, U_ as T, vp as Tn, ss as Tr, Km as Tt, Kg as U, wf as Un, Oo as Ur, Jp as Ut, qg as V, jf as Vn, No as Vr, Cm as Vt, Vg as W, pf as Wn, go as Wr, Up as Wt, Sg as X, gd as Xn, eo as Xr, km as Xt, tg as Y, vd as Yn, $a as Yr, nm as Yt, Cg as Z, hd as Zn, Xa as Zr, Dm as Zt, Q_ as _, $f as _n, Cs as _r, lh as _t, xy as a, Fi as ai, _m as an, Xu as ar, wh as at, lv as b, _p as bn, xs as br, Wm as bt, vy as c, Tm as cn, ud as cr, ch as ct, Nv as d, Vp as dn, Hu as dr, hh as dt, $i as ei, Gp as en, Ku as er, _h as et, vv as f, Np as fn, $ as fr, rh as ft, sv as g, Tp as gn, Uc as gr, fh as gt, fv as h, Ep as hn, Wc as hr, ah as ht, Sy as i, Si as ii, vm as in, Yu as ir, Oh as it, M_ as j, Yf as jn, as as jr, Kp as jt, V_ as k, qf as kn, rs as kr, Qm as kt, Yv as l, Em as ln, ld as lr, sh as lt, pv as m, zp as mn, Yc as mr, mh as mt, wy as n, Ii as ni, gm as nn, Ju as nr, xh as nt, by as o, xi as oi, hm as on, Zu as or, jh as ot, _v as p, Bp as pn, Ml as pr, ih as pt, Qh as q, bd as qn, Za as qr, tm as qt, Ty as r, ji as ri, ym as rn, Qu as rr, Dh as rt, yy as s, um as sn, dd as sr, eh as st, Cy as t, di as ti, Wp as tn, qu as tr, yh as tt, jv as u, Hp as un, ad as ur, uh as ut, uv as v, gp as vn, Ss as vr, oh as vt, W_ as w, dp as wn, os as wr, Jm as wt, Y_ as x, yp as xn, ms as xr, Gm as xt, iv as y, mp as yn, ys as yr, qm as yt, t_ as z, Pf as zn, zo as zr, Xp as zt };
