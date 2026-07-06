import { messageList, unreadCount } from '@/mock/message'
import { mockResponse } from '@/mock'

// 消息列表（分页+筛选）
export function getMessageListApi(params = {}) {
  const { current = 1, size = 10, type, isRead } = params
  let records = messageList.data.records

  if (type) records = records.filter(m => m.type === Number(type))
  if (isRead !== undefined && isRead !== null && isRead !== '') {
    records = records.filter(m => m.isRead === Number(isRead))
  }

  // 倒序（最新的在前）
  records = [...records].reverse()

  const total = records.length
  const start = (current - 1) * size
  const pageRecords = records.slice(start, start + size)

  return mockResponse({
    code: 200,
    message: 'success',
    data: { records: pageRecords, total, current, size }
  })
}

export function getUnreadCountApi() {
  return mockResponse(unreadCount)
}

export function markMessageReadApi(id) {
  return mockResponse({ code: 200, message: '已标记为已读', data: true })
}

export function markAllAsReadApi() {
  return mockResponse({ code: 200, message: '已全部标记为已读', data: true })
}

export function deleteMessageApi(id) {
  return mockResponse({ code: 200, message: '删除成功', data: true })
}

export function deleteMessagesApi(messageIds) {
  return mockResponse({ code: 200, message: '批量删除成功', data: true })
}
