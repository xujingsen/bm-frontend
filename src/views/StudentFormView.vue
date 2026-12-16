<script setup>
import { reactive, ref, watch } from 'vue'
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
  verificationType: '',
  verificationNumber: '',
  tel: '',
  school: '',
  major: '',
  remark: ''
})

const form = reactive(initialForm())

const verificationValidator = (_, value, callback) => {
  if (!form.verificationType) {
    callback(new Error('请选择身份证号或考生号'))
    return
  }
  if (!value) {
    callback(new Error(form.verificationType === 'ID_CARD' ? '请输入身份证号' : '请输入考生号'))
    return
  }
  if (form.verificationType === 'ID_CARD' && !/^[0-9]{17}[0-9Xx]$/.test(value)) {
    callback(new Error('请输入正确的18位身份证号'))
    return
  }
  callback()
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
  verificationNumber: [
    { required: true, message: '请选择验证方式并输入号码', trigger: 'blur' },
    { validator: verificationValidator, trigger: 'blur' },
    { max: 20, message: '验证号码不能超过20个字符', trigger: 'blur' }
  ],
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

watch(
  () => form.verificationType,
  () => {
    form.verificationNumber = ''
    formRef.value?.clearValidate('verificationNumber')
  }
)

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
    const verificationNumber = form.verificationNumber.trim()
    const result = await createStudent({
      ...form,
      verificationNumber: form.verificationType === 'ID_CARD'
        ? verificationNumber.toUpperCase()
        : verificationNumber,
      candidateNumber: form.verificationType === 'CANDIDATE_NUMBER' ? verificationNumber : '',
      idCard: form.verificationType === 'ID_CARD' ? verificationNumber.toUpperCase() : ''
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
        <router-link aria-label="返回报名首页" class="public-brand" to="/apply">
          <span class="public-brand-mark">西</span>
          <span class="public-brand-copy">
            <strong>西点科技招生报名系统</strong>
            <small>WESTPOINT TECH ADMISSION</small>
          </span>
        </router-link>
        <span class="public-only">
          <i></i>
          官方报名入口
        </span>
      </div>
    </header>

    <main class="public-content">
      <section class="public-hero">
        <div class="hero-copy">
          <span class="hero-kicker">WESTPOINT TECH · ADMISSION</span>
          <h1>欢迎报名<em>西点科技</em></h1>
          <p>请如实填写考生资料，完成提交后，系统将自动记录本次报名时间。</p>
          <div class="hero-points">
            <span>
              <el-icon><Check /></el-icon>
              全程在线填报
            </span>
            <span>
              <el-icon><Check /></el-icon>
              信息直接入库
            </span>
            <span>
              <el-icon><Check /></el-icon>
              号码唯一验证
            </span>
          </div>
        </div>
        <div aria-hidden="true" class="hero-visual">
          <div class="hero-orbit">
            <span>ONLINE</span>
            <strong>01</strong>
            <small>APPLICATION</small>
          </div>
          <i class="hero-dot hero-dot-one"></i>
          <i class="hero-dot hero-dot-two"></i>
        </div>
      </section>

      <div class="registration-layout">
        <section class="form-surface">
          <div class="form-surface-head">
            <div>
              <span class="form-title-mark">报</span>
              <div>
                <strong>在线报名表</strong>
                <small>请逐项核对后再提交</small>
              </div>
            </div>
            <small class="form-head-code">ADMISSION FORM / 2026</small>
          </div>

          <el-form
            ref="formRef"
            class="admission-form"
            :model="form"
            :rules="rules"
            label-position="top"
            @submit.prevent="submit"
          >
            <section class="form-section">
              <div class="form-section-heading">
                <span>01</span>
                <div>
                  <strong>基础信息</strong>
                  <small>填写考生本人的基本信息</small>
                </div>
              </div>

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

                <el-form-item class="span-2 verification-item" label="身份验证" prop="verificationNumber">
                  <div class="verification-control" :class="{ 'is-empty': !form.verificationType }">
                    <el-select
                      v-model="form.verificationType"
                      class="verification-type-select"
                      placeholder="请选择验证类型"
                    >
                      <el-option label="身份证号" value="ID_CARD" />
                      <el-option label="考生号" value="CANDIDATE_NUMBER" />
                    </el-select>
                    <el-input
                      v-model.trim="form.verificationNumber"
                      class="verification-number-input"
                      :disabled="!form.verificationType"
                      :maxlength="form.verificationType === 'ID_CARD' ? 18 : 20"
                      :placeholder="form.verificationType === 'ID_CARD'
                        ? '请输入18位身份证号'
                        : form.verificationType === 'CANDIDATE_NUMBER'
                          ? '请输入考生号'
                          : '请先选择身份证号或考生号'"
                    />
                  </div>
                </el-form-item>

                <el-form-item class="span-2" label="联系方式" prop="tel">
                  <el-input
                    v-model.trim="form.tel"
                    maxlength="20"
                    placeholder="请输入手机号或联系电话"
                  />
                </el-form-item>
              </div>
            </section>

            <section class="form-section">
              <div class="form-section-heading">
                <span>02</span>
                <div>
                  <strong>报考信息</strong>
                  <small>填写生源及报考意向</small>
                </div>
              </div>

              <div class="form-grid">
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

                <el-form-item label="报考学校" prop="school">
                  <el-input
                    v-model.trim="form.school"
                    maxlength="50"
                    placeholder="请输入报考学校"
                  />
                </el-form-item>

                <el-form-item label="报考专业" prop="major">
                  <el-input
                    v-model.trim="form.major"
                    maxlength="50"
                    placeholder="请输入报考专业"
                  />
                </el-form-item>

                <el-form-item label="推荐老师" prop="remark">
                  <el-input
                    v-model.trim="form.remark"
                    maxlength="50"
                    placeholder="请输入推荐老师（选填）"
                  />
                </el-form-item>
              </div>
            </section>

            <div class="form-note">
              <span></span>
              <div>
                <strong>提交前请确认</strong>
                <p>报名时间将由系统在提交成功时自动记录，无需手动填写。</p>
              </div>
            </div>

            <div class="form-actions">
              <el-button class="reset-button" :icon="RefreshLeft" @click="resetForm">
                清空重填
              </el-button>
              <el-button
                class="submit-button"
                :icon="Check"
                :loading="submitting"
                native-type="submit"
                type="primary"
              >
                确认提交报名
              </el-button>
            </div>
          </el-form>
        </section>

        <aside class="side-column">
          <section class="side-card notice-card">
            <span class="side-tag">报名须知</span>
            <h2>提交前请确认</h2>
            <ol>
              <li>
                <span>1</span>
                <p>带 <b>*</b> 的字段为必填项；身份验证需选择类型并填写号码。</p>
              </li>
              <li>
                <span>2</span>
                <p>选择身份证号时须填写18位号码，请仔细核对姓名和联系方式。</p>
              </li>
              <li>
                <span>3</span>
                <p>填写的验证号码只能报名一次，请勿重复提交。</p>
              </li>
            </ol>
          </section>

          <section class="side-card time-card">
            <span class="time-card-label">AUTO TIMESTAMP</span>
            <strong>报名时间自动记录</strong>
            <p>点击提交后，系统将使用服务器当前时间生成报名记录。</p>
            <div class="time-card-footer">
              <i></i>
              西点科技招生报名系统
            </div>
          </section>
        </aside>
      </div>

      <footer class="public-footer">
        <span>西点科技招生报名系统</span>
        <i></i>
        <span>请确保所填信息真实有效</span>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.public-shell {
  min-height: 100vh;
  overflow: hidden;
  background:
    radial-gradient(circle at 12% 18%, rgba(31, 128, 118, 0.1), transparent 26rem),
    radial-gradient(circle at 88% 48%, rgba(223, 138, 45, 0.08), transparent 24rem),
    #f3f7f5;
}

.public-topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  color: #fff;
  background:
    linear-gradient(105deg, #082f32 0%, #0d4244 62%, #13655f 100%);
  box-shadow: 0 10px 32px rgba(5, 34, 35, 0.2);
}

.public-topbar::after {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(223, 138, 45, 0.9), transparent);
  content: "";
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
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  color: #172b2d;
  background: linear-gradient(145deg, #f2ac54, #df8a2d);
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 11px 3px 11px 3px;
  box-shadow: 0 6px 16px rgba(223, 138, 45, 0.25);
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 22px;
  font-weight: 700;
}

.public-brand-copy {
  display: grid;
  gap: 2px;
}

.public-brand-copy strong {
  font-size: 18px;
  letter-spacing: 0.035em;
}

.public-brand-copy small {
  color: rgba(255, 255, 255, 0.58);
  font-size: 8px;
  letter-spacing: 0.18em;
}

.public-only {
  padding: 8px 13px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.65);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  font-size: 12px;
}

.public-only i {
  width: 6px;
  height: 6px;
  background: #7ed9c4;
  border-radius: 50%;
  box-shadow: 0 0 0 4px rgba(126, 217, 196, 0.12);
}

.public-content {
  width: min(1380px, calc(100% - 48px));
  margin: 0 auto;
  padding: 30px 0 34px;
}

.public-hero {
  position: relative;
  min-height: 264px;
  padding: 44px 52px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  align-items: center;
  overflow: hidden;
  color: #fff;
  background:
    linear-gradient(115deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(118deg, #0c3b3d 0%, #115b57 68%, #157a6f 100%);
  background-size: 32px 32px, 32px 32px, auto;
  border-radius: 24px;
  box-shadow: 0 24px 60px rgba(12, 55, 56, 0.16);
}

.public-hero::before {
  position: absolute;
  top: -150px;
  right: 8%;
  width: 380px;
  height: 380px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  content: "";
}

.public-hero::after {
  position: absolute;
  right: -30px;
  bottom: -100px;
  width: 250px;
  height: 250px;
  background: rgba(223, 138, 45, 0.12);
  border-radius: 50%;
  content: "";
}

.hero-copy {
  position: relative;
  z-index: 2;
}

.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #a8ded2;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.24em;
}

.hero-kicker::before {
  width: 25px;
  height: 1px;
  background: #df8a2d;
  content: "";
}

.hero-copy h1 {
  margin: 15px 0 10px;
  color: #fff;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: clamp(38px, 4.4vw, 58px);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: 0.025em;
}

.hero-copy h1 em {
  position: relative;
  color: #f0ad5b;
  font-style: normal;
}

.hero-copy h1 em::after {
  position: absolute;
  right: 2px;
  bottom: 0;
  left: 2px;
  height: 5px;
  background: rgba(223, 138, 45, 0.22);
  border-radius: 50%;
  content: "";
}

.hero-copy > p {
  max-width: 650px;
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  line-height: 1.8;
}

.hero-points {
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hero-points span {
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 7px;
  color: rgba(255, 255, 255, 0.82);
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  font-size: 12px;
  backdrop-filter: blur(8px);
}

.hero-points .el-icon {
  color: #9ee2d2;
}

.hero-visual {
  position: relative;
  z-index: 1;
  min-height: 180px;
  display: grid;
  place-items: center;
}

.hero-orbit {
  width: 174px;
  height: 174px;
  display: grid;
  place-content: center;
  justify-items: center;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 50%;
  box-shadow:
    0 0 0 18px rgba(255, 255, 255, 0.025),
    0 0 0 42px rgba(255, 255, 255, 0.018);
}

.hero-orbit span,
.hero-orbit small {
  color: rgba(255, 255, 255, 0.5);
  font-size: 8px;
  letter-spacing: 0.26em;
}

.hero-orbit strong {
  margin: 4px 0 1px;
  color: #f1ad59;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 60px;
  font-weight: 400;
  line-height: 1;
}

.hero-dot {
  position: absolute;
  width: 8px;
  height: 8px;
  background: #f1ad59;
  border-radius: 50%;
}

.hero-dot-one {
  top: 16%;
  right: 9%;
}

.hero-dot-two {
  bottom: 12%;
  left: 5%;
  width: 5px;
  height: 5px;
  background: #8ed8c9;
}

.registration-layout {
  margin-top: 22px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 292px;
  gap: 22px;
  align-items: start;
}

.form-surface {
  overflow: hidden;
  background: #fff;
  border: 1px solid rgba(213, 226, 221, 0.9);
  border-radius: 18px;
  box-shadow: 0 18px 50px rgba(17, 60, 58, 0.08);
}

.form-surface-head {
  min-height: 82px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(90deg, #fbfdfc, #f6faf8);
  border-bottom: 1px solid #e2ebe7;
}

.form-surface-head > div {
  display: flex;
  align-items: center;
  gap: 13px;
}

.form-title-mark {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  background: linear-gradient(145deg, #115b57, #0d3b3e);
  color: #fff;
  border-radius: 10px 3px 10px 3px;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 19px;
  box-shadow: 0 8px 18px rgba(13, 59, 62, 0.15);
}

.form-surface-head > div > div {
  display: grid;
  gap: 4px;
}

.form-surface-head strong {
  color: #1b2b2d;
  font-size: 17px;
  letter-spacing: 0.02em;
}

.form-surface-head > div small {
  color: #849596;
  font-size: 11px;
}

.form-head-code {
  color: #9aa9aa;
  font-size: 8px;
  letter-spacing: 0.18em;
}

.admission-form {
  padding: 6px 32px 30px;
}

.form-section {
  padding: 24px 0 4px;
}

.form-section + .form-section {
  margin-top: 8px;
  border-top: 1px dashed #dce7e3;
}

.form-section-heading {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 11px;
}

.form-section-heading > span {
  color: #df8a2d;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 24px;
  line-height: 1;
}

.form-section-heading > div {
  display: grid;
  gap: 3px;
}

.form-section-heading strong {
  color: #223638;
  font-size: 14px;
}

.form-section-heading small {
  color: #93a1a2;
  font-size: 11px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 24px;
}

.span-2 {
  grid-column: span 2;
}

.gender-group {
  width: 100%;
  height: 44px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.verification-control {
  width: 100%;
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
}

.verification-type-select,
.verification-number-input {
  width: 100%;
}

:deep(.verification-type-select .el-select__wrapper) {
  position: relative;
  z-index: 1;
  border-radius: 10px 0 0 10px;
}

:deep(.verification-number-input .el-input__wrapper) {
  margin-left: -1px;
  border-radius: 0 10px 10px 0;
}

:deep(.verification-number-input .el-input__wrapper.is-disabled) {
  background: #f1f5f3;
}

:deep(.verification-number-input.is-focus .el-input__wrapper),
:deep(.verification-type-select .el-select__wrapper.is-focused) {
  position: relative;
  z-index: 2;
}

.form-note {
  margin-top: 14px;
  padding: 14px 16px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  color: #7c5a2c;
  background: linear-gradient(90deg, #fff8eb, #fffaf3);
  border: 1px solid #f0dfc4;
  border-radius: 11px;
}

.form-note span {
  width: 4px;
  height: 34px;
  background: #df8a2d;
  border-radius: 2px;
  flex: 0 0 auto;
}

.form-note strong {
  display: block;
  margin-bottom: 3px;
  color: #775025;
  font-size: 12px;
}

.form-note p {
  margin: 0;
  color: #94724b;
  font-size: 11px;
  line-height: 1.6;
}

.form-actions {
  margin-top: 24px;
  padding-top: 24px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  border-top: 1px solid #e8eeec;
}

.reset-button,
.submit-button {
  height: 44px;
  padding: 0 24px;
}

.reset-button {
  color: #5f7273;
  background: #fff;
  border-color: #dce5e2;
}

.submit-button {
  --el-button-bg-color: #0d4a49;
  --el-button-border-color: #0d4a49;
  --el-button-hover-bg-color: #176b68;
  --el-button-hover-border-color: #176b68;
  min-width: 154px;
  box-shadow: 0 10px 22px rgba(13, 74, 73, 0.2);
}

.side-column {
  position: sticky;
  top: 94px;
  display: grid;
  gap: 16px;
}

.side-card {
  padding: 24px;
  border-radius: 16px;
}

.notice-card {
  background: #fff;
  border: 1px solid #dce7e3;
  box-shadow: 0 14px 36px rgba(19, 67, 64, 0.07);
}

.side-tag {
  display: inline-block;
  padding: 5px 9px;
  color: #176b68;
  background: #e8f3ef;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.notice-card h2 {
  margin: 13px 0 18px;
  color: #203638;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 21px;
}

.notice-card ol {
  margin: 0;
  padding: 0;
  display: grid;
  gap: 16px;
  list-style: none;
}

.notice-card li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.notice-card li > span {
  width: 21px;
  height: 21px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  color: #176b68;
  background: #eef6f3;
  border-radius: 50%;
  font-family: Georgia, serif;
  font-size: 10px;
}

.notice-card p {
  margin: 1px 0 0;
  color: #697b7c;
  font-size: 12px;
  line-height: 1.65;
}

.notice-card p b {
  color: #cf5b54;
}

.time-card {
  position: relative;
  overflow: hidden;
  color: #fff;
  background: linear-gradient(145deg, #0e3d3f, #14625d);
  box-shadow: 0 16px 36px rgba(13, 59, 62, 0.16);
}

.time-card::after {
  position: absolute;
  right: -28px;
  bottom: -45px;
  width: 120px;
  height: 120px;
  border: 22px solid rgba(223, 138, 45, 0.13);
  border-radius: 50%;
  content: "";
}

.time-card-label {
  color: rgba(255, 255, 255, 0.45);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.time-card strong {
  position: relative;
  z-index: 1;
  display: block;
  margin: 12px 0 8px;
  font-size: 16px;
}

.time-card p {
  position: relative;
  z-index: 1;
  margin: 0;
  color: rgba(255, 255, 255, 0.64);
  font-size: 11px;
  line-height: 1.7;
}

.time-card-footer {
  position: relative;
  z-index: 1;
  margin-top: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.48);
  font-size: 9px;
}

.time-card-footer i {
  width: 20px;
  height: 1px;
  background: #df8a2d;
}

.public-footer {
  min-height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 13px;
  color: #8c9a9b;
  font-size: 10px;
}

.public-footer i {
  width: 3px;
  height: 3px;
  background: #b7c2c1;
  border-radius: 50%;
}

:deep(.el-form-item__label) {
  height: auto;
  padding-bottom: 7px;
  color: #485d5f;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.35;
}

:deep(.el-form-item) {
  margin-bottom: 20px;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper) {
  min-height: 44px;
  padding: 0 14px;
  background: #fafcfb;
  border-radius: 10px;
  box-shadow: 0 0 0 1px #dbe5e1 inset;
  transition: background 160ms ease, box-shadow 160ms ease;
}

:deep(.el-input__wrapper:hover),
:deep(.el-select__wrapper:hover) {
  box-shadow: 0 0 0 1px #b9ccc6 inset;
}

:deep(.el-input__wrapper.is-focus),
:deep(.el-select__wrapper.is-focused) {
  background: #fff;
  box-shadow:
    0 0 0 1px #176b68 inset,
    0 0 0 3px rgba(23, 107, 104, 0.08);
}

:deep(.el-input__inner) {
  color: #263b3d;
  font-size: 13px;
}

:deep(.gender-group .el-radio) {
  height: 44px;
  margin: 0;
  padding: 0 15px;
  flex: 1;
  background: #fafcfb;
  border: 1px solid #dbe5e1;
  border-radius: 10px;
  transition: border-color 160ms ease, background 160ms ease;
}

:deep(.gender-group .el-radio:hover) {
  border-color: #b9ccc6;
}

:deep(.gender-group .el-radio.is-checked) {
  background: #edf6f3;
  border-color: #4d938a;
  box-shadow: 0 0 0 2px rgba(23, 107, 104, 0.06);
}

:deep(.gender-group .el-radio__label) {
  padding-left: 7px;
  color: #536768;
  font-size: 13px;
}

:deep(.gender-group .el-radio.is-checked .el-radio__label) {
  color: #176b68;
}

:deep(.el-select) {
  width: 100%;
}

.submit-success-dialog {
  border-radius: 14px;
}

@media (max-width: 1120px) {
  .public-hero {
    grid-template-columns: minmax(0, 1fr) 210px;
    padding-right: 38px;
    padding-left: 38px;
  }

  .registration-layout {
    grid-template-columns: minmax(0, 1fr) 260px;
  }
}

@media (max-width: 900px) {
  .public-hero {
    min-height: 236px;
    grid-template-columns: 1fr;
  }

  .hero-visual {
    display: none;
  }

  .registration-layout {
    grid-template-columns: 1fr;
  }

  .side-column {
    position: static;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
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

  .public-brand-copy strong {
    font-size: 16px;
  }

  .public-content {
    padding-top: 16px;
  }

  .public-hero {
    min-height: auto;
    padding: 30px 24px;
    border-radius: 18px;
  }

  .hero-copy h1 {
    margin-top: 12px;
    font-size: 38px;
  }

  .hero-copy > p {
    font-size: 13px;
    line-height: 1.7;
  }

  .hero-points {
    margin-top: 19px;
    gap: 7px;
  }

  .hero-points span {
    padding: 7px 9px;
    font-size: 10px;
  }

  .form-surface-head,
  .admission-form {
    padding-right: 18px;
    padding-left: 18px;
  }

  .form-surface-head {
    min-height: 74px;
  }

  .form-head-code {
    display: none;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .verification-control {
    grid-template-columns: 150px minmax(0, 1fr);
  }

  .span-2 {
    grid-column: auto;
  }

  .form-section-heading {
    margin-bottom: 17px;
  }

  .side-column {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }

  .public-footer {
    min-height: 56px;
    flex-wrap: wrap;
    gap: 8px;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .public-hero,
  .form-surface,
  .side-column {
    animation: lift-in 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .form-surface {
    animation-delay: 80ms;
  }

  .side-column {
    animation-delay: 140ms;
  }

  @keyframes lift-in {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
</style>

