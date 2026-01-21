import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'

const layout = {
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

export const useConfigs = () => {
  return {
    init: () => {
      gantt.config.layout = layout
      gantt.config.scale_height = 50
      gantt.config.row_height = 50
      gantt.config.drag_progress = false
      gantt.config.fit_tasks = true
      gantt.attachEvent('onTaskDblClick', () => false)

      gantt.config.start_date = dayjs().startOf('day').subtract(30, 'day').toDate()
      gantt.config.end_date = dayjs().endOf('day').add(30, 'day').toDate()
    },
  }
}
