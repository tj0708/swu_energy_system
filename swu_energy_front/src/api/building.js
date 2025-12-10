import request from '@/utils/request'

export const getBuildings = (params) => {
  return request({
    url: '/buildings',
    method: 'get',
    params
  })
}

export const addBuilding = (data) => {
  return request({
    url: '/buildings',
    method: 'post',
    data
  })
}

export const updateBuilding = (data) => {
  return request({
    url: '/buildings',
    method: 'put',
    data
  })
}

export const deleteBuilding = (id) => {
  return request({
    url: `/buildings/${id}`,
    method: 'delete'
  })
}
