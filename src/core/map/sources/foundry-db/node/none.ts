// 只有写库才用得到的 Node 模块（os、module、worker_threads）：只读时走不到，走到就报错。
const no = (): never => { throw new Error('只读，用不了') }
export const createRequire = no
export class Worker { constructor() { no() } }
export const parentPort = null
export default { hostname: no, tmpdir: no }
