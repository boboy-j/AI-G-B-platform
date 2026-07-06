<template>
  <div class="matching-page">
    <!-- 能力展示标签 -->
    <div class="capability-showcase">
      <div class="capability-card">
        <div class="capability-icon" style="background: linear-gradient(135deg, #667eea, #764ba2)">
          <el-icon><OfficeBuilding /></el-icon>
        </div>
        <h4>企业找政策</h4>
        <p>根据企业信息匹配可申报政策</p>
      </div>
      <div class="capability-card">
        <div class="capability-icon" style="background: linear-gradient(135deg, #f093fb, #f5576c)">
          <el-icon><School /></el-icon>
        </div>
        <h4>政府找企业</h4>
        <p>根据招商需求匹配目标企业</p>
      </div>
      <div class="capability-card">
        <div class="capability-icon" style="background: linear-gradient(135deg, #43e97b, #38f9d7)">
          <el-icon><Money /></el-icon>
        </div>
        <h4>项目找投资</h4>
        <p>融资项目与投资机构对接</p>
      </div>
      <div class="capability-card">
        <div class="capability-icon" style="background: linear-gradient(135deg, #fa709a, #fee140)">
          <el-icon><Flag /></el-icon>
        </div>
        <h4>政府找项目</h4>
        <p>招商项目与区域发展匹配</p>
      </div>
    </div>

    <!-- AI 自然语言匹配区 -->
    <div class="nl-match-section">
      <div class="nl-match-card">
        <div class="card-header">
          <h3>
            <el-icon><ChatLineRound /></el-icon>
            AI 自然语言智能匹配
          </h3>
          <span class="tip">输入一段描述，AI 自动识别意图并匹配对应资源（政策 / 企业 / 投资机构 / 招商项目）</span>
        </div>
        <div class="nl-input-area">
          <el-input
            v-model="nlQuery"
            type="textarea"
            :rows="3"
            placeholder="例如：北京的人工智能企业可以申报哪些补贴政策？ / 我们有一个新能源项目需要找投资机构 / 杭州想引进智能制造企业"
            maxlength="500"
            show-word-limit
            resize="none"
          />
        </div>
        <div class="nl-suggestions">
          <span class="suggestion-label">试试这些：</span>
          <el-tag
            v-for="(s, i) in nlSuggestions"
            :key="i"
            class="suggestion-tag"
            effect="plain"
            @click="nlQuery = s; handleNlMatch()"
          >
            {{ s }}
          </el-tag>
        </div>
        <div class="nl-actions">
          <el-button type="primary" size="large" :loading="nlMatching" @click="handleNlMatch">
            <el-icon><MagicStick /></el-icon>
            AI 智能匹配
          </el-button>
          <el-button size="large" @click="resetNlMatch">清空</el-button>
          <el-button size="large" plain @click="showCustomDialog = true">
            <el-icon><Setting /></el-icon>
            自定义条件匹配
          </el-button>
        </div>
      </div>
    </div>

    <!-- AI 自然语言匹配结果区 -->
    <div class="nl-result-section" v-if="nlResult">
      <div class="nl-result-header">
        <h3>
          <el-icon><DataAnalysis /></el-icon>
          AI 匹配结果
        </h3>
        <div class="nl-intent-info">
          <el-tag type="success" effect="dark">{{ nlResult.matchTypeText }}</el-tag>
          <span class="intent-desc">{{ nlResult.intentDesc }}</span>
        </div>
      </div>
      <div class="nl-result-list" v-if="nlResult.results && nlResult.results.length > 0">
        <div
          v-for="(item, index) in nlResult.results"
          :key="index"
          class="nl-result-card"
          @click="goToNlDetail(item)"
        >
          <div class="rank-badge" v-if="index < 3">
            <el-icon><Trophy /></el-icon>
          </div>
          <div class="result-main">
            <div class="result-title-row">
              <h4>{{ item.title || item.fundName || item.entName }}</h4>
              <el-tag :type="item.matchScore >= 80 ? 'success' : item.matchScore >= 60 ? 'warning' : 'info'" effect="dark" size="large">
                匹配度 {{ item.matchScore }}%
              </el-tag>
            </div>
            <div class="result-meta">
              <span v-if="item.typeText"><el-icon><Collection /></el-icon> {{ item.typeText }}</span>
              <span v-if="item.industry"><el-icon><Share /></el-icon> {{ item.industry }}</span>
              <span v-if="item.region"><el-icon><Location /></el-icon> {{ item.region }}</span>
              <span v-if="item.publishUnit"><el-icon><Building /></el-icon> {{ item.publishUnit }}</span>
              <span v-if="item.fundType"><el-icon><OfficeBuilding /></el-icon> {{ item.fundType }}</span>
              <span v-if="item.manageScale"><el-icon><Money /></el-icon> {{ item.manageScale }}</span>
            </div>
            <div class="match-reason" v-if="item.matchReason">{{ item.matchReason }}</div>
          </div>
          <div class="result-action">
            <el-button type="primary">查看详情</el-button>
          </div>
        </div>
      </div>
      <el-empty v-else description="暂无匹配结果" />
    </div>

    <!-- 自定义条件匹配弹窗 -->
    <el-dialog
      v-model="showCustomDialog"
      title="自定义条件匹配"
      width="960px"
      top="5vh"
      :close-on-click-modal="false"
      destroy-on-close
      class="custom-match-dialog"
    >
      <!-- 匹配类型选择 -->
      <div class="match-type-section">
        <div class="match-type-tabs">
          <div
            class="type-card"
            :class="{ active: matchType === 'ent-policy' }"
            @click="switchMatchType('ent-policy')"
          >
            <div class="type-icon" style="background: linear-gradient(135deg, #667eea, #764ba2)">
              <el-icon><OfficeBuilding /></el-icon>
            </div>
            <h3>企业找政策</h3>
            <p>根据企业信息匹配可申报政策</p>
          </div>
          <div
            class="type-card"
            :class="{ active: matchType === 'gov-enterprise' }"
            @click="switchMatchType('gov-enterprise')"
          >
            <div class="type-icon" style="background: linear-gradient(135deg, #f093fb, #f5576c)">
              <el-icon><School /></el-icon>
            </div>
            <h3>政府找企业</h3>
            <p>根据招商需求匹配目标企业</p>
          </div>
          <div
            class="type-card"
            :class="{ active: matchType === 'project-invest' }"
            @click="switchMatchType('project-invest')"
          >
            <div class="type-icon" style="background: linear-gradient(135deg, #43e97b, #38f9d7)">
              <el-icon><Money /></el-icon>
            </div>
            <h3>项目找投资</h3>
            <p>融资项目与投资机构对接</p>
          </div>
          <div
            class="type-card"
            :class="{ active: matchType === 'gov-project' }"
            @click="switchMatchType('gov-project')"
          >
            <div class="type-icon" style="background: linear-gradient(135deg, #fa709a, #fee140)">
              <el-icon><Flag /></el-icon>
            </div>
            <h3>政府找项目</h3>
            <p>招商项目与区域发展匹配</p>
          </div>
        </div>
      </div>

      <!-- 匹配条件区 -->
    <div class="match-condition-section" v-if="matchType === 'ent-policy'">
      <div class="condition-card">
        <div class="card-header">
          <h3>企业信息匹配条件</h3>
          <span class="tip">填写企业信息，AI将智能匹配可申报政策</span>
        </div>
        <div class="card-body">
          <el-form :model="matchForm" label-width="100px">
            <el-row :gutter="24">
              <el-col :span="8">
                <el-form-item label="企业名称">
                  <el-input v-model="matchForm.entName" placeholder="请输入企业名称" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="所属行业">
                  <el-select v-model="matchForm.industry" placeholder="请选择行业" style="width: 100%">
                    <el-option label="信息技术" value="信息技术" />
                    <el-option label="人工智能" value="人工智能" />
                    <el-option label="智能制造" value="智能制造" />
                    <el-option label="新能源" value="新能源" />
                    <el-option label="生物医药" value="生物医药" />
                    <el-option label="新材料" value="新材料" />
                    <el-option label="金融服务" value="金融服务" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="所在地区">
                  <el-select v-model="matchForm.region" placeholder="请选择地区" style="width: 100%">
                    <el-option label="北京" value="北京" />
                    <el-option label="上海" value="上海" />
                    <el-option label="深圳" value="深圳" />
                    <el-option label="广州" value="广州" />
                    <el-option label="杭州" value="杭州" />
                    <el-option label="全国" value="全国" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="8">
                <el-form-item label="企业规模">
                  <el-select v-model="matchForm.scale" placeholder="请选择规模" style="width: 100%">
                    <el-option label="大型企业" value="large" />
                    <el-option label="中型企业" value="medium" />
                    <el-option label="小型企业" value="small" />
                    <el-option label="微型企业" value="micro" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="年营收">
                  <el-select v-model="matchForm.revenue" placeholder="请选择范围" style="width: 100%">
                    <el-option label="1亿以上" value="1e8+" />
                    <el-option label="5000万-1亿" value="5e7-1e8" />
                    <el-option label="1000万-5000万" value="1e7-5e7" />
                    <el-option label="1000万以下" value="0-1e7" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="资质认定">
                  <el-select v-model="matchForm.qualification" placeholder="请选择" style="width: 100%" multiple collapse-tags>
                    <el-option label="高新技术企业" value="高新技术企业" />
                    <el-option label="专精特新" value="专精特新" />
                    <el-option label="小巨人" value="小巨人" />
                    <el-option label="双软企业" value="双软企业" />
                    <el-option label="瞪羚企业" value="瞪羚企业" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div class="match-actions">
            <el-button type="primary" size="large" :loading="matching" @click="handleMatch">
              <el-icon><MagicStick /></el-icon>
              开始智能匹配
            </el-button>
            <el-button size="large" @click="resetForm">重置条件</el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 政府找企业 -->
    <div class="match-condition-section" v-if="matchType === 'gov-enterprise'">
      <div class="condition-card">
        <div class="card-header">
          <h3>招商需求匹配条件</h3>
          <span class="tip">填写招商需求，智能匹配目标企业</span>
        </div>
        <div class="card-body">
          <el-form :model="govEnterpriseForm" label-width="100px">
            <el-row :gutter="24">
              <el-col :span="8">
                <el-form-item label="目标行业">
                  <el-select v-model="govEnterpriseForm.industries" placeholder="请选择行业（可多选）" style="width: 100%" multiple collapse-tags>
                    <el-option label="信息技术" value="信息技术" />
                    <el-option label="人工智能" value="人工智能" />
                    <el-option label="智能制造" value="智能制造" />
                    <el-option label="新能源" value="新能源" />
                    <el-option label="生物医药" value="生物医药" />
                    <el-option label="新材料" value="新材料" />
                    <el-option label="集成电路" value="集成电路" />
                    <el-option label="航空航天" value="航空航天" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="目标地区">
                  <el-select v-model="govEnterpriseForm.regions" placeholder="请选择地区（可多选）" style="width: 100%" multiple collapse-tags>
                    <el-option label="北京" value="北京" />
                    <el-option label="上海" value="上海" />
                    <el-option label="深圳" value="深圳" />
                    <el-option label="广州" value="广州" />
                    <el-option label="杭州" value="杭州" />
                    <el-option label="西安" value="西安" />
                    <el-option label="成都" value="成都" />
                    <el-option label="武汉" value="武汉" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="企业规模">
                  <el-select v-model="govEnterpriseForm.scale" placeholder="请选择规模" style="width: 100%">
                    <el-option label="大型企业" value="large" />
                    <el-option label="中型企业" value="medium" />
                    <el-option label="小型企业" value="small" />
                    <el-option label="不限" value="" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="24">
                <el-form-item label="资质要求">
                  <el-select v-model="govEnterpriseForm.qualification" placeholder="请选择资质（可多选）" style="width: 100%" multiple collapse-tags>
                    <el-option label="高新技术企业" value="高新技术企业" />
                    <el-option label="专精特新" value="专精特新" />
                    <el-option label="小巨人" value="小巨人" />
                    <el-option label="双软企业" value="双软企业" />
                    <el-option label="瞪羚企业" value="瞪羚企业" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div class="match-actions">
            <el-button type="primary" size="large" :loading="matching" @click="handleMatch">
              <el-icon><MagicStick /></el-icon>
              开始智能匹配
            </el-button>
            <el-button size="large" @click="resetForm">重置条件</el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 项目找投资 -->
    <div class="match-condition-section" v-if="matchType === 'project-invest'">
      <div class="condition-card">
        <div class="card-header">
          <h3>项目融资匹配条件</h3>
          <span class="tip">填写项目融资需求，智能匹配投资机构</span>
        </div>
        <div class="card-body">
          <el-form :model="investForm" label-width="100px">
            <el-row :gutter="24">
              <el-col :span="8">
                <el-form-item label="所属行业">
                  <el-select v-model="investForm.industries" placeholder="请选择行业（可多选）" style="width: 100%" multiple collapse-tags>
                    <el-option label="信息技术" value="信息技术" />
                    <el-option label="人工智能" value="人工智能" />
                    <el-option label="智能制造" value="智能制造" />
                    <el-option label="新能源" value="新能源" />
                    <el-option label="生物医药" value="生物医药" />
                    <el-option label="新材料" value="新材料" />
                    <el-option label="集成电路" value="集成电路" />
                    <el-option label="航空航天" value="航空航天" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="所在地区">
                  <el-select v-model="investForm.regions" placeholder="请选择地区（可多选）" style="width: 100%" multiple collapse-tags>
                    <el-option label="北京" value="北京" />
                    <el-option label="上海" value="上海" />
                    <el-option label="深圳" value="深圳" />
                    <el-option label="广州" value="广州" />
                    <el-option label="杭州" value="杭州" />
                    <el-option label="全国" value="全国" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="融资规模">
                  <el-select v-model="investForm.scaleRange" placeholder="请选择融资规模" style="width: 100%">
                    <el-option label="500万以下" value="0-500" />
                    <el-option label="500万-5000万" value="500-5000" />
                    <el-option label="5000万-5亿" value="5000-50000" />
                    <el-option label="5亿以上" value="50000-999999" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div class="match-actions">
            <el-button type="primary" size="large" :loading="matching" @click="handleMatch">
              <el-icon><MagicStick /></el-icon>
              开始智能匹配
            </el-button>
            <el-button size="large" @click="resetForm">重置条件</el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 政府找项目 -->
    <div class="match-condition-section" v-if="matchType === 'gov-project'">
      <div class="condition-card">
        <div class="card-header">
          <h3>招商需求匹配条件</h3>
          <span class="tip">填写招商需求，智能匹配招商项目</span>
        </div>
        <div class="card-body">
          <el-form :model="projectForm" label-width="100px">
            <el-row :gutter="24">
              <el-col :span="8">
                <el-form-item label="目标行业">
                  <el-select v-model="projectForm.industries" placeholder="请选择行业（可多选）" style="width: 100%" multiple collapse-tags>
                    <el-option label="信息技术" value="信息技术" />
                    <el-option label="人工智能" value="人工智能" />
                    <el-option label="智能制造" value="智能制造" />
                    <el-option label="新能源" value="新能源" />
                    <el-option label="生物医药" value="生物医药" />
                    <el-option label="新能源汽车" value="新能源汽车" />
                    <el-option label="航空航天" value="航空航天" />
                    <el-option label="新材料" value="新材料" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="目标地区">
                  <el-select v-model="projectForm.regions" placeholder="请选择地区（可多选）" style="width: 100%" multiple collapse-tags>
                    <el-option label="北京" value="北京" />
                    <el-option label="上海" value="上海" />
                    <el-option label="深圳" value="深圳" />
                    <el-option label="广州" value="广州" />
                    <el-option label="杭州" value="杭州" />
                    <el-option label="西安" value="西安" />
                    <el-option label="成都" value="成都" />
                    <el-option label="武汉" value="武汉" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="投资规模">
                  <el-select v-model="projectForm.scaleText" placeholder="请选择投资规模" style="width: 100%">
                    <el-option label="10亿以上" value="10亿" />
                    <el-option label="20亿以上" value="20亿" />
                    <el-option label="50亿以上" value="50亿" />
                    <el-option label="不限" value="" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div class="match-actions">
            <el-button type="primary" size="large" :loading="matching" @click="handleMatch">
              <el-icon><MagicStick /></el-icon>
              开始智能匹配
            </el-button>
            <el-button size="large" @click="resetForm">重置条件</el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 匹配结果区 -->
    <div class="match-result-section" v-if="showResult">
      <div class="result-header">
        <h3>
          <el-icon><DataLine /></el-icon>
          匹配结果
        </h3>
        <div class="result-stats">
          共找到 <b>{{ matchResults.length }}</b> 条匹配结果
        </div>
      </div>
      
      <div class="result-list">
        <div
          v-for="(item, index) in matchResults"
          :key="item.id"
          class="result-card"
          @click="goToDetail(item)"
        >
          <div class="rank-badge" v-if="index < 3">
            <el-icon><Trophy /></el-icon>
          </div>

          <div class="result-main">
            <div class="result-title-row">
              <h4>{{ item.title }}</h4>
              <el-tag :type="item.matchScore >= 80 ? 'success' : item.matchScore >= 60 ? 'warning' : 'info'" effect="dark" size="large">
                匹配度 {{ item.matchScore }}%
              </el-tag>
            </div>

            <!-- 企业找政策：元信息 + 多维度匹配 -->
            <template v-if="matchType === 'ent-policy'">
              <div class="result-meta">
                <span><el-icon><Building /></el-icon> {{ item.publishUnit }}</span>
                <span><el-icon><Calendar /></el-icon> {{ item.publishDate }}</span>
                <span class="amount" v-if="item.amount">
                  <el-icon><Money /></el-icon> {{ item.amount }}
                </span>
              </div>
              <div class="match-dimensions">
                <div class="dim-item" v-for="dim in item.dimensions" :key="dim.name">
                  <span class="dim-name">{{ dim.name }}</span>
                  <el-progress :percentage="dim.score" :stroke-width="6" :show-text="false" :color="getProgressColor(dim.score)" />
                </div>
              </div>
            </template>

            <!-- 政府找企业：企业信息 + 匹配原因 -->
            <template v-else-if="matchType === 'gov-enterprise'">
              <div class="result-meta">
                <span><el-icon><OfficeBuilding /></el-icon> {{ item.meta1 }}</span>
                <span><el-icon><Location /></el-icon> {{ item.meta2 }}</span>
                <span class="amount" v-if="item.meta3">
                  <el-icon><Coin /></el-icon> {{ item.meta3 }}
                </span>
              </div>
              <div class="match-reason" v-if="item.reason">{{ item.reason }}</div>
            </template>

            <!-- 项目找投资：机构信息 + 匹配原因 -->
            <template v-else-if="matchType === 'project-invest'">
              <div class="result-meta">
                <span><el-icon><OfficeBuilding /></el-icon> {{ item.meta1 }}</span>
                <span><el-icon><Money /></el-icon> 管理规模 {{ item.meta2 }}</span>
                <span><el-icon><Coin /></el-icon> {{ item.meta3 }}</span>
              </div>
              <div class="match-reason" v-if="item.reason">{{ item.reason }}</div>
            </template>

            <!-- 政府找项目：项目信息 + 匹配原因 -->
            <template v-else-if="matchType === 'gov-project'">
              <div class="result-meta">
                <span><el-icon><Share /></el-icon> {{ item.meta1 }}</span>
                <span><el-icon><Location /></el-icon> {{ item.meta2 }}</span>
                <span class="amount" v-if="item.meta3">
                  <el-icon><Money /></el-icon> {{ item.meta3 }}
                </span>
              </div>
              <div class="match-reason" v-if="item.reason">{{ item.reason }}</div>
            </template>
          </div>

          <div class="result-action">
            <el-button type="primary">查看详情</el-button>
          </div>
        </div>
      </div>
    </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import {
  matchPolicyApi,
  matchGovernmentEnterpriseApi,
  matchProjectInvestApi,
  matchGovernmentProjectApi,
  matchByNaturalLanguageApi
} from '@/api/matching'
import { ElMessage } from 'element-plus'

