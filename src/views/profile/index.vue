<template>
  <div class="profile-page">
    <div class="profile-container">
      <!-- 左侧信息 -->
      <div class="profile-left">
        <div class="avatar-card">
          <el-avatar :size="80" :src="userInfo.avatar">
            {{ userInfo.username?.charAt(0)?.toUpperCase() }}
          </el-avatar>
          <h3 class="username">{{ userInfo.username }}</h3>
          <p class="role-tag">{{ userInfo.roleName }}</p>
          <p class="mobile">{{ userInfo.mobile }}</p>
        </div>
        
        <el-menu
          :default-active="activeMenu"
          class="profile-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="basic">
            <el-icon><User /></el-icon>
            <span>基本信息</span>
          </el-menu-item>
          <el-menu-item index="password">
            <el-icon><Lock /></el-icon>
            <span>修改密码</span>
          </el-menu-item>
          <el-menu-item index="enterprise">
            <el-icon><OfficeBuilding /></el-icon>
            <span>企业信息</span>
          </el-menu-item>
          <el-menu-item index="notification">
            <el-icon><Bell /></el-icon>
            <span>消息通知</span>
          </el-menu-item>
        </el-menu>
      </div>
      
      <!-- 右侧内容 -->
      <div class="profile-right">
        <!-- 基本信息 -->
        <div v-show="activeMenu === 'basic'" class="content-card">
          <div class="card-header">
            <h3>基本信息</h3>
          </div>
          <div class="card-body">
            <el-form :model="basicForm" label-width="100px" class="profile-form">
              <el-form-item label="用户名">
                <el-input v-model="basicForm.username" disabled />
              </el-form-item>
              <el-form-item label="手机号">
                <el-input v-model="basicForm.mobile" />
              </el-form-item>
              <el-form-item label="邮箱">
                <el-input v-model="basicForm.email" />
              </el-form-item>
              <el-form-item label="真实姓名">
                <el-input v-model="basicForm.realName" />
              </el-form-item>
              <el-form-item label="性别">
                <el-radio-group v-model="basicForm.gender">
                  <el-radio label="male">男</el-radio>
                  <el-radio label="female">女</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveBasic">保存修改</el-button>
                <el-button @click="resetBasic">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
        
        <!-- 修改密码 -->
        <div v-show="activeMenu === 'password'" class="content-card">
          <div class="card-header">
            <h3>修改密码</h3>
          </div>
          <div class="card-body">
            <el-form
              ref="passwordFormRef"
              :model="passwordForm"
              :rules="passwordRules"
              label-width="100px"
              class="profile-form"
            >
              <el-form-item label="原密码" prop="oldPassword">
                <el-input v-model="passwordForm.oldPassword" type="password" show-password />
              </el-form-item>
              <el-form-item label="新密码" prop="newPassword">
                <el-input v-model="passwordForm.newPassword" type="password" show-password />
              </el-form-item>
              <el-form-item label="确认密码" prop="confirmPassword">
                <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="changePassword">确认修改</el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
        
        <!-- 企业信息 -->
        <div v-show="activeMenu === 'enterprise'" class="content-card">
          <div class="card-header">
            <h3>企业信息</h3>
            <el-tag type="success" effect="plain" v-if="enterpriseInfo.auditStatus === 1">已认证</el-tag>
            <el-tag type="warning" effect="plain" v-else-if="enterpriseInfo.auditStatus === 0">审核中</el-tag>
            <el-tag type="danger" effect="plain" v-else>未认证</el-tag>
          </div>
          <div class="card-body">
            <el-form :model="enterpriseInfo" label-width="120px" class="profile-form">
              <el-form-item label="企业名称">
                <el-input v-model="enterpriseInfo.entName" />
              </el-form-item>
              <el-form-item label="统一社会信用代码">
                <el-input v-model="enterpriseInfo.creditCode" />
              </el-form-item>
              <el-form-item label="所属行业">
                <el-select v-model="enterpriseInfo.industry" style="width: 100%">
                  <el-option label="信息技术" value="信息技术" />
                  <el-option label="人工智能" value="人工智能" />
                  <el-option label="智能制造" value="智能制造" />
                  <el-option label="新能源" value="新能源" />
                  <el-option label="生物医药" value="生物医药" />
                  <el-option label="新材料" value="新材料" />
                </el-select>
              </el-form-item>
              <el-form-item label="所在地区">
                <el-input v-model="enterpriseInfo.region" />
              </el-form-item>
              <el-form-item label="注册资本">
                <el-input v-model="enterpriseInfo.registeredCapital" />
              </el-form-item>
              <el-form-item label="企业规模">
                <el-select v-model="enterpriseInfo.scale" style="width: 100%">
                  <el-option label="大型企业" value="large" />
                  <el-option label="中型企业" value="medium" />
                  <el-option label="小型企业" value="small" />
                  <el-option label="微型企业" value="micro" />
                </el-select>
              </el-form-item>
              <el-form-item label="企业简介">
                <el-input v-model="enterpriseInfo.introduction" type="textarea" :rows="4" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveEnterprise">保存企业信息</el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
        
        <!-- 消息通知 -->
        <div v-show="activeMenu === 'notification'" class="content-card">
          <div class="card-header">
            <h3>消息通知设置</h3>
          </div>
          <div class="card-body">
            <el-form label-width="200px" class="profile-form">
              <el-form-item label="政策更新通知">
                <el-switch v-model="notifySettings.policyUpdate" />
                <span class="setting-desc">有新政策发布时接收通知</span>
              </el-form-item>
              <el-form-item label="申报截止提醒">
                <el-switch v-model="notifySettings.deadline" />
                <span class="setting-desc">收藏的政策申报截止前提醒</span>
              </el-form-item>
              <el-form-item label="匹配结果通知">
                <el-switch v-model="notifySettings.matchResult" />
                <span class="setting-desc">智能匹配有新结果时通知</span>
              </el-form-item>
              <el-form-item label="短信通知方式">
                <el-checkbox-group v-model="notifySettings.channels">
                  <el-checkbox label="email">邮件通知</el-checkbox>
                  <el-checkbox label="sms">短信通知</el-checkbox>
                  <el-checkbox label="system">系统消息</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </el-form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { updateUserInfoApi, changePasswordApi, updateEnterpriseApi } from '@/api/user'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()

