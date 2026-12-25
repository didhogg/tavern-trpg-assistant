import { createPinia, type Pinia } from 'pinia'
import { createApp } from 'vue'
import type { StContext } from '../../host/types'
import App from '../App.vue'
import ai from '../styles/ai.css?inline'
import author from '../styles/author.css?inline'
import base from '../styles/base.css?inline'
import dice from '../styles/dice.css?inline'
import diceFree from '../styles/dice-free.css?inline'
import edit from '../styles/edit.css?inline'
import kit from '../styles/kit.css?inline'
import library from '../styles/library.css?inline'
import pages from '../styles/pages.css?inline'
import roster from '../styles/roster.css?inline'
import person from '../styles/person.css?inline'
import personHead from '../styles/person-head.css?inline'
import personForm from '../styles/person-form.css?inline'
import personTable from '../styles/person-table.css?inline'
import personDoc from '../styles/person-doc.css?inline'
import personAsk from '../styles/person-ask.css?inline'
import personAbility from '../styles/person-ability.css?inline'
import palette from '../styles/palette.css?inline'
import shell from '../styles/shell.css?inline'
import tokens from '../styles/tokens.css?inline'
import workflow from '../styles/workflow.css?inline'
import ol from 'ol/ol.css?inline'
import mapNext from '../styles/map-next.css?inline'
import assets from '../styles/assets.css?inline'
import notes from '../styles/notes.css?inline'
import dataTable from '../styles/table.css?inline'
import rollTable from '../styles/roll-table.css?inline'
import related from '../styles/related.css?inline'
import object from '../styles/object.css?inline'
import pickCss from '../styles/pick.css?inline'
import tree from '../styles/tree.css?inline'

const HOST_ID = 'trpg-assistant-root'

/** 在 Shadow DOM 中挂载界面；样式与酒馆互相隔离。重复调用不会重复挂载。 */
export function mountApp(ctx: StContext): Pinia | null {
  if (document.getElementById(HOST_ID)) return null
  const host = document.createElement('div')
  host.id = HOST_ID
  const shadow = host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = [tokens, palette, base, shell, kit, pages, library, roster, person, personHead, personForm, personTable, personDoc, personAsk, personAbility, edit, author, dice, diceFree, workflow, ai, ol, mapNext, assets, tree, notes, dataTable, rollTable, related, object, pickCss].join('\n')
  const portal = document.createElement('div')
  portal.className = 'trpg-portal'
  const container = document.createElement('div')
  shadow.append(style, container, portal)
  document.body.appendChild(host)
  const pinia = createPinia()
  createApp(App, { ctx, portalTarget: portal }).use(pinia).mount(container)
  return pinia
}
