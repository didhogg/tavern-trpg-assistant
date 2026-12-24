<script setup lang="ts">
// 网页链接小表单（P8-5E 设计 E04.1 / E08.3）：标题 + 网址 → 一个链接药丸（正文里）或一条网页关联（对象上）。只收 http / https。
import { computed, ref } from 'vue'

const props = defineProps<{ title?: string; onAnswer: (v: { title: string; url: string } | null) => void }>()
const title = ref(props.title ?? '')
const url = ref('')
const bad = computed(() => (url.value.trim() && !/^https?:\/\/[^\s{}|]+$/i.test(url.value.trim()) ? '网址要以 http:// 或 https:// 开头，不能有空格' : ''))
const ok = computed(() => !!url.value.trim() && !bad.value)
function done(): void { if (ok.value) props.onAnswer({ title: title.value.trim().replace(/[|{}]/g, '') || url.value.trim(), url: url.value.trim() }) }
</script>

<template>
  <form class="nt-new" data-testid="weblink-page" @submit.prevent="done">
    <label class="nt-new__row"><span>标题</span><input v-model="title" type="text" maxlength="80" aria-label="链接标题" data-testid="weblink-title" /></label>
    <label class="nt-new__row"><span>网址</span><input v-model="url" type="text" maxlength="500" placeholder="https://" aria-label="网址" data-autofocus data-testid="weblink-url" /></label>
    <p v-if="bad" class="nt-dlg__fail" role="alert" data-testid="weblink-bad">{{ bad }}</p>
    <div class="nt-new__acts"><button class="trpg-btn" type="button" @click="onAnswer(null)">取消</button><button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!ok" data-testid="weblink-ok">确定</button></div>
  </form>
</template>
