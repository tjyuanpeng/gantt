import { gantt } from 'dhtmlx-gantt'

export const adjustDateRange = () => {
  const range = gantt.getSubtaskDates()
  if (!range.start_date || !range.end_date) {
    return
  }
  const unit = gantt.getState().scale_unit
  const step = unit === 'day' ? 7 : 1
  const start = gantt.calculateEndDate(range.start_date, -step, unit)
  const end = gantt.calculateEndDate(range.end_date, step, unit)
  const configStart = gantt.config.start_date?.getTime()
  const configEnd = gantt.config.end_date?.getTime()
  if (start.getTime() !== configStart || end.getTime() !== configEnd) {
    gantt.config.start_date = start
    gantt.config.end_date = end
    return true
  }
}

export const adjustScroll = () => {
  const p1: any = gantt.getScrollState()
  gantt.render()
  const p2: any = gantt.getScrollState()
  if (p2.x + p2.inner_width / 2 < p2.width / 2) {
    const diff = p2.width - p1.width
    gantt.scrollTo(p2.x + diff)
  } else {
    const gScrollbar = gantt._getHorizontalScrollbar().$view
    gScrollbar.dispatchEvent(new Event('scroll', { bubbles: true }))
  }
}
