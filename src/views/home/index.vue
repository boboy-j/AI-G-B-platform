<template>
  <div class="home-page">
    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card policy">
        <div class="card-icon">
          <el-icon><Document /></el-icon>
        </div>
        <div class="card-content">
          <div class="card-title">政策总量</div>
          <div class="card-value">{{ homeStats?.policyCount || 0 }}</div>
          <div class="card-trend" v-if="homeStats?.policyIncrease">
            <el-icon><ArrowUp /></el-icon>
            <span>较上周 {{ homeStats.policyIncrease }}</span>
          </div>
        </div>
      </div>
      
      <div class="stat-card enterprise">
        <div class="card-icon">
          <el-icon><OfficeBuilding /></el-icon>
        </div>
        <div class="card-content">
          <div class="card-title">入驻企业</div>
          <div class="card-value">{{ homeStats?.enterpriseCount || 0 }}</div>
          <div class="card-trend" v-if="homeStats?.enterpriseIncrease">
            <el-icon><ArrowUp /></el-icon>
            <span>较上周 {{ homeStats.enterpriseIncrease }}</span>
          </div>
        </div>
      </div>
      
      <div class="stat-card project">
        <div class="card-icon">
          <el-icon><Briefcase /></el-icon>
        </div>
        <div class="card-content">
          <div class="card-title">招商项目</div>
          <div class="card-value">{{ homeStats?.projectCount || 0 }}</div>
          <div class="card-trend" v-if="homeStats?.projectIncrease">
            <el-icon><ArrowUp /></el-icon>
            <span>较上周 {{ homeStats.projectIncrease }}</span>
          </div>
        </div>
      </div>
      
      <div class="stat-card fund">
        <div class="card-icon">
          <el-icon><Money /></el-icon>
        </div>
        <div class="card-content">
          <div class="card-title">投资机构</div>
          <div class="card-value">{{ homeStats?.institutionCount || 0 }}</div>
          <div class="card-trend" v-if="homeStats?.institutionIncrease">
            <el-icon><ArrowUp /></el-icon>
            <span>较上周 {{ homeStats.institutionIncrease }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 主要内容区 -->
    <div class="main-content">
      <!-- 左侧：政策推荐 -->
      <div class="content-left">
        <div class="section-header">
          <h3 class="section-title">
            <el-icon><Star /></el-icon>
            热门政策
          </h3>
          <router-link to="/policy" class="more-link">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>
        
        <div class="policy-list" v-loading="loading">
          <div
            v-for="policy in hotPolicies"
            :key="policy.policyId"
            class="policy-item"
            @click="goPolicyDetail(policy.policyId)"
          >
            <div class="policy-tag" :class="'level-' + policy.level">
              {{ policy.levelText }}
            </div>
            <div class="policy-info">
              <div class="policy-title">{{ policy.title }}</div>
              <div class="policy-meta">
                <span><el-icon><Building /></el-icon> {{ policy.publishUnit }}</span>
                <span><el-icon><Calendar /></el-icon> {{ policy.publishDate }}</span>
              </div>
            </div>
            <div class="policy-action">
              <el-button type="primary" link>
                查看详情 <el-icon><Right /></el-icon>
              </el-button>
            </div>
          </div>
          
          <el-empty v-if="hotPolicies.length === 0 && !loading" description="暂无政策数据" />
        </div>
      </div>
      
      <!-- 右侧：快速入口 + 推荐政策 -->
      <div class="content-right">
        <!-- 快速入口 -->
        <div class="quick-entry">
          <h3 class="section-title">
            <el-icon><Lightning /></el-icon>
            快速入口
          </h3>
          <div class="entry-grid">
            <div class="entry-item" @click="$router.push('/matching')">
              <div class="entry-icon match">
                <el-icon><MagicStick /></el-icon>
              </div>
              <span>智能匹配</span>
            </div>
            <div class="entry-item" @click="$router.push('/policy')">
              <div class="entry-icon policy">
                <el-icon><Search /></el-icon>
              </div>
              <span>政策检索</span>
            </div>
            <div class="entry-item" @click="$router.push('/enterprise')">
              <div class="entry-icon ent">
                <el-icon><OfficeBuilding /></el-icon>
              </div>
              <span>企业服务</span>
            </div>
            <div class="entry-item" @click="$router.push('/project')">
              <div class="entry-icon project">
                <el-icon><Flag /></el-icon>
              </div>
              <span>招商对接</span>
            </div>
          </div>
        </div>
        
        <!-- 推荐政策 -->
        <div class="recommend-section">
          <h3 class="section-title">
            <el-icon><Sunny /></el-icon>
            热门推荐
          </h3>
          <div class="recommend-list" v-loading="recommendLoading">
            <div
              v-for="policy in recommendPolicies"
              :key="policy.policyId"
              class="recommend-item"
              @click="goPolicyDetail(policy.policyId)"
            >
              <div class="recommend-title">{{ policy.title }}</div>
              <div class="recommend-meta">
                <span class="type-tag">{{ policy.policyType }}</span>
                <span class="deadline" v-if="policy.deadline">
                  截止: {{ policy.deadline }}
                </span>
              </div>
            </div>
            <el-empty v-if="recommendPolicies.length === 0 && !recommendLoading" description="暂无推荐" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getHomeStatsApi } from '@/api/home'
import { getPolicyListApi } from '@/api/policy'

const router = useRouter()

const loading = ref(false)
const recommendLoading = ref(false)
const homeStats = ref(null)
const hotPolicies = ref([])
const recommendPolicies = ref([])

