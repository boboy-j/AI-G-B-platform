<template>
  <div class="message-page">
    <div class="page-header">
      <h2>消息中心</h2>
      <div class="header-actions" v-if="unreadCount > 0">
        <el-badge :value="unreadCount" :max="99" type="danger">
          <el-button size="small" plain>
            <el-icon><Bell /></el-icon>
            {{ unreadCount }} 条未读
          </el-button>
        </el-badge>
      </div>
    </div>

    <div class="message-container">
      <!-- 顶部统计栏 -->
      <div class="stats-bar">
        <div class="stat-item" v-for="tab in tabList" :key="tab.value" @click="switchTab(tab.value)">
          <div class="stat-icon" :class="tab.color">
            <el-icon :size="20"><component :is="tab.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-num">{{ tab.count }}</div>
            <div class="stat-label">{{ tab.label }}</div>
          </div>
        </div>
      </div>

      <!-- 标签切换 -->
      <div class="message-tabs">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="全部消息" name="all">
            <template #label>
              <span>全部消息 <el-badge v-if="unreadByType.all > 0" :value="unreadByType.all" :max="99" type="danger" /></span>
            </template>
          </el-tab-pane>
          <el-tab-pane label="系统通知" name="1">
            <template #label>
              <span>系统通知 <el-badge v-if="unreadByType['1'] > 0" :value="unreadByType['1']" :max="99" type="danger" /></span>
            </template>
          </el-tab-pane>
          <el-tab-pane label="匹配提醒" name="2">
            <template #label>
              <span>匹配提醒 <el-badge v-if="unreadByType['2'] > 0" :value="unreadByType['2']" :max="99" type="danger" /></span>
            </template>
          </el-tab-pane>
          <el-tab-pane label="对接消息" name="3">
            <template #label>
              <span>对接消息 <el-badge v-if="unreadByType['3'] > 0" :value="unreadByType['3']" :max="99" type="danger" /></span>
            </template>
          </el-tab-pane>
          <el-tab-pane label="政策提醒" name="4">
            <template #label>
              <span>政策提醒 <el-badge v-if="unreadByType['4'] > 0" :value="unreadByType['4']" :max="99" type="danger" /></span>
            </template>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 工具栏 -->
      <div class="message-toolbar">
        <div class="toolbar-left">
          <el-checkbox v-model="allChecked" @change="toggleAll">全选</el-checkbox>
          <el-button type="primary" link :disabled="selectedIds.length === 0" @click="batchDelete">
            <el-icon><Delete /></el-icon>
            删除选中
          </el-button>
        </div>
        <div class="toolbar-right">
          <el-button type="primary" link @click="markAllRead">
            <el-icon><Check /></el-icon>
            全部标为已读
          </el-button>
          <el-button link @click="fetchMessages">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>

      <!-- 消息列表 -->
      <div class="message-list" v-loading="loading">
        <div
          v-for="msg in messageList"
          :key="msg.messageId"
          class="message-item"
          :class="{ unread: msg.isRead === 0 }"
          @click="handleRead(msg)"
        >
          <el-checkbox
            :model-value="selectedIds.includes(msg.messageId)"
            @change.stop="toggleSelect(msg.messageId)"
            @click.stop
          />

          <div class="msg-icon" :class="getTypeColor(msg.type)">
            <el-icon :size="20"><component :is="getTypeIcon(msg.type)" /></el-icon>
          </div>

          <div class="msg-content">
            <div class="msg-header">
              <div class="msg-title-row">
                <span v-if="msg.isRead === 0" class="unread-dot"></span>
                <span class="msg-title">{{ msg.title }}</span>
                <el-tag size="small" :type="getTypeTagType(msg.type)" effect="plain">{{ msg.typeText }}</el-tag>
              </div>
              <span class="msg-time">{{ formatTime(msg.createdAt) }}</span>
            </div>
            <div class="msg-body">{{ msg.content }}</div>
          </div>

          <div class="msg-actions" @click.stop>
            <el-button v-if="msg.isRead === 0" type="primary" link size="small" @click.stop="handleRead(msg)">标为已读</el-button>
            <el-button type="danger" link size="small" @click.stop="handleDelete(msg)">删除</el-button>
          </div>
        </div>

        <el-empty v-if="messageList.length === 0 && !loading" description="暂无消息" :image-size="120" />
      </div>

      <!-- 分页 -->
      <div class="pagination" v-if="total > 0">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="fetchMessages"
          @current-change="fetchMessages"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMessageListApi,
  getUnreadCountApi,
  markMessageReadApi,
  markAllAsReadApi,
  deleteMessageApi,
  deleteMessagesApi
} from '@/api/message'

