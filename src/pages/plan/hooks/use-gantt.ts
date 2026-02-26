import type { TableInstance } from '@falconix/fep'
import type { Input as EMI, Output as EMO } from '../components/edit-modal.vue'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import { definePortal } from 'promise-portal'
import { ref } from 'vue'
import EditModal from '../components/edit-modal.vue'
import { useDataStore } from '../hooks/use-data'
import { useConfigsStore } from './use-configs'
import { useContextMenuStore } from './use-context-menu'

export const useGanttStore = defineStore('planGantt', () => {
  const [showEditModal] = definePortal<EMO, EMI>(EditModal, { unmountDelay: 200, appendTo: () => document.fullscreenElement ?? document.body as any })
  const configsStore = useConfigsStore()
  const dataStore = useDataStore()
  const contextMenuStore = useContextMenuStore()
  const tableRef = ref<TableInstance | null>(null)
  const ganttRef = ref<HTMLElement | null>(null)

  const init = (container: HTMLElement, table: TableInstance) => {
    ganttRef.value = container
    tableRef.value = table
    configsStore.init()
    gantt.attachEvent('onTaskSelected', (id) => {
      const found = dataStore.findDatum(id)
      found && tableRef.value?.setCurrentRow(found)
    })
    gantt.attachEvent('onContextMenu', (taskId, _linkId, e: MouseEvent) => {
      contextMenuStore.hide()
      if (!taskId) {
        return true
      }
      if (!dataStore.edit) {
        return true
      }
      const found = dataStore.findDatum(taskId)
      if (!found) {
        return true
      }
      tableRef.value?.setCurrentRow(found)
      contextMenuStore.show(e, found)
      return false
    })
    gantt.attachEvent('onTaskDblClick', (id) => {
      setTimeout(async () => {
        if (!dataStore.edit) {
          return
        }
        const found = dataStore.findDatum(id)
        if (!found) {
          return
        }
        const { confirm, payload } = await showEditModal({ type: 'update', row: found })
        confirm && Object.assign(found, payload)
      })
      return false
    })
    gantt.attachEvent('onGanttReady', () => {
      const tScrollbar = tableRef.value?.scrollBarRef.wrapRef
      const gScrollbar = gantt._getVerticalScrollbar().$view
      tScrollbar.addEventListener('scroll', () => {
        const tRect = tScrollbar.getBoundingClientRect()
        const percent = tScrollbar.scrollTop / (tScrollbar.scrollHeight - tRect.height)
        const gRect = gScrollbar.getBoundingClientRect()
        const scrollTop = (gScrollbar.scrollHeight - gRect.height) * percent
        gScrollbar.scrollTop = scrollTop
      })
      gScrollbar.addEventListener('scroll', () => {
        const gRect = gScrollbar.getBoundingClientRect()
        const percent = gScrollbar.scrollTop / (gScrollbar.scrollHeight - gRect.height)
        const tRect = tScrollbar.getBoundingClientRect()
        const scrollTop = (tScrollbar.scrollHeight - tRect.height) * percent
        tScrollbar.scrollTop = scrollTop
      })
    })
    gantt.init(ganttRef.value!)
  }
  const deinit = () => {
    tableRef.value = null
    if (ganttRef.value) {
      ganttRef.value.innerHTML = ''
      ganttRef.value = null
    }
  }
  return {
    tableRef,
    init,
    deinit,
  }
})
