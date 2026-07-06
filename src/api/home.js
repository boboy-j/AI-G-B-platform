import { homeStats, hotPolicies, industryStats } from '@/mock/home'
import { mockResponse } from '@/mock'

export function getHomeStatsApi() {
  return mockResponse(homeStats)
}

export function getIndustryStatsApi() {
  return mockResponse(industryStats)
}

// 额外导出热门政策（首页用）
export function getHotPoliciesApi() {
  return mockResponse(hotPolicies)
}
