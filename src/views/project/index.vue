<template>
  <div class="project-page">
    <!-- 搜索区域 -->
    <div class="search-section">
      <div class="search-bar">
        <el-input
          v-model="keyword"
          size="large"
          placeholder="搜索项目名称、行业、地区..."
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
          <template #append>
            <el-button type="primary" @click="handleSearch">搜索项目</el-button>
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
            <el-select v-model="filters.region" placeholder="全部" clearable filterable style="width: 140px" @change="handleFilterChange">
              <el-option v-for="item in regionOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>

          <div class="filter-item">
            <span class="filter-label">类型：</span>
            <el-select v-model="filters.type" placeholder="全部" clearable style="width: 140px" @change="handleFilterChange">
              <el-option label="产业园区" value="1" />
              <el-option label="招商项目" value="2" />
              <el-option label="合作项目" value="3" />
            </el-select>
          </div>

          <div class="filter-item">
            <span class="filter-label">进度：</span>
            <el-select v-model="filters.progress" placeholder="全部" clearable style="width: 140px" @change="handleFilterChange">
              <el-option label="招商中" value="1" />
              <el-option label="洽谈中" value="2" />
              <el-option label="已落地" value="3" />
            </el-select>
          </div>
        </div>

        <el-button type="primary" plain @click="handleFetchLatestProject">
          <el-icon><Download /></el-icon>
          一键搜索最新项目
        </el-button>
      </div>
    </div>

    <!-- 排序栏 -->
    <div class="sort-bar">
      <div class="sort-left">
        共 <b>{{ total }}</b> 个招商项目
      </div>
      <div class="sort-right">
        <el-radio-group v-model="sortBy" size="default" @change="handleSortChange">
          <el-radio-button value="score">综合评分</el-radio-button>
          <el-radio-button value="browseCount">关注度</el-radio-button>
          <el-radio-button value="investScale">投资规模</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- 项目列表 -->
    <div class="project-list" v-loading="loading">
      <div v-for="p in sortedProjectList" :key="p.projectId" class="project-card" @click="goDetail(p.projectId)">
        <div class="card-cover" :style="{ background: getCoverGradient(p.industry) }">
          <el-icon :size="32" color="#fff"><Briefcase /></el-icon>
          <div class="card-tags">
            <el-tag v-if="p.isTop === 1" type="danger" effect="dark" size="small">置顶</el-tag>
            <el-tag v-if="p.isRecommend === 1" type="warning" effect="dark" size="small">推荐</el-tag>
          </div>
        </div>

        <div class="card-body">
          <div class="card-header">
            <h3 class="project-title">{{ p.title }}</h3>
            <el-tag :type="getProgressTagType(p.progress)" effect="dark" size="small">{{ p.progressText }}</el-tag>
          </div>

          <div class="project-meta">
            <span><el-icon><Briefcase /></el-icon> {{ p.industry }}</span>
            <span><el-icon><Location /></el-icon> {{ p.region }}</span>
            <span v-if="p.investScale"><el-icon><Money /></el-icon> 投资规模 {{ p.investScale }}</span>
            <span v-if="p.landNeed"><el-icon><House /></el-icon> 用地 {{ p.landNeed }}</span>
            <span class="type-tag">{{ p.typeText }}</span>
          </div>

          <div class="project-desc">{{ p.intro }}</div>

          <div class="project-footer">
            <div class="project-stats">
              <span>评分 <b class="score">{{ p.score || 0 }}</b></span>
              <span><el-icon><View /></el-icon> {{ p.browseCount || 0 }} 浏览</span>
              <span><el-icon><ChatDotRound /></el-icon> {{ p.dockingCount || 0 }} 对接</span>
            </div>
            <el-button type="primary" size="small" text>
              查看详情 <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </div>
      </div>

      <el-empty v-if="projectList.length === 0 && !loading" description="暂无项目数据" />
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :total="total"
        :page-sizes="[12, 24, 48]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchList"
        @current-change="fetchList"
      />
    </div>

    <!-- 一键搜索最新项目弹窗 -->
    <el-dialog
      v-model="crawlDialogVisible"
      title="一键搜索最新招商项目"
      width="960px"
      top="5vh"
      :close-on-click-modal="false"
      destroy-on-close
      class="crawl-dialog"
    >
      <div class="crawl-toolbar">
        <el-input
          v-model="crawlKeyword"
          placeholder="输入关键词搜索（如：人工智能、新能源、产业园...）"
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
        共搜索到 <b>{{ crawlList.length }}</b> 个最新招商项目，管理员可选择性纳入项目库
      </div>

      <div class="crawl-list" v-loading="crawlLoading">
        <div v-for="item in crawlList" :key="item.tempId" class="crawl-card">
          <div class="crawl-card-header">
            <div class="crawl-tags">
              <el-tag size="small" type="primary" effect="dark">{{ item.industry }}</el-tag>
              <el-tag size="small" type="success" effect="plain">{{ item.region }}</el-tag>
              <el-tag size="small" type="warning" effect="plain" v-if="item.investScale">投资 {{ item.investScale }}</el-tag>
              <el-tag size="small" type="info" effect="plain" v-if="item.landNeed">用地 {{ item.landNeed }}</el-tag>
            </div>
            <el-tag v-if="item.imported" type="success" size="small" effect="dark">已纳入</el-tag>
          </div>

          <h4 class="crawl-title">{{ item.title }}</h4>

          <p class="crawl-summary">{{ item.intro }}</p>

          <div class="crawl-advantage" v-if="item.advantage">
            <el-icon><Star /></el-icon>
            <span>{{ item.advantage }}</span>
          </div>

          <div class="crawl-card-footer">
            <div class="crawl-source">
              <span><el-icon><Link /></el-icon> 来源: {{ item.sourceSite }}</span>
              <span v-if="item.contactName"><el-icon><User /></el-icon> {{ item.contactName }}</span>
            </div>
            <el-button v-if="!item.imported" type="primary" size="small" @click="handleImportProject(item)">
              <el-icon><Plus /></el-icon>
              纳入项目库
            </el-button>
            <el-button v-else type="success" size="small" disabled>
              <el-icon><Check /></el-icon>
              已纳入
            </el-button>
          </div>
        </div>

        <el-empty v-if="crawlList.length === 0 && !crawlLoading" description="暂无搜索结果，点击搜索按钮获取最新项目信息" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getProjectListApi, searchLatestProjectsApi, importCrawledProjectApi } from '@/api/project'

