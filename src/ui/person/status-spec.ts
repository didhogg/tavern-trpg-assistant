// 状态 / 疾病的分类名（驾驶员 12-08：状态分类按【库】里的类别取）。库里的类别有三个：condition / disease / status，
// 作者界面里两个类别都叫「状态」分不出来，所以这里按类别编号登记一个中文叫法；库里以后多出别的类别，没登记的原样显示类别编号。
export const STATUS_CATEGORY_WORD: Record<string, string> = { condition: '状况', disease: '疾病', status: '状态' }
export const categoryLabel = (prop: string): string => STATUS_CATEGORY_WORD[prop] ?? prop
