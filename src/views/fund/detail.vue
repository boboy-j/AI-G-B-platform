<template>
  <div class="fund-detail-page" v-loading="loading">
    <div class="detail-container">
      <!-- 顶部信息 -->
      <div class="detail-header">
        <el-breadcrumb separator="/" class="breadcrumb">
          <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/fund' }">投资机构</el-breadcrumb-item>
          <el-breadcrumb-item>机构详情</el-breadcrumb-item>
        </el-breadcrumb>

        <div class="fund-info-top">
          <div class="fund-logo-large" :class="logoClass">
            <el-icon :size="48" color="#fff"><Money /></el-icon>
          </div>
          <div class="fund-basic">
            <h1 class="fund-name">{{ fundDetail.fundName }}</h1>
            <div class="fund-tags">
              <el-tag type="primary" effect="plain">{{ fundDetail.fundTypeText }}</el-tag>
              <el-tag v-if="fundDetail.certStatusText" type="success" effect="plain">{{ fundDetail.certStatusText }}</el-tag>
              <el-tag v-for="tag in fundDetail.tags || []" :key="tag" size="default" :type="getTagType(tag)" effect="dark">
                {{ tag }}
              </el-tag>
            </div>
            <div class="fund-score">
              <span class="score-label">综合评分</span>
              <span class="score-value">{{ fundDetail.score || 0 }}</span>
              <span class="score-label">分</span>
              <span class="divider">|</span>
              <span class="score-label">投资案例</span>
              <span class="profile-value">{{ fundDetail.caseCount || 0 }} 个</span>
              <span class="divider">|</span>
              <span class="score-label">已退出</span>
              <span class="profile-value">{{ fundDetail.exitCount || 0 }} 个</span>
            </div>
          </div>
          <div class="fund-actions">
            <el-button type="primary" size="large" @click="handleContact">
              <el-icon><Message /></el-icon>
              联系对接
            </el-button>
            <el-button size="large" @click="handleBpSubmit">
              <el-icon><Upload /></el-icon>
              提交BP
            </el-button>
          </div>
        </div>
      </div>

      <div class="detail-content">
        <div class="content-left">
          <!-- 机构简介 -->
          <div class="info-card">
            <h3 class="card-title">机构简介</h3>
            <p class="intro-text">{{ fundDetail.intro || '暂无机构简介' }}</p>
          </div>

          <!-- 投资偏好画像 -->
          <div class="info-card">
            <h3 class="card-title">投资偏好画像</h3>
            <div class="preference-grid">
              <div class="pref-block">
                <div class="pref-block-title">
                  <el-icon><Briefcase /></el-icon>
                  投资领域
                </div>
                <div class="pref-tags">
                  <el-tag v-for="f in fundDetail.investFieldList || []" :key="f" type="primary" effect="plain">{{ f }}</el-tag>
                  <span v-if="!fundDetail.investFieldList || fundDetail.investFieldList.length === 0" class="empty-text">暂无</span>
                </div>
              </div>

              <div class="pref-block">
                <div class="pref-block-title">
                  <el-icon><TrendCharts /></el-icon>
                  投资阶段
                </div>
                <div class="pref-tags">
                  <el-tag v-for="s in fundDetail.investStageList || []" :key="s" type="success" effect="plain">{{ s }}</el-tag>
                  <span v-if="!fundDetail.investStageList || fundDetail.investStageList.length === 0" class="empty-text">暂无</span>
                </div>
              </div>

              <div class="pref-block">
                <div class="pref-block-title">
                  <el-icon><Coin /></el-icon>
                  单笔投资规模
                </div>
                <div class="pref-value">{{ fundDetail.investScaleText || '未知' }}</div>
              </div>

              <div class="pref-block">
                <div class="pref-block-title">
                  <el-icon><Location /></el-icon>
                  投资地域
                </div>
                <div class="pref-value">{{ fundDetail.investRegion || '不限' }}</div>
              </div>
            </div>
          </div>

          <!-- 团队简介 -->
          <div class="info-card" v-if="fundDetail.teamIntro">
            <h3 class="card-title">团队简介</h3>
            <p class="intro-text">{{ fundDetail.teamIntro }}</p>
          </div>

          <!-- 投资案例 -->
          <div class="info-card">
            <h3 class="card-title">
              投资案例
              <span class="title-count" v-if="fundDetail.investCases">（共 {{ fundDetail.investCases.length }} 个）</span>
            </h3>

            <div class="case-list" v-if="fundDetail.investCases && fundDetail.investCases.length">
              <div v-for="c in fundDetail.investCases" :key="c.caseId" class="case-card">
                <div class="case-header">
                  <h4 class="case-name">{{ c.projectName }}</h4>
                  <div class="case-status">
                    <el-tag v-if="c.exitStatus === '已上市'" type="success" effect="dark" size="small">已上市</el-tag>
                    <el-tag v-else-if="c.exitStatus === '被并购'" type="warning" effect="dark" size="small">被并购</el-tag>
                    <el-tag v-else-if="c.exitStatus === '已退出'" type="info" effect="dark" size="small">已退出</el-tag>
                    <el-tag v-else type="primary" effect="plain" size="small">在投</el-tag>
                  </div>
                </div>

                <div class="case-meta">
                  <span class="meta-item">
                    <el-icon><Briefcase /></el-icon>
                    {{ c.industry }}
                  </span>
                  <span class="meta-item">
                    <el-icon><TrendCharts /></el-icon>
                    {{ c.investStage }}
                  </span>
                  <span class="meta-item" v-if="c.investAmountText">
                    <el-icon><Money /></el-icon>
                    {{ c.investAmountText }}
                  </span>
                  <span class="meta-item" v-if="c.investDate">
                    <el-icon><Calendar /></el-icon>
                    {{ c.investDate }}
                  </span>
                  <span class="meta-item" v-if="c.exitDate">
                    <el-icon><CircleCheck /></el-icon>
                    退出: {{ c.exitDate }}
                  </span>
                </div>

                <p class="case-intro">{{ c.intro }}</p>
              </div>
            </div>

            <el-empty v-else description="暂无投资案例" :image-size="80" />
          </div>
        </div>

        <!-- 右侧栏 -->
        <div class="content-right">
          <!-- 基本信息 -->
          <div class="info-card">
            <h3 class="card-title">基本信息</h3>
            <div class="info-list">
              <div class="info-item">
                <span class="label">机构简称</span>
                <span class="value">{{ fundDetail.fundShortName || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">机构类型</span>
                <span class="value">{{ fundDetail.fundTypeText || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">成立时间</span>
                <span class="value">{{ fundDetail.establishDate || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">管理规模</span>
                <span class="value">{{ fundDetail.manageScale || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">总部</span>
                <span class="value">{{ fundDetail.headquarter || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="label">官方网站</span>
                <span class="value">
                  <a v-if="fundDetail.website" :href="fundDetail.website" target="_blank" rel="noopener">{{ fundDetail.website }}</a>
                  <span v-else>—</span>
                </span>
              </div>
            </div>
          </div>

          <!-- 投资统计 -->
          <div class="info-card">
            <h3 class="card-title">投资统计</h3>
            <div class="stat-grid">
              <div class="stat-item">
                <div class="stat-value">{{ fundDetail.caseCount || 0 }}</div>
                <div class="stat-label">投资案例</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ fundDetail.exitCount || 0 }}</div>
                <div class="stat-label">已退出</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ fundDetail.listedCount || 0 }}</div>
                <div class="stat-label">IPO上市</div>
              </div>
            </div>
          </div>

          <!-- 路演对接 -->
          <div class="info-card bp-card">
            <h3 class="card-title">路演对接</h3>
            <p class="bp-tip">提交商业计划书，预约线上路演</p>
            <el-button type="primary" @click="handleBpSubmit" style="width: 100%; margin-bottom: 8px;">
              <el-icon><Upload /></el-icon>
              在线提交BP
            </el-button>
            <el-button @click="handleContact" style="width: 100%;">
              <el-icon><Calendar /></el-icon>
              预约路演
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- BP提交对话框 -->
    <el-dialog v-model="bpDialogVisible" title="提交商业计划书" width="560px">
      <el-form :model="bpForm" label-width="100px">
        <el-form-item label="项目名称">
          <el-input v-model="bpForm.projectName" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="所属行业">
          <el-select v-model="bpForm.industry" placeholder="请选择行业" style="width: 100%">
            <el-option v-for="i in industryOptions" :key="i" :label="i" :value="i" />
          </el-select>
        </el-form-item>
        <el-form-item label="融资阶段">
          <el-select v-model="bpForm.stage" placeholder="请选择融资阶段" style="width: 100%">
            <el-option v-for="s in stageOptions" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="融资规模">
          <el-input v-model="bpForm.scale" placeholder="如：5000万" />
        </el-form-item>
        <el-form-item label="项目简介">
          <el-input v-model="bpForm.intro" type="textarea" :rows="3" placeholder="简要介绍项目亮点" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bpDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitBp">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getFundDetailApi } from '@/api/fund'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const fundDetail = ref({})

const logoClass = computed(() => {
  const map = {
    'VC': 'logo-vc',
    'PE': 'logo-pe',
    '天使投资': 'logo-angel',
    '产业基金': 'logo-industry',
    '母基金': 'logo-fof',
    '政府引导基金': 'logo-gov'
  }
  return map[fundDetail.value.fundType] || 'logo-vc'
})

const industryOptions = ['信息技术', '人工智能', '生物医药', '新能源', '智能制造', '消费升级', '集成电路', '企业服务']
const stageOptions = ['天使轮', 'Pre-A轮', 'A轮', 'B轮', 'C轮', 'Pre-IPO', 'IPO后']

function getTagType(tag) {
  const map = {
    '已认证': 'success',
    '头部机构': 'danger',
    '活跃机构': 'warning'
  }
  return map[tag] || 'info'
}

async function fetchDetail() {
  const id = route.params.id
  if (!id) return
  loading.value = true
  try {
    const res = await getFundDetailApi(id)
    if (res.code === 200) {
      fundDetail.value = res.data || {}
    } else {
      ElMessage.error(res.message || '获取机构详情失败')
    }
  } catch (e) {
    ElMessage.error('网络异常，获取机构详情失败')
  } finally {
    loading.value = false
  }
}

// BP提交
const bpDialogVisible = ref(false)
const bpForm = ref({
  projectName: '',
  industry: '',
  stage: '',
  scale: '',
  intro: ''
})

function handleBpSubmit() {
  bpDialogVisible.value = true
  bpForm.value = {
    projectName: '',
    industry: '',
    stage: '',
    scale: '',
    intro: ''
  }
}

function submitBp() {
  if (!bpForm.value.projectName) {
    ElMessage.warning('请填写项目名称')
    return
  }
  ElMessage.success('BP已提交，机构将在3个工作日内反馈')
  bpDialogVisible.value = false
}

function handleContact() {
  ElMessage.info('已发送对接意向，工作人员将与您联系')
}

onMounted(() => {
  fetchDetail()
})
</script>

<style scoped lang="scss">
.fund-detail-page {
  .detail-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 16px 0;

    .breadcrumb {
      margin-bottom: 16px;
    }

    .detail-header {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 16px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

      .fund-info-top {
        display: flex;
        gap: 20px;
        align-items: flex-start;

        .fund-logo-large {
          flex-shrink: 0;
          width: 88px;
          height: 88px;
          border-radius: 16px;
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

        .fund-basic {
          flex: 1;

          .fund-name {
            font-size: 22px;
            font-weight: 700;
            color: #303133;
            margin: 0 0 12px;
          }

          .fund-tags {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
            margin-bottom: 12px;
          }

          .fund-score {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            color: #606266;

            .score-value {
              font-size: 24px;
              font-weight: 700;
              color: #e6a23c;
            }

            .profile-value {
              font-size: 16px;
              font-weight: 600;
              color: #409eff;
            }

            .divider {
              color: #dcdfe6;
              margin: 0 4px;
            }
          }
        }

        .fund-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
      }
    }

    .detail-content {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 16px;

      .content-left {
        .info-card {
          background: #fff;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 16px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

          .card-title {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
            margin: 0 0 16px;
            padding-bottom: 10px;
            border-bottom: 2px solid #f0f2f5;
            display: flex;
            align-items: center;
            gap: 8px;

            .title-count {
              font-size: 12px;
              color: #909399;
              font-weight: normal;
            }
          }

          .intro-text {
            font-size: 14px;
            color: #606266;
            line-height: 1.8;
            margin: 0;
            text-align: justify;
          }

          .preference-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 16px;

            .pref-block {
              background: #f7f9fc;
              border-radius: 10px;
              padding: 14px;

              .pref-block-title {
                font-size: 13px;
                font-weight: 600;
                color: #303133;
                margin-bottom: 8px;
                display: flex;
                align-items: center;
                gap: 6px;
              }

              .pref-tags {
                display: flex;
                gap: 6px;
                flex-wrap: wrap;
              }

              .pref-value {
                font-size: 14px;
                color: #409eff;
                font-weight: 500;
              }

              .empty-text {
                font-size: 12px;
                color: #c0c4cc;
              }
            }
          }

          .case-list {
            display: flex;
            flex-direction: column;
            gap: 12px;

            .case-card {
              background: #fafbfc;
              border: 1px solid #ebeef5;
              border-radius: 10px;
              padding: 14px;
              transition: all 0.2s;

              &:hover {
                border-color: #409eff;
                box-shadow: 0 4px 12px rgba(64, 158, 255, 0.08);
              }

              .case-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;

                .case-name {
                  font-size: 15px;
                  font-weight: 600;
                  color: #303133;
                  margin: 0;
                }
              }

              .case-meta {
                display: flex;
                gap: 14px;
                flex-wrap: wrap;
                margin-bottom: 8px;
                font-size: 12px;
                color: #909399;

                .meta-item {
                  display: flex;
                  align-items: center;
                  gap: 4px;
                }
              }

              .case-intro {
                font-size: 13px;
                color: #606266;
                line-height: 1.5;
                margin: 0;
              }
            }
          }
        }
      }

      .content-right {
        .info-card {
          background: #fff;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 16px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

          .card-title {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
            margin: 0 0 16px;
            padding-bottom: 10px;
            border-bottom: 2px solid #f0f2f5;
          }

          .info-list {
            .info-item {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              padding: 8px 0;
              border-bottom: 1px dashed #ebeef5;
              font-size: 13px;

              &:last-child {
                border-bottom: none;
              }

              .label {
                color: #909399;
                flex-shrink: 0;
              }

              .value {
                color: #303133;
                text-align: right;
                word-break: break-all;

                a {
                  color: #409eff;
                  text-decoration: none;
                  &:hover { text-decoration: underline; }
                }
              }
            }
          }

          .stat-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;

            .stat-item {
              text-align: center;
              background: #f7f9fc;
              border-radius: 8px;
              padding: 14px 4px;

              .stat-value {
                font-size: 22px;
                font-weight: 700;
                color: #409eff;
              }

              .stat-label {
                font-size: 12px;
                color: #909399;
                margin-top: 4px;
              }
            }
          }

          &.bp-card {
            .bp-tip {
              font-size: 12px;
              color: #909399;
              margin: 0 0 12px;
              text-align: center;
            }
          }
        }
      }
    }
  }
}
</style>