const router = useRouter()

const loading = ref(false)
const keyword = ref('')
const sortBy = ref('score')
const total = ref(0)
const projectList = ref([])

const filters = reactive({
  industry: '',
  region: '',
  type: '',
  progress: ''
})

const pagination = reactive({
  current: 1,
  size: 12
})

const industryOptions = [
  '信息技术', '人工智能', '智能制造', '新能源', '生物医药', '新材料',
  '集成电路', '航空航天', '海洋经济', '新能源汽车'
]

const regionOptions = [
  '北京', '上海', '深圳', '广州', '杭州', '成都', '武汉', '西安',
  '南京', '青岛', '长沙', '苏州', '天津', '重庆', '合肥', '郑州',
  '福州', '南昌', '昆明', '大连', '厦门', '贵阳', '无锡', '珠海',
  '济南', '东莞', '哈尔滨'
]

function getProgressTagType(progress) {
  const map = { 0: 'info', 1: 'success', 2: 'warning', 3: 'primary', 4: 'danger' }
  return map[progress] || 'info'
}

function getCoverGradient(industry) {
  const gradients = {
    '信息技术': 'linear-gradient(135deg, #667eea, #764ba2)',
    '人工智能': 'linear-gradient(135deg, #f093fb, #f5576c)',
    '智能制造': 'linear-gradient(135deg, #4facfe, #00f2fe)',
    '新能源': 'linear-gradient(135deg, #43e97b, #38f9d7)',
    '生物医药': 'linear-gradient(135deg, #fa709a, #fee140)',
    '新材料': 'linear-gradient(135deg, #a8edea, #fed6e3)',
    '集成电路': 'linear-gradient(135deg, #ff9a9e, #fad0c4)',
    '航空航天': 'linear-gradient(135deg, #5ee7df, #b490ca)',
    '海洋经济': 'linear-gradient(135deg, #2af598, #009efd)',
    '新能源汽车': 'linear-gradient(135deg, #f6d365, #fda085)'
  }
  return gradients[industry] || 'linear-gradient(135deg, #667eea, #764ba2)'
}

