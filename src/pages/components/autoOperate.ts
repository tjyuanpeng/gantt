import type { DirectiveBinding, VNode } from 'vue'
import { nextTick } from 'vue'

const autoOperate = {
  mounted(el: HTMLElement, _binding: DirectiveBinding, _vnode: VNode) {
    nextTick(() => {
      if (el.classList.contains('el-input')) {
        const input = el.querySelector<HTMLInputElement>('.el-input__inner')
        if (input) {
          input.focus()
          input.select()
        }
      } else if (el.classList.contains('el-select')) {
        const trigger = el.querySelector<HTMLDivElement>('.el-tooltip__trigger')
        if (trigger) {
          trigger.focus()
          trigger.dispatchEvent(new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
          }))
        }
      } else if (el.children && el.children?.[0]?.classList.contains('el-date-editor')) {
        const trigger = el.querySelector<HTMLInputElement>('input')
        if (trigger) {
          trigger.focus()
          trigger.dispatchEvent(new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
          }))
        }
      }
    })
  },
}

export default autoOperate
