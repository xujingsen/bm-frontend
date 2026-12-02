<script setup>
import { reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Check, RefreshLeft } from '@element-plus/icons-vue'
import { createStudent } from '../api/students'

const formRef = ref()
const submitting = ref(false)

const initialForm = () => ({
  name: '',
  gender: null,
  sourceLocation: '',
  candidateType: '',
  candidateNumber: '',
  idCard: '',
  tel: '',
  school: '',
  major: '',
  remark: ''
})

const form = reactive(initialForm())

const idCardValidator = (_, value, callback) => {
  if (!value || /^([0-9]{15}|[0-9]{17}[0-9Xx])$/.test(value)) {
    callback()
  } else {
    callback(new Error('请输入正确的15位或18位身份证号'))
  }
}

const telValidator = (_, value, callback) => {
  if (!value || /^[0-9+\-\s]{6,20}$/.test(value)) {
    callback()
  } else {
    callback(new Error('请输入正确的联系方式'))
  }
}

const rules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { max: 50, message: '姓名不能超过50个字符', trigger: 'blur' }
  ],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  sourceLocation: [
    { required: true, message: '请输入生源所在地及学校名称', trigger: 'blur' },
    { max: 255, message: '不能超过255个字符', trigger: 'blur' }
  ],
  candidateType: [{ required: true, message: '请选择考生类型', trigger: 'change' }],
  candidateNumber: [
    { required: true, message: '请输入考生号', trigger: 'blur' },
    { max: 20, message: '考生号不能超过20个字符', trigger: 'blur' }
  ],
  idCard: [{ validator: idCardValidator, trigger: 'blur' }],
  tel: [
    { required: true, message: '请输入联系方式', trigger: 'blur' },
    { validator: telValidator, trigger: 'blur' }
  ],
  school: [
    { required: true, message: '请输入报考学校', trigger: 'blur' },
    { max: 50, message: '报考学校不能超过50个字符', trigger: 'blur' }
  ],
  major: [
    { required: true, message: '请输入报考专业', trigger: 'blur' },
    { max: 50, message: '报考专业不能超过50个字符', trigger: 'blur' }
  ],
  remark: [{ max: 50, message: '推荐老师不能超过50个字符', trigger: 'blur' }]
}

async function submit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    ElMessage.warning('请先检查并补全标红的必填项')
    document.querySelector('.is-error')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    })
    return
  }

  submitting.value = true
  try {
    const result = await createStudent({
      ...form,
      candidateNumber: form.candidateNumber.trim(),
      idCard: form.idCard.trim().toUpperCase()
    })
    ElMessage.success('报名信息提交成功')
    await ElMessageBox.alert(
      `报名信息已保存。\n报名时间：${dateTimeText(result.submittedAt)}`,
      '提交成功',
      {
        confirmButtonText: '知道了',
        customClass: 'submit-success-dialog'
      }
    )
    resetForm()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  Object.assign(form, initialForm())
  formRef.value?.clearValidate()
}

function dateTimeText(value) {
  return value ? value.replace('T', ' ').slice(0, 19) : ''
}
</script>

<template>
  <div class="public-shell">
    <header class="public-topbar">
      <div class="public-topbar-inner">
        <router-link to="/apply" class="public-brand">
          <span class="public-brand-mark">招</span>
          <span class="public-brand-copy">
            <strong>招生报名管理</strong>
            <small>ADMISSION RECORDS</small>
          </span>
        </router-link>
        <span class="public-only">公开报名入口</span>
      </div>
    </header>

    <main class="public-content">
      <div class="page-heading">
        <div>
          <span class="section-kicker">STUDENT ENTRY</span>
          <h1>填写报名信息</h1>
          <p>请如实填写考生资料，带星号的字段为必填项。</p>
        </div>
        <div class="role-stamp">
          <el-icon><Check /></el-icon>
          公开填报
        </div>
      </div>

      <div class="form-surface surface">
        <div class="form-surface-head">
          <div>
            <span>01</span>
            <strong>基本信息</strong>
          </div>
          <small>ADMISSION FORM</small>
        </div>

        <el-form
          ref="formRef"
          class="admission-form"
          :model="form"
          :rules="rules"
          label-position="top"
          @submit.prevent="submit"
        >
          <div class="form-grid">
            <el-form-item label="姓名" prop="name">
              <el-input v-model.trim="form.name" maxlength="50" placeholder="请输入姓名" />
            </el-form-item>

            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender" class="gender-group">
                <el-radio :value="1">男</el-radio>
                <el-radio :value="2">女</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item class="span-2" label="生源所在地及学校名称" prop="sourceLocation">
              <el-input
                v-model.trim="form.sourceLocation"
                maxlength="255"
                placeholder="例如：山西省太原市小店区第一中学"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="考生类型" prop="candidateType">
              <el-select v-model="form.candidateType" placeholder="请选择考生类型">
                <el-option label="高考" value="高考" />
                <el-option label="单招" value="单招" />
                <el-option label="对口" value="对口" />
              </el-select>
            </el-form-item>

            <el-form-item label="考生号" prop="candidateNumber">
              <el-input
                v-model.trim="form.candidateNumber"
                maxlength="20"
                placeholder="请输入考生号"
              />
            </el-form-item>

            <el-form-item label="身份证号" prop="idCard">
              <el-input
                v-model.trim="form.idCard"
                maxlength="18"
                placeholder="选填，15位或18位身份证号"
              />
            </el-form-item>

            <el-form-item label="联系方式" prop="tel">
              <el-input
                v-model.trim="form.tel"
                maxlength="20"
                placeholder="请输入手机号或联系电话"
              />
            </el-form-item>

            <el-form-item label="报考学校" prop="school">
              <el-input v-model.trim="form.school" maxlength="50" placeholder="请输入报考学校" />
            </el-form-item>

            <el-form-item label="报考专业" prop="major">
              <el-input v-model.trim="form.major" maxlength="50" placeholder="请输入报考专业" />
            </el-form-item>

            <el-form-item label="推荐老师" prop="remark">
              <el-input v-model.trim="form.remark" maxlength="50" placeholder="请输入推荐老师（选填）" />
            </el-form-item>
          </div>

          <div class="form-note">
            <span></span>
            提交后，报名信息将写入招生报名库；报名时间由系统自动记录，请检查内容后再提交。
          </div>

          <div class="form-actions">
            <el-button :icon="RefreshLeft" @click="resetForm">取消</el-button>
            <el-button
              :icon="Check"
              :loading="submitting"
              native-type="submit"
              type="primary"
            >
              提交报名
            </el-button>
          </div>
        </el-form>
      </div>
    </main>
  </div>
