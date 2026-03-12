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
import { usePropsStore } from './use-props'

export const useGanttStore = defineStore('planGantt', () => {
  const [showEditModal] = definePortal<EMO, EMI>(EditModal, { unmountDelay: 200, appendTo: () => document.fullscreenElement ?? document.body as any })
  const dataStore = useDataStore()
  const propsStore = usePropsStore()
  const configsStore = useConfigsStore()
  const contextMenuStore = useContextMenuStore()
  const ganttRef = ref<HTMLElement>()
  const tableRef = ref<TableInstance>()
  const stops: any[] = []
  const eventStops: any[] = []
  const init = (container: HTMLElement, table: TableInstance) => {
    ganttRef.value = container
    tableRef.value = table
    configsStore.init()
    let stop = gantt.attachEvent('onTaskSelected', (id) => {
      const found = dataStore.findDatum(id)
      found && tableRef.value?.setCurrentRow(found)
    })
    stops.push(stop)
    stop = gantt.attachEvent('onContextMenu', (taskId, _linkId, e: MouseEvent) => {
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
    stops.push(stop)
    stop = gantt.attachEvent('onTaskDblClick', (id) => {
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
    stops.push(stop)
    stop = gantt.attachEvent('onGanttReady', () => {
      const tScrollbar = tableRef.value?.scrollBarRef.wrapRef
      const gScrollbar = gantt._getVerticalScrollbar().$view
      let isSyncing = false
      const tHandler = () => {
        if (isSyncing) {
          return
        }
        isSyncing = true
        const tRect = tScrollbar.getBoundingClientRect()
        const percent = tScrollbar.scrollTop / (tScrollbar.scrollHeight - tRect.height)
        const gRect = gScrollbar.getBoundingClientRect()
        const scrollTop = (gScrollbar.scrollHeight - gRect.height) * percent
        gScrollbar.scrollTop = scrollTop
        setTimeout(() => isSyncing = false)
      }
      tScrollbar.addEventListener('scroll', tHandler)
      eventStops.push(() => tScrollbar.removeEventListener('scroll', tHandler))
      const gHandler = () => {
        if (isSyncing) {
          return
        }
        isSyncing = true
        const gRect = gScrollbar.getBoundingClientRect()
        const percent = gScrollbar.scrollTop / (gScrollbar.scrollHeight - gRect.height)
        const tRect = tScrollbar.getBoundingClientRect()
        const scrollTop = (tScrollbar.scrollHeight - tRect.height) * percent
        tScrollbar.scrollTop = scrollTop
        setTimeout(() => isSyncing = false)
      }
      gScrollbar.addEventListener('scroll', gHandler)
      eventStops.push(() => gScrollbar.removeEventListener('scroll', gHandler))

      const timeLineCell = ganttRef.value!.querySelector('.timeline_cell')
      if (timeLineCell) {
        const observer = new ResizeObserver((entries) => {
          tableRef.value!.$el.style.paddingBottom = propsStore.layout === 'horizontal'
            ? `${tableRef.value!.$el.clientHeight - entries[0]!.contentRect.height}px`
            : '0px'
        })
        observer.observe(timeLineCell)
        eventStops.push(() => {
          observer?.disconnect()
        })
      }
    })
    stops.push(stop)
    gantt.init(ganttRef.value!)
  }
  const deinit = () => {
    tableRef.value = undefined
    eventStops.forEach(stop => stop())
    eventStops.length = 0
    configsStore.deinit()
    stops.forEach(stop => gantt.detachEvent(stop))
    stops.length = 0
    // if (ganttRef.value) {
    //   ganttRef.value.innerHTML = ''
    //   ganttRef.value = undefined
    // }
  }
  return {
    tableRef,
    init,
    deinit,
  }
})
