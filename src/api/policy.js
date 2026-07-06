import { policyList, policyDetail, crawlPolicies } from '@/mock/policy'
import { mockResponse } from '@/mock'

// 政策列表（支持分页和筛选）
export function getPolicyListApi(params = {}) {
  const { current = 1, size = 10 } = params
  let records = policyList.data.records

  // 简单筛选
  if (params.level) records = records.filter(p => p.level === Number(params.level))
  if (params.policyType) records = records.filter(p => p.policyType === params.policyType)
  if (params.industry) records = records.filter(p => p.industry === params.industry || p.industry === '全行业')

  const total = records.length
  const start = (current - 1) * size
  const pageRecords = records.slice(start, start + size)

  return mockResponse({
    code: 200,
    message: 'success',
    data: { records: pageRecords, total, current, size }
  })
}

// 政策详情
export function getPolicyDetailApi(id) {
  const detail = {
    ...policyDetail.data,
    policyId: Number(id)
  }
  return mockResponse({ code: 200, message: 'success', data: detail })
}

export function searchPolicyApi(params) {
  return getPolicyListApi(params)
}

export function favoritePolicyApi(policyId) {
  return mockResponse({ code: 200, message: '收藏成功', data: true })
}

export function unfavoritePolicyApi(policyId) {
  return mockResponse({ code: 200, message: '取消收藏', data: true })
}

// 一键搜索政策
export function searchLatestPoliciesApi(keyword) {
  return mockResponse(crawlPolicies)
}

export function importCrawledPolicyApi(tempId) {
  return mockResponse({ code: 200, message: '纳入成功', data: Math.floor(Math.random() * 1000) + 100 })
}
