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
          // Default value:{ "finish_to_start":"0", "start_to_start":"1", "finish_to_finish":"2", "start_to_finish":"3" }
          // finish_to_start - (string | number) - the target task can't start before the source task ends (but it may start later).
          // start_to_start - (string | number) - the target task can't start until the source task starts (but it may start later).
          // finish_to_finish - (string | number) - the target task can't end before the source task ends (but it may end later).
          // start_to_finish - (string | number) - the target task can't end before the source task starts (but it may end later).
          console.log('# create link', data)
          dataStore.links.push(data)
          const source = dataStore.findDatumById(data.source)
          const target = dataStore.findDatumById(data.target)
          source.preNodes ??= new Set()
          target.preNodes ??= new Set()
          source.postNodes ??= new Set()
          target.postNodes ??= new Set()
          if (['0', '1'].includes(data.type)) {
            target.preNodes.add({ source: source.taskId, type: data.type })
          } else {
            target.postNodes.add({ source: source.taskId, type: data.type })
          }
        },
        async update(data, id) {
          console.log('# update link', data, id)
          const found = dataStore.links.find(link => link.id === id)
          if (!found) {
            return
          }
          Object.assign(found, data)
        },
        async delete(id) {
          console.log('# delete link', id)
          try {
            const data = dataStore.links.find(link => link.id === id)
            dataStore.links.splice(dataStore.links.indexOf(data), 1)
            const source = dataStore.findDatumById(data.source as string)
            const target = dataStore.findDatumById(data.target as string)
            if (['0', '1'].includes(data.type)) {
              target.preNodes.forEach((item: any) => {
                if (item.taskId === source.source && item.type === data.type) {
                  target.preNodes.delete(item)
                }
              })
            } else {
              target.postNodes.forEach((item: any) => {
                if (item.taskId === source.source && item.type === data.type) {
                  target.preNodes.delete(item)
                }
              })
            }
          } catch (error) {
            console.log('# delete link error', error)
          }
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
