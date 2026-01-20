import type { TableInstance, TableProps } from '@falconix/fep'
import type { Ref } from 'vue'
import { defineStore } from 'pinia'
import { useGanttStore } from './use-gantt'
import { useGanttDataStore } from './use-gantt-data'

export const useGanttTableStore = defineStore('ganttTable', () => {
  const tableRef = ref<TableInstance | null>(null)
  const ganttStore = useGanttStore()
  const dataStore = useGanttDataStore()
  // const currentRow = ref()

  const props = reactive<Partial<TableProps<any>> & Partial<TableInstance>>({
    'highlightCurrentRow': true,
    onScroll({ scrollTop }: any) {
      ganttStore.gantt.scrollTo(null, scrollTop)
      return true
    },
    'onCurrent-change': function (row: any) {
      ganttStore.gantt.selectTask(row.id)
      ganttStore.gantt.showTask(row.id)
    },
  })

  const init = (table: Ref<TableInstance | null>) => {
    tableRef.value = table.value
    ganttStore.gantt.attachEvent('onGanttScroll', (_left, top) => {
      tableRef.value?.setScrollTop(top)
    })
    ganttStore.gantt.attachEvent('onTaskSelected', (id) => {
      const found = dataStore.tasks.find(task => String(task.id) === String(id))
      found && tableRef.value?.setCurrentRow(found)
    })
  }
  const deinit = () => {
    tableRef.value = null
  }
  return {
    tableRef,
    init,
    deinit,
    props,
  }
})