const router = useRouter()

const matchType = ref('ent-policy')
const matching = ref(false)
const showResult = ref(false)
const matchResults = ref([])

// 自然语言匹配
const nlQuery = ref('')
const nlMatching = ref(false)
const nlResult = ref(null)
const showCustomDialog = ref(false)
const nlSuggestions = [
  '北京的人工智能企业可以申报哪些补贴政策？',
  '我们有一个新能源项目需要找投资机构',
  '杭州想引进智能制造企业',
  '深圳有哪些生物医药招商项目？'
]

const matchForm = reactive({
  entName: '',
  industry: '',
  region: '',
  scale: '',
  revenue: '',
  qualification: []
})

// 项目找投资表单
const investForm = reactive({
  industries: [],
  regions: [],
  scaleRange: ''
})

// 政府找企业表单
const govEnterpriseForm = reactive({
  industries: [],
  regions: [],
  scale: '',
  qualification: []
})

// 政府找项目表单
const projectForm = reactive({
  industries: [],
  regions: [],
  scaleText: ''
})

function getProgressColor(score) {
  if (score >= 80) return '#67c23a'
  if (score >= 60) return '#e6a23c'
  return '#909399'
}

// 解析融资规模区间 "0-500" -> {min, max}
function parseScaleRange(range) {
  if (!range) return null
  const parts = range.split('-')
  if (parts.length !== 2) return null
  return { min: Number(parts[0]), max: Number(parts[1]) }
}

