<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  CircleCheck,
  CircleClose,
  Edit,
  Key,
  Plus,
  Refresh,
  Search
} from '@element-plus/icons-vue'
import {
  createEmployee,
  fetchEmployees,
  resetEmployeePassword,
  updateEmployee,
  updateEmployeeStatus
} from '../api/users'

const loading = ref(false)
const rows = ref([])
const total = ref(0)
const keyword = ref('')
const page = reactive({
  current: 1,
  size: 10
})

const createDialogVisible = ref(false)
const createSubmitting = ref(false)
const createFormRef = ref()
const createForm = reactive({
  username: '',
  displayName: '',
  password: ''
})

const editDialogVisible = ref(false)
const editSubmitting = ref(false)
const editFormRef = ref()
const editForm = reactive({
  id: null,
  displayName: ''
})

const passwordDialogVisible = ref(false)
const passwordSubmitting = ref(false)
const passwordFormRef = ref()
const passwordForm = reactive({
  id: null,
  displayName: '',
  password: ''
})

const createRules = {
  username: [
    { required: true, message: '请输入员工账号', trigger: 'blur' },
    {
      pattern: /^[A-Za-z0-9_]{4,32}$/,
      message: '账号需为4-32位字母、数字或下划线',
      trigger: 'blur'
    }
  ],
  displayName: [
    { required: true, message: '请输入员工姓名', trigger: 'blur' },
    { max: 50, message: '员工姓名不能超过50个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入初始密码', trigger: 'blur' },
    { min: 8, max: 32, message: '密码长度需为8-32位', trigger: 'blur' }
  ]
}

const editRules = {
  displayName: [
    { required: true, message: '请输入员工姓名', trigger: 'blur' },
    { max: 50, message: '员工姓名不能超过50个字符', trigger: 'blur' }
  ]
}

const passwordRules = {
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 8, max: 32, message: '密码长度需为8-32位', trigger: 'blur' }
  ]
}

async function loadData() {
  loading.value = true
  try {
    const result = await fetchEmployees({
      current: page.current,
      size: page.size,
      keyword: keyword.value.trim() || undefined
    })
    rows.value = result.records
    total.value = result.total
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    loading.value = false
  }
}

function search() {
  page.current = 1
  loadData()
}

function resetSearch() {
  keyword.value = ''
  search()
}

function changePage(value) {
  page.current = value
  loadData()
}

function changePageSize(value) {
  page.size = value
  page.current = 1
  loadData()
}

function openCreateDialog() {
  Object.assign(createForm, {
    username: '',
    displayName: '',
    password: ''
  })
  createDialogVisible.value = true
  createFormRef.value?.clearValidate()
}

async function submitCreate() {
  const valid = await createFormRef.value.validate().catch(() => false)
  if (!valid) return

  createSubmitting.value = true
  try {
    await createEmployee({
      username: createForm.username.trim(),
      displayName: createForm.displayName.trim(),
      password: createForm.password
    })
    ElMessage.success('员工账号已创建')
    createDialogVisible.value = false
    page.current = 1
    await loadData()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    createSubmitting.value = false
  }
}

function openEditDialog(row) {
  Object.assign(editForm, {
    id: row.id,
    displayName: row.displayName
  })
  editDialogVisible.value = true
  editFormRef.value?.clearValidate()
}

async function submitEdit() {
  const valid = await editFormRef.value.validate().catch(() => false)
  if (!valid) return

  editSubmitting.value = true
  try {
    await updateEmployee(editForm.id, {
      displayName: editForm.displayName.trim()
    })
    ElMessage.success('员工姓名已更新')
    editDialogVisible.value = false
    await loadData()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    editSubmitting.value = false
  }
}

function openPasswordDialog(row) {
  Object.assign(passwordForm, {
    id: row.id,
    displayName: row.displayName,
    password: ''
  })
  passwordDialogVisible.value = true
  passwordFormRef.value?.clearValidate()
}

async function submitPassword() {
  const valid = await passwordFormRef.value.validate().catch(() => false)
  if (!valid) return

  passwordSubmitting.value = true
  try {
    await resetEmployeePassword(passwordForm.id, passwordForm.password)
    ElMessage.success('员工密码已重置')
    passwordDialogVisible.value = false
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    passwordSubmitting.value = false
  }
}

