import type { Ref } from 'vue'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'

export const useGanttStore = defineStore('gantt', () => {
  const openAllTasks = () => gantt.batchUpdate(() => gantt.eachTask(task => gantt.open(task.id)))

  const attachEvent = () => {
    gantt.attachEvent('onAfterTaskDrag', (id, mode) => {
      console.log('# onAfterTaskDrag', id, mode)
    })
    gantt.attachEvent('onTaskSelected', (id) => {
      console.log('# onTaskSelected', id)
    })
    gantt.attachEvent('onTaskOpened', (id) => {
      console.log('# onTaskOpened', id)
    })
    gantt.attachEvent('onTaskClosed', (id) => {
      console.log('# onTaskClosed', id)
    })
    gantt.attachEvent('onDataRender', () => {
      console.log('# onDataRender')
    })
    gantt.attachEvent('onGanttRender', () => {
      console.log('# onGanttRender')
    })
    gantt.attachEvent('onAfterLinkAdd', () => {
    })
  }

  const containerRef = ref<HTMLElement | null>(null)
  const init = (container: Ref<HTMLElement | null>) => {
    containerRef.value = container.value
    gantt.config.layout = {
      rows: [
        {
          cols: [
            { view: 'timeline', scrollX: 'scrollHor', scrollY: 'scrollVer' },
            { view: 'scrollbar', id: 'scrollVer' },
          ],
        },
        { view: 'scrollbar', id: 'scrollHor', height: 20 },
      ],
    }
    gantt.config.scale_height = 40
    gantt.config.row_height = 40
    gantt.init(containerRef.value!)
    attachEvent()
  }
  const deinit = () => {
    gantt.destructor()
    if (containerRef.value) {
      containerRef.value.innerHTML = ''
      containerRef.value = null
    }
  }
  return {
    gantt,
    init,
    deinit,
    openAllTasks,
  }
})
