import mitt from 'mitt'

/**
 * 事件总线。Vue 2 用 `new Vue()` 充当 EventBus（$on/$off/$emit），
 * Vue 3 移除了实例事件 API，改用轻量的 mitt。
 * 事件负载目前只有侧边栏折叠的 collapse。
 */
type Events = {
  collapse: boolean
}

export const bus = mitt<Events>()
