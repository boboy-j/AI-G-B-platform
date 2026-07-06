import { projectList, projectDetail, crawlProjects } from '@/mock/project'
import { mockResponse } from '@/mock'

export function getProjectListApi(params = {}) {
  const { current = 1, size = 10 } = params
  let records = projectList.data.records

  if (params.industry) records = records.filter(p => p.industry === params.industry)
  if (params.region) records = records.filter(p => p.region === params.region)
  if (params.type) records = records.filter(p => p.type === Number(params.type))

  const total = records.length
  const start = (current - 1) * size
  const pageRecords = records.slice(start, start + size)

  return mockResponse({
    code: 200,
    message: 'success',
    data: { records: pageRecords, total, current, size }
  })
}

export function getProjectDetailApi(id) {
  const detail = {
    ...projectDetail.data,
    projectId: Number(id)
  }
  return mockResponse({ code: 200, message: 'success', data: detail })
}

export function publishProjectApi(data) {
  return mockResponse({ code: 200, message: '发布成功', data: Math.floor(Math.random() * 1000) + 100 })
}

export function favoriteProjectApi(id) {
  return mockResponse({ code: 200, message: '收藏成功', data: true })
}

export function unfavoriteProjectApi(id) {
  return mockResponse({ code: 200, message: '取消收藏', data: true })
}

export function searchLatestProjectsApi(keyword) {
  return mockResponse(crawlProjects)
}

export function importCrawledProjectApi(tempId) {
  return mockResponse({ code: 200, message: '纳入成功', data: Math.floor(Math.random() * 1000) + 100 })
}
