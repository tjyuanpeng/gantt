import dayjs from 'dayjs'
import { defineStore } from 'pinia'

export const useGanttDataStore = defineStore('ganttData', () => {
  let i = 1
  let base = dayjs('2025-04-01')
  const plusOne = () => {
    base = base.add(1, 'day')
    return base.format('DD-MM-YYYY')
  }
  const tasks = reactive([
    { id: i, text: 'Project #1', start_date: '01-04-2025', duration: 2, progress: 0.5 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 2, progress: 0.5, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
    { id: ++i, text: `task #${i}`, start_date: plusOne(), duration: 1, progress: 0.6, parent: 1 },
  ])
  const links = ref<any[]>([
    { id: 1, source: 1, target: 2, type: '0' },
    { id: 2, source: 2, target: 3, type: '0' },
  ])

  const currentRow = ref()

  return {
    tasks,
    links,
    currentRow,
  }
})
