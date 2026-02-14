import type { Tooltip, ZoomLevel } from 'dhtmlx-gantt'
// import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import DateUtils from '../utils/date'
import { adjustDateRange } from '../utils/date-range'
import { useDataStore } from './use-data'
import { useOptionsStore } from './use-options'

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

export const useConfigsStore = defineStore('ganttConfigs', () => {
  const dataStore = useDataStore()
  const optionsStore = useOptionsStore()

  return {
    init: () => {
      watch(() => dataStore.edit, (v) => {
        gantt.config.readonly = !v
        gantt.refreshData()
      }, { immediate: true })
      gantt.config.row_height = 50
      gantt.config.time_step = 1440
      gantt.config.scale_height = 50
      gantt.ext.zoom.init({ levels })
      gantt.config.drag_links = false
      gantt.config.drag_progress = false
      gantt.config.round_dnd_dates = false
      gantt.config.date_format = '%Y-%m-%d %H:%i:%s'
      gantt.config.layout = { rows: [{ cols: [{ view: 'timeline', scrollX: 'scrollHor', scrollY: 'scrollVer' }, { view: 'scrollbar', id: 'scrollVer' }] }, { view: 'scrollbar', id: 'scrollHor' }] }
      gantt.attachEvent('onError', (errorMessage) => {
        console.error(errorMessage)
        return false
      })
      gantt.attachEvent('onTaskDblClick', () => false)
      gantt.attachEvent('onBeforeGanttRender', () => adjustDateRange())
      gantt.plugins({ tooltip: true })
      const oldShow = gantt.ext.tooltips.tooltip.show
      gantt.ext.tooltips.tooltip.show = function (this: Tooltip & { _gantt: typeof gantt }, left, top) {
        const result = oldShow.call(this, left, top)
        const node = this.getNode()
        if (node?.parentNode === document.body) {
          document.body.removeChild(node)
          this._gantt.$root.closest('.wrapper')?.appendChild(node)
        }
        return result
      }
      gantt.templates.tooltip_text = (_start, _end, task) => {
        const item = dataStore.findDatum(task.id)
        const map = {
          名称: item?.taskName,
          负责人: optionsStore.getMemberNamesByDatum(item),
          状态: optionsStore.statusOptions.find((i: any) => i.value === item?.status)?.label,
          开始时间: DateUtils.displayDatumDate(item?.startDate),
          结束时间: DateUtils.displayDatumDate(item?.endDate),
          任务类型: optionsStore.stageOptions.find((i: any) => i.value === item?.stageId)?.label,
          优先级: optionsStore.priorityOptions.find((i: any) => i.value === item?.priority)?.label,
          备注: item?.remark,
          // startDate: item?.startDate,
          // endDate: item?.endDate,
          // start_date: dayjs(task.start_date).format('YYYY-MM-DD HH:mm:ss'),
          // end_date: dayjs(task.end_date).format('YYYY-MM-DD HH:mm:ss'),
          // duration: task.duration,
        }
        const arr = []
        arr.push(`<div class="gantt_tooltip_content" >`)
        for (const key of Object.keys(map)) {
          arr.push(`<div>`)
          arr.push(`<span>${key}: </span>`)
          arr.push(`<span>${map[key as keyof typeof map] || '-'}</span>`)
          arr.push(`</div>`)
        }
        arr.push(`</div>`)
        return arr.join('')
      }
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
    },
  }
})
