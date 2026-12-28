<script setup lang="ts">
// 重复导入的那一页（指令《重复导入重做》§2）：五个入口共用，在当前弹窗里换成它，整批只问一次。写什么由 content/again.ts againView 给。
import { ref } from 'vue'
import type { Again, AgainView } from '../../core/map/content/again'

defineProps<{ view: AgainView; /** 这次导的是什么（书名、文件名）；一张图时不用。 */ title?: string; busy?: boolean }>()
const emit = defineEmits<{ go: [again: Again]; back: [] }>()
const choice = ref<Again>('copy')
</script>

<template>
  <div class="mn-again" data-testid="import-again-page">
    <div class="mn-again__body">
      <template v-if="view.same.length">
        <p class="mn-again__lead">{{ view.total === 1 ? '战役里已经有同一张图' : `战役里已经有${title ? `《${title}》里的图` : '同一批里的图'}（${view.total} 张里有 ${view.same.length} 张）` }}</p>
        <ul class="mn-again__list"><li v-for="(x, i) in view.same" :key="i">{{ x.name }}<span>{{ x.atlas }}</span></li></ul>
      </template>
      <template v-if="view.named.length">
        <p class="mn-again__lead">战役里有同名地图，不是同一份文件</p>
        <ul class="mn-again__list"><li v-for="(x, i) in view.named" :key="i">{{ x.name }}<span>{{ x.atlas }}</span></li></ul>
      </template>

      <label class="mn-again__opt" :class="{ 'is-on': choice === 'copy' }" data-testid="import-again-copy">
        <input v-model="choice" type="radio" value="copy" />
        <span><b>另存一份（默认）</b>
          <span v-if="'beside' in view.copy">放在原来那张旁边，名字加编号</span>
          <span v-else-if="'to' in view.copy">{{ view.total }} 张放进「{{ view.copy.to }}」</span>
          <span v-else>{{ view.total }} 张全部放进新地图集「{{ view.copy.fresh }}」</span>
          <span>原来的不动</span></span>
      </label>
      <label class="mn-again__opt" :class="{ 'is-on': choice === 'overwrite' }" data-testid="import-again-overwrite">
        <input v-model="choice" type="radio" value="overwrite" />
        <span><b>覆盖原来的</b>
          <span v-if="!view.missing">{{ view.total }} 张原地换新</span>
          <span v-else-if="view.home">{{ view.total }} 张全部归到原来的地图集「{{ view.home }}」：{{ view.total - view.missing }} 张原地换新，{{ view.missing }} 张补进去</span>
          <span v-else>认到的 {{ view.total - view.missing }} 张在未归类里原地换新，其余 {{ view.missing }} 张放进新地图集「{{ view.fresh }}」</span>
          <span>改过的墙和灯、物件、手画图层会被换掉；直接挂在地图上的笔记和资料表保留</span>
          <span>队员棋子留在原位；其他棋子换成新图的</span>
          <span>自己挂在旧图钉上的笔记会留在笔记库，要重新挂</span></span>
      </label>
    </div>
    <div class="mn-again__foot">
      <button class="trpg-btn" type="button" data-testid="import-again-back" :disabled="busy" @click="emit('back')">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="import-again-go" :disabled="busy" @click="emit('go', choice)">导入</button>
    </div>
  </div>
</template>
