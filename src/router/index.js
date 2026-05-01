import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import ExamAssistant from '../views/ExamAssistant.vue'
import TaskBreakdown from '../views/TaskBreakdown.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/exam-assistant',
    name: 'ExamAssistant',
    component: ExamAssistant
  },
  {
    path: '/task-breakdown',
    name: 'TaskBreakdown',
    component: TaskBreakdown
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
