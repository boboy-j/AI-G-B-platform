import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false, hidden: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/register/index.vue'),
    meta: { title: '注册', requiresAuth: false, hidden: true }
  },
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/home/index.vue'),
        meta: { title: '首页', icon: 'HomeFilled', requiresAuth: false, roles: [1, 3, 4] }
      },
      {
        path: 'policy',
        name: 'Policy',
        component: () => import('@/views/policy/index.vue'),
        meta: { title: '政策库', icon: 'Document', requiresAuth: false, roles: [1, 3, 4] }
      },
      {
        path: 'policy/detail/:id',
        name: 'PolicyDetail',
        component: () => import('@/views/policy/detail.vue'),
        meta: { title: '政策详情', icon: 'Document', requiresAuth: false, hidden: true, roles: [1, 3, 4] }
      },
      {
        path: 'enterprise',
        name: 'Enterprise',
        component: () => import('@/views/enterprise/index.vue'),
        meta: { title: '企业库', icon: 'OfficeBuilding', requiresAuth: false, roles: [1, 3] }
      },
      {
        path: 'enterprise/detail/:id',
        name: 'EnterpriseDetail',
        component: () => import('@/views/enterprise/detail.vue'),
        meta: { title: '企业详情', icon: 'OfficeBuilding', requiresAuth: false, hidden: true, roles: [1, 3] }
      },
      {
        path: 'project',
        name: 'Project',
        component: () => import('@/views/project/index.vue'),
        meta: { title: '招商项目', icon: 'Briefcase', requiresAuth: false, roles: [1, 3, 4] }
      },
      {
        path: 'project/detail/:id',
        name: 'ProjectDetail',
        component: () => import('@/views/project/detail.vue'),
        meta: { title: '项目详情', icon: 'Briefcase', requiresAuth: false, hidden: true, roles: [1, 3, 4] }
      },
      {
        path: 'fund',
        name: 'Fund',
        component: () => import('@/views/fund/index.vue'),
        meta: { title: '投资机构', icon: 'Money', requiresAuth: false, roles: [1, 4] }
      },
      {
        path: 'fund/detail/:id',
        name: 'FundDetail',
        component: () => import('@/views/fund/detail.vue'),
        meta: { title: '机构详情', icon: 'Money', requiresAuth: false, hidden: true, roles: [1, 4] }
      },
      {
        path: 'matching',
        name: 'Matching',
        component: () => import('@/views/matching/index.vue'),
        meta: { title: '智能匹配', icon: 'MagicStick', requiresAuth: false, roles: [1, 3, 4] }
      },
      {
        path: 'industry',
        name: 'Industry',
        component: () => import('@/views/industry/index.vue'),
        meta: { title: '产业图谱', icon: 'Share', requiresAuth: false, roles: [1, 3] }
      },
      {
        path: 'message',
        name: 'Message',
        component: () => import('@/views/message/index.vue'),
        meta: { title: '消息中心', icon: 'Bell', requiresAuth: true }
      },
      {
        path: 'favorite',
        name: 'Favorite',
        component: () => import('@/views/favorite/index.vue'),
        meta: { title: '我的收藏', icon: 'Star', requiresAuth: true, hidden: true }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/index.vue'),
        meta: { title: '个人中心', icon: 'User', requiresAuth: true, hidden: true }
      },
      {
        path: 'user',
        name: 'UserCenter',
        component: () => import('@/views/profile/index.vue'),
        meta: { title: '个人中心', icon: 'User', requiresAuth: true, hidden: true }
      }
    ]
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '404', requiresAuth: false, hidden: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  if (to.meta.title) {
    document.title = `${to.meta.title} - 政企慧通平台`
  }

  // 角色权限校验：仅在用户已登录时生效（未登录为演示模式，可自由浏览）
  if (to.meta.roles && to.meta.roles.length > 0 && userStore.isLoggedIn) {
    const rid = userStore.roleId
    if (rid && !to.meta.roles.includes(rid)) {
      ElMessage.warning('当前角色无权访问该页面')
      next('/home')
      return
    }
  }

  next()
})

export default router
