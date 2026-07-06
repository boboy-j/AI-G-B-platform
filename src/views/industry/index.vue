<template>
  <div class="industry-page">
    <div class="page-header">
      <h2>产业图谱</h2>
      <p>全景展示产业资源分布，洞察产业发展趋势</p>
    </div>
    
    <div class="industry-overview">
      <div class="stat-item">
        <div class="stat-icon">
          <el-icon><OfficeBuilding /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats?.enterpriseCount || 0 }}</div>
          <div class="stat-label">入驻企业</div>
        </div>
      </div>
      <div class="stat-item">
        <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb, #f5576c)">
          <el-icon><Briefcase /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats?.projectCount || 0 }}</div>
          <div class="stat-label">招商项目</div>
        </div>
      </div>
      <div class="stat-item">
        <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe, #00f2fe)">
          <el-icon><Document /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats?.policyCount || 0 }}</div>
          <div class="stat-label">政策总量</div>
        </div>
      </div>
      <div class="stat-item">
        <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b, #38f9d7)">
          <el-icon><Money /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats?.institutionCount || 0 }}</div>
          <div class="stat-label">投资机构</div>
        </div>
      </div>
    </div>
    
    <div class="industry-content">
      <div class="industry-chart">
        <h3 class="chart-title">行业分布</h3>
        <v-chart v-if="industryChartOption" class="chart-canvas" :option="industryChartOption" autoresize />
        <el-empty v-else description="暂无数据" />
      </div>

      <div class="industry-rank">
        <h3 class="chart-title">热门行业排行</h3>
        <div class="rank-list">
          <div
            v-for="(item, index) in industryRank"
            :key="item.name"
            class="rank-item"
          >
            <div class="rank-num" :class="'rank-' + (index + 1)">{{ index + 1 }}</div>
            <div class="rank-info">
              <div class="rank-name">{{ item.name }}</div>
              <el-progress :percentage="item.percent" :stroke-width="8" :show-text="false" />
            </div>
            <div class="rank-count">{{ item.enterpriseCount }}家</div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="region-section">
      <h3 class="section-title">地区分布</h3>
      <div class="region-grid">
        <div
          v-for="region in regionList"
          :key="region.name"
          class="region-card"
        >
          <h4>{{ region.name }}</h4>
          <div class="region-stats">
            <span><el-icon><OfficeBuilding /></el-icon> {{ region.entCount }}家企业</span>
            <span><el-icon><Document /></el-icon> {{ region.policyCount }}条政策</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, shallowRef, computed } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import { getHomeStatsApi, getIndustryStatsApi } from '@/api/home'

// 注册 ECharts 必要模块
use([
  CanvasRenderer,
  PieChart,
  TooltipComponent,
  LegendComponent,
  TitleComponent
])

const stats = ref(null)
const industryStats = ref([])
const industryChartOption = shallowRef(null)

// 行业排行（取企业数前 8 名）
const industryRank = computed(() => {
  if (industryStats.value.length === 0) return []
  const sorted = [...industryStats.value].sort((a, b) => b.enterpriseCount - a.enterpriseCount)
  const max = sorted[0]?.enterpriseCount || 1
  return sorted.slice(0, 8).map(item => ({
    name: item.name,
    enterpriseCount: item.enterpriseCount,
    percent: Math.round((item.enterpriseCount / max) * 100)
  }))
})

// 📋 二期规划：地区分布暂用硬编码占位，二期实现按 region 字段统计的接口
const regionList = ref([
  { name: '北京', entCount: 198, policyCount: 256 },
  { name: '上海', entCount: 176, policyCount: 234 },
  { name: '深圳', entCount: 165, policyCount: 210 },
  { name: '广州', entCount: 120, policyCount: 180 },
  { name: '杭州', entCount: 98, policyCount: 156 },
  { name: '苏州', entCount: 89, policyCount: 120 }
])

const pieColors = ['#667eea', '#f5576c', '#4facfe', '#43e97b', '#f093fb', '#ffecd2', '#a1c4fd', '#c2e9fb', '#ff9a9e', '#a18cd1']

