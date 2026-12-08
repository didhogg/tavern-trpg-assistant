<script setup lang="ts">
// 名字单元（驾驶员 11-25：页头点名字框 → 名字和英文名；12-08 起还有「身份」：阵营 + 性别 年龄 身高 体重 眼睛 皮肤 头发 信仰 + 自己加的条目，
// 原来在特征模块（阵营）和背景页（其余）里，现在统一在这里改、在页头名字块里显示）。名字写进人物；英文名是个人调整（选填，不改引擎数据）。
// 回车 = 保存，Esc = 取消（弹窗宿主）；没改就直接关；一次保存 = 名字、英文名、身份各一条撤销（按顺序写）。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useRosterStore } from '../../stores/roster'
import IdentityFields from './IdentityFields.vue'
import { BIO_EXTRA_PATH, bioExtras, type BioExtra } from './bio-spec'
import { identityFields } from './identity'

const person = usePersonStore()
const modal = useModalStore()
const roster = useRosterStore()
const name = ref(String(person.sheet?.name ?? ''))
const english = ref(String(person.row?.adjustments.englishName ?? ''))
const fields = computed(() => (person.sheet ? identityFields(person.sheet, person.glossary?.tables) : []))
const original = Object.fromEntries(fields.value.map((f) => [f.path, f.value.trim()]))
const values = ref<Record<string, string>>({ ...original })
const originalExtras: BioExtra[] = person.sheet ? bioExtras(person.sheet) : []
const extras = ref<BioExtra[]>(originalExtras.map((e) => ({ ...e })))
/** 自己加的条目：没写名字的行丢掉（名字是条目的标识）。 */
const cleanExtras = computed(() => extras.value.map((e) => ({ ...e, title: e.title.trim(), text: e.text.trim() })).filter((e) => e.title))
const extrasChanged = computed(() => JSON.stringify(cleanExtras.value) !== JSON.stringify(originalExtras))
const changedFields = computed(() => fields.value.filter((f) => (values.value[f.path] ?? '').trim() !== original[f.path]))
const busy = ref(false)
const trimmed = computed(() => name.value.trim())
const changed = computed(() => trimmed.value !== String(person.sheet?.name ?? '') || english.value.trim() !== String(person.row?.adjustments.englishName ?? '') || changedFields.value.length > 0 || extrasChanged.value)

async function save(): Promise<void> {
  if (busy.value || person.readOnly) return
  if (!trimmed.value) return
  if (!changed.value) { modal.done(); return }
  busy.value = true
  try {
    if (trimmed.value !== person.sheet?.name && !await person.edit(`改名为「${trimmed.value}」`, [{ kind: 'set', path: 'name', value: trimmed.value }])) return
    const en = english.value.trim()
    if (en !== String(person.row?.adjustments.englishName ?? '')) {
      if (!await person.adjust('改了英文名', { englishName: en || null })) return
      await roster.refresh() // 英文名是名单行上的个人调整：写完只重读了这个人的页面，名单行要单独刷，页头名字旁才看得到
    }
    if (changedFields.value.length || extrasChanged.value) {
      const edits = [
        ...changedFields.value.map((f) => ({ kind: 'set' as const, path: f.path, value: (values.value[f.path] ?? '').trim() })),
        ...(extrasChanged.value ? [{ kind: 'set' as const, path: BIO_EXTRA_PATH, value: cleanExtras.value }] : []),
      ]
      if (!await person.edit('改了身份信息', edits)) return
    }
    modal.done()
  } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="ps-name-dialog" @submit.prevent="save">
    <div class="pf-body">
      <div class="pf-fields">
        <div class="pf-row">
          <label class="pf-label" for="ps-nd-name">名字</label>
          <div class="pf-control"><input id="ps-nd-name" v-model="name" class="trpg-input" maxlength="80" required :disabled="person.readOnly" data-autofocus data-testid="ps-name-input" @focus="($event.target as HTMLInputElement).select()"></div>
        </div>
        <div class="pf-row">
          <label class="pf-label" for="ps-nd-en">英文名<small class="pf-hint">选填</small></label>
          <div class="pf-control"><input id="ps-nd-en" v-model="english" class="trpg-input" maxlength="80" :disabled="person.readOnly" data-testid="ps-english-input"></div>
        </div>
      </div>
      <h4 class="ps-identity-head">身份<small class="pf-hint">阵营、性别、身高体重这些，页头名字下面会显示填了的</small></h4>
      <IdentityFields v-model:values="values" v-model:extras="extras" :fields="fields" :disabled="person.readOnly" />
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy || !trimmed" data-testid="ps-name-save">保存</button>
    </div>
  </form>
</template>