async function toggleStatus(row) {
  const nextEnabled = !row.enabled
  try {
    await ElMessageBox.confirm(
      nextEnabled
        ? `确认启用员工“${row.displayName}”吗？启用后该员工可以登录查看报名数据。`
        : `确认停用员工“${row.displayName}”吗？停用后该账号将立即无法访问系统。`,
      nextEnabled ? '启用账号' : '停用账号',
      {
        confirmButtonText: nextEnabled ? '确认启用' : '确认停用',
        cancelButtonText: '取消',
        type: nextEnabled ? 'info' : 'warning'
      }
    )
  } catch {
    return
  }

  try {
    await updateEmployeeStatus(row.id, nextEnabled)
    ElMessage.success(nextEnabled ? '员工账号已启用' : '员工账号已停用')
    await loadData()
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function dateTimeText(value) {
  return value ? value.replace('T', ' ').slice(0, 16) : '-'
}

onMounted(loadData)
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <span class="section-kicker">EMPLOYEE ACCOUNTS</span>
        <h1>员工账号</h1>
        <p>员工账号统一由管理者创建，不开放自行注册，避免报名数据被无关人员查看。</p>
      </div>
      <div class="page-actions">
        <el-button :icon="Plus" type="primary" @click="openCreateDialog">
          新增员工
        </el-button>
      </div>
    </div>

    <div class="account-surface surface">
      <div class="account-toolbar">
        <div class="account-search">
          <el-input
            v-model.trim="keyword"
            clearable
            placeholder="搜索员工姓名或账号"
            @clear="search"
            @keyup.enter="search"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button :icon="Search" @click="search">查询</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
        </div>
        <span>共 {{ total }} 个员工账号</span>
      </div>

      <el-table
        v-loading="loading"
        :data="rows"
        class="account-table"
        row-key="id"
        stripe
      >
        <el-table-column label="员工姓名" prop="displayName" min-width="150" />
        <el-table-column label="登录账号" prop="username" min-width="150" />
        <el-table-column label="角色" width="100">
          <template #default>员工</template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'" effect="light" round>
              {{ row.enabled ? '正常' : '已停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="170">
          <template #default="{ row }">{{ dateTimeText(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="290" fixed="right">
          <template #default="{ row }">
            <div class="row-actions">
              <el-button :icon="Edit" link type="primary" @click="openEditDialog(row)">
                编辑
              </el-button>
              <el-button :icon="Key" link type="primary" @click="openPasswordDialog(row)">
                重置密码
              </el-button>
              <el-button
                :icon="row.enabled ? CircleClose : CircleCheck"
                :type="row.enabled ? 'danger' : 'success'"
                link
                @click="toggleStatus(row)"
              >
                {{ row.enabled ? '停用' : '启用' }}
              </el-button>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无员工账号" :image-size="80" />
        </template>
      </el-table>

      <div class="pagination-row">
        <el-pagination
          :current-page="page.current"
          :page-size="page.size"
          :page-sizes="[10, 20, 50]"
          :total="total"
          background
          layout="total, sizes, prev, pager, next"
          @current-change="changePage"
          @size-change="changePageSize"
        />
      </div>
    </div>

    <el-dialog
      v-model="createDialogVisible"
      title="新增员工账号"
      width="min(460px, calc(100vw - 32px))"
      destroy-on-close
    >
      <el-form
        ref="createFormRef"
        :model="createForm"
        :rules="createRules"
        label-position="top"
        @submit.prevent
      >
        <el-form-item label="员工姓名" prop="displayName">
          <el-input
            v-model.trim="createForm.displayName"
            maxlength="50"
            placeholder="例如：王老师"
          />
        </el-form-item>
        <el-form-item label="登录账号" prop="username">
          <el-input
            v-model.trim="createForm.username"
            maxlength="32"
            placeholder="4-32位字母、数字或下划线"
          />
        </el-form-item>
        <el-form-item label="初始密码" prop="password">
          <el-input
            v-model="createForm.password"
            maxlength="32"
            placeholder="8-32位密码"
            show-password
            type="password"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button :loading="createSubmitting" type="primary" @click="submitCreate">
          创建账号
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="editDialogVisible"
      title="编辑员工姓名"
      width="min(420px, calc(100vw - 32px))"
      destroy-on-close
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-position="top"
        @submit.prevent
      >
        <el-form-item label="员工姓名" prop="displayName">
          <el-input v-model.trim="editForm.displayName" maxlength="50" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button :loading="editSubmitting" type="primary" @click="submitEdit">
          保存
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="passwordDialogVisible"
      title="重置员工密码"
      width="min(420px, calc(100vw - 32px))"
      destroy-on-close
    >
      <p class="password-tip">
        正在为“{{ passwordForm.displayName }}”设置新密码，请将新密码安全告知该员工。
      </p>
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-position="top"
        @submit.prevent
      >
        <el-form-item label="新密码" prop="password">
          <el-input
            v-model="passwordForm.password"
            maxlength="32"
            placeholder="8-32位密码"
            show-password
            type="password"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button
          :loading="passwordSubmitting"
          type="primary"
          @click="submitPassword"
        >
          确认重置
        </el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.section-kicker {
  display: block;
  margin-bottom: 7px;
  color: #176b68;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.account-surface {
  overflow: hidden;
}

.account-toolbar {
  min-height: 72px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  border-bottom: 1px solid #dce5e2;
}

.account-toolbar > span {
  flex: 0 0 auto;
  color: #809092;
  font-size: 12px;
}

.account-search {
  width: min(520px, 100%);
  display: flex;
  gap: 10px;
}

.account-search :deep(.el-input) {
  flex: 1;
}

.account-table {
  width: 100%;
}

.row-actions {
  display: flex;
  flex-wrap: wrap;
}

.row-actions :deep(.el-button) {
  margin-left: 0;
  margin-right: 12px;
}

.password-tip {
  margin: 0 0 18px;
  color: #657678;
  font-size: 13px;
  line-height: 1.7;
}

.pagination-row {
  min-height: 68px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  border-top: 1px solid #e7ecea;
}

:deep(.el-table th.el-table__cell) {
  height: 46px;
  color: #45595b;
  background: #f7f9f8;
  font-size: 12px;
}

:deep(.el-table td.el-table__cell) {
  height: 54px;
  color: #293b3d;
  font-size: 13px;
}

:deep(.el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell) {
  background: #fbfcfc;
}

:deep(.el-form-item__label) {
  padding-bottom: 6px;
  color: #536668;
  font-size: 12px;
  font-weight: 600;
}

@media (max-width: 720px) {
  .account-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .account-search {
    flex-wrap: wrap;
  }

  .account-search :deep(.el-input) {
    flex-basis: 100%;
  }

  .pagination-row {
    overflow-x: auto;
    justify-content: flex-start;
  }
}
</style>
