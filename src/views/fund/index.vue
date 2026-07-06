<template>
  <div class="fund-page">
    <!-- 搜索区域 -->
    <div class="search-section">
      <div class="search-bar">
        <el-input
          v-model="keyword"
          size="large"
          placeholder="搜索机构名称、投资领域..."
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
          <template #append>
            <el-button type="primary" @click="handleSearch">搜索机构</el-button>
          </template>
        </el-input>
      </div>

      <div class="filter-bar">
        <div class="filter-left">
          <div class="filter-item">
            <span class="filter-label">类型：</span>
            <el-select v-model="filters.fundType" placeholder="全部" clearable style="width: 140px" @change="handleFilterChange">
              <el-option v-for="item in fundTypeOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>

          <div class="filter-item">
            <span class="filter-label">领域：</span>
            <el-select v-model="filters.investField" placeholder="全部" clearable style="width: 150px" @change="handleFilterChange">
              <el-option v-for="item in investFieldOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>

          <div class="filter-item">
            <span class="filter-label">地区：</span>
            <el-select v-model="filters.region" placeholder="全部" clearable style="width: 130px" @change="handleFilterChange">
              <el-option v-for="item in regionOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>
        </div>

        <el-button type="primary" plain @click="handleFetchLatestFund">
          <el-icon><Download /></el-icon>
          一键搜索最新机构
        </el-button>
      </div>
    </div>

    <!-- 排序栏 -->
    <div class="sort-bar">
      <div class="sort-left">
        共 <b>{{ total }}</b> 家投资机构
      </div>
      <div class="sort-right">
        <el-radio-group v-model="sortBy" size="default" @change="handleSortChange">
          <el-radio-button value="score">综合评分</el-radio-button>
          <el-radio-button value="caseCount">投资案例数</el-radio-button>
          <el-radio-button value="establishDate">成立时间</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- 机构列表 -->
    <div class="fund-list" v-loading="loading">
      <div v-for="fund in sortedFundList" :key="fund.fundId" class="fund-card" @click="goDetail(fund.fundId)">
        <div class="fund-logo" :class="getLogoClass(fund.fundType)">
          <el-icon :size="32" color="#fff"><Money /></el-icon>
        </div>

        <div class="fund-info">
          <div class="fund-header">
            <h3 class="fund-name">{{ fund.fundName }}</h3>
            <div class="fund-tags">
              <el-tag v-for="tag in fund.tags || []" :key="tag" :type="getTagType(tag)" effect="plain" size="small">
                {{ tag }}
              </el-tag>
            </div>
          </div>

          <div class="fund-meta">
            <span><el-icon><Briefcase /></el-icon> {{ fund.fundTypeText }}</span>
            <span><el-icon><Location /></el-icon> {{ fund.headquarter }}</span>
            <span v-if="fund.manageScale"><el-icon><Coin /></el-icon> 管理规模 {{ fund.manageScale }}</span>
            <span v-if="fund.caseCount != null"><el-icon><Trophy /></el-icon> {{ fund.caseCount }} 个案例</span>
          </div>

          <div class="fund-desc">{{ fund.intro }}</div>

          <div class="fund-preference">
            <div class="pref-item" v-if="fund.investFieldList && fund.investFieldList.length">
              <span class="pref-label">投资领域：</span>
              <el-tag v-for="f in fund.investFieldList" :key="f" size="small" type="primary" effect="plain">{{ f }}</el-tag>
            </div>
            <div class="pref-item" v-if="fund.investStageList && fund.investStageList.length">
              <span class="pref-label">投资阶段：</span>
              <el-tag v-for="s in fund.investStageList" :key="s" size="small" type="success" effect="plain">{{ s }}</el-tag>
            </div>
            <div class="pref-item" v-if="fund.investScaleText">
              <span class="pref-label">单笔规模：</span>
              <span class="pref-value">{{ fund.investScaleText }}</span>
            </div>
          </div>

          <div class="fund-footer">
            <div class="fund-stats">
              <span>评分 <b class="score">{{ fund.score || 0 }}</b></span>
            </div>
            <el-button type="primary" size="small" text>
              查看详情 <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </div>
      </div>

      <el-empty v-if="fundList.length === 0 && !loading" description="暂无投资机构数据" />
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchList"
        @current-change="fetchList"
      />
    </div>

    <!-- 一键搜索最新机构弹窗 -->
    <el-dialog
      v-model="crawlDialogVisible"
      title="一键搜索最新投资机构"
      width="960px"
      top="5vh"
      :close-on-click-modal="false"
      destroy-on-close
      class="crawl-dialog"
    >
      <div class="crawl-toolbar">
        <el-input
          v-model="crawlKeyword"
          placeholder="输入关键词搜索（如：VC、消费、医疗、人工智能...）"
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
        共搜索到 <b>{{ crawlList.length }}</b> 家最新投资机构，管理员可选择性纳入机构库
      </div>

      <div class="crawl-list" v-loading="crawlLoading">
        <div v-for="item in crawlList" :key="item.tempId" class="crawl-card">
          <div class="crawl-card-header">
            <div class="crawl-tags">
              <el-tag size="small" type="primary" effect="dark">{{ item.fundTypeText }}</el-tag>
              <el-tag size="small" type="warning" effect="plain" v-if="item.manageScale">{{ item.manageScale }}</el-tag>
              <el-tag size="small" type="success" effect="plain" v-if="item.caseCount">{{ item.caseCount }} 案例</el-tag>
            </div>
            <el-tag v-if="item.imported" type="success" size="small" effect="dark">已纳入</el-tag>
          </div>

          <h4 class="crawl-title">{{ item.fundName }}</h4>

          <div class="crawl-meta">
            <span><el-icon><Location /></el-icon> {{ item.headquarter }}</span>
            <span v-if="item.establishDate"><el-icon><Calendar /></el-icon> 成立于 {{ item.establishDate }}</span>
            <span v-if="item.investScaleText"><el-icon><Coin /></el-icon> {{ item.investScaleText }}</span>
          </div>

          <p class="crawl-summary">{{ item.intro }}</p>

          <div class="crawl-pref">
            <div class="pref-item">
              <span class="pref-label">投资领域：</span>
              <el-tag v-for="f in parseList(item.investFields)" :key="f" size="small" type="primary" effect="plain">{{ f }}</el-tag>
            </div>
            <div class="pref-item">
              <span class="pref-label">投资阶段：</span>
              <el-tag v-for="s in parseList(item.investStages)" :key="s" size="small" type="success" effect="plain">{{ s }}</el-tag>
            </div>
          </div>

          <div class="crawl-card-footer">
            <div class="crawl-source">
              <span><el-icon><Link /></el-icon> 来源: {{ item.sourceSite }}</span>
            </div>
            <el-button v-if="!item.imported" type="primary" size="small" @click="handleImportFund(item)">
              <el-icon><Plus /></el-icon>
              纳入机构库
            </el-button>
            <el-button v-else type="success" size="small" disabled>
              <el-icon><Check /></el-icon>
              已纳入
            </el-button>
          </div>
        </div>

        <el-empty v-if="crawlList.length === 0 && !crawlLoading" description="暂无搜索结果，点击搜索按钮获取最新机构信息" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getFundListApi, searchLatestFundsApi, importCrawledFundApi } from '@/api/fund'

