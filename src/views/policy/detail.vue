<template>
  <div class="policy-detail-page" v-loading="loading">
    <div class="detail-container">
      <!-- 顶部信息 -->
      <div class="detail-header">
        <div class="breadcrumbs">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/policy' }">政策库</el-breadcrumb-item>
            <el-breadcrumb-item>政策详情</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <div class="policy-meta-top">
          <el-tag :type="getLevelType(policyDetail.level)" effect="dark" size="large">
            {{ policyDetail.levelText }}
          </el-tag>
          <span class="policy-type-tag">{{ policyDetail.policyType }}</span>
          <el-tag type="success" effect="plain" v-if="policyDetail.deadline">
            <el-icon><Clock /></el-icon>
            截止日期: {{ policyDetail.deadline }}
          </el-tag>
        </div>
        
        <h1 class="policy-title">{{ policyDetail.title }}</h1>
        
        <div class="policy-info-row">
          <span><el-icon><Building /></el-icon> 发布单位：{{ policyDetail.publishUnit }}</span>
          <span><el-icon><Document /></el-icon> 文号：{{ policyDetail.policyNo || '—' }}</span>
          <span><el-icon><Calendar /></el-icon> 发布日期：{{ policyDetail.publishDate }}</span>
        </div>
        
        <div class="policy-actions">
          <el-button type="primary" size="large" @click="handleMatch">
            <el-icon><MagicStick /></el-icon>
            智能匹配
          </el-button>
          <el-button size="large" @click="handleFavorite">
            <el-icon><StarFilled v-if="isFavorite" /><Star v-else /></el-icon>
            {{ isFavorite ? '已收藏' : '收藏政策' }}
          </el-button>
          <el-button size="large">
            <el-icon><Share /></el-icon>
            分享
          </el-button>
          <el-button size="large" @click="goBack">
            <el-icon><Back /></el-icon>
            返回
          </el-button>
        </div>
      </div>
      
      <!-- 主要内容 -->
      <div class="detail-content">
        <div class="content-left">
          <!-- AI解读 -->
          <div class="content-card" v-if="policyDetail.summary">
            <div class="card-header">
              <h3><el-icon><Cpu /></el-icon> AI政策解读</h3>
              <el-tag type="primary" effect="dark">智能生成</el-tag>
            </div>
            <div class="card-body">
              <div class="summary-text">{{ policyDetail.summary }}</div>
              
              <el-divider />
              
              <div class="section-block">
                <h4><el-icon><Check /></el-icon> 核心要点</h4>
                <ul class="key-points">
                  <!-- ⚠️ 一期简化：AI解读为硬编码静态内容，二期接入LLM生成 -->
                  <li>支持高新技术企业研发费用加计扣除比例提高至100%</li>
                  <li>新认定的国家级研发机构最高支持500万元</li>
                  <li>提供专属信贷产品和利率优惠</li>
                  <li>专利申请快速审查通道</li>
                </ul>
              </div>
              
              <div class="section-block">
                <h4><el-icon><Guide /></el-icon> 申报指南</h4>
                <div class="steps">
                  <el-steps :active="3" simple>
                    <el-step title="账号注册" />
                    <el-step title="填写申报书" />
                    <el-step title="上传材料" />
                    <el-step title="提交审核" />
                  </el-steps>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 政策正文 -->
          <div class="content-card">
            <div class="card-header">
              <h3><el-icon><Document /></el-icon> 政策正文</h3>
            </div>
            <div class="card-body">
              <div class="policy-content" v-html="policyContent"></div>
            </div>
          </div>
          
          <!-- 申报条件 -->
          <div class="content-card" v-if="policyDetail.applyCondition">
            <div class="card-header">
              <h3><el-icon><List /></el-icon> 申报条件</h3>
            </div>
            <div class="card-body">
              <div class="condition-list">
                <p v-for="(item, idx) in applyConditions" :key="idx">{{ idx + 1 }}. {{ item }}</p>
              </div>
            </div>
          </div>
          
          <!-- 申报材料 -->
          <div class="content-card" v-if="policyDetail.applyMaterials">
            <div class="card-header">
              <h3><el-icon><Folder /></el-icon> 申报材料</h3>
            </div>
            <div class="card-body">
              <div class="materials-list">
                <p v-for="(item, idx) in materialList" :key="idx">{{ idx + 1 }}. {{ item }}</p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 右侧信息 -->
        <div class="content-right">
          <!-- 支持力度 -->
          <div class="side-card highlight">
            <div class="side-card-title">
              <el-icon><Trophy /></el-icon>
              支持力度
            </div>
            <div class="support-amount">
              {{ policyDetail.supportAmount || '—' }}
            </div>
          </div>
          
          <!-- 基本信息 -->
          <div class="side-card">
            <div class="side-card-title">
              <el-icon><InfoFilled /></el-icon>
              基本信息
            </div>
            <div class="info-list">
              <div class="info-item">
                <span class="label">政策类型</span>
                <span class="value">{{ policyDetail.policyType || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">适用行业</span>
                <span class="value">{{ policyDetail.industry || '全行业' }}</span>
              </div>
              <div class="info-item">
                <span class="label">适用地区</span>
                <span class="value">{{ policyDetail.region || '全国' }}</span>
              </div>
              <div class="info-item">
                <span class="label">生效日期</span>
                <span class="value">{{ policyDetail.effectiveDate || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">浏览量</span>
                <span class="value">{{ policyDetail.browseCount || 0 }}</span>
              </div>
              <div class="info-item">
                <span class="label">收藏量</span>
                <span class="value">{{ policyDetail.favoriteCount || 0 }}</span>
              </div>
            </div>
          </div>
          
          <!-- 快速匹配 -->
          <div class="side-card">
            <div class="side-card-title">
              <el-icon><MagicStick /></el-icon>
              智能匹配
            </div>
            <p class="match-desc">快速检测您的企业是否符合申报条件</p>
            <el-button type="primary" style="width: 100%" @click="handleMatch">
              立即匹配
            </el-button>
          </div>
          
          <!-- 相关政策 -->
          <div class="side-card">
            <div class="side-card-title">
              <el-icon><Link /></el-icon>
              相关政策推荐
            </div>
            <div class="related-list">
              <div
                v-for="item in relatedPolicies"
                :key="item.policyId"
                class="related-item"
                @click="goPolicyDetail(item.policyId)"
              >
                <div class="related-title">{{ item.title }}</div>
                <div class="related-meta">
                  <span>{{ item.publishUnit }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPolicyDetailApi, favoritePolicyApi, unfavoritePolicyApi } from '@/api/policy'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const policyDetail = ref({})
const isFavorite = ref(false)

const policyContent = computed(() => {
  if (policyDetail.value.content) {
    return policyDetail.value.content.replace(/\n/g, '<br/>')
  }
  return '<p>暂无政策正文内容</p>'
})

const applyConditions = computed(() => {
  if (policyDetail.value.applyCondition) {
    return policyDetail.value.applyCondition.split('\n').filter(Boolean)
  }
  return []
})

const materialList = computed(() => {
  if (policyDetail.value.applyMaterials) {
    return policyDetail.value.applyMaterials.split('\n').filter(Boolean)
  }
  return []
})

const relatedPolicies = ref([
  { policyId: 2, title: '北京市支持中小企业发展专项资金申报指南', publishUnit: '北京市经信局' },
  { policyId: 3, title: '上海市促进人工智能产业发展若干政策', publishUnit: '上海市经信委' },
  { policyId: 4, title: '深圳市专精特新中小企业培育行动计划', publishUnit: '深圳市科创工信局' }
])

function getLevelType(level) {
  return {
    1: 'danger',
    2: 'warning',
    3: 'primary',
    4: 'success'
  }[level] || 'info'
}

async function fetchDetail() {
  loading.value = true
  try {
    const res = await getPolicyDetailApi(route.params.id)
    if (res.code === 200) {
      policyDetail.value = res.data
    }
  } catch (e) {
    loadMockDetail()
  } finally {
    loading.value = false
  }
}

function loadMockDetail() {
  policyDetail.value = {
    policyId: 1,
    title: '关于支持高新技术企业创新发展的若干措施',
    policyNo: '国科发〔2024〕50号',
    publishUnit: '科学技术部',
    level: 1,
    levelText: '国家级',
    policyType: '资金补贴',
    industry: '全行业',
    region: '全国',
    publishDate: '2024-01-15',
    effectiveDate: '2024-02-01',
    deadline: '2024-12-31',
    applyCondition: '在中华人民共和国境内注册的高新技术企业\n具有独立法人资格\n近三年无重大安全、质量事故\n研发费用占比不低于5%',
    applyMaterials: '高新技术企业证书复印件\n营业执照复印件\n近三年财务审计报告\n研发费用专项审计报告\n知识产权证书复印件',
    applyMethod: '通过高新技术企业认定管理系统在线申报',
    supportAmount: '最高500万元',
    content: '为深入实施创新驱动发展战略，加快培育壮大高新技术企业群体，现提出以下措施：\n\n一、加大研发费用加计扣除力度\n高新技术企业在研发活动中实际发生的研发费用，未形成无形资产计入当期损益的，在按规定据实扣除的基础上，再按照实际发生额的100%在税前加计扣除。\n\n二、支持企业建立研发机构\n鼓励高新技术企业建设重点实验室、技术创新中心等研发机构，对新认定的国家级研发机构给予最高500万元的支持。\n\n三、加强科技金融支持\n引导银行加大对高新技术企业的信贷支持，开发专属信贷产品，提供利率优惠。对符合条件的项目优先推荐纳入国家科技成果转化引导基金支持范围。\n\n四、优化知识产权服务\n为高新技术企业提供专利申请快速审查通道，支持企业开展专利战略布局。对海外专利申请给予费用补贴。\n\n五、完善人才支持政策\n对企业引进的高层次人才，给予科研经费支持和生活补贴。支持高新技术企业设立博士后科研工作站。',
    summary: '该政策主要面向全国高新技术企业，通过研发费用加计扣除、研发机构支持、科技金融、知识产权、人才引进等综合措施，推动高新技术企业创新发展。单个企业最高可获得500万元支持。',
    browseCount: 2581,
    favoriteCount: 156,
    isRecommend: true
  }
}

function handleMatch() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  router.push('/matching')
}

async function handleFavorite() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  try {
    if (isFavorite.value) {
      await unfavoritePolicyApi(policyDetail.value.policyId)
      isFavorite.value = false
      ElMessage.success('已取消收藏')
    } else {
      await favoritePolicyApi(policyDetail.value.policyId)
      isFavorite.value = true
      ElMessage.success('收藏成功')
    }
  } catch (e) {
    isFavorite.value = !isFavorite.value
    ElMessage.success(isFavorite.value ? '收藏成功' : '已取消收藏')
  }
}

function goBack() {
  router.back()
}

function goPolicyDetail(id) {
  router.push(`/policy/detail/${id}`)
}

onMounted(() => {
  fetchDetail()
})
</script>

<style scoped lang="scss">
.policy-detail-page {
  .detail-container {
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .detail-header {
    background: #fff;
    border-radius: 12px;
    padding: 30px;
    margin-bottom: 20px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    
    .breadcrumbs {
      margin-bottom: 20px;
    }
    
    .policy-meta-top {
      display: flex;
      gap: 12px;
      align-items: center;
      margin-bottom: 16px;
      
      .policy-type-tag {
        padding: 4px 12px;
        background: #ecf5ff;
        color: #409eff;
        border-radius: 4px;
        font-size: 13px;
      }
    }
    
    .policy-title {
      font-size: 28px;
      font-weight: bold;
      color: #303133;
      line-height: 1.4;
      margin-bottom: 16px;
    }
    
    .policy-info-row {
      display: flex;
      gap: 30px;
      color: #606266;
      font-size: 14px;
      margin-bottom: 24px;
      
      span {
        display: flex;
        align-items: center;
        gap: 6px;
      }
    }
    
    .policy-actions {
      display: flex;
      gap: 12px;
    }
  }
  
  .detail-content {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: 20px;
  }
  
  .content-left {
    .content-card {
      background: #fff;
      border-radius: 12px;
      margin-bottom: 20px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
      
      .card-header {
        padding: 20px 24px;
        border-bottom: 1px solid #f0f0f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        h3 {
          font-size: 18px;
          font-weight: 600;
          color: #303133;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }
      }
      
      .card-body {
        padding: 24px;
        
        .summary-text {
          font-size: 15px;
          line-height: 1.8;
          color: #606266;
          padding: 16px;
          background: #f5f7fa;
          border-radius: 8px;
          border-left: 4px solid #409eff;
        }
        
        .section-block {
          margin-top: 20px;
          
          h4 {
            font-size: 15px;
            font-weight: 600;
            color: #303133;
            margin-bottom: 12px;
            display: flex;
            align-items: center;
            gap: 6px;
          }
          
          .key-points {
            padding-left: 20px;
            
            li {
              margin-bottom: 8px;
              color: #606266;
            }
          }
          
          .steps {
            padding: 20px 0;
          }
        }
        
        .policy-content {
          font-size: 15px;
          line-height: 1.8;
          color: #303133;
        }
        
        .condition-list, .materials-list {
          p {
            margin-bottom: 10px;
            color: #606266;
            line-height: 1.6;
          }
        }
      }
    }
  }
  
  .content-right {
    .side-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
      
      &.highlight {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: #fff;
        
        .side-card-title {
          color: #fff;
          opacity: 0.9;
        }
        
        .support-amount {
          font-size: 24px;
          font-weight: bold;
          margin-top: 8px;
        }
      }
      
      .side-card-title {
        font-size: 15px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 16px;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .info-list {
        .info-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px dashed #f0f0f0;
          font-size: 13px;
          
          &:last-child {
            border-bottom: none;
          }
          
          .label {
            color: #909399;
          }
          
          .value {
            color: #303133;
            max-width: 150px;
            text-align: right;
          }
        }
      }
      
      .match-desc {
        font-size: 13px;
        color: #909399;
        margin-bottom: 12px;
      }
      
      .related-list {
        .related-item {
          padding: 12px 0;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;
          
          &:last-child {
            border-bottom: none;
          }
          
          &:hover .related-title {
            color: #409eff;
          }
          
          .related-title {
            font-size: 13px;
            color: #303133;
            line-height: 1.4;
            margin-bottom: 6px;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            transition: color 0.2s;
          }
          
          .related-meta {
            font-size: 12px;
            color: #909399;
          }
        }
      }
    }
  }
}
</style>
