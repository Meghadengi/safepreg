import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

export const uploadImage = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post('/upload/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
  return data
}

export const fetchReports = async () => {
  const { data } = await api.get('/reports/')
  return data
}

export default api
