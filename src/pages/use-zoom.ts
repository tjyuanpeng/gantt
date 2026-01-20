import type { ZoomLevel } from 'dhtmlx-gantt'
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

const levels: ZoomLevel[] = [
  {
    name: 'day',
    scale_height: 50,
    min_column_width: 80,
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
    scale_height: 50,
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
          const endDate = gantt.date.add(date, 6, 'day')
          return (
            `${gantt.date.date_to_str('%m-%d')(date)
            } ~ ${
              gantt.date.date_to_str('%m-%d')(endDate)}`
          )
        },
      },
    ],
  },
  {
    name: 'month',
    scale_height: 50,
    min_column_width: 150,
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

export default () => {
  gantt.config.layout = layout
  gantt.config.scale_height = 40
  gantt.config.row_height = 40
  gantt.ext.zoom.init({ levels })
}
