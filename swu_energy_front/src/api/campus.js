import request from '@/utils/request'

export const getCampusList = (params) => {
  return request({
    url: '/campus',
    method: 'get',
    params
  })
}

export const addCampus = (data) => {
  return request({
    url: '/campus',
    method: 'post',
    data
  })
}

export const updateCampus = (data) => {
  return request({
    url: '/campus',
    method: 'put',
    data
  })
}

export const deleteCampus = (id) => {
  return request({
    url: `/campus/${id}`,
    method: 'delete'
  })
}
