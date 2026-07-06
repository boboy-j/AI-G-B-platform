<template>
  <div class="enterprise-page">
    <!-- 搜索区域 -->
    <div class="search-section">
      <div class="search-bar">
        <el-input
          v-model="keyword"
          size="large"
          placeholder="搜索企业名称、行业、产品..."
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
          <template #append>
            <el-button type="primary" @click="handleSearch">搜索企业</el-button>
          </template>
        </el-input>
      </div>

      <div class="filter-bar">
        <div class="filter-left">
          <div class="filter-item">
            <span class="filter-label">行业：</span>
            <el-select v-model="filters.industry" placeholder="全部" clearable style="width: 140px" @change="handleFilterChange">
              <el-option v-for="item in industryOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>

          <div class="filter-item">
            <span class="filter-label">地区：</span>
            <el-select v-model="filters.region" placeholder="全部" clearable style="width: 140px" @change="handleFilterChange">
              <el-option v-for="item in regionOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>

          <div class="filter-item">
            <span class="filter-label">资质：</span>
            <el-select v-model="filters.qualification" placeholder="全部" clearable style="width: 160px" @change="handleFilterChange">
              <el-option v-for="item in qualificationOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>
        </div>

        <el-button type="primary" plain @click="handleFetchLatestEnterprise">
          <el-icon><Download /></el-icon>
          一键搜索最新企业
        </el-button>
      </div>
    </div>

    <!-- 排序栏 -->
    <div class="sort-bar">
      <div class="sort-left">
        共 <b>{{ total }}</b> 家企业
      </div>
      <div class="sort-right">
        <el-radio-group v-model="sortBy" size="default" @change="handleSortChange">
          <el-radio-button value="score">综合评分</el-radio-button>
          <el-radio-button value="regCapital">注册资本</el-radio-button>
          <el-radio-button value="establishDate">成立时间</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- 企业列表 -->
    <div class="enterprise-list" v-loading="loading">
      <div v-for="ent in sortedEntList" :key="ent.entId" class="ent-card" @click="goDetail(ent.entId)">
        <div class="ent-logo">
          <el-icon :size="32" color="#fff"><OfficeBuilding /></el-icon>
        </div>

        <div class="ent-info">
          <div class="ent-header">
            <h3 class="ent-name">{{ ent.entName }}</h3>
            <div class="ent-tags">
              <el-tag v-for="tag in ent.qualifications || []" :key="tag" :type="getTagType(tag)" effect="dark" size="small">
                {{ tag }}
              </el-tag>
              <el-tag v-if="ent.certStatusText" type="success" effect="plain" size="small">{{ ent.certStatusText }}</el-tag>
            </div>
          </div>

          <div class="ent-meta">
            <span><el-icon><Briefcase /></el-icon> {{ ent.industry }}{{ ent.industryTwo ? ' / ' + ent.industryTwo : '' }}</span>
            <span><el-icon><Location /></el-icon> {{ ent.region }}</span>
            <span v-if="ent.regCapital"><el-icon><Money /></el-icon> 注册资本 {{ formatCapital(ent.regCapital) }}万元</span>
            <span v-if="ent.employeeCount"><el-icon><User /></el-icon> {{ ent.employeeCount }}人</span>
            <span v-if="ent.scaleText" class="scale-tag">{{ ent.scaleText }}</span>
          </div>

          <div class="ent-desc">{{ ent.intro || ent.businessScope }}</div>

          <div class="ent-footer">
            <div class="ent-stats">
              <span>评分 <b class="score">{{ ent.score || 0 }}</b></span>
              <span v-if="ent.annualRevenue">年营收 {{ formatCapital(ent.annualRevenue) }}万元</span>
            </div>
            <el-button type="primary" size="small" text>
              查看详情 <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </div>
      </div>

      <el-empty v-if="entList.length === 0 && !loading" description="暂无企业数据" />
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

    <!-- 一键搜索最新企业弹窗 -->
    <el-dialog
      v-model="crawlDialogVisible"
      title="一键搜索最新企业"
      width="960px"
      top="5vh"
      :close-on-click-modal="false"
      destroy-on-close
      class="crawl-dialog"
    >
      <div class="crawl-toolbar">
        <el-input
          v-model="crawlKeyword"
          placeholder="输入关键词搜索（如：人工智能、芯片、生物医药...）"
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
        共搜索到 <b>{{ crawlList.length }}</b> 家最新企业，管理员可选择性纳入企业库
      </div>

      <div class="crawl-list" v-loading="crawlLoading">
        <div v-for="item in crawlList" :key="item.tempId" class="crawl-card">
          <div class="crawl-card-header">
            <div class="crawl-tags">
              <el-tag size="small" type="primary" effect="dark">{{ item.industry }}</el-tag>
              <el-tag size="small" type="success" effect="plain" v-if="item.industryTwo">{{ item.industryTwo }}</el-tag>
              <el-tag size="small" type="warning" effect="plain">{{ item.scaleText }}</el-tag>
            </div>
            <el-tag v-if="item.imported" type="success" size="small" effect="dark">已纳入</el-tag>
          </div>

          <h4 class="crawl-title">{{ item.entName }}</h4>

          <div class="crawl-meta">
            <span><el-icon><User /></el-icon> 法人: {{ item.legalPerson }}</span>
            <span><el-icon><Location /></el-icon> {{ item.region }}</span>
            <span v-if="item.regCapital"><el-icon><Money /></el-icon> {{ item.regCapital }}</span>
            <span v-if="item.employeeCount"><el-icon><OfficeBuilding /></el-icon> {{ item.employeeCount }}人</span>
          </div>

          <p class="crawl-summary">{{ item.intro }}</p>

          <div class="crawl-scope" v-if="item.businessScope">
            <el-icon><Document /></el-icon>
            <span>{{ item.businessScope }}</span>
          </div>

          <div class="crawl-card-footer">
            <div class="crawl-source">
              <span><el-icon><Link /></el-icon> 来源: {{ item.sourceSite }}</span>
              <span v-if="item.annualRevenue" class="revenue"><el-icon><Money /></el-icon> 年营收 {{ item.annualRevenue }}</span>
            </div>
            <el-button v-if="!item.imported" type="primary" size="small" @click="handleImportEnterprise(item)">
              <el-icon><Plus /></el-icon>
              纳入企业库
            </el-button>
            <el-button v-else type="success" size="small" disabled>
              <el-icon><Check /></el-icon>
              已纳入
            </el-button>
          </div>
        </div>

        <el-empty v-if="crawlList.length === 0 && !crawlLoading" description="暂无搜索结果，点击搜索按钮获取最新企业信息" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getEnterpriseListApi, searchLatestEnterprisesApi, importCrawledEnterpriseApi } from '@/api/enterprise'

