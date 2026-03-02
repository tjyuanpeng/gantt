interface DragResult {
  source: string
  target: string
  position: 'head' | 'body' | 'tail'
}

let timer: number | undefined
export const startDrag = (e: any) => {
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

    let preview: HTMLElement | null = null
    const dragstart = (e: any) => {
      clearTimeout(timer)
      e.dataTransfer.effectAllowed = 'move'
      disableds.forEach((tr: Element) => tr.classList.add('drag-disabled'))
      const dr = current.querySelector('.drag-handler').getBoundingClientRect()
      const wr = current.closest('.el-scrollbar__wrap').getBoundingClientRect()
      const pInner = document.createElement('div')
      pInner.style.height = `30px`
      pInner.style.opacity = '0.6'
      pInner.style.fontSize = '14px'
      pInner.style.color = '#50525c'
      pInner.style.lineHeight = '30px'
      pInner.style.paddingLeft = '12px'
      pInner.style.background = `#ebeef5`
      pInner.style.boxSizing = 'border-box'
      pInner.style.width = `${wr.width - current.children[0].getBoundingClientRect().width}px`
      pInner.innerHTML = current.children[1].textContent
      preview = document.createElement('div')
      preview.style.position = 'absolute'
      preview.style.left = `-9999px`
      preview.appendChild(pInner)
      ;(document.fullscreenElement ?? document.body).appendChild(preview)
      const xoffset = wr.width - current.children[0].getBoundingClientRect().width - wr.right + dr.right - dr.width + e.clientX - dr.left
      const yoffset = 15
      e.dataTransfer.setDragImage(preview, xoffset, yoffset)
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
