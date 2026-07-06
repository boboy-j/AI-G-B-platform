<template>
  <div class="project-detail-page" v-loading="loading">
    <div class="detail-container">
      <!-- 顶部信息 -->
      <div class="detail-header">
        <el-breadcrumb separator="/" class="breadcrumb">
          <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/project' }">招商项目</el-breadcrumb-item>
          <el-breadcrumb-item>项目详情</el-breadcrumb-item>
        </el-breadcrumb>

        <div class="project-info-top">
          <div class="project-cover" :style="{ background: getCoverGradient(projectDetail.industry) }">
            <el-icon :size="48" color="#fff"><Briefcase /></el-icon>
          </div>
          <div class="project-basic">
            <h1 class="project-name">{{ projectDetail.title }}</h1>
            <div class="project-tags">
              <el-tag v-for="tag in projectDetail.tags || []" :key="tag" size="default" :type="getTagType(tag)" effect="plain">
                {{ tag }}
              </el-tag>
              <el-tag type="primary" effect="plain">{{ projectDetail.industry }}</el-tag>
              <el-tag type="success" effect="plain">{{ projectDetail.region }}</el-tag>
              <el-tag v-if="projectDetail.typeText" type="warning" effect="plain">{{ projectDetail.typeText }}</el-tag>
              <el-tag v-if="projectDetail.progressText" type="info" effect="plain">{{ projectDetail.progressText }}</el-tag>
            </div>
            <div class="project-score">
              <span class="score-label">综合评分</span>
              <span class="score-value">{{ projectDetail.score || 0 }}</span>
              <span class="score-label">分</span>
              <span class="divider">|</span>
              <span class="score-label">浏览</span>
              <span class="profile-value">{{ projectDetail.browseCount || 0 }}</span>
              <span class="divider">|</span>
              <span class="score-label">对接</span>
              <span class="profile-value">{{ projectDetail.dockingCount || 0 }}</span>
            </div>
          </div>
          <div class="project-actions">
            <el-button type="primary" size="large" @click="handleContact">
              <el-icon><Message /></el-icon>
              联系对接
            </el-button>
            <el-button size="large" @click="toggleFavorite">
              <el-icon><StarFilled v-if="isFavorite" /><Star v-else /></el-icon>
              {{ isFavorite ? '已收藏' : '收藏项目' }}
            </el-button>
          </div>
        </div>
      </div>

      <div class="detail-content">
        <div class="content-left">
          <!-- 基本信息 -->
          <div class="info-card">
            <h3 class="card-title">基本信息</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">项目类型</span>
                <span class="value">{{ projectDetail.typeText || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">所属行业</span>
                <span class="value">{{ projectDetail.industry || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">所在地区</span>
                <span class="value">{{ projectDetail.region || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">项目进度</span>
                <span class="value">{{ projectDetail.progressText || '—' }}</span>
              </div>
              <div class="info-item" v-if="projectDetail.investScale">
                <span class="label">投资规模</span>
                <span class="value invest-amount">{{ projectDetail.investScale }}</span>
              </div>
              <div class="info-item" v-if="projectDetail.landNeed">
                <span class="label">用地需求</span>
                <span class="value">{{ projectDetail.landNeed }}</span>
              </div>
              <div class="info-item" v-if="projectDetail.factoryNeed">
                <span class="label">厂房需求</span>
                <span class="value">{{ projectDetail.factoryNeed }}</span>
              </div>
              <div class="info-item" v-if="projectDetail.employeeNeed">
                <span class="label">用工需求</span>
                <span class="value">{{ projectDetail.employeeNeed }}</span>
              </div>
              <div class="info-item" v-if="projectDetail.cooMethodText">
                <span class="label">合作方式</span>
                <span class="value">{{ projectDetail.cooMethodText }}</span>
              </div>
              <div class="info-item" v-if="projectDetail.expectLandingDate">
                <span class="label">预计落地时间</span>
                <span class="value">{{ formatDate(projectDetail.expectLandingDate) }}</span>
              </div>
            </div>
          </div>

          <!-- 项目简介 -->
          <div class="info-card" v-if="projectDetail.intro">
            <h3 class="card-title">项目简介</h3>
            <p class="project-intro">{{ projectDetail.intro }}</p>
          </div>

          <!-- 项目背景 -->
          <div class="info-card" v-if="projectDetail.background">
            <h3 class="card-title">项目背景</h3>
            <p class="project-section-text">{{ projectDetail.background }}</p>
          </div>

          <!-- 项目优势 -->
          <div class="info-card" v-if="projectDetail.advantage">
            <h3 class="card-title">项目优势</h3>
            <div class="advantage-list">
              <div
                v-for="(adv, i) in parseAdvantage(projectDetail.advantage)"
                :key="i"
                class="advantage-item"
              >
                <div class="advantage-icon">
                  <el-icon><Check /></el-icon>
                </div>
                <span>{{ adv }}</span>
              </div>
            </div>
          </div>

          <!-- 政策支持 -->
          <div class="info-card" v-if="projectDetail.policySupport">
            <h3 class="card-title">政策支持</h3>
            <p class="project-section-text">{{ projectDetail.policySupport }}</p>
          </div>
        </div>

        <div class="content-right">
          <!-- 联系方式 -->
          <div class="side-card">
            <h4 class="side-title">
              <el-icon><User /></el-icon>
              联系方式
            </h4>
            <div class="side-info">
              <div class="side-item">
                <span class="label">联系人</span>
                <span class="value">{{ projectDetail.contactName || '—' }}</span>
              </div>
              <div class="side-item">
                <span class="label">联系电话</span>
                <span class="value">{{ projectDetail.contactMobile || '—' }}</span>
              </div>
              <div class="side-item" v-if="projectDetail.contactEmail">
                <span class="label">邮箱</span>
                <span class="value">{{ projectDetail.contactEmail }}</span>
              </div>
            </div>
            <el-button type="primary" class="contact-btn" @click="handleContact">
              <el-icon><ChatDotRound /></el-icon>
              立即对接
            </el-button>
          </div>

          <!-- 项目统计 -->
          <div class="side-card">
            <h4 class="side-title">
              <el-icon><DataLine /></el-icon>
              项目统计
            </h4>
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-num">{{ projectDetail.browseCount || 0 }}</div>
                <div class="stat-label">浏览次数</div>
              </div>
              <div class="stat-item">
                <div class="stat-num">{{ projectDetail.inquiryCount || 0 }}</div>
                <div class="stat-label">咨询次数</div>
              </div>
              <div class="stat-item">
                <div class="stat-num">{{ projectDetail.dockingCount || 0 }}</div>
                <div class="stat-label">对接次数</div>
              </div>
            </div>
          </div>

          <!-- 相关政策 -->
          <div class="side-card">
            <h4 class="side-title">
              <el-icon><Document /></el-icon>
              相关政策
            </h4>
            <div class="match-policy-list">
              <div
                v-for="item in matchPolicies"
                :key="item.policyId"
                class="match-policy-item"
                @click="goPolicyDetail(item.policyId)"
              >
                <div class="mp-title">{{ item.title }}</div>
                <div class="mp-footer">
                  <span class="mp-score">匹配度 {{ item.score }}%</span>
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
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getProjectDetailApi } from '@/api/project'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const isFavorite = ref(false)
const projectDetail = ref({})

// ⚠️ 一期简化：相关政策为硬编码数据，二期调用匹配API获取
const matchPolicies = ref([
  { policyId: 1, title: '关于支持高新技术企业创新发展的若干措施', score: 92 },
  { policyId: 3, title: '上海市促进人工智能产业发展若干政策', score: 88 },
  { policyId: 6, title: '北京市支持中小企业发展专项资金申报指南', score: 80 }
])

function formatDate(date) {
  if (!date) return '—'
  return String(date).substring(0, 10)
}

function getTagType(tag) {
  const map = {
    '推荐项目': 'warning',
    '置顶项目': 'danger',
    '热门项目': 'success',
    '招商中': 'success',
    '洽谈中': 'warning',
    '已落地': 'primary'
  }
  return map[tag] || 'info'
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

// 解析项目优势（"1.xxx\n2.xxx"格式）
function parseAdvantage(text) {
  if (!text) return []
  return text.split(/\n+/).map(s => s.replace(/^\d+\.\s*/, '').trim()).filter(Boolean)
}

async function fetchDetail() {
  loading.value = true
  try {
    const res = await getProjectDetailApi(route.params.id)
    if (res.code === 200) {
      projectDetail.value = res.data || {}
    }
  } catch (e) {
    console.warn('获取项目详情失败', e)
  } finally {
    loading.value = false
  }
}

function handleContact() {
  ElMessage.info('对接功能开发中，请通过电话/邮箱联系')
}

function toggleFavorite() {
  isFavorite.value = !isFavorite.value
  ElMessage.success(isFavorite.value ? '收藏成功' : '已取消收藏')
}

function goPolicyDetail(id) {
  router.push(`/policy/detail/${id}`)
}

onMounted(() => {
  fetchDetail()
})
</script>

<style scoped lang="scss">
.project-detail-page {
  .detail-container {
    max-width: 1200px;
    margin: 0 auto;
  }

  .detail-header {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

    .breadcrumb {
      margin-bottom: 20px;
    }

    .project-info-top {
      display: flex;
      gap: 24px;
      align-items: flex-start;

      .project-cover {
        width: 100px;
        height: 100px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .project-basic {
        flex: 1;

        .project-name {
          font-size: 26px;
          font-weight: bold;
          color: #303133;
          margin: 0 0 12px;
          line-height: 1.4;
        }

        .project-tags {
          display: flex;
          gap: 10px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .project-score {
          display: flex;
          align-items: baseline;
          gap: 8px;

          .score-label {
            font-size: 14px;
            color: #909399;
          }

          .score-value {
            font-size: 32px;
            font-weight: bold;
            color: #e6a23c;
          }

          .profile-value {
            font-size: 20px;
            font-weight: bold;
            color: #409eff;
          }

          .divider {
            color: #dcdfe6;
            margin: 0 8px;
          }
        }
      }

      .project-actions {
        display: flex;
        gap: 12px;
        flex-shrink: 0;
      }
    }
  }

  .detail-content {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: 20px;
  }

  .content-left {
    .info-card {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 20px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

      .card-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 20px;
        padding-bottom: 12px;
        border-bottom: 1px solid #f0f0f0;
      }

      .info-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;

        .info-item {
          display: flex;
          flex-direction: column;
          gap: 6px;

          .label {
            font-size: 13px;
            color: #909399;
          }

          .value {
            font-size: 14px;
            color: #303133;

            &.invest-amount {
              color: #e6a23c;
              font-weight: 600;
              font-size: 16px;
            }
          }
        }
      }

      .project-intro, .project-section-text {
        font-size: 14px;
        line-height: 1.8;
        color: #606266;
        margin: 0;
        white-space: pre-wrap;
      }

      .advantage-list {
        display: flex;
        flex-direction: column;
        gap: 12px;

        .advantage-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 16px;
          background: #f5f7fa;
          border-radius: 8px;
          border-left: 3px solid #67c23a;

          .advantage-icon {
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: #67c23a;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;

            .el-icon {
              color: #fff;
              font-size: 14px;
            }
          }

          span {
            font-size: 14px;
            color: #303133;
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

      .side-title {
        font-size: 15px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 16px;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .side-info {
        .side-item {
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
          }
        }
      }

      .contact-btn {
        width: 100%;
        margin-top: 16px;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;

        .stat-item {
          text-align: center;
          padding: 12px 8px;
          background: #f5f7fa;
          border-radius: 8px;

          .stat-num {
            font-size: 22px;
            font-weight: bold;
            color: #409eff;
          }

          .stat-label {
            font-size: 12px;
            color: #909399;
            margin-top: 4px;
          }
        }
      }

      .match-policy-list {
        .match-policy-item {
          padding: 12px 0;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;

          &:last-child {
            border-bottom: none;
          }

          &:hover .mp-title {
            color: #409eff;
          }

          .mp-title {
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

          .mp-footer {
            text-align: right;

            .mp-score {
              font-size: 12px;
              color: #67c23a;
              font-weight: 500;
            }
          }
        }
      }
    }
  }
}
</style>