async function handleMatch() {
  matching.value = true
  showResult.value = false
  try {
    if (matchType.value === 'ent-policy') {
      await doMatchEntPolicy()
    } else if (matchType.value === 'gov-enterprise') {
      await doMatchGovEnterprise()
    } else if (matchType.value === 'project-invest') {
      await doMatchProjectInvest()
    } else if (matchType.value === 'gov-project') {
      await doMatchGovProject()
    }
  } catch (e) {
    console.warn('匹配失败', e)
    if (matchType.value === 'ent-policy') {
      loadMockResults()
    } else {
      matchResults.value = []
    }
  } finally {
    matching.value = false
    showResult.value = true
    ElMessage.success('匹配完成')
  }
}

// 企业找政策
async function doMatchEntPolicy() {
  const res = await matchPolicyApi({
    industry: matchForm.industry,
    region: matchForm.region,
    scale: matchForm.scale
  })
  if (res.code === 200 && Array.isArray(res.data)) {
    matchResults.value = res.data.map(p => ({
      id: p.policyId,
      title: p.title,
      publishUnit: p.publishUnit,
      publishDate: p.publishDate || '',
      amount: p.policyType || '',
      matchScore: p.matchScore ? Number(p.matchScore) : 0,
      dimensions: buildPolicyDimensions(p)
    }))
  } else {
    loadMockResults()
  }
}

