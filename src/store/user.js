import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { loginApi, getUserInfoApi, logoutApi } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const userInfo = ref(null)

  const isLoggedIn = computed(() => !!token.value)
  const userId = computed(() => userInfo.value?.userId || null)
  const username = computed(() => userInfo.value?.username || '')
  const nickname = computed(() => userInfo.value?.nickname || userInfo.value?.username || '')
  const roleId = computed(() => userInfo.value?.roleId || null)
  const roleName = computed(() => userInfo.value?.roleName || '')
  const userType = computed(() => userInfo.value?.userType || null)
  const userTypeText = computed(() => userInfo.value?.userTypeText || '')
  const enterpriseName = computed(() => userInfo.value?.enterpriseName || '')

  async function login(loginKey, password) {
    try {
      // Github发布版：调用mock API，任意账号密码均可登录
      const res = await loginApi({ phone: loginKey, password })
      if (res.code === 200) {
        token.value = res.data.token
        userInfo.value = res.data.userInfo
        return { success: true, data: res.data }
      }
      return { success: false, message: res.message }
    } catch (error) {
      return { success: false, message: error.message || '登录失败' }
    }
  }
  
  async function fetchUserInfo() {
    try {
      const res = await getUserInfoApi()
      if (res.code === 200) {
        userInfo.value = res.data
        return true
      }
      return false
    } catch (error) {
      return false
    }
  }
  
  async function logout() {
    try {
      await logoutApi()
    } catch (e) {}
    token.value = ''
    userInfo.value = null
  }
  
  function setToken(newToken) {
    token.value = newToken
  }
  
  return {
    token,
    userInfo,
    isLoggedIn,
    userId,
    username,
    nickname,
    roleId,
    roleName,
    userType,
    userTypeText,
    enterpriseName,
    login,
    fetchUserInfo,
    logout,
    setToken
  }
}, {
  persist: {
    key: 'zhgd_user',
    storage: localStorage,
    paths: ['token', 'userInfo']
  }
})
