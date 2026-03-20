import type { ZoomLevel } from 'dhtmlx-gantt'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { adjustDateRange } from '../../gantt-common/utils/date-range'
import { useDataStore } from './use-data'

const levels: ZoomLevel[] = [
  {
    name: 'day',
    min_column_width: 50,
    scales: [
      {
        unit: 'month',
        step: 1,
        format(date: Date) {
          return `${date.getFullYear()}年${date.getMonth() + 1}月`
        },
      },
      { unit: 'day', step: 1, format: '%j' },
    ],
  },
  {
    name: 'week',
    min_column_width: 120,
    scales: [
      {
        unit: 'month',
        step: 1,
        format(date: Date) {
          return `${date.getFullYear()}年${date.getMonth() + 1}月`
        },
      },
      {
        unit: 'week',
        step: 1,
        format(date: Date) {
          return `${gantt.date.date_to_str('%m-%d')(date)} ~ ${gantt.date.date_to_str('%m-%d')(gantt.date.add(date, 6, 'day'))}`
        },
      },
    ],
  },
  {
    name: 'month',
    min_column_width: 120,
    scales: [
      { unit: 'year', step: 1, format: '%Y年' },
      {
        unit: 'month',
        step: 1,
        format(date: Date) {
          return `${date.getMonth() + 1}月`
        },
      },
    ],
  },
]

export const useConfigsStore = defineStore('planConfigs', () => {
  const dataStore = useDataStore()
  const stops: any[] = []
  const initialized = ref(false)
  const init = () => {
    if (!initialized.value) {
      gantt.attachEvent('onError', (errorMessage) => {
        console.error(errorMessage)
        return false
      })
      initialized.value = true
    }
    watch(() => dataStore.edit, (v) => {
      gantt.config.readonly = !v
      gantt.refreshData()
    }, { immediate: true })
    gantt.config.row_height = 50
    gantt.config.time_step = 1440
    gantt.config.scale_height = 50
    if (!(gantt.ext.zoom as any)._initialized) {
      gantt.ext.zoom.init({ levels })
    }
    gantt.config.drag_links = false
    gantt.config.drag_progress = false
    gantt.config.round_dnd_dates = false
    gantt.config.date_format = '%Y-%m-%d %H:%i:%s'
    gantt.config.layout = { rows: [{ cols: [{ view: 'timeline', scrollX: 'scrollHor', scrollY: 'scrollVer' }, { view: 'scrollbar', id: 'scrollVer' }] }, { view: 'scrollbar', id: 'scrollHor' }] }

    let stop = gantt.attachEvent('onBeforeGanttRender', () => adjustDateRange())
    stops.push(stop)
    gantt.templates.task_class = (_start, end, task) => {
      const item = dataStore.findDatum(task.id)
      if (item?.status === 1) {
        if (new Date() <= end) {
          return 'task-in-progress'
        } else {
          return 'task-delayed'
        }
      } else if (item?.status === 2) {
        return 'task-completed'
      }
      return 'task-not-start'
    }
    gantt.templates.task_text = (_start, _end, task) => dataStore.findDatum(task.id)?.taskName || '-'
    gantt.templates.timeline_cell_class = (_item, date) => date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : ''
  }
  const deinit = () => {
    stops.forEach(stop => gantt.detachEvent(stop))
    stops.length = 0
  }
  return {
    init,
    deinit,
  }
})
