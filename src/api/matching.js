import {
  matchPolicyResult,
  matchEnterpriseResult,
  matchProjectInvestResult,
  naturalLanguageMatchResult
} from '@/mock/matching'
import { mockResponse } from '@/mock'

export function matchPolicyApi(data) {
  return mockResponse(matchPolicyResult)
}

export function matchGovernmentEnterpriseApi(data) {
  return mockResponse(matchEnterpriseResult)
}

export function matchProjectInvestApi(data) {
  return mockResponse(matchProjectInvestResult)
}

export function matchGovernmentProjectApi(data) {
  return mockResponse(matchEnterpriseResult)
}

export function matchByNaturalLanguageApi(data) {
  return mockResponse({
    ...naturalLanguageMatchResult,
    data: { ...naturalLanguageMatchResult.data, query: data?.query || '' }
  })
}

export function getMatchRecommendApi(limit) {
  return mockResponse({
    code: 200,
    message: 'success',
    data: [
      { type: 'policy', targetId: 1, title: '深圳市专精特新中小企业培育行动计划', matchScore: 95 },
      { type: 'project', targetId: 1, title: '新能源汽车产业园建设项目', matchScore: 90 },
      { type: 'fund', targetId: 1, title: '红杉中国基金', matchScore: 92 }
    ]
  })
}

export function getMatchHistoryApi() {
  return mockResponse({
    code: 200,
    message: 'success',
    data: [
      { id: 1, matchType: '企业-政策', query: '深圳智芯半导体', result: '5条匹配结果', matchScore: 92, createdAt: '2026-07-03 10:00:00' },
      { id: 2, matchType: '项目-投资', query: '新能源汽车产业园', result: '3条匹配结果', matchScore: 90, createdAt: '2026-07-02 15:00:00' }
    ]
  })
}
