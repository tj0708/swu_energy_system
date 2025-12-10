<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>电表管理</span>
          <el-button type="primary" @click="handleAdd" v-if="userStore.isAdmin">
            <el-icon><Plus /></el-icon> 添加电表
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm">
        <el-form-item label="电表名称">
          <el-input v-model="queryForm.meter_name" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.is_active" placeholder="请选择" clearable style="width: 120px">
            <el-option label="激活" :value="true" />
            <el-option label="停用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="meter_id" label="电表ID" width="120" />
        <el-table-column prop="meter_name" label="电表名称" />
        <el-table-column prop="building_name" label="所属建筑" />
        <el-table-column prop="installation_location" label="安装位置" />
        <el-table-column prop="is_active" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.is_active ? 'success' : 'danger'">
              {{ row.is_active ? '激活' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="info" size="small" @click="viewHierarchy(row)">层级</el-button>
            <el-button type="primary" size="small" @click="handleEdit(row)" v-if="userStore.isAdmin">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)" v-if="userStore.isAdmin">删除</el-button>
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
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="电表ID" prop="meter_id">
          <el-input v-model="form.meter_id" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="电表名称" prop="meter_name">
          <el-input v-model="form.meter_name" />
        </el-form-item>
        <el-form-item label="所属建筑" prop="building_id">
          <el-select v-model="form.building_id" style="width: 100%">
            <el-option
              v-for="building in buildingList"
              :key="building.building_id"
              :label="building.building_name"
              :value="building.building_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="父级电表">
          <el-select v-model="form.parent_meter_id" clearable style="width: 100%">
            <el-option
              v-for="meter in meterList"
              :key="meter.meter_id"
              :label="meter.meter_name"
              :value="meter.meter_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="安装位置">
          <el-input v-model="form.installation_location" />
        </el-form-item>
        <el-form-item label="电压变比">
          <el-input-number v-model="form.voltage_ratio" :min="1" />
        </el-form-item>
        <el-form-item label="电流变比">
          <el-input-number v-model="form.current_ratio" :min="1" />
        </el-form-item>
        <el-form-item label="是否激活">
          <el-switch v-model="form.is_active" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remarks" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="hierarchyVisible" title="电表层级结构" width="800px">
      <el-descriptions title="当前电表" :column="2" border>
        <el-descriptions-item label="电表ID">{{ currentMeter?.meter_id }}</el-descriptions-item>
        <el-descriptions-item label="电表名称">{{ currentMeter?.meter_name }}</el-descriptions-item>
        <el-descriptions-item label="所属建筑">{{ currentMeter?.building_name }}</el-descriptions-item>
        <el-descriptions-item label="安装位置">{{ currentMeter?.installation_location }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider>上级电表</el-divider>
      <el-table :data="ancestors" border stripe v-if="ancestors.length">
        <el-table-column prop="meter_id" label="电表ID" />
        <el-table-column prop="meter_name" label="电表名称" />
        <el-table-column prop="installation_location" label="安装位置" />
      </el-table>
      <el-empty v-else description="无上级电表" />
      
      <el-divider>下级电表</el-divider>
      <el-table :data="descendants" border stripe v-if="descendants.length">
        <el-table-column prop="meter_id" label="电表ID" />
        <el-table-column prop="meter_name" label="电表名称" />
        <el-table-column prop="installation_location" label="安装位置" />
      </el-table>
      <el-empty v-else description="无下级电表" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getMeters, getMeterHierarchy, addMeter, updateMeter, deleteMeter } from '@/api/meter'
import { getBuildings } from '@/api/building'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const hierarchyVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const formRef = ref()
const buildingList = ref([])
const meterList = ref([])
const currentMeter = ref(null)
const ancestors = ref([])
const descendants = ref([])

const queryForm = reactive({
  page: 1,
  pageSize: 10,
  meter_name: '',
  is_active: null
})

const form = reactive({
  meter_id: '',
  meter_name: '',
  building_id: '',
  parent_meter_id: null,
  installation_location: '',
  voltage_ratio: 100,
  current_ratio: 50,
  is_active: true,
  remarks: ''
})

const rules = {
  meter_id: [{ required: true, message: '请输入电表ID', trigger: 'blur' }],
  meter_name: [{ required: true, message: '请输入电表名称', trigger: 'blur' }],
  building_id: [{ required: true, message: '请选择所属建筑', trigger: 'change' }]
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getMeters(queryForm)
    tableData.value = res.data.rows || res.data.records || []
    total.value = res.data.total || 0
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const loadBuildingList = async () => {
  try {
    const res = await getBuildings({ page: 1, pageSize: 100 })
    buildingList.value = res.data.rows || res.data.records || []
  } catch (error) {
    console.error(error)
  }
}

const loadMeterList = async () => {
  try {
    const res = await getMeters({ page: 1, pageSize: 100 })
    meterList.value = res.data.rows || res.data.records || []
  } catch (error) {
    console.error(error)
  }
}

const resetQuery = () => {
  queryForm.meter_name = ''
  queryForm.is_active = null
  queryForm.page = 1
  loadData()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加电表'
  Object.assign(form, {
    meter_id: '',
    meter_name: '',
    building_id: '',
    parent_meter_id: null,
    installation_location: '',
    voltage_ratio: 100,
    current_ratio: 50,
    is_active: true,
    remarks: ''
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑电表'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate()
  try {
    if (isEdit.value) {
      await updateMeter(form)
      ElMessage.success('修改成功')
    } else {
      await addMeter(form)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该电表吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await deleteMeter(row.meter_id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      console.error(error)
    }
  })
}

const viewHierarchy = async (row) => {
  try {
    const res = await getMeterHierarchy(row.meter_id)
    currentMeter.value = res.data.meter
    ancestors.value = res.data.ancestors || []
    descendants.value = res.data.descendants || []
    hierarchyVisible.value = true
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadData()
  loadBuildingList()
  loadMeterList()
})
</script>
