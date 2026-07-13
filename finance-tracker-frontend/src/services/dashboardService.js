import api from './api.js'

async function getDashboard() {
  const response = await api.get('/dashboard')
  return response.data
}

const dashboardService = {
  getDashboard: getDashboard
}

export default dashboardService