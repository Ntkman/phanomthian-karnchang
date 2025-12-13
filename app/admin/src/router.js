import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from './components/LoginPage.vue'
import MainLayout from './components/MainLayout.vue'

const routes = [
  { path: '/', component: LoginPage },
  { path: '/main', component: MainLayout },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 🔐 Navigation Guard
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token")

  // ถ้าไปหน้า /main แต่ยังไม่ login → กลับไปหน้า Login
  if (to.path === '/main' && !token) {
    next('/')
  } 
  // ถ้า login แล้ว แต่พยายามกลับไปหน้า login → ส่งไป /main
  else if (to.path === '/' && token) {
    next('/main')
  }
  else {
    next()
  }
})

export default router