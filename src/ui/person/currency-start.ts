// 钱币管理弹窗（第 3 批）的可选起点：从容器行 [存入] / [取出] 进来时直接落在转账页、带上两边钱包。
import type { Purse } from '../../rules/kernel/frame/coins'

export interface CurrencyStart {
  tab?: 'cash' | 'transfer' | 'convert'
  from?: Purse
  to?: Purse[]
}
