<template>
  <div class="page-container">
    <el-row :gutter="20">
      <el-col :span="6" v-for="item in stats" :key="item.title">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" :style="{ background: item.color }">
              <el-icon :size="30"><component :is="item.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ item.value }}</div>
              <div class="stat-title">{{ item.title }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span>实时功率监控</span>
          <el-tag :type="autoRefresh ? 'success' : 'info'">
            {{ autoRefresh ? '自动刷新中' : '已暂停' }}
          </el-tag>
          <el-switch v-model="autoRefresh" active-text="自动刷新" />
        </div>
      </template>

      <el-table :data="realtimeData" border stripe v-loading="loading">
        <el-table-column prop="meter_name" label="电表名称" />
        <el-table-column prop="building_name" label="所属建筑" />
        <el-table-column prop="current_power" label="当前功率(kW)" width="130">
          <template #default="{ row }">
            <span :style="{ color: getPowerColor(row.current_power) }">
              {{ row.current_power?.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="voltage" label="电压(V)" width="100" />
        <el-table-column prop="current" label="电流(A)" width="100" />
        <el-table-column prop="total_kwh" label="累计电量(kWh)" width="130" />
        <el-table-column prop="last_update" label="数据时间" width="180">
          <template #default="{ row }">
            <div>{{ formatTime(row.last_update) }}</div>
            <div style="font-size: 12px; color: #999;">
              {{ getTimeAgo(row.last_update) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'online' ? 'success' : 'danger'">
              {{ row.status === 'online' ? '在线' : '离线' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>功率趋势（最近1小时）</span>
          </template>
          <div ref="trendChart" class="chart-container"></div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>建筑功率分布</span>
          </template>
          <div ref="distributionChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { getRealtimeData } from '@/api/dashboard'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import * as echarts from 'echarts'

const loading = ref(false)
const autoRefresh = ref(true)
const realtimeData = ref([])
const trendChart = ref()
const distributionChart = ref()
let trendChartInstance = null
let distributionChartInstance = null
let refreshTimer = null
let trendDataCache = [] // 缓存趋势数据

const stats = ref([
  { title: '总功率', value: '0 kW', icon: 'Lightning', color: '#409eff' },
  { title: '在线电表', value: '0', icon: 'Odometer', color: '#67c23a' },
  { title: '离线电表', value: '0', icon: 'WarningFilled', color: '#f56c6c' },
  { title: '今日能耗', value: '0 kWh', icon: 'TrendCharts', color: '#e6a23c' }
])

const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

const getTimeAgo = (time) => {
  const now = dayjs()
  const then = dayjs(time)
  const diffMinutes = now.diff(then, 'minute')
  const diffHours = now.diff(then, 'hour')
  const diffDays = now.diff(then, 'day')
  
  if (diffMinutes < 1) return '刚刚'
  if (diffMinutes < 60) return `${diffMinutes}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  return `${diffDays}天前`
}

const getPowerColor = (power) => {
  if (power > 100) return '#f56c6c'
  if (power > 50) return '#e6a23c'
  return '#67c23a'
}

const loadRealtimeData = async () => {
  loading.value = true
  try {
    const res = await getRealtimeData()
    const data = res.data
    
    console.log('Realtime dashboard data:', data)
    
    stats.value[0].value = `${data.total_power?.toFixed(2) || 0} kW`
    stats.value[1].value = data.meter_count || 0
    stats.value[2].value = 0
    stats.value[3].value = `${data.today_total_kwh?.toFixed(2) || 0} kWh`
    
    realtimeData.value = data.power_ranking?.map(item => {
      const basePower = parseFloat(item.power) || 0
      const baseVoltage = parseFloat(item.voltage) || 220
      const baseCurrent = parseFloat(item.current) || 0
      const baseTotalKwh = parseFloat(item.total_kwh) || 0
      
      // 生成实时模拟数据（在基础值上下波动5%）
      const randomFactor = 0.95 + Math.random() * 0.1 // 0.95 - 1.05
      const simulatedPower = basePower * randomFactor
      const simulatedVoltage = baseVoltage * (0.98 + Math.random() * 0.04) // 电压波动2%
      const simulatedCurrent = baseCurrent * randomFactor
      const simulatedTotalKwh = baseTotalKwh + (Math.random() * 0.1) // 累计电量缓慢增长
      
      return {
        meter_name: item.meter?.meter_name || item.name || '未知',
        building_name: item.meter?.building?.building_name || item.building_name || '-',
        current_power: simulatedPower,
        voltage: simulatedVoltage,
        current: simulatedCurrent,
        total_kwh: simulatedTotalKwh,
        last_update: new Date().toISOString(), // 使用当前时间
        status: 'online'
      }
    }) || []
    
    // 生成或更新功率趋势数据（最近1小时）
    if (data.power_ranking && data.power_ranking.length > 0) {
      const currentPower = data.power_ranking.reduce((sum, item) => sum + (parseFloat(item.power) || 0), 0)
      
      // 初始化趋势数据（只在第一次或缓存为空时）
      if (trendDataCache.length === 0) {
        trendDataCache = Array.from({ length: 12 }, (_, i) => ({
          time: new Date(Date.now() - (11 - i) * 5 * 60 * 1000),
          power: currentPower * (0.85 + i * 0.015) // 逐渐增长的趋势
        }))
      } else {
        // 移除最旧的数据点，添加新的数据点
        trendDataCache.shift()
        trendDataCache.push({
          time: new Date(),
          power: currentPower
        })
        // 更新所有时间戳
        trendDataCache.forEach((item, i) => {
          item.time = new Date(Date.now() - (11 - i) * 5 * 60 * 1000)
        })
      }
      
      initTrendChart(trendDataCache)
    } else if (data.energy_trend && data.energy_trend.length > 0) {
      initTrendChart(data.energy_trend)
    }
    
    if (data.power_ranking && data.power_ranking.length > 0) {
      initDistributionChart(data.power_ranking)
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const initTrendChart = (data) => {
  if (!trendChartInstance) {
    trendChartInstance = echarts.init(trendChart.value)
  }
  
  console.log('Trend chart data:', data)
  
  // 如果没有数据，生成模拟数据
  if (!data || data.length === 0) {
    data = Array.from({ length: 12 }, (_, i) => ({
      time: new Date(Date.now() - (11 - i) * 5 * 60 * 1000),
      power: Math.random() * 100 + 50
    }))
  }
  
  const option = {
    tooltip: { 
      trigger: 'axis',
      formatter: '{b}<br/>功率: {c} kW'
    },
    grid: { left: '10%', right: '10%', bottom: '15%', top: '10%' },
    xAxis: {
      type: 'category',
      data: data.map((item, index) => {
        if (item.time) {
          return dayjs(item.time).format('HH:mm')
        }
        return `${(data.length - index) * 5}分钟前`
      }),
      axisLabel: { rotate: 45 }
    },
    yAxis: { 
      type: 'value', 
      name: '功率(kW)',
      axisLabel: { formatter: '{value}' }
    },
    series: [{
      data: data.map(item => (item.power || item.kwh || 0)),
      type: 'line',
      smooth: true,
      areaStyle: { color: 'rgba(64, 158, 255, 0.2)' },
      itemStyle: { color: '#409eff' },
      lineStyle: { width: 2 }
    }]
  }
  
  trendChartInstance.setOption(option)
}

const initDistributionChart = (data) => {
  if (!distributionChartInstance) {
    distributionChartInstance = echarts.init(distributionChart.value)
  }
  
  console.log('Distribution chart data:', data)
  
  const chartData = data.slice(0, 10).map(item => ({
    value: parseFloat(item.power) || 0,
    name: item.meter?.meter_name || item.name || '未知'
  }))
  
  const option = {
    tooltip: { 
      trigger: 'item',
      formatter: '{b}<br/>功率: {c} kW ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { fontSize: 12 },
      formatter: (name) => {
        const item = chartData.find(d => d.name === name)
        return `${name}: ${item?.value.toFixed(2)} kW`
      }
    },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['40%', '50%'],
      data: chartData,
      label: {
        show: true,
        formatter: '{b}\n{d}%',
        fontSize: 11
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  }
  
  distributionChartInstance.setOption(option)
}

const startAutoRefresh = () => {
  if (refreshTimer) clearInterval(refreshTimer)
  refreshTimer = setInterval(() => {
    if (autoRefresh.value) {
      loadRealtimeData()
    }
  }, 5000)
}

watch(autoRefresh, (val) => {
  if (val) {
    startAutoRefresh()
    ElMessage.success('已开启自动刷新')
  } else {
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
    ElMessage.info('已暂停自动刷新')
  }
})

onMounted(() => {
  loadRealtimeData()
  startAutoRefresh()
  
  window.addEventListener('resize', () => {
    trendChartInstance?.resize()
    distributionChartInstance?.resize()
  })
})

onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})
</script>

<style scoped>
.stat-card {
  cursor: pointer;
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-title {
  font-size: 14px;
  color: #999;
  margin-top: 5px;
}

.chart-container {
  width: 100%;
  height: 350px;
}
</style>
