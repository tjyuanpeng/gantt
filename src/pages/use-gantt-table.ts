import type { TableInstance } from '@falconix/fep'
import type { Ref } from 'vue'
import { defineStore } from 'pinia'

export const useGanttTableStore = defineStore('ganttTable', () => {
  const tableRef = ref<TableInstance | null>(null)

  const currentRow = ref()
  // const setTableCurrentRow = (id: any) => {
  //   const found = tasks.find(task => task.id == id)
  //   found && tableRef.value?.setCurrentRow(found)
  // }
  // const handleCurrentRowChange = (row: any) => {
  //   currentRow.value = row
  //   gantt.selectTask(row.id)
  // }

  const init = (table: Ref<TableInstance | null>) => {
    tableRef.value = table.value
  }
  return {
    currentRow,
    init,
  }
})