const router = useRouter()

const loading = ref(false)
const activeTab = ref('all')
const allChecked = ref(false)
const selectedIds = ref([])
const messageList = ref([])
const total = ref(0)
const unreadCount = ref(0)

const pagination = reactive({
  current: 1,
  size: 10
})

// 各类型未读数
const unreadByType = reactive({
  all: 0,
  '1': 0,
  '2': 0,
  '3': 0,
  '4': 0
})

// 标签配置
const tabList = computed(() => [
  { value: 'all', label: '全部消息', count: total.value, icon: 'ChatDotRound', color: 'color-blue' },
  { value: '1', label: '系统通知', count: getCountByType('1'), icon: 'Setting', color: 'color-gray' },
  { value: '2', label: '匹配提醒', count: getCountByType('2'), icon: 'Connection', color: 'color-green' },
  { value: '3', label: '对接消息', count: getCountByType('3'), icon: 'Promotion', color: 'color-orange' },
  { value: '4', label: '政策提醒', count: getCountByType('4'), icon: 'Document', color: 'color-purple' }
])

function getCountByType(type) {
  // 仅在当前页内统计，作为概览
  if (activeTab.value === type) return total.value
  return messageList.value.filter(m => String(m.type) === type).length
}

function getTypeIcon(type) {
  const map = { 1: 'Setting', 2: 'Connection', 3: 'Promotion', 4: 'Document' }
  return map[type] || 'Bell'
}

function getTypeColor(type) {
  const map = { 1: 'color-gray', 2: 'color-green', 3: 'color-orange', 4: 'color-purple' }
  return map[type] || 'color-blue'
}

function getTypeTagType(type) {
  const map = { 1: 'info', 2: 'success', 3: 'warning', 4: '' }
  return map[type] || 'info'
}

function formatTime(time) {
  if (!time) return ''
  // 简单格式化：去掉T和秒
  return String(time).replace('T', ' ').substring(0, 16)
}

function switchTab(tab) {
  activeTab.value = tab
  handleTabChange(tab)
}

function handleTabChange() {
  pagination.current = 1
  selectedIds.value = []
  allChecked.value = false
  fetchMessages()
}

async function fetchMessages() {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      size: pagination.size
    }
    if (activeTab.value !== 'all') {
      params.type = parseInt(activeTab.value)
    }

    const res = await getMessageListApi(params)
    if (res.code === 200) {
      messageList.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (e) {
    // 静默处理
  } finally {
    loading.value = false
  }
}

async function fetchUnreadCount() {
  try {
    const res = await getUnreadCountApi()
    if (res.code === 200) {
      unreadCount.value = res.data || 0
      unreadByType.all = unreadCount.value
    }
  } catch (e) {}
}

async function handleRead(msg) {
  if (msg.isRead === 0) {
    try {
      await markMessageReadApi(msg.messageId)
      msg.isRead = 1
      unreadCount.value = Math.max(0, unreadCount.value - 1)
      unreadByType.all = unreadCount.value
      unreadByType[String(msg.type)] = Math.max(0, unreadByType[String(msg.type)] - 1)
    } catch (e) {}

    // 如果有关联资源，跳转到详情
    if (msg.relatedType && msg.relatedId) {
      const routeMap = {
        policy: '/policy/detail/',
        enterprise: '/enterprise/detail/',
        project: '/project/detail/',
        fund: '/fund/detail/'
      }
      const path = routeMap[msg.relatedType]
      if (path) {
        router.push(path + msg.relatedId)
      }
    }
  }
}

function toggleAll(val) {
  if (val) {
    selectedIds.value = messageList.value.map(m => m.messageId)
  } else {
    selectedIds.value = []
  }
}

function toggleSelect(id) {
  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
  } else {
    selectedIds.value.push(id)
  }
  allChecked.value = selectedIds.value.length === messageList.value.length && messageList.value.length > 0
}

async function markAllRead() {
  try {
    const res = await markAllAsReadApi()
    if (res.code === 200) {
      ElMessage.success('已全部标记为已读')
      messageList.value.forEach(m => m.isRead = 1)
      unreadCount.value = 0
      unreadByType.all = 0
      unreadByType['1'] = 0
      unreadByType['2'] = 0
      unreadByType['3'] = 0
      unreadByType['4'] = 0
    }
  } catch (e) {
    ElMessage.error('操作失败')
  }
}