const router = useRouter()

const loading = ref(false)
const keyword = ref('')
const sortBy = ref('score')
const total = ref(0)
const fundList = ref([])

const filters = reactive({
  fundType: '',
  investField: '',
  region: ''
})

const pagination = reactive({
  current: 1,
  size: 12
})

const fundTypeOptions = ['风险投资', '私募股权', '天使投资', '产业基金', '母基金', '政府引导基金']
const investFieldOptions = [
  '信息技术', '人工智能', '生物医药', '新能源', '智能制造',
  '消费升级', '企业服务', '集成电路', '新材料', '教育', '航空航天'
]
const regionOptions = ['北京', '上海', '深圳', '广州', '杭州', '成都', '南京', '苏州']

// 机构类型映射（用于筛选时转换）
const fundTypeMap = {
  '风险投资': 'VC',
  '私募股权': 'PE',
  '天使投资': '天使投资',
  '产业基金': '产业基金',
  '母基金': '母基金',
  '政府引导基金': '政府引导基金'
}

function getLogoClass(fundType) {
  const map = {
    'VC': 'logo-vc',
    'PE': 'logo-pe',
    '天使投资': 'logo-angel',
    '产业基金': 'logo-industry',
    '母基金': 'logo-fof',
    '政府引导基金': 'logo-gov'
  }
  return map[fundType] || 'logo-vc'
}

