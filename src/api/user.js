import { mockResponse } from '@/mock'

// 三类用户的模拟数据（按 loginKey 区分角色权限）
// roleId: 1=管理员, 3=政府用户, 4=企业用户
const mockUsers = {
  admin: {
    userId: 1,
    username: 'admin',
    phone: '13800000001',
    nickname: '系统管理员',
    email: 'admin@zhengqi-huitong.com',
    avatar: '',
    roleId: 1,
    roleName: '管理员',
    userType: 1,
    userTypeText: '管理员',
    enterpriseId: null,
    enterpriseName: null
  },
  enterprise: {
    userId: 4,
    username: 'enterprise',
    phone: '13800000004',
    nickname: '王企业',
    email: 'enterprise@zhengqi-huitong.com',
    avatar: '',
    roleId: 4,
    roleName: '企业用户',
    userType: 2,
    userTypeText: '企业用户',
    enterpriseId: 1,
    enterpriseName: '深圳智芯半导体有限公司'
  },
  government: {
    userId: 3,
    username: 'government',
    phone: '13800000003',
    nickname: '李政府',
    email: 'government@zhengqi-huitong.com',
    avatar: '',
    roleId: 3,
    roleName: '政府用户',
    userType: 3,
    userTypeText: '政府用户',
    enterpriseId: null,
    enterpriseName: '深圳市投资促进局'
  }
}

// 根据 loginKey 匹配用户，默认返回企业用户
function resolveMockUser(loginKey) {
  const key = String(loginKey || '').toLowerCase()
  if (key.includes('admin')) return mockUsers.admin
  if (key.includes('government') || key.includes('gov')) return mockUsers.government
  if (key.includes('enterprise')) return mockUsers.enterprise
  // 默认按手机号尾部判断，方便演示
  if (key === '13800000001') return mockUsers.admin
  if (key === '13800000003') return mockUsers.government
  return mockUsers.enterprise
}

// 假登录：任意账号密码都能登录，按账号返回对应角色
export function loginApi(data) {
  const loginKey = data?.phone || data?.username || data?.loginKey || ''
  const user = resolveMockUser(loginKey)
  const token = 'mock-jwt-token-' + user.roleId + '-' + Date.now()
  const refreshToken = 'mock-refresh-token-' + user.roleId + '-' + Date.now()
  return mockResponse({
    code: 200,
    message: '登录成功',
    data: {
      token,
      refreshToken,
      userInfo: { ...user }
    }
  })
}

export function registerApi(data) {
  return mockResponse({
    code: 200,
    message: '注册成功',
    data: { userId: Math.floor(Math.random() * 1000) + 100 }
  })
}

export function logoutApi() {
  return mockResponse({ code: 200, message: '退出成功', data: true })
}

// 从 token 中解析 roleId，返回对应角色用户（用于刷新后恢复会话）
function resolveUserByToken() {
  try {
    const token = JSON.parse(localStorage.getItem('zhgd_user') || '{}')?.token || ''
    const match = /mock-jwt-token-(\d)-/.exec(token)
    if (match) {
      const roleId = Number(match[1])
      if (roleId === 1) return mockUsers.admin
      if (roleId === 3) return mockUsers.government
      if (roleId === 4) return mockUsers.enterprise
    }
  } catch (e) {}
  return mockUsers.enterprise
}

export function getUserInfoApi() {
  return mockResponse({ code: 200, message: 'success', data: resolveUserByToken() })
}

export function changePasswordApi(data) {
  return mockResponse({ code: 200, message: '密码修改成功', data: true })
}

export function refreshTokenApi(refreshToken) {
  return mockResponse({
    code: 200,
    message: 'success',
    data: { token: 'mock-jwt-token-refreshed-' + Date.now(), refreshToken: refreshToken }
  })
}

export function updateUserInfoApi(data) {
  const user = { ...resolveUserByToken(), ...data }
  return mockResponse({ code: 200, message: '更新成功', data: user })
}

export function updateEnterpriseApi(data) {
  return mockResponse({ code: 200, message: '企业信息更新成功', data: true })
}

export function getUserFavoritesApi(params) {
  return mockResponse({
    code: 200,
    message: 'success',
    data: {
      records: [
        { favoriteId: 1, targetType: 'policy', targetId: 1, title: '深圳市专精特新中小企业培育行动计划', createdAt: '2026-07-01 10:00:00' },
        { favoriteId: 2, targetType: 'project', targetId: 1, title: '新能源汽车产业园建设项目', createdAt: '2026-06-28 15:00:00' }
      ],
      total: 2,
      current: 1,
      size: 10
    }
  })
}

export function cancelFavoriteApi(data) {
  return mockResponse({ code: 200, message: '取消收藏', data: true })
}
