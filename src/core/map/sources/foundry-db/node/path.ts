export default { join: (...a: string[]) => a.join('/'), dirname: (p: string) => p.slice(0, Math.max(0, p.lastIndexOf('/'))), basename: (p: string) => p.slice(p.lastIndexOf('/') + 1) }
