<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>建筑管理</span>
          <el-button type="primary" @click="handleAdd" v-if="userStore.isAdmin">
            <el-icon><Plus /></el-icon> 添加建筑
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm">
        <el-form-item label="建筑名称">
          <el-input v-model="queryForm.building_name" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item label="建筑类型">
          <el-select v-model="queryForm.building_type" placeholder="请选择" clearable style="width: 150px">
            <el-option label="教学楼" value="教学楼" />
            <el-option label="学生宿舍" value="学生宿舍" />
            <el-option label="行政楼" value="行政楼" />
            <el-option label="实验室" value="实验室" />
            <el-option label="图书馆" value="图书馆" />
            <el-option label="食堂" value="食堂" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="building_id" label="建筑ID" width="120" />
        <el-table-column prop="building_name" label="建筑名称" />
        <el-table-column prop="building_type" label="建筑类型">
          <template #default="{ row }">
            <el-tag v-if="row.building_type">{{ getBuildingTypeName(row.building_type) }}</el-tag>
            <span v-else style="color: #999;">未设置</span>
          </template>
        </el-table-column>
        <el-table-column label="所属校区">
          <template #default="{ row }">
            {{ row.campus?.campus_name || row.campus_name || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="floor_count" label="楼层数" width="100" />
        <el-table-column prop="total_area" label="总面积(㎡)" width="120" />
        <el-table-column label="操作" width="180" fixed="right" v-if="userStore.isAdmin">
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
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadData"
        @current-change="loadData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="建筑ID" prop="building_id">
          <el-input v-model="form.building_id" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="建筑名称" prop="building_name">
          <el-input v-model="form.building_name" />
        </el-form-item>
        <el-form-item label="建筑类型" prop="building_type">
          <el-select v-model="form.building_type" style="width: 100%">
            <el-option label="教学楼" value="教学楼" />
            <el-option label="学生宿舍" value="学生宿舍" />
            <el-option label="行政楼" value="行政楼" />
            <el-option label="实验室" value="实验室" />
            <el-option label="图书馆" value="图书馆" />
            <el-option label="食堂" value="食堂" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属校区" prop="campus_id">
          <el-select v-model="form.campus_id" style="width: 100%">
            <el-option
              v-for="campus in campusList"
              :key="campus.campus_id"
              :label="campus.campus_name"
              :value="campus.campus_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="楼层数" prop="floor_count">
          <el-input-number v-model="form.floor_count" :min="1" />
        </el-form-item>
        <el-form-item label="总面积" prop="total_area">
          <el-input-number v-model="form.total_area" :min="0" :precision="2" />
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
import { getBuildings, addBuilding, updateBuilding, deleteBuilding } from '@/api/building'
import { getCampusList } from '@/api/campus'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const formRef = ref()
const campusList = ref([])

const queryForm = reactive({
  page: 1,
  pageSize: 10,
  building_name: '',
  building_type: ''
})

const form = reactive({
  building_id: '',
  building_name: '',
  building_type: '',
  campus_id: null,
  floor_count: 1,
  total_area: 0
})

const rules = {
  building_id: [{ required: true, message: '请输入建筑ID', trigger: 'blur' }],
  building_name: [{ required: true, message: '请输入建筑名称', trigger: 'blur' }],
  building_type: [{ required: true, message: '请选择建筑类型', trigger: 'change' }],
  campus_id: [{ required: true, message: '请选择所属校区', trigger: 'change' }]
}

const getBuildingTypeName = (type) => {
  if (!type) return '未知'
  // 直接返回中文值
  return type
}

const loadData = async () => {
  loading.value = true
  try {
    // 构建查询参数，过滤掉空值
    const params = {
      page: queryForm.page,
      pageSize: queryForm.pageSize
    }
    if (queryForm.building_name) {
      params.building_name = queryForm.building_name
    }
    if (queryForm.building_type) {
      params.building_type = queryForm.building_type
    }
    
    console.log('Building query params:', params)
    const res = await getBuildings(params)
    console.log('Building response:', res.data)
    console.log('First building data:', res.data.rows?.[0])
    tableData.value = res.data.rows || res.data.records || []
    total.value = res.data.total || 0
    
    // 调试：打印第一条数据的building_type
    if (tableData.value.length > 0) {
      console.log('First row building_type:', tableData.value[0].building_type)
      console.log('Type name:', getBuildingTypeName(tableData.value[0].building_type))
    }
  } catch (error) {
    console.error('Building query error:', error)
  } finally {
    loading.value = false
  }
}

const loadCampusList = async () => {
  try {
    const res = await getCampusList({ page: 1, pageSize: 100 })
    campusList.value = res.data.rows || res.data.records || []
  } catch (error) {
    console.error(error)
  }
}

const resetQuery = () => {
  queryForm.building_name = ''
  queryForm.building_type = ''
  queryForm.page = 1
  loadData()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加建筑'
  Object.assign(form, {
    building_id: '',
    building_name: '',
    building_type: '',
    campus_id: null,
    floor_count: 1,
    total_area: 0
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑建筑'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate()
  try {
    if (isEdit.value) {
      await updateBuilding(form)
      ElMessage.success('修改成功')
    } else {
      await addBuilding(form)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该建筑吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteBuilding(row.building_id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      console.error(error)
    }
  })
}

onMounted(() => {
  loadData()
  loadCampusList()
})
</script>
