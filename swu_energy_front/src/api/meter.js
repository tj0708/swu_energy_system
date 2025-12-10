import request from '@/utils/request'

export const getMeters = (params) => {
  return request({
    url: '/meters',
    method: 'get',
    params
  })
}

export const getMeterHierarchy = (id) => {
  return request({
    url: `/meters/${id}/hierarchy`,
    method: 'get'
  })
}

export const addMeter = (data) => {
  return request({
    url: '/meters',
    method: 'post',
    data
  })
}

export const updateMeter = (data) => {
  return request({
    url: '/meters',
    method: 'put',
    data
  })
}

export const deleteMeter = (id) => {
  return request({
    url: `/meters/${id}`,
    method: 'delete'
  })
}
