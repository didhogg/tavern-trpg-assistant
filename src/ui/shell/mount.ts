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
import leaflet from 'leaflet/dist/leaflet.css?inline'
import geoman from '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css?inline'
import map from '../styles/map.css?inline'
import mapNotes from '../styles/map-notes.css?inline'
import mapRelations from '../styles/map-relations.css?inline'
import mapLibrary from '../styles/map-library.css?inline'

const HOST_ID = 'trpg-assistant-root'

/** 在 Shadow DOM 中挂载界面；样式与酒馆互相隔离。重复调用不会重复挂载。 */
export function mountApp(ctx: StContext): Pinia | null {
  if (document.getElementById(HOST_ID)) return null
  const host = document.createElement('div')
  host.id = HOST_ID
  const shadow = host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = [tokens, palette, base, shell, kit, pages, library, roster, person, personHead, personForm, personTable, personDoc, personAsk, personAbility, edit, author, dice, diceFree, workflow, ai, leaflet, geoman, map, mapNotes, mapRelations, mapLibrary].join('\n')
  const portal = document.createElement('div')
  portal.className = 'trpg-portal'
  const container = document.createElement('div')
  shadow.append(style, container, portal)
  document.body.appendChild(host)
  const pinia = createPinia()
  createApp(App, { ctx, portalTarget: portal }).use(pinia).mount(container)
  return pinia
}
