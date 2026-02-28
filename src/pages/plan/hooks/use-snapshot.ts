import type { WatchHandle } from 'vue'
import { gantt } from 'dhtmlx-gantt'
import { create, reverse } from 'jsondiffpatch'
import { defineStore } from 'pinia'
import { ref, toRaw, watch } from 'vue'
import { proxyDatumTask } from '../utils/proxy'
import { useDataStore } from './use-data'
import { usePlanStore } from './use-plan'

const differ = create({
  objectHash: (obj: any, index?: number) => {
    return obj.userId ?? obj.taskId ?? `array_index_${index}`
  },
  arrays: {
    detectMove: true, // 检测移动（推荐）
  },
})
const raw = (v: any) => JSON.parse(JSON.stringify(toRaw(v)))
const walkTree = (nodes: any[] = []) => {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    nodes[i] = proxyDatumTask(node)
    if (node.children && node.children.length) {
      walkTree(node.children)
    }
  }
  return nodes
}

export const useSnapshotStore = defineStore('planSnapshot', () => {
  const planStore = usePlanStore()
  const dataStore = useDataStore()
  const undoStack = ref<any[]>([])
  const redoStack = ref<any[]>([])

  let skip = false
  let prev: any
  const undo = () => {
    const delta = undoStack.value.pop()
    if (!delta) {
      return
    }
    redoStack.value.push(delta)
    const current = raw(planStore.plan.projectTaskList)
    const next = differ.patch(current, reverse(delta)) as any[]
    prev = raw(next)
    skip = true
    planStore.plan.projectTaskList = walkTree(next)
    setTimeout(() => skip = false)
  }
  const redo = () => {
    const delta = redoStack.value.pop()
    if (!delta) {
      return
    }
    undoStack.value.push(delta)
    const current = raw(planStore.plan.projectTaskList)
    const next = differ.patch(current, delta) as any[]
    prev = raw(next)
    skip = true
    planStore.plan.projectTaskList = walkTree(next)
    setTimeout(() => skip = false)
  }
  const clear = () => {
    prev = raw(planStore.plan.projectTaskList)
    undoStack.value.length = 0
    redoStack.value.length = 0
  }
  const save = () => {
    if (skip) {
      return
    }
    const current = raw(planStore.plan.projectTaskList)
    const delta = differ.diff(prev, current)
    prev = current
    if (!delta) {
      return
    }
    undoStack.value.push(delta)
    if (undoStack.value.length > 5) {
      undoStack.value.shift()
    }
    redoStack.value.length = 0
  }

  let stop: WatchHandle
  watch(() => dataStore.edit, (v, _o, onCleanup) => {
    if (v) {
      prev = raw(planStore.plan.projectTaskList)
      stop = watch(() => planStore.plan.projectTaskList, () => {
        if (!gantt.getState().drag_id) {
          save()
        }
      }, { deep: true, flush: 'post' })
    } else {
      stop?.()
      clear()
    }
    onCleanup(() => stop?.())
  }, { flush: 'sync' })

  return {
    undoStack,
    redoStack,
    undo,
    redo,
    clear,
  }
})
