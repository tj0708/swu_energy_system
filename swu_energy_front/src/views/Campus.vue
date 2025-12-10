<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>校区管理</span>
          <el-button type="primary" @click="handleAdd" v-if="userStore.isAdmin">
            <el-icon><Plus /></el-icon> 添加校区
          </el-button>
        </div>
      </template>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="campus_id" label="校区ID" width="100" />
        <el-table-column prop="campus_name" label="校区名称" />
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" v-if="userStore.isAdmin">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="loadData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="校区ID" v-if="isEdit">
          <el-input v-model="form.campus_id" disabled />
        </el-form-item>
        <el-form-item label="校区名称" prop="campus_name">
          <el-input v-model="form.campus_name" />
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
import { getCampusList, addCampus, updateCampus, deleteCampus } from '@/api/campus'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const userStore = useUserStore()
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const formRef = ref()

const form = reactive({
  campus_id: null,
  campus_name: ''
})

const rules = {
  campus_name: [{ required: true, message: '请输入校区名称', trigger: 'blur' }]
}

const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getCampusList({ page: page.value, pageSize: pageSize.value })
    tableData.value = (res.data.rows || res.data.records || []).sort((a, b) => a.campus_id - b.campus_id)
    total.value = res.data.total || 0
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加校区'
  form.campus_id = null
  form.campus_name = ''
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑校区'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate()
  
  try {
    if (isEdit.value) {
      await updateCampus(form)
      ElMessage.success('修改成功')
    } else {
      // 添加时不传递campus_id，让后端自动生成
      const { campus_id, ...data } = form
      await addCampus(data)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
    if (error.response?.data?.msg) {
      ElMessage.error(error.response.data.msg)
    }
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该校区吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await deleteCampus(row.campus_id)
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
