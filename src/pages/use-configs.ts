import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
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
        if (!item) {
          return ''
        }
        return `
          <table>
            <tr><td style="width: 5em;">名称:</td><td>${item.taskName}</td></tr>
            <tr><td>开始时间:</td><td>${item.startDate ? dayjs(item.startDate).format('YYYY-MM-DD') : '-'}</tr>
            <tr><td>结束时间:</td><td>${item.endDate ? dayjs(item.endDate).format('YYYY-MM-DD') : '-'}</tr>
            <tr><td>负责人:</td><td>${optionsStore.getPersonNamesByDatum(item) || '-'}</tr>
            <tr><td>任务类型:</td><td>${optionsStore.stageTypeOptions.find((i: any) => i.value === item.stageId)?.label || '-'}</tr>
            <tr><td>备注:</td><td>${item.remark || '-'}</tr>
          </table>
        `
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
