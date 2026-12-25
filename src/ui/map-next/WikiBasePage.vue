<script setup lang="ts">
// 地图来源的词条根地址（方案 B）：用户粘贴任意百科页面地址，自动截出 /wiki/ 前缀，让整张图相对百科词条全部变成可点外链。
import { computed, ref } from 'vue'
import { normalizeWikiBase } from '../../core/map/rich-text'

const props = defineProps<{ name: string; saved: string | null; detected: string | null; onAnswer: (value: string | null) => void }>()
const raw = ref(props.saved ?? props.detected ?? '')
const parsed = computed(() => (raw.value.trim() ? normalizeWikiBase(raw.value) : null))
const bad = computed(() => (raw.value.trim() && !parsed.value ? '请粘贴以 http:// 或 https:// 开头的百科页面网址' : ''))
const canSubmit = computed(() => !bad.value)
function done(): void { if (canSubmit.value) props.onAnswer(parsed.value ?? '') }
</script>

<template>
  <form class="nt-new" data-testid="wikibase-page" @submit.prevent="done">
    <p class="mn-prev__lead">给「{{ name }}」里的相对百科词条补上网站前缀，贴该百科任意一页的网址即可，留空则只显示文字。</p>
    <label class="nt-new__row">
      <span>词条网址</span>
      <input v-model="raw" type="text" maxlength="500" placeholder="例如 https://forgottenrealms.fandom.com/wiki/…" aria-label="词条来源网址" data-autofocus data-testid="wikibase-input" />
    </label>
    <p v-if="parsed" class="mn-prev__lead" data-testid="wikibase-preview">将用作前缀：{{ parsed }}</p>
    <p v-else-if="detected && !raw.trim()" class="mn-prev__lead">清空后仍会使用原件自动识别到的前缀：{{ detected }}</p>
    <p v-if="bad" class="nt-dlg__fail" role="alert" data-testid="wikibase-bad">{{ bad }}</p>
    <div class="nt-new__acts">
      <button v-if="saved" class="trpg-btn" type="button" data-testid="wikibase-clear" @click="props.onAnswer('')">清除设置</button>
      <button class="trpg-btn" type="button" @click="props.onAnswer(null)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canSubmit" data-testid="wikibase-ok">确定</button>
    </div>
  </form>
</template>
