import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'

export const adjustDateRange = () => {
  const f = (d: any) => d ? dayjs(d).format('YYYY-MM-DD') : '--'
  const range = gantt.getSubtaskDates()
  // console.log('# adjustRange called', render)
  const unit = gantt.getState().scale_unit
  const step = unit === 'day' ? 2 : 1
  if (range.start_date && range.end_date) {
    gantt.config.start_date = gantt.calculateEndDate(range.start_date, -step, unit)
    gantt.config.end_date = gantt.calculateEndDate(range.end_date, step, unit)
    console.log('## adjustRange called |', unit, '|', step, '|', f(gantt.config.start_date), f(range.start_date), '|', f(range.end_date), f(gantt.config.end_date))
  }
}

const adjustScroll = () => {
  console.log('## adjust scroll')
  const p1: any = gantt.getScrollState()
  gantt.render()
  const p2: any = gantt.getScrollState()
  const diff = p2.width - p1.width
  if (p2.x < p2.width / 2) {
    gantt.scrollTo(p2.x + diff)
  }
}

let timer: any = null
export const adjustDateRangeThrottle = () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    adjustDateRange()
    adjustScroll()
  }, 100)
}
