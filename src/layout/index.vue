<template>
  <el-container class="layout-container">
    <el-aside :width="sidebarWidth" class="layout-aside">
      <div class="logo">
        <img src="/logo.png" alt="政企慧通" class="logo-img" />
        <span v-if="!appStore.sidebarCollapsed" class="logo-text">政企慧通</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="appStore.sidebarCollapsed"
        :collapse-transition="false"
        router
        background-color="#001529"
        text-color="rgba(255,255,255,0.85)"
        active-text-color="#409eff"
        class="layout-menu"
      >
        <template v-for="item in menuList" :key="item.path">
          <el-menu-item v-if="!item.children" :index="item.path">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
          
          <el-sub-menu v-else :index="item.path">
            <template #title>
              <el-icon><component :is="item.icon" /></el-icon>
              <span>{{ item.title }}</span>
            </template>
            <el-menu-item 
              v-for="child in item.children" 
              :key="child.path" 
              :index="child.path"
            >
              {{ child.title }}
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
    </el-aside>
    
    <el-container class="layout-main">
      <el-header class="layout-header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="appStore.toggleSidebar()">
            <Fold v-if="!appStore.sidebarCollapsed" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/" class="breadcrumb">
            <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <div class="header-right">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索政策、企业、项目..."
            class="search-input"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-badge :value="0" class="header-badge">
            <el-icon class="header-icon" @click="goMessage"><Bell /></el-icon>
          </el-badge>

          <el-tag
            v-if="userStore.isLoggedIn && userStore.roleName"
            :type="roleTagType"
            size="small"
            effect="dark"
            class="role-tag"
          >
            {{ userStore.roleName }}
          </el-tag>

          <el-dropdown @command="handleCommand" class="user-dropdown">
            <div class="user-info">
              <el-avatar :size="32" src="">
                {{ (userStore.nickname || userStore.username || 'U').charAt(0).toUpperCase() }}
              </el-avatar>
              <span class="username" v-if="!appStore.sidebarCollapsed">
                {{ userStore.nickname || userStore.username || '游客' }}
              </span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile" v-if="userStore.isLoggedIn">
                  <el-icon><User /></el-icon>个人中心
                </el-dropdown-item>
                <el-dropdown-item command="login" v-else>
                  <el-icon><User /></el-icon>登录
                </el-dropdown-item>
                <el-dropdown-item command="register" v-if="!userStore.isLoggedIn">
                  <el-icon><Plus /></el-icon>注册
                </el-dropdown-item>
                <el-dropdown-item divided command="logout" v-if="userStore.isLoggedIn">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <el-main class="layout-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
      
      <el-footer class="layout-footer">
        <span>© 2026 政企慧通平台 | AI政企资源智能匹配系统</span>
      </el-footer>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/store/app'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

const searchKeyword = ref('')

const sidebarWidth = computed(() => appStore.sidebarCollapsed ? '64px' : '220px')

const activeMenu = computed(() => route.path)

const currentTitle = computed(() => route.meta.title || '')

// 全部菜单定义（key 用于权限匹配）
const allMenus = [
  { key: 'home', path: '/home', title: '首页', icon: 'HomeFilled', children: null },
  { key: 'matching', path: '/matching', title: '智能匹配', icon: 'MagicStick', children: null },
  { key: 'policy', path: '/policy', title: '政策库', icon: 'Document', children: null },
  { key: 'enterprise', path: '/enterprise', title: '企业库', icon: 'OfficeBuilding', children: null },
  { key: 'project', path: '/project', title: '招商项目', icon: 'Briefcase', children: null },
  { key: 'fund', path: '/fund', title: '投资机构', icon: 'Money', children: null },
  { key: 'industry', path: '/industry', title: '产业图谱', icon: 'Share', children: null },
  { key: 'message', path: '/message', title: '消息中心', icon: 'Bell', children: null },
  { key: 'profile', path: '/user', title: '个人中心', icon: 'User', children: null }
]

// 角色权限配置：每个角色可见的菜单 key 列表
// roleId: 1=管理员, 3=政府用户, 4=企业用户
const rolePermissions = {
  // 管理员：全部功能
  1: ['home', 'matching', 'policy', 'enterprise', 'project', 'fund', 'industry', 'message', 'profile'],
  // 企业用户：找政策、找项目、找投资；不显示企业库与产业图谱（政府规划视角）
  4: ['home', 'matching', 'policy', 'project', 'fund', 'message', 'profile'],
  // 政府用户：找企业、管项目、看图谱；不显示投资机构（非融资方）
  3: ['home', 'matching', 'policy', 'enterprise', 'project', 'industry', 'message', 'profile']
}

// 当前角色允许的菜单 key
const allowedKeys = computed(() => {
  // 未登录时为演示模式，展示全部菜单（不含个人中心）
  if (!userStore.isLoggedIn) {
    return allMenus.map(m => m.key).filter(k => k !== 'profile')
  }
  return rolePermissions[userStore.roleId] || rolePermissions[4]
})

// 根据角色过滤后的菜单
const menuList = computed(() => {
  return allMenus.filter(item => allowedKeys.value.includes(item.key))
})

// 角色标签颜色
const roleTagType = computed(() => {
  if (userStore.roleId === 1) return 'danger'
  if (userStore.roleId === 3) return 'success'
  return 'primary'
})

function handleSearch() {
  if (searchKeyword.value) {
    router.push({ path: '/policy', query: { keyword: searchKeyword.value } })
  }
}

function goMessage() {
  router.push('/message')
}

function handleCommand(command) {
  switch (command) {
    case 'profile':
      router.push('/user')
      break
    case 'login':
      router.push('/login')
      break
    case 'register':
      router.push('/register')
      break
    case 'logout':
      userStore.logout()
      router.push('/login')
      ElMessage.success('已退出登录')
      break
  }
}
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;
  
  .layout-aside {
    background-color: #001529;
    transition: width 0.3s;
    overflow: hidden;
    
    .logo {
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.05);
      
      .logo-img {
        width: 32px;
        height: 32px;
      }
      
      .logo-text {
        margin-left: 10px;
        color: #fff;
        font-size: 18px;
        font-weight: bold;
        white-space: nowrap;
      }
    }
    
    .layout-menu {
      border-right: none;
      height: calc(100vh - 60px);
    }
  }
  
  .layout-main {
    display: flex;
    flex-direction: column;
    
    .layout-header {
      background: #fff;
      border-bottom: 1px solid #e8e8e8;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      
      .header-left {
        display: flex;
        align-items: center;
        
        .collapse-btn {
          font-size: 20px;
          cursor: pointer;
          margin-right: 20px;
        }
        
        .breadcrumb {
          font-size: 14px;
        }
      }
      
      .header-right {
        display: flex;
        align-items: center;
        gap: 20px;

        .search-input {
          width: 300px;
        }

        .role-tag {
          flex-shrink: 0;
          font-weight: 600;
          letter-spacing: 1px;
        }
        
        .header-icon {
          font-size: 20px;
          cursor: pointer;
          color: #666;
          
          &:hover {
            color: #409eff;
          }
        }
        
        .user-dropdown {
          .user-info {
            display: flex;
            align-items: center;
            cursor: pointer;
            gap: 8px;
            
            .username {
              font-size: 14px;
              color: #333;
            }
          }
        }
      }
    }
    
    .layout-content {
      background-color: #f0f2f5;
      padding: 20px;
      overflow-y: auto;
    }
    
    .layout-footer {
      background: #fff;
      border-top: 1px solid #e8e8e8;
      text-align: center;
      color: #999;
      font-size: 12px;
      line-height: 40px;
      padding: 0;
    }
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