// 前端排序（仅在当前页内排序）
const sortedProjectList = computed(() => {
  const list = [...projectList.value]
  if (sortBy.value === 'score') {
    list.sort((a, b) => (b.score || 0) - (a.score || 0))
  } else if (sortBy.value === 'browseCount') {
    list.sort((a, b) => (b.browseCount || 0) - (a.browseCount || 0))
  } else if (sortBy.value === 'investScale') {
    // 投资规模字符串解析（如"50亿元"→50, "5亿元"→5）
    const parseAmount = (s) => {
      if (!s) return 0
      const m = String(s).match(/([\d.]+)\s*亿/)
      return m ? parseFloat(m[1]) : 0
    }
    list.sort((a, b) => parseAmount(b.investScale) - parseAmount(a.investScale))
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
  // 仅前端排序
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getProjectListApi({
      current: pagination.current,
      size: pagination.size,
      keyword: keyword.value,
      ...filters
    })
    if (res.code === 200) {
      projectList.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (e) {
    console.warn('获取项目列表失败', e)
  } finally {
    loading.value = false
  }
}

function goDetail(id) {
  router.push(`/project/detail/${id}`)
}

// ========== 一键搜索最新项目 ==========
const crawlDialogVisible = ref(false)
const crawlLoading = ref(false)
const crawlList = ref([])
const crawlKeyword = ref('')

async function handleFetchLatestProject() {
  crawlDialogVisible.value = true
  await doCrawlSearch()
}

async function doCrawlSearch() {
  crawlLoading.value = true
  crawlList.value = []
  try {
    const res = await searchLatestProjectsApi(crawlKeyword.value)
    if (res.code === 200 && Array.isArray(res.data)) {
      crawlList.value = res.data
    } else {
      ElMessage.info('未搜索到最新项目')
    }
  } catch (e) {
    console.warn('搜索最新项目失败', e)
    ElMessage.error('搜索失败，请稍后重试')
  } finally {
    crawlLoading.value = false
  }
}

async function handleImportProject(item) {
  try {
    const res = await importCrawledProjectApi(item.tempId)
    if (res.code === 200) {
      item.imported = true
      ElMessage.success('已纳入项目库')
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
.project-page {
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

  .project-list {
    background: #fff;
    padding: 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    min-height: 200px;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;

    .project-card {
      border: 1px solid #f0f0f0;
      border-radius: 10px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      flex-direction: column;

      &:hover {
        border-color: #409eff;
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(64, 158, 255, 0.1);

        .project-title {
          color: #409eff;
        }
      }

      .card-cover {
        height: 100px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;

        .card-tags {
          position: absolute;
          top: 8px;
          right: 8px;
          display: flex;
          gap: 6px;
        }
      }

      .card-body {
        padding: 16px;
        flex: 1;
        display: flex;
        flex-direction: column;

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 8px;

          .project-title {
            font-size: 15px;
            font-weight: 600;
            color: #303133;
            margin: 0;
            line-height: 1.4;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            transition: color 0.2s;
          }
        }

        .project-meta {
          font-size: 12px;
          color: #909399;
          display: flex;
          gap: 12px;
          margin-bottom: 8px;
          flex-wrap: wrap;

          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }

          .type-tag {
            color: #409eff;
            background: #ecf5ff;
            padding: 2px 8px;
            border-radius: 4px;
          }
        }

        .project-desc {
          font-size: 13px;
          color: #606266;
          line-height: 1.5;
          flex: 1;
          margin-bottom: 12px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .project-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 12px;
          border-top: 1px solid #f0f0f0;

          .project-stats {
            font-size: 12px;
            color: #909399;
            display: flex;
            gap: 12px;

            b {
              color: #e6a23c;
              font-size: 14px;
            }

            .score {
              color: #e6a23c;
            }

            span {
              display: flex;
              align-items: center;
              gap: 4px;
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

      .crawl-summary {
        font-size: 13px;
        color: #606266;
        line-height: 1.6;
        margin: 0 0 10px;
        padding: 8px 12px;
        background: #f5f7fa;
        border-radius: 6px;
      }

      .crawl-advantage {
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
          color: #e6a23c;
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
        }
      }
    }
  }
}
</style>
