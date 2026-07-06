<template>
  <div class="register-container">
    <div class="register-wrapper">
      <div class="register-left">
        <div class="brand-area">
          <h1 class="brand-title">政企慧通平台</h1>
          <p class="brand-subtitle">AI政企资源智能匹配系统</p>
        </div>
        <p class="brand-intro">
          汇聚优质政策、企业、项目资源，通过AI智能匹配，助力政企高效对接。
          无论您是企业寻找政策支持，还是政府招商引智，都能在这里找到最佳匹配。
        </p>
      </div>
      
      <div class="register-right">
        <div class="register-card">
          <h2 class="register-title">账号注册</h2>
          <p class="register-desc">创建您的专属账号，开启智慧政企之旅</p>
          
          <el-tabs v-model="activeTab" class="register-tabs">
            <el-tab-pane label="企业用户" name="enterprise">
              <el-form
                ref="entFormRef"
                :model="entForm"
                :rules="entRules"
                label-width="100px"
                class="register-form"
              >
                <el-form-item label="账号" prop="username">
                  <el-input v-model="entForm.username" placeholder="请设置用户名" />
                </el-form-item>
                <el-form-item label="手机号" prop="mobile">
                  <el-input v-model="entForm.mobile" placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                  <el-input v-model="entForm.email" placeholder="请输入邮箱（选填）" />
                </el-form-item>
                <el-form-item label="密码" prop="password">
                  <el-input v-model="entForm.password" type="password" placeholder="请设置密码" show-password />
                </el-form-item>
                <el-form-item label="确认密码" prop="confirmPassword">
                  <el-input v-model="entForm.confirmPassword" type="password" placeholder="请再次输入密码" show-password />
                </el-form-item>
                <el-form-item label="企业名称" prop="entName">
                  <el-input v-model="entForm.entName" placeholder="请输入企业名称" />
                </el-form-item>
                <el-form-item label="信用代码" prop="creditCode">
                  <el-input v-model="entForm.creditCode" placeholder="请输入统一社会信用代码（选填）" />
                </el-form-item>
                <el-form-item label="所属行业" prop="industry">
                  <el-select v-model="entForm.industry" placeholder="请选择行业" style="width: 100%">
                    <el-option label="信息技术" value="信息技术" />
                    <el-option label="人工智能" value="人工智能" />
                    <el-option label="智能制造" value="智能制造" />
                    <el-option label="新能源" value="新能源" />
                    <el-option label="生物医药" value="生物医药" />
                    <el-option label="新材料" value="新材料" />
                    <el-option label="金融服务" value="金融服务" />
                    <el-option label="其他" value="其他" />
                  </el-select>
                </el-form-item>
              </el-form>
            </el-tab-pane>
            
            <el-tab-pane label="政府用户" name="government">
              <el-form
                ref="govFormRef"
                :model="govForm"
                :rules="govRules"
                label-width="100px"
                class="register-form"
              >
                <el-form-item label="账号" prop="username">
                  <el-input v-model="govForm.username" placeholder="请设置用户名" />
                </el-form-item>
                <el-form-item label="手机号" prop="mobile">
                  <el-input v-model="govForm.mobile" placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item label="单位名称" prop="unitName">
                  <el-input v-model="govForm.unitName" placeholder="请输入政府单位名称" />
                </el-form-item>
                <el-form-item label="部门" prop="department">
                  <el-input v-model="govForm.department" placeholder="请输入部门名称（选填）" />
                </el-form-item>
                <el-form-item label="密码" prop="password">
                  <el-input v-model="govForm.password" type="password" placeholder="请设置密码" show-password />
                </el-form-item>
                <el-form-item label="确认密码" prop="confirmPassword">
                  <el-input v-model="govForm.confirmPassword" type="password" placeholder="请再次输入密码" show-password />
                </el-form-item>
              </el-form>
            </el-tab-pane>
            
            <el-tab-pane label="投资机构" name="investment">
              <el-form
                ref="fundFormRef"
                :model="fundForm"
                :rules="fundRules"
                label-width="100px"
                class="register-form"
              >
                <el-form-item label="账号" prop="username">
                  <el-input v-model="fundForm.username" placeholder="请设置用户名" />
                </el-form-item>
                <el-form-item label="手机号" prop="mobile">
                  <el-input v-model="fundForm.mobile" placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item label="机构名称" prop="fundName">
                  <el-input v-model="fundForm.fundName" placeholder="请输入机构名称" />
                </el-form-item>
                <el-form-item label="机构类型" prop="fundType">
                  <el-select v-model="fundForm.fundType" placeholder="请选择机构类型" style="width: 100%">
                    <el-option label="VC风险投资" value="VC" />
                    <el-option label="PE私募股权" value="PE" />
                    <el-option label="产业基金" value="产业基金" />
                    <el-option label="天使投资" value="天使投资" />
                    <el-option label="其他" value="其他" />
                  </el-select>
                </el-form-item>
                <el-form-item label="密码" prop="password">
                  <el-input v-model="fundForm.password" type="password" placeholder="请设置密码" show-password />
                </el-form-item>
                <el-form-item label="确认密码" prop="confirmPassword">
                  <el-input v-model="fundForm.confirmPassword" type="password" placeholder="请再次输入密码" show-password />
                </el-form-item>
              </el-form>
            </el-tab-pane>
          </el-tabs>
          
          <div class="register-actions">
            <el-button
              type="primary"
              size="large"
              class="register-btn"
              :loading="loading"
              @click="handleRegister"
            >
              注 册
            </el-button>
          </div>
          
          <div class="register-footer">
            <span>已有账号？</span>
            <router-link to="/login" class="login-link">立即登录</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { registerApi } from '@/api/user'