function getTagType(tag) {
  const map = {
    '已认证': 'success',
    '头部机构': 'danger',
    '活跃机构': 'warning'
  }
  return map[tag] || 'info'
}

function parseList(str) {
  if (!str) return []
  return String(str).split(/[,，]/).map(s => s.trim()).filter(Boolean)
}

// 前端排序（后端已分页，这里仅在当前页内排序展示）
const sortedFundList = computed(() => {
  const list = [...fundList.value]
  if (sortBy.value === 'score') {
    list.sort((a, b) => (b.score || 0) - (a.score || 0))
  } else if (sortBy.value === 'caseCount') {
    list.sort((a, b) => (b.caseCount || 0) - (a.caseCount || 0))
  } else if (sortBy.value === 'establishDate') {
    list.sort((a, b) => new Date(b.establishDate || 0) - new Date(a.establishDate || 0))
  }
  return list
})

function handleSearch() {
  pagination.current = 1
  fetchList()
}

function handleFilterChange() {
  pagination.current = 1
  fetchList()
}

function handleSortChange() {
  // 仅前端排序，不重新请求
}

async function fetchList() {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      size: pagination.size,
      keyword: keyword.value
    }
    if (filters.fundType) params.fundType = fundTypeMap[filters.fundType] || filters.fundType
    if (filters.investField) params.investField = filters.investField
    if (filters.region) params.region = filters.region

    const res = await getFundListApi(params)
    if (res.code === 200) {
      fundList.value = res.data.records || []
      total.value = res.data.total || 0
    } else {
      ElMessage.error(res.message || '获取机构列表失败')
    }
  } catch (e) {
    ElMessage.error('网络异常，获取机构列表失败')
  } finally {
    loading.value = false
  }
}

function goDetail(id) {
  router.push(`/fund/detail/${id}`)
}

// ============ 一键搜索 ============
const crawlDialogVisible = ref(false)
const crawlKeyword = ref('')
const crawlLoading = ref(false)
const crawlList = ref([])

function handleFetchLatestFund() {
  crawlDialogVisible.value = true
  crawlKeyword.value = ''
  crawlList.value = []
  // 自动触发一次搜索
  doCrawlSearch()
}

async function doCrawlSearch() {
  crawlLoading.value = true
  try {
    const params = {}
    if (crawlKeyword.value) params.keyword = crawlKeyword.value
    const res = await searchLatestFundsApi(params)
    if (res.code === 200) {
      crawlList.value = res.data || []
    } else {
      ElMessage.error(res.message || '搜索失败')
    }
  } catch (e) {
    ElMessage.error('网络异常，搜索失败')
  } finally {
    crawlLoading.value = false
  }
}

