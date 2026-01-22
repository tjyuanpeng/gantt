import type { TableInstance, TableProps } from '@falconix/fep'
import type { Ref } from 'vue'
import { useGanttDataStore } from './use-data'
import { useGantt } from './use-gantt'

export const useTable = () => {
  const tableRef = ref<TableInstance | null>(null)
  const { gantt } = useGantt()
  const dataStore = useGanttDataStore()

  const props = reactive<Partial<TableProps<any>> & Partial<TableInstance>>({
    'rowKey': 'taskId',
    'highlightCurrentRow': true,
    'showOverflowTooltip': true,
    'defaultExpandAll': true,
    onScroll({ scrollTop }: any) {
      gantt.scrollTo(null, scrollTop)
      return true
    },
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
      gantt.scrollTo(pos.left - 40, null)
    },
    'onExpand-change': (row: any, expanded: any[]) => expanded ? gantt.open(row.taskId) : gantt.close(row.taskId),
  })

  const init = (table: Ref<TableInstance | null>) => {
    tableRef.value = table.value
    gantt.attachEvent('onGanttScroll', (_left, top) => {
      tableRef.value?.setScrollTop(top)
    })
    gantt.attachEvent('onTaskSelected', (id: string) => {
      const found = dataStore.findDatumById(id)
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
