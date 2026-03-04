import { useDataStore } from '../hooks/use-data'
import { useStageStore } from '../hooks/use-stage'

const needRefreshProps = ['taskName', 'directors', 'status', 'startDate', 'endDate']
const proxyDatumTask = (datum: any) => {
  let timer: any = null
  return new Proxy(datum, {
    set(target: any, prop, value, receiver) {
      if (typeof prop === 'string' && needRefreshProps.includes(prop)) {
        clearTimeout(timer)
        timer = setTimeout(() => {
          const stageStore = useStageStore()
          const dataStore = useDataStore()
          const row = dataStore.findDatum(target.taskId)
          stageStore.saveTask(row)
        }, 100)
      }
      return Reflect.set(target, prop, value, receiver)
    },
  })
}

const proxyDataTree = (data: any[] = []) => {
  const list = []
  for (const item of data) {
    if (item.children) {
      item.children = proxyDataTree(item.children)
    }
    list.push(proxyDatumTask(item))
  }
  return list
}

export {
  proxyDataTree,
  proxyDatumTask,
}
