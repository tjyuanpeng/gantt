import { defineStore } from 'pinia'

export const useDragStore = defineStore('ganttDrag', () => {
  let timer: number | undefined
  const startDrag = (e: any) => {
    return new Promise<{ source: string, target: string, head: boolean }>((resolve) => {
      const current = e.target.closest('tr')
      current.draggable = true
      const trs = [...(e.target as HTMLElement)?.closest('tbody')?.querySelectorAll('tr') ?? []].filter(tr => tr !== current)
      let preview: HTMLTableRowElement | null = null

      const dragstart = (e: any) => {
        clearTimeout(timer)
        e.dataTransfer.effectAllowed = 'move'
        current.classList.add('dragging')
        preview = document.createElement('tr')
        preview.style.width = `${240}px`
        preview.style.height = `${current.getBoundingClientRect().height}px`
        preview.classList.add(...current.classList)
        preview.appendChild(current.children[0].cloneNode(true))
        preview.appendChild(current.children[1].cloneNode(true))
        e.target.closest('.el-table').appendChild(preview)
        e.dataTransfer.setDragImage(preview, preview.offsetWidth / 2, preview.offsetHeight / 2)
      }
      const drag = (e: any) => {
        const rect = e.target.closest('.el-scrollbar')?.getBoundingClientRect() ?? {}
        const wrap = e.target.closest('.el-scrollbar__wrap') ?? {}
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
        const head = (e.clientY - rect.top) < rect.height / 2
        tr.classList.add(head ? 'dragover-head' : 'dragover-tail')
      }
      const dragleave = (e: any) => {
        e.preventDefault()
        const tr = e.target.closest('tr')
        tr.classList.remove('dragover-head', 'dragover-tail')
      }
      const drop = (e: any) => {
        const tr = e.target.closest('tr')
        tr.classList.remove('dragover-head', 'dragover-tail')
        const source = current.querySelector('[data-task-id]')?.dataset.taskId
        const target = tr.querySelector('[data-task-id]')?.dataset.taskId
        const rect = tr.getBoundingClientRect()
        const head = (e.clientY - rect.top) < rect.height / 2
        resolve({ source, target, head })
      }
      const dragend = () => {
        current.classList.remove('dragging')
        current.draggable = false
        current.removeEventListener('dragstart', dragstart)
        current.removeEventListener('drag', drag)
        current.removeEventListener('dragend', dragend)
        trs.forEach((tr: any) => {
          tr.removeEventListener('dragover', dragover)
          tr.removeEventListener('dragleave', dragleave)
          tr.removeEventListener('drop', drop)
        })
        preview?.remove()
      }
      current.addEventListener('dragstart', dragstart)
      current.addEventListener('drag', drag)
      current.addEventListener('dragend', dragend)
      trs.forEach((tr: any) => {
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
