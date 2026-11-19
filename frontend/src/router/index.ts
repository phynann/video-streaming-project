import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import BrowseView from '../views/BrowseView.vue'
import DetailView from '../views/DetailView.vue'
import WatchView from '../views/WatchView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import MyListView from '../views/MyListView.vue'
import AdminView from '../views/AdminView.vue'
import { useAuth } from '../composables/useAuth'
import type { UserRole } from '../types/auth'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/browse', name: 'browse', component: BrowseView },
  { path: '/title/:id', name: 'detail', component: DetailView },
  { path: '/watch/:id', name: 'watch', component: WatchView, meta: { roles: ['member', 'admin'] } },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/register', name: 'register', component: RegisterView },
  { path: '/my-list', name: 'my-list', component: MyListView, meta: { roles: ['member'] } },
  { path: '/admin', name: 'admin', component: AdminView, meta: { roles: ['admin'] } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  const allowedRoles = to.meta.roles as UserRole[] | undefined
  if (!allowedRoles) return true

  const { currentUser } = useAuth()
  if (!currentUser.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (!allowedRoles.includes(currentUser.value.role)) {
    return { name: 'home' }
  }

  return true
})

export default router
