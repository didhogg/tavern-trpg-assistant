// 职业导入里作者缺的一步：已学法术（邪术士 / 术士 / 吟游诗人 / 游侠的「已知法术」，法师的法术书）。
// 作者的职业导入器（ImporterClass）只有三个法术步骤：选戏法（_pImportCasterCantrips）、准备法术职业的「填充法术书」（_pImportPreparedCasterSpells）、额外法术；
// 而且「选戏法」只在这一次有戏法可学时才弹窗，弹窗里也只建了 0 环一层（maxLevel: 0）。可作者的法术组件 Charactermancer_Spell 本来就支持已学法术：
// existingCasterMeta.fixedLearnedProgression 已经算好「到这一级每一环能学几个」，每一环一层的小组件（_compsLevel）算已学了几个、表单数据里带 isLearned 的法术。
// 这里照作者自己的 _pImportCasterCantrips 的结构补一步：算元数据 → 开同一个弹窗组件（带 1～9 环）→ 问答桥交玩家选 → 交作者原来的 pApplyFormDataToActor 写进人物。
// 数量、候选、写入全是作者组件的；只是作者没在职业导入里调它。挂在每一次「选戏法」那一步之后（没有戏法可学时作者直接跳过，这一步照样跑）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者运行时对象没有类型声明 */
import { plutoniumBuild } from './plutonium-build'

const FLAG = '__trpgKnownSpells'

/**
 * 到目标等级、这个职业每一环还能再学几个已学法术 = 作者组件算好的总数 − 人物身上已经算「已学」的（作者组件自己的现有法术对照 getExistingSpellMeta_，
 * 和它自己判断「已学」的同一套：法术方式是 spell / pact、在这个职业的法术表上、没超过上限）。都学满 / 不是已学法术职业 = null。
 */
function remainingOf(comp: any, fixed: number[]): number[] | null {
  const known = (level: number): number => comp._spellDatas.filter((sp: any) => sp.level === level && comp.getExistingSpellMeta_?.(sp)?.isLearned).length
  const left = fixed.map((total, i) => Math.max(0, Number(total || 0) - known(i + 1)))
  return left.some((n) => n > 0) ? left : null
}

async function knownSpellsStep(cls: any, sc: any, importOpts: any, info: any): Promise<void> {
  const B = plutoniumBuild!
  const meta = B.Charactermancer_Spell_Util.getExistingCasterMeta({ cls, sc, actor: importOpts.actor, targetLevel: info.targetLevel })
  const fixed: number[] | null = meta?.fixedLearnedProgression ?? null
  if (!fixed?.some((n) => n > 0)) return
  const spellDatas = (await B.Vetools.pGetAllSpells({ isIncludeLoadedBrew: true, isIncludeLoadedPrerelease: true, isApplyBlocklist: true })).spell
  const comp = new B.Charactermancer_Spell_Modal({ actor: importOpts.actor, existingClass: info.classItemUpdate ? cls : null, existingCasterMeta: meta, spellDatas, cls, sc, maxLevel: 9 })
  comp.maxLearnedCantrips = 0
  // 作者的法术组件写入时靠这两项决定「用哪种法术位 / 准备状态」（Charactermancer_Spell 的 _getFormSubData_getSpellImportOpts）：
  // casterProgression 是 pact → 写 pact（契约魔法）；maxPrepared 有值 = 准备型施法者 → 可准备（0 / 1），否则才写「始终准备」。
  // 作者自己的完整职业界面会设这两项，这里照搬它的算法（DataConverter 在作者包里是顶层类，plutonium-build.ts 导出）。
  comp.casterProgression = B.DataConverter.getMaxCasterProgression(cls.casterProgression, sc?.casterProgression) ?? null
  if (meta.maxPreparedSpells != null) comp.maxPrepared = meta.maxPreparedSpells
  comp.fixedLearnedProgression = fixed
  comp.fixedLearnedProgressionDefault = fixed
  comp._state.spellLevelLow = meta.spellLevelLow
  comp._state.spellLevelHigh = meta.spellLevelLowHigh
  const left = remainingOf(comp, fixed)
  if (!left) return
  comp.__knownSpellsLeft = left // 问答转接件（author-ask-forms.ts cantripModal）认这个标记：问「已学法术」而不是「戏法」
  const form = await B.UtilApplications.pGetImportCompApplicationFormData({ comp, width: 1200, height: 800 })
  if (!form) { importOpts.isCancelled = true; return }
  if (form === (globalThis as any).VeCt?.SYM_UI_SKIP) return
  // 没有准备上限的施法者（作者判断不是准备型：maxPrepared 没值）：已学法术一直能用，不会是「未准备」。
  // 作者组件对普通法术位那一支已经这样写（始终准备），契约魔法那一支写成了未准备——按同一条规则补成始终准备（只看数据，不看职业名）。
  if (meta.maxPreparedSpells == null) {
    const { unprepared, always } = (globalThis as any).CONFIG.DND5E.spellPreparationStates
    for (const sp of form?.data?.spells ?? []) if (sp.prepared === unprepared.value && !sp.isUpdateOnly) sp.prepared = always.value
  }
  await B.Charactermancer_Spell_Modal.pApplyFormDataToActor(importOpts.actor, form, {
    cls, sc, taskRunner: importOpts.taskRunner, actorMultiImportHelper: importOpts.actorMultiImportHelper,
    availableProficiencyManager: importOpts.availableProficiencyManager, proficiencyBonus: info.getTargetProficiencyBonus(),
  })
}

/** 给作者的职业导入器接上「已学法术」这一步（每个导入器实例只接一次；之后它每次「选戏法」完都接着问这一步）。 */
export function hookKnownSpells(importer: any): void {
  if (importer[FLAG]) return
  importer[FLAG] = true
  const cantrips = importer._pImportCasterCantrips.bind(importer)
  importer._pImportCasterCantrips = async (cls: any, sc: any, curLevel: number, importOpts: any, info: any) => {
    await cantrips(cls, sc, curLevel, importOpts, info)
    if (importOpts.isCancelled) return
    await knownSpellsStep(cls, sc, importOpts, info)
  }
}
