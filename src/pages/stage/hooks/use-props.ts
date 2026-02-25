import type { TableInstance, TableProps } from '@falconix/fep'
import { defineStore } from 'pinia'
import { useContextMenuStore } from './use-context-menu'

export const usePropsStore = defineStore('stageProps', () => {
  const contextMenuStore = useContextMenuStore()

  const tableProps = reactive<Partial<TableProps<any>> & Partial<TableInstance>>({
    'indent': 20,
    'border': true,
    'rowKey': 'taskId',
    'editTrigger': 'click',
    'defaultExpandAll': true,
    'highlightCurrentRow': true,
    'showOverflowTooltip': true,
    'beforeEnterEdit': (scope: any) => {
      if (scope.column.property === 'taskName' && scope.row.taskSource !== 1) {
        return false
      }
      if (scope.column.property === 'taskType' && scope.row.taskSource !== 1) {
        return false
      }
      return true
    },
    'onRow-contextmenu': (row: any, _column: any, e: MouseEvent) => {
      contextMenuStore.hide()
      const isEditing = (e.target as HTMLElement)?.closest('.cell')?.classList.contains('cell-editing')
      if (isEditing) {
        return
      }
      e.preventDefault()
      contextMenuStore.tableRef?.setCurrentRow(row)
      contextMenuStore.show(e, row)
    },
  })

  return {
    tableProps,
  }
})
