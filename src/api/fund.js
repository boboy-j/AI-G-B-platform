import { fundList, fundDetail, crawlFunds } from '@/mock/fund'
import { matchProjectInvestResult } from '@/mock/matching'
import { mockResponse } from '@/mock'

export function getFundListApi(params = {}) {
  const { current = 1, size = 10 } = params
  let records = fundList.data.records

  if (params.fundType) records = records.filter(f => f.fundType === Number(params.fundType))
  if (params.headquarter) records = records.filter(f => f.headquarter === params.headquarter)

  const total = records.length
  const start = (current - 1) * size
  const pageRecords = records.slice(start, start + size)

  return mockResponse({
    code: 200,
    message: 'success',
    data: { records: pageRecords, total, current, size }
  })
}

export function getFundDetailApi(id) {
  const detail = {
    ...fundDetail.data,
    fundId: Number(id)
  }
  return mockResponse({ code: 200, message: 'success', data: detail })
}

export function searchLatestFundsApi(params) {
  return mockResponse(crawlFunds)
}

export function importCrawledFundApi(tempId) {
  return mockResponse({ code: 200, message: '纳入成功', data: Math.floor(Math.random() * 1000) + 100 })
}

export function matchFundsApi(params) {
  return mockResponse(matchProjectInvestResult)
}

export function favoriteFundApi(id) {
  return mockResponse({ code: 200, message: '收藏成功', data: true })
}

export function unfavoriteFundApi(id) {
  return mockResponse({ code: 200, message: '取消收藏', data: true })
}
