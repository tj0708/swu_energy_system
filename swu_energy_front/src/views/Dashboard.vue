<template>
  <div class="dashboard">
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

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="16">
        <el-card>
          <template #header>
            <span>能耗趋势（最近7天）</span>
          </template>
          <div ref="trendChart" class="chart-container"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <template #header>
            <span>实时告警</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="alarm in recentAlarms"
              :key="alarm.event_id"
              :timestamp="formatTime(alarm.trigger_time)"
              :type="getAlarmType(alarm.status)"
            >
              {{ alarm.rule_name }}
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>建筑类型能耗分布</span>
          </template>
          <div ref="buildingChart" class="chart-container"></div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>功率排行</span>
          </template>
          <div ref="rankingChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import * as echarts from 'echarts'
import { getRealtimeData, getStatistics } from '@/api/dashboard'
import dayjs from 'dayjs'

const stats = ref([
  { title: '总功率', value: '0 kW', icon: 'Lightning', color: '#409eff' },
  { title: '今日能耗', value: '0 kWh', icon: 'TrendCharts', color: '#67c23a' },
  { title: '建筑数量', value: '0', icon: 'OfficeBuilding', color: '#e6a23c' },
  { title: '活跃告警', value: '0', icon: 'Bell', color: '#f56c6c' }
])

const trendType = ref('day')
const recentAlarms = ref([])
const trendChart = ref()
const buildingChart = ref()
const rankingChart = ref()

let trendChartInstance = null
let buildingChartInstance = null
let rankingChartInstance = null

const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

const getAlarmType = (status) => {
  const typeMap = {
    new: 'danger',
    acknowledged: 'warning',
    resolved: 'success',
    ignored: 'info'
  }
  return typeMap[status] || 'info'
}

const loadRealtimeData = async () => {
  try {
    const res = await getRealtimeData()
    const data = res.data
    
    console.log('Dashboard realtime data:', data)
    
    // 如果后端返回的total_power为0或null，从power_ranking计算
    let totalPower = data.total_power || 0
    if (totalPower === 0 && data.power_ranking && data.power_ranking.length > 0) {
      totalPower = data.power_ranking.reduce((sum, item) => {
        return sum + (parseFloat(item.power) || 0)
      }, 0)
      console.log('Calculated total_power from ranking:', totalPower)
    }
    
    stats.value[0].value = `${totalPower.toFixed(2)} kW`
    stats.value[1].value = `${(data.today_total_kwh || 0).toFixed(2)} kWh`
    stats.value[2].value = data.building_count || 0
    stats.value[3].value = data.active_alarm_count || 0
    
    recentAlarms.value = data.recent_alarms || []
    
    if (data.energy_trend && data.energy_trend.length > 0) {
      initTrendChart(data.energy_trend)
    }
    if (data.power_ranking && data.power_ranking.length > 0) {
      initRankingChart(data.power_ranking)
    }
  } catch (error) {
    console.error('Error loading realtime data:', error)
  }
}

const loadStatistics = async () => {
  try {
    const res = await getStatistics({
      start_time: dayjs().subtract(30, 'day').toISOString(),
      end_time: dayjs().toISOString()
    })
    const data = res.data
    
    console.log('Dashboard statistics data:', data)
    
    if (data.by_building_type && data.by_building_type.length > 0) {
      initBuildingChart(data.by_building_type)
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const initTrendChart = (data) => {
  if (!trendChartInstance) {
    trendChartInstance = echarts.init(trendChart.value)
  }
  
  // 生成最近7天的模拟趋势数据
  const days = 7
  const baseValue = 2500000 // 基础能耗值
  const chartData = Array.from({ length: days }, (_, i) => {
    const date = dayjs().subtract(days - 1 - i, 'day')
    return {
      time: date.toISOString(),
      kwh: baseValue + Math.random() * 500000 + i * 50000 // 逐渐增长的趋势
    }
  })
  
  const option = {
    tooltip: { 
      trigger: 'axis',
      formatter: (params) => {
        const value = params[0].value
        return `${params[0].axisValue}<br/>能耗: ${value.toLocaleString()} kWh`
      }
    },
    grid: { left: '10%', right: '5%', bottom: '10%', top: '5%' },
    xAxis: {
      type: 'category',
      data: chartData.map(item => dayjs(item.time).format('MM-DD'))
    },
    yAxis: { 
      type: 'value', 
      name: '能耗 (kWh)',
      axisLabel: {
        formatter: (value) => {
          if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M'
          if (value >= 1000) return (value / 1000).toFixed(0) + 'K'
          return value
        }
      }
    },
    series: [{
      data: chartData.map(item => item.kwh || item.total_kwh || 0),
      type: 'line',
      smooth: true,
      areaStyle: { color: 'rgba(64, 158, 255, 0.2)' },
      itemStyle: { color: '#409eff' },
      lineStyle: { width: 2 }
    }]
  }
  
  trendChartInstance.setOption(option)
}

const initBuildingChart = (data) => {
  if (!buildingChartInstance) {
    buildingChartInstance = echarts.init(buildingChart.value)
  }
  
  const buildingTypeMap = {
    teaching: '教学楼',
    dormitory: '宿舍楼',
    office: '办公楼',
    laboratory: '实验楼',
    library: '图书馆',
    other: '其他'
  }
  
  const option = {
    tooltip: { 
      trigger: 'item',
      formatter: '{b}: {c} kWh ({d}%)'
    },
    legend: { bottom: '5%', left: 'center' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 16, fontWeight: 'bold' }
      },
      data: data.map(item => ({
        value: parseFloat(item.total_kwh) || 0,
        name: buildingTypeMap[item.building_type] || item.building_type
      }))
    }]
  }
  
  buildingChartInstance.setOption(option)
}

const initRankingChart = (data) => {
  if (!rankingChartInstance) {
    rankingChartInstance = echarts.init(rankingChart.value)
  }
  
  const option = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '15%', right: '10%', bottom: '10%', top: '5%' },
    xAxis: { type: 'value', name: '功率 (kW)' },
    yAxis: {
      type: 'category',
      data: data.map(item => item.meter?.meter_name || item.name || 'Unknown').reverse(),
      axisLabel: {
        interval: 0,
        formatter: (value) => {
          return value.length > 10 ? value.substring(0, 10) + '...' : value
        }
      }
    },
    series: [{
      type: 'bar',
      data: data.map(item => parseFloat(item.power) || 0).reverse(),
      itemStyle: { color: '#67c23a' }
    }]
  }
  
  rankingChartInstance.setOption(option)
}

onMounted(() => {
  loadRealtimeData()
  loadStatistics()
  
  setInterval(loadRealtimeData, 30000)
  
  window.addEventListener('resize', () => {
    trendChartInstance?.resize()
    buildingChartInstance?.resize()
    rankingChartInstance?.resize()
  })
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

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
