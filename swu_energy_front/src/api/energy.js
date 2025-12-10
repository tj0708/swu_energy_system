import request from '@/utils/request'

export const getEnergyConsumption = (params) => {
  return request({
    url: '/energy-consumption',
    method: 'get',
    params
  })
}

export const getEnergyStatistics = (params) => {
  return request({
    url: '/energy-consumption/statistics',
    method: 'get',
    params
  })
}

export const addEnergyData = (data) => {
  return request({
    url: '/energy-consumption',
    method: 'post',
    data
  })
}

export const bulkImportEnergy = (data) => {
  return request({
    url: '/energy-consumption/bulk-import',
    method: 'post',
    data
  })
}