</template>

<style scoped>
.public-shell {
  min-height: 100vh;
}

.public-topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  color: #fff;
  background: #0d3b3e;
  box-shadow: 0 8px 24px rgba(5, 34, 35, 0.18);
}

.public-topbar-inner {
  width: min(1380px, calc(100% - 48px));
  min-height: 72px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.public-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.public-brand-mark {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  color: #172b2d;
  background: #df8a2d;
  border-radius: 8px 2px 8px 2px;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 23px;
  font-weight: 700;
}

.public-brand-copy {
  display: grid;
  gap: 2px;
}

.public-brand-copy strong {
  font-size: 17px;
  letter-spacing: 0.02em;
}

.public-brand-copy small {
  color: rgba(255, 255, 255, 0.55);
  font-size: 9px;
  letter-spacing: 0.16em;
}

.public-only {
  color: rgba(255, 255, 255, 0.65);
  font-size: 12px;
}

.public-content {
  width: min(1380px, calc(100% - 48px));
  margin: 0 auto;
  padding: 38px 0 56px;
}

.section-kicker {
  display: block;
  margin-bottom: 7px;
  color: #176b68;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.role-stamp {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  color: #176b68;
  background: #e6f1ed;
  border: 1px solid #cfe3dc;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
}

.form-surface {
  overflow: hidden;
}

.form-surface-head {
  min-height: 72px;
  padding: 0 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #dce5e2;
}

.form-surface-head > div {
  display: flex;
  align-items: center;
  gap: 12px;
}

.form-surface-head span {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  background: #0d3b3e;
  color: #fff;
  border-radius: 6px 1px 6px 1px;
  font-family: Georgia, serif;
  font-size: 12px;
}

.form-surface-head strong {
  color: #1b2b2d;
  font-size: 16px;
}

.form-surface-head small {
  color: #94a3a4;
  font-size: 9px;
  letter-spacing: 0.18em;
}

.admission-form {
  padding: 30px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 28px;
}

.span-2 {
  grid-column: span 2;
}

.gender-group {
  height: 32px;
  display: flex;
  align-items: center;
}

.form-note {
  margin-top: 10px;
  padding: 13px 15px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #7c5a2c;
  background: #fff7e9;
  border: 1px solid #f1dec0;
  border-radius: 7px;
  font-size: 12px;
}

.form-note span {
  width: 4px;
  height: 18px;
  background: #df8a2d;
  border-radius: 2px;
}

.form-actions {
  margin-top: 26px;
  padding-top: 22px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #e6ece9;
}

:deep(.el-form-item__label) {
  padding-bottom: 6px;
  color: #4d6062;
  font-size: 12px;
  font-weight: 600;
}

:deep(.el-select) {
  width: 100%;
}

@media (max-width: 720px) {
  .public-topbar-inner,
  .public-content {
    width: min(100% - 28px, 1380px);
  }

  .public-topbar-inner {
    min-height: 64px;
  }

  .public-brand-copy small,
  .public-only {
    display: none;
  }

  .public-content {
    padding-top: 24px;
  }

  .form-surface-head,
  .admission-form {
    padding-right: 18px;
    padding-left: 18px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: auto;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }
}
</style>

