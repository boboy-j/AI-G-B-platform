<template>
  <div class="login-container">
    <div class="login-bg">
      <div class="bg-shape shape-1"></div>
      <div class="bg-shape shape-2"></div>
      <div class="bg-shape shape-3"></div>
    </div>
    
    <div class="login-wrapper">
      <div class="login-left">
        <div class="brand-area">
          <h1 class="brand-title">政企慧通平台</h1>
          <p class="brand-subtitle">AI政企资源智能匹配系统</p>
        </div>
        <div class="feature-list">
          <div class="feature-item">
            <el-icon><DataAnalysis /></el-icon>
            <span>政策智能匹配，精准推送</span>
          </div>
          <div class="feature-item">
            <el-icon><OfficeBuilding /></el-icon>
            <span>优质企业资源，一键对接</span>
          </div>
          <div class="feature-item">
            <el-icon><Connection /></el-icon>
            <span>招商项目匹配，高效落地</span>
          </div>
          <div class="feature-item">
            <el-icon><Cpu /></el-icon>
            <span>AI智能解读，政策秒懂</span>
          </div>
        </div>
      </div>
      
      <div class="login-right">
        <div class="login-form-card">
          <h2 class="login-title">用户登录</h2>
          <p class="login-desc">欢迎回来，请登录您的账号</p>
          
          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            @keyup.enter="handleLogin"
          >
            <el-form-item prop="loginKey">
              <el-input
                v-model="loginForm.loginKey"
                placeholder="请输入手机号/用户名"
                size="large"
                prefix-icon="User"
              />
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                size="large"
                prefix-icon="Lock"
                show-password
                @keyup.enter="handleLogin"
              />
            </el-form-item>
            
            <div class="form-extra">
              <el-checkbox v-model="loginForm.rememberMe">记住我</el-checkbox>
              <a href="#" class="forgot-link">忘记密码？</a>
            </div>
            
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                class="login-btn"
                :loading="loading"
                @click="handleLogin"
              >
                登 录
              </el-button>
            </el-form-item>
          </el-form>
          
          <div class="login-footer">
            <span>还没有账号？</span>
            <router-link to="/register" class="register-link">立即注册</router-link>
          </div>
          
          <div class="quick-login">
            <div class="divider">
              <span>快速体验（不同角色权限不同）</span>
            </div>
            <div class="role-btns">
              <el-button size="small" type="danger" @click="quickLogin(1)">管理员体验</el-button>
              <el-button size="small" type="primary" @click="quickLogin(4)">企业用户体验</el-button>
              <el-button size="small" type="success" @click="quickLogin(3)">政府用户体验</el-button>
            </div>
            <p class="role-tip">管理员：全部功能 · 企业用户：政策/项目/投资 · 政府：企业/项目/图谱</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loginFormRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
  loginKey: '',
  password: '',
  rememberMe: false
})

const validateUsername = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入手机号或用户名'))
  } else {
    callback()
  }
}

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6) {
    callback(new Error('密码长度不能少于6位'))
  } else {
    callback()
  }
}

const loginRules = {
  loginKey: [{ validator: validateUsername, trigger: 'blur' }],
  password: [{ validator: validatePassword, trigger: 'blur' }]
}

async function handleLogin() {
  if (!loginFormRef.value) return
  
  try {
    await loginFormRef.value.validate()
  } catch (e) {
    return
  }
  
  loading.value = true
  
  try {
    const result = await userStore.login(loginForm.loginKey, loginForm.password)
    if (result.success) {
      ElMessage.success('登录成功')
      const redirect = route.query.redirect || '/home'
      router.push(redirect)
    } else {
      ElMessage.error(result.message || '登录失败')
    }
  } catch (error) {
    ElMessage.error(error.message || '登录失败')
  } finally {
    loading.value = false
  }
}

function quickLogin(roleId) {
  const accounts = {
    1: { loginKey: 'admin', password: 'Admin@123456' },
    4: { loginKey: 'enterprise', password: 'Enterprise@123' },
    3: { loginKey: 'government', password: 'Government@123' }
  }
  
  const account = accounts[roleId]
  if (account) {
    loginForm.loginKey = account.loginKey
    loginForm.password = account.password
    handleLogin()
  }
}
</script>

<style scoped lang="scss">
.login-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  
  .bg-shape {
    position: absolute;
    border-radius: 50%;
    opacity: 0.1;
    background: #fff;
  }
  
  .shape-1 {
    width: 300px;
    height: 300px;
    top: -100px;
    left: -100px;
  }
  
  .shape-2 {
    width: 500px;
    height: 500px;
    bottom: -200px;
    right: -200px;
  }
  
  .shape-3 {
    width: 200px;
    height: 200px;
    top: 50%;
    right: 30%;
  }
}

.login-wrapper {
  position: relative;
  z-index: 1;
  display: flex;
  width: 100%;
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40px;
}

.login-left {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #fff;
  
  .brand-area {
    margin-bottom: 40px;
    
    .brand-title {
      font-size: 48px;
      font-weight: bold;
      margin-bottom: 12px;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    }
    
    .brand-subtitle {
      font-size: 20px;
      opacity: 0.9;
    }
  }
  
  .feature-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
    
    .feature-item {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 16px;
      opacity: 0.9;
      
      .el-icon {
        font-size: 24px;
      }
    }
  }
}

.login-right {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 450px;
  
  .login-form-card {
    width: 100%;
    background: #fff;
    border-radius: 16px;
    padding: 40px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
    
    .login-title {
      font-size: 28px;
      font-weight: bold;
      color: #303133;
      margin-bottom: 8px;
    }
    
    .login-desc {
      font-size: 14px;
      color: #909399;
      margin-bottom: 30px;
    }
    
    .login-form {
      .el-form-item {
        margin-bottom: 20px;
      }
    }
    
    .form-extra {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      
      .forgot-link {
        color: #409eff;
        font-size: 14px;
        text-decoration: none;
        
        &:hover {
          text-decoration: underline;
        }
      }
    }
    
    .login-btn {
      width: 100%;
      height: 44px;
      font-size: 16px;
      letter-spacing: 4px;
    }
    
    .login-footer {
      text-align: center;
      margin-top: 20px;
      font-size: 14px;
      color: #909399;
      
      .register-link {
        color: #409eff;
        margin-left: 4px;
        text-decoration: none;
        
        &:hover {
          text-decoration: underline;
        }
      }
    }
    
    .quick-login {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #ebeef5;
      
      .divider {
        text-align: center;
        margin-bottom: 15px;
        color: #909399;
        font-size: 12px;
      }
      
      .role-btns {
        display: flex;
        gap: 10px;
        justify-content: center;
      }

      .role-tip {
        margin-top: 12px;
        text-align: center;
        font-size: 12px;
        color: #909399;
        line-height: 1.5;
      }
    }
  }
}
</style>
