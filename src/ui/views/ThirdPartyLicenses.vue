<script setup lang="ts">
// 设置 › 关于 › 第三方资源与许可：直接用仓库根的 THIRD_PARTY_NOTICES.md 生成（一份来源，不手抄第二份）；
//   Game-icons 的全部作者名单读自官方 license.txt 生成的目录（打开时才加载），「请署名」的要求在这里集中满足。
import { onMounted, ref } from 'vue'
import notices from '../../../THIRD_PARTY_NOTICES.md?raw'
import { loadGameIcons, type GameIconAuthor } from '../../core/assets/builtin/game-icons'

interface Row { name: string; use: string; license: string }
interface Section { title: string; rows: Row[] }
const parsed: Section[] = []
let cur: Section = { title: '', rows: [] }
for (const line of notices.split('\n')) {
  if (line.startsWith('## ')) { cur = { title: line.slice(3).replace(/（.*$/, '').trim(), rows: [] }; parsed.push(cur) }
  else if (line.startsWith('|') && !/^\|[\s|-]+\|?$/.test(line) && !line.startsWith('| 组件')) {
    const c = line.split('|').slice(1, -1).map((x) => x.trim())
    if (c.length >= 3) { if (!parsed.includes(cur)) parsed.push(cur); cur.rows.push({ name: c[0]!, use: c[1]!, license: c.slice(2).join(' | ') }) }
  }
}
const sections = parsed.filter((s) => s.rows.length).map((s) => ({ ...s, title: s.title || '随插件使用的第三方资源' }))
const authors = ref<GameIconAuthor[]>([])
const failed = ref('')
onMounted(async () => { try { authors.value = (await loadGameIcons()).authors } catch (e) { failed.value = e instanceof Error ? e.message : String(e) } })
</script>

<template>
  <div class="trpg-about page-stack" data-testid="third-party">
    <p class="page-intro">本插件代码以 AGPL-3.0 发布。下面是随插件使用的第三方资源、它们的作者与许可；内置图标不在素材网格里反复署名，统一在这里写明。</p>
    <section v-for="s in sections" :key="s.title">
      <h3 class="trpg-group">{{ s.title }}</h3>
      <ul class="tpl-list">
        <li v-for="r in s.rows" :key="r.name" class="tpl-row"><b>{{ r.name }}</b><span>{{ r.use }}</span><em>{{ r.license }}</em></li>
      </ul>
    </section>
    <section data-testid="third-party-gameicons">
      <h3 class="trpg-group">Game-icons 作者（Icons made by 下列作者，来自 game-icons.net）</h3>
      <p class="page-intro">按官方要求署名：CC BY 3.0（标明 CC0 的除外）。来源 <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a>。本插件的修改：去掉原图黑色底方块，颜色改为跟随界面配色。每个图标的作者见素材详情的「关于」。</p>
      <p v-if="failed" class="page-intro">作者名单没读出来：{{ failed }}</p>
      <ul v-else class="tpl-list tpl-list--authors">
        <li v-for="a in authors" :key="a.name" class="tpl-row"><b>{{ a.name }}</b><span><a v-if="a.url" :href="a.url" target="_blank" rel="noopener">{{ a.url }}</a></span><em>{{ a.license }}</em></li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.tpl-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.tpl-row { display: grid; grid-template-columns: minmax(120px, 0.9fr) minmax(0, 2fr) minmax(90px, 0.8fr); gap: 10px; align-items: baseline; padding: 6px 0; border-bottom: 1px solid var(--trpg-border, rgba(128, 128, 128, 0.25)); font-size: 0.85rem; overflow-wrap: anywhere; }
.tpl-row em { font-style: normal; opacity: 0.8; }
@media (max-width: 560px) { .tpl-row { grid-template-columns: 1fr; gap: 2px; } }
</style>
