import type { TableInstance, TableProps } from '@falconix/fep'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import { useDataStore } from './use-data'

export const useTableStore = defineStore('ganttTable', () => {
  const tableRef = ref<TableInstance | null>(null)
  const dataStore = useDataStore()

  const props = reactive<Partial<TableProps<any>> & Partial<TableInstance>>({
    'indent': 20,
    'border': true,
    'rowKey': 'taskId',
    'defaultExpandAll': true,
    'highlightCurrentRow': true,
    'showOverflowTooltip': true,
    'onCurrent-change': (row: any) => {
      if (!row) {
        return
      }
      const task = gantt.getTask(row.taskId)
      if (!task) {
        return
      }
      gantt.selectTask(row.taskId)
      const pos = gantt.getTaskPosition(task)
      gantt.scrollTo(pos.left - 60, null)
    },
    'onExpand-change': (row: any, expanded: any[]) => expanded ? gantt.open(row.taskId) : gantt.close(row.taskId),
  })

  const init = (table: TableInstance) => {
    tableRef.value = table
    gantt.attachEvent('onTaskSelected', (id) => {
      const found = dataStore.findDatum(id)
      found && tableRef.value?.setCurrentRow(found)
    })

    const adjustRange = () => {
      const range = gantt.getSubtaskDates()
      const unit = gantt.getState().scale_unit
      const step = unit === 'day' ? 7 : 1
      if (range.start_date && range.end_date) {
        gantt.config.start_date = gantt.calculateEndDate(range.start_date, -step, unit)
        gantt.config.end_date = gantt.calculateEndDate(range.end_date, step, unit)
      }
    }
    gantt.attachEvent('onBeforeGanttRender', () => adjustRange())
    gantt.attachEvent('onAfterTaskDrag', () => {
      adjustRange()
      gantt.render()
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
  }
  const deinit = () => {
    tableRef.value = null
  }
  return {
    init,
    deinit,
    props,
  }
})
