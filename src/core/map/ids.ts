// 地图 / 楼层编号（P8-1）：官方文档编号格式（16 位字母数字，DocumentIdField），在插件主线程用真随机生成。
// 不在结算小窗里生成：小窗的随机源按种子固定（frame/random.ts，同输入同编号），每次开机序列一样，会和以前存的地图撞号。
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

export function docId(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  // 62 个字符：拒绝采样去掉取模偏差
  let out = ''
  for (let i = 0; out.length < 16; i++) {
    if (i >= bytes.length) { crypto.getRandomValues(bytes); i = 0 }
    if (bytes[i] < 248) out += ALPHABET[bytes[i] % 62]
  }
  return out
}
