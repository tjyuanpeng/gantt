import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import DateUtils from './date-utils'
import { useDataStore } from './use-data'
import { useOptionsStore } from './use-options'

export const useConfigsStore = defineStore('ganttConfigs', () => {
  const dataStore = useDataStore()
  const optionsStore = useOptionsStore()

  return {
    init: () => {
      const now = new Date()
      gantt.config.layout = {
        rows: [
          {
            cols: [
              { view: 'timeline', scrollX: 'scrollHor', scrollY: 'scrollVer' },
              { view: 'scrollbar', id: 'scrollVer' },
            ],
          },
          { view: 'scrollbar', id: 'scrollHor' },
        ],
      }
      gantt.config.scale_height = 50
      gantt.config.row_height = 50
      gantt.config.drag_progress = false
      gantt.config.fit_tasks = true
      gantt.attachEvent('onTaskDblClick', () => false)
      gantt.plugins({ tooltip: true })
      gantt.templates.tooltip_text = (_start, _end, task) => {
        const item = dataStore.findDatumById(task.id)
        const map = {
          名称: item?.taskName,
          负责人: optionsStore.getMemberNamesByDatum(item),
          状态: optionsStore.statusOptions.find((i: any) => i.value === item?.status)?.label,
          开始时间: DateUtils.displayDatumDate(item?.startDate),
          结束时间: item?.endDate && dayjs(item.endDate).format('YYYY-MM-DD'),
          任务类型: optionsStore.stageOptions.find((i: any) => i.value === item?.stageId)?.label,
          优先级: optionsStore.priorityOptions.find((i: any) => i.value === item?.priority)?.label,
          备注: item?.remark,
        }
        const arr = []
        arr.push(`<div class="gantt_tooltip_content" >`)
        for (const key in map) {
          arr.push(`<div>`)
          arr.push(`<span>${key}: </span>`)
          arr.push(`<span>${map[key as keyof typeof map] || '-'}</span>`)
          arr.push(`</div>`)
        }
        arr.push(`</div>`)
        return arr.join('')
      }
      gantt.templates.timeline_cell_class = function (_item, date) {
        return date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : ''
      }
      gantt.templates.task_text = function (_start, _end, task) {
        return dataStore.findDatumById(task.id)?.taskName || '-'
      }
      gantt.templates.task_class = (_start, end, task) => {
        const item = dataStore.findDatumById(task.id)
        if (item?.status === 1) {
          if (now <= end) {
            return 'task-in-progress'
          } else {
            return 'task-delayed'
          }
        } else if (item?.status === 2) {
          return 'task-completed'
        }
        return 'task-noStart'
      }
    },
  }
})
