// src/core/map/mercator.ts
function e(e) {
	return {
		minX: e.worldBounds?.minX ?? 0,
		minY: e.worldBounds?.minY ?? 0,
		scale: 256 * 2 ** e.maxZoom
	};
}
var t = (e, t, n) => ({
	x: (t - e.minX) * e.scale,
	y: (n - e.minY) * e.scale
}), n = (e, t, n) => ({
	wx: e.minX + t / e.scale,
	wy: e.minY + n / e.scale
}), r = (e, t) => [e * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * t))) * 180 / Math.PI], i = (e, t) => {
	let n = t * Math.PI / 180;
	return {
		wx: (e + 180) / 360,
		wy: (1 - Math.log(Math.tan(n) + 1 / Math.cos(n)) / Math.PI) / 2
	};
};
export { t as a, r as i, e as n, n as r, i as t };
