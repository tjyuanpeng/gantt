import type { Ref } from 'vue'
import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import { useConfigs } from './use-configs'
import { useGanttDataStore } from './use-data'
import { useZoom } from './use-zoom'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

export const useGantt = () => {
  const { init: initZoom } = useZoom()
  const { init: initConfigs } = useConfigs()
  const dataStore = useGanttDataStore()
  const openAllTasks = () => gantt.batchUpdate(() => gantt.eachTask(task => gantt.open(task.id)))

  const ganttRef = ref<HTMLElement | null>(null)
  const init = (container: Ref<HTMLElement | null>) => {
    ganttRef.value = container.value
    initConfigs()
    initZoom()
    gantt.init(ganttRef.value!)

    gantt.createDataProcessor({
      task: {
        async create(data) {
          console.log('# create task', data)
        },
        async update(data, id) {
          const found = dataStore.findDatumById(`${id}`)
          if (!found) {
            return
          }
          found.startDate = dayjs(data.start_date, 'DD-MM-YYYY HH:mm').startOf('day').format('YYYY-MM-DD HH:mm:ss')
          found.endDate = dayjs(data.end_date, 'DD-MM-YYYY HH:mm').endOf('day').format('YYYY-MM-DD HH:mm:ss')
        },
        async delete(id) {
          console.log('# delete task', id)
        },
      },
      link: {
        async create(data) {
          console.log('# create link', data)
        },
        async update(data, id) {
          console.log('# update link', data, id)
        },
        async delete(id) {
          console.log('# delete link', id)
        },
      },
    })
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