// 从 PolicyMatchVO 的 matchDetail 构造维度数组
function buildPolicyDimensions(p) {
  const d = p.matchDetail
  if (!d) return []
  const dims = []
  if (d.industryMatch) dims.push({ name: '行业匹配', score: Number(d.industryMatch.score || 0) })
  if (d.regionMatch) dims.push({ name: '区域匹配', score: Number(d.regionMatch.score || 0) })
  if (d.scaleMatch) dims.push({ name: '规模匹配', score: Number(d.scaleMatch.score || 0) })
  if (d.qualifyMatch) dims.push({ name: '资质匹配', score: Number(d.qualifyMatch.score || 0) })
  if (d.semanticMatch) dims.push({ name: '语义匹配', score: Number(d.semanticMatch.score || 0) })
  return dims
}

// 政府找企业
async function doMatchGovEnterprise() {
  const res = await matchGovernmentEnterpriseApi({
    industries: govEnterpriseForm.industries,
    regions: govEnterpriseForm.regions,
    scale: govEnterpriseForm.scale,
    qualifications: govEnterpriseForm.qualification,
    pageSize: 20
  })
  if (res.code === 200 && Array.isArray(res.data)) {
    matchResults.value = res.data.map(e => ({
      id: e.entId,
      title: e.entName,
      meta1: e.industry || '未知行业',
      meta2: e.region || '未知地区',
      meta3: e.annualRevenueText || '',
      matchScore: e.matchScore ? Number(e.matchScore) : 0,
      reason: e.matchReason || ''
    }))
  } else {
    matchResults.value = []
  }
}

