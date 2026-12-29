import { X as e } from "./Checkbox-CcLTy_LK.js";
import { Ci as t, Hr as n, Oi as r, Qr as i, Si as a, Vr as o, Xr as s, Yr as c, Zr as l, bi as u, di as d, fi as f, hi as p, l as m, ni as h, pi as g, qr as _, ti as v, vi as y } from "./tools-BaCalYuF.js";
// src/core/map/vendor/atlas-lighting/app/utils/hexColor.ts
var b = /^#[0-9a-f]{6}$/i;
function x(e) {
	return typeof e == "string" && b.test(e);
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightingQuality.ts
var S = {
	high: {
		maxTexels: f,
		bounceMaxSide: Infinity,
		flickerMs: 30,
		tileRays: 32,
		liquidFps: 30
	},
	balanced: {
		maxTexels: 2048,
		bounceMaxSide: 6144,
		flickerMs: 66,
		tileRays: 16,
		liquidFps: 15,
		compositePixelRatio: 1
	},
	saver: {
		picture: "polygons",
		maxTexels: 1024,
		liquidFps: 10,
		compositePixelRatio: 1
	}
}, C = S.high;
({ ...S.balanced });
function ee(e, t) {
	return Math.max(t.width, t.height) <= e.bounceMaxSide;
}
function te(e, t, n) {
	let i = r(e, t.maxTexels);
	return n && Number.isFinite(n) && n > 0 ? Math.max(i, n / 48) : i;
}
// src/core/map/vendor/atlas-lighting/app/lighting/srgb.ts
function w(e) {
	return e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
function ne(e, t = 1) {
	let n = Number.parseInt(e.slice(1), 16);
	return [
		w((n >> 16 & 255) / 255) * t,
		w((n >> 8 & 255) / 255) * t,
		w((n & 255) / 255) * t
	];
}
// src/core/map/vendor/atlas-lighting/app/lighting/pointTree.ts
var T = 12, re = class {
	xs;
	ys;
	order;
	boxes;
	slants;
	spent = null;
	seed = 2654435769;
	constructor(e, t) {
		this.xs = e, this.ys = t;
		let n = e.length;
		this.order = new Uint32Array(n);
		for (let e = 0; e < n; e++) this.order[e] = e;
		let r = 1;
		for (let e = n; e > T; e = Math.ceil(e / 2)) r = r * 2 + 1;
		this.boxes = new Float64Array(r * 4), this.slants = new Float64Array(r * 4), n > 0 && this.build(0, 0, n);
	}
	within(e, t, n, r) {
		this.walkWithin(0, 0, this.order.length, e, t, n, r);
	}
	nearestByDirection(e, t, n, r, i, a) {
		i.fill(-1), a.fill(n * n * (1 + 1e-12)), this.walkDirections(0, 0, this.order.length, e, t, n, r, i, a);
	}
	beside(e, t, n, r, i) {
		this.spent ??= new Uint8Array(this.boxes.length / 4);
		let a = t.x - e.x, o = t.y - e.y, s = a * a + o * o;
		this.walkBeside(0, 0, this.order.length, {
			ax: e.x,
			ay: e.y,
			bx: t.x,
			by: t.y,
			dx: a,
			dy: o,
			length2: s,
			reach: n,
			reach2: n * n,
			lineReach2: n * n * s * (1 + 1e-9)
		}, r, i);
	}
	build(e, t, n) {
		let { xs: r, ys: i, order: a, boxes: o } = this, s = Infinity, c = Infinity, l = -Infinity, u = -Infinity, d = Infinity, f = -Infinity, p = Infinity, m = -Infinity;
		for (let e = t; e < n; e++) {
			let t = r[a[e]], n = i[a[e]];
			t < s && (s = t), t > l && (l = t), n < c && (c = n), n > u && (u = n), t + n < d && (d = t + n), t + n > f && (f = t + n), t - n < p && (p = t - n), t - n > m && (m = t - n);
		}
		if (o.set([
			s,
			c,
			l,
			u
		], e * 4), this.slants.set([
			d,
			f,
			p,
			m
		], e * 4), n - t <= T) return;
		let h = t + n >> 1;
		this.select(t, n - 1, h, l - s >= u - c ? r : i), this.build(e * 2 + 1, t, h), this.build(e * 2 + 2, h, n);
	}
	select(e, t, n, r) {
		let { order: i } = this;
		for (; e < t;) {
			this.seed ^= this.seed << 13, this.seed ^= this.seed >>> 17, this.seed ^= this.seed << 5;
			let a = r[i[e + (this.seed >>> 0) % (t - e + 1)]], o = e, s = t;
			for (; o <= s;) {
				for (; r[i[o]] < a;) o++;
				for (; r[i[s]] > a;) s--;
				if (o > s) break;
				let e = i[o];
				i[o++] = i[s], i[s--] = e;
			}
			if (n <= s) t = s;
			else if (n >= o) e = o;
			else return;
		}
	}
	boxDistance2(e, t, n) {
		let { boxes: r } = this, i = e * 4, a = t < r[i] ? r[i] - t : t > r[i + 2] ? t - r[i + 2] : 0, o = n < r[i + 1] ? r[i + 1] - n : n > r[i + 3] ? n - r[i + 3] : 0;
		return a * a + o * o;
	}
	nodeDistance2(e, t, n) {
		let { slants: r } = this, i = e * 4, a = t + n, o = t - n, s = a < r[i] ? r[i] - a : a > r[i + 1] ? a - r[i + 1] : 0, c = o < r[i + 2] ? r[i + 2] - o : o > r[i + 3] ? o - r[i + 3] : 0;
		return Math.max(this.boxDistance2(e, t, n), Math.max(s, c) ** 2 * .5 * (1 - 1e-9));
	}
	walkWithin(e, t, n, r, i, a, o) {
		if (this.boxDistance2(e, r, i) > a * a * (1 + 1e-12)) return !1;
		if (n - t > T) {
			let s = t + n >> 1;
			return this.walkWithin(e * 2 + 1, t, s, r, i, a, o) || this.walkWithin(e * 2 + 2, s, n, r, i, a, o);
		}
		for (let e = t; e < n; e++) {
			let t = this.order[e];
			if (Math.hypot(this.xs[t] - r, this.ys[t] - i) <= a && o(t)) return !0;
		}
		return !1;
	}
	walkDirections(e, t, n, r, i, a, o, s, c) {
		let l = this.nodeDistance2(e, r, i);
		if (this.mayHoldNearer(e, r, i, l, c)) {
			if (n - t > T) {
				let l = t + n >> 1, u = e * 2 + 1, d = e * 2 + 2;
				this.nodeDistance2(u, r, i) <= this.nodeDistance2(d, r, i) ? (this.walkDirections(u, t, l, r, i, a, o, s, c), this.walkDirections(d, l, n, r, i, a, o, s, c)) : (this.walkDirections(d, l, n, r, i, a, o, s, c), this.walkDirections(u, t, l, r, i, a, o, s, c));
			} else for (let e = t; e < n; e++) {
				let t = this.order[e], n = this.xs[t] - r, l = this.ys[t] - i, u = n * n + l * l, d = (n < 0 ? 4 : 0) + (l < 0 ? 2 : 0) + +!!ie(this.xs[t], this.ys[t], r, i, n < 0, l < 0);
				u === 0 || u > c[d] || u === c[d] && t > s[d] || Math.hypot(n, l) > a || o(t) || (s[d] = t, c[d] = u);
			}
		}
	}
	mayHoldNearer(e, t, n, r, i) {
		let { boxes: a, slants: o } = this, s = e * 4, c = a[s] - t, l = a[s + 1] - n, u = a[s + 2] - t, d = a[s + 3] - n, f = t + n, p = t - n, m = o[s], h = o[s + 1], g = o[s + 2], _ = o[s + 3];
		for (let e = 0; e < 2; e++) {
			if (e ? c >= 0 : u < 0) continue;
			let t = Math.max(e ? -u : c, 0), n = e ? -c : u;
			for (let a = 0; a < 2; a++) {
				if (a ? l >= 0 : d < 0) continue;
				let o = Math.max(a ? -d : l, 0), s = a ? -l : d, c = e * 4 + a * 2, u = e === a ? e ? _ > p : g < p : e ? h > f : m < f, v = e === a ? e ? g <= p : _ >= p : e ? m <= f : h >= f;
				if (u && t < s && i[c + 1] >= r || v && n >= o && i[c] >= r) return !0;
			}
		}
		return !1;
	}
	walkBeside(e, t, n, r, i, a) {
		let { boxes: o, xs: s, ys: c, order: l } = this, u = e * 4, d = this.spent;
		if (d[e]) return;
		let f = o[u], p = o[u + 1], m = o[u + 2], h = o[u + 3];
		if (ae(f, p, m, h, r.ax, r.ay) <= r.reach2 || ae(f, p, m, h, r.bx, r.by) <= r.reach2) return;
		let g = (f + m) / 2, _ = (p + h) / 2, v = r.length2 === 0 ? 0 : Math.max(0, Math.min(1, ((g - r.ax) * r.dx + (_ - r.ay) * r.dy) / r.length2));
		if (Math.hypot(g - r.ax - v * r.dx, _ - r.ay - v * r.dy) > r.reach + Math.hypot(m - f, h - p) / 2) return;
		let y = ((r.dy > 0 ? f : m) - r.ax) * r.dy - ((r.dx > 0 ? h : p) - r.ay) * r.dx, b = ((r.dy > 0 ? m : f) - r.ax) * r.dy - ((r.dx > 0 ? p : h) - r.ay) * r.dx;
		if (y > 0 && y * y > r.lineReach2 || b < 0 && b * b > r.lineReach2) return;
		let x = ((r.dx > 0 ? m : f) - r.ax) * r.dx + ((r.dy > 0 ? h : p) - r.ay) * r.dy, S = ((r.dx > 0 ? f : m) - r.ax) * r.dx + ((r.dy > 0 ? p : h) - r.ay) * r.dy;
		if (x <= 0 || S >= r.length2) return;
		if (n - t > T) {
			let o = t + n >> 1;
			this.walkBeside(e * 2 + 1, t, o, r, i, a), this.walkBeside(e * 2 + 2, o, n, r, i, a), d[e * 2 + 1] && d[e * 2 + 2] && (d[e] = 1);
			return;
		}
		let C = 0;
		for (let e = t; e < n; e++) {
			let t = l[e];
			if (i[t]) continue;
			C++;
			let n = s[t] - r.ax, o = c[t] - r.ay, u = n * r.dy - o * r.dx, d = n * r.dx + o * r.dy;
			if (u * u > r.lineReach2 || d <= 0 || d >= r.length2 || n * n + o * o <= r.reach2) continue;
			let f = s[t] - r.bx, p = c[t] - r.by;
			f * f + p * p > r.reach2 && a(t);
		}
		C === 0 && (d[e] = 1);
	}
};
function ie(e, t, n, r, i, a) {
	return i === a ? i ? e - t > n - r : e - t < n - r : i ? e + t > n + r : e + t < n + r;
}
function ae(e, t, n, r, i, a) {
	let o = Math.max(Math.abs(i - e), Math.abs(i - n)), s = Math.max(Math.abs(a - t), Math.abs(a - r));
	return o * o + s * s;
}
// src/core/map/vendor/atlas-lighting/app/lighting/sealKinds.ts
var E = {};
function oe(e) {
	let t = e[0]?.blocks;
	return {
		...t !== void 0 && e.every((e) => e.blocks === t) && { blocks: t },
		...e.every((e) => e.limited) && { limited: !0 }
	};
}
function se(e, t) {
	return {
		...e.blocks !== void 0 && e.blocks === t.blocks && { blocks: e.blocks },
		...e.limited && t.limited && { limited: !0 }
	};
}
// src/core/map/vendor/atlas-lighting/app/lighting/sealPlugs.ts
var D = 16, O = .125;
function ce(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) {
		let [e, r] = [Math.floor(t.x / O), Math.floor(t.y / O)];
		n.has(`${e}:${r}`) || n.set(`${e}:${r}`, {
			x: (e + .5) * O,
			y: (r + .5) * O
		});
	}
	let r = (t + O * Math.SQRT1_2) / Math.cos(Math.PI / D);
	return [...n].flatMap(([e, t]) => {
		let n = (e) => ({
			x: t.x + Math.cos(e * 2 * Math.PI / D) * r,
			y: t.y + Math.sin(e * 2 * Math.PI / D) * r
		});
		return Array.from({ length: D }, (t, r) => ({
			id: `seal:plug:${e}:${r}`,
			p1: n(r),
			p2: n(r + 1)
		}));
	});
}
function le(e, t) {
	let n = [{
		at: e,
		bridge: null
	}, ...t.map((e) => ({
		at: e.landing,
		bridge: e
	}))];
	n.sort((e, t) => e.at.x - t.at.x || e.at.y - t.at.y);
	let r = (e, t, n) => (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x) > 1e-9, i = (e) => {
		let t = [];
		for (let n of e) {
			for (; t.length >= 2 && !r(t[t.length - 2].at, t[t.length - 1].at, n.at);) t.pop();
			t.push(n);
		}
		return t;
	}, a = /* @__PURE__ */ new Set([...i(n), ...i([...n].reverse())]);
	return t.filter((e) => [...a].some((t) => t.bridge === e));
}
// src/core/map/vendor/atlas-lighting/app/lighting/sealWalls.ts
var k = .01, A = 8, ue = 12, de = 64;
function j(e, t) {
	let n = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		if (I(e)) for (let r of ["p1", "p2"]) {
			let i = e[r], a = n.get(L(i));
			a || n.set(L(i), a = {
				index: n.size,
				point: i,
				ends: []
			}), a.ends.push({
				wall: t,
				end: r,
				point: i,
				label: `${e.id}:${r}`
			});
		}
	});
	let r = [...n.values()], i = new re(Float64Array.from(r, (e) => e.point.x), Float64Array.from(r, (e) => e.point.y));
	return [
		...e,
		...pe(e, r, n, i, t),
		...ve(e, r, i, t)
	];
}
var M = /* @__PURE__ */ new WeakMap();
function fe(e, t) {
	let n = M.get(e);
	n || M.set(e, n = /* @__PURE__ */ new Map());
	let r = n.get(t);
	return r || (r = j(e, a(t)), n.set(t, r)), r;
}
function pe(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Map(), o = new Uint8Array(t.length), s = [], c = /* @__PURE__ */ new Int32Array(8), l = /* @__PURE__ */ new Float64Array(8);
	for (let u of t) {
		s.length = 0, r.within(u.point.x, u.point.y, i, (e) => (e !== u.index && s.push(e), s.length > A));
		let d = s.length > A;
		d && (o[u.index] = 1), d && r.nearestByDirection(u.point.x, u.point.y, i, (n) => ge(e, u, t[n]), c, l);
		let f = (e) => {
			let n = Math.min(u.index, e.index) * t.length + Math.max(u.index, e.index);
			if (a.has(n)) return;
			let r = _e(u, e);
			r && a.set(n, {
				a: u,
				b: e,
				pair: r
			});
		};
		for (let r of d ? [...c].sort(N) : s.sort(N)) {
			if (r < 0) continue;
			f(t[r]);
			let a = d ? he(e, t[r], n) : null;
			a && a !== u && Math.hypot(a.point.x - u.point.x, a.point.y - u.point.y) <= i && f(a);
		}
	}
	return [...a.values()].map(({ a: t, b: n, pair: r }) => R(`seal:${r.first}:${r.second}`, r.from, r.to, o[t.index] || o[n.index] ? E : se(P(e, t), P(e, n))));
}
function me(e) {
	return _(e) || !!e.direction || e.blocks !== void 0 || !!e.limited;
}
function he(e, t, n) {
	if (t.ends.length !== 1) return null;
	let { wall: r, end: i } = t.ends[0], a = e[r];
	if (!me(a)) return null;
	let o = n.get(L(a[i === "p1" ? "p2" : "p1"]));
	return o && o.ends.length === 1 ? o : null;
}
var N = (e, t) => e - t;
function P(e, t) {
	return t.kind ??= oe(t.ends.map((t) => e[t.wall]));
}
function ge(e, t, n) {
	return t.ends.length !== 1 || n.ends.length !== 1 || t.ends[0].wall !== n.ends[0].wall ? !1 : me(e[t.ends[0].wall]);
}
function _e(e, t) {
	let n = null;
	for (let r of e.first ??= F(e)) for (let e of t.first ??= F(t)) {
		if (r.wall === e.wall) continue;
		let [t, i] = r.label < e.label ? [r.label, e.label] : [e.label, r.label];
		if (n && (n.first < t || n.first === t && n.second <= i)) continue;
		let [a, o] = r.wall < e.wall ? [r.point, e.point] : [e.point, r.point];
		n = {
			first: t,
			second: i,
			from: a,
			to: o
		};
	}
	return n;
}
function F(e) {
	let t = e.ends[0];
	for (let n of e.ends) n.label < t.label && (t = n);
	let n = null;
	for (let r of e.ends) r.wall !== t.wall && (!n || r.label < n.label) && (n = r);
	return n ? [t, n] : [t];
}
function ve(e, t, n, r) {
	let i = [], a = new Uint8Array(t.length), o = new Uint8Array(t.length);
	e.forEach((s, c) => {
		let l = s.p2.x - s.p1.x, u = s.p2.y - s.p1.y, d = l * l + u * u;
		I(s) && n.beside(s.p1, s.p2, r, o, (n) => {
			let f = t[n], p = f.point, m = ((p.x - s.p1.x) * l + (p.y - s.p1.y) * u) / d, h = {
				x: s.p1.x + l * m,
				y: s.p1.y + u * m
			};
			if (Math.hypot(p.x - h.x, p.y - h.y) > r) return;
			let g = f.ends[0], _ = ye(p, h, e[g.wall][g.end === "p1" ? "p2" : "p1"], l, u), v = i[n] ??= [];
			v.push({
				wall: c,
				end: g,
				landing: {
					x: h.x + _.x * k,
					y: h.y + _.y * k
				},
				from: f
			}), !(++a[n] <= A) && (i[n] = v = le(p, v), (v.length > ue || a[n] > de) && (o[n] = 1));
		});
	});
	let s = [];
	return i.forEach((e, t) => {
		if (!e || o[t]) return;
		let n = a[t] > A;
		for (let t of e) s.push({
			...t,
			capped: n
		});
	}), [...s.sort((e, t) => e.wall - t.wall || e.end.wall - t.end.wall || e.end.end.localeCompare(t.end.end)).map(({ wall: t, end: n, landing: r, from: i, capped: a }) => R(`seal:${n.label}:${e[t].id}`, n.point, r, a ? E : se(P(e, i), e[t]))), ...ce(t.filter((e) => o[e.index]).map((e) => e.point), r + k).map(({ id: e, p1: t, p2: n }) => R(e, t, n))];
}
function ye(e, t, n, r, i) {
	let a = t.x - e.x, o = t.y - e.y, s = Math.hypot(a, o);
	if (s > 1e-9) return {
		x: a / s,
		y: o / s
	};
	let c = {
		x: -i / Math.hypot(r, i),
		y: r / Math.hypot(r, i)
	};
	return (n.x - t.x) * c.x + (n.y - t.y) * c.y > 0 ? {
		x: -c.x,
		y: -c.y
	} : c;
}
function I(e) {
	let t = e.p2.x - e.p1.x, n = e.p2.y - e.p1.y, r = t * t + n * n;
	return r > 0 && Number.isFinite(r);
}
function L(e) {
	return `${e.x},${e.y}`;
}
function R(e, t, n, r = E) {
	return {
		id: e,
		kind: "wall",
		type: "solid",
		p1: { ...t },
		p2: { ...n },
		...r.blocks && { blocks: r.blocks },
		...r.limited && { limited: !0 }
	};
}
// src/core/map/vendor/atlas-lighting/app/i18n/index.ts
var be = {
	"sceneLight.day": "Day",
	"sceneLight.dusk": "Dusk",
	"sceneLight.night": "Night",
	"sceneLight.dark": "Pitch dark",
	"light.schedule.always": "Always",
	"light.schedule.dusk": "From dusk",
	"light.schedule.night": "At night",
	"light.schedule.below": "Below {percent} % light"
}, z = (e, t = {}) => (be[e] ?? e).replace(/\{(\w+)\}/g, (e, n) => String(t[n] ?? "")), xe = [
	{
		value: "day",
		label: z("sceneLight.day"),
		ambient: 1
	},
	{
		value: "dusk",
		label: z("sceneLight.dusk"),
		ambient: .5
	},
	{
		value: "night",
		label: z("sceneLight.night"),
		ambient: .15
	},
	{
		value: "dark",
		label: z("sceneLight.dark"),
		ambient: 0
	}
];
function Se(e) {
	return xe.find((t) => t.value === e).ambient;
}
z("light.schedule.always"), z("light.schedule.dusk"), Se("dusk"), z("light.schedule.night"), Se("night");
// src/core/map/vendor/atlas-lighting/app/lighting/lightBeam.ts
function Ce(e, t = 0) {
	return e.emission.darkness || e.area ? void 0 : h(e.rotation, e.emission.angle, t);
}
// src/core/map/vendor/atlas-lighting/app/lighting/lightingUnits.ts
function B(e, t) {
	return e / t.unitDistance * t.cellSize;
}
// src/core/map/vendor/atlas-lighting/app/vision/tokenSightPolicy.ts
function V(e) {
	return !!e.vision?.enabled;
}
function H(e) {
	return !e.isHidden && V(e);
}
Object.freeze({
	givesSight: H,
	alwaysSeen: H
}), Object.freeze({
	givesSight: V,
	alwaysSeen: H
});
// src/core/map/vendor/atlas-lighting/app/gameSystems/senses/senseHelpers.ts
var U = {
	bright: "normal",
	dim: "as-bright",
	dark: "as-bright",
	magicalDark: "as-bright"
}, we = {
	bright: "normal",
	dim: "normal",
	dark: "none",
	magicalDark: "none"
};
function W(e, t = "colour") {
	return {
		lineOfSight: !0,
		sees: { ...e },
		look: t,
		reveals: "all",
		precise: !0,
		seesInvisible: !1,
		worksWhileBlinded: !1
	};
}
function Te(e = !1) {
	return {
		lineOfSight: !1,
		sees: { ...U },
		look: "colour",
		reveals: "creatures",
		precise: e,
		seesInvisible: !0,
		worksWhileBlinded: !0
	};
}
function Ee(e) {
	return {
		grants: e,
		lineOfSight: !0,
		sees: {
			bright: "none",
			dim: "none",
			dark: "none",
			magicalDark: "none"
		},
		look: "colour",
		reveals: "creatures",
		precise: !1,
		seesInvisible: !1,
		worksWhileBlinded: !1,
		range: "unlimited"
	};
}
// src/core/map/vendor/atlas-lighting/app/gameSystems/senses/generic.ts
var De = {
	id: "sight",
	name: "Sight",
	description: "Sees what is lit, as far as its sight range.",
	...W(we),
	range: "optional"
};
({ ...W({
	bright: "normal",
	dim: "normal",
	dark: "as-dim",
	magicalDark: "none"
}, "monochrome") }), { ...W({
	bright: "normal",
	dim: "as-bright",
	dark: "none",
	magicalDark: "none"
}) }, { ...W(U) }, { ...Te() }, { ...W(U) }, { ...Ee("see-invisible") };
// src/core/map/vendor/atlas-lighting/app/lighting/sceneLightingOptions.ts
var G = .25, Oe = .75, ke = "#ffffff", Ae = "#ffffff", je = "#000000", Me = [
	"system",
	"grey",
	"colour"
];
function Ne(e) {
	return e.exploredMemory !== !1;
}
function Pe(e) {
	return Me.some((t) => t === e);
}
function Fe(e) {
	return Pe(e.darkSightLook) ? e.darkSightLook : "system";
}
function Ie(e) {
	return x(e.darkSightTint) ? e.darkSightTint : null;
}
function Le(e) {
	return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : G;
}
function K(e) {
	return e.litThreshold === void 0 ? G : Le(e.litThreshold);
}
function q(e) {
	let t = e.brightThreshold, n = t === void 0 || !Number.isFinite(t) ? Oe : t;
	return Math.min(1, Math.max(K(e), n));
}
var J = /* @__PURE__ */ new WeakMap();
function Y(e) {
	if (!e.some((e) => e.direction)) return e;
	let t = J.get(e);
	return t || (t = e.map((e) => {
		if (!e.direction) return e;
		let { direction: t, ...n } = e;
		return n;
	}), J.set(e, t)), t;
}
function Re(e, t, { spacing: n, clearance: r }) {
	let i = e.map((t, n) => {
		let r = e[(n + 1) % e.length];
		return Math.hypot(r.x - t.x, r.y - t.y);
	}), a = i.reduce((e, t) => e + t, 0);
	if (a <= 0) return [];
	let o = Math.max(1, Math.ceil(e.length / 64)), s = e.filter((e, t) => t % o === 0), l = Math.min(128 - s.length, Math.ceil(a / Math.max(n, .001))), u = a / l, d = ze(e, t, r), f = [], p = (e) => {
		d.every((t) => c(e.x, e.y, t) >= r) && f.push(e);
	};
	s.forEach(p);
	let m = 0, h = 0;
	for (let t = 0; t < l; t++) {
		let n = (t + .5) * u;
		for (; m < e.length - 1 && n > h + i[m];) h += i[m++];
		let r = e[m], a = e[(m + 1) % e.length], o = Math.min(1, (n - h) / (i[m] || 1));
		p({
			x: r.x + (a.x - r.x) * o,
			y: r.y + (a.y - r.y) * o
		});
	}
	return f;
}
function ze(e, t, n) {
	let r = Infinity, a = Infinity, o = -Infinity, c = -Infinity;
	for (let { x: t, y: n } of e) r = Math.min(r, t), a = Math.min(a, n), o = Math.max(o, t), c = Math.max(c, n);
	r -= n, a -= n, o += n, c += n;
	let u = i(t, "light");
	return [...l(u), ...u.limited.map(s)].filter(([e, t, n, i]) => Math.max(e, n) >= r && Math.min(e, n) <= o && Math.max(t, i) >= a && Math.min(t, i) <= c);
}
function Be(e, t, n, r) {
	let i = Y(n);
	return Re(e, i, r).map((e) => ({
		origin: e,
		polygon: o(e, t, i, void 0, "light")
	}));
}
var Ve = 5e-4, He = 1, Ue = 512;
function We(e, t) {
	let n = [];
	for (let r = 0; r < e.length; r++) {
		let i = e[r], a = e[(r + 1) % e.length], o = i.x - t.x, s = i.y - t.y, c = a.x - t.x, l = a.y - t.y, u = Math.hypot(o, s), d = Math.hypot(c, l);
		Math.abs(u - d) < He || (u < 1e-6 || d < 1e-6 || o * c + s * l > 0 && Math.abs(o * l - s * c) <= Ve * u * d) && n.push([i, a]);
	}
	return n;
}
function Ge(e, t) {
	let n = [];
	for (let [r, i] of e) {
		let e = Math.max(1, Math.round(Math.hypot(i.x - r.x, i.y - r.y) / t));
		for (let t = 0; t < e; t++) {
			let a = (t + .5) / e;
			n.push({
				x: r.x + (i.x - r.x) * a,
				y: r.y + (i.y - r.y) * a
			});
		}
	}
	return n;
}
function Ke(e) {
	return e.reduce((e, [t, n]) => e + Math.hypot(n.x - t.x, n.y - t.y), 0);
}
function qe(e, t) {
	let { origin: r, polygon: i, parts: a } = e;
	if (!a) {
		let e = We(i, r);
		return Ge(e, Math.max(t, Ke(e) / 32)).map((e) => ({
			point: e,
			travelled: Math.hypot(e.x - r.x, e.y - r.y)
		}));
	}
	let o = a.map((e) => We(e.polygon, e.origin)), s = Math.max(t, o.reduce((e, t) => e + Ke(t), 0) / Ue), c = [];
	return o.forEach((t, r) => {
		let o = a[r].origin;
		for (let l of Ge(t, s)) n(l, i) || Je(l, a, r, e.dim) || c.push({
			point: l,
			travelled: Math.hypot(l.x - o.x, l.y - o.y)
		});
	}), c;
}
function Je(e, t, r, i) {
	for (let a = 1; a < t.length; a++) {
		let o = t[(r + (a % 2 == 1 ? (a + 1) / 2 : t.length - a / 2)) % t.length];
		if (Math.hypot(e.x - o.origin.x, e.y - o.origin.y) <= i && n(e, o.polygon)) return !0;
	}
	return !1;
}
function Ye({ bright: e, dim: t }, n) {
	let r = n / Math.max(e, 1);
	return (d.dim + (d.bright - d.dim) / (1 + r ** 4)) / d.bright * u(e, t, n);
}
function Xe({ bright: e, dim: t }, n, r) {
	return Math.min(p.share * t * Ye({
		bright: e,
		dim: t
	}, n), r.reach, t - n);
}
function Ze(e, t, n) {
	let r = Y(t), i = qe(e, n.spacing);
	if (i.length === 0) return [];
	let a = ze(i.map((e) => e.point), r, n.clearance);
	return Qe(i.filter(({ point: t, travelled: r }) => Xe(e, r, n) >= n.spacing && a.every((e) => c(t.x, t.y, e) >= n.clearance)), 32).map(({ point: t, travelled: i }) => {
		let a = Xe(e, i, n);
		return {
			origin: t,
			reach: a,
			strength: Ye(e, i),
			polygon: o(t, a, r, void 0, "light")
		};
	});
}
function Qe(e, t) {
	return e.length <= t ? e : Array.from({ length: t }, (n, r) => e[Math.floor((r + .5) * e.length / t)]);
}
// src/core/map/vendor/atlas-lighting/app/vision/lightLevels.ts
function $e(e) {
	return e.ambient < K(e) ? "dark" : e.ambient >= q(e) ? "bright" : "dim";
}
function et(e, t) {
	return e >= t * .999999;
}
function tt(e, t) {
	let r = -Infinity;
	for (let i of t) !i.darkness || (i.priority ?? 0) <= r || !et(Math.hypot(e.x - i.origin.x, e.y - i.origin.y), i.dim) && n(e, i.polygon) && (r = i.priority ?? 0);
	return r;
}
new Map([].flatMap((e) => e.rules.conditions).flatMap((e) => e.effect && e.effect !== "none" ? [[e.id, e.effect]] : []));
// src/core/map/vendor/atlas-lighting/app/gameSystems/senseRules.ts
function nt(e) {
	return e.reveals === "all" && e.lineOfSight;
}
function rt(e, t) {
	switch (t === "magical-dark" ? e.sees.magicalDark : e.sees[t]) {
		case "none": return null;
		case "as-bright": return "bright";
		case "as-dim": return "dim";
		case "normal": return t === "dim" ? "dim" : "bright";
	}
}
// src/core/map/vendor/atlas-lighting/app/pixi/token-renderer/tokenSizing.ts
var it = 70, at = 4;
function ot(e) {
	return Math.max(1, Math.round(e * at / it));
}
function st(e) {
	return 2 * e - 1;
}
z("token.size.medium"), z("token.size.large"), z("token.size.huge"), z("token.size.gargantuan");
function ct(e, t) {
	return (e - 2 * ot(e)) * st(t);
}
ct(it, 1);
// src/core/map/vendor/atlas-lighting/app/vision/sight.ts
var lt = {
	all: !0,
	regions: []
};
function ut(e, t, n, r = 0, i = {}) {
	return {
		origin: e,
		bright: r,
		dim: t,
		polygon: o(e, t, n, i.cone, "light"),
		...X(i)
	};
}
function dt(e, t, n, r, i, a = 0, o = {}) {
	return {
		origin: e,
		bright: a,
		dim: n,
		polygon: t,
		parts: Be(t, n, r, i),
		...X(o)
	};
}
function X({ darkness: e, priority: t, cone: n }) {
	return {
		...e && { darkness: e },
		...t !== void 0 && t !== 0 && { priority: t },
		...n && { cone: n }
	};
}
// src/core/map/vendor/atlas-lighting/app/vision/lightSources.ts
function ft(e, n) {
	let { emission: r } = e, i = Ce(e, n.cellSize / 2), a = r.darkness ? 0 : B(Math.max(0, r.bright), n), o = Math.max(a, B(Math.max(0, r.dim), n));
	return {
		key: e.key,
		x: e.x,
		y: e.y,
		bright: a,
		dim: o,
		flame: Math.max(B(r.sourceRadius ?? 1, n), o * g),
		color: pt(r.color),
		intensity: r.intensity,
		animation: r.darkness ? "none" : r.animation,
		...X({
			...r.darkness && { darkness: !0 },
			...r.priority !== void 0 && { priority: r.priority },
			...i && { cone: i }
		}),
		...i && { edge: t(o) },
		...e.area && !r.darkness && { surface: e.area }
	};
}
function pt(e) {
	let t = Number.parseInt(e.slice(1), 16), n = (e) => w(1 + (Math.fround(e / 255) - 1) * y);
	return [
		n(t >> 16 & 255),
		n(t >> 8 & 255),
		n(t & 255)
	];
}
// src/core/map/scene-lighting.ts
var mt = (e) => !!e && typeof e == "object" && !Array.isArray(e), Z = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t, ht = [
	238,
	238,
	238
], gt = [
	36,
	36,
	72
], _t = (e) => `#${e.map((e) => Math.max(0, Math.min(255, Math.round(e))).toString(16).padStart(2, "0")).join("")}`, vt = (e) => {
	let t = typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "#ffffff";
	return [
		1,
		3,
		5
	].map((e) => parseInt(t.slice(e, e + 2), 16));
}, Q = (e, t, n) => e.map((e, r) => e + (t[r] - e) * n), yt = (e) => 255 * (e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055), bt = .35;
function $(e, t, n) {
	let r = !!t && e >= t.min && e <= t.max, i = r ? t.bright ? 1 : Math.max(1 - e, bt) : 1 - e;
	if (i <= 0) return {
		ambient: 0,
		ambientColor: "#000000"
	};
	if (n) return {
		ambient: i,
		ambientColor: n
	};
	let a = Q(ht, gt, e);
	r && (a = Q(a, [
		255,
		255,
		255
	], t.bright ? 1 : .25));
	let o = a.map((e) => w(e / 255)), s = Math.max(...o);
	return {
		ambient: i,
		ambientColor: _t(o.map((e) => yt(e / s)))
	};
}
function xt(t, n) {
	let r = t.doc, i = Z(r.light, 20), a = Z(r.sight, 20), o = Z(r.dir, 0), s = Z(r.door, 0), c = i && a ? void 0 : i ? "light" : a ? "sight" : "movement", l = mt(r.threshold) ? Z(r.threshold.light, 0) : 0, u = e(r);
	return {
		...u ? { band: u } : {},
		id: t.id,
		kind: "wall",
		type: s === 1 ? "door" : s === 2 ? "secret-door" : "solid",
		p1: {
			x: t.c[0],
			y: t.c[1]
		},
		p2: {
			x: t.c[2],
			y: t.c[3]
		},
		...o === 1 ? { direction: "right" } : o === 2 ? { direction: "left" } : {},
		...s ? { closed: r.ds !== 1 } : {},
		...c ? { blocks: c } : {},
		...(i === 30 || i === 40) && l > 0 ? { seeThrough: {
			near: i === 30,
			distance: n(l)
		} } : {}
	};
}
function St(e, t) {
	if (!e.some((e) => e.band)) return fe(e, t);
	let n = [
		-Infinity,
		...[...new Set(e.flatMap((e) => e.band ?? []).filter(Number.isFinite))].sort((e, t) => e - t),
		Infinity
	], r = /* @__PURE__ */ new Map();
	for (let i = 0; i + 1 < n.length; i++) {
		let o = n[i], s = n[i + 1], c = e.filter((e) => !e.band || o >= e.band[0] && o < e.band[1]);
		for (let e of j(c, a(t)).slice(c.length)) {
			let t = `${e.id}|${e.p1.x},${e.p1.y},${e.p2.x},${e.p2.y}|${e.blocks ?? ""}|${+!!e.limited}`, n = r.get(t);
			n ? n.spans.push([o, s]) : r.set(t, {
				wall: e,
				spans: [[o, s]]
			});
		}
	}
	let i = [...r.values()].flatMap(({ wall: e, spans: t }) => t.length === n.length - 1 ? [e] : t.map(([t, n]) => ({
		...e,
		id: `${e.id}@${t}`,
		band: [t, n]
	})));
	return [...e, ...i];
}
function Ct(e, t) {
	let n = mt(e.doc.config) ? e.doc.config : {}, r = Z(n.angle, 360), i = 2 * Z(n.luminosity, .5) - 1, a = Z(e.doc.elevation, 0), o = ft({
		key: `light:${e.id}`,
		x: e.x,
		y: e.y,
		rotation: v(Z(e.doc.rotation, 0)),
		emission: {
			bright: Z(n.bright, 0),
			dim: Z(n.dim, 0),
			color: _t(Q([
				255,
				255,
				255
			], vt(n.color), Math.max(0, Math.min(1, Z(n.alpha, .5) * 2)))),
			intensity: Math.max(0, i < 0 ? 1 + i : 1 + i / 2),
			animation: m(e.doc),
			...r > 0 && r < 360 ? { angle: r } : {},
			...n.negative === !0 ? { darkness: !0 } : {},
			...typeof n.priority == "number" ? { priority: n.priority } : {}
		}
	}, {
		unitDistance: t.unit,
		cellSize: t.cell
	}), s = a ? {
		...o,
		z: a
	} : o;
	return e.doc.walls === !1 ? {
		...s,
		noWalls: !0,
		area: Array.from({ length: 64 }, (t, n) => ({
			x: e.x + o.dim * Math.cos(n / 64 * 2 * Math.PI),
			y: e.y + o.dim * Math.sin(n / 64 * 2 * Math.PI)
		}))
	} : s;
}
function wt(e) {
	let t = e.length - 1, n = t > 0 && e[0][0] === e[t][0] && e[0][1] === e[t][1] ? e.slice(0, t) : e;
	return (n.length <= 64 ? n : Array.from({ length: 64 }, (e, t) => n[Math.floor(t * n.length / 64)])).map(([e, t]) => ({
		x: e,
		y: t
	}));
}
function Tt(e, t) {
	return S[e].picture !== "polygons" && !!t?.some((e) => !e.darkness && e.intensity > 0 && Math.max(e.bright, e.dim) > 0 && Math.max(...e.color) > Math.min(...e.color));
}
function Et(e) {
	let t = {
		width: e.width,
		height: e.height
	}, n = (t) => t * e.cell / e.unit, i = $(e.darkness, e.global, e.ambientColor), a = [], o = [], s = e.darkness;
	for (let t of e.zones) {
		let n = t.modifier, r = t.mode === 1 ? s * (1 - n) : t.mode === 2 ? 1 - (1 - s) * (1 - n) : n, c = $(Math.max(0, Math.min(1, r)), e.global, e.ambientColor);
		for (let [n, ...r] of t.polygons) for (let [t, s] of [[n, c], ...r.map((e) => [e, i])]) !t || t.length < 3 || (t.length > 65 && o.push(`局部明暗的一块有 ${t.length} 个角，抽稀到 64`), a.push({
			polygon: wt(t),
			...s,
			soft: e.cell / 2
		}));
	}
	return a.length > 64 && o.push(`局部明暗有 ${a.length} 块，只画前 64 块`), {
		bounds: t,
		albedo: null,
		walls: St(e.walls.map((e) => xt(e, n)), r(t)),
		lights: e.lights.map((t) => Ct(t, e)),
		sight: lt,
		sightRadius: e.cell / 2,
		cellSize: e.cell,
		...i,
		...a.length ? { zones: a.slice(0, 64) } : {},
		notes: o
	};
}
export { w as C, te as D, ee as E, ne as S, S as T, Fe as _, dt as a, De as b, rt as c, tt as d, Ze as f, q as g, je as h, lt as i, nt as l, Ae as m, Tt as n, X as o, ke as p, Et as r, ut as s, $ as t, $e as u, Ie as v, C as w, xe as x, Ne as y };
