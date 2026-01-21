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
    'onCurrent-change': function (row: any) {
      gantt.selectTask(row.taskId)
      const task = gantt.getTask(row.taskId)
      const pos = gantt.getTaskPosition(task)
      gantt.scrollTo(pos.left - 40, null)
    },
    'onExpand-change': function (row: any, expanded: any[]) {
      if (expanded) {
        gantt.open(row.taskId)
      } else {
        gantt.close(row.taskId)
      }
    },
  })

  const init = (table: Ref<TableInstance | null>) => {
    tableRef.value = table.value
    gantt.attachEvent('onGanttScroll', (_left, top) => {
      tableRef.value?.setScrollTop(top)
    })
    gantt.attachEvent('onTaskSelected', (id: string) => {
      const found = dataStore.findDataItemById(id)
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
