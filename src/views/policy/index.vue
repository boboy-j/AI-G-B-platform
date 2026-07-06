<template>
  <div class="policy-page">
    <!-- 搜索区域 -->
    <div class="search-section">
      <div class="search-bar">
        <el-input
          v-model="searchForm.keyword"
          size="large"
          placeholder="搜索政策名称、文号、发布单位..."
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
          <template #append>
            <el-button type="primary" @click="handleSearch">搜索政策</el-button>
          </template>
        </el-input>
      </div>
      
      <div class="filter-bar">
        <div class="filter-left">
          <div class="filter-item">
            <span class="filter-label">政策层级：</span>
            <el-select
              v-model="filters.level"
              placeholder="全部"
              clearable
              style="width: 120px"
              @change="handleFilterChange"
            >
              <el-option
                v-for="item in levelOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>

          <div class="filter-item">
            <span class="filter-label">政策类型：</span>
            <el-select
              v-model="filters.policyType"
              placeholder="全部"
              clearable
              style="width: 120px"
              @change="handleFilterChange"
            >
              <el-option
                v-for="item in typeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>

          <div class="filter-item">
            <span class="filter-label">所属行业：</span>
            <el-select
              v-model="filters.industry"
              placeholder="全部"
              clearable
              style="width: 120px"
              @change="handleFilterChange"
            >
              <el-option
                v-for="item in industryOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
        </div>

        <el-button type="primary" plain @click="handleFetchLatestPolicy">
          <el-icon><Download /></el-icon>
          一键搜索最新政策
        </el-button>
      </div>
    </div>
    
    <!-- 排序栏 -->
    <div class="sort-bar">
      <div class="sort-left">
        <span>共 <b>{{ total }}</b> 条政策</span>
      </div>
      <div class="sort-right">
        <el-radio-group v-model="sortBy" size="default" @change="fetchPolicyList()">
          <el-radio-button value="publishDate">最新发布</el-radio-button>
          <el-radio-button value="browseCount">浏览量</el-radio-button>
          <el-radio-button value="matchCount">匹配最多</el-radio-button>
        </el-radio-group>
      </div>
    </div>
    
    <!-- 政策列表 -->
    <div class="policy-list" v-loading="loading">
      <div
        v-for="policy in policyList"
        :key="policy.policyId"
        class="policy-card"
        @click="goDetail(policy.policyId)"
      >
        <div class="card-header">
          <el-tag :type="getLevelType(policy.level)" effect="dark" size="small">
            {{ policy.levelText }}
          </el-tag>
          <span class="policy-type">{{ policy.policyType }}</span>
          <span v-if="policy.deadline" class="deadline">
            <el-icon><Clock /></el-icon>
            申报截止: {{ policy.deadline }}
          </span>
        </div>
        
        <h3 class="policy-title">{{ policy.title }}</h3>
        
        <div class="policy-meta">
          <span><el-icon><Building /></el-icon> {{ policy.publishUnit }}</span>
          <span><el-icon><Calendar /></el-icon> {{ policy.publishDate }}</span>
        </div>
        
        <div class="card-footer">
          <div class="stats">
            <span><el-icon><View /></el-icon> {{ policy.browseCount || 0 }}</span>
            <span><el-icon><Star /></el-icon> {{ policy.favoriteCount || 0 }}</span>
          </div>
          <el-button type="primary" size="small" text>
            查看详情 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>
      
      <el-empty v-if="policyList.length === 0 && !loading" description="暂无政策数据" />
    </div>
    
    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchPolicyList"
        @current-change="fetchPolicyList"
      />
    </div>

    <!-- 一键搜索最新政策弹窗 -->
    <el-dialog
      v-model="crawlDialogVisible"
      title="一键搜索最新政策"
      width="960px"
      top="5vh"
      :close-on-click-modal="false"
      destroy-on-close
      class="crawl-dialog"
    >
      <div class="crawl-toolbar">
        <el-input
          v-model="crawlKeyword"
          placeholder="输入关键词搜索（如：补贴、税收、人才引进...）"
          clearable
          style="flex: 1"
          @keyup.enter="doCrawlSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" :loading="crawlLoading" @click="doCrawlSearch">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
      </div>

      <div class="crawl-tip" v-if="crawlList.length > 0">
        <el-icon><InfoFilled /></el-icon>
        共搜索到 <b>{{ crawlList.length }}</b> 条最新政策，管理员可选择性纳入政策库
      </div>

      <div class="crawl-list" v-loading="crawlLoading">
        <div
          v-for="item in crawlList"
          :key="item.tempId"
          class="crawl-card"
        >
          <div class="crawl-card-header">
            <div class="crawl-tags">
              <el-tag size="small" effect="dark" :type="item.level === 1 ? 'danger' : item.level === 2 ? 'warning' : 'primary'">
                {{ item.levelText }}
              </el-tag>
              <el-tag size="small" type="success" effect="plain">{{ item.policyType }}</el-tag>
              <el-tag size="small" type="info" effect="plain" v-if="item.industry">{{ item.industry }}</el-tag>
            </div>
            <el-tag v-if="item.imported" type="success" size="small" effect="dark">已纳入</el-tag>
          </div>

          <h4 class="crawl-title">{{ item.title }}</h4>

          <div class="crawl-meta">
            <span><el-icon><Building /></el-icon> {{ item.publishUnit }}</span>
            <span v-if="item.policyNo"><el-icon><Document /></el-icon> {{ item.policyNo }}</span>
            <span><el-icon><Calendar /></el-icon> {{ item.publishDate }}</span>
            <span v-if="item.deadline" class="deadline"><el-icon><Clock /></el-icon> 截止: {{ item.deadline }}</span>
          </div>

          <p class="crawl-summary" v-if="item.summary">{{ item.summary }}</p>

          <div class="crawl-card-footer">
            <div class="crawl-source">
              <span><el-icon><Link /></el-icon> 来源: {{ item.sourceSite }}</span>
              <span v-if="item.supportAmount" class="amount"><el-icon><Money /></el-icon> {{ item.supportAmount }}</span>
            </div>
            <el-button
              v-if="!item.imported"
              type="primary"
              size="small"
              @click="handleImportPolicy(item)"
            >
              <el-icon><Plus /></el-icon>
              纳入政策库
            </el-button>
            <el-button v-else type="success" size="small" disabled>
              <el-icon><Check /></el-icon>
              已纳入
            </el-button>
          </div>
        </div>

        <el-empty v-if="crawlList.length === 0 && !crawlLoading" description="暂无搜索结果，点击搜索按钮获取最新政策" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getPolicyListApi, searchLatestPoliciesApi, importCrawledPolicyApi } from '@/api/policy'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const policyList = ref([])
