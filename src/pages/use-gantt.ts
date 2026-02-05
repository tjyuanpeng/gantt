import type { Ref } from 'vue'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import DateUilts from './date-utils'
import { useConfigsStore } from './use-configs'
import { useDataStore } from './use-data'
import { useZoomStore } from './use-zoom'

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
    // gantt.attachEvent('onBeforeLinkAdd', (id, link) => {
    //   console.log('onBeforeLinkAdd', id, link)
    //   for (const item of dataStore.links) {
    //     if ((item.source === link.source && item.target === link.target) || (item.source === link.target && item.target === link.source)) {
    //       return false
    //     }
    //   }
    //   return true
    // })
    gantt.createDataProcessor({
      task: {
        async create(_data) {},
        async delete(_id) {},
        async update(data, id) {
          const found = dataStore.findDatumById(id)
          if (!found) {
            return
          }
          found.startDate = DateUilts.toDatum(data.start_date).string()
          found.endDate = DateUilts.toDatum(data.end_date).end().string()
        },
      },
      // Default value:{ "finish_to_start":"0", "start_to_start":"1", "finish_to_finish":"2", "start_to_finish":"3" }
      // finish_to_start - (string | number) - the target task can't start before the source task ends (but it may start later).
      // start_to_start - (string | number) - the target task can't start until the source task starts (but it may start later).
      // finish_to_finish - (string | number) - the target task can't end before the source task ends (but it may end later).
      // start_to_finish - (string | number) - the target task can't end before the source task starts (but it may end later).
      // link: {
      //   async update(_data, _id) {},
      //   async create(data) {
      //     try {
      //       dataStore.links.push(data)
      //       const source = dataStore.findDatumById(data.source)!
      //       const target = dataStore.findDatumById(data.target)!
      //       source.postNodes ??= []
      //       source.postNodes.push(target.taskId)
      //       target.preNodes ??= []
      //       target.preNodes.push(source.taskId)
      //     } catch (error) {
      //       console.log('create link error', error)
      //     }
      //   },
      //   async delete(id) {
      //     try {
      //       const data = dataStore.links.find(link => link.id === id)
      //       dataStore.links.splice(dataStore.links.indexOf(data), 1)
      //       const source = dataStore.findDatumById(data.source)!
      //       const target = dataStore.findDatumById(data.target)!
      //       source.postNodes = source.postNodes?.filter((item: any) => item !== target.taskId)
      //       target.preNodes = target.preNodes?.filter((item: any) => item !== source.taskId)
      //     } catch (error) {
      //       console.log('delete link error', error)
      //     }
      //   },
      // },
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
