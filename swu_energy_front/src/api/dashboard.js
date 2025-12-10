import request from '@/utils/request'

export const getRealtimeData = () => {
  return request({
    url: '/dashboard/realtime',
    method: 'get'
  })
}

export const getStatistics = (params) => {
  return request({
    url: '/dashboard/statistics',
    method: 'get',
    params
  })
}