async function fetchHomeStats() {
  loading.value = true
  try {
    const res = await getHomeStatsApi()
    if (res.code === 200) {
      homeStats.value = res.data
      hotPolicies.value = res.data.hotPolicies || []
      recommendPolicies.value = res.data.recommendPolicies || []
    }
  } catch (e) {
    // 加载失败时用模拟数据兜底
    loadMockData()
  } finally {
    loading.value = false
    recommendLoading.value = false
  }
}

function loadMockData() {
  homeStats.value = {
    policyCount: 1280,
    policyIncrease: 56,
    enterpriseCount: 860,
    enterpriseIncrease: 32,
    projectCount: 245,
    projectIncrease: 15,
    institutionCount: 128,
    institutionIncrease: 8
  }
  hotPolicies.value = [
    { policyId: 1, title: '关于支持高新技术企业创新发展的若干措施', publishUnit: '科学技术部', level: 1, levelText: '国家级', publishDate: '2024-01-15', policyType: '资金补贴' },
    { policyId: 2, title: '北京市支持中小企业发展专项资金申报指南', publishUnit: '北京市经信局', level: 2, levelText: '省级', publishDate: '2024-02-01', policyType: '资金补贴' },
    { policyId: 3, title: '上海市促进人工智能产业发展若干政策', publishUnit: '上海市经信委', level: 2, levelText: '省级', publishDate: '2024-01-20', policyType: '税收优惠' }
  ]
  recommendPolicies.value = [
    { policyId: 4, title: '深圳市专精特新中小企业培育行动计划', policyType: '资质认定', deadline: '2025-12-31' },
    { policyId: 5, title: '广州市黄埔区人才引进奖励政策', policyType: '人才引进', deadline: '2024-12-31' }
  ]
}

function goPolicyDetail(id) {
  router.push(`/policy/detail/${id}`)
}

onMounted(() => {
  fetchHomeStats()
})
</script>

<style scoped lang="scss">
.home-page {
  .stat-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 20px;
    
    .stat-card {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 20px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
      transition: all 0.3s;
      
      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
      }
      
      .card-icon {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        color: #fff;
      }
      
      &.policy .card-icon {
        background: linear-gradient(135deg, #667eea, #764ba2);
      }
      &.enterprise .card-icon {
        background: linear-gradient(135deg, #f093fb, #f5576c);
      }
      &.project .card-icon {
        background: linear-gradient(135deg, #4facfe, #00f2fe);
      }
      &.fund .card-icon {
        background: linear-gradient(135deg, #43e97b, #38f9d7);
      }
      
      .card-content {
        flex: 1;
        
        .card-title {
          font-size: 14px;
          color: #909399;
          margin-bottom: 8px;
        }
        
        .card-value {
          font-size: 32px;
          font-weight: bold;
          color: #303133;
          line-height: 1;
          margin-bottom: 8px;
        }
        
        .card-trend {
          font-size: 12px;
          color: #67c23a;
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }
  }
  
  .main-content {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 20px;
    margin-bottom: 20px;
  }
  
  .content-left, .content-right {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  }
  
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    
    .more-link {
      font-size: 14px;
      color: #409eff;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      
      &:hover {
        text-decoration: underline;
      }
    }
  }
  
  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
  }
  
  .policy-list {
    .policy-item {
      display: flex;
      align-items: center;
      padding: 16px 0;
      border-bottom: 1px solid #f0f0f0;
      cursor: pointer;
      transition: background 0.2s;
      
      &:last-child {
        border-bottom: none;
      }
      
      &:hover {
        background: #fafafa;
        margin: 0 -20px;
        padding-left: 20px;
        padding-right: 20px;
      }
      
      .policy-tag {
        flex-shrink: 0;
        padding: 4px 10px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 500;
        margin-right: 16px;
        
        &.level-1 { background: #fef0f0; color: #f56c6c; }
        &.level-2 { background: #fdf6ec; color: #e6a23c; }
        &.level-3 { background: #ecf5ff; color: #409eff; }
        &.level-4 { background: #f0f9eb; color: #67c23a; }
      }
      
      .policy-info {
        flex: 1;
        min-width: 0;
        
        .policy-title {
          font-size: 15px;
          color: #303133;
          font-weight: 500;
          margin-bottom: 6px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        
        .policy-meta {
          font-size: 13px;
          color: #909399;
          display: flex;
          gap: 20px;
          
          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }
      }
      
      .policy-action {
        flex-shrink: 0;
      }
    }
  }
  
  .quick-entry {
    margin-bottom: 24px;
    
    .section-title {
      margin-bottom: 16px;
    }
    
    .entry-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      
      .entry-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 16px 8px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;
        
        &:hover {
          background: #f5f7fa;
          transform: scale(1.05);
        }
        
        .entry-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          color: #fff;
          
          &.match { background: linear-gradient(135deg, #667eea, #764ba2); }
          &.policy { background: linear-gradient(135deg, #f093fb, #f5576c); }
          &.ent { background: linear-gradient(135deg, #4facfe, #00f2fe); }
          &.project { background: linear-gradient(135deg, #43e97b, #38f9d7); }
        }
        
        span {
          font-size: 12px;
          color: #606266;
        }
      }
    }
  }
  
  .recommend-section {
    .section-title {
      margin-bottom: 16px;
    }

    .recommend-list {
      .recommend-item {
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;
        cursor: pointer;

        &:last-child {
          border-bottom: none;
        }

        &:hover .recommend-title {
          color: #409eff;
        }

        .recommend-title {
          font-size: 14px;
          color: #303133;
          margin-bottom: 6px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color 0.2s;
        }

        .recommend-meta {
          display: flex;
          justify-content: space-between;
          font-size: 12px;

          .type-tag {
            padding: 2px 8px;
            background: #ecf5ff;
            color: #409eff;
            border-radius: 4px;
          }

          .deadline {
            color: #f56c6c;
          }
        }
      }
    }
  }
}
</style>
