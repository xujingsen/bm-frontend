<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SwitchButton } from '@element-plus/icons-vue'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const navItems = computed(() => {
  const items = [{ path: '/students', label: '报名列表' }]
  if (auth.isAdmin) {
    items.push({ path: '/users', label: '员工账号' })
  }
  return items
})

function logout() {
  auth.logout()
  router.replace('/login')
}
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="topbar-inner">
        <router-link to="/" class="brand">
          <span class="brand-mark">西</span>
          <span class="brand-copy">
            <strong>西点科技招生报名系统</strong>
            <small>WESTPOINT TECH ADMISSION</small>
          </span>
        </router-link>

        <nav class="main-nav" aria-label="主导航">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="nav-link"
            :class="{ active: route.path === item.path }"
          >
            {{ item.label }}
          </router-link>
        </nav>

        <div class="account-area">
          <div class="account-copy">
            <strong>{{ auth.user?.displayName }}</strong>
            <span>{{ auth.roleLabel }}</span>
          </div>
          <button class="logout-button" type="button" title="退出登录" @click="logout">
            <el-icon><SwitchButton /></el-icon>
          </button>
        </div>
      </div>
    </header>

    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