const total = ref(0)
const sortBy = ref('publishDate')

const searchForm = reactive({
  keyword: ''
})

const filters = reactive({
  level: null,
  policyType: null,
  industry: null
})

const pagination = reactive({
  current: 1,
  size: 10
})

const levelOptions = [
  { label: '国家级', value: 1 },
  { label: '省级', value: 2 },
  { label: '市级', value: 3 },
  { label: '区县级', value: 4 }
]

const typeOptions = [
  { label: '资金补贴', value: '资金补贴' },
  { label: '税收优惠', value: '税收优惠' },
  { label: '资质认定', value: '资质认定' },
  { label: '人才引进', value: '人才引进' },
  { label: '项目申报', value: '项目申报' }
]

const industryOptions = [
  { label: '信息技术', value: '信息技术' },
  { label: '人工智能', value: '人工智能' },
  { label: '智能制造', value: '智能制造' },
  { label: '新能源', value: '新能源' },
  { label: '生物医药', value: '生物医药' },
  { label: '新材料', value: '新材料' },
  { label: '金融服务', value: '金融服务' }
]

function getLevelType(level) {
  return {
    1: 'danger',
    2: 'warning',
    3: 'primary',
    4: 'success'
  }[level] || 'info'
}

function handleSearch() {
  pagination.current = 1
  fetchPolicyList()
}

function handleFilterChange() {
  pagination.current = 1
  fetchPolicyList()
}