// 项目找投资
async function doMatchProjectInvest() {
  const scaleRange = parseScaleRange(investForm.scaleRange)
  const res = await matchProjectInvestApi({
    industries: investForm.industries,
    regions: investForm.regions,
    investScaleMin: scaleRange ? scaleRange.min : null,
    investScaleMax: scaleRange ? scaleRange.max : null,
    pageSize: 20
  })
  if (res.code === 200 && Array.isArray(res.data)) {
    matchResults.value = res.data.map(i => ({
      id: i.fundId,
      title: i.fundName,
      meta1: i.fundType ? `机构类型：${i.fundType}` : '',
      meta2: i.manageScale || '未知',
      meta3: i.investStages ? `投资阶段：${i.investStages}` : '',
      matchScore: i.matchScore ? Number(i.matchScore) : 0,
      reason: i.matchReason || ''
    }))
  } else {
    matchResults.value = []
  }
}

// 政府找项目
async function doMatchGovProject() {
  const res = await matchGovernmentProjectApi({
    industries: projectForm.industries,
    regions: projectForm.regions,
    pageSize: 20
  })
  if (res.code === 200 && Array.isArray(res.data)) {
    matchResults.value = res.data.map(p => ({
      id: p.projectId,
      title: p.title,
      meta1: p.industry || '未知行业',
      meta2: p.region || '未知地区',
      meta3: p.investScale || '',
      matchScore: p.matchScore ? Number(p.matchScore) : 0,
      reason: p.matchReason || ''
    }))
  } else {
    matchResults.value = []
  }
}

