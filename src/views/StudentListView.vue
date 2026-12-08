<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Download,
  Refresh,
  Search,
  Upload,
  Document
} from '@element-plus/icons-vue'
import { useAuthStore } from '../stores/auth'
import {
  downloadTemplate,
  exportStudents,
  fetchStudents,
  importStudents
} from '../api/students'

const auth = useAuthStore()
const loading = ref(false)
const importLoading = ref(false)
const exportLoading = ref(false)
const templateLoading = ref(false)
const fileInput = ref()
const rows = ref([])
const total = ref(0)
const page = reactive({
  current: 1,
  size: 10
})

const createFilters = () => ({
  name: '',
  sourceLocation: '',
  school: '',
  candidateType: '',
  major: '',
  remark: '',
  submittedAtRange: []
})

const filters = reactive(createFilters())
const defaultTimeRange = [
  new Date(2000, 0, 1, 0, 0, 0),
  new Date(2000, 0, 1, 23, 59, 59)
]

function queryParams() {
  const { submittedAtRange, ...rest } = filters
  return {
    ...rest,
    submittedAtStart: submittedAtRange?.[0] || '',
    submittedAtEnd: submittedAtRange?.[1] || ''
  }
}

async function loadData() {
  loading.value = true
  try {
    const result = await fetchStudents({
      ...queryParams(),
      current: page.current,
      size: page.size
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

function resetFilters() {
  Object.assign(filters, createFilters())
  page.current = 1
  loadData()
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

function triggerImport() {
  fileInput.value?.click()
}

async function handleImport(event) {
  const file = event.target.files?.[0]
  if (!file) return
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('Excel 文件不能超过 10MB')
    event.target.value = ''
    return
  }
  if (!/\.(xlsx|xls)$/i.test(file.name)) {
    ElMessage.error('仅支持 .xlsx 或 .xls 文件')
    event.target.value = ''
    return
  }

  importLoading.value = true
  try {
    const result = await importStudents(file)
    ElMessage.success(`成功导入 ${result.imported} 条报名信息`)
    page.current = 1
    await loadData()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    importLoading.value = false
    event.target.value = ''
  }
}

async function handleExport() {
  exportLoading.value = true
  try {
    const response = await exportStudents(queryParams())
    saveBlob(response, '招生报名数据.xlsx')
    ElMessage.success('导出完成')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    exportLoading.value = false
  }
}

async function handleTemplate() {
  templateLoading.value = true
  try {
    const response = await downloadTemplate()
    saveBlob(response, '招生报名导入模板.xlsx')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    templateLoading.value = false
  }
}

function saveBlob(response, fallbackName) {
  const header = response.headers['content-disposition'] || ''
  const encodedHeader = response.headers['x-export-filename']
  let filename = fallbackName
  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i)
  if (utf8Match?.[1]) {
    filename = decodeURIComponent(utf8Match[1])
  } else if (encodedHeader) {
    filename = decodeURIComponent(encodedHeader)
  }

  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function genderText(value) {
  return value === 1 ? '男' : value === 2 ? '女' : '-'
}

function dateText(value) {
  return value ? value.replace('T', ' ').slice(0, 19) : '-'
}

onMounted(loadData)
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <span class="section-kicker">ADMISSION RECORDS</span>
        <h1>报名列表</h1>
        <p>按报名信息进行组合查询，导出结果与当前筛选条件一致。</p>
      </div>
      <div v-if="auth.isAdmin" class="page-actions">
        <el-button
          :icon="Document"
          :loading="templateLoading"
          @click="handleTemplate"
        >
          下载模板
        </el-button>
        <el-button
          :icon="Upload"
          :loading="importLoading"
          @click="triggerImport"
        >
          导入 Excel
        </el-button>
        <el-button
          :icon="Download"
          :loading="exportLoading"
          type="primary"
          @click="handleExport"
        >
          导出 Excel
        </el-button>
        <input
          ref="fileInput"
          accept=".xlsx,.xls"
          class="hidden-file-input"
          type="file"
          @change="handleImport"
        />
      </div>
    </div>

    <div class="filter-surface surface">
      <div class="filter-heading">
        <div>
          <el-icon><Search /></el-icon>
          <strong>查询条件</strong>
        </div>
        <button type="button" @click="resetFilters">
          <el-icon><Refresh /></el-icon>
          重置
        </button>
      </div>

      <el-form :model="filters" label-position="top" @submit.prevent>
        <div class="filter-grid">
          <el-form-item label="姓名">
            <el-input
              v-model.trim="filters.name"
              clearable
              placeholder="模糊搜索"
              @keyup.enter="search"
            />
          </el-form-item>
          <el-form-item label="生源所在地">
            <el-input
              v-model.trim="filters.sourceLocation"
              clearable
              placeholder="模糊搜索"
              @keyup.enter="search"
            />
          </el-form-item>
          <el-form-item label="报考学校">
            <el-input
              v-model.trim="filters.school"
              clearable
              placeholder="模糊搜索"
              @keyup.enter="search"
            />
          </el-form-item>
          <el-form-item label="考生类型">
            <el-input
              v-model.trim="filters.candidateType"
              clearable
              placeholder="如：高考"
              @keyup.enter="search"
            />
          </el-form-item>
          <el-form-item label="报考专业">
            <el-input
              v-model.trim="filters.major"
              clearable
              placeholder="模糊搜索"
              @keyup.enter="search"
            />
          </el-form-item>
          <el-form-item label="推荐老师">
            <el-input
              v-model.trim="filters.remark"
              clearable
              placeholder="模糊搜索"
              @keyup.enter="search"
            />
          </el-form-item>
          <el-form-item class="time-range-item" label="报名时间">
            <el-date-picker
              v-model="filters.submittedAtRange"
              :default-time="defaultTimeRange"
              clearable
              end-placeholder="结束时间"
              format="YYYY-MM-DD HH:mm:ss"
              range-separator="至"
              start-placeholder="开始时间"
              style="width: 100%"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
          <div class="filter-submit">
            <el-button :icon="Search" native-type="submit" type="primary" @click="search">
              查询
            </el-button>
          </div>
        </div>
      </el-form>
    </div>

    <div class="table-surface surface">
      <div class="table-heading">
        <div>
          <strong>报名数据</strong>
          <span>共 {{ total }} 条</span>
        </div>
        <button type="button" class="refresh-button" title="刷新列表" @click="loadData">
          <el-icon><Refresh /></el-icon>
        </button>
      </div>

      <el-table
        v-loading="loading"
        :data="rows"
        class="records-table"
        height="520"
        row-key="id"
        scrollbar-always-on
        stripe
      >
        <el-table-column label="编号" width="76" fixed>
          <template #default="{ $index }">
            {{ (page.current - 1) * page.size + $index + 1 }}
          </template>
        </el-table-column>
        <el-table-column label="姓名" prop="name" min-width="100" show-overflow-tooltip />
        <el-table-column label="性别" width="72">
          <template #default="{ row }">{{ genderText(row.gender) }}</template>
        </el-table-column>
        <el-table-column label="报名时间" prop="submittedAt" width="172">
          <template #default="{ row }">{{ dateText(row.submittedAt) }}</template>
        </el-table-column>
        <el-table-column
          label="生源所在地及学校名称"
          prop="sourceLocation"
          min-width="240"
          show-overflow-tooltip
        />
        <el-table-column label="考生类型" prop="candidateType" width="100" />
        <el-table-column label="考生号" prop="candidateNumber" width="150" show-overflow-tooltip />
        <el-table-column label="身份证号" prop="idCard" width="180" show-overflow-tooltip />
        <el-table-column label="联系方式" prop="tel" width="140" show-overflow-tooltip />
        <el-table-column label="报考学校" prop="school" min-width="160" show-overflow-tooltip />
        <el-table-column label="报考专业" prop="major" min-width="150" show-overflow-tooltip />
        <el-table-column label="推荐老师" prop="remark" min-width="120" show-overflow-tooltip />
        <template #empty>
          <el-empty description="没有找到报名数据" :image-size="80" />
        </template>
      </el-table>

      <div class="pagination-row">
        <el-pagination
          :current-page="page.current"
          :page-size="page.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          background
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="changePage"
          @size-change="changePageSize"
        />
      </div>
    </div>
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

.filter-surface {
  margin-bottom: 18px;
  padding: 20px 22px 6px;
}

.filter-heading,
.table-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.filter-heading {
  margin-bottom: 16px;
}

.filter-heading > div,
.table-heading > div {
  display: flex;
  align-items: center;
  gap: 9px;
}

.filter-heading .el-icon {
  color: #176b68;
}

.filter-heading strong,
.table-heading strong {
  color: #253739;
  font-size: 14px;
}

.filter-heading button,
.refresh-button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #6a7b7d;
  background: transparent;
  border: 0;
  cursor: pointer;
  font-size: 12px;
}

.filter-heading button:hover,
.refresh-button:hover {
  color: #176b68;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(120px, 1fr)) minmax(320px, 1.7fr) auto;
  gap: 0 14px;
}

.filter-submit {
  padding-top: 25px;
}

.filter-submit :deep(.el-button) {
  width: 86px;
}

.table-surface {
  overflow: hidden;
}

.table-heading {
  min-height: 64px;
  padding: 0 20px;
  border-bottom: 1px solid #dce5e2;
}

.table-heading span {
  color: #809092;
  font-size: 12px;
}

.refresh-button {
  width: 32px;
  height: 32px;
  justify-content: center;
  background: #f1f5f3;
  border-radius: 6px;
}

.records-table {
  width: 100%;
}

:deep(.el-table th.el-table__cell) {
  height: 46px;
  color: #45595b;
  background: #f7f9f8;
  font-size: 12px;
}

:deep(.el-table td.el-table__cell) {
  height: 50px;
  color: #293b3d;
  font-size: 12px;
}

:deep(.el-table .cell) {
  line-height: 1.5;
}

:deep(.el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell) {
  background: #fbfcfc;
}

:deep(.el-form-item__label) {
  padding-bottom: 5px;
  color: #536668;
  font-size: 11px;
  font-weight: 600;
}

.pagination-row {
  min-height: 68px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  border-top: 1px solid #e7ecea;
}

@media (max-width: 1100px) {
  .filter-grid {
    grid-template-columns: repeat(4, minmax(130px, 1fr));
  }

  .time-range-item {
    grid-column: span 2;
  }
}

@media (max-width: 720px) {
  .filter-surface {
    padding-right: 16px;
    padding-left: 16px;
  }

  .filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 10px;
  }

  .time-range-item {
    grid-column: span 2;
  }

  .filter-submit {
    padding-top: 22px;
  }

  .filter-submit :deep(.el-button) {
    width: 100%;
  }

  .pagination-row {
    overflow-x: auto;
    justify-content: flex-start;
  }
}

@media (max-width: 480px) {
  .filter-grid {
    grid-template-columns: 1fr;
  }

  .time-range-item {
    grid-column: auto;
  }

  .filter-submit {
    padding: 2px 0 16px;
  }
}
</style>

