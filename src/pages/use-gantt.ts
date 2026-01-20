import type { Ref } from 'vue'
import { gantt } from 'dhtmlx-gantt'
import { useConfigs } from './use-configs'
import { useZoom } from './use-zoom'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

export const useGantt = () => {
  const { init: initZoom } = useZoom()
  const { init: initConfigs } = useConfigs()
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

  const ganttRef = ref<HTMLElement | null>(null)
  const init = (container: Ref<HTMLElement | null>) => {
    ganttRef.value = container.value
    initConfigs()
    initZoom()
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
  }
}
