<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>能耗数据</span>
          <div>
            <el-button type="success" @click="showImportDialog" v-if="userStore.isAdmin">
              <el-icon><Upload /></el-icon> 批量导入
            </el-button>
            <el-button type="primary" @click="handleAdd" v-if="userStore.isAdmin">
              <el-icon><Plus /></el-icon> 添加数据
            </el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm">
        <el-form-item label="电表">
          <el-select v-model="queryForm.meter_id" placeholder="请选择" clearable style="width: 200px">
            <el-option
              v-for="meter in meterList"
              :key="meter.meter_id"
              :label="meter.meter_name"
              :value="meter.meter_id"
            />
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
          <el-button type="success" @click="loadStatistics">统计分析</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column label="电表名称" width="200">
          <template #default="{ row }">
            {{ getMeterName(row.meter_id) }}
          </template>
        </el-table-column>
        <el-table-column prop="reading_time" label="读取时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.reading_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="total_kwh" label="总电量(kWh)" width="120" />
        <el-table-column prop="kwh_forward" label="正向电量(kWh)" width="130" />
        <el-table-column prop="ap_power" label="有功功率(kW)" width="130" />
        <el-table-column prop="voltage" label="电压(V)" width="100" />
        <el-table-column prop="current" label="电流(A)" width="100" />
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="电表" prop="meter_id">
          <el-select v-model="form.meter_id" style="width: 100%">
            <el-option
              v-for="meter in meterList"
              :key="meter.meter_id"
              :label="meter.meter_name"
              :value="meter.meter_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="读取时间" prop="reading_time">
          <el-date-picker
            v-model="form.reading_time"
            type="datetime"
            placeholder="选择日期时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="总电量(kWh)" prop="total_kwh">
          <el-input-number v-model="form.total_kwh" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="正向电量(kWh)">
          <el-input-number v-model="form.kwh_forward" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="有功功率(kW)">
          <el-input-number v-model="form.ap_power" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="电压(V)">
          <el-input-number v-model="form.voltage" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="电流(A)">
          <el-input-number v-model="form.current" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="importVisible" title="批量导入能耗数据" width="700px">
      <el-alert
        title="导入说明"
        type="info"
        :closable="false"
        style="margin-bottom: 20px"
      >
        <p>请按照以下JSON格式准备数据：</p>
        <pre style="margin-top: 10px; background: #f5f7fa; padding: 10px; border-radius: 4px;">
{
  "data": [
    {
      "meter_id": "M001",
      "reading_time": "2025-12-09T00:00:00Z",
      "total_kwh": 1500.50,
      "ap_power": 62.5
    }
  ]
}</pre>
      </el-alert>
      <el-input
        v-model="importData"
        type="textarea"
        :rows="10"
        placeholder="请粘贴JSON数据"
      />
      <template #footer>
        <el-button @click="importVisible = false">取消</el-button>
        <el-button type="primary" @click="handleImport">导入</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="statisticsVisible" title="能耗统计分析（按天）" width="900px">
      <el-form :inline="true" :model="statsForm">
        <el-form-item>
          <el-button type="primary" @click="loadStatisticsData">刷新数据</el-button>
        </el-form-item>
      </el-form>
      
      <div ref="statsChart" class="chart-container"></div>
      
      <el-table :data="statisticsData" border stripe style="margin-top: 20px">
        <el-table-column prop="period" label="时间段" />
        <el-table-column prop="total_kwh" label="总电量(kWh)" />
        <el-table-column prop="avg_power" label="平均功率(kW)" />
        <el-table-column prop="max_power" label="最大功率(kW)" />
        <el-table-column prop="min_power" label="最小功率(kW)" />
        <el-table-column prop="data_count" label="数据条数" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getEnergyConsumption, getEnergyStatistics, addEnergyData, bulkImportEnergy } from '@/api/energy'
import { getMeters } from '@/api/meter'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import * as echarts from 'echarts'

const userStore = useUserStore()
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const importVisible = ref(false)
const statisticsVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref()
const meterList = ref([])
const dateRange = ref([])
const importData = ref('')
const statisticsData = ref([])
const statsChart = ref()
let statsChartInstance = null

const queryForm = reactive({
  page: 1,
  pageSize: 10,
  meter_id: ''
})

const form = reactive({
  meter_id: '',
  reading_time: null,
  total_kwh: 0,
  kwh_forward: 0,
  ap_power: 0,
  voltage: 0,
  current: 0
})

const statsForm = reactive({
  group_by: 'day'
})

const rules = {
  meter_id: [{ required: true, message: '请选择电表', trigger: 'change' }],
  reading_time: [{ required: true, message: '请选择读取时间', trigger: 'change' }],
  total_kwh: [{ required: true, message: '请输入总电量', trigger: 'blur' }]
}

const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

const getMeterName = (meterId) => {
  const meter = meterList.value.find(m => m.meter_id === meterId)
  return meter?.meter_name || meterId
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {
      page: queryForm.page,
      pageSize: queryForm.pageSize,
      meter_id: queryForm.meter_id || undefined
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.start_time = dayjs(dateRange.value[0]).toISOString()
      params.end_time = dayjs(dateRange.value[1]).toISOString()
    }
    
    const res = await getEnergyConsumption(params)
    console.log('Energy consumption data:', res.data)
    tableData.value = res.data.rows || res.data.records || []
    total.value = res.data.total || 0
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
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
  queryForm.meter_id = ''
  dateRange.value = []
  queryForm.page = 1
  loadData()
}

const handleAdd = () => {
  dialogTitle.value = '添加能耗数据'
  Object.assign(form, {
    meter_id: '',
    reading_time: null,
    total_kwh: 0,
    kwh_forward: 0,
    ap_power: 0,
    voltage: 0,
    current: 0
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate()
  try {
    const data = {
      ...form,
      reading_time: dayjs(form.reading_time).toISOString()
    }
    await addEnergyData(data)
    ElMessage.success('添加成功')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const showImportDialog = () => {
  importData.value = ''
  importVisible.value = true
}

const handleImport = async () => {
  try {
    const data = JSON.parse(importData.value)
    await bulkImportEnergy(data)
    ElMessage.success('导入成功')
    importVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('导入失败，请检查数据格式')
    console.error(error)
  }
}

const loadStatistics = () => {
  statisticsVisible.value = true
  loadStatisticsData()
}

const loadStatisticsData = async () => {
  try {
    const params = {
      group_by: statsForm.group_by
    }
    if (queryForm.meter_id) params.meter_id = queryForm.meter_id
    if (queryForm.start_time) params.start_time = queryForm.start_time
    if (queryForm.end_time) params.end_time = queryForm.end_time
    
    const res = await getEnergyStatistics(params)
    statisticsData.value = res.data
    
    if (!statsChartInstance) {
      statsChartInstance = echarts.init(statsChart.value)
    }
    
    const option = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['总电量', '平均功率'] },
      xAxis: {
        type: 'category',
        data: res.data.map(item => item.period)
      },
      yAxis: [
        { type: 'value', name: '电量(kWh)' },
        { type: 'value', name: '功率(kW)' }
      ],
      series: [
        {
          name: '总电量',
          type: 'bar',
          data: res.data.map(item => item.total_kwh)
        },
        {
          name: '平均功率',
          type: 'line',
          yAxisIndex: 1,
          data: res.data.map(item => item.avg_power)
        }
      ]
    }
    
    statsChartInstance.setOption(option)
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadData()
  loadMeterList()
})
</script>
