import type { TableInstance } from '@falconix/fep'
import { defineStore } from 'pinia'

export const useGanttStore = defineStore('gantt', () => {
  const tableRef = ref<TableInstance | null>(null)

  const init = (table: TableInstance) => {
    tableRef.value = table
  }
  const deinit = () => {
    tableRef.value = null
  }
  return {
    tableRef,
    init,
    deinit,
  }
})