async function handleDelete(msg) {
  try {
    await ElMessageBox.confirm('确定删除该消息吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await deleteMessageApi(msg.messageId)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      if (msg.isRead === 0) {
        unreadCount.value = Math.max(0, unreadCount.value - 1)
      }
      fetchMessages()
    }
  } catch (e) {
    // 用户取消
  }
}

async function batchDelete() {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的消息')
    return
  }
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${selectedIds.value.length} 条消息吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await deleteMessagesApi(selectedIds.value)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      selectedIds.value = []
      allChecked.value = false
      fetchMessages()
      fetchUnreadCount()
    }
  } catch (e) {
    // 用户取消
  }
}

onMounted(() => {
  fetchMessages()
  fetchUnreadCount()
})
</script>

<style scoped lang="scss">
.message-page {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h2 {
      font-size: 22px;
      font-weight: 600;
      margin: 0;
      color: #303133;
    }
  }

  .message-container {
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    overflow: hidden;

    .stats-bar {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 12px;
      padding: 20px 24px;
      background: #fafbfc;
      border-bottom: 1px solid #f0f0f0;

      .stat-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        background: #fff;
        border-radius: 10px;
        cursor: pointer;
        transition: all 0.2s;
        border: 2px solid transparent;

        &:hover {
          border-color: #409eff;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
        }

        .stat-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          flex-shrink: 0;

          &.color-blue { background: linear-gradient(135deg, #409eff, #66b1ff); }
          &.color-gray { background: linear-gradient(135deg, #909399, #a6a9ad); }
          &.color-green { background: linear-gradient(135deg, #67c23a, #85ce61); }
          &.color-orange { background: linear-gradient(135deg, #e6a23c, #f0b86e); }
          &.color-purple { background: linear-gradient(135deg, #9c27b0, #ba68c8); }
        }

        .stat-info {
          .stat-num {
            font-size: 20px;
            font-weight: 700;
            color: #303133;
            line-height: 1.2;
          }

          .stat-label {
            font-size: 12px;
            color: #909399;
            margin-top: 2px;
          }
        }
      }
    }

    .message-tabs {
      padding: 0 24px;
      border-bottom: 1px solid #f0f0f0;

      :deep(.el-tabs__header) {
        margin: 0;
      }

      :deep(.el-badge__content) {
        transform: translateY(-30%) translateX(60%);
      }
    }

    .message-toolbar {
      padding: 10px 24px;
      background: #fafafa;
      border-bottom: 1px solid #f0f0f0;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .toolbar-left {
        display: flex;
        align-items: center;
        gap: 16px;
      }
    }

    .message-list {
      padding: 0 24px 24px;
      min-height: 300px;

      .message-item {
        display: flex;
        align-items: flex-start;
        gap: 14px;
        padding: 16px 0;
        border-bottom: 1px solid #f5f5f5;
        cursor: pointer;
        transition: background 0.2s;
        position: relative;

        &:last-child {
          border-bottom: none;
        }

        &:hover {
          background: #fafbfc;
          margin: 0 -24px;
          padding-left: 24px;
          padding-right: 24px;

          .msg-actions {
            opacity: 1;
          }
        }

        &.unread {
          .msg-title {
            font-weight: 600;
            color: #303133;
          }
        }

        .msg-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          flex-shrink: 0;

          &.color-blue { background: linear-gradient(135deg, #409eff, #66b1ff); }
          &.color-gray { background: linear-gradient(135deg, #909399, #a6a9ad); }
          &.color-green { background: linear-gradient(135deg, #67c23a, #85ce61); }
          &.color-orange { background: linear-gradient(135deg, #e6a23c, #f0b86e); }
          &.color-purple { background: linear-gradient(135deg, #9c27b0, #ba68c8); }
        }

        .msg-content {
          flex: 1;
          min-width: 0;

          .msg-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 6px;

            .msg-title-row {
              display: flex;
              align-items: center;
              gap: 8px;
              flex: 1;
              min-width: 0;

              .unread-dot {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #f56c6c;
                flex-shrink: 0;
              }

              .msg-title {
                font-size: 14px;
                color: #606266;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
              }
            }

            .msg-time {
              font-size: 12px;
              color: #c0c4cc;
              flex-shrink: 0;
              margin-left: 12px;
            }
          }

          .msg-body {
            font-size: 13px;
            color: #909399;
            line-height: 1.5;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        }

        .msg-actions {
          display: flex;
          flex-direction: column;
          gap: 4px;
          opacity: 0;
          transition: opacity 0.2s;
          flex-shrink: 0;
        }
      }
    }

    .pagination {
      padding: 0 24px 20px;
      display: flex;
      justify-content: center;
    }
  }
}
</style>
