<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Lock, User } from '@element-plus/icons-vue'
import { useAuthStore, homeForRole } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function submit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const user = await auth.login(form)
    ElMessage.success('登录成功')
    router.replace(homeForRole(user.role))
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <section class="identity-panel">
      <div class="identity-content">
        <div class="login-brand">
          <span class="login-brand-mark">西</span>
          <span>西点科技招生报名系统</span>
        </div>
        <div class="identity-title">
          <span>ADMISSION</span>
          <strong>2026</strong>
          <p>招生报名信息管理平台</p>
        </div>
        <div class="ledger-art" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
          <b></b>
        </div>
      </div>
    </section>

    <section class="login-panel">
      <div class="login-box">
        <div class="login-heading">
          <span class="eyebrow">ACCOUNT ACCESS</span>
          <h1>登录</h1>
          <p>使用分配给你的账号进入系统</p>
        </div>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          @submit.prevent
        >
          <el-form-item label="账号" prop="username">
            <el-input
              v-model.trim="form.username"
              :prefix-icon="User"
              autocomplete="username"
              placeholder="请输入账号"
            />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              :prefix-icon="Lock"
              autocomplete="current-password"
              placeholder="请输入密码"
              show-password
              type="password"
              @keyup.enter="submit"
            />
          </el-form-item>
          <el-button
            class="login-submit"
            :loading="loading"
            native-type="submit"
            size="large"
            type="primary"
            @click="submit"
          >
            进入系统
          </el-button>
        </el-form>

        <div class="login-footer">
          <span>招生报名数据仅限授权人员使用</span>
          <i></i>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(360px, 0.9fr) minmax(440px, 1.1fr);
  background: #f4f7f5;
}

.identity-panel {
  position: relative;
  overflow: hidden;
  background: #0d3b3e;
  color: #fff;
}

.identity-panel::after {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 36px 36px;
  content: "";
}

.identity-content {
  position: relative;
  z-index: 1;
  min-height: 100vh;
  padding: clamp(32px, 5vw, 72px);
  display: flex;
  flex-direction: column;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  font-weight: 600;
}

.login-brand-mark {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  background: #df8a2d;
  color: #183336;
  border-radius: 8px 2px 8px 2px;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 24px;
}

.identity-title {
  margin-top: auto;
}

.identity-title span {
  color: rgba(255, 255, 255, 0.48);
  font-size: 11px;
  letter-spacing: 0.32em;
}

.identity-title strong {
  display: block;
  margin: 8px 0 4px;
  color: #fff;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(72px, 9vw, 122px);
  font-weight: 400;
  line-height: 0.95;
}

.identity-title p {
  margin: 18px 0 0;
  color: rgba(255, 255, 255, 0.68);
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 20px;
}

.ledger-art {
  position: absolute;
  top: 17%;
  right: 8%;
  width: 210px;
  height: 260px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  transform: rotate(7deg);
}

.ledger-art i {
  position: absolute;
  right: 26px;
  left: 26px;
  height: 1px;
  background: rgba(255, 255, 255, 0.12);
}

.ledger-art i:nth-child(1) {
  top: 70px;
}

.ledger-art i:nth-child(2) {
  top: 112px;
}

.ledger-art i:nth-child(3) {
  top: 154px;
}

.ledger-art b {
  position: absolute;
  right: -18px;
  bottom: 30px;
  width: 92px;
  height: 92px;
  border: 10px solid #df8a2d;
  border-radius: 50%;
  opacity: 0.75;
}

.login-panel {
  display: grid;
  place-items: center;
  padding: 36px 24px;
}

.login-box {
  width: min(390px, 100%);
}

.login-heading {
  margin-bottom: 34px;
}

.eyebrow {
  color: #176b68;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.22em;
}

.login-heading h1 {
  margin: 10px 0 8px;
  color: #182c2e;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 38px;
}

.login-heading p {
  margin: 0;
  color: #6a797b;
  font-size: 13px;
}

.login-submit {
  width: 100%;
  margin-top: 8px;
  height: 46px;
  background: #0d3b3e;
  border-color: #0d3b3e;
}

.login-submit:hover {
  background: #176b68;
  border-color: #176b68;
}

.login-footer {
  margin-top: 34px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: #8a999a;
  font-size: 11px;
}

.login-footer i {
  flex: 1;
  height: 1px;
  background: #dce5e2;
}

@media (max-width: 860px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .identity-panel {
    min-height: 210px;
  }

  .identity-content {
    min-height: 210px;
    padding: 28px;
  }

  .identity-title {
    margin-top: 34px;
  }

  .identity-title strong {
    font-size: 66px;
  }

  .identity-title p {
    margin-top: 8px;
    font-size: 17px;
  }

  .ledger-art {
    display: none;
  }

  .login-panel {
    padding: 48px 24px;
  }
}
</style>

