<template>
  <div class="ent-detail-page" v-loading="loading">
    <div class="detail-container">
      <!-- 顶部信息 -->
      <div class="detail-header">
        <el-breadcrumb separator="/" class="breadcrumb">
          <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/enterprise' }">企业库</el-breadcrumb-item>
          <el-breadcrumb-item>企业详情</el-breadcrumb-item>
        </el-breadcrumb>

        <div class="ent-info-top">
          <div class="ent-logo-large">
            <el-icon :size="48" color="#fff"><OfficeBuilding /></el-icon>
          </div>
          <div class="ent-basic">
            <h1 class="ent-name">{{ entDetail.entName }}</h1>
            <div class="ent-tags">
              <el-tag v-for="tag in entDetail.qualifications || []" :key="tag" size="default" type="danger" effect="dark">
                {{ tag }}
              </el-tag>
              <el-tag type="primary" effect="plain">{{ entDetail.industry }}{{ entDetail.industryTwo ? ' / ' + entDetail.industryTwo : '' }}</el-tag>
              <el-tag type="success" effect="plain">{{ entDetail.region }}</el-tag>
              <el-tag v-if="entDetail.scaleText" type="warning" effect="plain">{{ entDetail.scaleText }}</el-tag>
              <el-tag v-if="entDetail.certStatusText" type="info" effect="plain">{{ entDetail.certStatusText }}</el-tag>
            </div>
            <div class="ent-score">
              <span class="score-label">综合评分</span>
              <span class="score-value">{{ entDetail.score || 0 }}</span>
              <span class="score-label">分</span>
              <span class="divider">|</span>
              <span class="score-label">资料完整度</span>
              <span class="profile-value">{{ entDetail.profileComplete || 0 }}%</span>
            </div>
          </div>
          <div class="ent-actions">
            <el-button type="primary" size="large">
              <el-icon><Message /></el-icon>
              联系对接
            </el-button>
            <el-button size="large" @click="toggleFavorite">
              <el-icon><StarFilled v-if="isFavorite" /><Star v-else /></el-icon>
              {{ isFavorite ? '已收藏' : '收藏企业' }}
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
                <span class="label">法定代表人</span>
                <span class="value">{{ entDetail.legalPerson || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">注册资本</span>
                <span class="value">{{ formatCapital(entDetail.regCapital) }}</span>
              </div>
              <div class="info-item">
                <span class="label">成立日期</span>
                <span class="value">{{ formatDate(entDetail.establishDate) }}</span>
              </div>
              <div class="info-item">
                <span class="label">企业类型</span>
                <span class="value">{{ entDetail.entType || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">统一社会信用代码</span>
                <span class="value">{{ entDetail.creditCode || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">员工人数</span>
                <span class="value">{{ entDetail.employeeCount || 0 }} 人</span>
              </div>
              <div class="info-item" v-if="entDetail.annualRevenue">
                <span class="label">年营收</span>
                <span class="value">{{ formatCapital(entDetail.annualRevenue) }}</span>
              </div>
              <div class="info-item" v-if="entDetail.annualTax">
                <span class="label">年纳税额</span>
                <span class="value">{{ formatCapital(entDetail.annualTax) }}</span>
              </div>
            </div>
          </div>

          <!-- 企业简介 -->
          <div class="info-card" v-if="entDetail.intro">
            <h3 class="card-title">企业简介</h3>
            <p class="ent-intro">{{ entDetail.intro }}</p>
          </div>

          <!-- 经营范围 -->
          <div class="info-card" v-if="entDetail.businessScope">
            <h3 class="card-title">经营范围</h3>
            <p class="ent-scope">{{ entDetail.businessScope }}</p>
          </div>

          <!-- 核心产品 -->
          <div class="info-card" v-if="entDetail.products && entDetail.products.length">
            <h3 class="card-title">核心产品/服务</h3>
            <div class="product-list">
              <div v-for="(p, i) in entDetail.products" :key="i" class="product-item">
                <h4>
                  <el-icon><Box /></el-icon>
                  {{ p.name }}
                </h4>
                <p>{{ p.desc }}</p>
              </div>
            </div>
          </div>

          <!-- 资质证书 -->
          <div class="info-card" v-if="entDetail.qualificationList && entDetail.qualificationList.length">
            <h3 class="card-title">资质证书</h3>
            <div class="qual-list">
              <div v-for="(q, i) in entDetail.qualificationList" :key="i" class="qual-item">
                <div class="qual-icon">
                  <el-icon><DocumentChecked /></el-icon>
                </div>
                <div class="qual-info">
                  <h5>{{ q.qualName }}</h5>
                  <div class="qual-meta">
                    <span v-if="q.certNo">证书编号: {{ q.certNo }}</span>
                    <span v-if="q.issueDate">发证日期: {{ formatDate(q.issueDate) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="content-right">
          <!-- 工商信息 -->
          <div class="side-card">
            <h4 class="side-title">工商信息</h4>
            <div class="side-info">
              <div class="side-item">
                <span class="label">经营状态</span>
                <span class="value status-normal">在营（开业）</span>
              </div>
              <div class="side-item">
                <span class="label">所属行业</span>
                <span class="value">{{ entDetail.industry }}{{ entDetail.industryTwo ? ' / ' + entDetail.industryTwo : '' }}</span>
              </div>
              <div class="side-item">
                <span class="label">企业规模</span>
                <span class="value">{{ entDetail.scaleText || '—' }}</span>
              </div>
              <div class="side-item">
                <span class="label">注册地</span>
                <span class="value">{{ entDetail.region || '—' }}</span>
              </div>
            </div>
          </div>

          <!-- 标签 -->
          <div class="side-card" v-if="entDetail.tags && entDetail.tags.length">
            <h4 class="side-title">
              <el-icon><PriceTag /></el-icon>
              企业标签
            </h4>
            <div class="tag-list">
              <el-tag v-for="tag in entDetail.tags" :key="tag" size="small" effect="plain" type="info">
                {{ tag }}
              </el-tag>
            </div>
          </div>

          <!-- 匹配政策 -->
          <div class="side-card">
            <h4 class="side-title">
              <el-icon><Document /></el-icon>
              可匹配政策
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
import { getEnterpriseDetailApi, favoriteEnterpriseApi, unfavoriteEnterpriseApi } from '@/api/enterprise'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const isFavorite = ref(false)
const entDetail = ref({})

// ⚠️ 一期简化：可匹配政策为硬编码数据，二期调用匹配API获取
const matchPolicies = ref([
  { policyId: 1, title: '关于支持高新技术企业创新发展的若干措施', score: 95 },
  { policyId: 3, title: '上海市促进人工智能产业发展若干政策', score: 88 },
  { policyId: 6, title: '北京市支持中小企业发展专项资金申报指南', score: 82 }
])

function formatCapital(val) {
  if (val == null) return '—'
  if (typeof val === 'string') return val
  if (val >= 10000) return (val / 10000).toFixed(2) + ' 亿元'
  return val.toLocaleString() + ' 万元'
}

function formatDate(date) {
  if (!date) return '—'
  return String(date).substring(0, 10)
}

async function fetchDetail() {
  loading.value = true
  try {
    const res = await getEnterpriseDetailApi(route.params.id)
    if (res.code === 200) {
      entDetail.value = res.data || {}
    }
  } catch (e) {
    console.warn('获取企业详情失败', e)
  } finally {
    loading.value = false
  }
}

async function toggleFavorite() {
  try {
    if (isFavorite.value) {
      await unfavoriteEnterpriseApi(route.params.id)
      isFavorite.value = false
      ElMessage.success('已取消收藏')
    } else {
      await favoriteEnterpriseApi(route.params.id)
      isFavorite.value = true
      ElMessage.success('收藏成功')
    }
  } catch (e) {
    isFavorite.value = !isFavorite.value
    ElMessage.success(isFavorite.value ? '收藏成功' : '已取消收藏')
  }
}

function goPolicyDetail(id) {
  router.push(`/policy/detail/${id}`)
}

onMounted(() => {
  fetchDetail()
})
</script>

<style scoped lang="scss">
.ent-detail-page {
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

    .ent-info-top {
      display: flex;
      gap: 24px;
      align-items: flex-start;

      .ent-logo-large {
        width: 100px;
        height: 100px;
        border-radius: 16px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .ent-basic {
        flex: 1;

        .ent-name {
          font-size: 28px;
          font-weight: bold;
          color: #303133;
          margin: 0 0 12px;
        }

        .ent-tags {
          display: flex;
          gap: 10px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .ent-score {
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

      .ent-actions {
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
          }
        }
      }

      .ent-intro, .ent-scope {
        font-size: 14px;
        line-height: 1.8;
        color: #606266;
        margin: 0;
        white-space: pre-wrap;
      }

      .product-list {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;

        .product-item {
          padding: 16px;
          background: #f5f7fa;
          border-radius: 8px;
          border-left: 3px solid #409eff;

          h4 {
            font-size: 14px;
            font-weight: 600;
            color: #303133;
            margin: 0 0 8px;
            display: flex;
            align-items: center;
            gap: 6px;

            .el-icon {
              color: #409eff;
            }
          }

          p {
            font-size: 13px;
            color: #606266;
            margin: 0;
            line-height: 1.5;
          }
        }
      }

      .qual-list {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;

        .qual-item {
          display: flex;
          gap: 12px;
          padding: 12px;
          background: #f5f7fa;
          border-radius: 8px;

          .qual-icon {
            width: 36px;
            height: 36px;
            border-radius: 8px;
            background: linear-gradient(135deg, #67c23a, #95d475);
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;

            .el-icon {
              color: #fff;
              font-size: 18px;
            }
          }

          .qual-info {
            flex: 1;
            min-width: 0;

            h5 {
              font-size: 14px;
              font-weight: 600;
              color: #303133;
              margin: 0 0 6px;
            }

            .qual-meta {
              font-size: 12px;
              color: #909399;
              display: flex;
              gap: 12px;
              flex-wrap: wrap;
            }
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
            max-width: 180px;
            text-align: right;

            &.status-normal {
              color: #67c23a;
            }
          }
        }
      }

      .tag-list {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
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
