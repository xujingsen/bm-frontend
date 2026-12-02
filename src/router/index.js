import { createRouter, createWebHistory } from 'vue-router'
import { homeForRole } from '../stores/auth'
import AppLayout from '../layouts/AppLayout.vue'
import LoginView from '../views/LoginView.vue'
import StudentFormView from '../views/StudentFormView.vue'
import StudentListView from '../views/StudentListView.vue'
import EmployeeAccountsView from '../views/EmployeeAccountsView.vue'

function storedRole() {
  try {
    return JSON.parse(localStorage.getItem('recruitment_user') || 'null')?.role || ''
  } catch {
    return ''
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/apply'
    },
    {
      path: '/apply',
      name: 'apply',
      component: StudentFormView
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/students',
      component: AppLayout,
      meta: { roles: ['ADMIN', 'EMPLOYEE'] },
      children: [
        {
          path: '',
          name: 'students',
          component: StudentListView
        },
        {
          path: '/users',
          name: 'employee-accounts',
          component: EmployeeAccountsView,
          meta: { roles: ['ADMIN'] }
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})

router.beforeEach((to) => {
  const token = localStorage.getItem('recruitment_token')
  const role = storedRole()

  if (to.name === 'login') {
    return token && role ? homeForRole(role) : true
  }
  if (to.name === 'apply' || to.path === '/') {
    return true
  }
  if (!token || !role) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  const roleRules = to.matched
    .map((record) => record.meta.roles)
    .filter(Boolean)
  if (roleRules.some((roles) => !roles.includes(role))) {
    return homeForRole(role)
  }
  return true
})

export default router

