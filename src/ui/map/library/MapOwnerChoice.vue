<script setup lang="ts">
// 导入 / 新建时「存到哪里」（设计稿 §8.2.4）：只在本战役空间出现；整包导入一起归一个地方。地图库空间不问（直接存成底本）。
const owner = defineModel<'library' | 'branch'>({ required: true })
</script>

<template>
  <div class="map-form__row" role="radiogroup" aria-label="存到哪里" data-testid="map-owner">
    <span class="map-form__label">存到哪里</span>
    <label class="map-radio"><input v-model="owner" type="radio" value="library" data-testid="map-owner-library"> 收进全局地图库作为底本，并加载到当前战役（推荐）</label>
    <div class="map-owner__sub">以后别的战役也能直接用，存档更轻。</div>
    <label class="map-radio"><input v-model="owner" type="radio" value="branch" data-testid="map-owner-branch"> 只放在当前战役分支（不进地图库）</label>
    <div class="map-owner__sub">标成「仅本分支」；以后随时可以「存回地图库」。</div>
  </div>
</template>
