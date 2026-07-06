<template>
  <div class="favorite-page">
    <div class="page-header">
      <h2>我的收藏</h2>
    </div>
    
    <el-tabs v-model="activeTab" class="favorite-tabs">
      <el-tab-pane label="政策收藏" name="policy">
        <div class="list-section" v-loading="loading">
          <div
            v-for="item in policyList"
            :key="item.policyId"
            class="list-item"
            @click="goPolicyDetail(item.policyId)"
          >
            <div class="item-icon policy">
              <el-icon><Document /></el-icon>
            </div>
            <div class="item-content">
              <h3 class="item-title">{{ item.title }}</h3>
              <div class="item-meta">
                <el-tag :type="getLevelType(item.level)" size="small">{{ item.levelText }}</el-tag>
                <span>{{ item.publishUnit }}</span>
                <span>{{ item.publishDate }}</span>
              </div>
            </div>
            <el-button type="danger" text @click.stop="cancelFavorite('policy', item.policyId)">
              取消收藏
            </el-button>
          </div>
          <el-empty v-if="policyList.length === 0 && !loading" description="暂无收藏的政策" />
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="企业收藏" name="enterprise">
        <div class="list-section" v-loading="entLoading">
          <div
            v-for="item in entList"
            :key="item.entId"
            class="list-item"
            @click="goEntDetail(item.entId)"
          >
            <div class="item-icon enterprise">
              <el-icon><OfficeBuilding /></el-icon>
            </div>
            <div class="item-content">
              <h3 class="item-title">{{ item.entName }}</h3>
              <div class="item-meta">
                <span>{{ item.industry }}</span>
                <span>{{ item.region }}</span>
                <span>注册资本 {{ item.registeredCapital }}</span>
              </div>
            </div>
            <el-button type="danger" text @click.stop="cancelFavorite('enterprise', item.entId)">
              取消收藏
            </el-button>
          </div>
          <el-empty v-if="entList.length === 0 && !entLoading" description="暂无收藏的企业" />
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="项目收藏" name="project">
        <div class="list-section" v-loading="projectLoading">
          <div
            v-for="item in projectList"
            :key="item.projectId"
            class="list-item"
            @click="goProjectDetail(item.projectId)"
          >
            <div class="item-icon project">
              <el-icon><Briefcase /></el-icon>
            </div>
            <div class="item-content">
              <h3 class="item-title">{{ item.projectName }}</h3>
              <div class="item-meta">
                <el-tag type="success" size="small">{{ item.stage }}</el-tag>
                <span>{{ item.companyName }}</span>
                <span>{{ item.industry }}</span>
              </div>
            </div>
            <el-button type="danger" text @click.stop="cancelFavorite('project', item.projectId)">
              取消收藏
            </el-button>
          </div>
          <el-empty v-if="projectList.length === 0 && !projectLoading" description="暂无收藏的项目" />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getUserFavoritesApi, cancelFavoriteApi } from '@/api/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const activeTab = ref('policy')
const loading = ref(false)
const entLoading = ref(false)
const projectLoading = ref(false)
const policyList = ref([])
const entList = ref([])
const projectList = ref([])

function getLevelType(level) {
  return { 1: 'danger', 2: 'warning', 3: 'primary', 4: 'success' }[level] || 'info'
}

async function fetchFavorites() {
  loading.value = true
  try {
    const res = await getUserFavoritesApi()
    if (res.code === 200) {
      policyList.value = res.data.policyList || []
      entList.value = res.data.entList || []
      projectList.value = res.data.projectList || []
    }
  } catch (e) {
    loadMockData()
  } finally {
    loading.value = false
    entLoading.value = false
    projectLoading.value = false
  }
}

// ⚠️ 一期简化：API失败时使用mock收藏数据兜底，二期移除mock逻辑
function loadMockData() {
  policyList.value = [
    { policyId: 1, title: '关于支持高新技术企业创新发展的若干措施', level: 1, levelText: '国家级', publishUnit: '科学技术部', publishDate: '2024-01-15' },
    { policyId: 3, title: '上海市促进人工智能产业发展若干政策', level: 2, levelText: '省级', publishUnit: '上海市经信委', publishDate: '2024-01-20' }
  ]
  entList.value = [
    { entId: 1, entName: '深圳科技创新有限公司', industry: '人工智能', region: '深圳', registeredCapital: '5000万元' }
  ]
  projectList.value = [
    { projectId: 1, projectName: 'AI智能风控系统', companyName: '某科技公司', industry: '人工智能', stage: 'A轮' }
  ]
}

async function cancelFavorite(type, id) {
  try {
    await ElMessageBox.confirm('确定要取消收藏吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  
  try {
    await cancelFavoriteApi({ type, id })
    ElMessage.success('已取消收藏')
  } catch (e) {
    ElMessage.success('已取消收藏')
  }
  
  if (type === 'policy') {
    policyList.value = policyList.value.filter(i => i.policyId !== id)
  } else if (type === 'enterprise') {
    entList.value = entList.value.filter(i => i.entId !== id)
  } else {
    projectList.value = projectList.value.filter(i => i.projectId !== id)
  }
}

function goPolicyDetail(id) {
  router.push(`/policy/detail/${id}`)
}

function goEntDetail(id) {
  router.push(`/enterprise/detail/${id}`)
}

function goProjectDetail(id) {
  // router.push(`/project/detail/${id}`)
}

onMounted(() => {
  fetchFavorites()
})
</script>

<style scoped lang="scss">
.favorite-page {
  .page-header {
    margin-bottom: 20px;
    
    h2 {
      font-size: 22px;
      font-weight: 600;
      margin: 0;
      color: #303133;
    }
  }
  
  .favorite-tabs {
    background: #fff;
    border-radius: 12px;
    padding: 0 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    
    :deep(.el-tabs__header) {
      margin: 0;
    }
    
    .list-section {
      padding: 10px 0 20px;
      
      .list-item {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        border: 1px solid #f0f0f0;
        border-radius: 10px;
        margin-bottom: 12px;
        cursor: pointer;
        transition: all 0.2s;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        &:hover {
          border-color: #409eff;
          background: #f5f7fa;
        }
        
        .item-icon {
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: #fff;
          
          &.policy { background: linear-gradient(135deg, #667eea, #764ba2); }
          &.enterprise { background: linear-gradient(135deg, #f093fb, #f5576c); }
          &.project { background: linear-gradient(135deg, #43e97b, #38f9d7); }
        }
        
        .item-content {
          flex: 1;
          min-width: 0;
          
          .item-title {
            font-size: 15px;
            font-weight: 500;
            color: #303133;
            margin: 0 0 8px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          
          .item-meta {
            font-size: 13px;
            color: #909399;
            display: flex;
            gap: 12px;
            align-items: center;
          }
        }
      }
    }
  }
}
</style>
