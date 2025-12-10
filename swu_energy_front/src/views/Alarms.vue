<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>告警事件</span>
          <el-button
            type="primary"
            @click="handleBatchUpdate"
            :disabled="selectedIds.length === 0"
          >
            批量处理
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm">
        <el-form-item label="状态">
          <el-select v-model="queryForm.status" placeholder="请选择" clearable style="width: 150px">
            <el-option label="新告警" value="new" />
            <el-option label="已确认" value="acknowledged" />
            <el-option label="已解决" value="resolved" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
        :data="tableData"
        border
        stripe
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="event_id" label="事件ID" width="80" />
        <el-table-column label="规则名称">
          <template #default="{ row }">
            {{ row.rule?.rule_name || row.rule_name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="电表名称">
          <template #default="{ row }">
            {{ row.meter?.meter_name || row.meter_name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="建筑名称">
          <template #default="{ row }">
            {{ getBuildingName(row.meter?.building_id || row.building_id) }}
          </template>
        </el-table-column>
        <el-table-column prop="trigger_time" label="触发时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.trigger_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="trigger_value" label="触发值" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="warning"
              size="small"
              @click="updateStatus(row, 'acknowledged')"
              v-if="row.status === 'new'"
            >
              确认
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="updateStatus(row, 'resolved')"
              v-if="row.status === 'acknowledged'"
            >
              解决
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="queryForm.page"
        v-model:page-size="queryForm.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next"
        @size-change="loadData"
        @current-change="loadData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="batchDialogVisible" title="批量处理告警" width="400px">
      <el-form :model="batchForm" label-width="100px">
        <el-form-item label="处理状态">
          <el-select v-model="batchForm.status" style="width: 100%">
            <el-option label="已确认" value="acknowledged" />
            <el-option label="已解决" value="resolved" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitBatchUpdate">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getAlarmEvents, updateAlarmStatus, bulkUpdateAlarmStatus } from '@/api/alarm'
import { getBuildings } from '@/api/building'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dateRange = ref([])
const selectedIds = ref([])
const batchDialogVisible = ref(false)
const buildingMap = ref({})

const queryForm = reactive({
  page: 1,
  pageSize: 10,
  status: ''
})

const batchForm = reactive({
  status: 'acknowledged'
})

const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

const getStatusType = (status) => {
  const typeMap = {
    new: 'danger',
    acknowledged: 'warning',
    resolved: 'success',
    ignored: 'info'
  }
  return typeMap[status] || 'info'
}

const getStatusName = (status) => {
  const nameMap = {
    new: '新告警',
    acknowledged: '已确认',
    resolved: '已解决',
    ignored: '已忽略'
  }
  return nameMap[status] || status
}

const getBuildingName = (buildingId) => {
  if (!buildingId) return '-'
  const name = buildingMap.value[buildingId]
  console.log(`Getting building name for ${buildingId}:`, name)
  return name || buildingId
}

const loadBuildings = async () => {
  try {
    // 尝试不同的参数格式
    const res = await getBuildings({ page: 1, pageSize: 100 })
    const buildings = res.data.rows || res.data.records || []
    console.log('Loaded buildings:', buildings)
    
    if (buildings.length > 0) {
      buildingMap.value = buildings.reduce((map, building) => {
        map[building.building_id] = building.building_name
        return map
      }, {})
      console.log('Building map:', buildingMap.value)
    } else {
      console.warn('No buildings loaded')
    }
  } catch (error) {
    console.error('Failed to load buildings:', error)
    console.error('Error details:', error.response?.data)
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {
      page: queryForm.page,
      pageSize: queryForm.pageSize,
      status: queryForm.status || undefined
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.start_time = dayjs(dateRange.value[0]).toISOString()
      params.end_time = dayjs(dateRange.value[1]).toISOString()
    }
    
    const res = await getAlarmEvents(params)
    tableData.value = res.data.rows || res.data.records || []
    total.value = res.data.total || 0
    
    // 调试：查看第一条数据的结构
    if (tableData.value.length > 0) {
      console.log('First alarm data:', tableData.value[0])
      console.log('Meter info:', tableData.value[0].meter)
      console.log('Building info:', tableData.value[0].meter?.building)
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryForm.status = ''
  dateRange.value = []
  queryForm.page = 1
  loadData()
}

const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.event_id)
}

const updateStatus = async (row, status) => {
  try {
    const eventId = Number(row.event_id)
    console.log('Updating alarm status:', { event_ids: [eventId], status, originalId: row.event_id })
    // 使用批量更新API
    await bulkUpdateAlarmStatus({
      event_ids: [eventId],
      status
    })
    ElMessage.success('状态更新成功')
    loadData()
  } catch (error) {
    console.error('Update status error:', error)
    console.error('Error response:', error.response?.data)
    // 显示详细的验证错误
    if (error.response?.data?.data) {
      console.error('Validation errors:', error.response.data.data)
    }
    const errorMsg = error.response?.data?.msg || '状态更新失败'
    ElMessage.error(errorMsg)
  }
}

const handleBatchUpdate = () => {
  batchDialogVisible.value = true
}

const submitBatchUpdate = async () => {
  try {
    await bulkUpdateAlarmStatus({
      event_ids: selectedIds.value,
      status: batchForm.status
    })
    ElMessage.success('批量处理成功')
    batchDialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadBuildings()
  loadData()
})
</script>
