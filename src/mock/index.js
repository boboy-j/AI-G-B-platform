// mock工具：模拟异步API响应
export function mockResponse(data, delay = 200) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(data)
    }, delay)
  })
}

// 模拟分页切片
export function paginate(list, current = 1, size = 10) {
  const start = (current - 1) * size
  const end = start + size
  return {
    records: list.slice(start, end),
    total: list.length,
    current,
    size
  }
}

// 模拟筛选
export function filterList(list, filters = {}) {
  return list.filter(item => {
    for (const key in filters) {
      if (filters[key] === null || filters[key] === undefined || filters[key] === '') continue
      if (item[key] !== undefined && String(item[key]) !== String(filters[key])) {
        return false
      }
    }
    return true
  })
}
