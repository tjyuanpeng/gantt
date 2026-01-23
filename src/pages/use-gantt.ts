import type { Ref } from 'vue'
import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import { useConfigsStore } from './use-configs'
import { useDataStore } from './use-data'
import { useZoomStore } from './use-zoom'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

export const useGanttStore = defineStore('gantt', () => {
  const zoomStore = useZoomStore()
  const configsStore = useConfigsStore()
  const dataStore = useDataStore()

  const ganttRef = ref<HTMLElement | null>(null)
  const init = (container: Ref<HTMLElement | null>) => {
    configsStore.init()
    zoomStore.init()
    ganttRef.value = container.value
    gantt.init(ganttRef.value!)

    gantt.createDataProcessor({
      task: {
        async create(_data) {},
        async delete(_id) {},
        async update(data, id) {
          const found = dataStore.findDatumById(id)
          if (!found) {
            return
          }
          found.startDate = dayjs(data.start_date, 'DD-MM-YYYY HH:mm').startOf('day').format('YYYY-MM-DD HH:mm:ss')
          found.endDate = dayjs(data.end_date, 'DD-MM-YYYY HH:mm').endOf('day').format('YYYY-MM-DD HH:mm:ss')
        },
      },
      // Default value:{ "finish_to_start":"0", "start_to_start":"1", "finish_to_finish":"2", "start_to_finish":"3" }
      // finish_to_start - (string | number) - the target task can't start before the source task ends (but it may start later).
      // start_to_start - (string | number) - the target task can't start until the source task starts (but it may start later).
      // finish_to_finish - (string | number) - the target task can't end before the source task ends (but it may end later).
      // start_to_finish - (string | number) - the target task can't end before the source task starts (but it may end later).
      link: {
        async update(_data, _id) {},
        async create(data) {
          dataStore.links.push(data)
          const source = dataStore.findDatumById(data.source)
          const target = dataStore.findDatumById(data.target)
          if (['0', '1'].includes(data.type)) {
            target.preNodes ??= new Set()
            target.preNodes.add({ source: source.taskId, type: data.type })
          } else {
            target.postNodes ??= new Set()
            target.postNodes.add({ source: source.taskId, type: data.type })
          }
        },
        async delete(id) {
          const data = dataStore.links.find(link => link.id === id)
          dataStore.links.splice(dataStore.links.indexOf(data), 1)
          const source = dataStore.findDatumById(data.source)
          const target = dataStore.findDatumById(data.target)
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
    ganttRef,
    init,
    deinit,
  }
})
