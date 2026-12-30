// 登记内置的地图与人物笔记实体适配器（§0.3、§3.2）；幂等，可重复调用。
import { noteSubjects } from '../../core/notes/subject-registry'
import { buildMapGroups, buildPersonGroups, type SubjectEnv } from './note-views'

let done = false

export function ensureBuiltInSubjects(): void {
  if (done) return
  done = true
  noteSubjects.register({
    id: 'map',
    label: '地图',
    icon: 'map-trifold',
    order: 10,
    putLabel: '地图、地点、图钉…',
    groups: (env) => buildMapGroups(env as SubjectEnv),
  })
  noteSubjects.register({
    id: 'person',
    label: '人物',
    icon: 'user',
    order: 20,
    putLabel: '人物…',
    groups: (env) => buildPersonGroups(env as SubjectEnv),
  })
}
