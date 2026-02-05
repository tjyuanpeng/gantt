import type { ZoomLevel } from 'dhtmlx-gantt'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'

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
          return `${gantt.date.date_to_str('%m-%d')(date)} ~ ${gantt.date.date_to_str('%m-%d')(endDate)}`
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

export const useZoomStore = defineStore('ganttZoom', () => {
  const zoom = ref('day')
  const options = ref([{ label: '日', value: 'day' }, { label: '周', value: 'week' }, { label: '月', value: 'month' }])
  const props = reactive<Partial<typeof ElSegmented>>({
    'modelValue': zoom,
    'onUpdate:modelValue': (value: string) => zoom.value = value,
    'options': options.value,
    'onChange': (value: string) => gantt.ext.zoom.setLevel(value),
  })

  const layout = ref('horizontal')
  const layoutOptions = ref([{ label: 'horizontal', value: 'horizontal' }, { label: 'vertical', value: 'vertical' }])
  const layoutProps = reactive<Partial<typeof ElSegmented>>({
    'modelValue': layout,
    'onUpdate:modelValue': (value: string) => layout.value = value,
    'options': layoutOptions.value,
  })

  return {
    zoom,
    options,
    props,
    init: () => {
      gantt.ext.zoom.init({ levels })
    },
    layout,
    layoutProps,
  }
})
