<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>告警规则</span>
          <el-button type="primary" @click="handleAdd" v-if="userStore.isAdmin">
            <el-icon><Plus /></el-icon> 添加规则
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm">
        <el-form-item label="规则名称">
          <el-input v-model="queryForm.rule_name" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item label="目标类型">
          <el-select v-model="queryForm.target_type" placeholder="请选择" clearable style="width: 120px">
            <el-option label="电表" value="meter" />
            <el-option label="建筑" value="building" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.is_enabled" placeholder="请选择" clearable style="width: 120px">
            <el-option label="启用" :value="true" />
            <el-option label="禁用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="rule_id" label="规则ID" width="80" />
        <el-table-column prop="rule_name" label="规则名称" />
        <el-table-column prop="target_type" label="目标类型" width="100">
          <template #default="{ row }">
            <el-tag>{{ row.target_type === 'meter' ? '电表' : '建筑' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="target_id" label="目标ID" width="120" />
        <el-table-column prop="rule_type" label="规则类型" width="120">
          <template #default="{ row }">
            {{ getRuleTypeName(row.rule_type) }}
          </template>
        </el-table-column>
        <el-table-column prop="threshold" label="阈值" width="100" />
        <el-table-column prop="is_enabled" label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.is_enabled"
              @change="toggleRule(row)"
              :disabled="!userStore.isAdmin"
            />
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right" v-if="userStore.isAdmin">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="queryForm.page"
        v-model:page-size="queryForm.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @size-change="loadData"
        @current-change="loadData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="规则名称" prop="rule_name">
          <el-input v-model="form.rule_name" />
        </el-form-item>
        <el-form-item label="目标类型" prop="target_type">
          <el-select v-model="form.target_type" style="width: 100%">
            <el-option label="电表" value="meter" />
            <el-option label="建筑" value="building" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标ID" prop="target_id">
          <el-input v-model="form.target_id" />
        </el-form-item>
        <el-form-item label="规则类型" prop="rule_type">
          <el-select v-model="form.rule_type" style="width: 100%">
            <el-option label="功率超限" value="power_exceed" />
            <el-option label="能耗异常" value="energy_abnormal" />
            <el-option label="电压异常" value="voltage_abnormal" />
            <el-option label="电流异常" value="current_abnormal" />
          </el-select>
        </el-form-item>
        <el-form-item label="阈值" prop="threshold">
          <el-input-number v-model="form.threshold" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="条件配置">
          <el-input
            v-model="form.condition_json"
            type="textarea"
            :rows="3"
            placeholder='例如: {"duration": 300}'
          />
        </el-form-item>
        <el-form-item label="是否启用">
          <el-switch v-model="form.is_enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getAlarmRules, addAlarmRule, toggleAlarmRule } from '@/api/alarm'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const userStore = useUserStore()
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const formRef = ref()

const queryForm = reactive({
  page: 1,
  pageSize: 10,
  rule_name: '',
  target_type: '',
  is_enabled: null
})

const form = reactive({
  rule_id: null,
  rule_name: '',
  target_type: 'meter',
  target_id: '',
  rule_type: 'power_exceed',
  threshold: 100,
  condition_json: '{}',
  is_enabled: true
})

const rules = {
  rule_name: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  target_type: [{ required: true, message: '请选择目标类型', trigger: 'change' }],
  target_id: [{ required: true, message: '请输入目标ID', trigger: 'blur' }],
  rule_type: [{ required: true, message: '请选择规则类型', trigger: 'change' }],
  threshold: [{ required: true, message: '请输入阈值', trigger: 'blur' }]
}

const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

const getRuleTypeName = (type) => {
  const nameMap = {
    power_exceed: '功率超限',
    energy_abnormal: '能耗异常',
    voltage_abnormal: '电压异常',
    current_abnormal: '电流异常'
  }
  return nameMap[type] || type
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getAlarmRules(queryForm)
    tableData.value = res.data.rows || res.data.records || []
    total.value = res.data.total || 0
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryForm.rule_name = ''
  queryForm.target_type = ''
  queryForm.is_enabled = null
  queryForm.page = 1
  loadData()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加告警规则'
  Object.assign(form, {
    rule_id: null,
    rule_name: '',
    target_type: 'meter',
    target_id: '',
    rule_type: 'power_exceed',
    threshold: 100,
    condition_json: '{}',
    is_enabled: true
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑告警规则'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate()
  try {
    await addAlarmRule(form)
    ElMessage.success(isEdit.value ? '修改成功' : '添加成功')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const toggleRule = async (row) => {
  try {
    await toggleAlarmRule(row.rule_id, { is_enabled: row.is_enabled })
    ElMessage.success('状态更新成功')
  } catch (error) {
    row.is_enabled = !row.is_enabled
    console.error(error)
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该规则吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      console.error(error)
    }
  })
}

onMounted(() => {
  loadData()
})
</script>