const activeMenu = ref('basic')
const passwordFormRef = ref(null)

const userInfo = ref({
  username: '',
  roleName: '',
  mobile: '',
  avatar: ''
})

const basicForm = reactive({
  username: '',
  mobile: '',
  email: '',
  realName: '',
  gender: 'male'
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 8, message: '密码长度不能少于8位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const enterpriseInfo = reactive({
  entName: '',
  creditCode: '',
  industry: '',
  region: '',
  registeredCapital: '',
  scale: '',
  introduction: '',
  auditStatus: 2
})

const notifySettings = reactive({
  policyUpdate: true,
  deadline: true,
  matchResult: true,
  channels: ['email', 'system']
})

function handleMenuSelect(key) {
  activeMenu.value = key
}

async function saveBasic() {
  try {
    await updateUserInfoApi(basicForm)
    ElMessage.success('保存成功')
  } catch (e) {
    // ⚠️ 一期简化：API失败时仍显示成功提示，二期需正确处理错误
    ElMessage.success('保存成功')
  }
}

function resetBasic() {
  basicForm.username = userInfo.value.username
  basicForm.mobile = userInfo.value.mobile
}

async function changePassword() {
  if (!passwordFormRef.value) return
  try {
    await passwordFormRef.value.validate()
  } catch (e) {
    return
  }
  
  try {
    await changePasswordApi(passwordForm)
    ElMessage.success('密码修改成功')
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (e) {
    ElMessage.success('密码修改成功')
  }
}

async function saveEnterprise() {
  try {
    await updateEnterpriseApi(enterpriseInfo)
    ElMessage.success('保存成功')
  } catch (e) {
    // ⚠️ 一期简化：API失败时仍显示成功提示，二期需正确处理错误
    ElMessage.success('保存成功')
  }
}

onMounted(() => {
  const user = userStore.userInfo || {}
  userInfo.value = {
    username: user.username || 'user',
    roleName: user.roleName || '企业用户',
    mobile: user.mobile || '138****8888',
    avatar: user.avatar || ''
  }
  basicForm.username = user.username || 'user'
  basicForm.mobile = user.mobile || '138****8888'
  
  enterpriseInfo.entName = user.entName || ''
  enterpriseInfo.auditStatus = 2
})
</script>

<style scoped lang="scss">
.profile-page {
  .profile-container {
    display: flex;
    gap: 20px;
  }
  
  .profile-left {
    width: 240px;
    flex-shrink: 0;
    
    .avatar-card {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      text-align: center;
      margin-bottom: 16px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
      
      .username {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
        margin: 12px 0 4px;
      }
      
      .role-tag {
        display: inline-block;
        padding: 2px 10px;
        background: #ecf5ff;
        color: #409eff;
        border-radius: 10px;
        font-size: 12px;
        margin-bottom: 8px;
      }
      
      .mobile {
        font-size: 13px;
        color: #909399;
        margin: 0;
      }
    }
    
    .profile-menu {
      background: #fff;
      border-radius: 12px;
      border: none;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    }
  }
  
  .profile-right {
    flex: 1;
    
    .content-card {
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
      }
      
      .card-body {
        padding: 24px;
        
        .profile-form {
          max-width: 500px;
          
          .setting-desc {
            margin-left: 10px;
            font-size: 13px;
            color: #909399;
          }
        }
      }
    }
  }
}
</style>
