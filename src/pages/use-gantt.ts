import type { ElSegmented } from '@falconix/fep'
import type { Ref } from 'vue'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import setConfigs from './configs'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

export const useGanttStore = defineStore('gantt', () => {
  const openAllTasks = () => gantt.batchUpdate(() => gantt.eachTask(task => gantt.open(task.id)))

  const attachEvent = () => {
    gantt.attachEvent('onAfterTaskDrag', (id, mode) => {
      console.log('# onAfterTaskDrag', id, mode)
    })
    gantt.attachEvent('onDataRender', () => {
      console.log('# onDataRender')
    })
    gantt.attachEvent('onGanttRender', () => {
      console.log('# onGanttRender')
    })
    gantt.attachEvent('onAfterLinkAdd', (id, link) => {
      console.log('# onAfterLinkAdd', id, link)
    })
  }

  const zoom = ref('day')
  const zoomOptions = ref([{ label: '日', value: 'day' }, { label: '周', value: 'week' }, { label: '月', value: 'month' }])
  const zoomProps = reactive<Partial<typeof ElSegmented>>({
    'modelValue': zoom,
    'onUpdate:modelValue': function (value: string) {
      console.log('# onUpdate:modelValue', value)
      zoom.value = value
    },
    'options': zoomOptions.value,
    'onChange': function (value: string) {
      gantt.ext.zoom.setLevel(value)
    },
  })

  const ganttRef = ref<HTMLElement | null>(null)
  const init = (container: Ref<HTMLElement | null>) => {
    ganttRef.value = container.value
    setConfigs()
    gantt.ext.zoom.setLevel(zoom.value)
    gantt.init(ganttRef.value!)
    attachEvent()
  }
  const deinit = () => {
    gantt.destructor()
    if (ganttRef.value) {
      ganttRef.value.innerHTML = ''
      ganttRef.value = null
    }
  }
  return {
    gantt,
    ganttRef,
    init,
    deinit,
    openAllTasks,
    zoomProps,
  }
})