const router = useRouter()

const loading = ref(false)
const keyword = ref('')
const sortBy = ref('score')
const total = ref(0)
const entList = ref([])

const filters = reactive({
  industry: '',
  region: '',
  qualification: ''
})

const pagination = reactive({
  current: 1,
  size: 12
})

const industryOptions = [
  '信息技术', '人工智能', '智能制造', '新能源', '生物医药', '新材料', '集成电路',
  '航空航天', '海洋经济', '金融服务', '数字贸易'
]

const regionOptions = [
  '北京', '上海', '深圳', '广州', '杭州', '成都', '武汉', '西安',
  '南京', '青岛', '长沙', '苏州', '天津', '重庆', '合肥', '郑州',
  '福州', '南昌', '昆明', '大连', '厦门', '贵阳', '无锡', '珠海',
  '济南', '东莞', '哈尔滨'
]

const qualificationOptions = [
  '高新技术企业', '专精特新', '瞪羚企业', '独角兽', '软件企业',
  '科技型中小企业', '制造业单项冠军', '智能制造示范企业', '军工三证'
]

function getTagType(tag) {
  const map = {
    '高新技术企业': 'danger',
    '专精特新': 'warning',
    '独角兽': 'success',
    '瞪羚企业': 'primary',
    '软件企业': 'info',
    '科技型中小企业': 'info',
    '制造业单项冠军': 'danger',
    '智能制造示范企业': 'warning',
    '军工三证': 'danger'
  }
  return map[tag] || 'info'
}

function formatCapital(val) {
  if (!val) return '0'
  if (typeof val === 'string') return val
  if (val >= 10000) return (val / 10000).toFixed(2) + '亿'
  return val.toLocaleString()
}

