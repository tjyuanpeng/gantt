import type { TableInstance } from '@falconix/fep'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import { useConfigsStore } from '../hooks/use-configs'
import { useDataStore } from '../hooks/use-data'
import { adjustDateRange } from '../utils/date-range'

export const useGanttStore = defineStore('gantt', () => {
  const configsStore = useConfigsStore()
  const dataStore = useDataStore()
  const tableRef = ref<TableInstance | null>(null)
  const ganttRef = ref<HTMLElement | null>(null)

  const init = (container: HTMLElement, table: TableInstance) => {
    ganttRef.value = container
    tableRef.value = table
    configsStore.init()

    gantt.attachEvent('onBeforeGanttRender', () => {
      adjustDateRange()
    })

    gantt.attachEvent('onTaskSelected', (id) => {
      const found = dataStore.findDatum(id)
      found && tableRef.value?.setCurrentRow(found)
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
    gantt.destructor()
    if (ganttRef.value) {
      ganttRef.value.innerHTML = ''
      ganttRef.value = null
    }
  }
  return {
    init,
    deinit,
  }
})
