// 素材界面共用的小格式化函数。
export const kb = (n: number): string => (n < 1024 ? '不到 1 KB' : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`)
