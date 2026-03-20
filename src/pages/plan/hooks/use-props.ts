import type { DatePickerProps, ElSegmented, SelectProps, TableInstance, TableProps } from '@falconix/fep'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import { reactive, ref, watch } from 'vue'
import DateUtils from '../../gantt-common/utils/date'
import { useContextMenuStore } from './use-context-menu'
import { useDataStore } from './use-data'
import { useFullscreenStore } from './use-fullscreen'
import { useGanttStore } from './use-gantt'
import { useSnapshotStore } from './use-snapshot'

export const usePropsStore = defineStore('planProps', () => {
  const dataStore = useDataStore()
  const ganttStore = useGanttStore()
  const fullscreenStore = useFullscreenStore()
  const contextMenuStore = useContextMenuStore()
  const snapshotStore = useSnapshotStore()

  const zoom = ref('day')
  const zoomOptions = ref([{ label: '日', value: 'day' }, { label: '周', value: 'week' }, { label: '月', value: 'month' }])
  const zoomProps = reactive<Partial<typeof ElSegmented>>({
    'modelValue': zoom,
    'onUpdate:modelValue': (value: string) => zoom.value = value,
    'options': zoomOptions.value,
    'onChange': (value: string) => {
      gantt.ext.zoom.setLevel(value)
      gantt.render()
    },
  })

  const layout = ref('horizontal')
  const layoutOptions = ref([{ label: 'horizontal', value: 'horizontal' }, { label: 'vertical', value: 'vertical' }])
  const layoutProps = reactive<Partial<typeof ElSegmented>>({
    'modelValue': layout,
    'onUpdate:modelValue': (value: string) => layout.value = value,
    'options': layoutOptions.value,
  })

  const datePickerProps = reactive<Partial<DatePickerProps>>({
    type: 'date',
    clearable: false,
    editable: false,
    valueFormat: DateUtils.datumDateFormat,
  })

  const memberProps = reactive<Partial<SelectProps>>({
    multiple: true,
    filterable: true,
    collapseTags: true,
    collapseTagsTooltip: true,
    placeholder: '请选择负责人',
  })

  const tableIsEdting = ref(false)
  const prev = ref()
  watch(() => dataStore.edit, (v) => {
    if (!v) {
      tableIsEdting.value = false
      prev.value = undefined
    }
  })
  const tableProps = reactive<Partial<TableProps<any>> & Partial<TableInstance>>({
    'indent': 20,
    'border': true,
    'rowKey': 'taskId',
    'editTrigger': 'click',
    'defaultExpandAll': true,
    'highlightCurrentRow': true,
    'showOverflowTooltip': true,
    'allowDragLastColumn': false,
    'tooltipOptions': {
      'popper-style': {
        'max-width': '300px',
      },
    } as any,
    'beforeEnterEdit': (scope: any) => {
      if (tableIsEdting.value) {
        return false
      }
      if (scope.column.property === 'taskName' && scope.row.taskSource !== 1) {
        return false
      }
      if (scope.column.property === 'taskType' && scope.row.taskSource !== 1) {
        return false
      }
      if (dataStore.edit && scope.column.property === 'taskName') {
        prev.value = {
          taskId: scope.row.taskId,
          taskName: scope.row.taskName,
        }
      }
      return dataStore.edit
    },
    'afterEnterEdit': () => {
      tableIsEdting.value = true
    },
    'afterExitEdit': () => {
      if (prev.value) {
        const datum = dataStore.findDatum(prev.value.taskId)
        if (datum?.taskName?.trim() === '') {
          datum.taskName = prev.value.taskName
          ElMessage.error({ message: '名称不能为空', appendTo: fullscreenStore.appendTo })
          setTimeout(() => snapshotStore.popUndo(2))
        }
        prev.value = undefined
      }
      setTimeout(() => {
        tableIsEdting.value = false
      }, 200)
    },
    'onCurrent-change': (row: any) => {
      if (!row) {
        return
      }
      const isExisted = gantt.isTaskExists(row.taskId)
      if (!isExisted) {
        return
      }
      const task = gantt.getTask(row.taskId)
      gantt.selectTask(row.taskId)
      const pos = gantt.getTaskPosition(task)
      const p = gantt.getScrollState()
      const ganttWidth = gantt._getHorizontalScrollbar()?.$view?.clientWidth
      if (pos.left < p.x + 60 || pos.left > p.x + ganttWidth - 60) {
        gantt.scrollTo(pos.left - 60, null)
      }
    },
    'onRow-contextmenu': (row: any, _column: any, e: MouseEvent) => {
      contextMenuStore.hide()
      if (!dataStore.edit) {
        return
      }
      const isEditing = (e.target as HTMLElement)?.closest('.cell')?.classList.contains('cell-editing')
      if (isEditing) {
        return
      }
      e.preventDefault()
      ganttStore.tableRef?.setCurrentRow(row)
      contextMenuStore.show(e, row)
    },
    'onExpand-change': (row: any, expanded: any[]) => expanded ? gantt.open(row.taskId) : gantt.close(row.taskId),
  })

  return {
    zoom,
    zoomProps,
    layout,
    layoutProps,
    memberProps,
    datePickerProps,
    tableProps,
  }
})