async function handleImportFund(item) {
  try {
    const res = await importCrawledFundApi(item.tempId)
    if (res.code === 200) {
      ElMessage.success('纳入成功')
      item.imported = true
      // 纳入成功后自动刷新列表，更新总数
      fetchList()
    } else {
      ElMessage.error(res.message || '纳入失败')
    }
  } catch (e) {
    ElMessage.error('网络异常，纳入失败')
  }
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped lang="scss">
.fund-page {
  .search-section {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 16px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

    .search-bar {
      max-width: 640px;
      margin: 0 auto 16px;
    }

    .filter-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;

      .filter-left {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
      }

      .filter-item {
        display: flex;
        align-items: center;
        gap: 6px;

        .filter-label {
          font-size: 13px;
          color: #606266;
          white-space: nowrap;
        }
      }
    }
  }

  .sort-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding: 0 4px;

    .sort-left {
      font-size: 14px;
      color: #606266;

      b {
        color: #409eff;
        margin: 0 4px;
      }
    }
  }

  .fund-list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;

    .fund-card {
      display: flex;
      gap: 16px;
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
      }

      .fund-logo {
        flex-shrink: 0;
        width: 60px;
        height: 60px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;

        &.logo-vc { background: linear-gradient(135deg, #667eea, #764ba2); }
        &.logo-pe { background: linear-gradient(135deg, #f093fb, #f5576c); }
        &.logo-angel { background: linear-gradient(135deg, #4facfe, #00f2fe); }
        &.logo-industry { background: linear-gradient(135deg, #43e97b, #38f9d7); }
        &.logo-fof { background: linear-gradient(135deg, #fa709a, #fee140); }
        &.logo-gov { background: linear-gradient(135deg, #30cfd0, #330867); }
      }

      .fund-info {
        flex: 1;
        min-width: 0;

        .fund-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 8px;

          .fund-name {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
            margin: 0;
            flex: 1;
          }

          .fund-tags {
            display: flex;
            gap: 6px;
            flex-wrap: wrap;
            justify-content: flex-end;
          }
        }

        .fund-meta {
          font-size: 12px;
          color: #909399;
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 8px;

          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }

        .fund-desc {
          font-size: 13px;
          color: #606266;
          line-height: 1.5;
          margin-bottom: 10px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .fund-preference {
          margin-bottom: 10px;

          .pref-item {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
            margin-bottom: 4px;
            font-size: 12px;

            .pref-label {
              color: #909399;
            }

            .pref-value {
              color: #303133;
              font-weight: 500;
            }
          }
        }

        .fund-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;

          .fund-stats {
            font-size: 12px;
            color: #909399;

            .score {
              color: #e6a23c;
              font-size: 16px;
              font-weight: 600;
            }
          }
        }
      }
    }
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: center;
  }
}

/* 一键搜索弹窗样式 */
.crawl-dialog {
  .crawl-toolbar {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }

  .crawl-tip {
    display: flex;
    align-items: center;
    gap: 6px;
    background: #ecf5ff;
    color: #409eff;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
    margin-bottom: 16px;

    b { color: #f56c6c; }
  }

  .crawl-list {
    max-height: 560px;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    padding-right: 4px;
  }

  .crawl-card {
    background: #fafbfc;
    border: 1px solid #ebeef5;
    border-radius: 10px;
    padding: 14px;
    transition: all 0.2s;

    &:hover {
      border-color: #409eff;
      box-shadow: 0 4px 12px rgba(64, 158, 255, 0.1);
    }

    .crawl-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;

      .crawl-tags {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
    }

    .crawl-title {
      font-size: 15px;
      font-weight: 600;
      color: #303133;
      margin: 0 0 8px;
    }

    .crawl-meta {
      font-size: 12px;
      color: #909399;
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 8px;

      span {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }

    .crawl-summary {
      font-size: 12px;
      color: #606266;
      line-height: 1.5;
      margin: 0 0 8px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .crawl-pref {
      margin-bottom: 8px;

      .pref-item {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
        margin-bottom: 4px;
        font-size: 12px;

        .pref-label {
          color: #909399;
        }
      }
    }

    .crawl-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 8px;
      border-top: 1px dashed #ebeef5;

      .crawl-source {
        font-size: 11px;
        color: #c0c4cc;

        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }
  }
}
</style>
