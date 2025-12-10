import request from '@/utils/request'

export const getAlarmRules = (params) => {
  return request({
    url: '/alarm-rules',
    method: 'get',
    params
  })
}

export const addAlarmRule = (data) => {
  return request({
    url: '/alarm-rules',
    method: 'post',
    data
  })
}

export const toggleAlarmRule = (id, data) => {
  return request({
    url: `/alarm-rules/${id}/toggle`,
    method: 'patch',
    data
  })
}

export const getAlarmEvents = (params) => {
  return request({
    url: '/alarm-events',
    method: 'get',
    params
  })
}

export const updateAlarmStatus = (data) => {
  return request({
    url: '/alarm-events/status',
    method: 'patch',
    data
  })
}

export const bulkUpdateAlarmStatus = (data) => {
  return request({
    url: '/alarm-events/bulk-status',
    method: 'patch',
    data
  })
}
