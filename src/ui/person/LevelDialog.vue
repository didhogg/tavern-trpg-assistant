<script setup lang="ts">
import { computed } from 'vue'
import type { EntryRef } from '../../library/scopes'
import { usePersonStore } from '../../stores/person'
import MoreMenu from '../kit/MoreMenu.vue'
import ExperienceDialog from './ExperienceDialog.vue'
import { openPick } from './edit-open'
import { openClassGrowth, openLevelChange } from './level-open'
import { levelStatus, signed } from './view'
import { classBuilds, classLevelOptions, type ClassBuild } from './view-tabs'
import { sameRef } from '../libview/usePickList'

defineProps<{ chooseUpgrade?: boolean }>()
const person = usePersonStore()
const sheet = computed(() => person.sheet!)
const status = computed(() => levelStatus(sheet.value))
const classes = computed(() => classBuilds(sheet.value))
const readOnly = computed(() => person.readOnly)
const canAdvance = (c: ClassBuild): boolean => !!c.ref && c.levelsMenu.some(o => o.delta === 1 && !o.disabled)
const menu = (c: ClassBuild) => classLevelOptions(c).map(o => ({
  key: o.value, label: o.label, disabled: o.disabled || Number(o.value) === c.levels || (Number(o.value) > c.levels && !c.ref),
}))
function addClass(): void {
  if (readOnly.value || status.value.capped) return
  if (!classes.value.length) openPick('classes', undefined, undefined, '选择起始职业')
  else openPick('classes', undefined, (_item, ref) => !classes.value.some(c => c.ref && sameRef(c.ref as EntryRef, ref)), '添加兼职（从 1 级开始）')
}
</script>

<template>
  <div class="ld" data-testid="level-dialog">
    <div class="ld-summary">
      <span>总等级 <b>{{ status.level || '—' }}</b></span>
      <span>熟练加值 <b>{{ signed(sheet.system.attributes.prof) }}</b></span>
      <small v-if="status.capped">已满级</small>
      <small v-else-if="!status.showXp">里程碑升级</small>
    </div>
    <template v-if="!chooseUpgrade">
      <section v-if="status.showXp" class="ld-section" aria-label="经验">
        <h3>经验</h3>
        <ExperienceDialog embedded />
      </section>
    </template>
    <section class="ld-section" aria-label="职业成长">
      <h3>{{ chooseUpgrade ? '选择要升级的职业' : '职业成长' }}</h3>
      <ul v-if="classes.length" class="ld-classes">
        <li v-for="c in classes" :key="c.id" class="ld-class" data-testid="level-class-row">
          <div><b>{{ c.name }}</b><small>{{ c.levels }} 级<template v-if="c.subclass"> · {{ c.subclass.name }}</template></small></div>
          <button v-if="chooseUpgrade" class="trpg-btn trpg-btn--small" type="button" :disabled="readOnly || !canAdvance(c)" @click="openLevelChange(c, 1)">升到 {{ c.levels + 1 }} 级</button>
          <MoreMenu v-else-if="!readOnly" :label="`更改${c.name}等级`" text="改等级" :items="menu(c)" @select="(n) => openLevelChange(c, Number(n) - c.levels)" />
        </li>
      </ul>
      <p v-else class="pf-intro">职业未设置</p>
      <div v-if="!chooseUpgrade" class="ld-actions">
        <button v-if="!status.capped" class="trpg-btn trpg-btn--small" type="button" :disabled="readOnly" @click="addClass()">
          {{ classes.length ? '添加兼职' : '选择起始职业' }}
        </button>
        <button v-if="classes.length" class="trpg-btn trpg-btn--small" type="button" @click="openClassGrowth()">看已获成长</button>
      </div>
    </section>
  </div>
</template>
