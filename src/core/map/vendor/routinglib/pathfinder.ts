// 来源：routinglib（MIT，Copyright (c) 2021 Manuel Vögele，见同目录 LICENSE）js/pathfinder.js 的 GriddedPathfinder 与 postProcessResult。
// 改动：Foundry 全局对象换成调用方给的 RouteSpace；链表优先队列换成二叉堆；不搬 Rust（无网格）、cache.js、terrainRuler；
//   拉直时按“从起点往终点”的方向查墙（单向墙两边不同），并且只在不更费步数时去掉中间点。

export interface RouteSpace<N> {
  id(node: N): string
  /** 走得到的邻居（墙已经查过）。skip = 这个编号不用查了。 */
  neighbors(node: N, skip: (id: string) => boolean): N[]
  /** 走这一步花多少。 */
  cost(from: N, to: N): number
  /** 到终点还差多少（直线估）。 */
  estimate(node: N): number
  isTarget(node: N): boolean
  /** 能不能直接从 from 走到 to 来代替经过 middle，并且不更费。 */
  shortcut(from: N, middle: N, to: N): boolean
}
export interface PathNode<N> { node: N; cost: number; estimated: number; previous: PathNode<N> | null }

/** 按 estimated 从小到大；同分先进先出。 */
class Heap<N> {
  private items: Array<{ value: PathNode<N>; order: number }> = []
  private pushed = 0
  private less(a: number, b: number): boolean {
    const x = this.items[a]!, y = this.items[b]!
    return x.value.estimated < y.value.estimated || (x.value.estimated === y.value.estimated && x.order < y.order)
  }
  private swap(a: number, b: number): void { const t = this.items[a]!; this.items[a] = this.items[b]!; this.items[b] = t }
  push(value: PathNode<N>): void {
    this.items.push({ value, order: this.pushed++ })
    for (let i = this.items.length - 1; i > 0;) {
      const parent = (i - 1) >> 1
      if (!this.less(i, parent)) break
      this.swap(i, parent)
      i = parent
    }
  }
  pop(): PathNode<N> | undefined {
    const first = this.items[0], last = this.items.pop()
    if (first && last && this.items.length) {
      this.items[0] = last
      for (let i = 0; ;) {
        const left = i * 2 + 1, right = left + 1
        let best = i
        if (left < this.items.length && this.less(left, best)) best = left
        if (right < this.items.length && this.less(right, best)) best = right
        if (best === i) break
        this.swap(i, best)
        i = best
      }
    }
    return first?.value
  }
}

export class GriddedPathfinder<N> {
  private nextNodes = new Heap<N>()
  private previousNodes = new Set<string>()
  /** 每个点目前最省的走法，更费的不再排队（原文靠集合去重）。 */
  private best = new Map<string, number>()
  /** 展开过几个点。 */
  expanded = 0
  private space: RouteSpace<N>

  constructor(space: RouteSpace<N>, start: N) {
    this.space = space
    this.nextNodes.push({ node: start, cost: 0, estimated: space.estimate(start), previous: null })
  }

  /** undefined = 还没找完；null = 走不到；否则是终点那一节。 */
  step(): PathNode<N> | null | undefined {
    let currentNode = this.nextNodes.pop()
    while (currentNode && this.previousNodes.has(this.space.id(currentNode.node))) currentNode = this.nextNodes.pop()
    if (!currentNode) return null
    if (this.space.isTarget(currentNode.node)) return currentNode
    this.previousNodes.add(this.space.id(currentNode.node))
    this.expanded++
    for (const neighbor of this.space.neighbors(currentNode.node, (id) => this.previousNodes.has(id))) {
      const cost = currentNode.cost + this.space.cost(currentNode.node, neighbor), id = this.space.id(neighbor)
      if ((this.best.get(id) ?? Infinity) <= cost) continue
      this.best.set(id, cost)
      this.nextNodes.push({ node: neighbor, cost, estimated: cost + this.space.estimate(neighbor), previous: currentNode })
    }
    return undefined
  }

  postProcessResult(firstNode: PathNode<N>): N[] {
    const path: N[] = []
    let currentNode: PathNode<N> | null = firstNode
    while (currentNode) {
      if (path.length >= 2 && this.space.shortcut(currentNode.node, path[path.length - 1]!, path[path.length - 2]!)) path.pop()
      path.push(currentNode.node)
      currentNode = currentNode.previous
    }
    return path.reverse()
  }
}
