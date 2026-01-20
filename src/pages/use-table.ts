import type { TableInstance, TableProps } from '@falconix/fep'
import type { Ref } from 'vue'
import { useGantt } from './use-gantt'
import { useGanttDataStore } from './use-gantt-data'

export const useTable = () => {
  const tableRef = ref<TableInstance | null>(null)
  const { gantt } = useGantt()
  const dataStore = useGanttDataStore()

  const props = reactive<Partial<TableProps<any>> & Partial<TableInstance>>({
    'highlightCurrentRow': true,
    onScroll({ scrollTop }: any) {
      gantt.scrollTo(null, scrollTop)
      return true
    },
    'onCurrent-change': function (row: any) {
      gantt.selectTask(row.id)
      gantt.showTask(row.id)
    },
  })

  const init = (table: Ref<TableInstance | null>) => {
    tableRef.value = table.value
    gantt.attachEvent('onGanttScroll', (_left, top) => {
      tableRef.value?.setScrollTop(top)
    })
    gantt.attachEvent('onTaskSelected', (id) => {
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
}
