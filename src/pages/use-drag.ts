import { defineStore } from 'pinia'

interface DragResult {
  source: string
  target: string
  position: 'head' | 'body' | 'tail'
}

export const useDragStore = defineStore('ganttDrag', () => {
  let timer: number | undefined
  const startDrag = (e: any) => {
    return new Promise<DragResult>((resolve) => {
      const current = e.target.closest('tr')
      current.draggable = true

      const disableds: any[] = []
      const droppables: any[] = []
      const tid = current.querySelector('[data-task-id]')?.dataset.taskId
      for (const tr of [...e.target?.closest('tbody')?.querySelectorAll('tr') ?? []]) {
        if (tr === current || tid === tr.querySelector('[data-task-id]')?.dataset.parentId) {
          disableds.push(tr)
        } else {
          droppables.push(tr)
        }
      }

      let preview: HTMLTableRowElement | null = null
      const dragstart = (e: any) => {
        clearTimeout(timer)
        e.dataTransfer.effectAllowed = 'move'
        disableds.forEach((tr: Element) => tr.classList.add('drag-disabled'))

        preview = document.createElement('tr')
        preview.style.width = `${240}px`
        preview.style.height = `${current.getBoundingClientRect().height}px`
        preview.classList.add(...current.classList)
        preview.appendChild(current.children[0].cloneNode(true))
        preview.appendChild(current.children[1].cloneNode(true))
        e.target.closest('.el-table').appendChild(preview)
        e.dataTransfer.setDragImage(preview, 50, preview.offsetHeight / 2)
      }
      const drag = (e: any) => {
        const wrap = e.target.closest('.el-scrollbar__wrap')
        const rect = wrap.getBoundingClientRect() ?? {}
        if (e.clientY - rect.top < 25) {
          wrap.scrollTop -= 2
        } else if (rect.bottom - e.clientY < 25) {
          wrap.scrollTop += 2
        }
      }
      const dragover = (e: any) => {
        e.preventDefault()
        const tr = e.target.closest('tr')
        const rect = tr.getBoundingClientRect()
        const y = e.clientY - rect.top
        if (y < 15) {
          tr.classList.remove('dragover-tail', 'dragover-body')
          tr.classList.add('dragover-head')
        } else if (y >= 15 && y <= 35) {
          tr.classList.remove('dragover-head', 'dragover-tail')
          tr.classList.add('dragover-body')
        } else if (y > 35) {
          tr.classList.remove('dragover-head', 'dragover-body')
          tr.classList.add('dragover-tail')
        }
      }
      const dragleave = (e: any) => {
        e.preventDefault()
        const tr = e.target.closest('tr')
        tr.classList.remove('dragover-head', 'dragover-tail', 'dragover-body')
      }
      const drop = (e: any) => {
        const tr = e.target.closest('tr')
        tr.classList.remove('dragover-head', 'dragover-tail', 'dragover-body')
        const source = current.querySelector('[data-task-id]')?.dataset.taskId
        const target = tr.querySelector('[data-task-id]')?.dataset.taskId
        const rect = tr.getBoundingClientRect()
        const y = e.clientY - rect.top
        let position: 'head' | 'body' | 'tail' = 'body'
        if (y < 15) {
          position = 'head'
        } else if (y > 35) {
          position = 'tail'
        }
        resolve({ source, target, position })
      }
      const dragend = () => {
        disableds.forEach((tr: Element) => tr.classList.remove('drag-disabled'))
        current.draggable = false
        current.removeEventListener('dragstart', dragstart)
        current.removeEventListener('drag', drag)
        current.removeEventListener('dragend', dragend)
        droppables.forEach((tr: Element) => {
          tr.removeEventListener('dragover', dragover)
          tr.removeEventListener('dragleave', dragleave)
          tr.removeEventListener('drop', drop)
          tr.classList.remove('dragover-head', 'dragover-tail', 'dragover-body')
        })
        preview?.remove()
      }
      current.addEventListener('dragstart', dragstart)
      current.addEventListener('drag', drag)
      current.addEventListener('dragend', dragend)
      droppables.forEach((tr: Element) => {
        tr.addEventListener('dragover', dragover)
        tr.addEventListener('dragleave', dragleave)
        tr.addEventListener('drop', drop)
      })
      timer = setTimeout(dragend, 500)
    })
  }

  return {
    startDrag,
  }
})
