import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import Layout from '@/layout/index.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '数据看板', icon: 'DataLine' }
      },
      {
        path: 'realtime',
        name: 'Realtime',
        component: () => import('@/views/Realtime.vue'),
        meta: { title: '实时监控', icon: 'Monitor' }
      },
      {
        path: 'energy-consumption',
        name: 'EnergyConsumption',
        component: () => import('@/views/EnergyConsumption.vue'),
        meta: { title: '能耗数据', icon: 'TrendCharts' }
      },
      {
        path: 'buildings',
        name: 'Buildings',
        component: () => import('@/views/Buildings.vue'),
        meta: { title: '建筑管理', icon: 'OfficeBuilding' }
      },
      {
        path: 'meters',
        name: 'Meters',
        component: () => import('@/views/Meters.vue'),
        meta: { title: '电表管理', icon: 'Odometer' }
      },
      {
        path: 'campus',
        name: 'Campus',
        component: () => import('@/views/Campus.vue'),
        meta: { title: '校区管理', icon: 'School' }
      },
      {
        path: 'alarms',
        name: 'Alarms',
        component: () => import('@/views/Alarms.vue'),
        meta: { title: '告警管理', icon: 'Bell' }
      },
      {
        path: 'alarm-rules',
        name: 'AlarmRules',
        component: () => import('@/views/AlarmRules.vue'),
        meta: { title: '告警规则', icon: 'Setting' }
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/Users.vue'),
        meta: { title: '用户管理', icon: 'User', requireAdmin: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  if (to.path === '/login') {
    if (userStore.token) {
      next('/')
    } else {
      next()
    }
  } else {
    if (!userStore.token) {
      next('/login')
    } else {
      if (to.meta.requireAdmin && !userStore.isAdmin) {
        ElMessage.error('无权限访问')
        next(from.path)
      } else {
        next()
      }
    }
  }
})

export default router