function loadMockResults() {
  matchResults.value = [
    {
      id: 1,
      title: '关于支持高新技术企业创新发展的若干措施',
      publishUnit: '科学技术部',
      publishDate: '2024-01-15',
      amount: '最高500万元',
      matchScore: 95,
      dimensions: [
        { name: '行业匹配', score: 95 },
        { name: '区域匹配', score: 90 },
        { name: '规模匹配', score: 85 },
        { name: '资质匹配', score: 92 },
        { name: '语义匹配', score: 88 }
      ]
    },
    {
      id: 2,
      title: '专精特新中小企业培育行动计划',
      publishUnit: '工业和信息化部',
      publishDate: '2024-02-01',
      amount: '最高300万元',
      matchScore: 88,
      dimensions: [
        { name: '行业匹配', score: 90 },
        { name: '区域匹配', score: 85 },
        { name: '规模匹配', score: 88 },
        { name: '资质匹配', score: 80 },
        { name: '语义匹配', score: 85 }
      ]
    },
    {
      id: 3,
      title: '研发费用加计扣除政策',
      publishUnit: '国家税务总局',
      publishDate: '2024-01-20',
      amount: '按比例扣除',
      matchScore: 82,
      dimensions: [
        { name: '行业匹配', score: 80 },
        { name: '区域匹配', score: 95 },
        { name: '规模匹配', score: 78 },
        { name: '资质匹配', score: 75 },
        { name: '语义匹配', score: 82 }
      ]
    }
  ]
}

function resetForm() {
  Object.assign(matchForm, {
    entName: '',
    industry: '',
    region: '',
    scale: '',
    revenue: '',
    qualification: []
  })
  Object.assign(investForm, {
    industries: [],
    regions: [],
    scaleRange: ''
  })
  Object.assign(govEnterpriseForm, {
    industries: [],
    regions: [],
    scale: '',
    qualification: []
  })
  Object.assign(projectForm, {
    industries: [],
    regions: [],
    scaleText: ''
  })
  showResult.value = false
}

// 切换匹配类型时清空上一次的匹配结果，避免不同类型的结果互相串显
function switchMatchType(type) {
  if (matchType.value === type) return
  matchType.value = type
  matchResults.value = []
  showResult.value = false
}

function goToDetail(item) {
  if (matchType.value === 'ent-policy') {
    router.push(`/policy/detail/${item.id}`)
  } else if (matchType.value === 'gov-enterprise') {
    router.push(`/enterprise/detail/${item.id}`)
  } else if (matchType.value === 'project-invest') {
    router.push(`/fund/detail/${item.id}`)
  } else if (matchType.value === 'gov-project') {
    router.push(`/project/detail/${item.id}`)
  }
}

// 自然语言匹配
async function handleNlMatch() {
  if (!nlQuery.value.trim()) {
    ElMessage.warning('请输入描述内容')
    return
  }
  nlMatching.value = true
  try {
    const res = await matchByNaturalLanguageApi({
      query: nlQuery.value.trim(),
      pageSize: 10
    })
    if (res.code === 200 && res.data) {
      nlResult.value = res.data
      ElMessage.success('AI 匹配完成')
    } else {
      nlResult.value = null
      ElMessage.info('未找到匹配结果')
    }
  } catch (e) {
    console.warn('自然语言匹配失败', e)
    ElMessage.error('匹配失败，请稍后重试')
    nlResult.value = null
  } finally {
    nlMatching.value = false
  }
}

function resetNlMatch() {
  nlQuery.value = ''
  nlResult.value = null
}