import { ElMessage } from 'element-plus'

const router = useRouter()

const activeTab = ref('enterprise')
const loading = ref(false)

const entFormRef = ref(null)
const govFormRef = ref(null)
const fundFormRef = ref(null)

const baseForm = {
  username: '',
  mobile: '',
  email: '',
  password: '',
  confirmPassword: ''
}

const entForm = reactive({
  ...baseForm,
  entName: '',
  creditCode: '',
  industry: ''
})

const govForm = reactive({
  ...baseForm,
  unitName: '',
  department: ''
})

const fundForm = reactive({
  ...baseForm,
  fundName: '',
  fundType: ''
})

const validateUsername = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入用户名'))
  } else if (value.length < 4) {
    callback(new Error('用户名长度不能少于4位'))
  } else {
    callback()
  }
}

const validateMobile = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入手机号'))
  } else if (!/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('手机号格式不正确'))
  } else {
    callback()
  }
}

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 8) {
    callback(new Error('密码长度不能少于8位'))
  } else {
    callback()
  }
}

const baseRules = {
  username: [{ validator: validateUsername, trigger: 'blur' }],
  mobile: [{ validator: validateMobile, trigger: 'blur' }],
  password: [{ validator: validatePassword, trigger: 'blur' }]
}

const entRules = {
  ...baseRules,
  entName: [{ required: true, message: '请输入企业名称', trigger: 'blur' }],
  industry: [{ required: true, message: '请选择所属行业', trigger: 'change' }]
}

const govRules = {
  ...baseRules,
  unitName: [{ required: true, message: '请输入单位名称', trigger: 'blur' }]
}

const fundRules = {
  ...baseRules,
  fundName: [{ required: true, message: '请输入机构名称', trigger: 'blur' }],
  fundType: [{ required: true, message: '请选择机构类型', trigger: 'change' }]
}

async function handleRegister() {
  let formRef, formData, roleId
  
  if (activeTab.value === 'enterprise') {
    formRef = entFormRef.value
    formData = { ...entForm, roleId: 4 }
    roleId = 4
  } else if (activeTab.value === 'government') {
    formRef = govFormRef.value
    formData = { ...govForm, roleId: 3 }
    roleId = 3
  } else {
    formRef = fundFormRef.value
    formData = { ...fundForm, roleId: 5 }
    roleId = 5
  }
  
  if (formData.password !== formData.confirmPassword) {
    ElMessage.error('两次输入的密码不一致')
    return
  }
  
  try {
    await formRef.validate()
  } catch (e) {
    return
  }
  
  loading.value = true
  
  try {
    const data = {
      username: formData.username,
      mobile: formData.mobile,
      email: formData.email,
      password: formData.password,
      roleId: roleId,
      entName: formData.entName,
      creditCode: formData.creditCode,
      industry: formData.industry,
      fundName: formData.fundName,
      fundType: formData.fundType
    }
    
    const res = await registerApi(data)
    if (res.code === 200) {
      ElMessage.success('注册成功，请登录')
      router.push('/login')
    }
  } catch (error) {
    ElMessage.error(error.message || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.register-container {
  width: 100vw;
  height: 100vh;
  overflow-y: auto;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.register-wrapper {
  display: flex;
  min-height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px;
  gap: 60px;
}

.register-left {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #fff;
  
  .brand-area {
    margin-bottom: 30px;
    
    .brand-title {
      font-size: 42px;
      font-weight: bold;
      margin-bottom: 10px;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    }
    
    .brand-subtitle {
      font-size: 18px;
      opacity: 0.9;
    }
  }
  
  .brand-intro {
    font-size: 16px;
    line-height: 1.8;
    opacity: 0.9;
  }
}

.register-right {
  width: 500px;
  padding: 40px 0;
  
  .register-card {
    background: #fff;
    border-radius: 16px;
    padding: 36px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
    
    .register-title {
      font-size: 26px;
      font-weight: bold;
      color: #303133;
      margin-bottom: 8px;
    }
    
    .register-desc {
      font-size: 14px;
      color: #909399;
      margin-bottom: 24px;
    }
    
    .register-tabs {
      :deep(.el-tabs__item) {
        font-size: 16px;
        height: 48px;
      }
    }
    
    .register-form {
      margin-top: 10px;
      
      .el-form-item {
        margin-bottom: 18px;
      }
    }
    
    .register-btn {
      width: 100%;
      height: 44px;
      font-size: 16px;
      letter-spacing: 4px;
    }
    
    .register-footer {
      text-align: center;
      margin-top: 24px;
      font-size: 14px;
      color: #909399;
      
      .login-link {
        color: #409eff;
        margin-left: 4px;
        
        &:hover {
          text-decoration: underline;
        }
      }
    }
  }
}
</style>
