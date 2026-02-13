import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'

export const usePropsStore = defineStore('ganttProps', () => {
  const zoom = ref('day')
  const zoomOptions = ref([{ label: '日', value: 'day' }, { label: '周', value: 'week' }, { label: '月', value: 'month' }])
  const zoomProps = reactive<Partial<typeof ElSegmented>>({
    'modelValue': zoom,
    'onUpdate:modelValue': (value: string) => zoom.value = value,
    'options': zoomOptions.value,
    'onChange': (value: string) => {
      gantt.ext.zoom.setLevel(value)
      gantt.render()
    },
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
    zoomProps,
    layout,
    layoutProps,
  }
})