function goToNlDetail(item) {
  // 综合推荐模式有 type 字段，普通模式用 matchType
  const type = item.type || nlResult.value?.matchType
  if (type === 'policy' || type === 'ent-policy') {
    router.push(`/policy/detail/${item.id}`)
  } else if (type === 'enterprise' || type === 'gov-enterprise') {
    router.push(`/enterprise/detail/${item.id}`)
  } else if (type === 'project-invest') {
    router.push(`/fund/detail/${item.id}`)
  } else if (type === 'project' || type === 'gov-project') {
    router.push(`/project/detail/${item.id}`)
  }
}
</script>

<style scoped lang="scss">
.matching-page {
  .capability-showcase {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 20px;

    .capability-card {
      background: #fff;
      border: 1px solid #ebeef5;
      border-radius: 12px;
      padding: 20px;
      text-align: center;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
        border-color: #dcdfe6;
      }

      .capability-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        color: #fff;
        margin: 0 auto 12px;
      }

      h4 {
        font-size: 15px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 6px;
      }

      p {
        font-size: 13px;
        color: #909399;
        margin: 0;
        line-height: 1.5;
      }
    }
  }

  .match-type-section {
    margin-bottom: 20px;
    text-align: center;

    .match-type-tabs {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;

      .type-card {
        padding: 16px;
        border: 2px solid #f0f0f0;
        border-radius: 10px;
        cursor: pointer;
        transition: all 0.3s;

        &:hover, &.active {
          border-color: #409eff;
          background: #f5f7fa;
          transform: translateY(-2px);
        }

        &.active {
          border-color: #409eff;
          background: #ecf5ff;
        }

        .type-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          color: #fff;
          margin: 0 auto 10px;
        }

        h3 {
          font-size: 14px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 4px;
        }

        p {
          font-size: 13px;
          color: #909399;
          margin: 0;
          line-height: 1.5;
        }
      }
    }
  }

  .nl-match-section {
    margin-bottom: 20px;

    .nl-match-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 16px;
      padding: 28px;
      color: #fff;
      box-shadow: 0 8px 32px rgba(102, 126, 234, 0.25);

      .card-header {
        margin-bottom: 16px;

        h3 {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 6px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .tip {
          font-size: 13px;
          opacity: 0.85;
        }
      }

      .nl-input-area {
        :deep(.el-textarea__inner) {
          background: rgba(255, 255, 255, 0.95);
          border: none;
          border-radius: 10px;
          font-size: 14px;
          padding: 14px;
          color: #303133;
        }
      }

      .nl-suggestions {
        margin-top: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;

        .suggestion-label {
          font-size: 13px;
          opacity: 0.9;
          white-space: nowrap;
        }

        .suggestion-tag {
          cursor: pointer;
          background: rgba(255, 255, 255, 0.2);
          border-color: rgba(255, 255, 255, 0.3);
          color: #fff;
          font-size: 12px;
          border-radius: 16px;
          transition: all 0.2s;

          &:hover {
            background: rgba(255, 255, 255, 0.35);
            border-color: rgba(255, 255, 255, 0.5);
          }
        }
      }

      .nl-actions {
        margin-top: 16px;
        display: flex;
        gap: 12px;
      }
    }
  }

  .nl-result-section {
    margin-bottom: 20px;
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

    .nl-result-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;

      h3 {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .nl-intent-info {
        display: flex;
        align-items: center;
        gap: 10px;

        .intent-desc {
          font-size: 13px;
          color: #606266;
        }
      }
    }

    .nl-result-list {
      .nl-result-card {
        display: flex;
        align-items: flex-start;
        gap: 20px;
        padding: 20px;
        border: 1px solid #f0f0f0;
        border-radius: 10px;
        margin-bottom: 16px;
        cursor: pointer;
        transition: all 0.2s;

        &:last-child {
          margin-bottom: 0;
        }

        &:hover {
          border-color: #667eea;
          box-shadow: 0 4px 16px rgba(102, 126, 234, 0.15);
        }

        .rank-badge {
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 24px;
        }

        .result-main {
          flex: 1;
          min-width: 0;

          .result-title-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;

            h4 {
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              margin: 0;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }

          .result-meta {
            font-size: 13px;
            color: #909399;
            display: flex;
            gap: 20px;
            margin-bottom: 8px;

            span {
              display: flex;
              align-items: center;
              gap: 4px;
            }
          }

          .match-reason {
            padding: 8px 12px;
            background: #f5f7fa;
            border-radius: 6px;
            font-size: 13px;
            color: #606266;
            line-height: 1.6;
          }
        }

        .result-action {
          flex-shrink: 0;
        }
      }
    }
  }

  .match-condition-section {
    margin-bottom: 20px;
    
    .condition-card {
      background: #fff;
      border-radius: 12px;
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
          margin: 0;
          color: #303133;
        }
        
        .tip {
          font-size: 13px;
          color: #909399;
        }
      }
      
      .card-body {
        padding: 24px;
        
        .match-actions {
          margin-top: 20px;
          display: flex;
          justify-content: center;
          gap: 16px;
        }
      }
    }
  }
  
  .match-result-section {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    
    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid #f0f0f0;
      
      h3 {
        font-size: 18px;
        font-weight: 600;
        margin: 0;
        color: #303133;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .result-stats {
        font-size: 14px;
        color: #606266;
        
        b {
          color: #409eff;
          font-size: 18px;
          margin: 0 4px;
        }
      }
    }
    
    .result-list {
      .result-card {
        display: flex;
        align-items: flex-start;
        gap: 20px;
        padding: 20px;
        border: 1px solid #f0f0f0;
        border-radius: 10px;
        margin-bottom: 16px;
        cursor: pointer;
        transition: all 0.2s;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        &:hover {
          border-color: #409eff;
          box-shadow: 0 4px 16px rgba(64, 158, 255, 0.15);
        }
        
        .rank-badge {
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #f093fb, #f5576c);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 24px;
        }
        
        .result-main {
          flex: 1;
          min-width: 0;
          
          .result-title-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
            
            h4 {
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              margin: 0;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }
          
          .result-meta {
            font-size: 13px;
            color: #909399;
            display: flex;
            gap: 20px;
            margin-bottom: 12px;
            
            span {
              display: flex;
              align-items: center;
              gap: 4px;
            }
            
            .amount {
              color: #e6a23c;
              font-weight: 500;
            }
          }
          
          .match-dimensions {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 12px;

            .dim-item {
              display: flex;
              flex-direction: column;
              gap: 4px;

              .dim-name {
                font-size: 12px;
                color: #606266;
              }
            }
          }

          .match-reason {
            margin-top: 4px;
            padding: 8px 12px;
            background: #f5f7fa;
            border-radius: 6px;
            font-size: 13px;
            color: #606266;
            line-height: 1.6;
          }
        }
        
        .result-action {
          flex-shrink: 0;
        }
      }
    }
  }
}
</style>