function buildPieOption(data) {
  const sorted = [...data].sort((a, b) => b.enterpriseCount - a.enterpriseCount)
  // 将企业数为 0 的行业聚合为「其他」避免饼图扇区过多
  const top = sorted.filter(i => i.enterpriseCount > 0).slice(0, 8)
  const others = sorted.slice(8).reduce((sum, i) => sum + i.enterpriseCount, 0)
  const pieData = top.map(i => ({ name: i.name, value: i.enterpriseCount }))
  if (others > 0) {
    pieData.push({ name: '其他', value: others })
  }
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}家 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      textStyle: { color: '#606266' }
    },
    color: pieColors,
    series: [
      {
        name: '企业数',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}\n{d}%',
          color: '#606266'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          }
        },
        data: pieData
      }
    ]
  }
}

async function fetchStats() {
  try {
    const res = await getHomeStatsApi()
    if (res.code === 200) {
      stats.value = res.data
    }
  } catch (e) {
    console.warn('统计数据加载失败', e)
  }
}

async function fetchIndustryStats() {
  try {
    const res = await getIndustryStatsApi()
    if (res.code === 200 && Array.isArray(res.data)) {
      industryStats.value = res.data
      if (res.data.length > 0) {
        industryChartOption.value = buildPieOption(res.data)
      }
    }
  } catch (e) {
    console.warn('行业分布加载失败', e)
  }
}

onMounted(() => {
  fetchStats()
  fetchIndustryStats()
})
</script>

<style scoped lang="scss">
.industry-page {
  .page-header {
    margin-bottom: 20px;
    
    h2 {
      font-size: 22px;
      font-weight: 600;
      margin: 0 0 8px;
      color: #303133;
    }
    
    p {
      font-size: 14px;
      color: #909399;
      margin: 0;
    }
  }
  
  .industry-overview {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 20px;
    
    .stat-item {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
      
      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        color: #fff;
      }
      
      .stat-info {
        .stat-value {
          font-size: 28px;
          font-weight: bold;
          color: #303133;
          line-height: 1;
          margin-bottom: 6px;
        }
        
        .stat-label {
          font-size: 14px;
          color: #909399;
        }
      }
    }
  }
  
  .industry-content {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 20px;
    margin-bottom: 20px;
  }
  
  .industry-chart, .industry-rank {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

    .chart-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin: 0 0 20px;
    }

    .chart-canvas {
      height: 360px;
      width: 100%;
    }
  }
  
  .rank-list {
    .rank-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;
      
      &:last-child {
        border-bottom: none;
      }
      
      .rank-num {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #f0f0f0;
        color: #909399;
        font-size: 12px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        
        &.rank-1 {
          background: linear-gradient(135deg, #f5576c, #f093fb);
          color: #fff;
        }
        
        &.rank-2 {
          background: linear-gradient(135deg, #ffecd2, #fcb69f);
          color: #fff;
        }
        
        &.rank-3 {
          background: linear-gradient(135deg, #a1c4fd, #c2e9fb);
          color: #fff;
        }
      }
      
      .rank-info {
        flex: 1;
        
        .rank-name {
          font-size: 14px;
          color: #303133;
          margin-bottom: 6px;
        }
      }
      
      .rank-count {
        font-size: 13px;
        color: #606266;
        flex-shrink: 0;
      }
    }
  }
  
  .region-section {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    
    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin: 0 0 20px;
    }
    
    .region-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 16px;
      
      .region-card {
        padding: 16px;
        background: #f5f7fa;
        border-radius: 10px;
        text-align: center;
        transition: all 0.2s;
        cursor: pointer;
        
        &:hover {
          background: #ecf5ff;
          transform: translateY(-2px);
        }
        
        h4 {
          font-size: 16px;
          font-weight: 600;
          color: #303133;
          margin: 0 0 10px;
        }
        
        .region-stats {
          font-size: 12px;
          color: #909399;
          display: flex;
          flex-direction: column;
          gap: 6px;
          
          span {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
          }
        }
      }
    }
  }
}
</style>
