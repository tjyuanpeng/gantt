import type { DatePickerProps, SelectEmits, SelectProps, TableInstance, TableProps } from '@falconix/fep'
import { defineStore } from 'pinia'
import { computed, reactive, ref } from 'vue'
import DateUtils from '../../gantt-common/utils/date'
import { useContextMenuStore } from './use-context-menu'
import { useStageStore } from './use-stage'

export const usePropsStore = defineStore('stageProps', () => {
  const stageStore = useStageStore()
  const contextMenuStore = useContextMenuStore()

  const datePickerProps = reactive<Partial<DatePickerProps>>({
    type: 'date',
    clearable: false,
    editable: false,
    valueFormat: DateUtils.datumDateFormat,
  })

  const innerValue = ref<any[]>()
  const open = ref(false)
  const memberProps = (row: any) => {
    const props = reactive<Partial<SelectProps> | Partial<SelectEmits>>({
      'multiple': true,
      'filterable': true,
      'collapseTags': true,
      'collapseTagsTooltip': true,
      'placeholder': '请选择负责人',
      'model-value': computed(() => (open.value ? innerValue.value : row.directors)?.map((i: any) => i.userId)),
      'onUpdate:model-value': (vs: string[]) => {
        console.log(innerValue.value, vs)
        innerValue.value = vs?.map((v: string) => ({ userId: v }))
      },
      'onVisible-change': (visible: boolean) => {
        open.value = visible
        if (visible) {
          innerValue.value = row.directors ?? []
        } else if (row.directors !== innerValue.value) {
          row.directors = innerValue.value
        }
      },
    })
    return props
  }

  let isEdting = false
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
      if (isEdting) {
        return false
      }
      if (scope.column.property === 'taskName' && scope.row.taskSource !== 1) {
        return false
      }
      if (scope.column.property === 'taskType' && scope.row.taskSource !== 1) {
        return false
      }
      return true
    },
    'afterEnterEdit': () => {
      isEdting = true
    },
    'afterExitEdit': () => {
      setTimeout(() => isEdting = false, 200)
    },
    'onRow-contextmenu': (row: any, _column: any, e: MouseEvent) => {
      contextMenuStore.hide()
      if (!stageStore.canEdit) {
        return
      }
      const isEditing = (e.target as HTMLElement)?.closest('.cell')?.classList.contains('cell-editing')
      if (isEditing) {
        return
      }
      e.preventDefault()
      contextMenuStore.tableRef?.setCurrentRow(row)
      contextMenuStore.show(e, row)
    },
  })

  return {
    tableProps,
    memberProps,
    datePickerProps,
  }
})