<style lang="scss">
/* 弹窗内容被 teleport 到 body，scoped 样式不生效，需用非 scoped 样式 */
.custom-match-dialog {
  .el-dialog__body {
    padding: 24px 28px;
    max-height: calc(90vh - 120px);
    overflow-y: auto;
  }

  .match-type-section {
    margin-bottom: 24px;
    text-align: center;

    .match-type-tabs {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;

      .type-card {
        padding: 20px 12px;
        border: 2px solid #f0f0f0;
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.3s;
        background: #fff;

        &:hover {
          border-color: #409eff;
          background: #f5f7fa;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(64, 158, 255, 0.12);
        }

        &.active {
          border-color: #409eff;
          background: #ecf5ff;
          box-shadow: 0 4px 12px rgba(64, 158, 255, 0.1);
        }

        .type-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: #fff;
          margin: 0 auto 12px;
        }

        h3 {
          font-size: 15px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 6px;
        }

        p {
          font-size: 13px;
          color: #909399;
          margin: 0;
          line-height: 1.5;
        }
      }
    }
  }

  .match-condition-section {
    margin-bottom: 24px;

    .condition-card {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      border: 1px solid #ebeef5;

      .card-header {
        margin-bottom: 20px;
        padding-bottom: 16px;
        border-bottom: 1px solid #f0f0f0;

        h3 {
          font-size: 16px;
          font-weight: 600;
          color: #303133;
          margin: 0 0 8px;
        }

        .tip {
          font-size: 13px;
          color: #909399;
        }
      }

      .card-body {
        .el-form {
          .el-row {
            margin-bottom: 8px;
          }

          .el-form-item {
            margin-bottom: 16px;
          }
        }
      }

      .match-actions {
        display: flex;
        justify-content: center;
        gap: 16px;
        margin-top: 8px;
        padding-top: 16px;
        border-top: 1px solid #f0f0f0;
      }
    }
  }

  .match-result-section {
    .result-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #f0f0f0;

      h3 {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .result-stats {
        font-size: 14px;
        color: #606266;

        b {
          color: #409eff;
        }
      }
    }

    .result-list {
      max-height: 360px;
      overflow-y: auto;

      .result-card {
        display: flex;
        align-items: flex-start;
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
          box-shadow: 0 4px 16px rgba(64, 158, 255, 0.15);
        }

        .rank-badge {
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #f093fb, #f5576c);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 20px;
        }

        .result-main {
          flex: 1;
          min-width: 0;

          .result-title-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;

            h4 {
              font-size: 15px;
              font-weight: 600;
              color: #303133;
              margin: 0;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }

          .result-meta {
            font-size: 13px;
            color: #909399;
            display: flex;
            gap: 20px;
            margin-bottom: 8px;

            span {
              display: flex;
              align-items: center;
              gap: 4px;
            }

            .amount {
              color: #e6a23c;
              font-weight: 500;
            }
          }

          .match-dimensions {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 12px;

            .dim-item {
              display: flex;
              flex-direction: column;
              gap: 4px;

              .dim-name {
                font-size: 12px;
                color: #606266;
              }
            }
          }

          .match-reason {
            padding: 8px 12px;
            background: #f5f7fa;
            border-radius: 6px;
            font-size: 13px;
            color: #606266;
            line-height: 1.6;
          }
        }

        .result-action {
          flex-shrink: 0;
        }
      }
    }
  }
}
</style>