async function fetchPolicyList() {
  loading.value = true
  try {
    const res = await getPolicyListApi({
      current: pagination.current,
      size: pagination.size,
      keyword: searchForm.keyword,
      level: filters.level,
      policyType: filters.policyType,
      industry: filters.industry
    })
    if (res.code === 200) {
      policyList.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (e) {
    loadMockData()
  } finally {
    loading.value = false
  }
}

// ⚠️ 一期简化：API失败时使用mock政策数据兜底，二期移除mock逻辑
function loadMockData() {
  policyList.value = [
    { policyId: 1, title: '关于支持高新技术企业创新发展的若干措施', level: 1, levelText: '国家级', policyType: '资金补贴', publishUnit: '科学技术部', publishDate: '2024-01-15', deadline: '2024-12-31', industry: '全行业', browseCount: 2580, favoriteCount: 156 },
    { policyId: 2, title: '北京市支持中小企业发展专项资金申报指南', level: 2, levelText: '省级', policyType: '资金补贴', publishUnit: '北京市经信局', publishDate: '2024-02-01', deadline: '2024-06-30', industry: '全行业', browseCount: 1280, favoriteCount: 89 },
    { policyId: 3, title: '上海市促进人工智能产业发展若干政策', level: 2, levelText: '省级', policyType: '税收优惠', publishUnit: '上海市经信委', publishDate: '2024-01-20', deadline: '2024-12-31', industry: '人工智能', browseCount: 3560, favoriteCount: 234 },
    { policyId: 4, title: '深圳市专精特新中小企业培育行动计划', level: 2, levelText: '省级', policyType: '资质认定', publishUnit: '深圳市科创工信局', publishDate: '2024-03-01', deadline: '2025-12-31', industry: '全行业', browseCount: 1890, favoriteCount: 167 },
    { policyId: 5, title: '广州市黄埔区人才引进奖励政策', level: 3, levelText: '市级', policyType: '人才引进', publishUnit: '广州市黄埔区人社局', publishDate: '2024-02-15', deadline: '2024-12-31', industry: '全行业', browseCount: 980, favoriteCount: 78 }
  ]
  total.value = 1280
}

function goDetail(id) {
  router.push(`/policy/detail/${id}`)
}

// ========== 一键搜索最新政策 ==========
const crawlDialogVisible = ref(false)
const crawlLoading = ref(false)
const crawlList = ref([])
const crawlKeyword = ref('')

async function handleFetchLatestPolicy() {
  crawlDialogVisible.value = true
  await doCrawlSearch()
}

async function doCrawlSearch() {
  crawlLoading.value = true
  crawlList.value = []
  try {
    const res = await searchLatestPoliciesApi(crawlKeyword.value)
    if (res.code === 200 && Array.isArray(res.data)) {
      crawlList.value = res.data
    } else {
      ElMessage.info('未搜索到最新政策')
    }
  } catch (e) {
    console.warn('搜索最新政策失败', e)
    ElMessage.error('搜索失败，请稍后重试')
  } finally {
    crawlLoading.value = false
  }
}

async function handleImportPolicy(item) {
  try {
    const res = await importCrawledPolicyApi(item.tempId)
    if (res.code === 200) {
      item.imported = true
      ElMessage.success('已纳入政策库')
      // 刷新政策列表
      fetchPolicyList()
    }
  } catch (e) {
    console.warn('纳入失败', e)
    ElMessage.error('纳入失败，请稍后重试')
  }
}

onMounted(() => {
  if (route.query.keyword) {
    searchForm.keyword = route.query.keyword
  }
  fetchPolicyList()
})
</script>

<style scoped lang="scss">
.policy-page {
  .search-section {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    
    .search-bar {
      max-width: 800px;
      margin: 0 auto 16px;
    }

    .filter-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;

      .filter-left {
        display: flex;
        align-items: center;
        gap: 20px;
        flex-wrap: wrap;
      }

      .filter-item {
        display: flex;
        align-items: center;
        gap: 6px;

        .filter-label {
          font-size: 14px;
          color: #606266;
          white-space: nowrap;
        }
      }
    }
  }
  
  .sort-bar {
    background: #fff;
    border-radius: 12px 12px 0 0;
    padding: 16px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #f0f0f0;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    
    .sort-left {
      font-size: 14px;
      color: #606266;
      
      b {
        color: #409eff;
      }
    }
  }
  
  .policy-list {
    background: #fff;
    padding: 0 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    
    .policy-card {
      padding: 20px 0;
      border-bottom: 1px solid #f0f0f0;
      cursor: pointer;
      transition: all 0.2s;
      
      &:last-child {
        border-bottom: none;
      }
      
      &:hover {
        .policy-title {
          color: #409eff;
        }
      }
      
      .card-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
        
        .policy-type {
          font-size: 12px;
          color: #67c23a;
          background: #f0f9eb;
          padding: 2px 8px;
          border-radius: 4px;
        }
        
        .deadline {
          font-size: 12px;
          color: #f56c6c;
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
      
      .policy-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 10px;
        line-height: 1.5;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        transition: color 0.2s;
      }
      
      .policy-meta {
        font-size: 13px;
        color: #909399;
        display: flex;
        gap: 20px;
        margin-bottom: 12px;
        
        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
      
      .card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .stats {
          font-size: 12px;
          color: #c0c4cc;
          display: flex;
          gap: 16px;
          
          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }
      }
    }
  }
  
  .pagination {
    background: #fff;
    border-radius: 0 0 12px 12px;
    padding: 20px 24px;
    display: flex;
    justify-content: center;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  }
}
</style>

<style lang="scss">
.crawl-dialog {
  .el-dialog__body {
    padding: 20px 24px;
    max-height: calc(85vh - 100px);
    overflow-y: auto;
  }

  .crawl-toolbar {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }

  .crawl-tip {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 16px;
    background: #ecf5ff;
    border-radius: 8px;
    font-size: 13px;
    color: #409eff;
    margin-bottom: 16px;

    b {
      font-size: 16px;
      margin: 0 2px;
    }
  }

  .crawl-list {
    min-height: 200px;

    .crawl-card {
      border: 1px solid #ebeef5;
      border-radius: 10px;
      padding: 16px 20px;
      margin-bottom: 12px;
      transition: all 0.2s;

      &:hover {
        border-color: #409eff;
        box-shadow: 0 4px 16px rgba(64, 158, 255, 0.1);
      }

      .crawl-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;

        .crawl-tags {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
      }

      .crawl-title {
        font-size: 15px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 10px;
        line-height: 1.5;
      }

      .crawl-meta {
        font-size: 13px;
        color: #909399;
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
        margin-bottom: 8px;

        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .deadline {
          color: #f56c6c;
        }
      }

      .crawl-summary {
        font-size: 13px;
        color: #606266;
        line-height: 1.6;
        margin: 0 0 12px;
        padding: 8px 12px;
        background: #f5f7fa;
        border-radius: 6px;
      }

      .crawl-card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .crawl-source {
          display: flex;
          gap: 16px;
          font-size: 12px;
          color: #c0c4cc;

          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }

          .amount {
            color: #e6a23c;
            font-weight: 500;
          }
        }
      }
    }
  }
}
</style>
