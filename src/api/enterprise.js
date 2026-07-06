import { enterpriseList, enterpriseDetail, crawlEnterprises } from '@/mock/enterprise'
import { mockResponse } from '@/mock'

export function getEnterpriseListApi(params = {}) {
  const { current = 1, size = 10 } = params
  let records = enterpriseList.data.records

  if (params.industry) records = records.filter(e => e.industry === params.industry)
  if (params.region) records = records.filter(e => e.region === params.region)

  const total = records.length
  const start = (current - 1) * size
  const pageRecords = records.slice(start, start + size)

  return mockResponse({
    code: 200,
    message: 'success',
    data: { records: pageRecords, total, current, size }
  })
}

export function getEnterpriseDetailApi(id) {
  const detail = {
    ...enterpriseDetail.data,
    entId: Number(id)
  }
  return mockResponse({ code: 200, message: 'success', data: detail })
}

export function getMyEnterpriseApi() {
  return getEnterpriseDetailApi(1)
}

export function favoriteEnterpriseApi(entId) {
  return mockResponse({ code: 200, message: '收藏成功', data: true })
}

export function unfavoriteEnterpriseApi(entId) {
  return mockResponse({ code: 200, message: '取消收藏', data: true })
}

export function searchLatestEnterprisesApi(keyword) {
  return mockResponse(crawlEnterprises)
}

export function importCrawledEnterpriseApi(tempId) {
  return mockResponse({ code: 200, message: '纳入成功', data: Math.floor(Math.random() * 1000) + 100 })
}