// 前端排序（后端已分页，这里仅在当前页内排序展示）
const sortedEntList = computed(() => {
  const list = [...entList.value]
  if (sortBy.value === 'score') {
    list.sort((a, b) => (b.score || 0) - (a.score || 0))
  } else if (sortBy.value === 'regCapital') {
    list.sort((a, b) => (b.regCapital || 0) - (a.regCapital || 0))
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
    const res = await getEnterpriseListApi({
      current: pagination.current,
      size: pagination.size,
      keyword: keyword.value,
      industry: filters.industry,
      region: filters.region,
      qualification: filters.qualification
    })
    if (res.code === 200) {
      entList.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (e) {
    console.warn('获取企业列表失败', e)
  } finally {
    loading.value = false
  }
}

function goDetail(id) {
  router.push(`/enterprise/detail/${id}`)
}

// ========== 一键搜索最新企业 ==========
const crawlDialogVisible = ref(false)
const crawlLoading = ref(false)
const crawlList = ref([])
const crawlKeyword = ref('')

async function handleFetchLatestEnterprise() {
  crawlDialogVisible.value = true
  await doCrawlSearch()
}

async function doCrawlSearch() {
  crawlLoading.value = true
  crawlList.value = []
  try {
    const res = await searchLatestEnterprisesApi(crawlKeyword.value)
    if (res.code === 200 && Array.isArray(res.data)) {
      crawlList.value = res.data
    } else {
      ElMessage.info('未搜索到最新企业')
    }
  } catch (e) {
    console.warn('搜索最新企业失败', e)
    ElMessage.error('搜索失败，请稍后重试')
  } finally {
    crawlLoading.value = false
  }
}

async function handleImportEnterprise(item) {
  try {
    const res = await importCrawledEnterpriseApi(item.tempId)
    if (res.code === 200) {
      item.imported = true
      ElMessage.success('已纳入企业库')
      fetchList()
    }
  } catch (e) {
    console.warn('纳入失败', e)
    ElMessage.error('纳入失败，请稍后重试')
  }
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped lang="scss">
.enterprise-page {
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
        font-size: 18px;
        margin: 0 4px;
      }
    }
  }

  .enterprise-list {
    background: #fff;
    padding: 0 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    min-height: 200px;

    .ent-card {
      display: flex;
      gap: 16px;
      padding: 20px 0;
      border-bottom: 1px solid #f0f0f0;
      cursor: pointer;
      transition: all 0.2s;

      &:last-child {
        border-bottom: none;
      }

      &:hover {
        background: #f5f7fa;

        .ent-name {
          color: #409eff;
        }
      }

      .ent-logo {
        flex-shrink: 0;
        width: 56px;
        height: 56px;
        border-radius: 10px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .ent-info {
        flex: 1;
        min-width: 0;

        .ent-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 8px;

          .ent-name {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
            margin: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            transition: color 0.2s;
          }

          .ent-tags {
            display: flex;
            gap: 6px;
            flex-shrink: 0;
            flex-wrap: wrap;
          }
        }

        .ent-meta {
          font-size: 13px;
          color: #909399;
          display: flex;
          gap: 16px;
          margin-bottom: 8px;
          flex-wrap: wrap;

          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }

          .scale-tag {
            color: #409eff;
            background: #ecf5ff;
            padding: 2px 8px;
            border-radius: 4px;
          }
        }

        .ent-desc {
          font-size: 13px;
          color: #606266;
          line-height: 1.5;
          margin-bottom: 12px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .ent-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;

          .ent-stats {
            font-size: 12px;
            color: #909399;
            display: flex;
            gap: 16px;

            b {
              color: #e6a23c;
              font-size: 14px;
            }

            .score {
              color: #e6a23c;
            }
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
      }

      .crawl-summary {
        font-size: 13px;
        color: #606266;
        line-height: 1.6;
        margin: 0 0 10px;
        padding: 8px 12px;
        background: #f5f7fa;
        border-radius: 6px;
      }

      .crawl-scope {
        font-size: 12px;
        color: #909399;
        line-height: 1.5;
        margin-bottom: 12px;
        display: flex;
        gap: 6px;
        align-items: flex-start;

        .el-icon {
          margin-top: 2px;
          flex-shrink: 0;
        }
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

          .revenue {
            color: #e6a23c;
            font-weight: 500;
          }
        }
      }
    }
  }
}
</style>
