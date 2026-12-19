<script setup lang="ts">
// 导入素材 · 预览（设计 §11.6.2，照我的库导入预览页）：新增几个、新分类几个、文件几个（本机已有的不重复存）；
//   冲突按「同一张卡」（卡片编号）判断，默认两张都留，每张可改成「用导入的替换 / 跳过」，也能整批一选；坏文件那一张不导入；整批原子，失败红条 + 重试。
import { computed, ref } from 'vue'
import { importAssetBundle, type Choice, type ImportPreview, type ParsedAssets } from '../../core/assets/bundle'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import SelectField from '../kit/SelectField.vue'

const props = defineProps<{ fileName: string; parsed: ParsedAssets; preview: ImportPreview; onDone?: () => void }>()
const app = useAppStore()
const modal = useModalStore()
const toast = useToastStore()
const svc = app.svc()
const choices = ref<Record<string, Choice>>({})
const all = ref<Choice>('both')
const busy = ref(false)
const error = ref('')
const LABEL: Record<Choice, string> = { both: '两张都留', replace: '用导入的替换', skip: '跳过' }
const OPTIONS = (['both', 'replace', 'skip'] as Choice[]).map((v) => ({ value: v, label: LABEL[v] }))
const choiceOf = (id: string): Choice => choices.value[id] ?? all.value
const addCount = computed(() => props.preview.fresh + props.preview.conflicts.filter((c) => choiceOf(c.incoming.id) === 'both').length)
const importable = computed(() => props.preview.fresh + props.preview.conflicts.length > 0 || props.preview.newCategories > 0)
function setAll(v: Choice): void { all.value = v; choices.value = {} }
async function go(): Promise<void> {
  busy.value = true; error.value = ''
  try {
    const r = await importAssetBundle(svc.db, props.parsed, { choices: choices.value, fallback: all.value, now: svc.now })
    toast.success(`已导入素材：新增 ${r.added}${r.replaced ? `，替换 ${r.replaced}` : ''}${r.skipped ? `，跳过 ${r.skipped}` : ''}${r.identical ? `，本机已有一样的 ${r.identical}` : ''}`)
    props.onDone?.()
    modal.close(true)
  } catch (e) { error.value = `导入没成功，一个都没有导入：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
</script>

<template>
  <div class="trpg-confirm as-imp" data-testid="asset-import">
    <p class="trpg-confirm__message">{{ fileName }}</p>
    <div class="trpg-confirm__scroll lib-stack" tabindex="0">
      <p data-testid="import-summary">新增 <b>{{ addCount }}</b> 个素材 · 新分类 {{ preview.newCategories }} 个 · 文件 {{ preview.files }} 个（其中 {{ preview.filesAlreadyHave }} 个本机已有，不重复存）</p>
      <p v-if="preview.identical" class="as-edit__hint" data-testid="import-identical">{{ preview.identical }} 个和本机完全一样，不重复导入。</p>
      <p v-if="preview.noFile" class="as-edit__hint" data-testid="import-nofile">⚠ {{ preview.noFile }} 个素材没带文件，导入后会标「本机找不到这个文件」，可以用「替换文件…」补上。</p>
      <section v-if="preview.conflicts.length" class="as-imp__conf" data-testid="import-conflicts">
        <p>⚠ {{ preview.conflicts.length }} 个素材本机已经有了（同一张卡，但内容不一样）<span class="as-imp__all">整批：<SelectField :model-value="all" label="整批处理" :options="OPTIONS" data-testid="import-all" @update:model-value="(v?: string) => v && setAll(v as Choice)" /></span></p>
        <ul><li v-for="c in preview.conflicts" :key="c.incoming.id" data-testid="import-conflict-row"><span>{{ c.incoming.name }}<small v-if="c.local.name !== c.incoming.name" class="as-edit__hint">（本机叫「{{ c.local.name }}」）</small></span>
          <SelectField :model-value="choiceOf(c.incoming.id)" :label="`${c.incoming.name} 怎么处理`" :options="OPTIONS" @update:model-value="(v?: string) => v && (choices[c.incoming.id] = v as Choice)" /></li></ul>
      </section>
      <section v-if="preview.broken.length || preview.invalid.length" class="as-imp__bad" data-testid="import-broken">
        <p>⚠ {{ preview.broken.length + preview.invalid.length }} 个素材有问题，这些不导入：</p>
        <ul><li v-for="b in preview.broken" :key="b.id">{{ b.name }}：文件坏了</li><li v-for="(b, i) in preview.invalid" :key="i">{{ b.name }}：{{ b.why }}</li></ul>
      </section>
    </div>
    <p v-if="error" class="as-edit__error" role="alert" data-testid="import-error">{{ error }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" data-testid="import-cancel" @click="modal.pop()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus :disabled="busy || !importable" data-testid="import-go" @click="go">{{ busy ? '导入中…' : error ? '重试' : '导入' }}</button>
    </div>
  </div>
</template>
