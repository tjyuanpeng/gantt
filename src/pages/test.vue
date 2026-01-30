<script setup lang="ts">
import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

const ganttRef = ref<HTMLElement | null>(null)

const ts: any[] = [
  // { id: 11, text: 'Project #1', type: 'project', progress: 0.6, open: true },
  { id: 12, text: 'Task #1', start_date: '2023-04-01', end_date: '2023-04-05', parent: 0, progress: 0.5, open: true },
  // { id: 13, text: 'Task #2', start_date: '03-04-2023', type: 'project', parent: 11, progress: 0.5, open: true },
  // { id: 14, text: 'Task #3', start_date: '02-04-2023', duration: 6, parent: 11, progress: 0.8, open: true },
  // { id: 15, text: 'Task #4', type: 'project', parent: 11, progress: 0.2, open: true },
  // { id: 17, text: 'Task #2.1', start_date: '03-04-2023', duration: 2, parent: 13, progress: 1, open: true },
  // { id: 18, text: 'Task #2.2', start_date: '06-04-2023', duration: 3, parent: 13, progress: 0.8, open: true },
  // { id: 19, text: 'Task #2.3', start_date: '10-04-2023', duration: 4, parent: 13, progress: 0.2, open: true },
  // { id: 20, text: 'Task #2.4', start_date: '10-04-2023', duration: 4, parent: 13, progress: 0, open: true },
  // { id: 21, text: 'Task #4.1', start_date: '03-04-2023', duration: 4, parent: 15, progress: 0.5, open: true },
  // { id: 22, text: 'Task #4.2', start_date: '03-04-2023', duration: 4, parent: 15, progress: 0.1, open: true },
]
const tasks = ref<any[]>([
])
// const ls: any[] = [
//   { id: 10, source: 11, target: 12, type: 1 },
//   { id: 11, source: 11, target: 13, type: 1 },
//   { id: 12, source: 11, target: 14, type: 1 },
//   { id: 13, source: 11, target: 15, type: 1 },
//   { id: 15, source: 13, target: 17, type: 1 },
//   { id: 17, source: 18, target: 19, type: 0 },
//   { id: 18, source: 19, target: 20, type: 0 },
//   { id: 19, source: 15, target: 21, type: 2 },
//   { id: 20, source: 15, target: 22, type: 2 },
//   { id: 21, source: 15, target: 23, type: 0 },
// ]
// const links = ref<any[]>([
// ])

onMounted(() => {
  tasks.value = ts.map((i) => {
    i.start_date = dayjs(i.start_date, 'YYYY-MM-DD').toDate()
    i.end_date = dayjs(i.end_date, 'YYYY-MM-DD').endOf('day').toDate()
    // const p = new Proxy(i, {
    //   get(target: any, key, receiver) {
    //     // console.log('# date get', key)
    //     return Reflect.get(target, key, receiver)
    //   },

    //   set(target, key, value, receiver) {
    //     if (/^start_date|end_date$/.test(key as string)) {
    //       // console.log('# date set', key, dayjs(value).format('YYYY-MM-DD HH:mm:ss'))
    //     } else if (key === 'progress') {
    //       console.log('# progress set', key, value)
    //     }
    //     return Reflect.set(target, key, value, receiver)
    //   },
    // })
    const t = reactive(i)

    watch(t, (val) => {
      console.log('watch task item', dayjs(val.start_date).format('YYYY-MM-DD HH:mm:ss'), dayjs(val.end_date).format('YYYY-MM-DD HH:mm:ss'))
    }, { deep: true })
    return t
  })
  // links.value = ls.map(i => reactive(i))
  gantt.init(ganttRef.value!)
  gantt.parse({
    tasks: tasks.value,
    // links: links.value,
  })
})
watch(tasks, () => {
  console.log('watch tasks', tasks.value)
}, { deep: true })
</script>

<template>
  <div ref="ganttRef" class="gantt" />
</template>

<style scoped>
.gantt {
  width: 100%;
  height: 400px;
}
</style>
